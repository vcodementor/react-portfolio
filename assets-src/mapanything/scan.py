# A room from one 360-degree photo: MapAnything measures the distance in every direction, the photo is the paint.
# Run: ~/3d-toolkit/venvs/mapanything/bin/python assets-src/mapanything/scan.py <out.npz>
# studio.jpg is https://polyhaven.com/a/poly_haven_studio (CC0), made smaller.
import os, sys
import cv2
import numpy as np
import torch
from mapanything.models import MapAnything
from mapanything.utils.image import preprocess_inputs

HERE = os.path.dirname(os.path.abspath(__file__))
photo = cv2.cvtColor(cv2.imread(os.path.join(HERE, 'studio.jpg')), cv2.COLOR_BGR2RGB)
SIZE, WIDE, ROWS, COLUMNS = 518, 90, 256, 512
focal = SIZE / 2 / np.tan(np.radians(WIDE / 2))
camera = np.array([[focal, 0, SIZE / 2], [0, focal, SIZE / 2], [0, 0, 1]], dtype=np.float32)

def facing(yaw, pitch):  # x right, y down, z ahead; the columns are the view's axes in the room
    a, b = np.radians(yaw), np.radians(pitch)
    turn = np.array([[np.cos(a), 0, np.sin(a)], [0, 1, 0], [-np.sin(a), 0, np.cos(a)]])
    nod = np.array([[1, 0, 0], [0, np.cos(b), -np.sin(b)], [0, np.sin(b), np.cos(b)]])
    return (turn @ nod).astype(np.float32)

u, v = np.meshgrid(np.arange(SIZE) + 0.5, np.arange(SIZE) + 0.5)
rays = np.stack([(u - SIZE / 2) / focal, (v - SIZE / 2) / focal, np.ones_like(u)], -1).astype(np.float32)
turns = [facing(yaw, 0) for yaw in range(0, 360, 36)] + [facing(yaw, -38) for yaw in range(0, 360, 60)]
views = []
for axes in turns:
    d = rays @ axes.T
    d /= np.linalg.norm(d, axis=-1, keepdims=True)
    across = (np.arctan2(d[..., 0], d[..., 2]) / (2 * np.pi) + 0.5) * photo.shape[1]
    down = (np.arcsin(np.clip(d[..., 1], -1, 1)) / np.pi + 0.5) * photo.shape[0]
    picture = cv2.remap(photo, across.astype(np.float32), down.astype(np.float32), cv2.INTER_LINEAR, borderMode=cv2.BORDER_WRAP)
    pose = np.eye(4, dtype=np.float32)
    pose[:3, :3] = axes
    views.append({'img': torch.from_numpy(picture), 'intrinsics': torch.from_numpy(camera), 'camera_poses': torch.from_numpy(pose), 'is_metric_scale': torch.tensor([True])})

model = MapAnything.from_pretrained('facebook/map-anything-apache').to('mps')
found = model.infer(preprocess_inputs(views), memory_efficient_inference=True, use_amp=True, amp_dtype='bf16', apply_mask=True, mask_edges=False)

# one distance per direction: the views agree by a weighted mean, the middle of a view counts most
total, weight = np.zeros((ROWS, COLUMNS)), np.zeros((ROWS, COLUMNS))
lon = ((np.arange(COLUMNS) + 0.5) / COLUMNS - 0.5) * 2 * np.pi
lat = ((np.arange(ROWS) + 0.5) / ROWS - 0.5) * np.pi
lon, lat = np.meshgrid(lon, lat)
around = np.stack([np.sin(lon) * np.cos(lat), np.sin(lat), np.cos(lon) * np.cos(lat)], -1)
logs = []
for axes, one in zip(turns, found):
    depth = one['depth_z'][0, ..., 0].float().cpu().numpy()
    d = around @ axes
    h, w = depth.shape
    f = focal * w / SIZE
    with np.errstate(divide='ignore', invalid='ignore'):
        x, y = d[..., 0] / d[..., 2] * f + w / 2 - 0.5, d[..., 1] / d[..., 2] * f + h / 2 - 0.5
    inside = (d[..., 2] > 0.1) & (x > 2) & (y > 2) & (x < w - 3) & (y < h - 3)
    z = cv2.remap(depth, np.where(inside, x, 0).astype(np.float32), np.where(inside, y, 0).astype(np.float32), cv2.INTER_LINEAR)
    far = np.where(inside & (z > 0), z / np.maximum(d[..., 2], 0.1), 0)
    logs.append((far, np.where(far > 0, np.maximum(d[..., 2], 0) ** 6, 0)))
far, much = np.array([a for a, _ in logs]), np.array([b for _, b in logs])
middle = np.ma.median(np.ma.masked_equal(far, 0), 0).filled(0)
gains = [np.median((middle / np.where(f > 0, f, np.nan))[f > 0]) for f in far]  # views differ a little in scale
far *= np.array(gains)[:, None, None]
distance = (far * much).sum(0) / np.maximum(much.sum(0), 1e-9)
np.savez(sys.argv[1], distance=distance.astype(np.float32), around=around.astype(np.float32))
print('gains', np.round(gains, 2), 'covered', round(float((distance > 0).mean()), 3), 'range', np.percentile(distance[distance > 0], [1, 50, 99]).round(2))
norm = cv2.applyColorMap((np.clip(distance / np.percentile(distance, 97), 0, 1) * 255).astype(np.uint8), cv2.COLORMAP_TURBO)
cv2.imwrite(sys.argv[1] + '.png', norm)
