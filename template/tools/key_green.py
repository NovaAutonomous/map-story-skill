#!/usr/bin/env python3
"""Cut a prop/icon generated on a flat green (#00FF00) background into a transparent PNG, trimmed to its edges.
Make the image in Google Flow (Nano Banana 2.1, 1:1, free) ending the prompt with:
  "Plain flat pure green #00FF00 background, no shadow, no text, no ground, no frame."
usage: python3 tools/key_green.py <in.webp|png|jpg> <out.png>      (e.g. assets/props/raw/x.webp assets/props/ic-x.png)"""
import subprocess, sys, os
import numpy as np
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
im = np.asarray(Image.open(src).convert('RGB')).astype(float)
r, g, b = im[..., 0], im[..., 1], im[..., 2]
d = g - np.maximum(r, b)                                   # how green a pixel is
a = np.clip(1 - (d - 40) / 60, 0, 1)                       # >100 fully cut, <40 fully kept
g2 = np.where(d > 0, np.maximum(r, b) + np.clip(d, 0, None) * 0.15 * a, g)   # despill green fringe
tmp = dst + '.tmp.png'
Image.fromarray(np.dstack([r, g2, b, a * 255]).clip(0, 255).astype(np.uint8), 'RGBA').save(tmp)
subprocess.run(['bash', os.path.join(os.path.dirname(os.path.abspath(__file__)), 'cut.sh'), tmp, dst], check=True)
os.remove(tmp); print(dst, Image.open(dst).size)
