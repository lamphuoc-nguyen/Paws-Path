"""Cut the result-screen ribbons out of the pixel ribbon sheets (frontend-app/asset-library/ribbon-banner-frames/NN.png,
one colourway per sheet, same layout in each) into small transparent PNGs in public/ribbons.

    python scripts/ribbons/cut-ribbons.py

Only the largest connected sprite inside each box is kept, so bits of neighbouring sprites are dropped.
The PNGs stay at their native pixel size; the page scales them up with image-rendering: pixelated."""
import os

from PIL import Image

PUBLIC = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'frontend-app', 'public')
# The full sheets stay out of public/ (only the cut ribbons ship): asset-library is git-ignored.
SHEETS = os.path.join(PUBLIC, '..', 'asset-library', 'ribbon-banner-frames')
OUT = os.path.join(PUBLIC, 'ribbons')

# Sprite boxes on a sheet (left, top, right, bottom).
TITLE = (0, 176, 80, 206)    # arched banner with folded tails
MEDAL = (160, 112, 256, 146)  # round emblem with bows

# output name: (sprite box, sheet)
CUTS = {
    'title-blue': (TITLE, '08'),
    'title-green': (TITLE, '15'),
    'medal-gold': (MEDAL, '01'),
    'medal-silver': (MEDAL, '09'),
    'medal-bronze': (MEDAL, '14'),
}


def largest_sprite(img):
    """The largest 4-connected opaque region of img, trimmed to its bounds."""
    w, h = img.size
    alpha = img.getchannel('A').load()
    seen = set()
    best = []
    for y in range(h):
        for x in range(w):
            if alpha[x, y] == 0 or (x, y) in seen:
                continue
            region, stack = [], [(x, y)]
            seen.add((x, y))
            while stack:
                cx, cy = stack.pop()
                region.append((cx, cy))
                for n in ((cx + 1, cy), (cx - 1, cy), (cx, cy + 1), (cx, cy - 1)):
                    if 0 <= n[0] < w and 0 <= n[1] < h and n not in seen and alpha[n] > 0:
                        seen.add(n)
                        stack.append(n)
            if len(region) > len(best):
                best = region
    keep = set(best)
    out = Image.new('RGBA', img.size, (0, 0, 0, 0))
    src, dst = img.load(), out.load()
    for p in keep:
        dst[p] = src[p]
    return out.crop(out.getbbox())


os.makedirs(OUT, exist_ok=True)
for name, (box, sheet) in CUTS.items():
    sprite = largest_sprite(Image.open(os.path.join(SHEETS, f'{sheet}.png')).convert('RGBA').crop(box))
    sprite.save(os.path.join(OUT, f'{name}.png'), optimize=True)
    print(f'{name:14} {sprite.size[0]}x{sprite.size[1]}  from {sheet}.png')
