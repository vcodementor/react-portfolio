# Models made with Hunyuan3D-2

Made with Tencent Hunyuan3D-2 (mini turbo), on this Mac. Its community licence does not apply in the EU, the UK and South Korea, so check it before using these models there.

| File | From | Steps |
|---|---|---|
| `robot.glb` | `robot.png`, our own design, rendered by `robot_reference.py` from `robot_parts.py` | `generate.py robot.png robot.glb` (seed 7) |
| `robot-bones.json` | UniRig's prediction for that mesh | `unirig-skeleton`, then `bones.py` |

`../robot.py` adds paint, weights and the two moves, and writes `public/models/robot.glb`. UniRig's own skin weights need an NVIDIA card, so Blender makes them.
To take the robot off the site, delete `public/models/robot.glb`: the office loads without it.
