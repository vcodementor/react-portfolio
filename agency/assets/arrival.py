# Gate, reception and manager's office. Run: blender -b -P assets/arrival.py
# Walls, doors and desks come from src/world/layout.json, so the model and the walk always match.
import json
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

with open(os.path.join(ROOT, 'src', 'world', 'layout.json')) as f:
    plan = json.load(f)
TALL, GATE = plan['wallHeight'], plan['gate']
THICK = 0.16
reset()
wall, white, wood, grey, leaf, ink = (material(c) for c in (WALL, WHITE, WOOD, GREY, LEAF, INK))
sky, mint, butter, lavender, coral = (material(c, 0.8) for c in (SKY, MINT, BUTTER, LAVENDER, CORAL))
glass = material('DCEBFA', 0.08, 0.28)
trunk, soil = material('B58E6B'), material('8A6B52')
footprints = []  # (name, x, z, half width, half depth), checked against the walking line at the end


def stands(name, x, z, w, d):
    footprints.append((name, x, z, w / 2, d / 2))


def plant(x, z, tall=1.1, y=0.0):
    parts = [lathe([(0, 0), (0.15, 0), (0.19, 0.32), (0.17, 0.32), (0.16, 0.28), (0, 0.28)], white, (x, y, z))]
    parts.append(lathe([(0, 0.285), (0.158, 0.285)], soil, (x, y, z)))
    for i in range(9):
        a, lean = i * 2.4, 0.16 + 0.05 * (i % 3)
        top = y + 0.3 + tall * (0.42 + 0.07 * (i % 4))
        parts.append(tube([(x, y + 0.28, z), (x + math.cos(a) * lean * 0.5, (y + 0.28 + top) / 2, z + math.sin(a) * lean * 0.5),
                           (x + math.cos(a) * lean, top, z + math.sin(a) * lean)], 0.009, leaf))
        parts.append(ball((x + math.cos(a) * lean, top, z + math.sin(a) * lean), (0.085, 0.15, 0.085), leaf, 12))
    stands('plant', x, z, 0.5, 0.5)
    return parts


def tree(x, z, size=1.0):
    stands('tree', x, z, 1.8 * size, 1.8 * size)
    return [capsule_at(x, z, 0, 1.5 * size, 0.10 * size, 0.08 * size, trunk),
            ball((x, 2.35 * size, z), (0.95 * size, 0.95 * size, 0.95 * size), leaf, 28),
            ball((x + 0.55 * size, 1.95 * size, z + 0.2), (0.6 * size, 0.55 * size, 0.6 * size), mint, 24),
            ball((x - 0.5 * size, 2.05 * size, z - 0.1), (0.62 * size, 0.6 * size, 0.62 * size), mint, 24)]


def capsule_at(x, z, low, high, r1, r2, mat):
    obj = capsule(low, high, r1, r2, mat)
    obj.data.transform(Matrix.Translation(to_blender(x, 0, z)))
    return obj


def chair(x, z, color, turn):
    # faces +z before turning
    parts = [box((0, 0.42, 0), (0.52, 0.09, 0.50), color, 0.04), box((0, 0.56, -0.25), (0.50, 0.46, 0.08), color, 0.038),
             tube([(0, 0.10, 0), (0, 0.44, 0)], 0.025, grey), tube([(0, 0.45, -0.27), (0, 0.70, -0.29)], 0.022, grey),
             lathe([(0, 0), (0.24, 0), (0.24, 0.02), (0.04, 0.06), (0, 0.10)], grey)]
    obj = join('chair', parts)
    obj.matrix_world = Matrix.Translation(to_blender(x, 0, z)) @ Matrix.Rotation(turn, 4, 'Z')
    return obj


def window(x, z, w, low, high, across='x'):
    """Pane and frame filling a hole in a wall."""
    def part(a, y, long, tall, deep, mat, bevel=0.015):
        at = (x + a, y, z) if across == 'x' else (x, y, z + a)
        size = (long, tall, deep) if across == 'x' else (deep, tall, long)
        return box(at, size, mat, bevel)
    parts = [part(0, low, w, high - low, 0.03, glass, 0)]
    parts += [part(0, y, w + 0.08, 0.07, THICK + 0.06, white) for y in (low - 0.035, high - 0.035)]
    parts += [part(a, low, 0.07, high - low, THICK + 0.06, white) for a in (-w / 2, 0, w / 2)]
    return parts


