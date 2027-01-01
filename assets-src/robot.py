# The greeter: Hunyuan3D made the shape, UniRig the skeleton; this adds paint, weights and two moves.
# Run: blender -b --python-exit-code 1 -P assets-src/robot.py
import bpy, json, math, os, sys
import numpy as np
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
SOURCE = os.path.join(HERE, 'hunyuan')
sys.path.append(SOURCE)
from robot_parts import build

TALL, SIZE, FPS = 1.5, 1024, 24
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = FPS
bpy.ops.import_scene.gltf(filepath=os.path.join(SOURCE, 'robot.glb'))
robot = next(o for o in scene.objects if o.type == 'MESH')
bpy.ops.object.select_all(action='DESELECT')
robot.select_set(True)
bpy.context.view_layer.objects.active = robot
bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in [o for o in scene.objects if o != robot]:
    bpy.data.objects.remove(o)
robot.name = robot.data.name = 'robot'
points = np.array([v.co for v in robot.data.vertices])
low, high = points.min(0), points.max(0)
scale = TALL / (high[2] - low[2])
fit = Matrix.Scale(scale, 4) @ Matrix.Translation((-(low[0] + high[0]) / 2, 0, -low[2]))
robot.data.transform(fit)
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))

# ---------- paint: every spot of the surface takes the color of the nearest original shape ----------
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0.004)
bpy.ops.object.mode_set(mode='OBJECT')
paint = bpy.data.materials.new('robot')
paint.use_nodes = True
robot.data.materials.clear()
robot.data.materials.append(paint)
nodes, links = paint.node_tree.nodes, paint.node_tree.links
where = bpy.data.images.new('where', SIZE, SIZE, float_buffer=True, alpha=True)
where.colorspace_settings.name = 'Non-Color'
target = nodes.new('ShaderNodeTexImage')
target.image = where
nodes.active = target
scene.render.engine = 'CYCLES'
scene.cycles.samples = 1
bpy.ops.object.bake(type='POSITION', margin=8)
spot = np.array(where.pixels[:], dtype=np.float32).reshape(-1, 4)[:, :3]

shapes = []
def block(at, size, material, soft=0.45, turn=(0, 0, 0)):
    r = min(size) * soft
    def away(p):
        q = np.abs(p - at) - np.array(size) / 2 + r
        return np.linalg.norm(np.maximum(q, 0), axis=1) + np.minimum(q.max(1), 0) - r
    shapes.append((away, material, np.abs(np.array(at)) + np.array(size) / 2, at, size))
def limb(a, b, r, material, end=None):
    a, b = np.array(a), np.array(b)
    def away(p):
        t = np.clip(((p - a) @ (b - a)) / ((b - a) @ (b - a)), 0, 1)
        return np.linalg.norm(p - a - t[:, None] * (b - a), axis=1) - (r + ((end or r) - r) * t)
    shapes.append((away, material, None, None, None))
def ball(at, r, material):
    shapes.append((lambda p: np.linalg.norm(p - at, axis=1) - r, material, None, None, None))
    edges.append((np.array(at) - r, np.array(at) + r))
edges = []
# color (sRGB), roughness, metal, glow
SHELL, FACE, JOINT, BLUE, EYE = ((232, 234, 237), 0.35, 0, 0), ((22, 24, 32), 0.1, 0, 0), ((74, 79, 88), 0.4, 0.4, 0), ((66, 133, 244), 0.35, 0, 0), ((190, 228, 255), 0.3, 0, 1)
build(block, limb, ball, SHELL, FACE, JOINT, BLUE, EYE)
for _, _, _, at, size in shapes:
    if at:
        edges.append((np.array(at) - np.array(size) / 2, np.array(at) + np.array(size) / 2))
