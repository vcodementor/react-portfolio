# The scanned room as a doll's house: no ceiling, open at the front, and walls that are only visible from inside.
# Run: blender -b --python-exit-code 1 -P assets-src/mapanything/exhibit.py -- <scan.npz>
import bpy, os, sys
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
TOP, WIDE, FACES, FRONT, CUT = 1.0, 1.9, 36000, 1, 1.3  # metres above the lens, width on show, limit, which wall is open, metres cut there

scan = np.load(sys.argv[sys.argv.index('--') + 1])
distance, around = scan['distance'], scan['around']
rows, columns = distance.shape
floor = np.median((distance * around[..., 1])[int(rows * 0.8):int(rows * 0.92)])  # the lens stood this high
under = (distance == 0) & (around[..., 1] > 0.8)  # the spot below the tripod
distance = np.where(under, floor / np.maximum(around[..., 1], 0.1), distance)
points = around * distance[..., None]
# the four walls: turn the room until its points line up, then take the busiest line on each side
height = -points[..., 1]
wall = points[(distance > 0) & (height > 0.2) & (height < 1.0)][:, [0, 2]]
def turned(angle):
    a = np.radians(angle)
    return np.array([[np.cos(a), np.sin(a)], [-np.sin(a), np.cos(a)]])
bins = np.arange(-6, 6.01, 0.08)
lines = lambda angle: [np.histogram(side, bins)[0].astype(float) for side in (wall @ turned(angle).T).T]
best = max(range(90), key=lambda angle: sum((n ** 2).sum() for n in lines(angle)))
middle = (bins[:-1] + bins[1:]) / 2
ends = [[middle[np.argmax(np.where(middle * way > 1, n, 0))] + way * 0.06 for way in (-1, 1)] for n in lines(best)]
turn = turned(best + 90 * FRONT)
flat = around[..., [0, 2]] @ turned(best).T
reach = np.full(distance.shape, np.inf)
for k in (0, 1):  # what is outside the windows and the door lands on the wall, as on a picture
    with np.errstate(divide='ignore'):
        reach = np.minimum(reach, np.where(flat[..., k] > 0, ends[k][1], ends[k][0]) / np.where(flat[..., k] == 0, 1e-9, flat[..., k]))
distance = np.minimum(distance, reach)
points = around * distance[..., None]
points[..., 1] = np.minimum(points[..., 1], floor)
points[..., [0, 2]] = points[..., [0, 2]] @ turn.T
front = (points[..., 2][distance > 0]).min()
print('angle', best, 'walls', np.round(ends, 2), 'front', round(float(front), 2))
good = (distance > 0) & (-points[..., 1] < TOP) & (points[..., 2] > front + CUT)

r, c = np.meshgrid(np.arange(rows - 1), np.arange(columns), indexing='ij')
corners = np.stack([r * columns + c, (r + 1) * columns + c, (r + 1) * columns + (c + 1) % columns, r * columns + (c + 1) % columns], -1).reshape(-1, 4)
far = distance.ravel()[corners]
keep = good.ravel()[corners].all(1) & (far.max(1) < far.min(1) * 1.12)  # no curtain between a chair and the wall behind it
faces, first = corners[keep], c.reshape(-1)[keep]

mesh = bpy.data.meshes.new('scan')
flat = points.reshape(-1, 3)
mesh.from_pydata(np.stack([flat[:, 0], flat[:, 2], floor - flat[:, 1]], 1).tolist(), [], faces.tolist())
row = faces // columns
across = np.stack([first, first, first + 1, first + 1], 1) + 0.5  # runs past the seam, never back across the photo
uv = np.stack([across / columns, 1 - (row + 0.5) / rows], -1)
mesh.uv_layers.new(name='UVMap').data.foreach_set('uv', uv.astype(np.float32).ravel())
o = bpy.data.objects.new('scan', mesh)
bpy.context.collection.objects.link(o)
for other in [x for x in bpy.data.objects if x != o]:
    bpy.data.objects.remove(other)
bpy.context.view_layer.objects.active = o
o.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.delete_loose()
bpy.ops.object.mode_set(mode='OBJECT')
if len(mesh.polygons) * 2 > FACES:
    thin = o.modifiers.new('thin', 'DECIMATE')
    thin.ratio = FACES / (len(mesh.polygons) * 2)
    bpy.ops.object.modifier_apply(modifier=thin.name)
place = np.array([v.co for v in o.data.vertices])
low, high = np.percentile(place, 1, 0), np.percentile(place, 99, 0)
scale = WIDE / (high - low)[:2].max()
for v in o.data.vertices:
    v.co = ((v.co.x - (low[0] + high[0]) / 2) * scale, (v.co.y - (low[1] + high[1]) / 2) * scale, v.co.z * scale)

photo = bpy.data.images.load(os.path.join(HERE, 'studio.jpg'))
photo.scale(2048, 1024)
m = bpy.data.materials.new('scan')
m.use_nodes = True
m.use_backface_culling = True
node = m.node_tree.nodes.new('ShaderNodeTexImage')
node.image = photo
m.node_tree.links.new(node.outputs['Color'], next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Base Color'])
o.data.materials.append(m)
out = os.path.join(HERE, '..', '..', 'public', 'models', 'scan.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_draco_mesh_compression_enable=True, export_image_format='WEBP', export_image_quality=78)
print('scan.glb', os.path.getsize(out), 'bytes', len(o.data.polygons), 'faces, room', np.round(high - low, 2), 'm, lens', round(float(floor), 2), 'm up')
