"""Slim the Natural Earth 1:50m countries GeoJSON the globe loads (public/data/ne_50m_admin_0_countries.json).

    python scripts/countries/slim-countries.py

Reads the untouched original from frontend-app/asset-library/data/ (git-ignored; copied there the first
time this runs) and writes public/data/ne_50m_admin_0_countries.json with:
- only the properties the app reads (ISO_A2 is the map's promoteId; ISO_A2_EH and NAME are read at
  runtime; CONTINENT is what passport/countryRegions.ts was built from), instead of 43 per country;
- borders simplified with Douglas-Peucker at ~1 km (0.01 degrees), invisible at globe zoom levels.
"""
import json
import math
import os
import shutil

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'frontend-app')
PUBLIC = os.path.join(ROOT, 'public', 'data', 'ne_50m_admin_0_countries.json')
ORIGINAL = os.path.join(ROOT, 'asset-library', 'data', 'ne_50m_admin_0_countries.json')

KEEP = ('ISO_A2', 'ISO_A2_EH', 'NAME', 'CONTINENT')
TOLERANCE = 0.01  # degrees (~1 km)


def simplify(points, tol):
    """Douglas-Peucker on a list of [lng, lat] (iterative, keeps both ends)."""
    if len(points) < 3:
        return points
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        first, last = stack.pop()
        ax, ay = points[first]
        bx, by = points[last]
        dx, dy = bx - ax, by - ay
        length = math.hypot(dx, dy)
        best, index = 0.0, -1
        for i in range(first + 1, last):
            px, py = points[i]
            d = abs(dy * px - dx * py + bx * ay - by * ax) / length if length else math.hypot(px - ax, py - ay)
            if d > best:
                best, index = d, i
        if best > tol and index > 0:
            keep[index] = True
            stack.append((first, index))
            stack.append((index, last))
    return [p for p, k in zip(points, keep) if k]


def ring(points):
    out = simplify(points, TOLERANCE)
    if len(out) < 4:  # a ring needs at least 4 positions; tiny islands keep their original shape
        out = points
    return [[round(x, 4), round(y, 4)] for x, y in out]


def main():
    if not os.path.exists(ORIGINAL):
        os.makedirs(os.path.dirname(ORIGINAL), exist_ok=True)
        shutil.copyfile(PUBLIC, ORIGINAL)
    src = json.load(open(ORIGINAL, encoding='utf-8'))
    features = []
    for f in src['features']:
        g = f['geometry']
        if g['type'] == 'Polygon':
            coords = [ring(r) for r in g['coordinates']]
        else:
            coords = [[ring(r) for r in poly] for poly in g['coordinates']]
        props = {k: f['properties'].get(k) for k in KEEP}
        features.append({'type': 'Feature', 'properties': props, 'geometry': {'type': g['type'], 'coordinates': coords}})
    out = {'type': 'FeatureCollection', 'features': features}
    with open(PUBLIC, 'w', encoding='utf-8') as fh:
        json.dump(out, fh, ensure_ascii=False, separators=(',', ':'))
    print(f"{len(features)} countries: {os.path.getsize(ORIGINAL) // 1024} KB -> {os.path.getsize(PUBLIC) // 1024} KB")


if __name__ == '__main__':
    main()
