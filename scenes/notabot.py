"""The film for the post about the checker: a tin bot in disguise sits for its portrait and is found out, then a cat does and is not.
notabot.py bake <folder>, notabot.py film <folder> <logo.png> <out.mp4>, notabot.py card <logo.png> <wall.webp> <out.png>"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); CATS = HERE + '/../site/public/cats/'; FPS = 24; LAST = 8.4; X0, Y0 = 30, 46

def sitter():
    """A tin head with ears cut from sheet, a hat, a moustache and a tie. It is sure that nobody will notice."""
    import math, kit; from kit import Mat, box, cyl, lathe, torus, tube, ball, plane, metal, emit, glow, area, point, camera, cloth
    PI = math.pi; tin = metal('8a93b4', '5a2a1c', 'f0f4ff', .34, .6, .42); dark = Mat('slot').color('07060d').set(rough=.8).m; brass = metal('c98f16', '4f3205', 'ffe56b', .3, .7, .2); felt = cloth('5a3320', '2c170d'); hair = Mat('hair'); v = hair.mapping((9, 9, 60)); hair.color(hair.ramp(hair.noise(v, 3, 4, .7), [(.3, '120a08'), (.7, '5a3016')])).set(rough=.6); red = cloth('b3202c', '5a0c16')
    w = Mat('wall'); n = w.noise(w.mapping((1, 1, 1)), 1.6, 7, .65); w.color(w.ramp(n, [(.3, '10323a'), (.55, '1f5c5e'), (.75, '2f7f78')])).set(rough=.9); plane(9, 9, (0, 2.2, 0), mat=w.m)
    box((1.5, 1.1, 1.18), (0, 0, .1), (0, 0, .06), tin, .10); box((1.7, 1.0, 1.3), (0, .1, -1.32), mat=tin, bevel=.12); cyl(.28, .3, (0, .05, -.6), mat=dark)
    for s in (-1, 1):
        lathe([(.30, 0), (.02, .66)], (s * .62, -.1, .64), (0, s * .30, 0), tin, 4, smooth=False); cyl(.255, .08, (s * .36, -.56, .22), (PI / 2, 0, 0), brass, 32, .02); cyl(.21, .06, (s * .36, -.60, .22), (PI / 2, 0, 0), dark, 32, .01); glow(ball(.15, (s * .36 + .03, -.62, .22), (1, .5, 1), mat=emit('ff2a1c', 7, 'eye')), 'eyes'); point('eyes', 'ff2a1c', 5, (s * .36, -.95, .22), .1)
        for k in (-1, 0, 1): tube([(s * .30, -.60, -.10 + k * .05), (s * .75, -.72, -.08 + k * .11), (s * 1.08, -.66, -.10 + k * .2)], .012, brass)
        tube([(0, -.66, -.10), (s * .18, -.72, -.17), (s * .36, -.70, -.16), (s * .52, -.66, -.03)], .075, hair.m); ball(.11, (s * .15, -.68, -.145), (1.5, .8, 1), hair.m)
        [ball(.035, (s * .66, -.56, z), mat=brass, seg=10) for z in (-.38, .58)]
        lathe([(.20, 0), (.05, .30)], (s * .20, -.66, -1.0), (0, s * PI / 2 * -1, 0), red, 4, smooth=False)
    ball(.07, (0, -.64, .0), mat=Mat('nose').color('e06a80').set(rough=.3, coat=.8).m); box((.56, .03, .07), (0, -.56, -.34), mat=dark, bevel=0); [box((.02, .04, .07), (x, -.57, -.34), mat=tin, bevel=0) for x in (-.18, -.06, .06, .18)]; ball(.08, (0, -.70, -1.0), mat=red)
    lathe([(.74, 0), (.76, .03), (.44, .06), (.41, .34), (.34, .40), (0, .35)], (.0, -.12, .72), (-.06, .13, 0), felt, 64); lathe([(.445, .07), (.43, .17)], (.0, -.12, .72), (-.06, .13, 0), red, 64)
    for s in (-1, 1): torus(.16, .045, (1.02, .25, .1 + s * .17), (0, PI / 2, 0), brass); 
    cyl(.05, .4, (.85, .25, .1), (0, PI / 2, 0), brass)
    area('key', 'ffd9a0', 260, (-3, -5, 4.5), (0, 0, 0), 1.2, 1.2); area('key', '5ce0ff', 160, (4, -1, 2.5), (0, 0, .2), .8, 2); area('fill', '8a7aff', 60, (0, -6, -2), (0, 0, 0), 4, 4); camera((0, -7.2, .1), (.03, 0, .0), 84)

def bake(out):
    import kit, cards
    kit.W, kit.H = 160, 160; kit.reset(200); sitter(); kit.bake('sitter', out)
    kit.W, kit.H = cards.SIZE; kit._cache.clear(); kit.reset(160); cards.build('frame', 'NOT A BOT'); kit.bake('wall-not', out)

un = lambda c: np.asarray(c, float) / 255
def lit(path): v = un(path) ** 2.2; return v
def words(im, lines):
    """Words on the plates, set small and enlarged, so that they have the grain of the wall."""
    from PIL import Image, ImageDraw; import paint; t = Image.new('RGBA', (800, 450)); d = ImageDraw.Draw(t)
    for s, cx, cy, w, size, col, hi in lines:
        while True:
            f = paint.F('sofia-sans-condensed-latin-900-normal', size); L = d.textlength(s, font=f)
            if L <= w or size < 12: break
            size -= 1
        if hi: d.text((cx, cy + 2), s, font=f, fill=hi, anchor='mm')
        d.text((cx, cy), s, font=f, fill=col, anchor='mm')
    a = np.array(t); a[..., 3] = np.where(a[..., 3] > 200, 255, np.where(a[..., 3] > 105, 150, 0)); t = Image.fromarray(a).resize((1600, 900), 0); im.paste(t, (0, 0), t)
def plates(im, name, line, logo, level=1.0):
    from PIL import Image; INK = (18, 13, 28, 255)
    words(im, [(name, 610, 210, 292, 60, INK, (255, 246, 200, 190)), (line, 610, 268, 280, 30, (90, 42, 8, 255), None), ('qinks.app', 522, 392, 120, 17, (174, 188, 255, 255), None)])
    g = logo.resize((240, 93), Image.LANCZOS); a = np.array(g).astype(float); a[..., :3] *= level; g = Image.fromarray(a.astype(np.uint8)); im.paste(g, (261 * 4 - 120, 178 * 4 - 46), g)

def film(d, logo, out):
    import subprocess; from PIL import Image; from preview import outline, tone, quant; logo = Image.open(logo).convert('RGBA')
    W = {k: np.load(f'{d}/wall-{k}.npz') for k in ('not',)}; L = {k: {q[2:]: np.clip(v[q], 0, 40) for q in v.files if q.startswith('L_')} for k, v in W.items()}; s = np.load(d + '/sitter.npz'); bot = {q[2:]: np.clip(s[q], 0, 40) for q in s.files if q.startswith('L_')}
    line = {k: outline(np.ones(v['depth'].shape + (3,)), np.minimum(v['depth'], 1e4), v['normal']) for k, v in W.items()}; bl = outline(np.ones((160, 160, 3)), np.minimum(s['depth'], 1e4), s['normal'])
    cat = {k: lit(Image.open(f'{CATS}{k}/3333.png').convert('RGB')) for k in ('asleep', 'awake')}; rng = np.random.default_rng(4)
    gx = np.arange(400)[None, :, None]; lum = (L['not']['neon'] @ np.array([.35, .5, .15]))[..., None]; tube = lum > 1.2; half = np.where(tube, gx > 327, 1 / (1 + np.exp(-(gx - 318) / 9))); off = np.where(tube, .45, 1)   # only the last word can burn alone
    yy, xx = np.mgrid[0:160, 0:160]; shade = np.clip(np.minimum.reduce([xx, yy, 159 - xx, 159 - yy]) / 9, .45, 1)[..., None]; RED = np.array([1.0, .16, .10]); MINT = np.array([.25, 1.0, .85])
    pop = lambda t, a: 0 if t < a else (1, .1, .9, .2, 1)[min(4, int((t - a) * 12))]   # a tube catching on
    p = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', '1600x900', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-crf', '15', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out], stdin=subprocess.PIPE)
    for i in range(int(LAST * FPS)):
        t = (i // 2) * 2 / FPS; first = t < 3.55; k = 'not'; lamp = pop(t, .35); alarm = 2.25 <= t < 3.55; neon = pop(t, 2.25) * (1 if t < 3.35 else 0) if first else pop(t, 5.35); neon *= .93 + .07 * (int(t * 12) % 5 > 0)
        beat = (.5 + .5 * np.cos((t - 2.25) * 2 * np.pi * 2.5)) if alarm else 0; l = L[k]; c = l['lamp'] * lamp * (1 - .55 * alarm) + l['key'] * (.18 + .82 * lamp) * (1 - .7 * alarm) + l['fill'] * (.8 + .2 * lamp)
        tint = (RED if first else MINT); c = c * off + lum * (half if first else 1) * tint / (tint @ np.array([.35, .5, .15])) * neon * (1.25 if first else 1.1) + (l['key'] + l['fill']) * RED * beat * .9
        # who is in the frame
        level = .16 + .84 * lamp; pic = np.zeros((160, 160, 3)) + .004
        def hang(v, dy):
            dy = int(round(dy)); a, b = max(0, dy), min(160, 160 + dy)
            if b > a: pic[a:b] = v[a - dy:b - dy]
        if t < 3.3:
            e = 1 + .5 * np.sin(t * 9) + 2.2 * alarm; v = (bot['key'] * 1.0 + bot['fill']) * (1 - .35 * alarm) + bot['eyes'] * e; v = np.clip(v * 1.5, 0, 9); v = v / (1 + v * .45) * bl; fall = max(0, t - 2.95); hang(v, 0 if not fall else 560 * fall ** 2)
        elif t > 3.85: u = min(1, (t - 3.85) / .45); hang(cat['awake' if t >= 5.5 else 'asleep'], -165 * (1 - u) ** 2 if u < 1 else 0)
        pic = pic * (level * (1 - .0 * alarm)) * (1 if not alarm else np.array([1, .75, .75]) * (.8 + .3 * beat))
        for a, col in ((1.35, np.array([.2, 1.2, 1.5])), (4.5, np.array([.2, 1.2, 1.5]))):   # the lamp that looks closely
            if a <= t < a + .75: q = 160 * (t - a) / .75; g = np.exp(-((yy - q) / 3.0) ** 2) + .28 * np.exp(-np.clip(q - yy, 0, None) / 16) * (yy < q); pic = pic + g[..., None] * col * .55
        c = np.clip(c, 0, 40) * line[k]; c = tone(c, 1.5); c[Y0:Y0 + 160, X0:X0 + 160] = np.clip(pic * shade, 0, 1) ** (1 / 2.2)
        if 2.25 <= t < 2.55 or 2.95 <= t < 3.15 or (4.3 <= t < 4.4): c = np.roll(c, int(rng.integers(-2, 3)) or 1, 1)
        im = Image.fromarray((quant(np.clip(c, 0, 1)) * 255 + .5).astype(np.uint8)).resize((1600, 900), 0)
        if t < 3.3: n = ('@totally_human', 'Beep. I mean, meow.')
        elif t < 3.95: r = '@' + ''.join(rng.choice(list('ABCDEFHKLMNOPQRSTUVXYZ0123456789'), 7)); n = (r, 'With cat #%04d' % rng.integers(1, 3333))
        else: n = ('@xhandle', 'With cat #3333')
        plates(im, *n, logo, .30 + .70 * lamp); p.stdin.write(im.tobytes())
        if f'{i / FPS:.3f}' in sys.argv[5:]: im.save(f'{d}/f{i:03d}.png')
    p.stdin.close(); p.wait()

def card(logo, wall, out):
    from PIL import Image; im = Image.open(wall).convert('RGB'); a = np.array(im); yy, xx = np.mgrid[0:160, 0:160]; sh = np.clip(np.minimum.reduce([xx, yy, 159 - xx, 159 - yy]) / 9, .5, 1)[..., None]; a[Y0:Y0 + 160, X0:X0 + 160] = np.array(Image.open(CATS + 'awake/3333.png').convert('RGB')) * sh; im = Image.fromarray(a).resize((1600, 900), 0); plates(im, '@xhandle', 'With cat #3333', Image.open(logo).convert('RGBA')); im.save(out, optimize=True)

if __name__ == '__main__': {'bake': bake, 'film': lambda *a: film(*a[:3]), 'card': card}[sys.argv[1]](*sys.argv[2:])
