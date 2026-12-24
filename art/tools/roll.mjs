// Rolls the collection from one sentence. node tools/roll.mjs  ->  collection.json
import { createHash } from 'node:crypto'
import { writeFileSync } from 'node:fs'
import * as T from '../lib/traits.js'
const SENTENCE = 'Mixing two inks is easy. Unmixing them is not.', CATS = 3333
let n = 0, pool = Buffer.alloc(0)
const rnd = () => { if (pool.length < 4) pool = createHash('sha256').update(`${SENTENCE}/${n++}`).digest(); const v = pool.readUInt32BE(0); pool = pool.subarray(4); return v / 2 ** 32 }
const pick = s => { const e = Array.isArray(s) ? s.map((w, i) => [i, w]) : Object.entries(s), all = e.reduce((a, [, w]) => a + w, 0); let r = rnd() * all; for (const [k, w] of e) if ((r -= w) < 0) return k; return e[e.length - 1][0] }
const r2 = v => Math.round(v * 1000) / 1000, S = T.SHARE, inks = Object.keys(T.INKS)
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]] } return a }

function dress(fix = {}) {
  const t = { side: 'Print', coat: pick(S.coat), light: pick(S.light), place: pick(S.place), hat: pick(S.hat), neck: pick(S.neck), face: pick(S.face), mouth: pick(S.mouth), tail: pick(S.tail), pupil: pick(S.pupil), iris: pick(S.iris), mood: pick(S.mood) }
  const a = inks[Math.floor(rnd() * inks.length)]; let b = a; const dark = ['Night', 'Ultramarine', 'Moss']; while (b === a || (dark.includes(a) && dark.includes(b))) b = inks[Math.floor(rnd() * inks.length)]
  Object.assign(t, { inkA: a, inkB: b, seed: Math.floor(rnd() * 1000) }, fix)
  const yaw = (rnd() < .5 ? -1 : 1) * (.08 + .32 * rnd()); t.head = [r2(yaw), r2(-.05 + .15 * rnd()), r2((rnd() - .5) * .16)]; t.gaze = [r2(-Math.sign(yaw) * .22 * rnd() + (rnd() - .5) * .12), r2((rnd() - .4) * .18)]
  return t
}
const twin = t => ({ ...t, side: 'Plate', coat: T.OTHER_COAT[t.coat], light: T.OTHER_LIGHT[t.light], inkA: t.inkB, inkB: t.inkA, tail: t.tail === 0 ? 0 : 3 - t.tail })
const look = t => [t.coat, t.light, t.place, t.hat, t.neck, t.face, t.mouth, t.tail, t.pupil, t.iris, t.mood].join()
const seen = new Set(), pairs = []
const take = (t, u) => { if (!T.fits(t) || !T.fits(u) || seen.has(look(t)) || seen.has(look(u)) || look(t) === look(u)) return false; seen.add(look(t)); seen.add(look(u)); pairs.push([t, u]); return true }
for (const j of T.JOBS) { let ok = false; for (let i = 0; i < 500 && !ok; i++) { const t = dress({ hat: 0, neck: 0, face: 0, mouth: 0, mood: 'Awake', pupil: 'Bang', iris: 'Canary', ...j }); ok = take(t, twin(t)) } if (!ok) throw new Error('cannot dress the ' + j.job) }
while (pairs.length < (CATS - 1) / 2) { const t = dress(); const bare = [t.hat, t.neck, t.face, t.mouth].filter(Boolean).length; if (bare === 0 && rnd() < .7) continue; take(t, twin(t)) }

// names: twins share a last name
const full = shuffle(T.LAST.flatMap(l => T.FIRST.map(f => [f, l]))), byLast = new Map(); for (const [f, l] of full) byLast.set(l, [...(byLast.get(l) || []), f])
const name = () => { const l = T.LAST[Math.floor(rnd() * T.LAST.length)], f = byLast.get(l); return f.length >= 2 ? [`${f.pop()} ${l}`, `${f.pop()} ${l}`] : name() }
const all = []; for (const [t, u] of pairs) { const [a, b] = name(); t.name = a; u.name = b; t.pair = u.pair = all.length / 2; all.push(t, u) }
const lone = { ...dress(T.LONE), ...T.LONE, side: 'Neither', name: 'Q!NK', pair: -1 }; lone.head = [.12, .02, .05]; all.push(lone)

// plates are numbered in a random order
shuffle(all); const mate = new Map(); all.forEach((t, i) => { t.plate = i + 1; if (t.pair >= 0) mate.set(t.pair, [...(mate.get(t.pair) || []), i + 1]) }); for (const t of all) t.twin = t.pair < 0 ? 0 : mate.get(t.pair).find(p => p !== t.plate)
for (const t of all) delete t.pair
if (all.length !== CATS || new Set(all.map(look)).size !== CATS || new Set(all.map(t => t.name)).size !== CATS) throw new Error('not unique')
writeFileSync(new URL('../collection.json', import.meta.url), '[\n' + all.map(t => JSON.stringify(t)).join(',\n') + '\n]\n')
const count = {}; for (const t of all) for (const [k, v] of T.attributes(t)) (count[k] ??= {})[v] = (count[k][v] || 0) + 1
for (const [k, v] of Object.entries(count)) console.log(k.padEnd(7), Object.entries(v).sort((a, b) => b[1] - a[1]).slice(0, k === 'Inks' ? 4 : 99).map(([a, b]) => `${a} ${b}`).join(', '))
