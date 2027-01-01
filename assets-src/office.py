# Virtual developer office, one room per page section. Run: blender -b -P assets-src/office.py
import bpy, math, os, random
import numpy as np

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)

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
WHITE, LIGHT, GREY, DARK, WOOD = 'F8F9FA', 'DADCE0', 'BDC1C6', 'AECBFA', 'F1D9B5'
COLORS = [BLUE, RED, YELLOW, GREEN]
PLASTER, CHARCOAL = 'EDE8DF', '3C4043'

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

# ---------- real furniture (CC0, polyhaven.com) ----------
import json
ASSETS = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'polyhaven')
templates = {}
shelf_levels = []

def load(name, budget=6000):
    path = os.path.join(ASSETS, name, f'{name}.gltf')
    before = set(bpy.data.objects)
    bpy.ops.import_scene.gltf(filepath=path)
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

for name, budget in (('modern_arm_chair_01', 3000), ('sofa_02', 2800),
                     ('coffee_table_round_01', 1200), ('potted_plant_01', 5000), ('potted_plant_02', 4000),
                     ('potted_plant_04', 3000), ('steel_frame_shelves_01', 1500), ('bar_chair_round_01', 1500),
                     ('classic_laptop', 1500), ('round_wooden_table_01', 1500), ('metal_toolbox', 6000), ('cardboard_box_01', 800)):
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

def smooth(o, angle=40):
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(angle))
    return o

def rounded(loc, size, r, color, glow=0.0, edge=0.03):
    # a slab with round corners seen from above, and a soft rim
    w, d, h = size
    outline = [(sx * (w / 2 - r) + r * math.cos(a), sy * (d / 2 - r) + r * math.sin(a))
               for sx, sy, start in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3))
               for a in [(start + k / 10) * math.pi / 2 for k in range(11)]]
    bend = [(edge * (1 - math.sin(a)), edge * (1 - math.cos(a))) for a in (0, math.pi / 6, math.pi / 3, math.pi / 2)]
    rings = [(i, -h / 2 + up) for i, up in bend] + [(i, h / 2 - up) for i, up in reversed(bend)]
    last = len(rings) - 1
    n = len(outline)
    points = [(x * (1 - 2 * inset / w), y * (1 - 2 * inset / d), z) for inset, z in rings for x, y in outline]
    faces = [[k * n + i, k * n + (i + 1) % n, (k + 1) * n + (i + 1) % n, (k + 1) * n + i] for k in range(last) for i in range(n)]
    faces += [list(range(n))[::-1], list(range(last * n, (last + 1) * n))]
    mesh = bpy.data.meshes.new('rounded')
    mesh.from_pydata(points, [], faces)
    o = bpy.data.objects.new('rounded', mesh)
    o.location = loc
    bpy.context.collection.objects.link(o)
    mesh.materials.append(mat(color, glow))
    return smooth(o)

def column(x, y, low, high, r, color, top=None):
    bpy.ops.mesh.primitive_cone_add(vertices=28, radius1=r, radius2=top or r, depth=high - low, location=(x, y, (low + high) / 2))
    return smooth(finish(None, mat(color), None))

# felt and carpet in the brand colors, a little muted
FELT = [soft(c, 0.2) for c in COLORS]
PASTEL = [soft(c, 0.5) for c in COLORS]
FINISH.update({c: (0.95, 0.0) for c in FELT + PASTEL})
ZONE = {'home': 0, 'team': 0, 'contact': 3, 'projects': 2, 'ai': 1}  # which color each neighborhood has

def rug(x, y, w, d, color, amount=0.55):
    shade = soft(color, amount)
    FINISH[shade] = (0.95, 0.0)
    rounded((x, y, 0.028), (w, d, 0.006), min(w, d) * 0.45, shade, edge=0.002)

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
for name, socket in (('rough', 'Roughness'), ('nor', 'Normal')):
    tex = wood.node_tree.nodes.new('ShaderNodeTexImage')
    tex.image = bpy.data.images.load(os.path.join(ASSETS, 'floor', f'laminate_floor_02_{name}.jpg'))
    tex.image.colorspace_settings.name = 'Non-Color'
    out = tex.outputs['Color']
    if name == 'nor':
        bump = wood.node_tree.nodes.new('ShaderNodeNormalMap')
        wood.node_tree.links.new(out, bump.inputs['Color'])
        out = bump.outputs['Normal']
    wood.node_tree.links.new(out, bsdf.inputs[socket])
floor.data.materials.append(wood)

# ceiling: one-sided, so it closes the rooms from inside and disappears from above
bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 0, TALL), rotation=(math.pi, 0, 0))
ceiling = bpy.context.object
ceiling.name = 'ceiling'
ceiling.scale = floor.dimensions
paint_ = mat('FAFAF8', 0.35).copy()
paint_.use_backface_culling = True
ceiling.data.materials.append(paint_)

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
        light(x, 3.7, 4.5, 0.3)
        bpy.ops.mesh.primitive_torus_add(location=(x, -1.2, TALL - 0.32), major_radius=1.15, minor_radius=0.06, major_segments=40, minor_segments=8)
        finish(None, mat('FFF8E8', 1.6), None)
    for y in (-5, 0, 5):
        box((0, y, TALL - 0.13), (w - 0.3, 0.12, 0.24), OAK, bevel=0)
    # felt between the beams: quiet rooms, and each neighborhood has its color
    n = int((w - 0.6) // 1.9)
    for row, y in enumerate((-6.2, -3.9, -2.6, 1.3, 2.6, 6.2)):
        for k in range(n):
            shade = PASTEL[ZONE[id_]] if (k + row) % 3 == 0 else 'F3F1EC'
            at = ((k - (n - 1) / 2) * 1.9, y, TALL - 0.13)
            if id_ == 'ai':  # round pads over the round things
                if (k + row) % 2:
                    drum((at[0], y, TALL - 0.16), 0.62, 0.07, shade, glow=0.3)
            else:
                box(at, (1.8, 0.05, 0.22), shade, bevel=0.02)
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
    # in the order they were made: the first part gives the object its axes, so each build has the same footprints
    parts = [o for o in bpy.context.scene.objects if o not in before and not o.name.startswith(('ring', 'screen_'))]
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
    # a corner shop: brick base, framed glass with goods behind it, a scalloped awning
    box((0, 0.1, 1.02), (1.36, 0.86, 0.05), 'DCDAD5', bevel=0.01)
    box((0, 0.2, 1.42), (1.2, 0.5, 0.78), 'F1D9B5', bevel=0.012)
    box((0, 0.18, 1.83), (1.28, 0.6, 0.05), 'F3F1EC', bevel=0.012)
    box((0, 0.2, 1.88), (1.16, 0.46, 0.06), CHARCOAL, bevel=0.01)
    for n in range(2):
        box((-0.14, -0.065, 1.07 + n * 0.055), (0.72, 0.04, 0.05), 'A5654E', bevel=0.008)
    for x, w in ((-0.14, 0.7), (0.44, 0.26)):  # shop window, door
        low, high = (1.17, 1.6) if x < 0 else (1.05, 1.6)
        box((x, -0.052, (low + high) / 2), (w, 0.01, high - low), '3A424C', bevel=0)
        for side in (-1, 1):
            box((x + side * w / 2, -0.075, (low + high) / 2), (0.03, 0.05, high - low + 0.03), OAK, bevel=0.006)
        for z in (low, high):
            box((x, -0.075, z), (w, 0.05, 0.03), OAK, bevel=0.006)
    box((-0.14, -0.07, 1.385), (0.018, 0.03, 0.43), OAK, bevel=0)
    box((-0.14, -0.1, 1.15), (0.78, 0.09, 0.025), WHITE, bevel=0.006)
    for n, c in enumerate((RED, YELLOW, GREEN, BLUE, YELLOW, RED)):
        x = -0.43 + n * 0.115
        if n % 2:
            ball((x, -0.066, 1.215), 0.038, c)
        else:
            box((x, -0.066, 1.225), (0.07, 0.02, 0.08 + 0.02 * n), c, bevel=0.005)
    ball((0.35, -0.1, 1.32), 0.016, METAL)
    for n in range(9):  # the cloth and its round hem
        x, c = -0.56 + n * 0.14, (BLUE, WHITE)[n % 2]
        slab((x, -0.2, 1.7), (0.14, 0.32, 0.014), c, x=0.42)
        box((x, -0.345, 1.615), (0.14, 0.012, 0.05), c, bevel=0)
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.07, depth=0.012, location=(x, -0.345, 1.59), rotation=(math.pi / 2, 0, 0))
        finish(None, mat(c), None)
    box((0, -0.06, 1.95), (0.86, 0.04, 0.16), CHARCOAL, bevel=0.012)
    box((0, -0.085, 1.95), (0.62, 0.012, 0.035), YELLOW, glow=0.8, bevel=0)
    for x, y, turn, size in ((-0.5, -0.24, 0.2, 0.3), (-0.27, -0.25, -0.3, 0.22)):
        goods(x, y, 1.045, turn, size)

