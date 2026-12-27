# Virtual developer office, one room per page section. Run: blender -b -P assets-src/office.py
import bpy, math, os, random

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
ROOM = 14  # rooms are this far apart, away from the camera

mats = {}
# hex: (roughness, metallic). Everything else is satin plastic.
FINISH = {
    'B8BCC2': (0.28, 0.9), '8D9299': (0.35, 0.9),  # brushed metal
    'B08A62': (0.35, 0.0), 'A67F58': (0.4, 0.0), 'BA956D': (0.32, 0.0), 'EDE8DF': (0.9, 0.0), 'CFCAC0': (1.0, 0.0), '3C4043': (0.35, 0.3), 'C9A27A': (0.4, 0.0),  # wood
    'D2E3FC': (0.95, 0.0), 'FAD2CF': (0.95, 0.0), 'FEEFC3': (0.95, 0.0), 'CEEAD6': (0.95, 0.0),  # fabric
    'F8F9FA': (0.35, 0.0), '5F6368': (0.3, 0.2),
}
def mat(hex_, glow=0.0):
    key = (hex_, glow)
    if key not in mats:
        lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        m = bpy.data.materials.new(f'{hex_}_{glow}')
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        color = (*[lin(int(hex_[i:i + 2], 16) / 255) for i in (0, 2, 4)], 1)
        b.inputs['Base Color'].default_value = color
        rough, metal = FINISH.get(hex_, (0.5, 0.0))
        b.inputs['Roughness'].default_value = rough
        b.inputs['Metallic'].default_value = metal
        b.inputs['Emission Color'].default_value = color
        b.inputs['Emission Strength'].default_value = glow
        mats[key] = m
    return mats[key]

BLUE, RED, YELLOW, GREEN = '4285F4', 'EA4335', 'FBBC04', '34A853'
WHITE, LIGHT, GREY, DARK, WOOD, SKIN = 'F8F9FA', 'DADCE0', 'BDC1C6', 'AECBFA', 'F1D9B5', 'D9A066'
COLORS = [BLUE, RED, YELLOW, GREEN]
PLASTER, CHARCOAL, RUG = 'EDE8DF', '3C4043', 'CFCAC0'

def finish(name, m, parent):
    o = bpy.context.object
    if name:
        o.name = name
    o.data.materials.append(m)
    if parent:
        o.parent = parent
    return o

# primitives share mesh data per size so the file stays small
cache = {}
def box(loc, size, color, name=None, bevel=0.04, glow=0.0, parent=None):
    key = (size, color, bevel, glow)
    if key in cache and not name:
        o = bpy.data.objects.new('b', cache[key])
        o.location = loc
        bpy.context.collection.objects.link(o)
        o.parent = parent
        return o
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    finish(name, mat(color, glow), parent)
    if bevel:
        mod = o.modifiers.new('bevel', 'BEVEL')
        mod.width, mod.segments = min(bevel, min(size) / 3), 1
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if not name:
        cache[key] = o.data
    return o

def cyl(loc, r, depth, color, name=None, glow=0.0, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20 if r > 0.15 else 8, radius=r, depth=depth, location=loc)
    return finish(name, mat(color, glow), parent)

def ball(loc, r, color, name=None, glow=0.0, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=12 if r > 0.15 else 8, ring_count=8 if r > 0.15 else 5, radius=r, location=loc)
    o = finish(name, mat(color, glow), parent)
    bpy.ops.object.shade_smooth()
    return o

def screen(name, loc, w, h):
    # frame plus a UV plane facing the camera (-Y); the web app paints it
    box((loc[0], loc[1] + 0.05, loc[2]), (w + 0.1, 0.08, h + 0.1), CHARCOAL)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(loc[0], loc[1] - 0.001, loc[2]), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.scale = (w, h, 1)
    finish(name, mat(DARK, 0.0).copy(), None)

METAL, STEEL, CHAR = 'B8BCC2', '8D9299', '5F6368'

def desk(x, y, w=4.4, d=1.6, color=WOOD):
    box((x, y, 1.0), (w, d, 0.09), color, bevel=0.03)
    for dx in (-w / 2 + 0.18, w / 2 - 0.18):
        for dy in (-d / 2 + 0.18, d / 2 - 0.18):
            cyl((x + dx, y + dy, 0.48), 0.04, 0.96, METAL)
        box((x + dx, y, 0.93), (0.06, d - 0.3, 0.05), METAL, bevel=0)
    box((x, y + d / 2 - 0.18, 0.62), (w - 0.4, 0.04, 0.4), WHITE, bevel=0)
    # drawer unit, keyboard, mouse, mug and a notebook
    box((x + w / 2 - 0.5, y + 0.1, 0.55), (0.55, d - 0.5, 0.75), WHITE, bevel=0.03)
    for z in (0.38, 0.62):
        box((x + w / 2 - 0.5, y - d / 2 + 0.33, z + 0.1), (0.3, 0.04, 0.04), METAL, bevel=0)
    cyl((x - w / 2 + 0.35, y - 0.1, 1.15), 0.09, 0.2, BLUE)
    box((x + w / 2 - 0.55, y - 0.2, 1.06), (0.36, 0.46, 0.04), RED, bevel=0.01)

