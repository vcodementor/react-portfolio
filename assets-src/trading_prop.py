# Low-poly bull beside three rising candles. Run: blender -b -P assets-src/trading_prop.py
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

blue, green, yellow = mat('blue', '4285F4'), mat('green', '34A853'), mat('yellow', 'FBBC04')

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

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'trading-prop.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True)
