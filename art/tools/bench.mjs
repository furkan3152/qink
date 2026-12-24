import { rig } from './rig.mjs'
import { parts } from '../lib/parts.node.mjs'
const R = await rig(), page = await R.browser.newPage(); page.on('console', m => console.log(m.text())); page.on('pageerror', e => console.log(String(e).slice(0, 2000))); await page.goto(R.url)
await page.evaluate(async ({ parts }) => {
  const E = await import('/lib/engine.js'), D = await import('/lib/look.js')
  const settle = (s, f) => s.replace(/uniform int ([^;]+);/g, (_, l) => l.split(',').map(n => n.trim()).map(n => n in f ? `const int ${n}=${f[n]};` : `uniform int ${n};`).join(''))
  for (const f of [{ uHat: 3, uNeck: 9, uFace: 0, uMouth: 5, uPlace: 9, uPose: 0, uNoDither: 0 }, { uHat: 14, uNeck: 2, uFace: 5, uMouth: 0, uPlace: 3, uPose: 0, uNoDither: 0 }]) {
    const pp = Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, settle(v, f)])), c = document.createElement('canvas'); let t = performance.now(); const P = E.createPortrait(c, pp, 160); console.log('compile', performance.now() - t | 0)
    for (let i = 0; i < 4; i++) { const v = D.uniforms({ u: f, light: ['Lamplight', 'Neon', 'Moonlight', 'Darkroom'][i] }); v.uWh = E.whiskers(v, 160); t = performance.now(); P.draw(v); const b = new Uint8Array(4); P.gl.readPixels(0, 0, 1, 1, 6408, 5121, b); console.log('draw', performance.now() - t | 0) }
  }
}, { parts }); await R.close()
