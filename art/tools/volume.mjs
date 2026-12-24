// Samples the cat's distance field on a grid (for meshing). usage: node tools/volume.mjs '<case json>' out.f32 N
import { rig } from './rig.mjs'
import { writeFileSync } from 'node:fs'
import { parts } from '../lib/parts.node.mjs'
const c = JSON.parse(process.argv[2] || '{}'), out = process.argv[3], N = +(process.argv[4] || 160)
const LO = [-1.9, -3.1, -2.1], HI = [1.9, 1.9, 1.5]
const R = await rig(), page = await R.browser.newPage(); page.on('pageerror', e => console.log(String(e).slice(0, 2000)))
await page.goto(R.url)
const b64 = await page.evaluate(async ({ parts, c, N, LO, HI }) => {
  const E = await import('/lib/engine.js'), D = await import('/lib/look.js')
  const cv = document.createElement('canvas'), slice = { ...parts, portrait: `uniform vec3 uKeyD,uKeyC,uRimD,uRimC,uFillC,uUpC,uBackC;uniform int uPlace;uniform float uSeed;uniform vec2 uRes;uniform vec3 uLo,uHi;uniform float uZ;layout(location=0) out vec4 o0;layout(location=1) out vec4 o1;void main(){vec3 p=mix(uLo,uHi,vec3(gl_FragCoord.xy/uRes,uZ));SH=true;o0=vec4(map(p));o1=o0;}` }
  const P = E.createPortrait(cv, slice, N), gl = P.gl, v = D.uniforms(c), all = new Float32Array(N * N * N), px = new Float32Array(N * N * 4); v.uWh = new Float32Array(48)
  for (let z = 0; z < N; z++) { P.draw({ ...v, uLo: LO, uHi: HI, uZ: (z + .5) / N }); P.bindMain(); gl.readBuffer(gl.COLOR_ATTACHMENT0); gl.readPixels(0, 0, N, N, gl.RGBA, gl.FLOAT, px); for (let i = 0; i < N * N; i++) all[z * N * N + i] = px[i * 4] }
  const u = new Uint8Array(all.buffer); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s)
}, { parts, c, N, LO, HI })
writeFileSync(out, Buffer.from(b64, 'base64')); await R.close(); console.log('ok', N)