def goods(x, y, z, turn, size):
    data = templates['cardboard_box_01']
    wide = max(v.co.x for v in data.vertices) - min(v.co.x for v in data.vertices)
    prop('cardboard_box_01', (x, y, z), turn, size * 0.8 / wide)

def model_hotel():
    # a tower and a wing: windows set into the wall with sills, balconies, a lit lobby under the canopy
    WARM, DIM = 'FFE3A3', '7FA3C7'
    box((0, 0.1, 1.03), (1.24, 0.86, 0.06), 'DCDAD5', bevel=0.01)
    def front(cx, width, y, low, rows, columns, step, face, balcony):
        # piers and bands stand before the glass, so every window is a real recess
        gap = width / columns
        for k in range(columns + 1):
            box((cx - width / 2 + k * gap, y, low + rows * step / 2), (gap * 0.42 if 0 < k < columns else gap * 0.3, 0.05, rows * step), face, bevel=0.006)
        for r in range(rows + 1):
            box((cx, y, low + r * step), (width + 0.02, 0.054, step * 0.36), face, bevel=0.006)
        for r in range(rows):
            for k in range(columns):
                x, z = cx - width / 2 + (k + 0.5) * gap, low + (r + 0.5) * step
                lit = (r * 3 + k * 5) % 4 != 0
                box((x, y + 0.022, z), (gap * 0.66, 0.006, step * 0.72), WARM if lit else DIM, glow=0.3 if lit else 0.0, bevel=0)
                box((x, y - 0.004, z), (0.008, 0.012, step * 0.68), CHARCOAL, bevel=0)
                box((x, y - 0.03, z - step * 0.33), (gap * 0.66, 0.03, 0.012), 'F8F9FA', bevel=0)
                if balcony and k in (0, columns - 1) and r:
                    box((x, y - 0.07, z - step * 0.34), (gap * 0.8, 0.09, 0.014), 'F8F9FA', bevel=0)
                    box((x, y - 0.112, z - step * 0.2), (gap * 0.8, 0.008, step * 0.26), DIM, bevel=0)
    box((-0.14, 0.15, 1.73), (0.66, 0.5, 1.34), 'F3F1EC', bevel=0.012)
    box((0.38, 0.17, 1.42), (0.38, 0.46, 0.72), 'E6E0D4', bevel=0.012)
    front(-0.14, 0.66, -0.125, 1.36, 5, 4, 0.2, 'F3F1EC', True)
    front(0.38, 0.38, -0.085, 1.3, 2, 2, 0.2, 'E6E0D4', False)
    box((-0.14, 0.15, 2.42), (0.72, 0.58, 0.04), 'F8F9FA', bevel=0.01)
    box((0.38, 0.17, 1.79), (0.42, 0.52, 0.03), 'F8F9FA', bevel=0.01)
    box((-0.28, 0.26, 2.48), (0.16, 0.14, 0.1), 'B4B0A8', bevel=0.01)
    box((0.3, 0.2, 1.83), (0.12, 0.12, 0.06), 'B4B0A8', bevel=0.01)
    box((-0.14, -0.105, 1.17), (0.5, 0.01, 0.2), WARM, glow=0.3, bevel=0)  # lobby
    for x in (-0.38, -0.22, -0.06, 0.1):
        box((x, -0.115, 1.17), (0.014, 0.02, 0.22), CHARCOAL, bevel=0)
    box((-0.14, -0.24, 1.29), (0.58, 0.3, 0.035), GREEN, bevel=0.01)
    box((-0.14, -0.392, 1.29), (0.5, 0.008, 0.012), WARM, glow=0.3, bevel=0)
    for x in (-0.38, 0.1):
        rod((x, -0.35, 1.06), (x, -0.35, 1.28), 0.013, METAL)
        cyl((x, -0.35, 1.065), 0.026, 0.02, METAL)
    box((-0.14, -0.27, 1.064), (0.3, 0.22, 0.01), RED, bevel=0)
    box((-0.14, -0.08, 2.53), (0.5, 0.04, 0.14), GREEN, bevel=0.012)
    for x in (-0.3, 0.02):
        rod((x, -0.07, 2.42), (x, -0.07, 2.5), 0.01, METAL)
    for x, y in ((0.5, -0.22), (0.26, -0.2), (-0.56, -0.2)):
        cyl((x, y, 1.09), 0.04, 0.07, 'B08A62')
        ball((x, y, 1.17), 0.075, '5E9A62')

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

def upright(loc, size, r, color, glow=0.0, edge=0.03):
    # a slab with round corners seen from the front: (wide, tall, deep)
    o = rounded((0, 0, 0), size, r, color, glow, edge)
    o.rotation_euler.x = math.pi / 2
    o.location = loc
    return o

def arcade(color):
    upright((0, 0.02, 1.2), (1.1, 2.38, 0.84), 0.3, color, edge=0.1)
    upright((0, -0.42, 1.68), (0.86, 0.76, 0.1), 0.16, CHARCOAL)
    upright((0, -0.48, 1.68), (0.7, 0.6, 0.03), 0.1, 'AECBFA', glow=1.0, edge=0.01)
    rounded((0, -0.52, 1.1), (0.95, 0.44, 0.1), 0.2, CHARCOAL)
    for k, c in enumerate((RED, YELLOW)):
        ball((-0.2 + k * 0.4, -0.58, 1.19), 0.05, c)

def sign(name, w, h, z):
    screen(name, (0, 0, z), w, h)
    for x in (-w * 0.4, w * 0.4):
        cyl((x, 0.05, (z + h / 2 + TALL) / 2), 0.012, TALL - z - h / 2, CHARCOAL)

# ---------- what makes it a campus: booths, soft seating, a kitchen, murals ----------
def arc_wall(r, thick, low, high, start, end, color, steps=24):
    # a curved wall from one angle to another
    turns = [start + (end - start) * k / steps for k in range(steps + 1)]
    points = [(q * math.cos(a), q * math.sin(a), z) for a in turns for q, z in ((r, low), (r, high), (r - thick, high), (r - thick, low))]
    faces = [[k * 4 + i, k * 4 + 4 + i, k * 4 + 4 + (i + 1) % 4, k * 4 + (i + 1) % 4] for k in range(steps) for i in range(4)]
    return made_of(points, faces + [[0, 1, 2, 3], [steps * 4 + i for i in (3, 2, 1, 0)]], color)

def phone_booth(color):
    # a round pod with a curved glass door
    arc_wall(0.57, 0.06, 0, 2.3, math.radians(-30), math.radians(210), color)
    arc_wall(0.55, 0.02, 0.06, 2.3, math.radians(210), math.radians(330), GLASS, steps=12).name = 'glass_booth'
    drum((0, 0, 0.02), 0.57, 0.05, color)
    drum((0, 0, 2.28), 0.59, 0.12, color)
    rod((0.22, -0.55, 0.9), (0.22, -0.55, 1.35), 0.018, METAL)
    drum((0, 0.16, 1.0), 0.34, 0.05, OAK)
    column(0, -0.1, 0.05, 0.62, 0.17, CHARCOAL, 0.2)
    drum((0, 0, 2.24), 0.25, 0.03, 'FFF8E8', glow=1.6)

