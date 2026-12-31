#!/usr/bin/python3
"""Link previews (1200x630 JPEG) for the hand-written products (public/products.ts): the product's own flat/mock
photo scaled to full height, centred on its own background colour. Output names go in lib/share-meta.ts legacyShareImages."""
import os, sys
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
IMG = os.path.join(ROOT, "public", "images")
OUT = os.path.join(IMG, "share")
JOBS = {
    "supersize-alpaca-tee": "supersize-alpaca-tee/space-backdrop-front-2.webp",
    "curious-otter-allover-tee": "curious-otter-allover-tee/model-front-bright.webp",  # cropped below the face, see CROPS
    "classic-big-alpaca-tee": "classic-big-alpaca-tee/front.webp",
    "classic-ufo-desert-alpaca-tee": "classic-ufo-desert-alpaca-tee/light-blue-front.webp",
    "classic-ufo-floatie-alpaca-tee": "classic-ufo-floatie-alpaca-tee/light-pink-front.webp",
    "classic-star-tee": "classic-star-tee/natural-front-small.webp",
    "classic-bolt-tee": "classic-bolt-tee/white-front-small.webp",
    "classic-nolli-tee": "classic-nolli-tee/white-front.9404c9aa.webp",
    "classic-pelican-tee": "classic-pelican-tee/natural-front.webp",
    "classic-oceanside-pelican-tee": "classic-oceanside-pelican-tee/front.webp",
    "classic-rabbit-tee": "classic-rabbit-tee/sand-front.webp",
}
W, H = 1200, 630
# a model photo is cropped to a 1200x630-shaped band under the face: slug -> top of the band as a fraction of the height
CROPS = {"curious-otter-allover-tee": 0.2}
def build(slug, src, zoom=1.0):
    im = Image.open(os.path.join(IMG, src)).convert("RGB")
    if slug in CROPS:
        w, h = im.size
        top = int(h * CROPS[slug]); bh = int(w * H / W)
        im = im.crop((0, top, w, top + bh)); im = im.resize((W, H), Image.LANCZOS)
        im.save(os.path.join(OUT, f"{slug}-og.jpg"), "JPEG", quality=88, optimize=True, progressive=True)
        print(slug, "cropped"); return
    s = im.size[0]
    px = im.load()
    # background: median of the border pixels
    edge = [px[x, y] for x in (0, 3) for y in range(0, im.size[1], 8)] + [px[x, y] for y in (0, 3) for x in range(0, s, 8)]
    bg = tuple(sorted(c[i] for c in edge)[len(edge) // 2] for i in range(3))
    side = int(H * zoom)
    sq = im.resize((side, side), Image.LANCZOS)
    canvas = Image.new("RGB", (W, H), bg)
    canvas.paste(sq, ((W - side) // 2, (H - side) // 2))
    out = os.path.join(OUT, f"{slug}-og.jpg")
    q = 88
    while True:
        canvas.save(out, "JPEG", quality=q, optimize=True, progressive=True)
        if os.path.getsize(out) < 150_000 or q <= 60: break
        q -= 4
    print(slug, os.path.getsize(out), q)

def places_index():
    """/places: a 2x2 of four place previews (each tile is a 1200x630 preview at half size)."""
    names = ["oceanside-pelican-allover-tee-2", "classic-ufo-desert-alpaca-tee--palm-springs-2",
             "curious-otter-allover-tee--morro-bay-bright", "classic-naples-rabbit-tee-7"]
    c = Image.new("RGB", (W, H), "white")
    for i, n in enumerate(names):
        c.paste(Image.open(os.path.join(OUT, n + ".jpg")).convert("RGB").resize((W // 2 - 2, H // 2 - 2), Image.LANCZOS), ((i % 2) * (W // 2) + 1, (i // 2) * (H // 2) + 1))
    out = os.path.join(OUT, "places-index-og.jpg")
    c.save(out, "JPEG", quality=85, optimize=True, progressive=True)
    print("places-index", os.path.getsize(out))

if __name__ == "__main__":
    for slug, src in JOBS.items(): build(slug, src)
    places_index()
