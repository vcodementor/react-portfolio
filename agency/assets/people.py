# Client, manager and receptionist robot. Run: blender -b -P assets/people.py
# No skeleton: every limb turns around its own origin, so the website moves the joints itself.
import math
import os
import sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from common import *

HIP, KNEE, SHOULDER, ELBOW = 0.80, 0.43, 1.21, 0.95  # joint heights


def human(name, skin, hair, top, trousers, shoes, extra):
    skin, hair_mat, top_mat, leg_mat, shoe_mat = (material(c, r) for c, r in
        ((skin, 0.6), (hair, 0.75), (top, 0.8), (trousers, 0.85), (shoes, 0.5)))
    white, ink = material(WHITE, 0.4), material(INK, 0.3)
    root = holder(name)

    torso = lathe([(0, 0.75), (0.150, 0.75), (0.160, 0.757), (0.160, 0.78), (0.156, 0.86), (0.155, 0.96), (0.168, 1.08), (0.180, 1.17),
                   (0.176, 1.215), (0.150, 1.255), (0.10, 1.285), (0.06, 1.30), (0, 1.30)], top_mat, scale=(1.12, 1, 0.78), segments=28)
    pelvis = lathe([(0, 0.69), (0.09, 0.70), (0.138, 0.74), (0.146, 0.79), (0, 0.80)], leg_mat, scale=(1.12, 1, 0.8), segments=28)
    neck = capsule(1.27, 1.38, 0.05, 0.05, skin)
    collar = lathe([(0.075, 1.27), (0.088, 1.29), (0.075, 1.315), (0.055, 1.30)], top_mat, scale=(1, 1, 0.95))
    body = join(f'{name}_body', [torso, pelvis, neck, collar, *extra], (0, HIP, 0), root)

    middle = 1.52
    parts = [ball((0, middle, 0), (0.145, 0.165, 0.145), skin, 32)]
    for side in (-1, 1):
        parts += [
            ball((side * 0.143, middle - 0.01, 0.0), (0.022, 0.036, 0.026), skin),
            ball((side * 0.052, middle + 0.005, 0.133), (0.0165, 0.024, 0.011), ink),
            ball((side * 0.052 + 0.006, middle + 0.014, 0.1425), (0.005, 0.006, 0.003), white, 10),
            tube([(side * (0.030 + 0.011 * i), middle + 0.052 + 0.007 * math.sin(math.pi * i / 4), 0.137 - 0.0045 * i) for i in range(5)],
                 0.0062, hair_mat),
        ]
    parts.append(ball((0, middle - 0.028, 0.145), (0.017, 0.016, 0.018), skin, 14))
    smile = [(-0.045 + 0.09 * i / 10, middle - 0.066 - 0.02 * math.sin(math.pi * i / 10), 0) for i in range(11)]
    # lies on the face: solve the head's surface for z
    smile = [(x, y, 0.145 * math.sqrt(1 - (x / 0.145) ** 2 - ((y - middle) / 0.165) ** 2)) for x, y, _ in smile]
    parts.append(tube(smile, 0.0045, material('8A3B32', 0.6)))
    parts += hairstyle(name, middle, hair_mat)
    join(f'{name}_head', parts, (0, 1.36, 0), body)

    for tag, side in (('L', 1), ('R', -1)):
        x = side * 0.088
        thigh = capsule(KNEE, HIP - 0.03, 0.062, 0.082, leg_mat)
        thigh.data.transform(Matrix.Translation((x, 0, 0)))
        hip = join(f'{name}_hip_{tag}', [thigh], (x, HIP, 0), body)
        shin = capsule(0.12, KNEE, 0.052, 0.061, leg_mat)
        shin.data.transform(Matrix.Translation((x, 0, 0)))
        shoe = ball((x, 0.06, 0.045), (0.058, 0.058, 0.12), shoe_mat)
        sole = ball((x, 0.016, 0.045), (0.063, 0.016, 0.13), white)
        join(f'{name}_knee_{tag}', [shin, shoe, sole], (x, KNEE, 0), hip)

        x = side * 0.205
        upper = capsule(ELBOW, SHOULDER - 0.01, 0.043, 0.052, top_mat)
        upper.data.transform(Matrix.Translation((x, 0, 0)))
        shoulder = join(f'{name}_shoulder_{tag}', [upper], (x, SHOULDER, 0), body)
        lower = capsule(0.775, ELBOW, 0.037, 0.043, top_mat)
        lower.data.transform(Matrix.Translation((x, 0, 0)))
        hand = ball((x, 0.70, 0.004), (0.034, 0.052, 0.042), skin)
        thumb = ball((x - side * 0.012, 0.715, 0.04), (0.013, 0.026, 0.014), skin, 10)
        join(f'{name}_elbow_{tag}', [lower, hand, thumb], (x, ELBOW, 0), shoulder)
    return root


