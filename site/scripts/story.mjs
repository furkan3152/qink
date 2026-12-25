// The three pictures inside the article: the old cat at the closed door, the ink vat, and the first blow on the vault.
//   python scenes/story.py bake 64 door|vat|strike, python scenes/pack.py for each into scenes/bake/story/, then: node scripts/story.mjs [only]
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url).pathname, only = process.argv[2], from = process.env.BAKED || root + 'scenes/bake/story/', wait = ms => new Promise(r => setTimeout(r, ms)), K = 3
const room = (id, lights, rig, over = {}) => ({ id, lights, mix: Object.fromEntries(lights.map(l => [l, 1])), exposure: 1.6, focus: [320, 150], rain: 0, slots: 0, rig: { fill: '42326f', ...rig }, ...over })
// `wear` picks what is compiled into the cat, `dress` its colours, `head` is yaw, pitch and roll
const SHOTS = [
  { file: 'article-1-door.png', wear: { uHat: 9, uNeck: 2, uCoat: 1 }, coat: ['4a4958', '8d8a9a', 'f4f3f0', .3], cloth: ['c4202c', 'f1e4e4'], eyes: 'ff9a2e', head: [-.70, -.02, -.06], gaze: [-.05, .10], lids: [.80, .80, -.16, .1],
    room: room('door', ['moon', 'inside', 'sign', 'lamp', 'amb'], { key: [{ light: 'moon', from: [-.55, .7, .7], color: '9db4ff', power: 1.5 }], rim: [{ light: 'inside', from: [.9, .15, -.5], color: 'ffae3a', power: 2.6 }, { light: 'moon', from: [-.9, .5, -.5], color: '8fb0ff', power: 2 }] }) },
  { file: 'article-2-ink.png', wear: { uHat: 0, uNeck: 0, uCoat: 0, uJob: 2 }, coat: ['05040b', '130f26', 'a48cd6', .9], eyes: 'ffd21f', head: [.40, .08, .10], gaze: [.62, -.12], lids: [1.25, 1.25, 0, 0], arm: { uElb: [.92, -1.22, .62], uPaw: [1.36, -.42, .72], uTail: 2 },
    room: room('vat', ['lamp', 'back', 'cold', 'amb'], { key: [{ light: 'lamp', from: [.30, .95, .45], color: 'ffb050', power: .75 }], rim: [{ light: 'cold', from: [-.9, .4, -.35], color: '8fb0ff', power: 3.4 }, { light: 'back', from: [.6, .3, -.85], color: 'ff8a2a', power: 2.2 }] }, { mix: { lamp: 1.35, back: 1.1, cold: 1.2, amb: 1.7 } }) },
  { file: 'article-3-vault.png', smith: { lift: 0, flash: 1.15 }, eyes: 'ffd21f', head: [.56, .16, .03], gaze: [.35, -.40], lids: [.78, .78, .12, .3],
    room: room('strike', ['lamp', 'cold', 'door', 'hot', 'amb'], { key: [{ light: 'hot', from: [.80, -.30, .55], color: 'ff8a2a', power: 2.2 }, { light: 'lamp', from: [.55, .70, .65], color: 'ffae52', power: 1.3 }], rim: [{ light: 'cold', from: [-.85, .50, -.35], color: '9ab4ff', power: 2.5 }, { light: 'door', from: [.35, .25, -.95], color: 'ffc21f', power: 1.6 }] }, { mix: { lamp: .8, cold: 1, door: .6, hot: .75, amb: .9 } }) },
].filter(s => !only || s.file.includes(only))
const port = 5250, v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: root + 'site', env: { ...process.env, VITE_EVERY_ROOM: '1', VITE_CACHE: `node_modules/.vite-${port}` }, stdio: 'ignore' }), base = `http://localhost:${port}`
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  for (let i = 0; i < 120; i++) { try { await fetch(base); break } catch { await wait(250) } }
  for (const s of SHOTS) {
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log(String(e).slice(0, 900)))
    await p.route('**/rooms/*', r => { const f = new URL(r.request().url()).pathname.split('/').pop(); return f.startsWith(s.room.id) || s.smith ? r.fulfill({ path: from + f.replace('works', s.room.id) }) : r.continue() })
    await p.goto(base + '/ink') // no building there, so the rooms can be changed before one is made
    const url = await p.evaluate(async ({ s, K }) => {
      const { ROOMS } = await import('/src/works/rooms.ts'), { Building } = await import('/src/works/building.ts'), { program, settle, source, parts, BARE } = await import('/src/works/gl.ts'), { L } = await import('/@fs' + s.look)
      const c = document.createElement('canvas'), col = (x, k) => L(x).map(v => v * k); let h, shower
      // the headphones it wore before: dark shell, blue ring, no cord
      const old = t => [['if(m<190.5){al=uTintA*', 'if(m<190.5){al=hx(0x2c3350)*'], ['al=hx(0xe8dcc0)*(.9', 'al=hx(0x3a4672)*(.9'], ['al=hAmet(p,n,hx(0xd5d3d8));em=al*.07;', 'al=hAmet(p,n,hx(0x3a4672));em=(c.x>.14&&c.x<.34)?hx(0x22e4ff)*1.5:vec3(0);'], ['if(g.y<.1){float py', 'if(g.y<-99.){float py']].reduce((s, [a, b]) => { if (!s.includes(a)) throw new Error(a); return s.replace(a, b) }, t)
      if (s.smith) s.room.id = 'works' // the room with the anvil
      ROOMS.splice(0, ROOMS.length, s.room); h = new Building(c); h.onFail = e => { throw e }
      if (s.wear) h.progs.cat = program(h.gl, settle(source('actor', s.wear.uHat ? { hats_a: old(parts.hats_a) } : BARE), { uFace: 0, uMouth: 0, uPose: 1, uJob: 0, ...s.wear }))
      h.resize(640, 300, .5); h.w = c.width = 640; h.h = c.height = 300; h.scale = 1; h.quiet = true; h.start(); const t0 = Date.now()
      while (!h.born || (s.smith && !h.progs.smith.ready())) { if (Date.now() - t0 > 120000) throw new Error('nothing was drawn'); await new Promise(r => setTimeout(r, 200)) }
      h.stop(); Object.assign(h.mind, { tick() {}, look() {}, head: s.head, gaze: s.gaze, lids: s.lids }); h.dead = false; h.slow = 0
      h.dress = { uIrisL: col(s.eyes, 1.15), uIrisR: col(s.eyes, 1.15), uLid: s.lids, ...(s.coat ? { uFurA: L(s.coat[0]), uFurB: L(s.coat[1]), uFurC: L(s.coat[2]), uFurP: [s.coat[3], 1, 1, 0], uCoat: s.wear.uCoat } : {}), ...(s.cloth ? { uTintA: L(s.cloth[0]), uTintB: L(s.cloth[1]) } : {}), ...s.arm }
      if (s.smith) {
        const m = h.smith; Object.assign(m, s.smith, { up: 0 }); m.tick = () => {}; let k = 7, at = [0, 0]; const rnd = () => (k = k * 16807 % 2147483647) / 2147483647
        m.spray = (x, y) => { at = [x, y] }; // one shower with far more sparks than a moving picture can afford
        shower = g => { for (let i = 0; i < 190; i++) { const a = (.03 + .94 * rnd()) * Math.PI, v = 70 + 250 * rnd() ** 1.6, age = .10 + .55 * rnd(), n = 4 + 9 * rnd(); for (let j = 0; j < n; j++) { const t = age - j * .006, x = Math.round(at[0] + Math.cos(a) * v * t * 1.25), y = Math.round(at[1] + Math.sin(a) * v * t - 210 * t * t), heat = 1 - age * 1.15 - j / n * .5; if (t > .02) { g.fillStyle = heat > .62 ? '#fff4dc' : heat > .42 ? '#ffe56b' : heat > .18 ? '#ffb01f' : '#ee6141'; g.fillRect(x, 300 - y, 1, 1) } } } }
        h.quiet = false; h.born = performance.now() - 9999; h.pointer.on = 0;
      }
      h.frame(performance.now() + 100, true); if (s.smith) h.frame(performance.now() + 200, true)
      const f = document.createElement('canvas'); f.width = 640; f.height = 300; const e = f.getContext('2d'); e.drawImage(c, 0, 0); shower?.(e)
      const o = document.createElement('canvas'); o.width = 640 * K; o.height = 300 * K; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(f, 0, 0, o.width, o.height); return o.toDataURL('image/png')
    }, { s: { ...s, look: root + 'art/lib/look.js' }, K })
    writeFileSync(`${root}brand/x/${s.file}`, Buffer.from(url.split(',')[1], 'base64')); console.log(s.file); await p.close()
  }
} finally { v.kill(); await b.close() }
