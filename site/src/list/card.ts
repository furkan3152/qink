import { letters } from '../ui/letters'
import { pictureOf } from '../cats/Portrait'
import { partner, unpack, type Pass } from './seal'

export const CARD = { w: 1600, h: 900 }
const SIGN = "'Sofia Sans Extra Condensed Variable'", TEXT = "'Sofia Sans Condensed Variable'", INK = '#0d0b18', PAPER = '#ffd21f'
export const load = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i }

const rest = () => new Promise(r => setTimeout(r)), W0 = 1352, H0 = 700
/** The speckled paper is the same for everybody. It is made once, a little at a time, so that the page never waits for it. */
let paper: Promise<HTMLCanvasElement> | null = null
const speckled = () => (paper ??= (async () => {
  const c = document.createElement('canvas'), w = c.width = W0, h = c.height = H0, p = c.getContext('2d')!; let seed = 7331; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32 }
  p.fillStyle = PAPER; p.fillRect(0, 0, w, h); for (let i = 0; i < 6500; i++) { if (i % 800 === 799) await rest(); p.fillStyle = rnd() < .62 ? `rgba(80,40,0,${.04 + rnd() * .10})` : `rgba(255,246,200,${rnd() * .22})`; p.fillRect(Math.floor(rnd() * w / 4) * 4, Math.floor(rnd() * h / 4) * 4, 4 * (1 + Math.floor(rnd() * 2)), 4) } return c
})())

/** The pass for the night shift. */
async function drawPass(c: HTMLCanvasElement, pass: Pass) {
  const [sheet, wall, cat, mark] = await Promise.all([speckled(), load('/pass.webp'), partner(pass.handle).then(n => load(pictureOf(n, 'awake'))), load('data:image/svg+xml,' + encodeURIComponent(letters({ face: INK, side: '#b3480f', edge: PAPER, eye: PAPER, steps: 20 }).replace('<svg ', '<svg width="701" height="272" '))), document.fonts.load(`900 99px ${SIGN}`), document.fonts.load(`700 40px ${TEXT}`)]), no = await partner(pass.handle)
  const { w: W, h: H } = CARD, g = c.getContext('2d')!; c.width = W; c.height = H; g.imageSmoothingEnabled = false; g.drawImage(wall, 0, 0, W, H)
  // the ticket is cut on its own sheet, so that the holes along its edges are real holes
  const t = document.createElement('canvas'), w = W0, h = H0, Y = 100, p = t.getContext('2d')!; t.width = w; t.height = h
  p.drawImage(sheet, 0, 0)
  p.imageSmoothingEnabled = false; const L = 44, side = 480; p.fillStyle = INK; p.fillRect(L - 8, 52, side + 16, side + 16); p.drawImage(cat, L, 60, side, side)
  p.fillStyle = INK; p.textBaseline = 'alphabetic'; p.font = `850 46px ${SIGN}`; p.fillText(`On duty with cat ${no}`, L - 6, 606); p.font = `650 32px ${TEXT}`; p.fillText('3,333 cats made of ink, on Ink', L - 6, 646)
  // the name goes as large as it can
  const x = L + side + 48, room = w - x - 48, fit = (s: string, size: number, most: number, weight = 900) => { do p.font = `${weight} ${size}px ${SIGN}`; while (p.measureText(s).width > most && (size -= 4) > 40); return size }
  p.imageSmoothingEnabled = true; p.drawImage(mark, w - 48 - 214, 46, 214, 214 * 272 / 701); p.imageSmoothingEnabled = false; fit('Night shift', 150, room - 236); p.fillText('Night shift', x - 5, 146)
  fit('@' + pass.handle, 164, room); p.fillText('@' + pass.handle, x - 5, 294); p.fillRect(x, 342, room, 8)
  // the seal: 8,192 bytes, one dot for every bit
  const s = 256, bits = unpack(pass.sig), dots = document.createElement('canvas'), q = dots.getContext('2d')!; dots.width = dots.height = s; const img = q.createImageData(s, s), ink = new Uint32Array(img.data.buffer); for (let i = 0; i < s * s; i++) if (bits[i >> 3] >> (7 - (i & 7)) & 1) ink[i] = 0xff180b0d; q.putImageData(img, 0, 0)
  const sx = w - 48 - s, sy = 374; p.drawImage(dots, sx, sy); p.lineWidth = 6; p.strokeStyle = INK; p.strokeRect(sx - 9, sy - 9, s + 18, s + 18)
  p.font = `850 62px ${SIGN}`; p.fillText('Post-quantum seal', x - 2, 424); p.font = `650 35px ${TEXT}`; ['Pressed from 512 secrets.', 'Half are shown on the right,', 'the other half are gone.'].forEach((l, i) => p.fillText(l, x, 478 + i * 41)); p.font = `850 58px ${SIGN}`; p.fillText(`No. ${pass.seal}`, x - 2, 636)
  p.globalCompositeOperation = 'destination-out'; for (let i = 14; i < w; i += 36) for (const y of [0, h]) p.fillRect(i, y - 10, 16, 20)
  await rest(); g.save(); g.translate(W / 2, Y + h / 2); g.rotate(-.018); g.fillStyle = 'rgba(5,4,12,.62)'; g.fillRect(-w / 2 + 16, -h / 2 + 26, w, h); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(t, -w / 2, -h / 2)
  // two strips of tape
  g.fillStyle = 'rgba(244,227,184,.82)'; for (const [tx, ty, a] of [[-w / 2 + 34, -h / 2 + 6, -.62], [w / 2 - 34, -h / 2 + 6, .62]]) { g.save(); g.translate(tx, ty); g.rotate(a); g.fillRect(-74, -21, 148, 42); g.restore() } g.restore()
}
export const picture = (c: HTMLCanvasElement) => new Promise<Blob>((ok, no) => c.toBlob(b => (b ? ok(b) : no(new Error('The picture could not be made'))), 'image/png'))

let last: { of: Pass; file: Promise<Blob> } | null = null
/** The pass as a file. The same pass is only drawn once. */
export const passFile = (pass: Pass) => { if (last?.of.seal !== pass.seal || last.of.handle !== pass.handle) { const c = document.createElement('canvas'), file = drawPass(c, pass).then(rest).then(() => picture(c)); last = { of: pass, file }; file.catch(() => { last = null }) } return last.file }
