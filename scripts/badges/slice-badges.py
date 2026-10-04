"""
Cuts the title-badge sheets (frontend-app/badge-library, git-ignored) into one transparent WebP
per badge in frontend-app/public/badges/<code>.webp.

The sheets are painted on a dark background with soft glows, so the background is removed with
"colour to alpha" (each pixel's distance from the background colour becomes its opacity) instead
of a hard mask for the glow, while the badge body itself is kept fully opaque (see cut_out).

Usage (from the repo root): python scripts/badges/slice-badges.py
"""
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[2] / "frontend-app"
SRC = ROOT / "badge-library"
OUT = ROOT / "public" / "badges"

# Sheet -> (columns, rows, output height in px, codes in reading order). Badges are located by
# shape (find_badges), so the grid only sets the reading order.
SHEETS = {
    "fun-sheet.png": (2, 4, 96, [
        "BADGE_FUN_CANDY", "BADGE_FUN_CHEF",
        "BADGE_FUN_BAKER", "BADGE_FUN_SWEET_CAT",
        "BADGE_FUN_PRIDE_STAR", "BADGE_FUN_PRIDE_MONTH",
        "BADGE_FUN_THUNDER", "BADGE_FUN_RACER",
    ]),
    "geology-sheet.png": (4, 4, 112, [
        "BADGE_GEO_EXPLORER", "BADGE_GEO_EARTH", "BADGE_GEO_VOLCANO", "BADGE_GEO_MINERAL_TREASURE",
        "BADGE_GEO_TIME", "BADGE_GEO_SEDIMENT", "BADGE_GEO_EROSION", "BADGE_GEO_MAPS",
        "BADGE_GEO_MINERAL_COLLECTOR", "BADGE_GEO_TECTONICS", "BADGE_GEO_MOUNTAINS", "BADGE_GEO_COAST",
        "BADGE_GEO_CRYSTAL", "BADGE_GEO_TERRAIN", "BADGE_GEO_FOSSIL", "BADGE_GEO_PLANET",
    ]),
}


# Distance from the background (0..1) below which a pixel counts as background noise / outside.
NOISE_FLOOR = 0.12
# Pixels at least this far from the background start the badge body; everything they enclose is solid.
BODY = 0.30


def cut_out(cell: np.ndarray, bg: np.ndarray) -> np.ndarray:
    """RGB float cell (H, W, 3) on background `bg` -> RGBA badge.

    The badge body (everything enclosed by its outline, found by flood-filling the background from
    the edges) is fully opaque, so dark parts of the art don't turn see-through. Outside the body,
    the glow fades out with "colour to alpha", and faint background texture is dropped.
    """
    # The background is near-black, so only brightness above it counts (slightly darker noise is
    # still background).
    diff = np.maximum(cell - bg, 0)
    dist = np.clip(np.max(diff / np.maximum(255.0 - bg, 1e-6), axis=2), 0, 1)

    near_bg = np.pad(np.where(dist < BODY, 255, 0).astype(np.uint8), 1, constant_values=255)
    mask = Image.fromarray(near_bg, "L").copy()  # fromarray can share read-only memory; fill a real copy
    ImageDraw.floodfill(mask, (0, 0), 128)
    outside = np.asarray(mask)[1:-1, 1:-1] == 128

    glow = np.clip((dist - NOISE_FLOOR) / (BODY - NOISE_FLOOR), 0, 1)
    alpha = np.where(outside, glow, 1.0)
    # Recover the glow's own colour (undo the blend with the dark background).
    recovered = np.clip(bg + diff / np.maximum(dist, 1e-6)[..., None], 0, 255)
    colour = np.where(outside[..., None], recovered, cell)
    return np.dstack([colour, alpha * 255]).astype(np.uint8)


def find_badges(img: np.ndarray, bg: np.ndarray, count: int) -> list[tuple[int, int, int, int]]:
    """Boxes (x0, y0, x1, y1) of the `count` largest badge shapes on the sheet.

    Works on a quarter-size "brighter than background" mask, grown a little so each badge's
    loose stars join its plate, then labels the connected shapes with flood fills.
    """
    dist = np.max(np.maximum(img - bg, 0) / np.maximum(255.0 - bg, 1e-6), axis=2)
    small = Image.fromarray(np.where(dist >= BODY, 255, 0).astype(np.uint8), "L")
    small = small.resize((small.width // 4, small.height // 4), Image.BOX).point(lambda v: 255 if v > 40 else 0)
    small = small.filter(ImageFilter.MaxFilter(5)).copy()
    boxes = []
    label = 1
    while True:
        arr = np.asarray(small)
        hits = np.argwhere(arr == 255)
        if len(hits) == 0 or label > 250:
            break
        y, x = hits[0]
        ImageDraw.floodfill(small, (int(x), int(y)), label)
        ys, xs = np.nonzero(np.asarray(small) == label)
        boxes.append((len(ys), xs.min() * 4, ys.min() * 4, (xs.max() + 1) * 4, (ys.max() + 1) * 4))
        label += 1
    biggest = sorted(boxes, reverse=True)[:count]
    return [b[1:] for b in biggest]


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    for sheet, (cols, rows, height, codes) in SHEETS.items():
        img = np.asarray(Image.open(SRC / sheet).convert("RGB")).astype(np.float32)
        h, w, _ = img.shape
        corners = np.concatenate([img[:20, :20].reshape(-1, 3), img[:20, -20:].reshape(-1, 3),
                                  img[-20:, :20].reshape(-1, 3), img[-20:, -20:].reshape(-1, 3)])
        bg = np.median(corners, axis=0)

        boxes = find_badges(img, bg, len(codes))
        if len(boxes) != len(codes):
            raise SystemExit(f"{sheet}: found {len(boxes)} badges, expected {len(codes)}")
        # Reading order: by row (rows are roughly h / rows apart), then left to right.
        boxes.sort(key=lambda b: (round(((b[1] + b[3]) / 2) / (h / rows) - 0.5), b[0]))

        for code, (x0, y0, x1, y1) in zip(codes, boxes):
            margin = 14  # room for the glow around the plate
            x0, y0 = max(x0 - margin, 0), max(y0 - margin, 0)
            x1, y1 = min(x1 + margin, w), min(y1 + margin, h)
            cell = cut_out(img[y0:y1, x0:x1], bg)
            ys, xs = np.nonzero(cell[..., 3] > 60)
            pad = 6
            top, bottom = max(ys.min() - pad, 0), min(ys.max() + pad, cell.shape[0])
            left, right = max(xs.min() - pad, 0), min(xs.max() + pad, cell.shape[1])
            badge = Image.fromarray(cell[top:bottom, left:right], "RGBA")
            scale = height / badge.height
            badge = badge.resize((round(badge.width * scale), height), Image.LANCZOS)
            badge.save(OUT / f"{code}.webp", "WEBP", quality=88, method=6)
        print(f"{sheet}: {len(codes)} badges")


if __name__ == "__main__":
    main()
