// The one palette every Q!NK picture is reduced to: portraits, rooms, logo and interface.
export const PALETTE = `
06050c 0d0b18 161228 211a3c 2f2554 42326f 5a4590 7c63b4 a48cd6 cfc0f0
2a1a04 4f3205 7d5207 b27d0a e0ab14 ffd21f ffe56b fff6c2
1d0509 3c0a12 66101b 971b22 c9352c ee6141 ff9a63
170b08 2c150d 472314 6a381d 925530 bb7d4d deae7d f6dcb4
061417 0b2528 12403f 1b6460 2f918a 62c2b4 aee8d6
080d1e 0f1a38 183059 264f86 3f7bb3 76aed6 b8dcee
15151b 26262f 3d3c49 5b5967 7f7c8a a9a6b0 d5d3d8 f4f3f0
2c0a26 5a1345 961f66 d53d86 ff7ab0 ffc0d4
0e1c0c 1d3a16 3a6424 6b9a3a a9cf5c
`.trim().split(/\s+/)

const lin = v => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
export function lab(r, g, b) {
  r = lin(r); g = lin(g); b = lin(b)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.45 * (1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s),
    1.45 * (0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s),
  ]
}
export const rgb = h => [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16) / 255)

/** 32^3 table: for every colour, which two inks to mix and how much of the second one.
 *  Far apart inks are penalised, so flat areas never turn into dirty noise. */
export function buildLut(n = 32) {
  const P = PALETTE.map(h => lab(...rgb(h)))
  const out = new Uint8Array(n * n * n * 4)
  const d2 = (a, b) => (a[0] - b[0]) ** 2 + (a[1] - b[1]) ** 2 + (a[2] - b[2]) ** 2
  for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) {
    const c = lab(r / (n - 1), g / (n - 1), b / (n - 1))
    const near = P.map((p, i) => [d2(p, c), i]).sort((x, y) => x[0] - y[0]).slice(0, 9)
    let best = [near[0][0], near[0][1], near[0][1], 0]
    for (const [, i] of near) for (const [, j] of near) {
      if (i === j) continue
      const A = P[i], B = P[j], L = d2(A, B)
      const t = ((c[0] - A[0]) * (B[0] - A[0]) + (c[1] - A[1]) * (B[1] - A[1]) + (c[2] - A[2]) * (B[2] - A[2])) / L
      if (t <= 0 || t > 0.5) continue
      const m = [0, 1, 2].map(k => A[k] + (B[k] - A[k]) * t)
      const e = d2(m, c) + L * 0.36 * t
      if (e < best[0]) best = [e, i, j, t]
    }
    let [, i, j, t] = best
    // darker ink first keeps the Bayer pattern stable across a gradient
    if (P[i][0] > P[j][0]) { [i, j] = [j, i]; t = 1 - t }
    const o = (b * n * n + g * n + r) * 4
    out[o] = i; out[o + 1] = j; out[o + 2] = Math.round(t * 255); out[o + 3] = 255
  }
  return out
}