def keyboard(x, y):
    box((x, y, 1.07), (0.86, 0.32, 0.04), LIGHT, bevel=0.02)
    for row in range(3):
        box((x, y - 0.09 + row * 0.09, 1.1), (0.78, 0.065, 0.025), WHITE, bevel=0)
    box((x + 0.62, y, 1.08), (0.13, 0.2, 0.06), WHITE, bevel=0.03)

def chair(x, y, color=BLUE):
    for i in range(5):
        a = i * math.tau / 5
        leg = box((x + 0.22 * math.cos(a), y + 0.22 * math.sin(a), 0.13), (0.46, 0.07, 0.05), STEEL, bevel=0)
        leg.rotation_euler = (0, 0, a)
        ball((x + 0.44 * math.cos(a), y + 0.44 * math.sin(a), 0.07), 0.065, CHAR)
    color = CHARCOAL
    cyl((x, y, 0.36), 0.055, 0.46, METAL)
    box((x, y, 0.62), (0.78, 0.74, 0.13), color, bevel=0.06)
    box((x, y - 0.35, 0.85), (0.1, 0.07, 0.5), STEEL, bevel=0)
    box((x, y - 0.38, 1.3), (0.72, 0.11, 0.78), color, bevel=0.055)
    for dx in (-0.44, 0.44):
        box((x + dx, y - 0.02, 0.88), (0.08, 0.5, 0.06), CHAR, bevel=0.02)
        box((x + dx, y - 0.15, 0.74), (0.05, 0.08, 0.26), CHAR, bevel=0)

def leaf(loc, rot, size, color):
    o = ball(loc, size, color)
    o.scale = (0.42, 1.0, 0.1)
    o.rotation_euler = rot

def plant(x, y):
    cyl((x, y, 0.3), 0.27, 0.56, WHITE)
    cyl((x, y, 0.6), 0.29, 0.06, 'C9A27A')
    for i in range(11):
        a = i * 2.4
        reach, z = 0.14 + (i % 3) * 0.08, 0.82 + i * 0.055
        leaf((x + reach * math.cos(a), y + reach * math.sin(a), z), (0.55, 0, a - math.pi / 2), 0.3, GREEN if i % 2 else '1E8E3E')

def lamp(x, y, color):
    cyl((x, y, 4.6), 0.012, 1.2, CHAR)
    bpy.ops.mesh.primitive_cone_add(vertices=24, radius1=0.45, radius2=0.12, depth=0.34, location=(x, y, 3.96))
    finish(None, mat(color), None)
    ball((x, y, 3.8), 0.13, 'FFF4CC', glow=2.5)

def empty(name, loc):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    bpy.context.collection.objects.link(o)
    return o

# ---------- real furniture (CC0, polyhaven.com) ----------
import json
ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'polyhaven')
templates = {}
shelf_levels = []

