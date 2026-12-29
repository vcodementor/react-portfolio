# Virtual developer office, one room per page section. Run: blender -b -P assets-src/office.py
import bpy, bmesh, math, os, random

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

# the people are built by people.py (Indian faces, office wear) and only placed here
with bpy.data.libraries.load(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'people.blend')) as (src, dst):
    dst.objects = src.objects
PEOPLE = {o.name: o for o in dst.objects}

def person(id_, y):
    # the names stay bot_ and arm_ because the web app moves them
    look = {'gemini': 'antigravity', 'copilot': 'growth'}.get(id_, id_)  # names these two have in people.blend
    bot, arm = PEOPLE[f'body_{look}'], PEOPLE[f'wave_{look}']
    for o in (bot, *bot.children, *arm.children):  # arm is one of bot's children
        bpy.context.collection.objects.link(o)
    bot.name, arm.name = f'bot_{id_}', f'arm_{id_}'
    bot.location = (2.2, y - 0.3, 0.9)
    return bot


# ---------- floor plan: read from src/office/path.js, so walls and walk always match ----------
import re
from mathutils import Matrix, Vector
SRC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'src')
PLAN = [(i, float(x), -float(z), float(w), int(d), c) for i, x, z, w, d, c in re.findall(
    r"\['(\w+)', '[^']*', (-?[\d.]+), (-?[\d.]+), ([\d.]+), (-?1), '#([0-9A-F]{6})'\]", open(os.path.join(SRC, 'office', 'path.js')).read())]
TEAM = re.findall(r"id: '(\w+)'.*?color: '#([0-9A-F]{6})'", open(os.path.join(SRC, 'data', 'team.js')).read())
assert len(PLAN) == 5 and len(TEAM) == 7, (len(PLAN), len(TEAM))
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
    before = set(bpy.context.scene.objects)
    build()
    made = set(bpy.context.scene.objects) - before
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

DOOR = 2.6  # width of the street door
def front(w, y):
    # the street side of the entrance: glass, and two doors the web app slides apart
    box((0, y, TALL - 0.5), (w, 0.2, 1.0), PLASTER, bevel=0)
    wide = (w - DOOR) / 2
    for side in (-1, 1):
        x = side * (DOOR / 2 + wide / 2)
        box((x, y, 1.7), (wide, 0.04, 3.3), GLASS, name=f'glass_front{side}', bevel=0)
        box((x, y, 0.06), (wide, 0.12, 0.12), CHARCOAL, bevel=0)
        for at in (DOOR / 2, w / 2 - 0.1):
            box((side * at, y, 1.7), (0.1, 0.14, 3.4), CHARCOAL, bevel=0)
        leaf_ = box((side * DOOR / 4, y - 0.1, 1.66), (DOOR / 2, 0.04, 3.2), GLASS, name=f'slide_{side}', bevel=0)
        for at in (-1, 1):
            box((at * (DOOR / 4 - 0.03), 0, 0), (0.06, 0.06, 3.2), CHARCOAL, bevel=0, parent=leaf_)
        for z in (-1.57, 1.57):
            box((0, 0, z), (DOOR / 2, 0.06, 0.06), CHARCOAL, bevel=0, parent=leaf_)
    box((0, y, 3.36), (w, 0.16, 0.1), CHARCOAL, bevel=0)

def shell(id_, w, color):
    # built with the door at -y; walls are half-thick so neighbours meet without overlapping
    half = DEEP / 2
    tint = '9AA0A6' if id_ in ('team', 'projects', 'ai') else color  # neutral, so the work stands out
    box((0, 0, 0.012), (w - 0.3, DEEP - 0.3, 0.02), soft(tint, 0.35), bevel=0)
    box((0, 0, 0.02), (w - 0.7, DEEP - 0.7, 0.02), soft(tint, 0.8), bevel=0)
    for side in (-1, 1):
        box((side * (w / 2 - 0.05), 0, TALL / 2), (0.1, DEEP, TALL), soft(tint, 0.78), bevel=0)
        box((side * (w / 2 - 0.12), 0, 0.09), (0.04, DEEP, 0.18), WHITE, bevel=0)
    (front if id_ == 'home' else windows)(w, half - 0.1)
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

def workstation(id_, color):
    # desk, laptop, chair and the person sitting at it, facing the visitor
    desk(0, 0, 1.85, 1.2)
    prop('classic_laptop', (0, 0.12, 1.05), math.pi, 0.8)
    before = set(bpy.context.scene.objects)
    chair(0, 0, color)
    move(set(bpy.context.scene.objects) - before, 0, 0.98, math.pi)
    person(id_, 0.3).location = (0, 0.85, 0.9)
    # name and job on the front of the desk
    screen(f'screen_n_{id_}', (0, -0.64, 0.66), 1.8, 0.6)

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

# ---------- the workshop: things people make, on benches ----------
def rod(a, b, r, color):
    # a round bar from one point to another
    a, b = Vector(a), Vector(b)
    o = cyl((a + b) / 2, r, (b - a).length, color)
    o.rotation_mode = 'QUATERNION'
    o.rotation_quaternion = (b - a).to_track_quat('Z', 'Y')
    o.rotation_mode = 'XYZ'  # move() turns pieces by their euler angles
    return o

def tilt(o, x=0.0, y=0.0, z=0.0):
    o.rotation_euler = (x, y, z)
    return o

def slab(loc, size, color, x=0.0, y=0.0, z=0.0, bevel=0.0):
    # a turned box; the name keeps it out of the shared mesh cache
    return tilt(box(loc, size, color, name='slab', bevel=bevel), x, y, z)

def one_mesh(name, build):
    # everything `build` makes becomes one clickable object; the web app finds its parts by this name
    before = set(bpy.context.scene.objects)
    build()
    parts = [o for o in set(bpy.context.scene.objects) - before if not o.name.startswith(('ring', 'screen_'))]
    framed = [o for o in parts if o.type == 'MESH']
    bpy.ops.object.select_all(action='DESELECT')
    for o in framed:
        o.data = o.data.copy()
        o.select_set(True)
    bpy.context.view_layer.objects.active = framed[0]
    bpy.ops.object.join()
    framed[0].name = framed[0].data.name = name