def wall_run(x1, z1, x2, z2, mat, hole=None):
    """Wall with an optional window hole (middle along the wall, width, bottom, top)."""
    along_x = z1 == z2
    a, b = sorted((x1, x2) if along_x else (z1, z2))
    fixed = z1 if along_x else x1

    def piece(lo, hi, y, tall):
        middle, long = (lo + hi) / 2, hi - lo
        return box((middle, y, fixed) if along_x else (fixed, y, middle), (long, tall, THICK) if along_x else (THICK, tall, long), mat, 0)
    if not hole:
        return [piece(a - THICK / 2, b + THICK / 2, 0, TALL)]
    mid, w, low, high = hole
    return [piece(a - THICK / 2, mid - w / 2, 0, TALL), piece(mid + w / 2, b + THICK / 2, 0, TALL),
            piece(mid - w / 2, mid + w / 2, 0, low), piece(mid - w / 2, mid + w / 2, high, TALL - high),
            *window(*((mid, fixed) if along_x else (fixed, mid)), w, low, high, 'x' if along_x else 'z')]


# ---------- shell: walls in the order of layout.json ----------
W = plan['walls']
holes = {0: (-3.5, 1.7, 0.8, 2.5), 1: (3.5, 1.7, 0.8, 2.5), 6: (10, 5.0, 0.8, 2.6), 7: (-5.6, 5.2, 0.7, 2.7)}
building = []
for i, run in enumerate(W):
    building += wall_run(*run, wall, holes.get(i))
# above the gate and above the office doorway
building.append(box((0, GATE['height'], 0), (GATE['width'], TALL - GATE['height'], THICK), wall, 0))
building.append(box((5, GATE['height'], -5.6), (THICK, TALL - GATE['height'], 4), wall, 0))
# frames around both openings
for s in (-1, 1):
    building.append(box((s * 2.0, 0, 0), (0.12, GATE['height'], THICK + 0.14), sky, 0.03))
    building.append(box((5, 0, -5.6 + s * 2.0), (THICK + 0.1, GATE['height'], 0.1), mint, 0.03))
building.append(box((0, GATE['height'] - 0.06, 0), (4.12, 0.12, THICK + 0.14), sky, 0.03))
building.append(box((5, GATE['height'] - 0.05, -5.6), (THICK + 0.1, 0.1, 4.1), mint, 0.03))
# roof edge, canopy and sign
building.append(box((5, TALL, 0.02), (20.5, 0.34, 0.36), white, 0.06))
building.append(box((0, 2.98, 0.75), (5.0, 0.14, 1.5), sky, 0.06))
building.append(box((0, TALL + 0.2, 0.12), (5.4, 1.0, 0.18), white, 0.08))
building.append(text('VcodeMentor', (0, TALL + 0.70, 0.225), 0.66, material('1A73E8', 0.5)))
# floors and garden
building.append(box((0, -0.05, -5.5), (10, 0.05, 11), wood, 0))
building.append(box((10, -0.05, -5.5), (10, 0.05, 11), wood, 0))
building.append(box((0, -0.12, 0), (160, 0.06, 90), material('CFE8CF', 0.95), 0))
building.append(box((0, -0.06, 15), (3.6, 0.06, 30), material('EFEBE2', 0.9), 0))
for s in (-1, 1):
    building.append(box((s * 3.4, 0, 1.0), (2.2, 0.32, 0.7), white, 0.06))
    building += [ball((s * 3.4 + dx, 0.42, 1.0), (0.34, 0.27, 0.32), leaf, 18) for dx in (-0.72, 0, 0.72)]
building += tree(-6.2, 6.5, 1.15) + tree(6.6, 8.0, 1.3)
join('building', building)

# ceiling: its own part, so the website can keep it out of the sun's shadows
join('ceiling', [box((5, TALL, -5.5), (20, 0.06, 11), white, 0)])

# ---------- sliding doors, a little in front of the wall ----------
for name, side in (('door_left', -1), ('door_right', 1)):
    x, w, h = side * 1.0, 1.98, GATE['height'] - 0.08
    leafs = [box((x, 0.03, 0.17), (w - 0.1, h - 0.06, 0.025), glass, 0)]
    leafs += [box((x, y, 0.17), (w, 0.07, 0.06), white, 0.015) for y in (0.01, h - 0.07)]
    leafs += [box((x + a * (w / 2 - 0.035), 0.01, 0.17), (0.07, h, 0.06), white, 0.015) for a in (-1, 1)]
    leafs.append(tube([(side * 0.16, 0.95, 0.225), (side * 0.16, 1.45, 0.225)], 0.018, material('1A73E8', 0.4)))
    join(name, leafs, (x, 0, 0.17))

# ---------- reception ----------
(dx, dz), (dw, dd) = plan['receptionDesk']['at'], plan['receptionDesk']['size']
room = [box((0, 0, -10.86), (9.8, TALL, 0.06), sky, 0), text('VcodeMentor', (0, 2.55, -10.80), 0.62, white, 0.04)]
room += [box((dx, 0, dz), (dw, 0.92, dd), white, 0.2, soft=True), box((dx, 0.92, dz), (dw + 0.16, 0.07, dd + 0.14), wood, 0.03)]
room += [box((dx, 0.14, dz + dd / 2 + 0.005), (dw - 0.6, 0.6, 0.03), sky, 0.012)]
stands('reception desk', dx, dz, dw, dd)
room += [box((dx + 1.1, 0.99, dz - 0.1), (0.20, 0.02, 0.16), grey, 0.008), box((dx + 1.1, 1.05, dz - 0.12), (0.58, 0.36, 0.03), ink, 0.012),
         tube([(dx + 1.1, 1.0, dz - 0.12), (dx + 1.1, 1.1, dz - 0.12)], 0.02, grey)]
