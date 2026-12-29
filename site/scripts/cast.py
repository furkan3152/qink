"""Cuts the poses drawn by cast.mjs down to the parts that change and lays them out on square sheets."""
import sys, os, json, glob, numpy as np
from PIL import Image
src, out = sys.argv[1], sys.argv[2]; info = json.load(open(src + 'info.json')); S = 1024
def load(n): return [np.fromfile(f'{src}{n}.{k}', np.uint8).reshape(300, 640, 4) for k in 'ab']
def count(k): return len(glob.glob(f'{src}{k}-*.a'))
def differs(x, y, by=3): return ((np.abs(x[0].astype(int) - y[0]) + np.abs(x[1].astype(int) - y[1])).max(-1) > by)
def box(m): ys, xs = np.where(m); return [int(xs.min()), int(ys.min()), int(xs.max() - xs.min() + 1), int(ys.max() - ys.min() + 1)]
Y = len(info['yaws']); heads = [load(f'head-{i}') for i in range(Y)]; mid = heads[Y // 2]; items = []
moves = np.zeros((300, 640), bool)
for h in heads: moves |= differs(h, mid, 40) # a passing shadow does not count
tails = [load(f'tail-{i}') for i in range(count('tail'))]; sways = np.zeros((300, 640), bool)
for t in tails: sways |= differs(t, tails[4])
both = sways & moves; sways &= ~moves; note = f'tail {int(sways.sum())} px, shared with the head {int(both.sum())}'
def put(kind, key, im, bx, mine=None):
    """Alpha says whose the pixel is: 0 somebody else's, 80 empty, 175 a whisker, 250 the cat."""
    x, y, w, h = bx; a, b = (k[y:y + h, x:x + w].copy() for k in im); al = np.where(a[..., 3] == 0, 80, a[..., 3])
    if mine is not None: al = np.where(mine[y:y + h, x:x + w], al, 0)
    for k in (a, b): # colours run on past the edge, so that the edge stays clean when the picture is packed
        full = k[..., 3] > 0; c = k[..., :3].astype(float) * full[..., None]; n = full.astype(float)
        for _ in range(10):
            p, q = np.pad(c, ((1, 1), (1, 1), (0, 0))), np.pad(n, 1); s = sum(p[1 + i:p.shape[0] - 1 + i, 1 + j:p.shape[1] - 1 + j] for i, j in ((0, 1), (0, -1), (1, 0), (-1, 0))); m = sum(q[1 + i:q.shape[0] - 1 + i, 1 + j:q.shape[1] - 1 + j] for i, j in ((0, 1), (0, -1), (1, 0), (-1, 0))); new = (n == 0) & (m > 0)
            c[new] = s[new] / m[new][:, None]; n[new] = 1
        k[..., :3] = np.clip(c + .5, 0, 255)
    items.append(dict(kind=kind, key=key, box=bx, a=a[..., :3], b=b[..., :3], al=al.astype(np.uint8)))
seen = lambda l: box(np.any([(i[0][..., 3] > 0) for i in l], 0)); hb = seen([[h[0][:, :info['split']]] for h in heads])
for i, h in enumerate(heads):
    put('head', i, h, hb); eyes = [load(f'eye-{i}-{k}') for k in range(4)]; m = np.any([differs(e, h) for e in eyes], 0)
    if m.any(): [put('eye', i * 4 + k, e, box(m)) for k, e in enumerate(eyes)]
tb = box(sways)
for i, t in enumerate(tails): put('tail', i, t, tb, sways)
if count('blow'):
    l = [load(f'blow-{i}') for i in range(count('blow'))]; bb = seen(l); [put('blow', i, k, bb) for i, k in enumerate(l)]
if count('bird'):
    l = [load(f'bird-{i}') for i in range(count('bird'))]; m = np.any([k[0][..., 3] > 0 for k in l], 0) & (np.indices((300, 640))[1] >= info['split']); [put('bird', i, k, box(m), m) for i, k in enumerate(l)]
sheets, x, y, row, page = [], 0, 0, 0, 0; order = sorted(items, key=lambda i: (i['kind'] == 'blow', -i['box'][3])) # what she needs first comes first
for i in order:
    w, h = i['box'][2:]
    if x + w > S: x, y, row = 0, y + row, 0
    if y + h > S: x, y, row, page = 0, 0, 0, page + 1
    while len(sheets) <= page: sheets.append([np.zeros((S, S, 3), np.uint8), np.zeros((S, S, 3), np.uint8), np.zeros((S, S), np.uint8)])
    s = sheets[page]; s[0][y:y + h, x:x + w] = i['a']; s[1][y:y + h, x:x + w] = i['b']; s[2][y:y + h, x:x + w] = i['al']; i['src'] = [x, y, page]; x += w; row = max(row, h)
last = y + row; size = 0
for f in glob.glob(out + '*'): os.remove(f)
for n, s in enumerate(sheets):
    H = last if n == len(sheets) - 1 else S
    for k, im in (('a', np.dstack([s[0], s[2]])[:H]), ('b', s[1][:H])): f = f'{out}-{n}{k}.webp'; Image.fromarray(im).save(f, 'WEBP', quality=90, method=6, exact=True, use_sharp_yuv=True); size += os.path.getsize(f)
data = {'yaws': info['yaws'], 'light': info['light'], 'pages': len(sheets)}
for i in items: data.setdefault(i['kind'], []).append(i['box'] + i['src'])
json.dump(data, open(out + '.json', 'w'), separators=(',', ':')); print(note, '|', len(items), 'poses', len(sheets), 'sheets', size // 1024, 'KB')
