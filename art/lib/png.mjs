// Just enough PNG for pictures with few colours: indexed, eight bits, no filter in the originals.
import { deflateSync, inflateSync, crc32 } from 'node:zlib'
const chunk = (t, d) => { const b = Buffer.alloc(12 + d.length); b.writeUInt32BE(d.length, 0); b.write(t, 4, 'latin1'); d.copy(b, 8); b.writeUInt32BE(crc32(b.subarray(4, 8 + d.length)), 8 + d.length); return b }
const MAGIC = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
const file = (w, h, palette, rows, level) => { const i = Buffer.alloc(13); i.writeUInt32BE(w, 0); i.writeUInt32BE(h, 4); i.set([8, 3, 0, 0, 0], 8); return Buffer.concat([MAGIC, chunk('IHDR', i), chunk('PLTE', Buffer.from(palette)), chunk('IDAT', deflateSync(rows, { level, memLevel: 9 })), chunk('IEND', Buffer.alloc(0))]) }
/** `rgba` holds w * h pixels with at most 256 colours. */
export function encode(w, h, rgba) {
  const seen = new Map(); for (let i = 0; i < w * h; i++) { const c = (rgba[i * 4] << 16) | (rgba[i * 4 + 1] << 8) | rgba[i * 4 + 2]; seen.set(c, 0) }
  if (seen.size > 256) throw new Error('too many colours'); const dark = c => ((c >> 16) & 255) * .3 + ((c >> 8) & 255) * .59 + (c & 255) * .11, order = [...seen.keys()].sort((a, b) => dark(a) - dark(b)); order.forEach((c, i) => seen.set(c, i))
  const rows = Buffer.alloc((w + 1) * h); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; rows[y * (w + 1) + 1 + x] = seen.get((rgba[i] << 16) | (rgba[i + 1] << 8) | rgba[i + 2]) }
  return file(w, h, order.flatMap(c => [c >> 16, (c >> 8) & 255, c & 255]), rows, 9)
}
export function decode(b) {
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20), data = []; let palette, p = 8; if (b[24] !== 8 || b[25] !== 3) throw new Error('not one of ours')
  while (p < b.length) { const n = b.readUInt32BE(p), t = b.toString('latin1', p + 4, p + 8), d = b.subarray(p + 8, p + 8 + n); if (t === 'PLTE') palette = d; if (t === 'IDAT') data.push(d); p += 12 + n }
  const rows = inflateSync(Buffer.concat(data)), pixels = Buffer.alloc(w * h); for (let y = 0; y < h; y++) { if (rows[y * (w + 1)]) throw new Error('not one of ours'); rows.copy(pixels, y * w, y * (w + 1) + 1, (y + 1) * (w + 1)) } return { w, h, pixels, palette }
}
/** Every pixel becomes a square of `n` pixels. Repeated rows are stored as "same as above". */
export function enlarge({ w, h, pixels, palette }, n) {
  const W = w * n, rows = Buffer.alloc((W + 1) * h * n); for (let y = 0; y < h; y++) { const at = y * n * (W + 1); for (let x = 0; x < w; x++) rows.fill(pixels[y * w + x], at + 1 + x * n, at + 1 + x * n + n); for (let k = 1; k < n; k++) rows[at + k * (W + 1)] = 2 } return file(W, h * n, palette, rows, 9)
}
