# Low-poly bull (with candles), bear and coin. Run: blender -b -P assets-src/trading_prop.py
import bpy, math, os

bpy.ops.wm.read_factory_settings(use_empty=True)

def mat(name, hex_):
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*[lin(int(hex_[i:i + 2], 16) / 255) for i in (0, 2, 4)], 1)
    b.inputs['Roughness'].default_value = 0.6
    return m

blue, green, yellow, red = mat('blue', '4285F4'), mat('green', '34A853'), mat('yellow', 'FBBC04'), mat('red', 'EA4335')

# Blender is Z-up; the bull faces +X.
def box(loc, size, m, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object
    o.scale = size
    o.data.materials.append(m)
    mod = o.modifiers.new('bevel', 'BEVEL')
    mod.width = 0.08

def horn(side):
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.1, depth=0.6,
        location=(1.35, side * 0.42, 1.75), rotation=(-side * math.radians(55), math.radians(15), 0))
    bpy.context.object.data.materials.append(yellow)

box((0, 0, 1.0), (1.8, 0.9, 0.9), blue)                              # body
box((0.6, 0, 1.3), (0.8, 1.0, 0.9), blue, (0, math.radians(-12), 0))  # shoulders
box((1.35, 0, 1.25), (0.6, 0.6, 0.6), blue, (0, math.radians(25), 0)) # head, lowered
for x in (-0.65, 0.65):
    for y in (-0.3, 0.3):
        box((x, y, 0.3), (0.25, 0.25, 0.65), blue)
box((-1.1, 0, 1.45), (0.55, 0.1, 0.1), blue, (0, math.radians(40), 0))  # tail
for side in (-1, 1):
    horn(side)
for i, height in enumerate((0.8, 1.4, 2.1)):
    x = -1.0 + i * 0.9
    box((x, 1.3, height / 2), (0.4, 0.4, height), green)
    box((x, 1.3, height / 2), (0.07, 0.07, height + 0.6), green)

def export(name):
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', name + '.glb')
    bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True)
    bpy.ops.object.select_all(action='SELECT')
    bpy.ops.object.delete()

export('trading-prop')

# bear: bulky red body, round ears, three falling candles
box((0, 0, 1.0), (1.7, 1.0, 1.0), red)
box((0.55, 0, 1.45), (0.9, 1.05, 0.9), red)
box((1.25, 0, 1.6), (0.65, 0.7, 0.65), red)
box((1.65, 0, 1.48), (0.3, 0.35, 0.3), yellow)
for x in (-0.6, 0.6):
    for y in (-0.34, 0.34):
        box((x, y, 0.3), (0.34, 0.34, 0.65), red)
for y in (-0.27, 0.27):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.17, location=(1.15, y, 2.02))
    bpy.context.object.data.materials.append(red)
for i, height in enumerate((2.1, 1.4, 0.8)):
    x = -1.0 + i * 0.9
    box((x, 1.3, height / 2), (0.4, 0.4, height), red)
    box((x, 1.3, height / 2), (0.07, 0.07, height + 0.6), red)
export('bear')

# coin standing upright, facing the camera
for radius, depth, m in ((0.55, 0.12, yellow), (0.36, 0.17, blue)):
    bpy.ops.mesh.primitive_cylinder_add(vertices=32, radius=radius, depth=depth, rotation=(math.pi / 2, 0, 0))
    bpy.context.object.data.materials.append(m)
export('coin')
