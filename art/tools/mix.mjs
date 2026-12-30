// The film of the two inks. node tools/mix.mjs <folder> [first last | n,n,n]     pictures of 1920x1080, 24 a second
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { rig } from './rig.mjs'
import { parts } from '../lib/parts.node.mjs'
const [, , out, a, b] = process.argv, FPS = 24, TOTAL = 10.6, w = readFileSync(new URL('./mix.glsl', import.meta.url), 'utf8')
const e = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }, on = (t, a, b, d = .14) => e((t - a) / d) - e((t - b) / d), mix = (a, b, k) => a + (b - a) * k, hit = (t, at, f, d) => t > at ? Math.exp(-(t - at) * d) * Math.sin((t - at) * f) : 0
/** Everything that moves, at one moment. */
function pose(t) {
  const JOIN = 3.02, SNAP = 7.84, go = Math.pow(Math.min(1, Math.max(0, (t - 2.68) / .46)), 1.7), pull = t < 7.72 ? e((t - 6.0) / 1.25) : 1 - Math.min(1, Math.max(0, (t - 7.72) / .12)) ** 2, shake = .035 * Math.sin(t * 61) * on(t, 6.7, 7.72, .3), d = t < 5 ? 1.78 * (1 - go) : 1.12 * pull + shake * pull, one = t > 3.14
  const sink = e((t - 9.55) / .75), dip = e((t - 3.0) / .22) - e((t - 3.95) / .75), upA = e((t - .25) / .75) - sink - dip, upB = e((t - .65) / .75) - sink - dip, bob = .03 * Math.sin(t * 2.3), y = u => -1.28 * (1 - u) + bob * u, squash = 1 - .30 * hit(t, SNAP, 21, 4.2) + .22 * hit(t, 4.45, 14, 4.5) - .10 * pull + .10 * on(t, 2.66, 3.0, .1)
  const away = -.16 * on(t, 2.35, 2.62, .16) + .42 * on(t, 2.62, 3.05, .14), strain = -.34 * pull, see = on(t, 1.62, 2.9), each = on(t, 7.26, 7.74, .08), self = on(t, 5.0, 5.42) - on(t, 5.42, 5.84), shut = [[1.32, 1.44], [4.86, 4.98], [5.36, 5.46], [8.62, 8.74], [8.84, 8.95]].some(([p, q]) => t > p && t < q), wince = on(t, 6.35, 7.18, .12)
  const open = shut ? -1.24 : 1 - .75 * wince + .25 * each, drops = [], spray = (at, n, v) => { for (let i = 0; i < n; i++) { const q = t - at, an = i / n * Math.PI * 2 + .5, s = v * (.75 + .4 * ((i * 37) % 10) / 10), yy = .55 + (3.0 + .7 * (i % 3)) * q - 6.2 * q * q; if (q > 0 && yy > -.2) drops.push([Math.cos(an) * s * q, yy, Math.sin(an) * s * q * .7 + .2, .13 - .03 * (i % 3)]) } }
  spray(JOIN, 6, 2.2); spray(SNAP, 5, 1.8); while (drops.length < 6) drops.push([0, -9, 0, 0])
  return { uA: [-d, y(upA), away + strain, squash], uB: [d, y(upB), -away - strain, squash], uEyA: [see * .8 + each * .9 + self * .7, -.25 * Math.abs(self), open, one ? e((d - .25) / .4) : 1], uEyB: [-see * .8 - each * .9 + self * .7, -.25 * Math.abs(self), (t > 1.7 && t < 1.82) ? -1.24 : open, one ? e((d - .25) / .4) : 1],
    uPud: [-mix(1.78, .30 + .35 * pull, go), mix(1.78, .30 + .35 * pull, go), e((t - 2.86) / .3), t * 7], uMix: [6.5 * (1 - Math.exp(-Math.max(0, t - 3.0) * 1.1)), .035 + .9 * e((t - 3.3) / 2), e((t - 3.5) / 1.7), one ? e(d / .7) : 1], uZoom: 1.04 + .40 * e((t - 3.1) / 1.6) - .20 * e((t - 6.0) / 1.2) + .20 * e((t - 7.8) / .5), uDr: drops.slice(0, 6).flat() }
}
const R = await rig(), p = await R.browser.newPage(); p.on('pageerror', e => console.log(String(e).slice(0, 2500))); p.on('console', m => !/ReadPixels/.test(m.text()) && console.log(m.text().slice(0, 900))); await p.goto(R.url); mkdirSync(out, { recursive: true })
await p.evaluate(async ({ parts, w }) => {
  const E = await import('/lib/engine.js'), { LIGHTS } = await import('/lib/look.js'), c = document.createElement('canvas'), P = E.createPortrait(c, { ...parts, cat: '', portrait: w }, 480), f = document.createElement('canvas'), g = f.getContext('2d'); f.width = 1920; f.height = 1080; P.gl.enable(P.gl.SCISSOR_TEST); P.gl.scissor(0, 105, 480, 270)
  window.shot = q => { P.draw({ ...LIGHTS.Lamplight, uKeyD: [-.55, 1, .35], uKeyC: [2.3, 1.9, 1.35], uRimD: [.7, .35, -.8], uRimC: [.55, .5, 1.6], uFillC: [.16, .12, .30], uExp: 1.35, uSS: 2, uTime: 0, uWh: new Float32Array(48), ...q, uDr: new Float32Array(q.uDr) }); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 105, 480, 270, 0, 0, 1920, 1080); return f.toDataURL('image/png') }
}, { parts, w })
const all = Math.round(TOTAL * FPS), pick = a?.includes(',') ? a.split(',').map(Number) : Array.from({ length: (b ?? all) - (a ?? 0) }, (_, i) => i + Number(a ?? 0))
for (const n of pick) writeFileSync(`${out}/${String(n).padStart(4, '0')}.png`, Buffer.from((await p.evaluate(q => shot(q), pose(n / FPS))).split(',')[1], 'base64'))
await R.close()