def load(name, budget=6000):
    path = os.path.join(ASSETS, name, f'{name}.gltf')
    data = json.load(open(path))
    # only color maps were downloaded; drop the other texture slots
    for m in data.get('materials', []):
        for key in ('normalTexture', 'occlusionTexture'):
            m.pop(key, None)
        m.get('pbrMetallicRoughness', {}).pop('metallicRoughnessTexture', None)
        m.get('pbrMetallicRoughness', {}).setdefault('roughnessFactor', 0.65)
        m.get('pbrMetallicRoughness', {}).setdefault('metallicFactor', 0.0)
    slim = path.replace('.gltf', '.slim.gltf')
    json.dump(data, open(slim, 'w'))
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=slim)
    os.remove(slim)
    new = [o for o in bpy.data.objects if o not in before]
    meshes = [o for o in new if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in meshes:
        o.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.parent_clear(type='CLEAR_KEEP_TRANSFORM')
    if len(meshes) > 1:
        bpy.ops.object.join()
    o = bpy.context.view_layer.objects.active
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    # some models come in other units: nothing here is taller than a person
    tall = max(v.co.z for v in o.data.vertices)
    if tall > 3:
        o.data.transform(__import__('mathutils').Matrix.Scale(1.6 / tall, 4))
    if 'shelves' in name:
        shelf_levels.extend(sorted({round(p.center.z, 1) for p in o.data.polygons if p.normal.z > 0.95 and p.area > 0.02}))
    polys = len(o.data.polygons)
    if polys > budget:
        mod = o.modifiers.new('lighter', 'DECIMATE')
        mod.ratio = budget / polys
        bpy.ops.object.modifier_apply(modifier=mod.name)
    templates[name] = o.data
    for extra in [x for x in bpy.data.objects if x not in before]:
        bpy.data.objects.remove(extra)

for name, budget in (('modern_arm_chair_01', 3000), ('sofa_02', 2800), ('modern_coffee_table_01', 1500),
                     ('coffee_table_round_01', 1200), ('potted_plant_01', 5000), ('potted_plant_02', 4000),
                     ('potted_plant_04', 3000), ('steel_frame_shelves_01', 1500), ('bar_chair_round_01', 1500),
                     ('classic_laptop', 1500), ('round_wooden_table_01', 1500), ('hanging_picture_frame_01', 800)):
    load(name, budget)

count = 0
def prop(name, loc, turn=0.0, size=1.4):
    # linked copies share one mesh, so twenty chairs cost one chair
    global count
    count += 1
    o = bpy.data.objects.new(f'prop_{count}', templates[name])
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler, o.scale = loc, (0, 0, turn), (size, size, size)
    return o

def robot(id_, color, head, y):
    bot = empty(f'bot_{id_}', (2.2, y - 0.3, 0.9))
    part = lambda fn, loc, *a, **k: fn(loc, *a, parent=bot, **k)
    for x in (-0.19, 0.19):
        part(cyl, (x, 0, -0.55), 0.09, 0.55, STEEL)
        part(box, (x, -0.07, -0.83), (0.24, 0.4, 0.12), WHITE, bevel=0.06)
    part(ball, (0, 0, -0.28), 0.22, CHAR)
    part(box, (0, 0, 0.12), (0.72, 0.46, 0.68), WHITE, bevel=0.2)
    part(box, (0, -0.245, 0.14), (0.36, 0.03, 0.3), color, bevel=0.014)
    part(cyl, (0, 0, 0.52), 0.09, 0.16, STEEL)
    if head == 'ball':
        part(ball, (0, 0, 0.84), 0.34, WHITE)
    elif head == 'box':
        part(box, (0, 0, 0.84), (0.66, 0.56, 0.52), WHITE, bevel=0.2)
    else:
        part(cyl, (0, 0, 0.84), 0.33, 0.48, WHITE)
    part(box, (0, -0.3, 0.86), (0.46, 0.1, 0.22), CHAR, bevel=0.049)
    for x in (-0.11, 0.11):
        part(ball, (x, -0.355, 0.87), 0.045, color, glow=3.0)
    for x in (-0.37, 0.37):
        part(ball, (x, 0, 0.84), 0.09, color)
    for x in (-0.47, 0.47):
        part(ball, (x, 0, 0.34), 0.13, color)
        part(cyl, (x, 0, 0.08), 0.065, 0.42, STEEL)
        part(ball, (x, 0, -0.14), 0.085, CHAR)
        part(cyl, (x, -0.03, -0.3), 0.06, 0.26, WHITE)
        part(ball, (x, -0.05, -0.47), 0.09, color)

    # what each agent carries tells its job
    def shape(op, color_, glow=0.0, **k):
        getattr(bpy.ops.mesh, f'primitive_{op}_add')(**k)
        return finish(None, mat(color_, glow), bot)
    if id_ in ('perplexity', 'seo'):  # looks things up
        shape('torus', CHAR, location=(0.5, -0.3, -0.12), rotation=(math.pi / 2, 0, 0), major_radius=0.17, minor_radius=0.03, major_segments=20, minor_segments=6)
        part(cyl, (0.5, -0.3, -0.12), 0.15, 0.015, DARK).rotation_euler = (math.pi / 2, 0, 0)
        part(cyl, (0.5, -0.3, -0.42), 0.03, 0.26, WOOD)
    if id_ == 'claude':  # headphones: deep work
        shape('torus', CHAR, location=(0, 0, 0.98), rotation=(math.pi / 2, 0, 0), major_radius=0.36, minor_radius=0.045, major_segments=24, minor_segments=6)
    if id_ == 'muse':  # an artist's beret and brush
        part(ball, (0.06, 0, 1.13), 0.3, RED).scale = (1.15, 1.15, 0.4)
        part(cyl, (0.06, 0, 1.28), 0.025, 0.1, RED)
        part(cyl, (0.48, -0.2, -0.3), 0.022, 0.5, WOOD)
        part(ball, (0.48, -0.2, -0.03), 0.05, BLUE)
    if id_ == 'antigravity':  # a jet pack
        for x in (-0.16, 0.16):
            part(cyl, (x, 0.32, 0.16), 0.12, 0.5, color)
            shape('cone', YELLOW, 2.0, location=(x, 0.32, -0.2), rotation=(math.pi, 0, 0), radius1=0.09, depth=0.24, vertices=12)
    if id_ == 'codex':  # a checklist
        part(box, (0.48, -0.24, -0.2), (0.36, 0.03, 0.46), WOOD, bevel=0.01)
        part(box, (0.48, -0.262, -0.2), (0.3, 0.01, 0.38), WHITE, bevel=0)
        for k in range(3):
            part(box, (0.38, -0.272, -0.08 - k * 0.12), (0.06, 0.01, 0.06), GREEN, bevel=0)
            part(box, (0.51, -0.272, -0.08 - k * 0.12), (0.14, 0.01, 0.025), CHAR, bevel=0)
    if id_ == 'grok':  # an antenna that listens
        part(cyl, (0, 0, 1.2), 0.025, 0.3, STEEL)
        part(ball, (0, 0, 1.38), 0.08, color, glow=3.0)
    if id_ == 'social':  # a megaphone
        shape('cone', RED, location=(0.5, -0.38, -0.1), rotation=(math.pi / 2, 0, 0), radius1=0.2, radius2=0.06, depth=0.4, vertices=16)


# ---------- floor plan: read from src/office/path.js, so walls and walk always match ----------
import re
from mathutils import Matrix, Vector
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
PLAN = [(i, float(x), -float(z), float(w), int(d), c) for i, x, z, w, d, c in re.findall(
    r"\['(\w+)', '[^']*', (-?[\d.]+), (-?[\d.]+), ([\d.]+), (-?1), '#([0-9A-F]{6})'\]", open(os.path.join(SRC, 'office', 'path.js')).read())]
TEAM = re.findall(r"id: '(\w+)'.*?color: '#([0-9A-F]{6})'", open(os.path.join(SRC, 'data', 'team.js')).read())
assert len(PLAN) == 5 and len(TEAM) == 8, (len(PLAN), len(TEAM))
DEEP, TALL, HALL, HALF = 14.0, 4.4, 3.5, 20.0  # room depth, wall height, half the hallway, half the building
PLASTER, CHARCOAL, CARPET, OAK, GLASS = 'F3F1EC', '3C4043', 'C9C6BF', 'C9A27A', 'DCEBFA'
PLANTS = ('potted_plant_01', 'potted_plant_02', 'potted_plant_04')

def soft(hex_, amount):
    # a color mixed toward white
    return ''.join(f'{int(int(hex_[i:i + 2], 16) * (1 - amount) + 255 * amount):02X}' for i in (0, 2, 4))

def move(objects, x, y, turn=0.0):
    for o in objects:
        if o.parent is None:
            o.location = Matrix.Rotation(turn, 4, 'Z') @ o.location + Vector((x, y, 0))
            o.rotation_euler.z += turn

pieces = []  # every piece of furniture, for the overlap check
def piece(label, build, x=0.0, y=0.0, turn=0.0):
    before = set(bpy.data.objects)
    build()
    made = set(bpy.data.objects) - before
    move(made, x, y, turn)
    pieces.append((label, made))

def item(label, name, x, y, turn=0.0, size=1.4):
    piece(label, lambda: prop(name, (0, 0, 0), 0, size), x, y, turn)

# floor: wood everywhere
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, 0))
floor = bpy.context.object
floor.name = 'floor'
floor.scale = (HALF * 2 + 1, (HALL + DEEP) * 2 + 1, 1)
bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
for uv in floor.data.uv_layers.active.data:
    uv.uv = (uv.uv[0] * floor.dimensions.x / 4.5, uv.uv[1] * floor.dimensions.y / 4.5)
