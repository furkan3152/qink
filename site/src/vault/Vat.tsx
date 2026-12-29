import { useEffect, useRef } from 'react'
/** A tray of ink that you stir with the pointer. The path of the pointer is hashed into the key. */
const W = 112, H = 84, B = [0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3, 35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21]
export function Vat({ onStir }: { onStir: (part: number, trail: Uint8Array) => void }) {
  const ref = useRef<HTMLCanvasElement>(null), tell = useRef(onStir); tell.current = onStir
  useEffect(() => {
    const el = ref.current!, g = el.getContext('2d')!, img = g.createImageData(W, H), n = W * H; let c = new Float32Array(n), c2 = new Float32Array(n), u = new Float32Array(n), v = new Float32Array(n), u2 = new Float32Array(n), v2 = new Float32Array(n)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { let d = 0; for (const [a, b, r] of [[34, 40, 19], [76, 30, 13], [66, 62, 9], [92, 60, 6]]) d = Math.max(d, 1 - Math.hypot(x - a, y - b) / r); c[y * W + x] = d > 0 ? 1 : 0 }
    const at = (f: Float32Array, x: number, y: number) => { x = Math.min(W - 1.001, Math.max(0, x)); y = Math.min(H - 1.001, Math.max(0, y)); const i = x | 0, j = y | 0, a = x - i, b = y - j, k = j * W + i; return (f[k] * (1 - a) + f[k + 1] * a) * (1 - b) + (f[k + W] * (1 - a) + f[k + W + 1] * a) * b }
    const trail = new Uint8Array(64); let far = 0, last: [number, number] | null = null, raf = 0, k = 0, auto = 0, awake = true, near = true, before = 0
    const px = new Uint32Array(img.data.buffer), rgb = (r: number, g: number, b: number) => (255 << 24 | b << 16 | g << 8 | r) >>> 0, INK = rgb(13, 11, 24), LIT = rgb(70, 52, 110); let paper = 0
    // still ink looks the same in every picture, so nothing runs until somebody stirs it, nor while it is out of sight
    const wake = () => { awake = true; if (near && !raf) raf = requestAnimationFrame(step) }, dye = () => { const p = getComputedStyle(el).getPropertyValue('--paper').trim() || '#ffd21f'; paper = rgb(parseInt(p.slice(1, 3), 16), parseInt(p.slice(3, 5), 16), parseInt(p.slice(5, 7), 16)); wake() }
    const push = (x: number, y: number, dx: number, dy: number) => { wake(); for (let j = -9; j <= 9; j++) for (let i = -9; i <= 9; i++) { const X = (x | 0) + i, Y = (y | 0) + j; if (X < 0 || Y < 0 || X >= W || Y >= H) continue; const w = Math.exp(-(i * i + j * j) / 18), q = Y * W + X; u[q] += dx * w * .55; v[q] += dy * w * .55 } }
    const stir = (x: number, y: number, t: number) => { if (last) { const dx = x - last[0], dy = y - last[1], d = Math.hypot(dx, dy); if (d < .4) return; push(x, y, Math.max(-7, Math.min(7, dx)), Math.max(-7, Math.min(7, dy))); far += Math.min(d, 14); for (const b of [x * 97, y * 89, t * 1000, d * 61]) { trail[k % 64] = (trail[k % 64] * 31 + b) & 255; k++ } tell.current(Math.min(1, far / 900), trail) } last = [x, y] }
    const move = (e: PointerEvent) => { const r = el.getBoundingClientRect(); stir((e.clientX - r.left) / r.width * W, (e.clientY - r.top) / r.height * H, e.timeStamp) }, out = () => { last = null }, key = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); auto = 40; wake() } }
    el.addEventListener('pointermove', move); el.addEventListener('pointerleave', out); el.addEventListener('keydown', key)
    const step = (t: number) => {
      raf = 0; if (!near) return; if (t - before < 15) { raf = requestAnimationFrame(step); return } before = t
      if (auto > 0) { auto--; const a = performance.now() / 260; stir(W / 2 + Math.cos(a) * 30, H / 2 + Math.sin(a * 1.3) * 24, performance.now()) }
      let most = 0; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y * W + x, X = x - u[q], Y = y - v[q]; u2[q] = at(u, X, Y) * .965; v2[q] = at(v, X, Y) * .965; c2[q] = at(c, X, Y); most = Math.max(most, Math.abs(u2[q]), Math.abs(v2[q])) } [u, u2, v, v2, c, c2] = [u2, u, v2, v, c2, c]
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const q = y * W + x, s = c[q] * 1.15 - .05 + (Math.hypot(u[q], v[q]) * .05); px[q] = s > (B[(y & 7) * 8 + (x & 7)] + .5) / 64 ? at(c, x - 1.5, y - 1.5) < .35 ? LIT : INK : paper }
      g.putImageData(img, 0, 0); awake = auto > 0 || most > .002; if (awake) raf = requestAnimationFrame(step)
    }
    const eye = new IntersectionObserver(l => { near = l[l.length - 1].isIntersecting; if (near && awake) wake() }), mood = new MutationObserver(dye); eye.observe(el); mood.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
    dye(); return () => { near = false; cancelAnimationFrame(raf); eye.disconnect(); mood.disconnect(); el.removeEventListener('pointermove', move); el.removeEventListener('pointerleave', out); el.removeEventListener('keydown', key) }
  }, [])
  return <canvas ref={ref} width={W} height={H} className="vat" tabIndex={0} role="img" aria-label="A tray of ink. Stir it with the pointer, or press space." />
}
