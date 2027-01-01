# One picture (transparent background) to one untextured mesh, with Tencent Hunyuan3D-2 mini turbo on Apple Silicon.
# Run: ~/3d-toolkit/venvs/hunyuan3d/bin/python assets-src/hunyuan/generate.py <picture.png> <out.glb> [seed]
import sys
import torch
from PIL import Image
from hy3dgen.shapegen import DegenerateFaceRemover, FaceReducer, FloaterRemover, Hunyuan3DDiTFlowMatchingPipeline

picture, out, seed = sys.argv[1], sys.argv[2], int(sys.argv[3]) if len(sys.argv) > 3 else 7
pipe = Hunyuan3DDiTFlowMatchingPipeline.from_pretrained('tencent/Hunyuan3D-2mini', subfolder='hunyuan3d-dit-v2-mini-turbo',
                                                        device='mps', use_safetensors=True, variant='fp16')
mesh = pipe(image=Image.open(picture).convert('RGBA'), num_inference_steps=5, octree_resolution=256, num_chunks=8000,
            mc_algo='mc', generator=torch.Generator('cpu').manual_seed(seed))[0]
mesh = FaceReducer()(DegenerateFaceRemover()(FloaterRemover()(mesh)), max_facenum=14000)
mesh.export(out)
print(out, len(mesh.faces), 'faces')
