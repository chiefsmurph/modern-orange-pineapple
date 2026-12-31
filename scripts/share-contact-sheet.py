#!/usr/bin/python3
import os, sys
from PIL import Image, ImageDraw
files = sys.argv[2:]; out = sys.argv[1]
tw, th, cols = 600, 315, 3
rows = (len(files) + cols - 1) // cols
sheet = Image.new("RGB", (cols * tw, rows * (th + 24)), "white")
d = ImageDraw.Draw(sheet)
for i, f in enumerate(files):
    x, y = (i % cols) * tw, (i // cols) * (th + 24)
    sheet.paste(Image.open(f).convert("RGB").resize((tw - 4, th - 2)), (x + 2, y + 24))
    d.text((x + 6, y + 6), os.path.basename(f), fill="black")
sheet.save(out, "JPEG", quality=85)
