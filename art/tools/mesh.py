"""Distance grid -> mesh (npz with verts/faces, z up, feet at 0). usage: mesh.py in.f32 N out.npz"""
import sys, numpy as np
from skimage.measure import marching_cubes
N = int(sys.argv[2]); v = np.fromfile(sys.argv[1], dtype=np.float32).reshape(N, N, N); lo, hi = np.array([-1.9, -3.1, -2.1]), np.array([1.9, 1.9, 1.5])
p, f, _, _ = marching_cubes(v, 0); p = p[:, ::-1]; p = lo + (p + .5) / N * (hi - lo)
q = np.stack([p[:, 0], -p[:, 2], p[:, 1] + 2.95], 1); np.savez_compressed(sys.argv[3], v=q.astype(np.float32), f=f[:, ::-1].astype(np.int32)); print(len(q), len(f), q.min(0), q.max(0))