first, last = np.min([e[0] for e in edges], 0), np.max([e[1] for e in edges], 0)
now = np.array([v.co for v in robot.data.vertices])
spot = first + (spot - now.min(0)) / (now.max(0) - now.min(0)) * (last - first)  # back to the metres of the shapes
nearest = np.argmin([away(spot) for away, *_ in shapes], 0)
look = np.array([[*[c / 255 for c in m[0]], *m[1:]] for _, m, *_ in shapes], dtype=np.float32)[nearest]
rng = np.random.default_rng(7)
cloud = sum(np.kron(rng.random((n, n)), np.ones((SIZE // n, SIZE // n))) * w for n, w in ((8, 0.4), (32, 0.35), (128, 0.25)))
worn = np.clip(look[:, 3] + (cloud.ravel() - 0.5) * 0.16, 0.05, 1)  # handled plastic is never evenly shiny

def picture(name, rgb, color):
    image = bpy.data.images.new(name, SIZE, SIZE)
    image.colorspace_settings.name = 'sRGB' if color else 'Non-Color'
    image.pixels = np.concatenate([rgb, np.ones((SIZE * SIZE, 1))], 1).astype(np.float32).ravel()
    image.scale(SIZE // 2, SIZE // 2)
    image.pack()
    node = nodes.new('ShaderNodeTexImage')
    node.image = image
    return node.outputs['Color']
nodes.remove(target)
bsdf = next(n for n in nodes if n.type == 'BSDF_PRINCIPLED')
links.new(picture('robot_color', look[:, :3], True), bsdf.inputs['Base Color'])
split = nodes.new('ShaderNodeSeparateColor')
links.new(picture('robot_finish', np.stack([np.ones_like(worn), worn, look[:, 4]], 1), False), split.inputs[0])
links.new(split.outputs[1], bsdf.inputs['Roughness'])
links.new(split.outputs[2], bsdf.inputs['Metallic'])
links.new(picture('robot_glow', look[:, :3] * look[:, 5:6], True), bsdf.inputs['Emission Color'])
bsdf.inputs['Emission Strength'].default_value = 1.5

# ---------- skeleton ----------
bones = json.load(open(os.path.join(SOURCE, 'robot-bones.json')))
length = lambda b: (Vector(b[3]) - Vector(b[2])).length
bones = [b for b in bones if length(b) > 0.06]  # no fingers and toes to move
rig = bpy.data.objects.new('rig', bpy.data.armatures.new('rig'))
scene.collection.objects.link(rig)
bpy.context.view_layer.objects.active = rig
bpy.ops.object.mode_set(mode='EDIT')
for name, parent, head, tail in bones:
    b = rig.data.edit_bones.new(name)
    b.head, b.tail = fit @ Vector(head), fit @ Vector(tail)
    if parent and parent in rig.data.edit_bones:
        b.parent = rig.data.edit_bones[parent]
bpy.ops.object.mode_set(mode='OBJECT')
bpy.ops.object.select_all(action='DESELECT')
robot.select_set(True)
rig.select_set(True)
bpy.ops.object.parent_set(type='ARMATURE_AUTO')
bpy.context.view_layer.objects.active = robot
bpy.ops.object.vertex_group_limit_total(limit=4)
bpy.ops.object.vertex_group_normalize_all(lock_active=False)
loose = sum(1 for v in robot.data.vertices if not v.groups)
assert loose == 0, f'{loose} points without a bone'

# ---------- moves: turns in degrees around x, y, z of the room ----------
ends = sorted((b for b in rig.data.bones if not b.children), key=lambda b: b.head_local.z)
head = ends[-1].parent  # from the neck up
side = [b for b in rig.data.bones if b.head_local.x > 0.05 and b.head_local.z > 0.42 * TALL]
side.sort(key=lambda b: b.head_local.x)
shoulder, upper, fore = side[0], side[1], side[2]
mirrored = min((b for b in rig.data.bones), key=lambda b: (b.head_local - Vector((-upper.head_local.x, upper.head_local.y, upper.head_local.z))).length)
chest = shoulder.parent
print('head', head.name, 'arm', shoulder.name, upper.name, fore.name, 'other arm', mirrored.name, 'chest', chest.name)
moving = [head, chest, upper, fore, mirrored]
def clip(name, seconds, pose):
    rig.animation_data_create()
    rig.animation_data.action = bpy.data.actions.new(name)
    for b in moving:
        rig.pose.bones[b.name].rotation_mode = 'QUATERNION'
    frames = round(seconds * FPS)
    for f in range(0, frames + 1, 2):
        turns = pose(f / frames)
        for b in moving:
            x, y, z = [math.radians(a) for a in turns.get(b, (0, 0, 0))]
            turn = Matrix.Rotation(z, 3, 'Z') @ Matrix.Rotation(y, 3, 'Y') @ Matrix.Rotation(x, 3, 'X')
            rest = b.matrix_local.to_3x3()
            rig.pose.bones[b.name].rotation_quaternion = (rest.inverted() @ turn @ rest).to_quaternion()
            rig.pose.bones[b.name].keyframe_insert('rotation_quaternion', frame=f)
    action = rig.animation_data.action
    track = rig.animation_data.nla_tracks.new()
    track.name = name
    track.strips.new(name, 0, action).name = name
    rig.animation_data.action = None
wave = lambda t, n=1, shift=0.0: math.sin(2 * math.pi * (n * t + shift))
calm = lambda t: {head: (1.5 * wave(t), 0, 7 * wave(t, 1, 0.1)), chest: (0.8 * wave(t, 2), 0, 1.5 * wave(t)), upper: (2 * wave(t, 1, 0.2), 2 * wave(t, 2), 0), mirrored: (-2 * wave(t, 1, 0.2), -2 * wave(t, 2), 0)}
clip('idle', 4, calm)
def hello(t):
    up = min(1, t / 0.22, (1 - t) / 0.22)
    up = up * up * (3 - 2 * up)
    return {head: (0, 7 * up, 0), chest: (0, 2 * up, 0), upper: (0, -98 * up, 0), fore: (0, (-22 + 22 * wave(t, 3)) * up, 0)}
clip('wave', 2, hello)

out = os.path.join(HERE, '..', 'public', 'models', 'robot.glb')
if '--' in sys.argv:  # a picture of the wave, to check the bends
    scene.frame_set(int(sys.argv[-1]))
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_animation_mode='NLA_TRACKS', export_draco_mesh_compression_enable=True,
                          export_image_format='WEBP', export_image_quality=85)
print('robot.glb', os.path.getsize(out), 'bytes', len(robot.data.polygons), 'faces')
