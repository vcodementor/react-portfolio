# Builds assets-src/people.blend: the office team as Indian people in office wear.
# Needs the MPFB extension (extensions.blender.org) and its CC0 system asset pack
# (files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip).
# Run: MPFB_ASSETS=<unzipped pack> blender -b -P assets-src/people.py
import bpy, bmesh, math, os, re
import numpy as np
from mathutils import Matrix, Vector
import addon_utils

addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)
from bl_ext.user_default.mpfb.services.humanservice import HumanService
from bl_ext.user_default.mpfb.services.targetservice import TargetService

HERE = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.environ['MPFB_ASSETS']
bpy.ops.wm.read_factory_settings(use_empty=True)
addon_utils.enable('bl_ext.user_default.mpfb', default_set=True)

TEAM = re.findall(r"id: '(\w+)'.*?color: '#([0-9A-F]{6})'", open(os.path.join(HERE, '..', 'src', 'data', 'team.js')).read())
SUIT, SHIRT, STRIPED, BLOUSE = 'male_elegantsuit01', 'male_casualsuit01', 'male_casualsuit03', 'female_elegantsuit01'
# id, female, age (0.5 is about 25), skin tint, hair, clothes, cloth tint
PEOPLE = [
    ('perplexity', False, 0.52, (0.80, 0.64, 0.50), 'short02', SHIRT, (1.0, 1.0, 1.0)),
    ('claude', True, 0.52, (0.86, 0.70, 0.56), 'long01', BLOUSE, (1.0, 1.0, 1.0)),
    ('muse', True, 0.50, (0.74, 0.57, 0.44), 'braid01', BLOUSE, (1.3, 1.1, 0.7)),
    ('antigravity', True, 0.51, (0.90, 0.74, 0.60), 'ponytail01', BLOUSE, (0.6, 0.95, 1.2)),
    ('codex', False, 0.58, (0.72, 0.55, 0.42), 'short04', SUIT, (1.0, 1.0, 1.0)),
    ('grok', True, 0.56, (0.82, 0.66, 0.52), 'bob01', BLOUSE, (0.8, 1.15, 0.85)),
    ('growth', False, 0.50, (0.86, 0.69, 0.55), 'short01', STRIPED, (1.0, 1.0, 1.0)),
    ('host', False, 0.55, (0.82, 0.65, 0.51), 'short02', SUIT, (0.7, 0.9, 1.5)),  # navy
]


def linear(hex_):
    lin = lambda c: c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4
    return (*[lin(int(hex_[i:i + 2], 16) / 255) for i in (0, 2, 4)], 1)


def material(name, color=None, image=None, cutout=False, rough=0.6):
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    bsdf = nodes['Principled BSDF']
    bsdf.inputs['Roughness'].default_value = rough
    if color:
        bsdf.inputs['Base Color'].default_value = linear(color)
    if image:
        tex = nodes.new('ShaderNodeTexImage')
        tex.image = image
        links.new(tex.outputs['Color'], bsdf.inputs['Base Color'])
        if cutout:  # round() is what the glTF exporter reads as an alpha cut-out
            cut = nodes.new('ShaderNodeMath')
            cut.operation = 'ROUND'
            links.new(tex.outputs['Alpha'], cut.inputs[0])
            links.new(cut.outputs[0], bsdf.inputs['Alpha'])
    return m


def picture(path, tint=(1, 1, 1), size=512, kind='PNG', name=None):
    name = name or os.path.basename(path)
    if name in bpy.data.images:
        return bpy.data.images[name]
    src = bpy.data.images.load(path)
    src.scale(size, size)
    px = np.empty(size * size * 4, dtype=np.float32)
    src.pixels.foreach_get(px)
    px = px.reshape(-1, 4)
    px[:, :3] *= tint
    out = bpy.data.images.new(name, size, size, alpha=True)
    out.pixels.foreach_set(px.ravel())
    bpy.data.images.remove(src)
    if kind == 'JPEG':  # a generated image packs as PNG: go through a file to get a small one
        path = os.path.join(bpy.app.tempdir, f'{name}.jpg')
        out.file_format = 'JPEG'
        out.save(filepath=path, quality=80)
        bpy.data.images.remove(out)
        out = bpy.data.images.load(path)
        out.name = name
    out.pack()
    return out


