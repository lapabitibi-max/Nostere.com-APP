"""Efface un petit logo clair sur une surface unie (capot d'ordinateur) :
python3 -I scripts/retouche_logo.py <image.png> <x> <y> <rayon>
Les pixels nettement plus clairs que la surface autour du point (x, y) sont remplacés
par la couleur de la surface, interpolée ligne par ligne depuis les bords du masque."""
import sys
import numpy as np
from PIL import Image, ImageFilter
path, x, y, r = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
seuil = float(sys.argv[5]) if len(sys.argv) > 5 else 25
im = Image.open(path).convert('RGB')
a = np.asarray(im).astype(float)
x0, y0, x1, y1 = x - r, y - r, x + r, y + r
zone = a[y0:y1, x0:x1]
lum = zone.mean(axis=2)
ring = np.concatenate([lum[:4].ravel(), lum[-4:].ravel(), lum[:, :4].ravel(), lum[:, -4:].ravel()])
base = np.median(ring)
mask = lum > base + seuil
m = Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(7))
mask = np.asarray(m) > 0
out = zone.copy()
for i in range(zone.shape[0]):
    row = mask[i]
    if not row.any():
        continue
    idx = np.where(~row)[0]
    for c in range(3):
        out[i, row, c] = np.interp(np.where(row)[0], idx, zone[i, idx, c])
# léger lissage vertical pour fondre les lignes
sm = out.copy()
for i in range(1, out.shape[0] - 1):
    sm[i, mask[i]] = (out[i - 1, mask[i]] + out[i, mask[i]] + out[i + 1, mask[i]]) / 3
a[y0:y1, x0:x1] = sm
Image.fromarray(a.clip(0, 255).astype(np.uint8)).save(path)
print(f'{path} : {int(mask.sum())} pixels retouchés (surface {base:.0f})')
