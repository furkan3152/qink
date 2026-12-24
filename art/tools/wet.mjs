// Prints the picture that every cat shares until the ink is dry. node tools/wet.mjs
import { writeFileSync } from 'node:fs'
import { rig } from './rig.mjs'
import { encode } from '../lib/png.mjs'
import { parts } from '../lib/parts.node.mjs'
const [, , out = new URL('../../site/public/cats/wet.png', import.meta.url).pathname, S = 160] = process.argv, R = await rig(), page = await R.browser.newPage()
page.on('console', m => !/ReadPixels/.test(m.text()) && console.log(m.text().slice(0, 1500))); page.on('pageerror', e => console.log(String(e).slice(0, 2500))); await page.goto(R.url)
const pixels = await page.evaluate(async ({ parts, S }) => {
  const E = await import('/lib/engine.js'), { LIGHTS } = await import('/lib/look.js'), c = document.createElement('canvas'), P = E.createPortrait(c, { ...parts, cat: '', portrait: parts.wet }, S)
  P.draw({ ...LIGHTS.Lamplight, uKeyD: [-.55, 1, .35], uKeyC: [2.3, 1.9, 1.35], uRimD: [.7, .35, -.8], uRimC: [.55, .5, 1.6], uFillC: [.16, .12, .30], uExp: 1.35, uSS: 4, uTime: 0, uWh: new Float32Array(48) }); const o = new OffscreenCanvas(S, S).getContext('2d'); o.drawImage(c, 0, 0); return [...o.getImageData(0, 0, S, S).data]
}, { parts, S: +S })
writeFileSync(out, encode(+S, +S, pixels)); await R.close()
