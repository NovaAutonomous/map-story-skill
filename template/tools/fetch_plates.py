#!/usr/bin/env python3
"""map-kit: stitch Esri World Imagery tiles into satellite plates (Web Mercator) + meta json.
usage: python3 tools/fetch_plates.py            (writes assets/plates/<name>.jpg + plates.json; skips existing)"""
import json, math, os, sys, time, urllib.request
from concurrent.futures import ThreadPoolExecutor
from io import BytesIO
from PIL import Image

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(HERE, 'assets', 'plates'); os.makedirs(OUT, exist_ok=True)
URL = 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}'
UA = {'User-Agent': 'map-story-plates/1.0'}
# Imagery: Esri World Imagery. Credit 'Imagery: Esri, Maxar, Earthstar Geographics' in the post.
# plates come from story.json: name -> [lat_min, lat_max, lon_min, lon_max, zoom]. Keep each plate under ~150 tiles.
PLATES = json.load(open(os.path.join(HERE, 'story.json')))['plates']

def tile_xy(lon, lat, z):
    n = 2 ** z
    x = (lon + 180) / 360 * n
    y = (1 - math.asinh(math.tan(math.radians(lat))) / math.pi) / 2 * n
    return x, y

def get(z, x, y):
    for a in range(4):
        try:
            with urllib.request.urlopen(urllib.request.Request(URL.format(z=z, x=x, y=y), headers=UA), timeout=20) as r:
                return x, y, Image.open(BytesIO(r.read())).convert('RGB')
        except Exception as e:
            time.sleep(0.5 * 2 ** a)
    print('  missing tile', z, x, y); return x, y, None

meta = {}
mp = os.path.join(OUT, 'plates.json')
if os.path.exists(mp): meta = json.load(open(mp))
for name, (la0, la1, lo0, lo1, z) in PLATES.items():
    f = os.path.join(OUT, name + '.jpg')
    x0f, y0f = tile_xy(lo0, la1, z); x1f, y1f = tile_xy(lo1, la0, z)
    x0, y0, x1, y1 = int(x0f), int(y0f), int(x1f), int(y1f)
    if os.path.exists(f) and name in meta: print('skip', name); continue
    tiles = [(x, y) for x in range(x0, x1 + 1) for y in range(y0, y1 + 1)]
    print(name, 'z', z, len(tiles), 'tiles', flush=True)
    img = Image.new('RGB', ((x1 - x0 + 1) * 256, (y1 - y0 + 1) * 256), (12, 40, 60))
    with ThreadPoolExecutor(6) as ex:
        for x, y, t in ex.map(lambda p: get(z, *p), tiles):
            if t: img.paste(t, ((x - x0) * 256, (y - y0) * 256))
    # crop to the exact bbox
    cx0, cy0 = int((x0f - x0) * 256), int((y0f - y0) * 256)
    cx1, cy1 = int((x1f - x0) * 256), int((y1f - y0) * 256)
    img = img.crop((cx0, cy0, cx1, cy1))
    img.save(f, quality=92)
    meta[name] = {'lat': [la0, la1], 'lon': [lo0, lo1], 'z': z, 'w': img.width, 'h': img.height,
                  'tile_x0': x0f, 'tile_y0': y0f}
    json.dump(meta, open(mp, 'w'), indent=1)
    print('  ->', img.size, flush=True)
print('done')