room += [box((0, 0.0, -5.6), (3.4, 0.012, 2.6), sky, 0)]  # rug where the client stops
room += plant(-4.2, -10.0, 1.4)
room += [box((-4.45, 0.36, -4.6), (0.62, 0.14, 2.2), coral, 0.06), box((-4.76, 0.45, -4.6), (0.16, 0.55, 2.2), coral, 0.06)]
room += [box((-4.45, 0, -4.6 + s * 0.8), (0.45, 0.37, 0.08), wood, 0.015) for s in (-1, 1)]
stands('bench', -4.5, -4.6, 0.7, 2.2)
room += [tube([(dx - 1.7, 2.62, dz), (dx - 1.7, TALL, dz)], 0.012, grey),
         lathe([(0.34, 2.28), (0.30, 2.42), (0.16, 2.56), (0.03, 2.63), (0, 2.63)], butter, (dx - 1.7, 0, dz)),
         ball((dx - 1.7, 2.36, dz), (0.11, 0.11, 0.11), material('FFF6D8', 0.4))]
join('reception', room)

# ---------- manager's office ----------
(mx, mz), (mw, md) = plan['managerDesk']['at'], plan['managerDesk']['size']
office = [box((10, 0, -10.86), (9.8, TALL, 0.06), mint, 0)]
office += [box((mx, 0.72, mz), (mw, 0.06, md), wood, 0.025)]
office += [box((mx, 0, mz + s * (md / 2 - 0.12)), (mw - 0.16, 0.72, 0.07), white, 0.02) for s in (-1, 1)]
stands('manager desk', mx, mz, mw, md)
# laptop, half turned away so it never hides the manager
office += [box((mx + 0.12, 0.78, mz - 0.72), (0.26, 0.018, 0.36), grey, 0.008), box((mx - 0.02, 0.79, mz - 0.72), (0.018, 0.24, 0.36), grey, 0.008)]
office += [lathe([(0, 0), (0.038, 0), (0.042, 0.095), (0.036, 0.095), (0.034, 0.02), (0, 0.02)], coral, (mx - 0.1, 0.78, mz + 0.75))]
cx, cz = plan['clientChair']
office.append(chair(cx, cz, butter, math.pi / 2))
office.append(chair(*plan['manager']['at'], lavender, -math.pi / 2))
stands('manager chair', *plan['manager']['at'], 0.6, 0.6)
office += [box((11.6, 0, -5.6), (6.2, 0.012, 4.2), material('E3F3E7', 0.95), 0)]
# one shelf on the mint wall
office += [box((11.6, y, -10.62), (3.0, 0.05, 0.36), wood, 0.015) for y in (1.25, 1.85)]
books = [sky, coral, butter, white, lavender, sky, butter, coral]
office += [box((10.45 + i * 0.09, 1.30, -10.62), (0.07, 0.30 + 0.04 * (i % 3), 0.24), books[i], 0.008) for i in range(8)]
office += [box((12.2 + i * 0.09, 1.90, -10.62), (0.07, 0.28 + 0.05 * (i % 2), 0.24), books[-i - 1], 0.008) for i in range(5)]
office += [ball((12.4, 1.42, -10.62), (0.14, 0.14, 0.14), sky), box((10.8, 1.90, -10.62), (0.34, 0.34, 0.05), white, 0.02)]
office += plant(14.2, -9.9, 1.5)
join('office', office)

# ---------- nothing may stand where the client walks ----------
points = plan['path']
for (x1, z1), (x2, z2) in zip(points, points[1:]):
    for i in range(201):
        x, z = x1 + (x2 - x1) * i / 200, z1 + (z2 - z1) * i / 200
        for name, fx, fz, hw, hd in footprints:
            gap = math.hypot(max(0, abs(x - fx) - hw), max(0, abs(z - fz) - hd))
            assert gap > 0.6, f'{name} is {gap:.2f} m from the walk at {x:.1f}, {z:.1f}'

export('arrival.glb')
preview('gate.png', (0, 2.1, 19.2), (0, 1.6, 0), 40)
bpy.data.objects['ceiling'].hide_render = True
preview('reception.png', (1.8, 1.9, -3.2), (-0.2, 1.4, -8.5), 40)
preview('office.png', (8.2, 1.9, -3), (12.4, 1.3, -5.4), 40)