wood = bpy.data.materials.new('wood_floor')
wood.use_nodes = True
tex = wood.node_tree.nodes.new('ShaderNodeTexImage')
tex.image = bpy.data.images.load(os.path.join(ASSETS, 'floor', 'laminate_floor_02.jpg'))
bsdf = wood.node_tree.nodes['Principled BSDF']
wood.node_tree.links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 0.35
floor.data.materials.append(wood)

# ceiling: one-sided, so it closes the rooms from inside and disappears from above
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, TALL), rotation=(math.pi, 0, 0))
ceiling = bpy.context.object
ceiling.name = 'ceiling'
ceiling.scale = floor.dimensions
paint_ = mat('FAFAF8', 0.35).copy()
paint_.use_backface_culling = True
ceiling.data.materials.append(paint_)

def letters(text, x, y, z, size):
    # one brand color a letter
    for n, letter in enumerate(text):
        if letter != ' ':
            bpy.ops.object.text_add(location=(x + (n - (len(text) - 1) / 2) * size * 0.78, y, z), rotation=(math.pi / 2, 0, 0))
            t = bpy.context.object
            t.data.body, t.data.size, t.data.extrude, t.data.align_x = letter, size, 0.05, 'CENTER'
            t.data.resolution_u = 3
            bpy.ops.object.convert(target='MESH')
            finish(None, mat(COLORS[n % 4], 0.5), None)

def light(x, y, w, d):
    box((x, y, TALL - 0.05), (w, d, 0.06), 'FFF8E8', glow=1.6, bevel=0)