def floor_line(points):
    # the blue line a project follows through the building
    for (x0, y0), (x1, y1) in zip(points, points[1:]):
        box(((x0 + x1) / 2, (y0 + y1) / 2, 0.028), (abs(x1 - x0) + 0.1, abs(y1 - y0) + 0.1, 0.012), BLUE, bevel=0)

def pendant(x, y):
    rod((x, y, 3.2), (x, y, TALL), 0.012, CHARCOAL)
    cyl((x, y, 3.12), 0.24, 0.16, CHARCOAL)
    cyl((x, y, 3.03), 0.19, 0.03, 'FFF4CC', glow=2.0)

# nine projects as scale models, front at -y, standing on a bench top at 1.0
def model_office():
    box((0, 0, 1.03), (1.4, 0.9, 0.05), WHITE, bevel=0)
    box((0, 0.44, 1.25), (1.4, 0.03, 0.4), 'DCEBFA', bevel=0)
    for x in (-0.69, 0.69):
        box((x, 0, 1.25), (0.03, 0.9, 0.4), WHITE, bevel=0)
    box((0, 0.1, 1.2), (0.03, 0.66, 0.3), WHITE, bevel=0)
    for n in range(4):
        x = -0.52 + n * 0.12 if n < 3 else 0.35
        box((-0.55 + n * 0.14, 0.15, 1.11), (0.1, 0.16, 0.1), OAK, bevel=0)
        ball((-0.55 + n * 0.14, 0.29, 1.2), 0.04, COLORS[n])
    box((0.35, 0.36, 1.27), (0.5, 0.03, 0.26), CHARCOAL, bevel=0)
    for n in range(4):
        box((0.23 + (n % 2) * 0.24, 0.34, 1.33 - (n // 2) * 0.12), (0.2, 0.02, 0.09), COLORS[n], bevel=0)
    box((0, -0.28, 1.06), (1.3, 0.05, 0.015), BLUE, bevel=0)
    for x in (-0.6, 0.6):
        rod((x, -0.38, 1.05), (x, -0.38, 1.18), 0.012, '7A5C43')
        ball((x, -0.38, 1.24), 0.09, GREEN)

def model_typewriter():
    box((0, 0.05, 1.14), (1.0, 0.72, 0.26), CHARCOAL, bevel=0.06)
    slab((0, -0.2, 1.22), (0.88, 0.44, 0.1), GREY, x=0.35)
    for r in range(3):
        for k in range(8):
            cyl((-0.35 + k * 0.1, -0.36 + r * 0.13, 1.25 + r * 0.045), 0.038, 0.05, WHITE)
    rod((-0.62, 0.22, 1.4), (0.62, 0.22, 1.4), 0.075, '202124')
    for x in (-0.62, 0.62):
        ball((x, 0.22, 1.4), 0.09, METAL)
    slab((0, 0.28, 1.74), (0.62, 0.012, 0.66), WHITE, x=-0.12)
    for n, w in enumerate((0.42, 0.5, 0.36, 0.48)):
        slab((-(0.5 - w) / 2, 0.29 - n * 0.012, 1.96 - n * 0.1), (w, 0.012, 0.028), BLUE if n == 0 else GREY, x=-0.12)

def model_shop():
    box((0, 0.12, 1.4), (1.2, 0.6, 0.8), 'F1D9B5')
    box((0, -0.185, 1.32), (0.62, 0.02, 0.46), 'DCEBFA', bevel=0)
    box((0.46, -0.185, 1.27), (0.2, 0.02, 0.52), OAK, bevel=0)
    for n in range(8):
        slab((-0.525 + n * 0.15, -0.32, 1.7), (0.15, 0.36, 0.03), (BLUE, WHITE)[n % 2], x=0.45)
    box((0, -0.19, 1.86), (0.8, 0.05, 0.14), CHARCOAL, bevel=0)
    for x, y, s in ((-0.5, -0.36, 0.2), (-0.3, -0.38, 0.14), (-0.46, -0.36, 0.12)):
        box((x, y, 1.0 + s / 2 + (0.2 if s == 0.12 else 0)), (s, s, s), 'C9A27A', bevel=0.01)

def model_hotel():
    box((0, 0.1, 1.05), (1.1, 0.7, 0.08), GREY, bevel=0)
    box((-0.12, 0.12, 1.68), (0.66, 0.5, 1.2), 'F3F1EC', bevel=0.02)
    box((0.36, 0.12, 1.4), (0.34, 0.46, 0.64), 'E6E0D4', bevel=0.02)
    for r in range(5):
        for k in range(4):
            box((-0.36 + k * 0.16, -0.135, 1.36 + r * 0.19), (0.09, 0.02, 0.11), 'FFE3A3' if (r * 3 + k) % 4 else '7FA3C7', glow=0.3 if (r * 3 + k) % 4 else 0.0, bevel=0)
    for r in range(2):
        for k in range(2):
            box((0.29 + k * 0.15, -0.115, 1.38 + r * 0.19), (0.09, 0.02, 0.11), '7FA3C7', bevel=0)
    box((-0.12, -0.24, 1.24), (0.4, 0.26, 0.04), GREEN, bevel=0)
    for x in (-0.28, 0.04):
        rod((x, -0.34, 1.08), (x, -0.34, 1.23), 0.014, METAL)
    box((-0.12, -0.14, 2.36), (0.46, 0.05, 0.14), GREEN, bevel=0.01)

def model_house():
    box((0, 0, 1.03), (1.4, 0.9, 0.05), '9CC490', bevel=0)
    box((-0.12, 0.1, 1.3), (0.8, 0.5, 0.5), WHITE)
    for side in (-1, 1):
        slab((-0.12 + side * 0.235, 0.1, 1.7), (0.6, 0.62, 0.05), RED, y=side * 0.72)
    slab((-0.12, 0.1, 1.5), (0.56, 0.46, 0.56), WHITE, y=math.pi / 4)
    box((0.12, 0.22, 1.76), (0.1, 0.1, 0.24), GREY, bevel=0)
    box((-0.12, -0.16, 1.21), (0.14, 0.02, 0.3), OAK, bevel=0)
    for x in (-0.37, 0.13):
        box((x, -0.16, 1.34), (0.16, 0.02, 0.16), 'DCEBFA', bevel=0)
    box((-0.12, -0.32, 1.06), (0.12, 0.26, 0.01), 'D8D3C8', bevel=0)
    rod((0.5, 0.05, 1.05), (0.5, 0.05, 1.3), 0.025, '7A5C43')
    ball((0.5, 0.05, 1.46), 0.2, '5E9A62')
    rod((0.42, -0.34, 1.05), (0.42, -0.34, 1.32), 0.012, CHARCOAL)
    box((0.42, -0.35, 1.29), (0.22, 0.02, 0.13), BLUE, bevel=0)

def model_map():
    for n in range(4):
        slab((-0.48 + n * 0.32, 0, 1.1), (0.335, 0.86, 0.015), (WHITE, 'EDE8DF')[n % 2], y=(0.3, -0.3)[n % 2])
    route_ = ((-0.55, -0.28, 1.17), (-0.3, 0.05, 1.12), (0.0, -0.08, 1.17), (0.26, 0.22, 1.12), (0.52, 0.12, 1.17))
    for a_, b_ in zip(route_, route_[1:]):
        rod(a_, b_, 0.022, BLUE)
    for x, y, h, c in ((-0.55, -0.28, 0.3, CHARCOAL), (0.0, -0.08, 0.4, YELLOW), (0.52, 0.12, 0.62, RED)):
        rod((x, y, 1.14), (x, y, 1.16 + h), 0.016, METAL)
        ball((x, y, 1.2 + h), 0.09 + h * 0.08, c)

def model_bus():
    box((0, 0, 1.36), (1.3, 0.44, 0.36), RED, bevel=0.05)
    box((0, 0, 1.63), (1.3, 0.44, 0.18), RED, bevel=0.03)
    box((0, -0.225, 1.44), (1.14, 0.01, 0.15), 'DCEBFA', bevel=0)
    box((0, -0.225, 1.6), (1.3, 0.012, 0.03), WHITE, bevel=0)
    for k in range(4):  # an open top, for looking at the city
        for y in (-0.1, 0.1):
            box((-0.42 + k * 0.26, y, 1.79), (0.05, 0.15, 0.16), CHARCOAL, bevel=0)
            box((-0.37 + k * 0.26, y, 1.73), (0.12, 0.15, 0.03), CHARCOAL, bevel=0)
    for x in (-0.4, 0.4):
        for y in (-0.2, 0.2):
            rod((x, y - 0.04, 1.14), (x, y + 0.04, 1.14), 0.13, '202124')
            rod((x, y - 0.045, 1.14), (x, y + 0.045, 1.14), 0.05, METAL)
    box((-0.5, -0.226, 1.27), (0.14, 0.012, 0.22), CHARCOAL, bevel=0)
    ball((0.62, -0.13, 1.25), 0.04, 'FFF4CC', glow=1.2)

def model_school():
    for n, (w, c) in enumerate(((1.0, BLUE), (0.9, YELLOW), (0.96, GREEN), (0.82, RED))):
        slab((0.02 * (n % 2), 0, 1.07 + n * 0.13), (w, 0.62, 0.12), c, z=(0.05, -0.08, 0.1, -0.03)[n], bevel=0.015)
        slab((0.02 * (n % 2) + 0.015, -0.012, 1.07 + n * 0.13), (w - 0.02, 0.62, 0.085), WHITE, z=(0.05, -0.08, 0.1, -0.03)[n])
    cyl((0, 0, 1.6), 0.24, 0.18, '202124')
    slab((0, 0, 1.71), (0.72, 0.72, 0.035), '202124', z=0.7)
    rod((0, 0, 1.735), (0.34, -0.2, 1.735), 0.012, YELLOW)
    rod((0.34, -0.2, 1.735), (0.36, -0.22, 1.5), 0.016, YELLOW)

def model_beauty():
    cyl((-0.42, -0.05, 1.18), 0.13, 0.34, '202124')
    cyl((-0.42, -0.05, 1.42), 0.11, 0.16, YELLOW)
    cyl((-0.42, -0.05, 1.58), 0.085, 0.2, RED)
    ball((-0.42, -0.05, 1.68), 0.085, RED)
    rod((0.12, 0.16, 1.02), (0.12, 0.16, 1.3), 0.025, METAL)
    cyl((0.12, 0.16, 1.03), 0.18, 0.04, METAL)
    rod((0.12, 0.13, 1.62), (0.12, 0.17, 1.62), 0.37, METAL)
    rod((0.12, 0.115, 1.62), (0.12, 0.13, 1.62), 0.32, 'DCEBFA')
    cyl((0.52, -0.2, 1.06), 0.2, 0.1, '202124')
    cyl((0.52, -0.2, 1.115), 0.16, 0.02, 'E8A598')
    slab((0.0, -0.3, 1.04), (0.5, 0.05, 0.05), '202124', z=0.2, bevel=0.02)

MODELS = (model_office, model_typewriter, model_shop, model_hotel, model_house, model_map, model_bus, model_school, model_beauty)
def bench(n):
    def build():
        box((0, 0, 0.95), (1.9, 1.2, 0.1), OAK, bevel=0.02)
        box((0, 0.05, 0.3), (1.7, 0.9, 0.05), OAK, bevel=0)
        for x in (-0.86, 0.86):
            for y in (-0.5, 0.5):
                box((x, y, 0.45), (0.1, 0.1, 0.9), CHARCOAL, bevel=0)
        for k in range(3):  # rolled plans and boxes below
            rod((-0.6 + k * 0.13, -0.3, 0.38), (-0.6 + k * 0.13, 0.4, 0.38), 0.05, (WHITE, 'F1D9B5', WHITE)[k])
        box((0.45, 0.05, 0.46), (0.5, 0.5, 0.28), 'C9A27A', bevel=0.02)
        MODELS[n]()
    one_mesh(f'model_{n}', build)
    screen(f'screen_p{n}', (0, -0.62, 0.7), 1.7, 0.36)

def pegboard():
    # hand tools on the wall, front at -y
    box((0, 0, 2.95), (6.4, 0.06, 1.3), 'F1D9B5', bevel=0)
    for k in range(13):
        for r in range(3):
            box((-3.0 + k * 0.5, -0.035, 2.5 + r * 0.42), (0.03, 0.01, 0.03), OAK, bevel=0)
    for x in (-2.5, 1.9):  # hammers
        rod((x, -0.07, 2.55), (x, -0.07, 3.2), 0.035, OAK)
        box((x, -0.08, 3.25), (0.36, 0.09, 0.13), CHARCOAL, bevel=0.02)
    box((-1.2, -0.06, 3.0), (1.3, 0.02, 0.22), METAL, bevel=0)  # saw
    box((-1.98, -0.06, 3.0), (0.26, 0.06, 0.34), RED, bevel=0.03)
    for k in range(5):  # screwdrivers
        rod((0.15 + k * 0.2, -0.07, 2.6), (0.15 + k * 0.2, -0.07, 2.95), 0.014, METAL)
        rod((0.15 + k * 0.2, -0.07, 2.95), (0.15 + k * 0.2, -0.07, 3.2), 0.04, (BLUE, YELLOW, RED, GREEN, CHARCOAL)[k])
    box((2.75, -0.06, 2.62), (0.7, 0.02, 0.09), METAL, bevel=0)  # square
    box((2.45, -0.06, 2.95), (0.09, 0.02, 0.6), METAL, bevel=0)

# ---------- the team's line: what stands behind each agent, and the project as it leaves each desk ----------
def easel_legs(top):
    for x in (-0.55, 0.55):
        rod((x, -0.05, 0.02), (x * 0.45, 0.05, top), 0.03, OAK)
    rod((0, 0.3, 0.02), (0, 0.08, top), 0.03, OAK)

def behind_perplexity():
    bookcase()

def behind_grok():
    easel_legs(3.5)
    box((0, 0, 2.7), (1.7, 0.05, 1.5), WHITE, bevel=0.01)
    for k, h in enumerate((0.25, 0.4, 0.34, 0.6, 0.86)):
        box((-0.6 + k * 0.3, -0.04, 2.1 + h / 2), (0.18, 0.03, h), GREY if k < 4 else BLUE, bevel=0)
    line = ((-0.6, 2.55), (-0.3, 2.72), (0.0, 2.66), (0.3, 2.95), (0.62, 3.25))
    for a_, b_ in zip(line, line[1:]):
        rod((a_[0], -0.06, a_[1]), (b_[0], -0.06, b_[1]), 0.022, CHARCOAL)
        ball((b_[0], -0.06, b_[1]), 0.045, CHARCOAL)

def behind_muse():
    easel_legs(3.6)
    box((0, 0, 2.72), (1.5, 0.06, 1.6), 'EDE8DF', bevel=0.01)
    rod((0.3, -0.05, 3.05), (0.3, -0.035, 3.05), 0.3, YELLOW)
    slab((-0.3, -0.04, 2.45), (0.75, 0.02, 0.75), BLUE, y=0.78)
    slab((0.32, -0.05, 2.35), (0.6, 0.02, 0.42), RED, y=-0.2)
    rod((-0.35, -0.06, 3.12), (-0.35, -0.045, 3.12), 0.15, GREEN)

def behind_claude():
    # a building going up: finished floors below, a frame above
    box((0, 0, 0.9), (1.4, 0.7, 1.8), 'F3F1EC', bevel=0)
    for f in range(4):
        z = 1.85 + f * 0.45
        box((0, 0, z), (1.5 - f * 0.12, 0.74 - f * 0.05, 0.06), OAK, bevel=0)
        w = 0.66 - f * 0.06
        if f < 3:
            for x in (-w, 0, w):
                for y in (-0.28, 0.24):
                    rod((x, y, z), (x, y, z + 0.45), 0.03, CHARCOAL)
    box((-0.33, 0, 2.07), (0.6, 0.5, 0.38), BLUE, bevel=0)
    box((0.3, 0, 2.52), (0.5, 0.46, 0.38), WHITE, bevel=0)
    rod((0.62, 0.1, 1.8), (0.62, 0.1, 3.75), 0.03, YELLOW)
    rod((0.75, 0.1, 3.7), (-0.55, 0.1, 3.7), 0.03, YELLOW)
    rod((-0.4, 0.1, 3.7), (-0.4, 0.1, 3.4), 0.01, CHARCOAL)

def behind_gemini():
    rod((0, 0.1, 0.02), (0, 0.1, 3.2), 0.05, CHARCOAL)
    box((0, 0.1, 0.03), (0.9, 0.5, 0.05), CHARCOAL)
    for x, z, w, h in ((0, 3.05, 1.6, 0.95), (-0.42, 2.2, 0.56, 0.6), (0.35, 2.2, 0.32, 0.6)):
        box((x, 0, z), (w, 0.07, h), CHARCOAL, bevel=0.02)
        box((x, -0.04, z), (w - 0.08, 0.02, h - 0.08), WHITE, bevel=0)
        box((x, -0.055, z + h / 2 - 0.12), (w - 0.08, 0.02, 0.1), BLUE, bevel=0)
        for k in range(2):
            box((x, -0.055, z + h / 2 - 0.26 - k * 0.13), ((w - 0.2) * (1 - k * 0.3), 0.02, 0.05), GREY, bevel=0)

def behind_copilot():
    # keys, as big as the time they save
    box((0, 0.1, 1.0), (1.5, 0.5, 2.0), 'E6E0D4', bevel=0.02)
    for x, z, w, c in ((-0.4, 2.36, 0.66, WHITE), (0.36, 2.36, 0.66, WHITE), (0, 3.08, 1.42, BLUE)):
        box((x, 0.08, z), (w, 0.5, 0.66), c, bevel=0.1)
        box((x, -0.18, z), (w - 0.18, 0.04, 0.48), c, bevel=0.03)
    box((0.02, -0.21, 3.08), (0.6, 0.02, 0.05), WHITE, bevel=0)
    slab((0.27, -0.21, 3.14), (0.22, 0.02, 0.05), WHITE, y=0.8)
    slab((0.27, -0.21, 3.02), (0.22, 0.02, 0.05), WHITE, y=-0.8)

def behind_codex():
    # a test bench: every line has passed
    box((0, 0.05, 1.8), (1.6, 0.4, 3.55), CHARCOAL, bevel=0.03)
    box((0, -0.16, 2.75), (1.4, 0.02, 1.45), WHITE, bevel=0)
    for k in range(5):
        rod((-0.5, -0.2, 3.25 - k * 0.26), (-0.5, -0.17, 3.25 - k * 0.26), 0.075, GREEN)
        box((0.12, -0.18, 3.25 - k * 0.26), ((0.8, 0.6, 0.72, 0.5, 0.66)[k], 0.02, 0.06), GREY, bevel=0)

def paper(x=0.0, y=0.0, z=0.16, turn=0.0):
    slab((x, y, z), (0.34, 0.44, 0.012), WHITE, z=turn)
    slab((x, y - 0.0, z + 0.009), (0.22, 0.03, 0.006), BLUE, z=turn)

def stage(n):
    # 0 the brief, 1-7 the project as each agent hands it on, 8 shipped
    cyl((0, 0, 0.08), 0.42, 0.13, 'E6E0D4')
    if n < 3:
        for k in range(1 + n * 2):
            paper(0.03 * k, 0.02 * k, 0.155 + k * 0.02, 0.25 * k)
    if n == 2:
        for k in range(3):
            box((-0.12 + k * 0.13, 0.05, 0.3 + k * 0.05), (0.08, 0.08, 0.14 + k * 0.1), GREY if k < 2 else BLUE, bevel=0)
    if n == 3:
        for x in (-0.3, 0.3):
            box((x, 0, 0.42), (0.03, 0.03, 0.52), OAK, bevel=0)
        for z in (0.17, 0.67):
            box((0, 0, z), (0.63, 0.03, 0.03), OAK, bevel=0)
    if 4 <= n <= 7:
        box((0, 0, 0.42), (0.64, 0.22, 0.54), CHARCOAL, bevel=0.03)
    if 5 <= n <= 7:
        box((0, -0.12, 0.42), (0.56, 0.02, 0.46), WHITE, bevel=0)
    if n in (6, 7):
        box((0, -0.135, 0.59), (0.56, 0.02, 0.1), BLUE, bevel=0)
        box((-0.13, -0.135, 0.41), (0.22, 0.02, 0.18), YELLOW, bevel=0)
        for k in range(3):
            box((0.13, -0.135, 0.47 - k * 0.07), (0.2, 0.02, 0.03), GREY, bevel=0)
        box((0.09, -0.135, 0.26), (0.14, 0.02, 0.05), RED, bevel=0)
    if n == 7:
        rod((0.33, -0.17, 0.66), (0.33, -0.12, 0.66), 0.1, GREEN)
    if n == 8:
        box((0, 0, 0.42), (0.62, 0.5, 0.54), 'C9A27A', bevel=0.02)
        for z in (0.24, 0.6):
            box((0, 0, z), (0.64, 0.52, 0.05), OAK, bevel=0)
        box((0, 0, 0.7), (0.12, 0.53, 0.02), BLUE, bevel=0)
        box((0, -0.262, 0.42), (0.12, 0.02, 0.55), BLUE, bevel=0)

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

def beanbag(color):
    ball((0, 0, 0.36), 0.62, color).scale = (1, 1, 0.58)
    ball((0, 0.24, 0.62), 0.42, color).scale = (1, 0.7, 0.9)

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
    floor_line([(0, -7), (0, 0.2), (-8.4, 0.2), (-8.4, 1.8), (8.4, 1.8)])
    for n in range(9):  # the project moves along the line and grows
        piece(f'stage {n}', lambda: stage(n), (n - 4) * 2.05, 1.8)
    for i, (id_, _) in enumerate(TEAM):
        # same places as deskAt() in path.js: one row, so no desk hides another
        x = (i - 3) * 2.05
        piece(f'seat {id_}', lambda: workstation(id_, CHAR), x, 4.4)
        piece(f'behind {id_}', globals()[f'behind_{id_}'], x, 6.32)
        pendant(x, 3.6)
    for x in (-9, -7.4, 7.4, 9):
        piece('beanbag', lambda: beanbag('CFCAC0'), x, -5.3)
    for x in (-11, 11):
        item('plant', 'potted_plant_01', x, -5.6, x, 2.0)

def contact_room(w, color):
    piece('reception', reception, 0, 1.6)
    piece('name', lambda: sign('screen_manager', 3.4, 1.5, 3.0), 0, 3.6)
    for x in (-1, 1):
        item('armchair', 'modern_arm_chair_01', x * 5.4, -2.6, -x * math.pi / 2, 1.45)
        item('armchair', 'modern_arm_chair_01', x * 5.4, 0.4, -x * math.pi / 2, 1.45)
        item('table', 'coffee_table_round_01', x * 5.4, -1.1, 0, 0.9)
        item('plant', 'potted_plant_02', x * 2.7, 5.4, x, 2.0)
    piece('hire board', lambda: stand_screen('screen_hire', 3.4, 2.2, 2.6), -5.6, 5.8)
    piece('loop board', lambda: stand_screen('screen_loop', 3.4, 2.2, 2.6), 5.6, 5.8)

def project_room(w, color):
    # benches along three sides; the places come from `models` in path.js, seen from the door
    floor_line([(0, -7), (0, -4.4), (-3.9, -4.4), (-3.9, 3.0), (3.9, 3.0), (3.9, -4.4), (0, -4.4)])
    for n, (x, z) in enumerate(BENCHES):
        x, y = 12 - float(x), float(z) - 10.5
        piece(f'project {n}', lambda: bench(n), x, y, 0 if abs(x) < 4.5 else math.copysign(math.pi / 2, -x))
        pendant(x, y)
    for x in (-1, 1):
        item('plant', 'potted_plant_01', x * 6.4, 5.6, x, 1.9)
        piece('pegboard', pegboard, x * 7.75, 0.2, -x * math.pi / 2)

def wall_screen(name, x, z, w, h):
    screen(name, (x, 0, z), w, h)

def gallery():
    # tools and the blog on the far wall
    wall_screen('screen_tech', -5.4, 2.65, 3.9, 3.1)
    wall_screen('screen_blog', 5.6, 2.9, 2.8, 1.5)

def figure(x, y, z, color, size=1.0):
    cyl((x, y, z + 0.1 * size), 0.075 * size, 0.2 * size, color)
    ball((x, y, z + 0.26 * size), 0.07 * size, color)

def system():
    # an AI product and the six systems it is made of, to walk around
    core = (0, 0, 1.62)
    spots = [(-1.2, 0.55, 2.45), (1.2, 0.55, 2.45), (-1.25, 0, 1.5), (1.25, 0, 1.5), (-1.05, -0.8, 0.62), (1.05, -0.8, 0.62)]
    def build():
        cyl((0, 0, 0.12), 1.9, 0.16, 'E6E0D4')
        cyl((0, 0, 0.7), 0.1, 1.1, CHARCOAL)
        box(core, (1.16, 0.4, 0.86), BLUE, bevel=0.06)
        for x, y, z in spots:
            rod(core, (x, y + 0.08, z), 0.035, BLUE)
            rod((x, y + 0.08, 0.15), (x, y + 0.08, z), 0.022, CHARCOAL)
            box((x, y + 0.06, z + 0.19), (0.9, 0.34, 0.04), OAK, bevel=0)
        tops = [(x, y + 0.04, z + 0.21) for x, y, z in spots]
        x, y, z = tops[0]  # AI agent
        figure(x, y, z, BLUE, 1.3)
        x, y, z = tops[1]  # RAG: documents
        for k in range(5):
            box((x - 0.2 + k * 0.1, y, z + 0.15), (0.08, 0.22, 0.24 + (k % 3) * 0.05), (GREEN, WHITE, YELLOW, WHITE, RED)[k], bevel=0)
        x, y, z = tops[2]  # Multi-agent
        for k in range(3):
            figure(x - 0.24 + k * 0.24, y, z, (RED, YELLOW, GREEN)[k])
        x, y, z = tops[3]  # MCP tools: one plug, many sockets
        box((x + 0.12, y, z + 0.13), (0.36, 0.26, 0.26), CHARCOAL)
        rod((x - 0.34, y, z + 0.13), (x - 0.06, y, z + 0.13), 0.05, YELLOW)
        x, y, z = tops[4]  # Fine-tuning: sliders
        for k in range(3):
            rod((x - 0.22 + k * 0.22, y, z), (x - 0.22 + k * 0.22, y, z + 0.32), 0.015, METAL)
            box((x - 0.22 + k * 0.22, y - 0.01, z + (0.1, 0.24, 0.16)[k]), (0.13, 0.08, 0.06), (GREY, BLUE, GREY)[k], bevel=0)
        x, y, z = tops[5]  # Evals and safety: a tick
        slab((x - 0.09, y, z + 0.12), (0.2, 0.08, 0.07), GREEN, y=0.8)
        slab((x + 0.08, y, z + 0.18), (0.36, 0.08, 0.07), GREEN, y=-0.9)
    one_mesh('thing_system', build)
    screen('screen_core', (0, -0.27, 1.62), 1.0, 0.62)
    for n, (x, y, z) in enumerate(spots):
        screen(f'screen_a{n}', (x, y - 0.1, z), 1.24, 0.3)

def torus(loc, major, minor, color, name=None):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=(math.pi / 2, 0, 0), major_radius=major, minor_radius=minor, major_segments=40, minor_segments=8)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return finish(name, mat(color), None)

# ---------- the AI concepts as things, front at -y, standing on a 0.2 plinth ----------
def harness():
    # a control desk: limits, switches and one screen
    box((0, 0.1, 0.6), (1.2, 0.5, 0.8), CHARCOAL)
    top = box((0, -0.05, 1.08), (1.3, 0.7, 0.08), GREY, name='x')
    top.rotation_euler.x = 0.45
    for n in range(4):
        cyl((-0.45 + n * 0.3, -0.2, 1.1), 0.07, 0.1, COLORS[n], glow=0.4)
    box((0, 0.22, 1.42), (0.8, 0.05, 0.4), 'AECBFA', glow=0.8, bevel=0)

def loop():
    cyl((0, 0, 0.4), 0.06, 0.4, METAL)
    torus((0, 0, 1.12), 0.5, 0.07, BLUE, name='ring')  # the web app turns it
    ball((0, 0, 1.12), 0.16, YELLOW, glow=0.8)

def context():
    # a small desk: only so much fits on it
    box((0, 0, 0.92), (1.1, 0.7, 0.07), OAK)
    for x in (-0.48, 0.48):
        for y in (-0.28, 0.28):
            box((x, y, 0.55), (0.06, 0.06, 0.7), OAK, bevel=0)
    for n in range(7):
        box((-0.28, 0, 0.98 + n * 0.045), (0.4, 0.5, 0.03), (WHITE, BLUE, WHITE, YELLOW)[n % 4], bevel=0)
    box((0.26, -0.05, 0.97), (0.36, 0.46, 0.015), WHITE, bevel=0)

def tools():
    box((0, 0, 0.7), (1.0, 0.6, 0.22), GREY)
    box((0, 0, 0.98), (1.1, 0.55, 0.4), RED)
    cyl((0, 0, 1.52), 0.035, 0.8, CHARCOAL).rotation_euler.y = math.pi / 2
    for x in (-0.38, 0.38):
        box((x, 0, 1.34), (0.05, 0.05, 0.38), CHARCOAL, bevel=0)
    box((0, 0, 0.4), (0.7, 0.4, 0.4), GREY)
    for n, x in enumerate((-0.2, 0.0, 0.2)):
        cyl((x, 0.12, 1.28), 0.03, 0.3, (METAL, YELLOW, BLUE)[n])

def memory():
    box((0, 0.1, 0.85), (0.8, 0.6, 1.3), GREY)
    for n, y in enumerate((-0.22, -0.22, -0.42)):  # the top drawer is open
        box((0, y, 0.45 + n * 0.41), (0.7, 0.06, 0.36), WHITE)
        box((0, y - 0.05, 0.45 + n * 0.41), (0.24, 0.04, 0.04), CHARCOAL, bevel=0)
    box((0, -0.3, 1.2), (0.62, 0.2, 0.2), GREY, bevel=0)
    for n in range(4):
        box((-0.22 + n * 0.15, -0.31, 1.4), (0.13, 0.16, 0.2), COLORS[n], bevel=0)

def orchestration():
    # one stand that leads, four players around it
    cyl((0, 0.15, 0.65), 0.04, 0.9, CHARCOAL)
    top = box((0, 0.1, 1.15), (0.7, 0.05, 0.45), CHARCOAL, name='x')
    top.rotation_euler.x = -0.5
    box((0, 0.06, 1.17), (0.5, 0.05, 0.32), WHITE, name='x', bevel=0).rotation_euler.x = -0.5
    for n, (x, y) in enumerate(((-0.55, -0.1), (-0.25, -0.42), (0.25, -0.42), (0.55, -0.1))):
        cyl((x, y, 0.4), 0.1, 0.4, COLORS[n])
        ball((x, y, 0.7), 0.1, COLORS[n])

def guardrails():
    for x in (-0.6, 0.6):
        box((x, 0, 0.7), (0.16, 0.2, 1.0), CHARCOAL)
        ball((x, 0, 1.27), 0.09, RED, glow=0.8)
    for n in range(6):
        box((-0.44 + n * 0.176, 0, 0.95), (0.176, 0.09, 0.16), (RED, WHITE)[n % 2], bevel=0)

def evals():
    cyl((0, 0, 0.75), 0.05, 1.1, CHARCOAL)
    box((0, 0, 1.3), (1.2, 0.06, 0.06), CHARCOAL, name='x').rotation_euler.y = 0.14
    for x, z, c in ((-0.55, 0.98, GREEN), (0.55, 0.82, RED)):
        cyl((x, 0, z + 0.2), 0.012, 0.42, METAL)
        cyl((x, 0, z), 0.26, 0.04, METAL)
        box((x, 0, z + 0.12), (0.2, 0.2, 0.2), c)

def review():
    cyl((0, 0, 0.55), 0.42, 0.7, WHITE)
    cyl((0, 0, 0.94), 0.46, 0.08, CHARCOAL)
    cyl((0, 0, 1.05), 0.34, 0.16, GREEN, glow=0.5)

def thing(n, id_):
    def build():
        cyl((0, 0, 0.12), 0.85, 0.16, 'E6E0D4')
        globals()[id_]()
    one_mesh(f'thing_{id_}', build)
    cyl((0, 0.7, 1.1), 0.025, 2.1, CHARCOAL)
    screen(f'screen_t{n}', (0, 0.66, 2.1), 1.5, 0.36)

THINGS = re.findall(r"\['(\w+)', ([\d.]+), -([\d.]+)\]", open(os.path.join(SRC, 'office', 'path.js')).read())
BENCHES = re.findall(r'\[([\d.]+), ([\d.]+)\]', re.search(r'models = (.*);', open(os.path.join(SRC, 'office', 'path.js')).read()).group(1))
assert len(THINGS) == 9 and len(BENCHES) == 9, (THINGS, BENCHES)

def ai_room(w, color):
    piece('gallery', gallery, 0, 4.4)
    piece('system', system, 0, -0.8)
    floor_line([(0, -7), (0, -2.6)])
    for n, (id_, x, y) in enumerate(THINGS):  # turned to face the aisle
        x, y = float(x) - 12, float(y) - 10.5
        piece(id_, lambda: thing(n, id_), x, y, math.pi / 2 if x < 0 else -math.pi / 2)

for id_, cx, cy, w, door, color in PLAN:
    before, first = set(bpy.context.scene.objects), len(pieces)
    shell(id_, w, color)
    {'home': entrance, 'team': team_room, 'contact': contact_room, 'projects': project_room, 'ai': ai_room}[id_](w, color)
    move(set(bpy.context.scene.objects) - before, cx, cy, 0 if door > 0 else math.pi)
    for n in range(first, len(pieces)):
        pieces[n] = (f'{id_}: {pieces[n][0]}', pieces[n][1], (cx - w / 2, cx + w / 2, cy - DEEP / 2, cy + DEEP / 2))

# hallway: runner, lights, coffee bar at one end and games at the other
first = len(pieces)
box((0, 0, 0.012), (30, 2.6, 0.02), CARPET, bevel=0)
for x in range(-16, 17, 8):
    light(x, 0, 4.5, 0.3)
for side in (-1, 1):
    box((side * (HALF - 0.05), 0, TALL / 2), (0.1, HALL * 2, TALL), PLASTER, bevel=0)
floor_line([(-12, 0), (12, 0)])
piece('coffee bar', coffee_bar, -HALF + 0.9, 0, math.pi / 2)
for y in (-1.4, 0, 1.4):
    item('stool', 'bar_chair_round_01', -HALF + 2.2, y, 0, 1.1)
for n, c in enumerate((RED, BLUE, GREEN)):
    piece('arcade', lambda: arcade(c), HALF - 0.8, -1.5 + n * 1.5, -math.pi / 2)
for n, (x, y) in enumerate(((-4.6, -2.5), (4.6, -2.5), (-15.5, 2.5), (4.2, 2.5), (15.8, 2.5))):
    item('hall plant', PLANTS[n % 3], x, y, n, 1.6)
for n in range(first, len(pieces)):
    pieces[n] = (f'hall: {pieces[n][0]}', pieces[n][1], (-HALF, HALF, -HALL, HALL))

# ---------- the street: what a visitor sees before walking in ----------
LAWN, PAVING, KERB, STONE, BARK, FAR = '9CC490', 'D8D3C8', 'B4B0A8', 'E6E0D4', '7A5C43', 'BFD3E8'
FRONT = -HALL - DEEP  # the face of the building
box((0, FRONT - 32, -0.07), (150, 64, 0.1), LAWN, bevel=0)
box((0, FRONT - 32, -0.045), (5.2, 64, 0.1), KERB, bevel=0)
for k in range(20):
    box((0, FRONT - 0.85 - k * 1.7, 0), (4.8, 1.62, 0.04), PAVING, bevel=0)
# stone piers between the rooms, a dark roof edge, a timber portal over the door
for x in (-HALF, -4, 4, HALF):
    box((x, FRONT - 0.15, TALL / 2), (0.7, 0.5, TALL), STONE, bevel=0.03)
for side in (-1, 1):
    # frames on the street side of the big windows
    for k in range(9):
        box((side * (4.35 + k * 1.91), FRONT - 0.02, 2.35), (0.09, 0.12, 3.1), CHARCOAL, bevel=0)
    for z in (0.84, 3.1, 3.86):
        box((side * 12, FRONT - 0.02, z), (15.3, 0.12, 0.08), CHARCOAL, bevel=0)
box((0, FRONT - 0.2, TALL + 0.3), (HALF * 2 + 1.2, 0.9, 0.6), CHARCOAL, bevel=0.03)
box((0, FRONT - 1.4, 3.95), (8.6, 2.8, 0.16), OAK, bevel=0.03)
for x in (-1, 1):
    box((x * 4.1, FRONT - 2.6, 1.95), (0.22, 0.22, 3.9), OAK, bevel=0.03)
    box((x * 3.6, FRONT - 1.4, 3.85), (0.1, 2.2, 0.04), 'FFF8E8', glow=1.6, bevel=0)
    for n, y in enumerate((-1.9, -7.5, -13)):
        box((x * 3.3, FRONT + y, 0.35), (1.0, 1.0, 0.7), CHARCOAL, bevel=0.04)
        prop('potted_plant_01', (x * 3.3, FRONT + y, 0.3), x * (n + 1), 1.9)
    for y in (-4.7, -10.2, -16):
        cyl((x * 2.75, FRONT + y, 0.35), 0.05, 0.7, CHARCOAL)
        ball((x * 2.75, FRONT + y, 0.74), 0.11, 'FFF4CC', glow=2.5)
    for tx, ty, size in ((9, -7, 1.0), (15.5, -4.5, 1.25), (12.5, -13, 0.9), (24, -8, 1.3)):
        cyl((x * tx, FRONT + ty, 1.1 * size), 0.13 * size, 2.2 * size, BARK)
        for dx, dy, dz, rad in ((0, 0, 3.0, 1.15), (0.65, 0.2, 2.5, 0.8), (-0.6, -0.25, 2.6, 0.85)):
            crown = ball((x * tx + dx * size, FRONT + ty + dy * size, dz * size), rad * size, '5E9A62')
            crown.scale.z = 0.88
screen('screen_front', (0, FRONT - 0.75, 5.35), 8.4, 1.7)
# a pale skyline far behind the building
for k in range(26):
    tall = 9 + (k * 53 % 17)
    box((-75 + k * 6, 48 + (k * 29 % 14), tall / 2), (4.6, 4, tall), FAR, glow=0.25, bevel=0)

# ---------- nothing may overlap, stick through a wall, or stand where visitors walk ----------
bpy.context.view_layer.update()
LANES = [('hallway', -13.2, 13.2, -1.2, 1.2)]
for id_, cx, cy, w, door, color in PLAN:
    stop = -DEEP - HALL if id_ == 'home' else cy - (1 if door > 0 else -1) * 4.4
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
# footprints for walking on foot: everything below head height
with open(os.path.join(SRC, 'office', 'solids.json'), 'w') as f:
    f.write('[\n' + ',\n'.join(json.dumps([round(v, 2) for v in (b[0], b[1], -b[3], -b[2])]) for _, _, b in solids if b[4] < 1.7) + '\n]\n')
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
    if o.type != 'MESH' or (o.parent and not o.parent.name.startswith(('bot_', 'arm_', 'slide_'))) or o.name in ('floor', 'ceiling') or o.name.startswith(('screen_', 'sign_', 'door_', 'glass_', 'slide_', 'node_', 'ring', 'prop_', 'thing_', 'model_')):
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
    if image.size[0] > 512 and not image.name.startswith(('skin_', 'male_', 'female_')):  # faces stay sharp
        image.scale(512, 512)

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'office.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True,
                          export_draco_mesh_compression_enable=True,  # decoder sits in public/draco
                          export_image_format='AUTO', export_jpeg_quality=78)  # AUTO: hair needs its alpha
