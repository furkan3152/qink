import { letters } from '../ui/letters'
import { pictureOf } from '../cats/Portrait'
import { CARD, load, picture } from './card'

/** Where things hang on a wall, counted in the pixels of its picture (400 by 225). */
type Spot = { cat: [x: number, y: number]; round?: boolean; name: [x: number, y: number, w: number]; line: [x: number, y: number, w: number]; logo: [x: number, y: number, w: number, color: string]; site: [x: number, y: number, color: string] }
const SPOTS: Record<string, Spot> = {
  frame: { cat: [30, 46], name: [305, 106, 146], line: [305, 134, 140], logo: [261, 178, 60, '#fff1cf'], site: [261, 196, '#aebcff'] },
  vault: { cat: [34, 32], round: true, name: [313, 106, 132], line: [313, 132, 128], logo: [275, 176, 58, '#fff1cf'], site: [275, 194, '#ffb9a8'] },
  roof: { cat: [30, 44], name: [294, 118, 158], line: [253, 176, 70], logo: [338, 171, 66, '#15111f'], site: [338, 191, '#7a3a14'] },
}
export const WALLS = ['frame-a', 'vault-a', 'roof-b', 'frame-b', 'vault-b', 'roof-a']
const SIGN = "'Sofia Sans Extra Condensed Variable'", INK = '#120d1c'

async function hang(c: HTMLCanvasElement, handle: string, cat: number, wall: string, placed: boolean) {
  const s = SPOTS[wall.split('-')[0]], [face] = [s.logo[3]], light = face !== '#15111f'
  const [back, pic, mark] = await Promise.all([load(`/wall/${placed ? '' : 'human-'}${wall}.webp`), load(pictureOf(cat, 'awake')), load('data:image/svg+xml,' + encodeURIComponent(letters({ face, side: light ? '#0d0b18' : '#c98a3c', edge: light ? '#0d0b18' : '#f4dcb0', eye: '#ffd21f', steps: 20 }).replace('<svg ', '<svg width="701" height="272" '))), document.fonts.load(`900 99px ${SIGN}`)])
  const g = c.getContext('2d')!, K = 4; c.width = CARD.w; c.height = CARD.h; g.imageSmoothingEnabled = false; g.drawImage(back, 0, 0, c.width, c.height)
  const [x, y] = s.cat, side = 160; g.save(); if (s.round) { g.beginPath(); for (let j = 0; j < side; j++) { const h = Math.round(Math.sqrt(Math.max(0, 79 ** 2 - (j + .5 - 80) ** 2))); g.rect((x + 80 - h) * K, (y + j) * K, 2 * h * K, K) } g.clip() }
  g.drawImage(pic, x * K, y * K, side * K, side * K)
  // the rim throws a little shade on the cat, in steps, like everything here
  for (let i = 0; i < 5; i++) { g.strokeStyle = `rgba(9,5,18,${.46 - i * .09})`; g.lineWidth = 2 * K; g.beginPath(); if (s.round) g.arc((x + 80) * K, (y + 80) * K, (78 - i * 2) * K, 0, 7); else g.rect((x + 1 + i * 2) * K, (y + 1 + i * 2) * K, (158 - i * 4) * K, (158 - i * 4) * K); g.stroke() } g.restore()
  // words are set small and enlarged, so that they have the same grain as the wall
  const t = document.createElement('canvas'), p = t.getContext('2d', { willReadFrequently: true })!, q = 2; t.width = 400 * q; t.height = 225 * q; p.textAlign = 'center'
  const set = (words: string, [cx, cy, w]: [number, number, number], size: number, color: string, glow?: string) => {
    do p.font = `900 ${size}px ${SIGN}`; while (p.measureText(words).width > w * q && --size > 12); const m = p.measureText('Ag0'), base = cy * q + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent * .6) / 2
    if (glow) { p.fillStyle = glow; p.fillText(words, cx * q, base + 2) } p.fillStyle = color; p.fillText(words, cx * q, base)
  }
  set('@' + handle, s.name, s.cat[1] === 44 ? 78 : 62, INK, 'rgba(255,246,200,.75)'); set(`With cat ${cat}`, s.line, s.cat[1] === 44 ? 36 : 31, light ? '#5a2a08' : INK); set('qinks.app', [s.site[0], s.site[1], 60], 19, s.site[2])
  const d = p.getImageData(0, 0, t.width, t.height); for (let i = 3; i < d.data.length; i += 4) d.data[i] = d.data[i] > 200 ? 255 : d.data[i] > 105 ? 150 : 0; p.putImageData(d, 0, 0); g.drawImage(t, 0, 0, c.width, c.height)
  const [lx, ly, lw] = s.logo, lh = lw * 272 / 701; g.imageSmoothingEnabled = true; g.drawImage(mark, (lx - lw / 2) * K, (ly - lh / 2) * K, lw * K, lh * K)
}
/** The card of a name as a file: their cat on one of the walls. The sign says that they have a place, or only that they are no bot. */
export async function wallFile(handle: string, cat: number, wall: string, placed: boolean) { const c = document.createElement('canvas'); await hang(c, handle, cat, wall, placed); return picture(c) }
