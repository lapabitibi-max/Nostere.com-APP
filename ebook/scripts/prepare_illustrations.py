"""Prépare les illustrations générées pour la mise en page.

- Vignettes claires : le fond crème de l'image est ramené exactement à la couleur
  du papier (#FDF8F3) par une correction par canal, pour que l'illustration se
  fonde dans la page sans cadre visible.
- Illustrations « nuit » : conservées telles quelles.
- Sortie : JPEG qualité 90, pleine résolution, dans assets/illustrations/.

Usage : python3 -I scripts/prepare_illustrations.py
"""
import os
from statistics import median
from PIL import Image

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
RAW = os.path.join(ROOT, "assets", "illustrations", "raw")
OUT = os.path.join(ROOT, "assets", "illustrations")
PAPER = (253, 248, 243)

for name in sorted(os.listdir(RAW)):
    if not name.endswith(".png") or "REJETEE" in name:
        continue
    im = Image.open(os.path.join(RAW, name)).convert("RGB")
    w, h = im.size
    pts = [(x, y) for x in (8, w // 2, w - 9) for y in (8, h - 9)]
    samples = [im.getpixel(p) for p in pts]
    bg = tuple(median(s[c] for s in samples) for c in range(3))
    light = sum(bg) / 3 > 200
    if light:
        lut = []
        for c in range(3):
            f = PAPER[c] / bg[c]
            lut.extend(min(255, round(v * f)) for v in range(256))
        im = im.point(lut)
    dst = os.path.join(OUT, name.replace(".png", ".jpg"))
    im.save(dst, quality=90, optimize=True, progressive=True)
    print(f"{name:28s} fond={bg} {'→ papier' if light else '(nuit, inchangé)'}")
