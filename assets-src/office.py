# Virtual developer office, one room per page section. Run: blender -b -P assets-src/office.py
import bpy, math, os, random

random.seed(7)
bpy.ops.wm.read_factory_settings(use_empty=True)
ROOM = 14  # rooms are this far apart, away from the camera

mats = {}
def mat(hex_, glow=0.0):
    key = (hex_, glow)
    if key not in mats:
        lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
        m = bpy.data.materials.new(f'{hex_}_{glow}')
        m.use_nodes = True
        b = m.node_tree.nodes['Principled BSDF']
        color = (*[lin(int(hex_[i:i + 2], 16) / 255) for i in (0, 2, 4)], 1)
        b.inputs['Base Color'].default_value = color
        b.inputs['Roughness'].default_value = 0.55
        b.inputs['Emission Color'].default_value = color
        b.inputs['Emission Strength'].default_value = glow
        mats[key] = m
    return mats[key]

BLUE, RED, YELLOW, GREEN = '4285F4', 'EA4335', 'FBBC04', '34A853'
WHITE, LIGHT, GREY, DARK, WOOD, SKIN = 'F8F9FA', 'DADCE0', '9AA0A6', '303134', 'C9A27A', 'D9A066'
COLORS = [BLUE, RED, YELLOW, GREEN]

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
        mod.width, mod.segments = min(bevel, min(size) / 3), 2
        bpy.ops.object.modifier_apply(modifier=mod.name)
    if not name:
        cache[key] = o.data
    return o

def cyl(loc, r, depth, color, name=None, glow=0.0, parent=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=r, depth=depth, location=loc)
    return finish(name, mat(color, glow), parent)

def ball(loc, r, color, name=None, glow=0.0, parent=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=10, radius=r, location=loc)
    o = finish(name, mat(color, glow), parent)
    bpy.ops.object.shade_smooth()
    return o

def screen(name, loc, w, h):
    # frame plus a UV plane facing the camera (-Y); the web app paints it
    box((loc[0], loc[1] + 0.05, loc[2]), (w + 0.14, 0.08, h + 0.14), DARK)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(loc[0], loc[1] - 0.001, loc[2]), rotation=(math.pi / 2, 0, 0))
    o = bpy.context.object
    o.scale = (w, h, 1)
    finish(name, mat(DARK, 0.0).copy(), None)

def desk(x, y, w=4.4, d=1.6, color=WOOD):
    box((x, y, 1.0), (w, d, 0.12), color)
    for dx in (-w / 2 + 0.15, w / 2 - 0.15):
        for dy in (-d / 2 + 0.15, d / 2 - 0.15):
            box((x + dx, y + dy, 0.47), (0.12, 0.12, 0.94), DARK)

def chair(x, y, color=BLUE):
    cyl((x, y, 0.3), 0.07, 0.5, DARK)
    cyl((x, y, 0.06), 0.45, 0.08, DARK)
    box((x, y, 0.6), (0.85, 0.8, 0.14), color, bevel=0.1)
    box((x, y - 0.4, 1.15), (0.85, 0.14, 0.95), color, bevel=0.1)

def plant(x, y):
    cyl((x, y, 0.3), 0.28, 0.6, RED)
    for i in range(9):
        ball((x + random.uniform(-.25, .25), y + random.uniform(-.25, .25), 0.75 + random.uniform(0, .6)), 0.22, GREEN)

def lamp(x, y, color):
    cyl((x, y, 4.6), 0.02, 1.2, DARK)
    cyl((x, y, 3.95), 0.42, 0.22, color)
    ball((x, y, 3.82), 0.16, 'FFF4CC', glow=2.0)

def empty(name, loc):
    o = bpy.data.objects.new(name, None)
    o.location = loc
    bpy.context.collection.objects.link(o)
    return o

