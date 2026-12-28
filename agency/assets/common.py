# Shared modelling helpers. Everything is given in the website's axes: x right, y up, z toward the street.
import math
import os
import bpy
import bmesh
from mathutils import Matrix, Vector

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
SKY, MINT, BUTTER, LAVENDER, CORAL = 'A8C7FA', 'A8DAB5', 'FDE293', 'D0BCFF', 'F6AEA9'
WALL, INK, WHITE, WOOD, LEAF, GREY = 'FAFAF7', '202124', 'FFFFFF', 'E3C9A4', '7DBE8C', 'C9CED6'


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def to_blender(x, y, z):
    return Vector((x, -z, y))


def material(color, rough=0.65, alpha=1.0):
    name = f'{color}_{rough}_{alpha}'
    found = bpy.data.materials.get(name)
    if found:
        return found
    mat = bpy.data.materials.new(name)
    mat.use_nodes = True
    mat.use_backface_culling = True
    linear = [((c / 255 + 0.055) / 1.055) ** 2.4 if c / 255 > 0.04045 else c / 255 / 12.92
              for c in bytes.fromhex(color)]
    shader = mat.node_tree.nodes['Principled BSDF']
    shader.inputs['Base Color'].default_value = (*linear, 1)
    shader.inputs['Roughness'].default_value = rough
    if alpha < 1:
        shader.inputs['Alpha'].default_value = alpha
        mat.surface_render_method = 'BLENDED'
    mat.diffuse_color = (*linear, alpha)
    return mat


def add(bm, name, mat, smooth):
    mesh = bpy.data.meshes.new(name)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    bm.to_mesh(mesh)
    bm.free()
    mesh.materials.append(mat)
    mesh.polygons.foreach_set('use_smooth', [smooth] * len(mesh.polygons))
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def box(at, size, mat, bevel=0.04, turn=0.0, soft=False):
    """Rounded box. `at` is the middle of its bottom, `size` is width, height, depth."""
    w, h, d = size
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bm.transform(Matrix.Diagonal((w, d, h, 1)))
    if bevel:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=min(bevel, w * 0.45, h * 0.45, d * 0.45), segments=8 if soft else 3, profile=0.5, affect='EDGES')
    obj = add(bm, 'box', mat, soft)
    obj.matrix_world = Matrix.Translation(to_blender(at[0], at[1] + h / 2, at[2])) @ Matrix.Rotation(turn, 4, 'Z')
    return obj


def lathe(profile, mat, at=(0, 0, 0), scale=(1, 1, 1), segments=24):
    """Smooth round shape from (radius, height) points, bottom to top."""
    bm = bmesh.new()
    rings = []
    for radius, height in profile:
        if radius <= 1e-5:
            rings.append([bm.verts.new((0, 0, height))])
        else:
            rings.append([bm.verts.new((radius * math.cos(a), radius * math.sin(a), height))
                          for a in (2 * math.pi * i / segments for i in range(segments))])
    for low, high in zip(rings, rings[1:]):
        for i in range(segments):
            j = (i + 1) % segments
            corners = [low[i % len(low)], low[j % len(low)], high[j % len(high)], high[i % len(high)]]
            face = list(dict.fromkeys(corners))
            if len(face) > 2:
                bm.faces.new(face)
    for ring, last in ((rings[0], False), (rings[-1], True)):
        if len(ring) > 1:
            bm.faces.new(ring if last else ring[::-1])
    bm.transform(Matrix.Translation(to_blender(*at)) @ Matrix.Diagonal((scale[0], scale[2], scale[1], 1)))
    return add(bm, 'lathe', mat, True)


def ball(at, size, mat, segments=20):
    """Ellipsoid; `size` is its half width, half height, half depth."""
    steps = segments // 2
    profile = [(math.sin(math.pi * i / steps), -math.cos(math.pi * i / steps)) for i in range(steps + 1)]
    return lathe(profile, mat, at, size, segments)


def capsule(low, high, r_low, r_high, mat, segments=16):
    """Limb between two heights on the y axis, with round ends."""
    arc = [math.pi / 2 * i / 5 for i in range(6)]
    profile = [(r_low * math.sin(a), low - r_low * math.cos(a)) for a in arc]
    profile += [(r_high * math.cos(a), high + r_high * math.sin(a)) for a in arc]
    return lathe(profile, mat, segments=segments)


