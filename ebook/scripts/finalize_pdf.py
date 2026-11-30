"""Finalise un PDF produit par Chromium : métadonnées, langue, ouverture avec signets."""
import sys, json
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NameObject, TextStringObject

path, title, author, subject = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
outline_path = sys.argv[5] if len(sys.argv) > 5 else None
reader = PdfReader(path)
writer = PdfWriter(clone_from=reader)
writer.add_metadata({
    "/Title": title,
    "/Author": author,
    "/Subject": subject,
    "/Creator": "INTERNET MONEY — chaîne de production HTML/CSS + Paged.js",
    "/Keywords": "argent en ligne, entrepreneuriat numérique, guide 2027",
})
root = writer._root_object
if outline_path:
    if "/Outlines" in root:
        del root["/Outlines"]
    parents = {}
    for item in json.load(open(outline_path, encoding="utf-8")):
        lvl = item["level"]
        parent = parents.get(lvl - 1) if lvl > 0 else None
        parents[lvl] = writer.add_outline_item(item["title"], item["page"] - 1, parent=parent)
        for deeper in [k for k in parents if k > lvl]:
            del parents[deeper]
root[NameObject("/Lang")] = TextStringObject("fr")
if "/Outlines" in root:
    root[NameObject("/PageMode")] = NameObject("/UseOutlines")
with open(path, "wb") as fh:
    writer.write(fh)
