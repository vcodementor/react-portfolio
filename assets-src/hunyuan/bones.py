# Keeps the skeleton UniRig predicted as a small list: name, parent, head, tail.
# Run: unirig-skeleton robot.glb robot.fbx, then blender -b --python-exit-code 1 -P bones.py -- robot.fbx robot-bones.json
import bpy, json, sys

fbx, out = sys.argv[sys.argv.index('--') + 1:]
bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.fbx(filepath=fbx)
rig = next(o for o in bpy.data.objects if o.type == 'ARMATURE')
place = lambda v: [round(n, 4) for n in rig.matrix_world @ v]
bones = [[b.name, b.parent.name if b.parent else None, place(b.head_local), place(b.tail_local)] for b in rig.data.bones]
open(out, 'w').write('[\n' + ',\n'.join(json.dumps(b) for b in bones) + '\n]\n')
