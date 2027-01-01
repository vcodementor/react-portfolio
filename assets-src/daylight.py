# Light for the office: a bright hall with roof windows, made small and as bright as the studio light it replaces.
# Run: blender -b --python-exit-code 1 -P assets-src/daylight.py
import bpy, os
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
MEAN, PEAK = 1.15, 60.0  # average brightness; lamps above the peak would leave specks on rough surfaces

image = bpy.data.images.load(os.path.join(HERE, 'polyhaven', 'light', 'rostock_laage_airport_1k.hdr'))
image.scale(512, 256)
pixels = np.array(image.pixels[:], dtype=np.float32).reshape(256, 512, 4)
around = np.sin((np.arange(256) + 0.5) / 256 * np.pi)[:, None]  # rows near the poles cover less of the sphere
color = (pixels[..., :3] * around[..., None]).sum((0, 1)) / (around.sum() * 512)
pixels[..., :3] = np.minimum(pixels[..., :3] * MEAN / color, PEAK)  # each channel alone: glass roofs tint the light green
grey = pixels[..., :3].mean(-1, keepdims=True)
pixels[..., :3] = grey + (pixels[..., :3] - grey) * 0.3  # or blue windows would paint the walls that face them
image.pixels = pixels.ravel()
image.file_format = 'HDR'
image.filepath_raw = os.path.join(HERE, '..', 'public', 'textures', 'day.hdr')
image.save()
print('color was', color.round(3))