# shell: one long floor, a tinted rug per room, a right wall with windows
ROOMS = 13
TINTS = {BLUE: 'D2E3FC', RED: 'FAD2CF', YELLOW: 'FEEFC3', GREEN: 'CEEAD6'}
# same order and colors as src/office/path.js and src/data/team.js
ROOM_COLORS = [BLUE, BLUE, RED, GREEN, YELLOW, BLUE, RED, YELLOW, GREEN, BLUE, RED, YELLOW, GREEN]
box((0, (ROOMS - 1) * ROOM / 2, -0.15), (18, ROOMS * ROOM + 6, 0.3), 'E8EAED', name='floor', bevel=0)
for i, color in enumerate(ROOM_COLORS):
    y = i * ROOM
    box((0.3, y, 0.02), (8.5, 7.5, 0.04), color, bevel=0)
    box((0.3, y, 0.04), (7.9, 6.9, 0.04), TINTS[color], bevel=0)
    box((7.2, y, 1.6), (0.25, 9, 3.2), WHITE)
    for dy in (-2.4, 0, 2.4):
        box((7.05, y + dy, 1.9), (0.05, 1.8, 1.5), 'AECBFA', glow=0.5)
    lamp(-3.9, y - 1.0, color)
    lamp(5.3, y - 1.0, color)

# 0 developer desk
y = 0
desk(0.3, y, 5.2, 1.7)
screen('screen_code', (0.3, y + 0.35, 2.15), 2.3, 1.35)
for x in (-1.75, 2.35):
    screen(f'screen_side{int(x > 0)}', (x, y + 0.45, 1.95), 1.3, 0.95)
for x in (-1.75, 0.3, 2.35):
    cyl((x, y + 0.45, 1.3), 0.06, 0.5, DARK)
box((0.3, y - 0.35, 1.11), (1.5, 0.5, 0.07), DARK)
box((1.45, y - 0.35, 1.12), (0.22, 0.34, 0.09), GREY)
cyl((-1.5, y - 0.3, 1.22), 0.13, 0.3, RED)
chair(0.3, y - 1.5)
# the developer
box((0.3, y - 1.45, 1.25), (0.75, 0.45, 0.95), DARK, bevel=0.15)
ball((0.3, y - 1.4, 2.0), 0.3, SKIN)
ball((0.3, y - 1.47, 2.1), 0.3, '3C2A21')
for x in (-0.12, 0.72):
    box((x, y - 0.95, 1.22), (0.16, 0.85, 0.16), DARK)
# AI agent robot, bobbing beside the desk
agent = empty('agent', (3.6, y - 0.6, 1.9))
def part(fn, loc, *a, **k):
    return fn(loc, *a, parent=agent, **k)
part(box, (0, 0, 0.45), (0.9, 0.7, 0.65), WHITE, bevel=0.22)
part(box, (0, -0.36, 0.45), (0.68, 0.06, 0.36), DARK)
for x in (-0.16, 0.16):
    part(ball, (x, -0.4, 0.47), 0.07, BLUE, glow=2.0)
part(box, (0, 0, -0.2), (0.55, 0.45, 0.45), WHITE, bevel=0.15)
part(ball, (0, -0.25, -0.18), 0.08, GREEN, glow=1.5)
part(ball, (0, 0, 1.0), 0.11, YELLOW, glow=2.0)
plant(-3.6, y + 1.2)

# 1 manager office
y = ROOM
box((0.3, y - 0.2, 0.7), (4.6, 1.2, 1.4), WHITE, bevel=0.2)
box((0.3, y - 0.2, 1.47), (4.9, 1.4, 0.14), WOOD)
box((0.3, y + 1.6, 2.4), (5.4, 0.25, 4.4), DARK)
for i, (c, h) in enumerate(zip(COLORS, (1.2, 2.0, 1.6, 2.5))):
    box((-1.05 + i * 0.9, y + 1.42, 0.9 + h / 2), (0.55, 0.12, h), c, bevel=0.2, glow=0.6)
box((-1.0, y - 0.3, 1.65), (0.55, 0.4, 0.22), RED, bevel=0.08)
screen('screen_manager', (1.4, y - 0.25, 2.05), 1.1, 0.75)
plant(-3.6, y)
plant(4.3, y)

# 2 AI lab: a floating neural network over a projector, inside a spinning ring
y = 2 * ROOM
cyl((0.3, y, 0.2), 1.5, 0.4, DARK)
cyl((0.3, y, 0.43), 1.15, 0.06, BLUE, glow=2.0)
layers = (3, 5, 5, 3)
points = []
for li, count in enumerate(layers):
    points.append([(-2.1 + li * 1.6, y, 2.7 + (n - (count - 1) / 2) * 0.72) for n in range(count)])
