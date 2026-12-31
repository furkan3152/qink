"""The three pictures of the collab sheet. collab.py <folder>"""
import sys
from PIL import Image, ImageDraw, ImageFont
ROOT = __file__.rsplit('/art/', 1)[0]; OUT = sys.argv[1]; INK, YEL, TEAL, RED = (13, 11, 24), (255, 210, 31), (98, 212, 196), (201, 50, 42)
F = lambda n: ImageFont.truetype(ROOT + '/scenes/fonts/sofia-sans-condensed-latin-900-normal.ttf', n)
def cat(n, s): return Image.open(f'{ROOT}/site/public/cats/awake/{n}.png').convert('RGB').resize((s, s), 0)
def word(t, h, col): # letters with hard pixels, like everything else here
    f = F(h); b = f.getbbox(t); m = Image.new('L', (b[2] - b[0] + 2, b[3] - b[1] + 2)); ImageDraw.Draw(m).text((1 - b[0], 1 - b[1]), t, font=f, fill=255); m = m.point(lambda v: 255 * (v > 110)).resize((m.width * 4, m.height * 4), 0); i = Image.new('RGBA', m.size, col + (0,)); i.putalpha(m); return i
def small(i): return i.convert('P', palette=Image.ADAPTIVE, colors=256)
def crowd():
    w = [1003, 1008, 1012, 100, 1011, 1019, 1016, 102, 1020, 1030, 1000, 1031, 1022, 1018, 1027, 10, 1005, 1025, 1029, 1023, 1002, 1032, 1013, 1026, 1006, 1007, 101, 1015, 1028, 1010, 1014, 1004, 1009, 1001, 1021, 1024]
    i = Image.new('RGB', (1920, 640), INK); spots = [(x, y) for y in range(4) for x in range(12) if not (3 <= x < 9 and 1 <= y < 3)]
    for n, (x, y) in zip(w, spots): i.paste(cat(n, 160), (x * 160, y * 160))
    d = ImageDraw.Draw(i); d.rectangle([480, 160, 1439, 479], fill=INK, outline=YEL, width=8); l = Image.open(ROOT + '/brand/name.png').convert('RGBA'); l.thumbnail((640, 250)); i.paste(l, (960 - l.width // 2, 320 - l.height // 2), l); return i
def share():
    s, g = 304, 16; w = 1920; i = Image.new('RGB', (w, 150 + 2 * s + 3 * g), YEL); d = ImageDraw.Draw(i); a = 4 * s + 5 * g; x1 = w - s - 2 * g
    for x, ww, col, t in ((0, a, INK, '8 for your people'), (x1, s + 2 * g, TEAL, '2 for you')):
        d.rectangle([x, 134, x + ww - 1, i.height - 1], fill=col); k = word(t, 26, INK); i.paste(k, (min(x, w - k.width), 112 - k.height), k)
    for n, c in enumerate([1008, 1012, 1003, 1019, 1016, 1030, 102, 1020]): i.paste(cat(c, s), (g + n % 4 * (s + g), 134 + g + n // 4 * (s + g)))
    for n, c in enumerate([1031, 1028]): i.paste(cat(c, s), (x1 + g, 134 + g + n * (s + g)))
    m = (a + x1) // 2; d.rectangle([m - 4, 180, m + 3, i.height - 46], fill=INK); return i
def twin():
    i = Image.open(ROOT + '/brand/x/day-04-kings.png').convert('RGB').crop((0, 0, 1920, 700)); r = i.crop((960, 0, 1920, 700)).convert('L').point(lambda v: int(v * .62)); i.paste(Image.merge('RGB', (r, r, r.point(lambda v: min(255, int(v * 1.12))))), (960, 0))
    ImageDraw.Draw(i).rectangle([952, 0, 967, 699], fill=INK); k = word('OUT', 62, RED); p = Image.new('RGBA', (k.width + 96, k.height + 88)); ImageDraw.Draw(p).rectangle([0, 0, p.width - 1, p.height - 1], fill=YEL + (255,), outline=RED + (255,), width=20); p.paste(k, (48, 44), k); p = p.rotate(9, 0, True); i.paste(p, (1440 - p.width // 2, 470 - p.height // 2), p); return i
for n, f in (('crowd', crowd), ('share', share), ('twin', twin)): small(f()).save(f'{OUT}/{n}.png', optimize=True)
