import { useEffect, useRef } from 'react'
import { hexToBytes, type Hex } from 'viem'
/** A signature, printed. 7,856 bytes, one dot for every bit. While it is being made the drum turns with noise. */
export function Seal({ sig }: { sig: Hex | null }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const el = ref.current!, g = el.getContext('2d')!, W = 256, H = 246, img = g.createImageData(W, H), b = sig ? hexToBytes(sig) : null; let raf = 0, row = 0, last = 0
    const line = (y: number, bit: (x: number) => boolean) => { for (let x = 0; x < W; x++) img.data.set(bit(x) ? [13, 11, 24, 255] : [0, 0, 0, 0], (y * W + x) * 4) }
    const real = (y: number) => (x: number) => { const i = y * W + x; return i < b!.length * 8 && Boolean(b![i >> 3] >> (7 - (i & 7)) & 1) }
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches; if (still) row = b ? H : 0
    const step = (t: number) => { raf = requestAnimationFrame(step); if (t - last < 33) return; last = t; if (b) { row = Math.min(H, row + 9); for (let y = 0; y < H; y++) line(y, y < row ? real(y) : y < row + 5 ? () => true : () => Math.random() < .12) } else for (let y = 0; y < H; y++) { const w = .5 + .5 * Math.sin(y * .16 - t * .006); line(y, () => Math.random() < .08 + .5 * w * w * w) } g.putImageData(img, 0, 0); if (b && row >= H) cancelAnimationFrame(raf) }
    raf = requestAnimationFrame(step); return () => cancelAnimationFrame(raf)
  }, [sig])
  return <canvas ref={ref} width={256} height={246} className="seal" role="img" aria-label={sig ? 'The finished seal: 7,856 bytes, printed as dots' : 'The seal is being pressed'} />
}