k = 0
for li, column in enumerate(points):
    for n, p in enumerate(column):
        ball(p, 0.19, COLORS[li], name=f'node_{k:02d}', glow=1.6)
        k += 1
for left, right in zip(points, points[1:]):
    for p in left:
        for q in right:
            d = [b - a for a, b in zip(p, q)]
            length = math.sqrt(sum(v * v for v in d))
            o = box(((p[0] + q[0]) / 2, y, (p[2] + q[2]) / 2), (length, 0.015, 0.015), GREY, bevel=0)
            o.rotation_euler = (0, -math.atan2(d[2], d[0]), 0)
bpy.ops.mesh.primitive_torus_add(major_radius=3.6, minor_radius=0.04, location=(0.3, y, 2.7))
finish('ring', mat(BLUE, 2.0), None)
for n in range(3):
    a_ = n * math.tau / 3
    ball((0.3 + 3.6 * math.cos(a_), y + 3.6 * math.sin(a_), 2.7), 0.2, COLORS[n + 1], name=f'moon{n}', glow=2.0).parent = bpy.data.objects['ring']
    o = bpy.data.objects[f'moon{n}']
    o.location = (3.6 * math.cos(a_), 3.6 * math.sin(a_), 0)
desk(-3.9, y - 0.8, 1.8, 1.0, DARK)
box((-3.9, y - 0.8, 1.45), (0.9, 0.08, 0.65), BLUE, glow=0.8)

# 3 server room
y = 3 * ROOM
for n, x in enumerate((-2.4, -0.6, 1.2, 3.0)):
    box((x, y + 0.6, 1.6), (1.4, 1.2, 3.2), DARK, bevel=0.08)
    for row in range(8):
        z = 0.45 + row * 0.34
        box((x, y - 0.02, z), (1.2, 0.04, 0.24), '3C4043', bevel=0)
        for k in range(3):
            box((x - 0.4 + k * 0.17, y - 0.06, z), (0.08, 0.03, 0.08), COLORS[(n + row + k) % 4], name=f'led_{(n + row + k) % 3}_{n}{row}{k}', glow=3.0, bevel=0)
    box((x, y - 0.6, 0.08), (0.12, 1.2, 0.08), COLORS[n])
box((0.3, y - 1.2, 0.08), (5.6, 0.12, 0.08), BLUE)

