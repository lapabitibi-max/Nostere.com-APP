"""Planche contact des aperçus PNG pour le contrôle visuel : python3 -I scripts/contact_sheet.py <dossier> <sortie.jpg> [colonnes] [première] [dernière]"""
import sys, os
from PIL import Image, ImageDraw
d, out = sys.argv[1], sys.argv[2]
cols = int(sys.argv[3]) if len(sys.argv) > 3 else 4
files = sorted(f for f in os.listdir(d) if f.endswith('.png'))
a = int(sys.argv[4]) - 1 if len(sys.argv) > 4 else 0
b = int(sys.argv[5]) if len(sys.argv) > 5 else len(files)
files = files[a:b]
ims = [Image.open(os.path.join(d, f)).convert('RGB') for f in files]
w, h = ims[0].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * (w + 12) + 12, rows * (h + 30) + 12), (120, 120, 120))
dr = ImageDraw.Draw(sheet)
for i, im in enumerate(ims):
    x, y = 12 + (i % cols) * (w + 12), 12 + (i // cols) * (h + 30)
    sheet.paste(im, (x, y))
    dr.text((x, y + h + 4), f"p.{a + i + 1}", fill=(255, 255, 255))
sheet.save(out, quality=88)
print(out, sheet.size)
