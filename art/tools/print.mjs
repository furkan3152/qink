// Prints the collection at its native 160 x 160 in three editions. Picks up where it stopped.
// node tools/print.mjs [out folder] [workers] [plate,plate,...]
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { rig } from './rig.mjs'
import { parts } from '../lib/parts.node.mjs'
import { encode } from '../lib/png.mjs'
const cats = JSON.parse(readFileSync(new URL('../collection.json', import.meta.url), 'utf8')), out = process.argv[2] || new URL('../../site/public/cats', import.meta.url).pathname, crew = +(process.argv[3] || 4)
const only = process.argv[4] ? new Set(process.argv[4].split(',').map(Number)) : null, EDITIONS = ['awake', 'asleep', 'alarm']; EDITIONS.forEach(e => mkdirSync(`${out}/${e}`, { recursive: true }))
const missing = c => EDITIONS.some(e => !existsSync(`${out}/${e}/${c.plate}.png`)), jobs = []
for (const c of cats) { if (c.twin && c.twin < c.plate) continue; const g = [c, ...(c.twin ? [cats[c.twin - 1]] : [])].filter(x => missing(x) && (!only || only.has(x.plate))); if (g.length) jobs.push(g) }
const rgba = d => { const b = Buffer.from(d, 'base64'), o = Buffer.alloc(b.length / 3 * 4, 255); for (let i = 0, k = 0; k < b.length; i += 4) { o[i] = b[k++]; o[i + 1] = b[k++]; o[i + 2] = b[k++] } return o }
console.log(jobs.length, 'pairs to print'); const t0 = Date.now(); let done = 0
async function work() {
  let R = await rig(), page = null, n = 0
  while (jobs.length) {
    const g = jobs.shift()
    try {
      if (n++ % 40 === 0) { if (page) { await R.close(); R = await rig() } page = await R.browser.newPage(); await page.goto(R.url); await page.evaluate(async parts => { window.parts = parts; window.M = Object.assign({}, ...await Promise.all(['engine', 'look', 'spec', 'editions'].map(m => import(`/lib/${m}.js`)))) }, parts) }
      const r = await page.evaluate(({ g, EDITIONS }) => {
        const c = document.createElement('canvas'), base = g.map(M.toUniforms), P = M.createPortrait(c, M.settleAll(parts, M.fixedOf(base[0])), 160), o = document.createElement('canvas'); o.width = o.height = 160; const x = o.getContext('2d', { willReadFrequently: true }), r = []
        g.forEach((t, i) => EDITIONS.forEach(e => { const v = M.edition(base[i], e); v.uWh = M.whiskers(v, 160); P.draw(v); x.setTransform(t.side === 'Plate' ? -1 : 1, 0, 0, 1, t.side === 'Plate' ? 160 : 0, 0); x.drawImage(c, 0, 0); r.push([e, t.plate, btoa(String.fromCharCode.apply(null, x.getImageData(0, 0, 160, 160).data.filter((_, i) => i % 4 < 3)))]) }))
        P.gl.getExtension('WEBGL_lose_context').loseContext(); return r
      }, { g, EDITIONS })
      for (const [e, p, d] of r) writeFileSync(`${out}/${e}/${p}.png`, encode(160, 160, rgba(d)))
      if (++done % 20 === 0) console.log(done, 'done,', jobs.length, 'left,', ((Date.now() - t0) / done / 1000).toFixed(1), 's each,', new Date().toISOString().slice(11, 19))
    } catch (e) { console.log('again', g[0].plate, String(e).slice(0, 200)); jobs.push(g); n = 0; try { await R.close() } catch {} R = await rig(); page = null }
  }
  await R.close()
}
await Promise.all(Array.from({ length: crew }, work)); console.log('finished', ((Date.now() - t0) / 1000) | 0, 's')