# 4 project wall
y = 4 * ROOM
box((0.3, y + 1.0, 2.4), (7.4, 0.25, 4.6), DARK)
for n in range(6):
    screen(f'screen_p{n}', (-1.95 + (n % 3) * 2.25, y + 0.82, 3.4 - (n // 3) * 1.75), 2.0, 1.45)
box((0.3, y - 1.0, 0.4), (3.6, 0.8, 0.25), WOOD, bevel=0.1)
for x in (-1.2, 1.8):
    box((x, y - 1.0, 0.14), (0.15, 0.6, 0.28), DARK)
plant(-3.9, y + 0.4)

# 5-10 agent cabins: glass back and sides, name sign, desk, and a robot with its own head
def robot(id_, color, head, y):
    bot = empty(f'bot_{id_}', (2.3, y - 0.4, 0.9))
    part = lambda fn, loc, *a, **k: fn(loc, *a, parent=bot, **k)
    part(box, (0, 0, 0), (0.75, 0.6, 0.85), color, bevel=0.22)
    part(box, (0, -0.31, 0.05), (0.45, 0.05, 0.3), WHITE)
    if head == 'ball':
        part(ball, (0, 0, 0.82), 0.4, WHITE)
    elif head == 'box':
        part(box, (0, 0, 0.82), (0.75, 0.6, 0.6), WHITE, bevel=0.14)
    else:
        part(cyl, (0, 0, 0.82), 0.4, 0.55, WHITE)
    for x in (-0.14, 0.14):
        part(ball, (x, -0.4, 0.84), 0.07, color, glow=2.0)
    part(ball, (0, 0, 1.4 if head == 'ball' else 1.3), 0.1, color, glow=2.0)
    for x in (-0.5, 0.5):
        part(box, (x, 0, -0.05), (0.14, 0.2, 0.6), color, bevel=0.06)

def cabin(n, id_, color, head):
    y = n * ROOM
    box((0.3, y + 2.0, 1.7), (6.4, 0.08, 3.4), TINTS[color], name=f'glass_back_{id_}', bevel=0)
    for x in (-2.9, 3.5):
        box((x, y + 0.6, 1.3), (0.08, 2.8, 2.6), TINTS[color], name=f'glass_side_{id_}{int(x > 0)}', bevel=0)
        for dy in (-0.8, 2.0):
            box((x, y + dy, 1.7 if dy > 0 else 1.3), (0.14, 0.14, 3.4 if dy > 0 else 2.6), color)
    box((0.3, y + 2.0, 3.45), (6.5, 0.14, 0.14), color)
    screen(f'sign_{id_}', (0.3, y + 1.85, 2.65), 2.6, 1.2)
    desk(-0.4, y + 0.4, 2.6, 1.2)
    box((-0.4, y + 0.6, 1.55), (1.0, 0.08, 0.7), DARK)
    box((-0.4, y + 0.55, 1.55), (0.88, 0.02, 0.58), color, glow=0.6)
    box((-0.4, y + 0.1, 1.11), (0.9, 0.35, 0.05), DARK)
    chair(-0.4, y - 0.8, color)
    robot(id_, color, head, y)
    plant(-3.8, y + 1.0)

for n, (id_, head) in enumerate((('perplexity', 'ball'), ('claude', 'box'), ('muse', 'drum'),
                                 ('antigravity', 'ball'), ('codex', 'box'), ('grok', 'drum'))):
    cabin(5 + n, id_, ROOM_COLORS[5 + n], head)

# 11 lounge
y = 11 * ROOM
box((0.3, y + 0.9, 0.55), (4.4, 1.3, 0.6), BLUE, bevel=0.2)
box((0.3, y + 1.45, 1.25), (4.4, 0.4, 1.1), BLUE, bevel=0.18)
for x in (-1.95, 2.55):
    box((x, y + 0.9, 0.95), (0.45, 1.3, 0.55), BLUE, bevel=0.18)
for x, c in ((-0.9, YELLOW), (1.4, RED)):
    box((x, y + 1.05, 1.15), (0.75, 0.3, 0.6), c, bevel=0.14)
cyl((0.3, y - 0.9, 0.65), 1.0, 0.12, WOOD)
cyl((0.3, y - 0.9, 0.3), 0.1, 0.6, DARK)
for x, c in ((-0.1, WHITE), (0.7, GREEN)):
    cyl((x, y - 0.9, 0.86), 0.13, 0.28, c)
plant(-3.4, y + 0.6)
plant(4.2, y + 0.6)

# 12 library
y = 12 * ROOM
for sx in (-1.7, 2.3):
    box((sx, y + 1.1, 2.0), (3.6, 0.15, 4.0), WOOD)
    for row in range(4):
        z = 0.3 + row * 1.0
        box((sx, y + 0.75, z), (3.6, 0.7, 0.1), WOOD)
        x = sx - 1.65
        while x < sx + 1.55:
            w, h = random.choice((0.14, 0.2, 0.26)), random.choice((0.55, 0.65, 0.75))
            box((x + w / 2, y + 0.75, z + 0.05 + h / 2), (w - 0.03, 0.5, h), random.choice(COLORS + [GREY]), bevel=0.02)
            x += w
chair(0.3, y - 1.2, RED)

# one mesh per material keeps draw calls low; LEDs stay in three blinking groups
groups = {}
for o in bpy.context.scene.objects:
    if o.type != 'MESH' or o.parent or o.name == 'floor' or o.name.startswith(('screen_', 'sign_', 'glass_', 'node_', 'ring')):
        continue
    key = o.name[:5] if o.name.startswith('led_') else o.data.materials[0].name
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

out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'models', 'office.glb')
bpy.ops.export_scene.gltf(filepath=out, export_format='GLB', export_apply=True)
