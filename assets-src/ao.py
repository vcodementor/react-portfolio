# Soft shadows for corners and under furniture, baked from the finished model into a small 3D grid.
# Run after office.py: blender -b -P assets-src/ao.py
# Writes public/models/office-ao.png: one grey pixel per cell, rows along z, floors stacked downwards.
# The grid must match GRID in src/office/surface.js.
import bpy, math, os, struct, zlib
from mathutils import Vector
from mathutils.bvhtree import BVHTree

LOW, SIZE, CELL = (-21.0, 0.0, -18.0), (168, 22, 232), 0.25  # x, y (up), z as in three.js
REACH, RAYS = 1.5, 48
HERE = os.path.dirname(os.path.abspath(__file__))
MODELS = os.path.join(HERE, '..', 'public', 'models')

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.join(MODELS, 'office.glb'))
points, faces = [], []
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or o.name.startswith(('glass', 'slide')):  # clear, or moves
        continue
    start = len(points)
    points += [o.matrix_world @ v.co for v in o.data.vertices]
    faces += [[start + i for i in p.vertices] for p in o.data.polygons]
tree = BVHTree.FromPolygons(points, faces)

golden = math.pi * (3 - math.sqrt(5))
rays = []
for i in range(RAYS):
    z = 1 - 2 * (i + 0.5) / RAYS
    r = math.sqrt(1 - z * z)
    rays.append(Vector((r * math.cos(golden * i), r * math.sin(golden * i), z)))

nx, ny, nz = SIZE
grid = [1.0] * (nx * ny * nz)
buried = set()
for y in range(ny):
    for z in range(nz):
        for x in range(nx):
            at = Vector((LOW[0] + (x + 0.5) * CELL, -(LOW[2] + (z + 0.5) * CELL), LOW[1] + (y + 0.5) * CELL))
            if tree.find_nearest(at, REACH)[0] is None:
                continue
            light = inside = 0
            for ray in rays:
                _, normal, _, far = tree.ray_cast(at, ray, REACH)
                if far is None:
                    light += 1
                else:
                    light += (far / REACH) ** 2
                    inside += normal.dot(ray) > 0 and far < 0.4
            i = x + nx * (z + nz * y)
            grid[i] = light / RAYS
            if inside > RAYS * 0.4:
                buried.add(i)
# cells inside furniture would bleed black onto its surface: take the open neighbours instead
for _ in range(3):
    fixed = {}
    for i in buried:
        x, z, y = i % nx, i // nx % nz, i // (nx * nz)
        near = [grid[j] for ok, j in ((x > 0, i - 1), (x < nx - 1, i + 1), (z > 0, i - nx), (z < nz - 1, i + nx),
                                      (y > 0, i - nx * nz), (y < ny - 1, i + nx * nz)) if ok and j not in buried]
        if near:
            fixed[i] = sum(near) / len(near)
    for i, v in fixed.items():
        grid[i] = v
    buried -= set(fixed)

rows = b''.join(b'\0' + bytes(round(v * 255) for v in grid[r * nx:(r + 1) * nx]) for r in range(ny * nz))
chunk = lambda kind, body: struct.pack('>I', len(body)) + kind + body + struct.pack('>I', zlib.crc32(kind + body))
with open(os.path.join(MODELS, 'office-ao.png'), 'wb') as f:
    f.write(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>IIBBBBB', nx, ny * nz, 8, 0, 0, 0, 0)) + chunk(b'IDAT', zlib.compress(rows, 9)) + chunk(b'IEND', b''))
print('baked', sum(v < 1 for v in grid), 'cells, still buried', len(buried))
