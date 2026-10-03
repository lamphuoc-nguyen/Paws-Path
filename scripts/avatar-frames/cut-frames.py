"""Cut the 10 avatar frames out of the Vecteezy sheet: remove the flat purple background
(un-mixing semi-transparent glow), centre each on its ring hole, save as WebP + hole metadata."""
import json, os

from PIL import Image, ImageDraw
import numpy as np

# Run from anywhere: reads and writes frontend-app/public/avatar-frames.
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'frontend-app', 'public', 'avatar-frames')

# The source sheet stays out of public/ (it never ships): frontend-app/asset-library (git-ignored).
SRC = os.path.join(OUT, '..', '..', 'asset-library', 'avatar-frames', 'vecteezy_game-avatar-frames-with-fantasy-borders_20236990.jpg')
BG = np.array([62, 49, 79], float)
T0, T1 = 30.0, 95.0  # colour distance from background: fully transparent .. fully opaque

# name: (bbox, hole centre, hole diameter) — holes from flood fill; bunny/moon (open rings) by eye.
FRAMES = {
    'UNICORN':   ((130, 61, 368, 374),  (250, 239), 155),
    'BUNNY':     ((442, 55, 744, 351),  (596, 235), 164),
    'PRINCESS':  ((811, 61, 1131, 398), (971, 238), 157),
    'SKY':       ((1199, 89, 1466, 362), (1330, 212), 169),
    'WIZARD':    ((1538, 49, 1835, 383), (1670, 234), 159),
    'FOX':       ((91, 428, 363, 678),  (234, 534), 156),
    'BUTTERFLY': ((408, 382, 797, 702), (610, 545), 160),
    'FLOWER':    ((836, 443, 1133, 692), (980, 551), 168),
    'HORNS':     ((1185, 386, 1475, 692), (1337, 544), 160),
    'MOON':      ((1568, 416, 1824, 689), (1688, 544), 172),
}

img = np.asarray(Image.open(SRC).convert('RGB')).astype(float)
H, W, _ = img.shape
dist = np.sqrt(((img - BG) ** 2).sum(-1))
alpha = np.clip((dist - T0) / (T1 - T0), 0, 1)
a = np.maximum(alpha, 1e-3)[..., None]
fg = np.clip((img - (1 - a) * BG) / a, 0, 255)  # un-premultiply the background out of the glow
rgba = np.dstack([fg, alpha * 255]).astype(np.uint8)
sheet = Image.fromarray(rgba, 'RGBA')

meta = {}
for name, ((x0, y0, x1, y1), (hx, hy), hd) in FRAMES.items():
    half = int(max(hx - x0, x1 - hx, hy - y0, y1 - hy)) + 6
    crop = Image.new('RGBA', (2 * half, 2 * half), (0, 0, 0, 0))
    box = (hx - half, hy - half, hx + half, hy + half)
    sx0, sy0, sx1, sy1 = max(box[0], 0), max(box[1], 0), min(box[2], W), min(box[3], H)
    piece = sheet.crop((sx0, sy0, sx1, sy1))
    # Only keep this frame's own box (neighbours' glow can reach into the square).
    mask = Image.new('L', piece.size, 0)
    ImageDraw.Draw(mask).rectangle((x0 - 8 - sx0, y0 - 8 - sy0, x1 + 8 - sx0, y1 + 8 - sy0), fill=255)
    piece.putalpha(Image.fromarray(np.minimum(np.asarray(piece.getchannel('A')), np.asarray(mask))))
    crop.paste(piece, (sx0 - box[0], sy0 - box[1]))
    crop.save(os.path.join(OUT, f'{name.lower()}.webp'), 'WEBP', quality=90, method=6)
    meta[name] = round(hd / (2 * half), 4)
print(json.dumps(meta))