def windows(w, y):
    # low sill, tall glass with a soft skyline, slim mullions
    box((0, y, 0.4), (w, 0.2, 0.8), PLASTER, bevel=0)
    box((0, y, TALL - 0.25), (w, 0.2, 0.5), PLASTER, bevel=0)
    box((0, y + 0.06, 2.35), (w, 0.04, 3.1), GLASS, glow=0.55, bevel=0)
    n = round(w / 2)
    for k in range(n + 1):
        box((-w / 2 + k * w / n, y - 0.02, 2.35), (0.08, 0.12, 3.1), CHARCOAL, bevel=0)
    for k in range(n):
        h = 0.6 + (k * 37 % 11) * 0.14
        box((-w / 2 + (k + 0.5) * w / n, y + 0.03, 0.8 + h / 2), (w / n * 0.8, 0.02, h), 'B9CDE2', glow=0.4, bevel=0)

def shell(id_, w, color):
    # built with the door at -y; walls are half-thick so neighbours meet without overlapping
    half = DEEP / 2
    box((0, 0, 0.012), (w - 0.3, DEEP - 0.3, 0.02), soft(color, 0.35), bevel=0)
    box((0, 0, 0.02), (w - 0.7, DEEP - 0.7, 0.02), soft(color, 0.8), bevel=0)
    for side in (-1, 1):
        box((side * (w / 2 - 0.05), 0, TALL / 2), (0.1, DEEP, TALL), soft(color, 0.78), bevel=0)
        box((side * (w / 2 - 0.12), 0, 0.09), (0.04, DEEP, 0.18), WHITE, bevel=0)
    windows(w, half - 0.1)
    for x in ([0] if w < 20 else [-6, 6]):
        for y in (-3.7, 3.7):
            light(x, y, 4.5, 0.3)
    for y in (-5, -2.5, 0, 2.5, 5):
        box((0, y, TALL - 0.13), (w - 0.3, 0.12, 0.24), OAK, bevel=0)
    if id_ == 'home':
        return
    # glass front with an open doorway, the room's name above it
    wide = (w - 2.8) / 2
    for side in (-1, 1):
        x = side * (1.4 + wide / 2)
        box((x, -half + 0.05, 1.6), (wide, 0.04, 3.0), GLASS, name=f'glass_{id_}{side}', bevel=0)
        box((x, -half + 0.05, 0.06), (wide, 0.1, 0.12), CHARCOAL, bevel=0)
        for k in range(int(wide // 2.4) + 1):
            box((side * (1.4 + k * wide / (wide // 2.4)), -half + 0.05, 1.55), (0.08, 0.1, 3.1), CHARCOAL, bevel=0)
    box((0, -half + 0.05, 3.75), (w, 0.1, 1.3), PLASTER, bevel=0)
    box((0, -half + 0.05, 3.1), (w, 0.14, 0.1), color, bevel=0)
    screen(f'door_{id_}', (0, -half - 0.1, 3.72), 2.9, 0.74)

# ---------- furniture ----------
def monitor(x, y, w=1.05, tint='E8F0FE', ink=BLUE):
    box((x, y, 1.62), (w, 0.05, 0.64), CHARCOAL, bevel=0.015)
    box((x, y - 0.03, 1.62), (w - 0.08, 0.01, 0.56), tint, glow=0.7, bevel=0)
    for row in range(5):
        box((x - 0.18 + (row % 3) * 0.06, y - 0.04, 1.82 - row * 0.1), (0.42, 0.006, 0.028), ink, bevel=0)
    cyl((x, y + 0.03, 1.2), 0.035, 0.32, METAL)
    box((x, y + 0.02, 1.06), (0.36, 0.22, 0.025), METAL, bevel=0)

def agent_desk(color):
    desk(-0.45, 0, 2.7, 1.2)
    monitor(-1.05, 0.25, 1.05, soft(color, 0.85), color)
    monitor(0.1, 0.25, 1.05, soft(color, 0.85), color)
    keyboard(-0.6, -0.3)

def reception():
    box((0, 0, 0.62), (4.2, 0.9, 1.24), WHITE, bevel=0.1)
    box((0, 0, 1.29), (4.5, 1.1, 0.09), OAK, bevel=0.03)
    for k in range(21):
        box((-2.0 + k * 0.2, -0.47, 0.62), (0.09, 0.05, 1.14), OAK, bevel=0)
    prop('classic_laptop', (-0.9, 0.1, 1.34), math.pi, 1.3)

def bookcase():
    prop('steel_frame_shelves_01', (0, 0, 0), 0, 1.7)
    levels = [z * 1.7 for z in shelf_levels]
    for low, high in zip(levels, levels[1:]):
        x = -0.55
        while high - low > 0.35 and x < 0.5:
            w = random.choice((0.07, 0.1, 0.13))
            h = (high - low) * random.choice((0.6, 0.68, 0.76))
            box((x + w / 2, 0, low + 0.03 + h / 2), (w - 0.012, 0.3, h), random.choice(COLORS + ['5F6368', 'F1D9B5']), bevel=0)
            x += w

def project_wall():
    box((0, 0, 2.1), (7.4, 0.25, 3.7), CHARCOAL, bevel=0.03)
    for n in range(6):
        screen(f'screen_p{n}', (-2.35 + (n % 3) * 2.35, -0.18, 3.0 - (n // 3) * 1.65), 2.15, 1.45)

def network():
    # one AI core, joined to a screen for each AI system in src/data/architectures.js
    z0 = 2.4
    cyl((0, 0, 0.2), 1.0, 0.4, DARK)
    cyl((0, 0, 0.43), 0.8, 0.06, BLUE, glow=2.0)
    ball((0, 0, z0), 0.36, BLUE, name='node_core', glow=1.6)
    bpy.ops.mesh.primitive_torus_add(major_radius=0.78, minor_radius=0.03, location=(0, 0, z0))
    finish('ring', mat(BLUE, 2.0), None)
    for n in range(6):
        side, z = (-1, 1)[n % 2], 3.55 - (n // 2) * 1.15
        screen(f'screen_a{n}', (side * 1.98, 0, z), 1.8, 1.0)
        dx, dz = side * 1.05, z - z0
        o = box((dx / 2, 0.1, z0 + dz / 2), (math.hypot(dx, dz), 0.04, 0.04), COLORS[n % 4], bevel=0, glow=1.0)
        o.rotation_euler = (0, -math.atan2(dz, dx), 0)
        ball((dx * 0.75, 0.05, z0 + dz * 0.75), 0.07, COLORS[n % 4], name=f'node_{n}', glow=1.6)
    for side in (-1, 1):
        cyl((side * 1.98, 0.12, TALL / 2), 0.03, TALL, CHARCOAL)

def stand_screen(name, w, h, z):
    screen(name, (0, 0, z), w, h)
    for x in (-w * 0.36, w * 0.36):
        cyl((x, 0.06, z / 2), 0.04, z, METAL)
        box((x, 0.06, 0.03), (0.12, 0.6, 0.06), METAL, bevel=0)

def work_table():
    # where the agents meet: an idea floating over the table
    cyl((0, 0, 0.72), 0.75, 0.07, WHITE)
    cyl((0, 0, 0.36), 0.08, 0.68, METAL)
    cyl((0, 0, 0.03), 0.4, 0.06, METAL)
    ball((0, 0, 1.35), 0.17, YELLOW, name='node_idea', glow=1.6)
    for n in range(4):
        a_ = n * math.tau / 4 + 0.6
        box((0.45 * math.cos(a_), 0.45 * math.sin(a_), 0.77), (0.3, 0.22, 0.02), COLORS[n], bevel=0)

def work_board():
    # sticky notes moving from idea to done
    box((0, 0, 1.75), (5.2, 0.08, 1.7), WHITE, bevel=0.02)
    for x in (-2.3, 2.3):
        cyl((x, 0.06, 0.45), 0.04, 0.9, METAL)
    for c in range(4):
        box((-1.95 + c * 1.3, -0.05, 2.45), (1.1, 0.02, 0.1), COLORS[c], bevel=0)
        for n in range((4, 3, 2, 5)[c]):
            box((-2.2 + c * 1.3 + (n % 2) * 0.5, -0.05, 2.15 - (n // 2) * 0.42), (0.36, 0.02, 0.32), soft(COLORS[(c + n) % 4], 0.45), bevel=0)

def beanbag(color):
    ball((0, 0, 0.36), 0.62, color).scale = (1, 1, 0.58)
    ball((0, 0.24, 0.62), 0.42, color).scale = (1, 0.7, 0.9)

def rack():
    box((0, 0, 1.6), (1.3, 1.1, 3.2), 'E3E6EA', bevel=0.05)
    for row in range(8):
        z = 0.45 + row * 0.34
        box((0, -0.56, z), (1.1, 0.04, 0.24), '5F6368', bevel=0)
        for k in range(3):
            box((-0.38 + k * 0.17, -0.59, z), (0.08, 0.03, 0.08), COLORS[(row + k) % 4], name=f'led_{(row + k) % 3}_{len(bpy.data.objects)}', glow=3.0, bevel=0)

def lab_desk():
    desk(0, 0, 3.4, 1.3)
    screen('screen_code', (-0.5, 0.3, 1.85), 1.6, 1.0)
    screen('screen_side0', (1.0, 0.3, 1.75), 1.1, 0.8)
    for x in (-0.5, 1.0):
        cyl((x, 0.36, 1.2), 0.04, 0.32, METAL)
    keyboard(-0.5, -0.3)

def coffee_bar():
    box((0, 0, 0.6), (4.4, 0.9, 1.2), WHITE, bevel=0.06)
    box((0, 0, 1.24), (4.6, 1.1, 0.09), OAK, bevel=0.03)
    box((-1.4, 0.05, 1.68), (0.8, 0.55, 0.78), CHARCOAL, bevel=0.06)
    box((-1.4, -0.24, 1.6), (0.4, 0.04, 0.24), METAL, bevel=0)
    for k in range(5):
        cyl((-0.5 + k * 0.32, 0, 1.39), 0.09, 0.2, (RED, YELLOW, GREEN, BLUE, WHITE)[k])

def arcade(color):
    box((0, 0, 1.2), (1.1, 0.9, 2.4), color, bevel=0.1)
    box((0, -0.47, 1.7), (0.85, 0.05, 0.7), CHARCOAL, bevel=0)
    box((0, -0.51, 1.7), (0.7, 0.01, 0.55), 'AECBFA', glow=1.0, bevel=0)
    box((0, -0.58, 1.1), (0.95, 0.35, 0.1), CHARCOAL, bevel=0.03)

def sign(name, w, h, z):
    screen(name, (0, 0, z), w, h)
    for x in (-w * 0.4, w * 0.4):
        cyl((x, 0.05, (z + h / 2 + TALL) / 2), 0.012, TALL - z - h / 2, CHARCOAL)

# ---------- rooms, each built around its middle with the door at -y ----------
def entrance(w, color):
    piece('welcome', lambda: sign('screen_welcome', 3.6, 1.1, 3.65), 0, -3.6, math.pi)
    item('sofa left', 'sofa_02', -2.7, -1.0, math.pi / 2, 1.4)
    item('sofa right', 'sofa_02', 2.7, -1.0, -math.pi / 2, 1.4)
    for x in (-3.1, 3.1):
        item('plant', 'potted_plant_01', x, -4.6, x, 1.9)
        item('plant', 'potted_plant_02', x, 2.4, x, 1.9)

def team_room(w, color):
    for i, (id_, tint) in enumerate(TEAM):
        # same places as deskAt() in path.js
        x, y = (i % 4 - 1.5) * 5.4, -0.4 if i < 4 else 4.4
        cyl((x, y - 0.5, 0.036), 1.9, 0.012, soft(tint, 0.55))
        piece(f'desk {id_}', lambda: agent_desk(tint), x, y)
        piece(f'chair {id_}', lambda: chair(0, 0, tint), x - 0.45, y - 1.1)
        piece(f'robot {id_}', lambda: robot(id_, tint, ('ball', 'box', 'drum')[i % 3], 0.3), x + 1.65 - 2.2, y - 0.4)
        piece(f'sign {id_}', lambda: sign(f'sign_{id_}', 2.5, 1.0, 3.2), x, y + 0.7)
    piece('table', work_table, 0, 1.75)
    piece('board', work_board, 0, 6.35)
    piece('letters', lambda: letters('AI TEAM', 0, 0, 3.35, 0.62), 0, 1.75)
    for x, c in ((-9, RED), (-7.4, YELLOW), (7.4, GREEN), (9, BLUE)):
        piece('beanbag', lambda: beanbag(c), x, -5.3)
    for x in (-11, 11):
        item('plant', 'potted_plant_01', x, -5.6, x, 2.0)

def contact_room(w, color):
    piece('reception', reception, 0, 1.6)
    piece('name', lambda: sign('screen_manager', 3.4, 1.5, 3.0), 0, 3.6)
    for x in (-1, 1):
        item('armchair', 'modern_arm_chair_01', x * 5.4, -2.6, -x * math.pi / 2, 1.45)
        item('armchair', 'modern_arm_chair_01', x * 5.4, 0.4, -x * math.pi / 2, 1.45)
        item('table', 'coffee_table_round_01', x * 5.4, -1.1, 0, 0.9)
        piece('bookcase', bookcase, x * 5.6, 5.8)
        item('plant', 'potted_plant_02', x * 3.4, 5.4, x, 2.0)

def project_room(w, color):
    piece('project wall', project_wall, 0, 4.6)
    item('table', 'modern_coffee_table_01', 0, -0.2, math.pi / 2, 1.4)
    for x in (-2.8, 2.8):
        item('armchair', 'modern_arm_chair_01', x, -0.6, math.pi, 1.4)
    for x in (-1, 1):
        item('plant', 'potted_plant_01', x * 6.4, 5.0, x, 2.1)
        piece('bookcase', bookcase, x * 7.0, -0.5, -x * math.pi / 2)

def ai_room(w, color):
    piece('network', network, 0, 2.2)
    piece('tech wall', lambda: stand_screen('screen_tech', 3.8, 2.375, 3.0), -5.3, 5.6, 0.35)
    piece('blog', lambda: stand_screen('screen_blog', 3.0, 1.875, 3.0), 5.2, 5.6, -0.35)
    for k in range(3):
        piece(f'rack {k}', rack, 7.0, 0.6 + k * 1.6, -math.pi / 2)
    piece('lab desk', lab_desk, -5.4, 1.0)
    piece('lab chair', lambda: chair(0, 0, color), -5.7, -0.3)
    item('plant', 'potted_plant_04', -6.6, -4.8, 0, 2.0)
    item('plant', 'potted_plant_04', 6.6, -4.8, 0, 2.0)

for id_, cx, cy, w, door, color in PLAN:
    before, first = set(bpy.data.objects), len(pieces)
    shell(id_, w, color)
    {'home': entrance, 'team': team_room, 'contact': contact_room, 'projects': project_room, 'ai': ai_room}[id_](w, color)
    move(set(bpy.data.objects) - before, cx, cy, 0 if door > 0 else math.pi)
    for n in range(first, len(pieces)):
        pieces[n] = (f'{id_}: {pieces[n][0]}', pieces[n][1], (cx - w / 2, cx + w / 2, cy - DEEP / 2, cy + DEEP / 2))

# hallway: runner, lights, coffee bar at one end and games at the other
first = len(pieces)
box((0, 0, 0.012), (30, 2.6, 0.02), CARPET, bevel=0)
for x in range(-16, 17, 8):
    light(x, 0, 4.5, 0.3)
for side in (-1, 1):
    box((side * (HALF - 0.05), 0, TALL / 2), (0.1, HALL * 2, TALL), PLASTER, bevel=0)
piece('coffee bar', coffee_bar, -HALF + 0.9, 0, math.pi / 2)
for y in (-1.4, 0, 1.4):
    item('stool', 'bar_chair_round_01', -HALF + 2.2, y, 0, 1.1)
for n, c in enumerate((RED, BLUE, GREEN)):
    piece('arcade', lambda: arcade(c), HALF - 0.8, -1.5 + n * 1.5, -math.pi / 2)
for n, (x, y) in enumerate(((-4.6, -2.5), (4.6, -2.5), (-15.5, 2.5), (4.2, 2.5), (15.8, 2.5))):
    item('hall plant', PLANTS[n % 3], x, y, n, 1.6)
for n in range(first, len(pieces)):
    pieces[n] = (f'hall: {pieces[n][0]}', pieces[n][1], (-HALF, HALF, -HALL, HALL))

# ---------- nothing may overlap, stick through a wall, or stand where visitors walk ----------
bpy.context.view_layer.update()
LANES = [('hallway', -13.2, 13.2, -1.2, 1.2)]
for id_, cx, cy, w, door, color in PLAN:
    stop = -13.8 if id_ == 'home' else cy - (1 if door > 0 else -1) * 4.4
    LANES.append((f'way into {id_}', cx - 1.0, cx + 1.0, min(0, stop), max(0, stop)))
solids = []
for label, made, area in pieces:
    points = [o.matrix_world @ Vector(c) for o in made if o.type == 'MESH' for c in o.bound_box]
    solids.append((label, area, [f(p[a] for p in points) for a in range(3) for f in (min, max)]))
problems = []
def hits(a, b, slack=0.02):
    return all(a[i] < b[i + 1] - slack and b[i] < a[i + 1] - slack for i in range(0, len(b), 2))
for n, (label, area, b) in enumerate(solids):
    if b[0] < area[0] + 0.1 or b[1] > area[1] - 0.1 or b[2] < area[2] + 0.1 or b[3] > area[3] - 0.1 or b[5] > TALL + 0.02:
        problems.append(f'{label} goes through a wall {[round(v, 2) for v in b]} in {area}')
    for name, *lane in LANES:
        if b[4] < 3 and hits(b[:4], lane):
            problems.append(f'{label} blocks the {name} {[round(v, 2) for v in b[:4]]}')
    for other, _, c in solids[n + 1:]:
        if hits(b, c):
            problems.append(f'{label} overlaps {other} {[round(v, 2) for v in b]} {[round(v, 2) for v in c]}')
print('shelf levels', shelf_levels)
print('pieces', len(solids), 'problems', len(problems))
if problems:
    raise SystemExit('PROBLEM ' + '\nPROBLEM '.join(problems))

# all glass becomes one mesh
panes = [o for o in bpy.context.scene.objects if o.name.startswith('glass_')]
bpy.ops.object.select_all(action='DESELECT')
for o in panes:
    o.data = o.data.copy()
    o.select_set(True)
bpy.context.view_layer.objects.active = panes[0]
bpy.ops.object.join()
panes[0].name = 'glass_all'

# one mesh per material keeps draw calls low; LEDs stay in three blinking groups
groups = {}
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or (o.parent and not o.parent.name.startswith('bot_')) or o.name in ('floor', 'ceiling') or o.name.startswith(('screen_', 'sign_', 'door_', 'glass_', 'node_', 'ring', 'prop_')):
        continue
    key = o.name[:5] if o.name.startswith('led_') else o.data.materials[0].name
    if o.parent:
        key = f'{o.parent.name}/{key}'
    groups.setdefault(key, []).append(o)
for key, objects in groups.items():
    bpy.ops.object.select_all(action='DESELECT')
    for o in objects:
        o.data = o.data.copy()
        o.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]
    bpy.ops.object.join()
    if key.startswith('led_'):
        objects[0].name = key
print('objects', len(bpy.context.scene.objects))

# web-sized textures and compressed meshes
for image in bpy.data.images:
    if image.size[0] > 512:
        image.scale(512, 512)

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'office.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True,
                          export_image_format='JPEG', export_jpeg_quality=78)