def hairstyle(name, middle, mat):
    # a shell a little larger than the head, open at the face
    steps, around = 18, 36
    line = 0.055 if name == 'manager' else 0.045
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=around, v_segments=steps, radius=1)
    bm.transform(Matrix.Diagonal((0.157, 0.158, 0.178, 1)))
    low = -0.055 if name == 'manager' else -0.10
    gone = [v for v in bm.verts if v.co.z < low or (v.co.y < -0.015 and v.co.z < line - 0.25 * max(0, abs(v.co.x) - 0.11))]
    bmesh.ops.delete(bm, geom=gone, context='VERTS')
    bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=0.012)
    bm.transform(Matrix.Translation(to_blender(0, middle + 0.006, -0.004)))
    shell = add(bm, 'hair', mat, True)
    if name == 'manager':  # short and brushed up
        tufts = [ball((0.0, middle + 0.135, 0.075), (0.112, 0.045, 0.075), mat, 24),
                 ball((0.045, middle + 0.152, 0.080), (0.075, 0.042, 0.064), mat, 20),
                 ball((-0.065, middle + 0.142, 0.070), (0.058, 0.038, 0.062), mat, 20)]
    else:  # side parting and a bun
        tufts = [ball((0.045, middle + 0.125, 0.085), (0.088, 0.045, 0.055), mat, 18),
                 ball((-0.075, middle + 0.115, 0.075), (0.055, 0.045, 0.055), mat, 16),
                 ball((0, middle + 0.12, -0.15), (0.068, 0.065, 0.062), mat, 18)]
    return [shell, *tufts]


def robot():
    white, sky, grey, ink = material(WHITE, 0.35), material(SKY, 0.5), material(GREY, 0.4), material('24324A', 0.25)
    root = holder('robot')
    body = lathe([(0, 0.0), (0.20, 0.0), (0.215, 0.02), (0.20, 0.05), (0.10, 0.09), (0.09, 0.16), (0.15, 0.24), (0.205, 0.40),
                  (0.215, 0.58), (0.19, 0.76), (0.12, 0.86), (0.06, 0.88), (0, 0.88)], white, segments=32)
    neck = capsule(0.86, 0.99, 0.045, 0.045, grey)
    belt = lathe([(0.209, 0.36), (0.217, 0.40), (0.217, 0.44), (0.213, 0.47)], sky, segments=32)
    badge = ball((0.0, 0.62, 0.20), (0.035, 0.035, 0.018), sky)
    join('robot_body', [body, belt, badge, neck], (0, 0, 0), root)

    skull = box((0, 0.96, 0), (0.44, 0.34, 0.32), white, 0.13, soft=True)
    screen = box((0, 1.015, 0.158), (0.33, 0.23, 0.035), ink, 0.017, soft=True)
    glow = material('CFE3FF', 0.3)
    smile = [(-0.05 + 0.1 * i / 8, 1.095 - 0.025 * math.sin(math.pi * i / 8), 0.177) for i in range(9)]
    face = [ball((s * 0.075, 1.155, 0.176), (0.022, 0.032, 0.008), glow) for s in (-1, 1)] + [tube(smile, 0.007, glow)]
    ears = [ball((s * 0.225, 1.13, 0), (0.028, 0.06, 0.06), sky) for s in (-1, 1)]
    antenna = [tube([(0, 1.28, 0), (0, 1.37, 0)], 0.008, grey), ball((0, 1.385, 0), (0.024, 0.024, 0.024), material(CORAL, 0.4))]
    join('robot_head', [skull, screen, *face, *ears, *antenna], (0, 0.97, 0), root)

    for tag, side in (('L', 1), ('R', -1)):
        x = side * 0.245
        arm = capsule(0.46, 0.72, 0.034, 0.046, white)
        arm.data.transform(Matrix.Translation((x, 0, 0)))
        hand = ball((x, 0.40, 0), (0.042, 0.052, 0.042), sky)
        join(f'robot_arm_{tag}', [arm, hand], (x, 0.72, 0), root)
    return root


reset()
bag = material('8C6BD8', 0.8)
backpack = [box((0, 0.90, -0.185), (0.27, 0.34, 0.13), bag, 0.05, soft=True), box((0, 0.93, -0.262), (0.19, 0.15, 0.05), material(LAVENDER, 0.8), 0.022, soft=True)]
backpack += [tube([(s * 0.10, 1.225, -0.15), (s * 0.10, 1.285, -0.07), (s * 0.105, 1.292, 0.0), (s * 0.112, 1.255, 0.085), (s * 0.12, 1.18, 0.13), (s * 0.12, 1.08, 0.136), (s * 0.13, 0.96, 0.10), (s * 0.15, 0.92, -0.05), (s * 0.12, 0.93, -0.14)],
                  0.013, bag) for s in (-1, 1)]
client = human('client', 'E8B48F', '6B4430', 'EE8F88', '3D4F73', WHITE, backpack)
buttons = [ball((0, 0.90 + 0.09 * i, 0.121 + 0.0045 * i), (0.008, 0.008, 0.005), material(WHITE, 0.4), 10) for i in range(4)]
manager = human('manager', 'C68E63', '2A1F1B', '8FCFA0', '4A4E57', '5B4636', buttons)
bot = robot()
export('people.glb')
client.location.x, bot.location.x = -0.75, 0.75
preview('people.png', (0.5, 1.35, 3.6), (0, 0.86, 0), 48)
preview('faces.png', (-0.2, 1.5, 1.9), (-0.35, 1.38, 0), 62)
client.rotation_euler.z = math.pi * 0.8
preview('client-back.png', (-0.75, 1.3, 2.6), (-0.75, 0.95, 0), 50)
