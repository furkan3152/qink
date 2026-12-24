"""Turns a bake into the small pictures the site loads: one per light, plus surface data.
Light is stored as sqrt(v / (1 + v)) so that dark corners keep their steps. Usage: pack.py bake/attic.npz ../site/public/rooms"""
import sys, os, json, numpy as np
from PIL import Image
from preview import outline
SCALE = {}
def save(a, path, **k): Image.fromarray((np.clip(a, 0, 1) * 255 + .5).astype(np.uint8)).save(path, 'WEBP', method=6, **k)
def pack(npz, out, only=None):
    d = np.load(npz); name = os.path.splitext(os.path.basename(npz))[0]; os.makedirs(out, exist_ok=True); groups = [k[2:] for k in d.files if k.startswith('L_')]; meta = {'lights': {}}
    for g in groups:
        if only and g not in only: continue
        v = np.maximum(np.nan_to_num(d['L_' + g]), 0); top = float(np.percentile(v, 99.5)); meta['lights'][g] = round(top, 4); save(np.sqrt(v / (1 + v)), f'{out}/{name}-{g}.webp', quality=94)
    if 'normal' in d and not only:
        z = np.minimum(d['depth'], 60.0); n = d['normal']; o = outline(np.ones((*z.shape, 3)), z, n)[..., 0]; ix = d['index']; code = np.where(ix >= 100, 128 + (ix - 100), ix)
        save(np.stack([o / 2, code / 255, np.clip(np.log2(np.maximum(z, .5)) / 6 + 1 / 6, 0, 1)], -1), f'{out}/{name}-data.webp', lossless=True)
        save(n * .5 + .5, f'{out}/{name}-normal.webp', quality=92); save(np.clip(d['albedo'], 0, 1) ** (1 / 2.2), f'{out}/{name}-albedo.webp', quality=90)
        if (ix >= 100).any(): m = (ix >= 100)[..., None]; save(np.concatenate([d['uv'] * m, np.zeros((*ix.shape, 1))], -1), f'{out}/{name}-uv.webp', lossless=True)
        c = d['cam']; meta['cam'] = [round(float(x), 5) for x in c[:3, :].flatten()]; meta['lens'] = round(float(c[4, 0] / c[4, 1]), 5); meta['slots'] = int((np.unique(ix) >= 100).sum())
        for k in d.files:
            if k.startswith('at_'): meta[k[3:]] = [round(float(x), 4) for x in d[k]]
    json.dump(meta, open(f'{out}/{name}.json', 'w')); return meta
if __name__ == '__main__': print(json.dumps(pack(sys.argv[1], sys.argv[2], sys.argv[3].split(',') if len(sys.argv) > 3 else None)))
