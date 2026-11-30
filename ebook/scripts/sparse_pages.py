"""Repère les pages presque vides (contrôle visuel) : python3 -I scripts/sparse_pages.py <dossier d'aperçus> [seuil]
Mesure la hauteur occupée par le contenu dans la zone de texte (hors pied de page)."""
import sys, os
from PIL import Image
d = sys.argv[1]
seuil = float(sys.argv[2]) if len(sys.argv) > 2 else 0.35
files = sorted(f for f in os.listdir(d) if f.endswith('.png'))
for i, f in enumerate(files, 1):
    im = Image.open(os.path.join(d, f)).convert('L')
    w, h = im.size
    top, bot = int(h * 0.06), int(h * 0.90)
    px = im.load()
    last = top
    for y in range(top, bot):
        if any(px[x, y] < 200 for x in range(int(w * .08), int(w * .92), 2)):
            last = y
    fill = (last - top) / (bot - top)
    if fill < seuil:
        print(f"p.{i}\tremplissage {fill:.0%}")
