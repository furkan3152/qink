// Draws a contact sheet. node tools/try.mjs '[{"coat":"Ink","light":"Neon","ed":"asleep","u":{"uHat":3}}]' out/try.png 160 3   (or a .json file)
import { readFileSync, writeFileSync } from 'node:fs'
import { rig } from './rig.mjs'
import { parts } from '../lib/parts.node.mjs'
const arg = process.argv[2] || '[{}]', cases = JSON.parse(arg.endsWith('.json') ? readFileSync(arg, 'utf8') : arg), out = process.argv[3] || 'out/try.png', S = +(process.argv[4] || 160), Z = +(process.argv[5] || 3)
const R = await rig(), page = await R.browser.newPage()
page.on('console', m => !/ReadPixels/.test(m.text()) && console.log(m.text())); page.on('pageerror', e => console.log(String(e).slice(0, 3000)))
await page.goto(R.url)
const url = await page.evaluate(async ({ parts, cases, S, Z }) => {
  const E = await import('/lib/engine.js'), D = await import('/lib/look.js'), { edition } = await import('/lib/editions.js')
  const n = Math.ceil(Math.sqrt(cases.length)), m = Math.ceil(cases.length / n), o = document.createElement('canvas'); o.width = n * S * Z; o.height = m * S * Z; const g = o.getContext('2d'), made = new Map(); g.imageSmoothingEnabled = false
  for (let i = 0; i < cases.length; i++) {
    const v = edition(D.uniforms(cases[i]), cases[i].ed), fixed = E.fixedOf(v), key = JSON.stringify(fixed); let p = made.get(key)
    if (!p) { const c = document.createElement('canvas'); p = { c, P: E.createPortrait(c, E.settleAll(parts, fixed), S) }; made.set(key, p) }
    v.uWh = E.whiskers(v, S); p.P.draw(v); g.save(); if (cases[i].flip) { g.translate((i % n + 1) * S * Z, 0); g.scale(-1, 1); g.drawImage(p.c, 0, ((i / n) | 0) * S * Z, S * Z, S * Z) } else g.drawImage(p.c, (i % n) * S * Z, ((i / n) | 0) * S * Z, S * Z, S * Z); g.restore()
    const more = cases.slice(i + 1).some(c => JSON.stringify(E.fixedOf(D.uniforms(c))) === key); if (!more) { p.P.gl.getExtension('WEBGL_lose_context').loseContext(); made.delete(key) }
  }
  return o.toDataURL()
}, { parts, cases, S, Z })
writeFileSync(out, Buffer.from(url.split(',')[1], 'base64')); await R.close()
