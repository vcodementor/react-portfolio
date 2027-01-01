# The picture Hunyuan3D turns into the robot: our own design from simple shapes.
# Run: blender -b --python-exit-code 1 -P assets-src/hunyuan/robot_reference.py
import bpy, math, os, sys
from mathutils import Vector
sys.path.append(os.path.dirname(os.path.abspath(__file__)))
from robot_parts import build

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

def paint(name, color, rough, metal=0.0, glow=0.0):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED')
    b.inputs['Base Color'].default_value = (*color, 1)
    b.inputs['Roughness'].default_value, b.inputs['Metallic'].default_value = rough, metal
    b.inputs['Emission Color'].default_value, b.inputs['Emission Strength'].default_value = (*color, 1), glow
    return m

SHELL, FACE, JOINT = paint('shell', (0.8, 0.8, 0.78), 0.35), paint('face', (0.01, 0.012, 0.02), 0.15), paint('joint', (0.12, 0.13, 0.15), 0.4, 0.4)
BLUE, EYE = paint('blue', (0.05, 0.23, 0.9), 0.35), paint('eye', (0.35, 0.75, 1.0), 0.3, 0, 3)

def block(at, size, material, soft=0.45, turn=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=at, rotation=turn)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    bevel = o.modifiers.new('round', 'BEVEL')
    bevel.width, bevel.segments = min(size) * soft, 8
    o.data.materials.append(material)
    bpy.ops.object.shade_smooth()

def limb(a, b, r, material, end=None):
    a, b = Vector(a), Vector(b)
    bpy.ops.mesh.primitive_cone_add(vertices=40, radius1=r, radius2=end or r, depth=(b - a).length, location=(a + b) / 2,
                                    rotation=(b - a).to_track_quat('Z', 'Y').to_euler())
    bpy.context.object.data.materials.append(material)
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(40))

def ball(at, r, material):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=40, ring_count=24, radius=r, location=at)
    bpy.context.object.data.materials.append(material)
    bpy.ops.object.shade_smooth()

build(block, limb, ball, SHELL, FACE, JOINT, BLUE, EYE)

world = bpy.data.worlds.new('soft')
scene.world = world
world.use_nodes = True
next(n for n in world.node_tree.nodes if n.type == 'BACKGROUND').inputs['Color'].default_value = (0.85, 0.87, 0.9, 1)
def light(at, size, power):
    data = bpy.data.lights.new('soft', 'AREA')
    data.size, data.energy = size, power
    o = bpy.data.objects.new('soft', data)
    o.location = at
    o.rotation_euler = (Vector((0, 0, 0.8)) - o.location).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(o)
light((-2, -2.5, 2.6), 2, 90)
light((2.4, -1.5, 1.6), 2, 35)
camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
camera.data.lens = 85
camera.location = (1.5, -4.4, 1.15)
camera.rotation_euler = (Vector((0, 0, 0.72)) - camera.location).to_track_quat('-Z', 'Y').to_euler()
scene.collection.objects.link(camera)
scene.camera = camera
scene.render.engine = 'CYCLES'
scene.cycles.samples = 48
scene.cycles.device = 'GPU'
scene.render.film_transparent = True  # Hunyuan3D wants the object alone
scene.render.resolution_x = scene.render.resolution_y = 1024
scene.render.filepath = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'robot.png')
bpy.ops.render.render(write_still=True)
