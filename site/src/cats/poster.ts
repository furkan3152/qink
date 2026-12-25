import { CATS } from '../config'
import { letters } from '../ui/letters'
import type { Cat } from './book'
import { pictureOf, type Edition } from './Portrait'

/** What a poster says. `title` breaks into lines by itself. */
export type Bill = { title: string; line: string; foot: string; picture: string; red?: boolean }
const W = 1600, H = 900, PX = 5, SIGN = "'Sofia Sans Extra Condensed Variable'", TEXT = "'Sofia Sans Condensed Variable'", INK = '#0d0b18'
const load = async (src: string) => { const i = new Image(); i.src = src; await i.decode(); return i }

/** Prints a bill the size of a post: yellow stock, black ink, a print pasted on the right. */
export async function poster({ title, line, foot, picture, red }: Bill) {
  await Promise.all([document.fonts.load(`900 99px ${SIGN}`, title), document.fonts.load(`700 40px ${TEXT}`, line + foot)])
  const paper = red ? '#e0283a' : '#ffd21f', lit = red ? '#ff7a4a' : '#ffe56b', side = red ? '#6b0d20' : '#b3480f', c = document.createElement('canvas'), g = c.getContext('2d')!; c.width = W; c.height = H
  const mark = await load('data:image/svg+xml,' + encodeURIComponent(letters({ face: INK, side, edge: paper, eye: paper, steps: 20 }).replace('<svg ', '<svg width="701" height="272" '))), cat = await load(picture)
  let seed = 7331; const rnd = () => { seed ^= seed << 13; seed ^= seed >>> 17; seed ^= seed << 5; return (seed >>> 0) / 2 ** 32 }
  g.fillStyle = paper; g.fillRect(0, 0, W, H)
  // rays of printer's dots behind the print, bigger further out
  g.fillStyle = lit; const cx = 1130, cy = 450; for (let y = 0; y < H + 24; y += 24) for (let x = (y / 24) % 2 ? 12 : 0; x < W + 24; x += 24) { const q = Math.hypot(x - cx, y - cy), r = 15 * Math.max(0, 1 - Math.abs(q - 430) / 420); if (r > 2) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill() } }
  // the paper is not clean
  for (let i = 0; i < 9000; i++) { g.fillStyle = rnd() < .6 ? `rgba(80,40,0,${.05 + rnd() * .10})` : `rgba(255,246,200,${rnd() * .22})`; g.fillRect(Math.floor(rnd() * W / PX) * PX, Math.floor(rnd() * H / PX) * PX, PX * (1 + Math.floor(rnd() * 2)), PX) }
  g.strokeStyle = INK; g.lineWidth = 10; g.strokeRect(25, 25, W - 50, H - 50)
  // the print
  const s = 160 * PX, x = W - s - 50, y = (H - s) / 2; g.fillStyle = INK; g.fillRect(x - 10, y, 10, s); g.imageSmoothingEnabled = false; g.drawImage(cat, x, y, s, s)
  // the words, as large as they go
  g.imageSmoothingEnabled = true; g.drawImage(mark, 64, 66, 280, 280 * 272 / 701); g.fillStyle = INK; g.textBaseline = 'alphabetic'
  const room = x - 10 - 64 - 40, wrap = (size: number) => { g.font = `900 ${size}px ${SIGN}`; const out: string[] = []; for (const w of title.split(' ')) { const last = out[out.length - 1]; if (last && g.measureText(last + ' ' + w).width <= room) out[out.length - 1] = last + ' ' + w; else out.push(w) } return out }
  let size = 260, rows = wrap(size); while (size > 90 && (rows.length * size * .84 > 440 || rows.some(r => g.measureText(r).width > room))) rows = wrap(size -= 4)
  const base = 716 - Math.max(30, g.measureText(rows[rows.length - 1]).actualBoundingBoxDescent); rows.forEach((r, i) => g.fillText(r, 60, base - (rows.length - 1 - i) * size * .84))
  g.font = `700 41px ${TEXT}`; g.fillText(line, 64, 752, room); g.fillRect(30, H - 108, x - 40, 78); g.fillStyle = paper; g.font = `700 36px ${TEXT}`; g.fillText(foot, 64, H - 57, room)
  return c
}
export const billOf = (cat: Cat, e: Edition): Bill => ({ title: cat.name, line: cat.job ?? `${cat.coat}, ${cat.mood.toLowerCase()}`, foot: `Print ${cat.plate} of ${CATS.toLocaleString('en')} cats made of ink`, picture: pictureOf(cat.plate, e), red: e === 'alarm' })
/** Downloads the poster of one cat. */
export async function savePoster(cat: Cat, e: Edition) {
  (await poster(billOf(cat, e))).toBlob(b => { const u = URL.createObjectURL(b!), a = document.createElement('a'); a.href = u; a.download = `qink-poster-${cat.plate}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000) }, 'image/png')
}