def banquette(w, color):
    rounded((0, 0, 0.24), (w, 0.8, 0.4), 0.2, color, edge=0.06)
    rounded((0, 0.32, 0.72), (w, 0.2, 0.72), 0.1, color, edge=0.05)
    for k in (-1, 1):
        rounded((k * w * 0.3, 0.14, 0.62), (0.44, 0.16, 0.36), 0.07, FELT[2 if color != FELT[2] else 0], edge=0.05)

def pouf(x, y, color):
    rounded((x, y, 0.22), (0.56, 0.56, 0.42), 0.27, color, edge=0.05)

def huddle():
    # a quick meeting: a round table, soft stools, a whiteboard
    column(0, 0, 0.66, 0.71, 0.62, WHITE)
    column(0, 0, 0, 0.66, 0.05, METAL)
    column(0, 0, 0, 0.04, 0.34, METAL)
    for k in range(4):
        a = k * math.tau / 4 + 0.5
        pouf(1.05 * math.cos(a), 1.05 * math.sin(a), FELT[k])

def whiteboard():
    box((0, 0, 1.35), (2.0, 0.05, 1.2), WHITE, bevel=0.01)
    for x in (-0.9, 0.9):
        box((x, 0, 0.66), (0.05, 0.05, 1.3), METAL, bevel=0)
        box((x, 0, 0.03), (0.06, 0.6, 0.05), METAL, bevel=0)
    for side in (-1, 1):
        for k, c in enumerate((YELLOW, BLUE, GREEN, RED, YELLOW, BLUE)):
            box((-0.7 + k % 3 * 0.26, side * 0.03, 1.66 - k // 3 * 0.26), (0.2, 0.01, 0.2), c, bevel=0)
        for k in range(3):
            box((0.45, side * 0.03, 1.66 - k * 0.16), (0.7 - k * 0.14, 0.01, 0.03), CHARCOAL, bevel=0)

def kitchen():
    coffee_bar()
    # a fridge with a glass door and drinks in rows
    box((-2.72, 0.1, 1.0), (0.8, 0.7, 2.0), WHITE, bevel=0.04)
    box((-2.72, -0.26, 1.05), (0.64, 0.02, 1.7), CHARCOAL, bevel=0)
    for k in range(20):
        column(-2.96 + k % 5 * 0.12, -0.3, 0.3 + k // 5 * 0.4, 0.54 + k // 5 * 0.4, 0.04, COLORS[(k + k // 5) % 4])
    # open shelves with snack jars
    for z in (2.15, 2.6):
        box((0.3, 0.32, z), (3.6, 0.3, 0.05), OAK, bevel=0)
        for k in range(9):
            column(-1.2 + k * 0.38, 0.32, z + 0.03, z + 0.28, 0.11, COLORS[(k + int(z)) % 4])
    column(1.6, 0, 1.29, 1.42, 0.14, WHITE, 0.24)
    for k, c in enumerate((RED, YELLOW, GREEN, RED, YELLOW)):
        ball((1.6 + 0.12 * math.cos(k * 1.26), 0.12 * math.sin(k * 1.26), 1.47), 0.08, c)

def foosball():
    box((0, 0, 0.82), (1.5, 0.84, 0.22), OAK, bevel=0.02)
    box((0, 0, 0.935), (1.36, 0.7, 0.01), '9CC490', bevel=0)
    for x in (-0.64, 0.64):
        for y in (-0.32, 0.32):
            box((x, y, 0.36), (0.09, 0.09, 0.72), CHARCOAL, bevel=0)
    for k in range(6):
        x = -0.55 + k * 0.22
        rod((x, -0.62, 1.0), (x, 0.62, 1.0), 0.014, METAL)
        for y in (-0.2, 0, 0.2):
            box((x, y, 0.99), (0.04, 0.06, 0.13), (RED, BLUE)[k % 2], bevel=0)

def mural(x, side):
    # big calm shapes on a side wall; `side` points into the room
    wall = x + side * 0.02
    for y, z, size, c in ((-3.2, 1.5, 1.0, 0), (-1.5, 2.5, 0.62, 2), (0.3, 1.2, 0.8, 1), (1.9, 2.35, 0.95, 3), (3.7, 1.35, 0.7, 2), (4.9, 2.6, 0.5, 0)):
        disc = column(wall, y, z - 0.012, z + 0.012, size, FELT[c])
        disc.rotation_euler.y = math.pi / 2
    for y, z, long, c in ((-2.3, 3.4, 2.4, 1), (1.0, 3.5, 1.9, 0), (3.6, 3.3, 1.7, 3)):
        bar = rounded((wall, y, z), (0.34, long, 0.024), 0.168, FELT[c], edge=0.005)
        bar.rotation_euler.y = math.pi / 2

# ---------- rooms, each built around its middle with the door at -y ----------
def entrance(w, color):
    rug(0, -0.9, 6.6, 4.2, BLUE)
    for side in (-1, 1):
        mural(side * (w / 2 - 0.1), -side)
    piece('welcome', lambda: sign('screen_welcome', 3.6, 1.1, 3.65), 0, -3.6, math.pi)
    item('sofa left', 'sofa_02', -2.7, -1.0, math.pi / 2, 1.4)
    item('sofa right', 'sofa_02', 2.7, -1.0, -math.pi / 2, 1.4)
    for x in (-3.1, 3.1):
        item('plant', 'potted_plant_01', x, -4.6, x, 1.9)
        item('plant', 'potted_plant_02', x, 2.4, x, 1.9)

def team_room(w, color):
    rug(-6.6, -3.9, 6.4, 4.0, BLUE)
    rug(7.6, -3.9, 6.0, 4.0, YELLOW)
    rug(0, 4.3, 17, 4.6, BLUE, 0.75)
    piece('huddle', huddle, -6.0, -3.9)
    piece('whiteboard', whiteboard, -9.2, -3.2, 0.5)
    piece('team sofa', lambda: banquette(3.2, FELT[1]), 6.4, -3.0)
    for n, x in enumerate((-10.9, -9.5, 9.5, 10.9)):
        piece('booth', lambda: phone_booth(FELT[n]), x, 5.3)
    floor_line([(0, -7), (0, 0.2), (-8.4, 0.2), (-8.4, 1.8), (8.4, 1.8)])
    for n in range(9):  # the project moves along the line and grows
        piece(f'stage {n}', lambda: stage(n), (n - 4) * 2.05, 1.8)
    for i, (id_, _) in enumerate(TEAM):
        # same places as deskAt() in path.js: one row, so no desk hides another
        x = (i - 3) * 2.05
        piece(f'seat {id_}', lambda: workstation(id_, CHAR), x, 4.4)
        piece(f'behind {id_}', globals()[f'behind_{id_}'], x, 6.32)
        pendant(x, 3.6)
    for n, x in enumerate((5.6, 7.2, 8.8)):
        piece('beanbag', lambda: beanbag(FELT[(0, 2, 3)[n]]), x, -5.3)
    for x in (-11, 11):
        item('plant', 'potted_plant_01', x, -5.6, x, 2.0)

def contact_room(w, color):
    rug(0, 1.6, 7.4, 4.4, GREEN)
    for x in (-1, 1):
        rug(x * 5.4, -1.1, 3.4, 5.4, (YELLOW, BLUE)[x > 0])
        piece('books', bookcase, x * 7.3, 3.4, -x * math.pi / 2)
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
    rug(0, -0.7, 7.2, 7.0, YELLOW, 0.65)
    # benches along three sides; the places come from `models` in path.js, seen from the door
    floor_line([(0, -7), (0, -4.4), (-3.9, -4.4), (-3.9, 3.0), (3.9, 3.0), (3.9, -4.4), (0, -4.4)])
    for n, (x, z) in enumerate(BENCHES):
        x, y = 12 - float(x), float(z) - 10.5
        piece(f'project {n}', lambda: bench(n), x, y, 0 if abs(x) < 4.5 else math.copysign(math.pi / 2, -x))
        pendant(x, y)
    for x in (-1, 1):
        item('plant', 'potted_plant_01', x * 6.4, 5.6, x, 1.9)
        piece('pegboard', pegboard, x * 7.75, 0.2, -x * math.pi / 2)

# ---------- soft shapes: the AI room has no sharp boxes ----------
def made_of(points, faces, color, loc=(0, 0, 0), glow=0.0):
    mesh = bpy.data.meshes.new('shape')
    mesh.from_pydata(points, [], faces)
    o = bpy.data.objects.new('shape', mesh)
    o.location = loc
    bpy.context.collection.objects.link(o)
    mesh.materials.append(mat(color, glow))
    return smooth(o)

def lathe(loc, rings, color, glow=0.0, sides=28):
    # (radius, height) pairs turned around the upright axis, closed at both ends
    points = [(r * math.cos(k * math.tau / sides), r * math.sin(k * math.tau / sides), z) for r, z in rings for k in range(sides)]
    faces = [[j * sides + k, j * sides + (k + 1) % sides, (j + 1) * sides + (k + 1) % sides, (j + 1) * sides + k] for j in range(len(rings) - 1) for k in range(sides)]
    faces += [list(range(sides))[::-1], list(range((len(rings) - 1) * sides, len(rings) * sides))]
    return made_of(points, faces, color, loc, glow)

def drum(loc, r, h, color, glow=0.0, sides=28):
    # a disc or can with a soft rim, standing on loc
    e = min(r, h) * 0.3
    return lathe(loc, [(r - e, 0), (r - e * 0.3, e * 0.3), (r, e), (r, h - e), (r - e * 0.3, h - e * 0.3), (r - e, h)], color, glow, sides)

def tube(points, r, color):
    # a bent pipe through the points
    curve = bpy.data.curves.new('tube', 'CURVE')
    curve.dimensions, curve.bevel_depth, curve.bevel_resolution, curve.resolution_u, curve.use_fill_caps = '3D', r, 2, 8, True
    line = curve.splines.new('BEZIER')
    line.bezier_points.add(len(points) - 1)
    for p, co in zip(line.bezier_points, points):
        p.co = co
        p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('tube', curve)
    bpy.context.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH')
    o = bpy.context.object
    o.data.materials.clear()
    o.data.materials.append(mat(color))
    return smooth(o)

def outline(w, h, r, steps=10):
    return [(sx * (w / 2 - r) + r * math.cos(a), sz * (h / 2 - r) + r * math.sin(a))
            for sx, sz, q in ((1, 1, 0), (-1, 1, 1), (-1, -1, 2), (1, -1, 3))
            for a in [(q + k / steps) * math.pi / 2 for k in range(steps + 1)]]

def soft_screen(name, loc, w, h, r, rim, edge=0.05):
    # like screen(), with round corners and a colored rim
    back = rounded((0, 0, 0), (w + edge * 2, h + edge * 2, 0.09), r + edge, rim)
    back.rotation_euler.x = math.pi / 2
    back.location = (loc[0], loc[1] + 0.055, loc[2])
    shape = outline(w, h, r)
    o = made_of([(x, 0, z) for x, z in shape], [list(range(len(shape)))], DARK, loc)
    uv = o.data.uv_layers.new(name='UVMap')
    for spot in o.data.loops:
        x, z = shape[spot.vertex_index]
        uv.data[spot.index].uv = (x / w + 0.5, z / h + 0.5)
    o.name = name
    o.data.materials[0] = mat(DARK).copy()

def gallery():
    # tools and the blog on the far wall
    soft_screen('screen_tech', (-5.4, 0, 2.65), 3.9, 3.1, 0.22, WHITE, 0.07)
    soft_screen('screen_blog', (5.6, 0, 2.9), 2.8, 1.5, 0.22, WHITE, 0.07)

def figure(x, y, z, color, size=1.0):
    # a little person, like a game piece
    lathe((x, y, z), [(a * size, b * size) for a, b in ((0.085, 0), (0.09, 0.02), (0.07, 0.07), (0.055, 0.13), (0.06, 0.17), (0.035, 0.2))], color, sides=16)
    ball((x, y, z + 0.26 * size), 0.075 * size, color)

def system():
    # an AI product and the six systems it is made of: a tree to walk around
    spots = [(-1.2, 0.55, 2.45), (1.2, 0.55, 2.45), (-1.25, 0, 1.5), (1.25, 0, 1.5), (-1.05, -0.8, 0.62), (1.05, -0.8, 0.62)]
    def build():
        drum((0, 0, 0.04), 1.9, 0.16, 'E6E0D4', sides=56)
        lathe((0, 0, 0.19), [(0.55, 0), (0.5, 0.03), (0.24, 0.1), (0.12, 0.3), (0.09, 0.6), (0.1, 0.85), (0.2, 1.0)], WHITE)
        lens = lathe((0, 0, 0), [(0.2, -0.3), (0.42, -0.25), (0.58, -0.12), (0.63, 0.04), (0.6, 0.2), (0.52, 0.27)], BLUE, sides=48)
        lens.rotation_euler.x = math.pi / 2
        lens.location = (0, 0, 1.62)
        for n, (x, y, z) in enumerate(spots):
            side = 1 if x > 0 else -1
            low = max(0.35, z - 0.75)
            tube([(side * 0.05, 0.05, low), (x * 0.55, y * 0.6 + 0.08, low + 0.12), (x, y + 0.1, z + 0.18)], 0.032, WHITE)
            drum((x, y + 0.08, z + 0.17), 0.36, 0.045, OAK)
        tops = [(x, y + 0.04, z + 0.215) for x, y, z in spots]
        x, y, z = tops[0]  # AI agent: a small robot
        lathe((x, y, z), [(0.09, 0), (0.14, 0.03), (0.15, 0.12), (0.11, 0.2), (0.05, 0.22)], BLUE)
        ball((x, y, z + 0.33), 0.155, WHITE)
        visor = drum((0, 0, 0), 0.105, 0.05, CHARCOAL)
        visor.rotation_euler.x = math.pi / 2
        visor.location = (x, y - 0.115, z + 0.33)
        for k in (-0.04, 0.04):
            ball((x + k, y - 0.168, z + 0.34), 0.018, 'AECBFA', glow=0.8)
        rod((x, y, z + 0.46), (x, y, z + 0.55), 0.01, METAL)
        ball((x, y, z + 0.57), 0.028, RED)
        x, y, z = tops[1]  # RAG: stored documents and a magnifier
        for k in range(3):
            drum((x - 0.06, y + 0.04, z + k * 0.115), 0.19, 0.1, (GREEN, WHITE, GREEN)[k])
        torus((x + 0.12, y - 0.2, z + 0.27), 0.11, 0.02, YELLOW)
        rod((x + 0.2, y - 0.2, z + 0.19), (x + 0.29, y - 0.2, z + 0.08), 0.022, YELLOW)
        x, y, z = tops[2]  # Multi-agent
        for k in range(3):
            figure(x - 0.21 + k * 0.21, y - (k == 1) * 0.1, z, (RED, YELLOW, GREEN)[k], 1.15)
        x, y, z = tops[3]  # MCP tools: one plug, many sockets
        plug = lathe((0, 0, 0), [(0.05, -0.16), (0.1, -0.12), (0.13, 0), (0.13, 0.1), (0.11, 0.13)], YELLOW)
        plug.rotation_euler.y = -math.pi / 2
        plug.location = (x + 0.04, y, z + 0.14)
        for k in (-0.05, 0.05):
            rod((x - 0.08, y + k, z + 0.14), (x - 0.24, y + k, z + 0.14), 0.016, METAL)
        tube([(x + 0.18, y, z + 0.14), (x + 0.27, y + 0.04, z + 0.1), (x + 0.24, y + 0.18, z + 0.03), (x, y + 0.24, z + 0.03)], 0.022, CHARCOAL)
        x, y, z = tops[4]  # Fine-tuning: sliders
        for k in range(3):
            rod((x - 0.2 + k * 0.2, y, z), (x - 0.2 + k * 0.2, y, z + 0.34), 0.016, METAL)
            ball((x - 0.2 + k * 0.2, y, z + (0.1, 0.25, 0.17)[k]), 0.065, (RED, BLUE, YELLOW)[k])
        x, y, z = tops[5]  # Evals and safety: a medal with a tick
        medal = drum((0, 0, 0), 0.2, 0.07, GREEN)
        medal.rotation_euler.x = math.pi / 2
        medal.location = (x, y + 0.03, z + 0.2)
        for a, b in (((-0.09, 0.2), (-0.025, 0.13)), ((-0.025, 0.13), (0.1, 0.28))):
            rod((x + a[0], y - 0.05, z + a[1]), (x + b[0], y - 0.05, z + b[1]), 0.02, WHITE)
        for a, b in ((-0.09, 0.2), (-0.025, 0.13), (0.1, 0.28)):
            ball((x + a, y - 0.05, z + b), 0.02, WHITE)
    one_mesh('thing_system', build)
    soft_screen('screen_core', (0, -0.36, 1.62), 1.02, 1.02, 0.509, WHITE, 0.03)
    for n, (x, y, z) in enumerate(spots):
        soft_screen(f'screen_a{n}', (x, y - 0.34, z), 1.16, 0.28, 0.139, (BLUE, RED, YELLOW, GREEN)[n % 4], 0.035)

def torus(loc, major, minor, color, name=None):
    bpy.ops.mesh.primitive_torus_add(location=loc, rotation=(math.pi / 2, 0, 0), major_radius=major, minor_radius=minor, major_segments=40, minor_segments=8)
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return smooth(finish(name, mat(color), None))

# ---------- the AI concepts as things, front at -y, standing on a 0.2 plinth ----------
STEM = [(0.34, 0), (0.3, 0.04), (0.12, 0.12), (0.08, 0.3)]

def harness():
    # a control desk: limits, switches and one round screen
    lathe((0, 0.05, 0.19), STEM + [(0.09, 0.65), (0.22, 0.8)], WHITE)
    top = rounded((0, 0, 1.06), (1.3, 0.66, 0.1), 0.32, WHITE)
    top.rotation_euler.x = 0.45
    for n in range(4):
        drum((-0.39 + n * 0.26, -0.14, 1.03), 0.075, 0.07, COLORS[n], glow=0.2)
    dial = drum((0, 0, 0), 0.25, 0.06, 'AECBFA', glow=0.6)
    dial.rotation_euler.x = math.pi / 2
    dial.location = (0, 0.27, 1.5)
    torus((0, 0.24, 1.5), 0.26, 0.03, BLUE)

def loop():
    lathe((0, 0, 0.19), STEM + [(0.05, 0.42)], WHITE)
    torus((0, 0, 1.12), 0.5, 0.07, BLUE, name='ring')  # the web app turns it
    ball((0, 0, 1.12), 0.16, YELLOW, glow=0.8)

def context():
    # a small round table: only so much fits on it
    lathe((0, 0, 0.19), STEM + [(0.07, 0.6), (0.2, 0.7)], WHITE)
    drum((0, 0, 0.88), 0.6, 0.06, OAK, sides=40)
    for n in range(7):
        rounded((-0.2, 0, 0.965 + n * 0.045), (0.42, 0.52, 0.034), 0.07, (WHITE, BLUE, WHITE, YELLOW)[n % 4], edge=0.008).rotation_euler.z = (n % 3 - 1) * 0.09
    rounded((0.29, -0.05, 0.955), (0.34, 0.44, 0.02), 0.05, WHITE, edge=0.006)

def tools():
    # a real toolbox (polyhaven.com) on the white stem
    lathe((0, 0, 0.19), STEM + [(0.09, 0.3), (0.42, 0.42), (0.42, 0.45)], WHITE)
    data = templates['metal_toolbox']
    wide = max(v.co.x for v in data.vertices) - min(v.co.x for v in data.vertices)
    prop('metal_toolbox', (0, 0, 0.64), 0, 1.15 / wide)
    image = next(i for i in bpy.data.images if i.name.startswith('metal_toolbox_diff'))
    pixels = np.array(image.pixels[:], dtype=np.float32).reshape(-1, 4)
    green = np.clip((pixels[:, 1] - pixels[:, 0]) * 30 + 0.3, 0, 1)[:, None]  # its paint; rust, brass and badge stay
    light = pixels[:, :3].mean(1, keepdims=True)
    pixels[:, :3] += green * (light * np.array([2.1, 0.36, 0.3], dtype=np.float32) - pixels[:, :3])
    image.pixels = pixels.ravel()
    for x, lean, c in ((-0.3, -0.12, YELLOW), (-0.12, 0.1, BLUE), (0.16, -0.08, GREEN), (0.32, 0.14, YELLOW)):  # screwdrivers
        rod((x, 0, 1.0), (x + lean * 0.6, -0.02, 1.3), 0.012, METAL)
        rod((x + lean * 0.6, -0.02, 1.3), (x + lean, -0.03, 1.5), 0.034, c)

def memory():
    # a stack of storage drums, each with a lit band
    for n in range(3):
        drum((0, 0, 0.2 + n * 0.4), 0.46, 0.34, WHITE, sides=40)
        drum((0, 0, 0.52 + n * 0.4), 0.41, 0.1, COLORS[n], glow=0.3, sides=40)
    drum((0, 0, 1.4), 0.46, 0.12, WHITE, sides=40)

def orchestration():
    # one that leads, four players around it
    lathe((0, 0.15, 0.19), STEM + [(0.06, 0.45), (0.2, 0.55), (0.22, 0.58)], WHITE)
    figure(0, 0.15, 0.77, BLUE, 2.3)
    for n, (x, y) in enumerate(((-0.55, -0.1), (-0.25, -0.42), (0.25, -0.42), (0.55, -0.1))):
        figure(x, y, 0.2, COLORS[n], 2.0)
        tube([(0, 0.05, 0.72), (x * 0.6, y * 0.5, 0.95), (x, y, 0.84)], 0.014, METAL)

def guardrails():
    for x in (-0.58, 0.58):
        lathe((x, 0, 0.19), [(0.17, 0), (0.16, 0.04), (0.08, 0.1), (0.07, 0.9), (0.1, 0.96), (0.06, 1.0)], WHITE, sides=20)
        ball((x, 0, 1.27), 0.1, RED, glow=0.8)
    for n in range(6):
        for z in (0.62, 0.95):
            rod((-0.51 + n * 0.17, 0, z), (-0.34 + n * 0.17, 0, z), 0.06, (RED, WHITE)[n % 2])

def evals():
    # scales: good answers against bad ones
    lathe((0, 0, 0.19), STEM + [(0.045, 0.6), (0.045, 1.1), (0.08, 1.16), (0.03, 1.22)], WHITE)
    rod((-0.55, 0, 1.38), (0.55, 0, 1.22), 0.03, OAK)
    for x, z, c in ((-0.55, 0.9, GREEN), (0.55, 0.74, RED)):
        for side in (-0.2, 0.2):
            rod((x, 0, z + 0.47), (x + side, 0, z + 0.08), 0.008, METAL)
        lathe((x, 0, z), [(0.08, 0), (0.2, 0.03), (0.26, 0.09), (0.24, 0.09), (0.05, 0.04)], METAL)
        ball((x, 0, z + 0.16), 0.12, c)

def review():
    # the button a person presses
    lathe((0, 0, 0.19), [(0.5, 0), (0.46, 0.05), (0.36, 0.2), (0.34, 0.5), (0.44, 0.68), (0.46, 0.74), (0.42, 0.8)], WHITE, sides=40)
    lathe((0, 0, 0.98), [(0.34, 0), (0.34, 0.06), (0.31, 0.12), (0.2, 0.17), (0.02, 0.19)], GREEN, glow=0.3, sides=40)

def thing(n, id_):
    def build():
        drum((0, 0, 0.04), 0.85, 0.16, 'E6E0D4', sides=48)
        globals()[id_]()
    one_mesh(f'thing_{id_}', build)
    cyl((0, 0.72, 1.1), 0.025, 2.1, METAL)
    soft_screen(f'screen_t{n}', (0, 0.62, 2.1), 1.5, 0.36, 0.179, COLORS[n % 4])

THINGS = re.findall(r"\['(\w+)', ([\d.]+), -([\d.]+)\]", open(os.path.join(SRC, 'office', 'path.js')).read())
BENCHES = re.findall(r'\[([\d.]+), ([\d.]+)\]', re.search(r'models = (.*);', open(os.path.join(SRC, 'office', 'path.js')).read()).group(1))
assert len(THINGS) == 9 and len(BENCHES) == 9, (THINGS, BENCHES)

def ai_room(w, color):
    rug(0, -0.8, 6.8, 6.8, RED, 0.68)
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
for x, w, c in ((-16.6, 5.0, YELLOW), (-7.4, 5.2, RED), (7.4, 5.2, GREEN), (16.4, 4.6, BLUE)):
    rug(x, 0, w, 5.6, c)
piece('kitchen', kitchen, -HALF + 0.9, 0.2, math.pi / 2)
for x, c in ((-7.3, FELT[1]), (7.3, FELT[3])):
    piece('booth seat', lambda: banquette(3.2, c), x, -2.85, math.pi)
for n, x in enumerate((5.9, 7.3, 8.7)):
    piece('booth', lambda: phone_booth(FELT[n]), x, 2.7)
for y in (-2.2, 2.2):
    item('cafe table', 'round_wooden_table_01', -15.4, y, 0, 0.8)
piece('foosball', foosball, 15.6, 0, math.pi / 2)
for y in (-1.4, 0, 1.4):
    item('stool', 'bar_chair_round_01', -HALF + 2.2, y, 0, 1.1)
for n, c in enumerate((RED, BLUE, GREEN)):
    piece('arcade', lambda: arcade(c), HALF - 0.8, -1.5 + n * 1.5, -math.pi / 2)
for n, (x, y) in enumerate(((-4.6, -2.5), (4.6, -2.5), (-13.6, 2.6), (4.2, 2.5), (15.8, 2.6))):
    item('hall plant', PLANTS[n % 3], x, y, n, 1.6)
for n in range(first, len(pieces)):
    pieces[n] = (f'hall: {pieces[n][0]}', pieces[n][1], (-HALF, HALF, -HALL, HALL))

# ---------- the street: what a visitor sees before walking in ----------
PAVING, KERB, STONE, BARK, FAR, ROAD = 'D8D3C8', 'B4B0A8', 'E6E0D4', '7A5C43', 'BFD3E8', '55585C'
FRONT = -HALL - DEEP  # the face of the building
LEAF, SHADE = '5E9A62', '4A7F50'
grow = random.Random(3)  # its own dice, so the rooms stay as they were

def foliage(clumps, leaves, size):
    # leaves around a darker heart; they are lit as one round crown
    points, faces, normals, tones = [], [], [], []
    for centre, r in clumps:
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=r * 0.7, location=centre)
        heart = finish(None, mat(SHADE), None)
        for v in heart.data.vertices:
            v.co *= grow.uniform(0.86, 1.08)
        bpy.ops.object.shade_smooth()
        for _ in range(int(leaves * r * r)):
            out = Vector((grow.gauss(0, 1), grow.gauss(0, 1), grow.gauss(0.15, 1))).normalized()
            at = Vector(centre) + out * r * grow.uniform(0.66, 1.12)
            face = (out + Vector([grow.uniform(-0.7, 0.7) for _ in range(3)])).normalized()
            along = face.cross(Vector([grow.gauss(0, 1) for _ in range(3)])).normalized()
            across = face.cross(along)
            long = size * grow.uniform(0.7, 1.3)
            n = len(points)
            points += [at - along * long, at - across * long * 0.45, at + along * long, at + across * long * 0.45]
            faces.append([n, n + 3, n + 2, n + 1] if (along.cross(across)).dot(out) < 0 else [n, n + 1, n + 2, n + 3])
            tones.append(grow.choice((0, 0, 1, 2)))
            normals += [(out * 0.5 + face * 0.5).normalized()] * 4
    mesh = bpy.data.meshes.new('leaves')
    mesh.from_pydata(points, [], faces)
    mesh.normals_split_custom_set_from_vertices(normals)
    for tone in (LEAF, SHADE, '7FB069'):
        mesh.materials.append(mat(tone))
    mesh.polygons.foreach_set('material_index', tones)
    bpy.context.collection.objects.link(bpy.data.objects.new('leaves', mesh))

def tree(x, y, size):
    fork = Vector((x, y, 1.7 * size))
    column(x, y, 0, 1.75 * size, 0.17 * size, BARK, 0.1 * size)
    clumps = []
    for k in range(6):
        a = k * 2.4 + x
        reach = (0.15, 0.75, 0.8, 0.7, 0.8, 0.4)[k] * size
        centre = Vector((x + reach * math.cos(a), y + reach * math.sin(a), (3.5, 2.7, 2.85, 2.6, 3.0, 2.4)[k] * size))
        rod(fork, centre, 0.05 * size, BARK)
        clumps.append((centre, (0.85, 0.72, 0.68, 0.7, 0.62, 0.66)[k] * size))
    foliage(clumps, 620 / size ** 2, 0.13 * size)

# downtown: our sidewalk, a street with streetcar tracks, a crosswalk that leads to the door
CURB, FAR_CURB = FRONT - 7.2, FRONT - 16
box((0, 0, -0.32), (170, 170, 0.1), KERB, bevel=0)
box((0, (CURB + FAR_CURB) / 2, -0.19), (170, CURB - FAR_CURB, 0.1), ROAD, bevel=0)
box((0, FRONT - 3.5, -0.09), (170, 7.0, 0.18), KERB, bevel=0)
box((0, FAR_CURB - 6.1, -0.09), (170, 12, 0.18), KERB, bevel=0)
for y in (CURB + 0.1, FAR_CURB - 0.1):
    box((0, y, -0.08), (170, 0.22, 0.2), STONE, bevel=0.02)
def paved(low, high, rows, wide):
    deep = (high - low) / rows
    for row in range(rows):
        for k in range(-int(33 / wide), int(33 / wide) + 1):
            box(((k + row % 2 / 2) * wide, low + (row + 0.5) * deep, 0), (wide - 0.03, deep - 0.03, 0.04), PAVING, bevel=0)
paved(CURB + 0.25, FRONT - 0.1, 7, 1.5)
paved(FAR_CURB - 9, FAR_CURB - 0.25, 8, 1.5)
for k in range(8):
    box((0, CURB - 0.9 - k * 1.0, -0.135), (4.6, 0.5, 0.012), WHITE, bevel=0)
for y in (CURB - 2.1, CURB - 3.55, CURB - 5.3, CURB - 6.75):  # rails
    box((0, y, -0.137), (170, 0.07, 0.012), STEEL, bevel=0)
for side in (-1, 1):
    box((side * 3.3, CURB - (2.2 if side < 0 else 6.6), -0.136), (0.35, 4.0 if side < 0 else 4.2, 0.012), WHITE, bevel=0)  # stop lines
    for k in range(18):
        box((side * (5.2 + k * 3.4), (CURB + FAR_CURB) / 2, -0.136), (1.8, 0.12, 0.012), YELLOW, bevel=0)
rounded((0, FRONT - 1.7, 0.03), (7.4, 3.2, 0.06), 0.9, STONE, edge=0.02)  # the landing at the door

# the front: round stone piers, timber battens over the windows, a thin roof line
for x in (-HALF, HALF):
    rounded((x, FRONT - 0.15, TALL / 2), (0.9, 0.6, TALL), 0.28, STONE)
for side in (-1, 1):
    rounded((side * 4, FRONT - 0.3, TALL / 2), (0.8, 0.8, TALL), 0.39, STONE)
    for k in range(9):
        box((side * (4.35 + k * 1.91), FRONT - 0.02, 2.35), (0.07, 0.16, 3.1), CHARCOAL, bevel=0)
    for z in (0.84, 3.1, 3.86):
        box((side * 12, FRONT - 0.02, z), (15.3, 0.14, 0.06), CHARCOAL, bevel=0)
    rounded((side * 12.2, FRONT - 0.16, 0.8), (15.4, 0.4, 0.07), 0.05, STONE, edge=0.015)
    for k in range(70):
        box((side * (4.6 + k * 0.225), FRONT - 0.12, (3.92 + TALL) / 2), (0.1, 0.14, TALL - 3.92), OAK, bevel=0)
rounded((0, FRONT - 0.15, TALL + 0.12), (HALF * 2 + 1.6, 1.5, 0.2), 0.7, CHARCOAL)
rounded((0, FRONT + 0.15, TALL + 0.36), (HALF * 2 + 0.6, 1.1, 0.3), 0.5, STONE)
# a timber drum carries the name, a floating canopy covers the door
rounded((0, FRONT + 0.75, 5.7), (10.6, 2.8, 2.3), 1.35, CHARCOAL)  # stays above the ceiling
for k in range(75):
    t = (k / 74 - 0.5) * (7.9 + 1.4 * math.pi)  # along the front and around both corners
    turn = max(0, abs(t) - 3.95) / 1.4
    side = 1 if t > 0 else -1
    x, y = (t, -1.4) if not turn else (side * (3.95 + 1.4 * math.sin(turn)), -1.4 * math.cos(turn))
    batten = box((x, FRONT + 0.75 + y, 5.7), (0.08, 0.1, 2.1), OAK, bevel=0)
    batten.rotation_euler.z = side * turn
rounded((0, FRONT - 1.75, 4.02), (9.4, 3.7, 0.2), 1.5, CHARCOAL)
rounded((0, FRONT - 1.75, 3.89), (9.0, 3.3, 0.06), 1.3, OAK, edge=0.01)
rounded((0, FRONT - 1.75, 3.85), (5.6, 0.1, 0.03), 0.04, 'FFF8E8', glow=1.6, edge=0.005)
for x in (-1, 1):
    for dx, dy in ((0, 0), (0.34, 0.3)):
        column(x * (3.75 + dx), FRONT - 2.9 + dy, 0, 3.9, 0.075, OAK)
    column(x * 3.5, FRONT - 4.3, 0, 0.3, 0.62, STONE, 0.68)
    prop('potted_plant_01', (x * 3.5, FRONT - 4.3, -0.1), x, 1.9)
    rounded((x * 12.6, FRONT - 0.95, 0.2), (14.2, 0.9, 0.42), 0.3, CHARCOAL)  # a long planter under the windows
    foliage([((x * (6.1 + k * 0.45), FRONT - 0.95, 0.42 + 0.06 * math.sin(k * 1.3)), 0.36 + 0.06 * math.sin(k * 1.7)) for k in range(30)], 420, 0.08)
    for tx, size in ((9.2, 1.05), (16.4, 1.15), (25, 1.1), (34, 1.0)):
        rounded((x * tx, CURB + 1.3, 0.025), (1.7, 1.7, 0.05), 0.1, CHARCOAL, edge=0.01)  # a tree grate
        tree(x * tx, CURB + 1.3, size)
    box((x * 6.6, CURB + 1.5, 0.46), (1.7, 0.5, 0.07), OAK, bevel=0.02)
    for dx in (-0.6, 0.6):
        box((x * 6.6 + dx, CURB + 1.5, 0.22), (0.07, 0.42, 0.44), CHARCOAL, bevel=0)
    for lx in (12.8, 29):  # street lamps
        column(x * lx, CURB + 0.6, 0, 6.2, 0.09, CHARCOAL, 0.05)
        rod((x * lx, CURB + 0.6, 6.15), (x * lx, CURB - 1.2, 6.45), 0.035, CHARCOAL)
        box((x * lx, CURB - 1.3, 6.42), (0.24, 0.6, 0.08), CHARCOAL)
        box((x * lx, CURB - 1.3, 6.37), (0.18, 0.5, 0.03), 'FFF4CC', glow=2.5, bevel=0)
    # signals at the crosswalk, in Toronto yellow, with the street names
    column(x * 3.5, CURB + 0.45, 0, 3.7, 0.06, STEEL)
    rounded((x * 3.5, CURB + 0.33, 3.15), (0.3, 0.24, 0.84), 0.05, YELLOW)
    for n, c in enumerate((GREEN, 'FEEFC3', 'FAD2CF')):
        ball((x * 3.5, CURB + 0.21, 2.9 + n * 0.25), 0.085, c, glow=1.2 if n == 0 else 0.0)
def street_name(text, x, y, z):
    box((x, y, z), (1.5, 0.05, 0.34), WHITE, bevel=0.01)
    box((x, y - 0.012, z + 0.145), (1.5, 0.05, 0.05), BLUE, bevel=0)
    bpy.ops.object.text_add(location=(x, y - 0.03, z - 0.09), rotation=(math.pi / 2, 0, 0))
    t = bpy.context.object
    t.data.body, t.data.size, t.data.align_x, t.data.resolution_u = text, 0.25, 'CENTER', 2
    bpy.ops.object.convert(target='MESH')
    finish(None, mat('202124'), None)
street_name('KING ST W', 4.55, CURB + 0.45, 3.45)
street_name('BAY ST', -4.55, CURB + 0.45, 3.45)

def streetcar(x, y, way):
    # low-floor car, red and white; `way` is where its nose points
    mid, nose = x + way * 7, x + way * 14
    rounded((mid, y, 0.02), (13, 2.1, 0.3), 0.3, CHAR)
    rounded((mid, y, 0.6), (14, 2.4, 1.0), 0.42, 'C8102E', edge=0.08)
    rounded((mid, y, 1.75), (13.8, 2.34, 1.4), 0.42, '202124')
    rounded((mid, y, 2.68), (14, 2.4, 0.56), 0.42, 'C8102E', edge=0.1)
    rounded((mid, y, 3.03), (11.5, 1.7, 0.22), 0.3, LIGHT)
    box((mid, y, 1.03), (13.1, 2.42, 0.1), WHITE, bevel=0)
    for k in range(9):  # pillars and two doors on each side
        box((nose - way * (1.0 + k * 1.5), y, 1.75), (0.14, 2.38, 1.4), 'C8102E' if k % 2 else WHITE, bevel=0)
    for k in (1.75, 7.75):
        box((nose - way * k, y, 1.35), (1.2, 2.43, 2.0), '7FA3C7', bevel=0)
        box((nose - way * k, y, 1.35), (0.05, 2.45, 2.0), '202124', bevel=0)
    box((nose - way * 0.02, y, 2.68), (0.06, 1.5, 0.32), '202124', bevel=0)
    for face, turn in (((nose + way * 0.02, y, 2.59), way * math.pi / 2), ((nose - way * 3.7, y - 1.21, 2.59), 0), ((nose - way * 3.7, y + 1.21, 2.59), math.pi)):
        if turn in (0, math.pi):
            box((face[0], y + (face[1] - y) * 0.995, 2.68), (1.9, 0.04, 0.32), '202124', bevel=0)
        bpy.ops.object.text_add(location=face if turn else (face[0], face[1] - 0.02, face[2]), rotation=(math.pi / 2, 0, turn))
        t = bpy.context.object
        t.data.body, t.data.size, t.data.align_x, t.data.resolution_u = '504 KING', 0.27, 'CENTER', 2
        bpy.ops.object.convert(target='MESH')
        finish(None, mat('FFB020', 1.2), None)
    for dy in (-0.7, 0.7):
        ball((x + way * 13.95, y + dy, 0.72), 0.11, 'FFF4CC', glow=2.0)
        ball((x + way * 0.1, y + dy, 0.72), 0.1, RED, glow=0.8)
    rod((mid, y, 3.1), (mid - way * 1.2, y, 5.95), 0.025, CHAR)

def car(x, y, color, sign=False):
    rounded((x, y, 0.28), (4.3, 1.8, 0.62), 0.5, color, edge=0.1)
    rounded((x - 0.15, y, 0.78), (2.5, 1.55, 0.5), 0.42, '202124', edge=0.14)
    rounded((x - 0.15, y, 1.05), (1.9, 1.35, 0.07), 0.35, color)
    for dx in (-1.35, 1.35):
        for dy in (-0.82, 0.82):
            wheel = column(x + dx, y + dy, 0, 0.2, 0.33, '202124')
            wheel.location.z, wheel.rotation_euler.x = 0.18, math.pi / 2
    for dy in (-0.6, 0.6):
        ball((x + 2.1, y + dy, 0.34), 0.1, 'FFF4CC', glow=2.0)
        ball((x - 2.1, y + dy, 0.34), 0.08, RED, glow=0.8)
    if sign:
        box((x - 0.15, y, 1.17), (0.5, 0.2, 0.17), 'FFF4CC', glow=1.2)
streetcar(19.1, CURB - 2.8, -1)
box((0, CURB - 2.8, 5.95), (170, 0.018, 0.018), CHAR, bevel=0)
car(-9.5, CURB - 2.8, 'F28C28', sign=True)
car(-16.5, CURB - 2.8, LIGHT)
car(12.5, CURB - 6.0, BLUE)
# the stop
column(8.2, CURB + 0.5, 0, 2.9, 0.045, STEEL)
rounded((8.2, CURB + 0.5, 2.62), (0.5, 0.07, 0.62), 0.03, 'C8102E', edge=0.01)
box((8.2, CURB + 0.46, 2.55), (0.36, 0.03, 0.2), WHITE, bevel=0)

screen('screen_front', (0, FRONT - 0.85, 5.6), 8.4, 1.7)
# the tower this office sits in, and the blocks around it. The web app draws the windows.
GLASSY, BLACK, GOLD, RUST, PALE, BRICK = '8FB2CC', '3A424C', 'C7A14E', '9A4A3E', 'DCE3E8', 'A5654E'
def tower(x, y, w, d, tall, color, r=0.25, low=0):
    rounded((x, y, (tall + low) / 2), (w, d, tall - low), r, color, glow=0.3, edge=0.02)
tower(14.2, 0.5, 11.4, 31, 62, GLASSY, 1.2, low=TALL + 0.5)
for x, y, w, d, tall, color in (
        (-28.6, -11, 15, 13, 11, BRICK), (-45, -10, 15, 15, 30, GLASSY), (-63, -10, 17, 15, 20, PALE),
        (29.6, -10, 16, 15, 44, PALE), (48, -10, 17, 15, 26, BRICK), (67, -10, 17, 15, 40, GLASSY),
        (-36, -50, 20, 12, 30, PALE), (-60, -50, 20, 12, 42, GLASSY), (36, -50, 20, 12, 24, BRICK), (60, -50, 20, 12, 38, BLACK),
        # the financial district
        (-3.4, 34, 9, 9, 34, BLACK), (6.5, 44, 9, 9, 42, PALE), (-9.6, 52, 8, 8, 27, GOLD), (-13.2, 42, 5, 8, 17, RUST),
        (-37, 34, 10, 9, 32, GLASSY), (-48, 42, 9, 9, 25, GOLD), (-60, 36, 11, 9, 36, BLACK), (-74, 44, 10, 9, 28, RUST),
        (30, 36, 11, 9, 38, RUST), (43, 42, 10, 9, 30, GLASSY), (56, 38, 10, 9, 42, GOLD), (70, 44, 11, 9, 30, PALE)):
    tower(x, y, w, d, tall, color)
for k in range(26):  # farther blocks in the haze
    x, y, tall, wide = -95 + k * 7.6, 78 + (k * 29 % 20), 15 + (k * 53 % 15), 5 + (k * 7 % 5) * 0.6
    if not -42 < x < -28:
        rounded((x, y, tall / 2), (wide, 5, tall), (0.1, 1.6)[k % 3 == 0], FAR, glow=0.25)
# CN Tower: a tapering three-legged shaft, the pod, the upper deck and the mast
CX, CY = -36, 98
def turned(rings, color, glow, sides=28):
    points = [(CX + r * math.cos(a), CY + r * math.sin(a), z) for r, z in rings for a in [k * math.tau / sides for k in range(sides)]]
    faces = [[k * sides + i, k * sides + (i + 1) % sides, (k + 1) * sides + (i + 1) % sides, (k + 1) * sides + i] for k in range(len(rings) - 1) for i in range(sides)]
    mesh = bpy.data.meshes.new('turned')
    mesh.from_pydata(points, [], faces)
    o = bpy.data.objects.new('turned', mesh)
    bpy.context.collection.objects.link(o)
    mesh.materials.append(mat(color, glow))
    smooth(o, 30)
CONCRETE, POD = 'C3CAD0', 'EEF1F3'
turned([(1.5, 0), (0.95, 12), (0.68, 27), (0.5, 33)], CONCRETE, 0.35)
for k in range(3):
    a = k * math.tau / 3 + 0.5
    points = [(CX + c * math.cos(a) - t * math.sin(a), CY + c * math.sin(a) + t * math.cos(a), z)
              for z, reach in ((0, 3.3), (10, 1.75), (26, 0.8)) for c, t in ((0, -0.3), (reach, -0.3), (reach, 0.3), (0, 0.3))]
    mesh = bpy.data.meshes.new('leg')
    mesh.from_pydata(points, [], [[j * 4 + i, j * 4 + i + 1, j * 4 + i + 5, j * 4 + i + 4] for j in range(2) for i in range(3)])
    o = bpy.data.objects.new('leg', mesh)
    bpy.context.collection.objects.link(o)
    mesh.materials.append(mat(CONCRETE, 0.35))
turned([(0.6, 25.6), (1.5, 26.1), (2.25, 26.7), (2.35, 27.3)], POD, 0.45)
turned([(2.2, 27.3), (2.2, 27.8)], '3A424C', 0.3)
turned([(2.35, 27.8), (2.2, 28.3), (1.3, 28.9), (0.55, 29.3)], POD, 0.45)
turned([(0.5, 32.7), (0.85, 33), (0.85, 33.5), (0.4, 33.9)], POD, 0.45)
turned([(0.3, 33.8), (0.22, 36.5), (0.1, 36.6), (0.05, 41.5)], POD, 0.45, 12)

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

# one mesh per material keeps draw calls low
for o in [o for o in bpy.context.scene.objects if o.name.startswith('leaves')]:
    bpy.ops.object.select_all(action='DESELECT')
    o.select_set(True)
    bpy.context.view_layer.objects.active = o
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.separate(type='MATERIAL')
    bpy.ops.object.mode_set(mode='OBJECT')
groups = {}
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or (o.parent and not o.parent.name.startswith(('bot_', 'arm_', 'slide_'))) or o.name in ('floor', 'ceiling') or o.name.startswith(('screen_', 'sign_', 'door_', 'glass_', 'slide_', 'node_', 'ring', 'prop_', 'thing_', 'model_')):
        continue
    key = o.data.materials[0].name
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
print('objects', len(bpy.context.scene.objects))

# web-sized textures and compressed meshes
for image in bpy.data.images:
    if image.size[0] > 512 and not image.name.startswith(('skin_', 'male_', 'female_')):  # faces stay sharp
        image.scale(512, 512)

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'office.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True,
                          export_draco_mesh_compression_enable=True,  # decoder sits in public/draco
                          export_image_format='WEBP', export_image_quality=82)  # small, and keeps the alpha hair needs
