# SAMPLE ONLY: builds the stand-in photos for scripts/sample/in-stock-SAMPLE-after-2026-12-28.json
# from John's mocks in ~/Documents/MOP/designs, into public/images/_sample/ (delete it after previewing).
# Usage: python3 scripts/sample/make-sample-images.py
import os
from PIL import Image
D = os.path.expanduser("~/Documents/MOP/designs/")
O = os.path.join(os.path.dirname(__file__), "../../public/images/_sample/")
os.makedirs(O, exist_ok=True)
P = lambda f: Image.open(D + f).convert("RGB")
def save(im, n, s=900):
    im = im.convert("RGB"); im.thumbnail((s, s)); im.save(O + n + ".jpg", quality=88)
plain = dict(music="placement-2026-12-25/mock-music-heals-black.jpg", desert="placement-2026-12-25/mock-desert-visitors-palm-springs.jpg",
  smoking="placement-2026-12-25/mock-smoking-alpaca-natural.jpg", pelnat="placement-2026-12-25/mock-pelican-natural.jpg",
  pelmg="placement-2026-12-25/mock-pelican-military-green.jpg", beanie="placement-2026-12-25/mock-beanie-pelican.jpg",
  rabbit="placement-2026-12-25/mock-rabbit-sand.jpg", pineapple="placement-2026-12-25/mock-pineapple-b.jpg",
  pool="placement-2026-12-25/mock-palm-springs-pool-sunset.jpg", lajolla="la-jolla-sea-lion-2026-12-25/print/mock-from-print-file.jpg",
  la="los-angeles-2026-12-27/la-star-smalltext-mock.jpg", jt="los-angeles-2026-12-27/jt-star-smalltext-mock.jpg",
  oceanside="oceanside-own-photos-2026-12-27/yoycol-mock-v5/model-front-v5C-QKRU1.png")
for n, f in plain.items(): save(P(f), n)
# navy rising star: front shirt only (the back shirt overlaps its right side in the source)
save(P("order-previews-2026-12-28/shooting-star-rising-navy-QKW76-front.jpg").crop((30, 140, 580, 690)), "rising")
# crops that leave out Yoycol's arrows and the mouse cursor
save(P("yoycol-previews-2026-12-26/Q57FF-alpaca-light-gold-model-1122.png").crop((140, 105, 425, 390)), "lightgold")
save(P("order-previews-2026-12-28/bolt-classic-navy-QKTNY-mockup.png").crop((122, 60, 392, 330)), "bolt")
for n, f in dict(heavyalpaca="heavy-alpaca-black-Q57TJ", heavystar="heavy-shooting-star-black-QKWDQ",
                 heavypelican="heavy-pelican-navy-QKW7D", heavyrabbit="heavy-rabbit-tan-QKW7C").items():
    save(P("order-previews-2026-12-28/heavy/" + f + "-model-front.jpg").crop((270, 290, 970, 990)), n)