def tube(points, radius, mat):
    """Round line through points, for smiles, handles and cables."""
    curve = bpy.data.curves.new('tube', 'CURVE')
    curve.dimensions = '3D'
    curve.bevel_depth = radius
    curve.bevel_resolution = 2
    curve.use_fill_caps = True
    line = curve.splines.new('POLY')
    line.points.add(len(points) - 1)
    for p, at in zip(line.points, points):
        p.co = (*to_blender(*at), 1)
    curve.materials.append(mat)
    return to_mesh(curve)


def text(words, at, size, mat, depth=0.03):
    curve = bpy.data.curves.new('text', 'FONT')
    curve.body = words
    curve.font = bpy.data.fonts.load('/System/Library/Fonts/Supplemental/Arial Rounded Bold.ttf', check_existing=True)
    curve.size = size
    curve.extrude = depth
    curve.resolution_u = 4
    curve.align_x, curve.align_y = 'CENTER', 'CENTER'
    curve.materials.append(mat)
    obj = to_mesh(curve)
    obj.matrix_world = Matrix.Translation(to_blender(*at)) @ Matrix.Rotation(math.pi / 2, 4, 'X')
    return obj


def to_mesh(curve):
    temp = bpy.data.objects.new('temp', curve)
    bpy.context.collection.objects.link(temp)
    bpy.context.view_layer.update()
    mesh = bpy.data.meshes.new_from_object(temp.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(temp)
    obj = bpy.data.objects.new('curve', mesh)
    bpy.context.collection.objects.link(obj)
    return obj


def join(name, parts, origin=(0, 0, 0), parent=None):
    """One object from many, turning around `origin`."""
    bpy.ops.object.select_all(action='DESELECT')
    for p in parts:
        p.select_set(True)
    bpy.context.view_layer.objects.active = parts[0]
    if len(parts) > 1:
        bpy.ops.object.join()
    obj = bpy.context.view_layer.objects.active
    obj.name = obj.data.name = name
    pivot = to_blender(*origin)
    obj.data.transform(Matrix.Translation(-pivot) @ obj.matrix_world)
    obj.matrix_world = Matrix.Translation(pivot)
    if parent:
        attach(obj, parent)
    return obj


def attach(obj, parent):
    bpy.context.view_layer.update()
    obj.parent = parent
    obj.matrix_parent_inverse = Matrix()
    obj.matrix_basis = parent.matrix_world.inverted() @ obj.matrix_world
    bpy.context.view_layer.update()


def holder(name):
    obj = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(obj)
    return obj


def export(name):
    path = os.path.join(ROOT, 'public', 'models', name)
    bpy.ops.export_scene.gltf(filepath=path, export_format='GLB', export_yup=True, export_animations=False,
                              export_draco_mesh_compression_enable=True)
    print(name, os.path.getsize(path) // 1024, 'KB')


def preview(name, position, target, lens=35):
    scene = bpy.context.scene
    camera = bpy.data.objects.new('camera', bpy.data.cameras.new('camera'))
    camera.data.lens = lens
    camera.location = to_blender(*position)
    camera.rotation_euler = (to_blender(*target) - camera.location).to_track_quat('-Z', 'Y').to_euler()
    scene.collection.objects.link(camera)
    scene.camera = camera
    if not bpy.data.lights:
        sun = bpy.data.objects.new('sun', bpy.data.lights.new('sun', 'SUN'))
        sun.data.energy = 2.5
        sun.data.angle = 0.2
        sun.rotation_euler = (0.7, 0.3, 0.4)
        scene.collection.objects.link(sun)
        scene.world = bpy.data.worlds.new('sky')
        scene.world.use_nodes = True
        scene.world.node_tree.nodes['Background'].inputs[0].default_value = (0.9, 0.93, 1, 1)
        scene.world.node_tree.nodes['Background'].inputs[1].default_value = 0.7
        scene.view_settings.view_transform = 'Standard'
    scene.render.engine = 'BLENDER_EEVEE'
    scene.render.resolution_x, scene.render.resolution_y = 1100, 750
    scene.render.filepath = os.path.join(HERE, 'preview', name)
    bpy.ops.render.render(write_still=True)