def texture_of(folder):
    mhmat = next(f for f in os.listdir(folder) if f.endswith('.mhmat'))
    name = re.search(r'^diffuseTexture\s+(\S+)', open(os.path.join(folder, mhmat)).read(), re.M).group(1)
    return os.path.join(folder, name)


def groups_of(obj):
    names = {g.index: g.name for g in obj.vertex_groups}
    return [{names[g.group]: g.weight for g in v.groups} for v in obj.data.vertices]


def cut_faces(obj, fore, keep_fore):
    # keep either the forearm faces or all the others; `fore` is one flag per vertex
    mesh = bmesh.new()
    mesh.from_mesh(obj.data)
    drop = [f for f in mesh.faces if all(fore[v.index] for v in f.verts) != keep_fore]
    bmesh.ops.delete(mesh, geom=drop, context='FACES')
    mesh.to_mesh(obj.data)
    mesh.free()


def freeze(obj):
    # bake pose and masks into plain mesh data
    graph = bpy.context.evaluated_depsgraph_get()
    data = bpy.data.meshes.new_from_object(obj.evaluated_get(graph))
    obj.modifiers.clear()
    obj.data = data


def build(who):
    id_, female, age, tint, hair, outfit, dye = who
    info = TargetService.get_default_macro_info_dict()
    info.update(gender=0.0 if female else 1.0, age=age, muscle=0.5, weight=0.52, height=0.5, proportions=0.8,
                cupsize=0.45, race={'asian': 0.2, 'caucasian': 0.65, 'african': 0.15})
    body = HumanService.create_human(macro_detail_dict=info)
    rig = HumanService.add_builtin_rig(body, 'game_engine') or body.parent

    def asset(kind, name, folder=None):
        folder = folder or os.path.join(ASSETS, kind, name)
        before = set(bpy.data.objects)
        HumanService.add_mhclo_asset(os.path.join(folder, f'{name}.mhclo'), body, asset_type=kind.title(),
                                     subdiv_levels=0, material_type='NONE')
        return (set(bpy.data.objects) - before).pop()

    eyes = asset('eyes', 'low-poly')
    brows = asset('eyebrows', 'eyebrow001' if female else 'eyebrow010')
    locks = asset('hair', hair)
    shoes = asset('clothes', 'shoes04')
    suit = asset('clothes', outfit)
    TargetService.bake_targets(body)

    # arms down by the sides
    bpy.context.view_layer.objects.active = rig
    def aim(name, x, y, z):
        # point a bone along a direction; call parents before their children
        bone = rig.pose.bones[name]
        head, now = bone.head.copy(), (bone.tail - bone.head).normalized()
        turn = now.rotation_difference(Vector((x, y, z)).normalized()).to_matrix().to_4x4()
        bone.matrix = Matrix.Translation(head) @ turn @ Matrix.Translation(-head) @ bone.matrix
        bpy.context.view_layer.update()

    sits = id_ != 'host'  # the team works at desks, the host stands to say hello
    for side, out in (('l', 1), ('r', -1)):
        if sits:
            aim(f'thigh_{side}', 0.08 * out, -1.0, -0.03)
            aim(f'calf_{side}', 0.0, -0.1, -1.0)
            aim(f'upperarm_{side}', 0.14 * out, -0.25, -1.0)
            aim(f'lowerarm_{side}', -0.18 * out, -1.0, 0.04)
        else:
            aim(f'upperarm_{side}', 0.2 * out, 0.0, -1.0)
    for m in body.modifiers:
        if m.type == 'MASK':
            body.modifiers.remove(m)

    # only the skin that shows: head, neck, hands, and a woman's legs below the skirt
    groups = groups_of(body)
    weight = lambda g, rx: sum(w for n, w in g.items() if rx.match(n))
    hand = re.compile(r'^(hand|thumb|index|middle|ring|pinky)')
    height = body.dimensions.z
    shows = [g.get('body', 0) > 0.5 and (v.co.z > height * 0.79 or weight(g, hand) > 0.05 or (female and v.co.z < height * 0.38))
             for v, g in zip(body.data.vertices, groups)]
    skin = body.copy()
    skin.data = body.data.copy()
    skin.name = f'skin_{id_}'
    bpy.context.collection.objects.link(skin)
    cut_faces(skin, shows, True)
    skin_dir = os.path.join(ASSETS, 'skins', f"young_caucasian_{'female' if female else 'male'}")
    skin.data.materials.clear()
    skin.data.materials.append(material(f'skin_{id_}', image=picture(texture_of(skin_dir), tint, 1024, 'JPEG', f'skin_{id_}'), rough=0.55))
    bpy.data.objects.remove(body)

    for o, img, col, cut in (
        (eyes, picture(os.path.join(ASSETS, 'eyes', 'materials', 'brown_eye.png'), (0.8, 0.7, 0.65), 256), None, False),
        (brows, picture(texture_of(os.path.join(ASSETS, 'eyebrows', brows_name(female))), (0.12, 0.09, 0.08), 256), None, True),
        (locks, picture(texture_of(os.path.join(ASSETS, 'hair', hair)), (0.16, 0.12, 0.11), 512, 'PNG', f'hair_{hair}'), None, True),
        (shoes, picture(texture_of(os.path.join(ASSETS, 'clothes', 'shoes04')), (1, 1, 1), 256, 'JPEG', 'shoes'), None, False),
        (suit, picture(texture_of(os.path.join(ASSETS, 'clothes', outfit)), dye, 1024, 'JPEG', f'{outfit}_{id_}'), None, False),
    ):
        o.data.materials.clear()
        o.data.materials.append(material(f'{img.name if img else col}', col, img, cut, 0.3 if o is eyes else 0.55))

    meshes = [skin, eyes, brows, locks, shoes, suit]
    for o in meshes:
        # keep the download small; hair cards, eyes and brows are already light
        ratio = 0.15 if o is shoes else 0.45 if o is skin or o is suit else 1
        if ratio < 1:
            o.modifiers.new('lighter', 'DECIMATE').ratio = ratio
        freeze(o)

    # split the right forearm and hand (skin and sleeve) off so the web app can wave them
    # seated: both forearms, so they can type; standing: the right one, so it can wave
    joints = [rig.matrix_world @ rig.pose.bones[f'lowerarm_{side}'].head for side in ('lr' if sits else 'r')]
    elbow = sum(joints, Vector()) / len(joints)
    hip = (rig.matrix_world @ rig.pose.bones['thigh_l'].head).z
    arm_bones = re.compile(r'^(lowerarm|hand|thumb|index|middle|ring|pinky).*_' + ('[lr]$' if sits else 'r$'))
    waving = []
    for o in (skin, suit):
        fore = [weight(g, arm_bones) > 0.5 for g in groups_of(o)]
        part = o.copy()
        part.data = o.data.copy()
        part.name = f'fore_{o.name}'
        bpy.context.collection.objects.link(part)
        cut_faces(part, fore, True)
        cut_faces(o, fore, False)
        waving.append(part)

    # 2.15 units tall with the feet at z = -0.9, the size the office furniture expects
    scale = 1.3
    drop = 0.8 - hip * scale if sits else 0  # the hips rest on the chair seat
    place = Matrix.Translation((0, 0, drop - 0.9)) @ Matrix.Scale(scale, 4)
    root = bpy.data.objects.new(f'body_{id_}', None)
    wave = bpy.data.objects.new(f'wave_{id_}', None)
    for e in (root, wave):
        bpy.context.collection.objects.link(e)
    wave.parent = root
    wave.location = place @ elbow
    for o in [*meshes, *waving]:
        world = o.matrix_world.copy()
        o.parent = None
        o.data = o.data.copy()
        o.data.transform((Matrix.Translation(-wave.location) if o in waving else Matrix()) @ place @ world)
        o.matrix_world = Matrix()
        o.parent = wave if o in waving else root
        o.vertex_groups.clear()
    bpy.data.objects.remove(rig)


def brows_name(female):
    return 'eyebrow001' if female else 'eyebrow010'


for who in PEOPLE:
    build(who)
    print('built', who[0])

bpy.ops.wm.save_as_mainfile(filepath=os.path.join(HERE, 'people.blend'), compress=True)
