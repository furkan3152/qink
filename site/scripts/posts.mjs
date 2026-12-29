// The pictures and loops for the posts after the list: two kings, the lone cat, the vault door, the canary, the pass, the puddle and the drying.
//   node scripts/posts.mjs [only]     writes brand/x/day-*.png and .gif
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url).pathname, only = process.argv[2], want = n => !only || n.includes(only), out = root + 'brand/x/', wait = ms => new Promise(r => setTimeout(r, ms)), FPS = 12
const port = 5270, v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: root + 'site', env: { ...process.env, VITE_EVERY_ROOM: '1', VITE_CACHE: `node_modules/.vite-${port}` }, stdio: 'ignore' }), base = `http://localhost:${port}`
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
const save = (url, file) => writeFileSync(file, Buffer.from(url.split(',')[1], 'base64'))
/** Turns single pictures into a loop. The colours are the ones of the palette, so nothing is mixed. */
async function loop(name, count, shot) {
  const dir = `/tmp/qink-${name}/`; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
  for (let i = 0; i < count; i++) save(await shot(i), `${dir}${String(i).padStart(4, '0')}.png`)
  execFileSync('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', dir + '%04d.png', '-vf', 'split[a][b];[a]palettegen=max_colors=255:stats_mode=full[p];[b][p]paletteuse=dither=none:diff_mode=rectangle', '-loop', '0', out + name + '.gif'])
  console.log(name, count, (statSync(out + name + '.gif').size / 1e6).toFixed(1) + ' MB')
}
const page = async () => { const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log(String(e).slice(0, 900))); await p.goto(base + '/ink'); return p }
/** A page with one room of the building in it. */
async function set(id) {
  const p = await page()
  await p.evaluate(async id => {
    const { ROOMS } = await import('/src/works/rooms.ts'), { Building } = await import('/src/works/building.ts'), room = ROOMS.find(r => r.id === id); ROOMS.splice(0, ROOMS.length, room)
    let k = 77; Math.random = () => (k = k * 16807 % 2147483647) / 2147483647
    const c = document.createElement('canvas'), h = new Building(c); h.onFail = e => { throw e }; h.resize(640, 300, .5); h.w = c.width = 640; h.h = c.height = 300; h.scale = 1; h.start(); const t0 = Date.now(), until = async f => { while (!f()) { if (Date.now() - t0 > 180000) throw new Error('nothing was drawn'); await new Promise(r => setTimeout(r, 200)) } }
    await until(() => h.born && (!room.door || h.rooms[0].doors.filter(Boolean).length === room.door.length)); window.sheets = {}
    if (id === 'press') { await h.hang(0, Array(8).fill('/cats/wet.png')); sheets.wet = h.rooms[0].slots; await h.hang(0, [2896, 1473, 389, 910, 1110, 640, 2466, 2074].map(n => `/cats/awake/${n}.png`)); sheets.dry = h.rooms[0].slots; await until(() => h.rooms[0].slotsOn > .98) }
    h.stop(); h.dead = false; h.born = -99999; h.pace = () => {}; h.last = 0; h.quiet = false; h.pointer.on = 0; Object.assign(window, { h, c })
    const f = document.createElement('canvas'), g = f.getContext('2d'); Object.assign(window, { f, g })
    /** One picture, cut to size and enlarged without smoothing. */
    window.shoot = (t, [x, y, w, hh], z = 2) => { h.slow = 0; h.tier = 0; h.frame(t * 1000, true); if (f.width !== w * z || f.height !== hh * z) { f.width = w * z; f.height = hh * z } g.imageSmoothingEnabled = false; g.drawImage(c, x, y, w, hh, 0, 0, w * z, hh * z); return f }
    const F = "'Sofia Sans Extra Condensed Variable'"; await document.fonts.load(`900 99px ${F}`)
    /** Words on a strip of paper with a torn edge. */
    window.strip = (text, x, y, size, back, ink, wide) => { g.save(); g.font = `900 ${size}px ${F}`; const w = wide ?? g.measureText(text).width + size * .64, h = size * 1.28, e = Math.round(size / 11); g.translate(x, y); g.fillStyle = 'rgba(5,4,12,1)'; g.fillRect(e, e * 1.4, w, h); g.fillStyle = back; g.fillRect(0, e, w, h - 2 * e); for (let i = 0; i < w - e; i += e * 3) { g.fillRect(i, 0, e * 2, e); g.fillRect(i, h - e, e * 2, e) } g.fillStyle = ink; g.textAlign = 'center'; g.fillText(text, w / 2, h / 2 + size * .345); g.restore() }
  }, id); return p
}
try {
  for (let i = 0; i < 160; i++) { try { await fetch(base); break } catch { await wait(250) } }
  if (want('day-04')) { const p = await page(); save(await p.evaluate(async () => {
    const at = n => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = `/cats/awake/${n}.png` }), c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1920; c.height = 960; g.imageSmoothingEnabled = false
    g.drawImage(await at(2896), 0, 0, 960, 960); g.drawImage(await at(1473), 960, 0, 960, 960); g.fillStyle = '#0d0b18'; g.fillRect(954, 0, 12, 960); return c.toDataURL()
  }), out + 'day-04-kings.png'); await p.close(); console.log('day-04') }
  if (want('day-05')) { const p = await page(); save(await p.evaluate(async () => {
    const i = new Image(); i.src = '/cats/awake/1110.png'; await i.decode(); const c = document.createElement('canvas'), g = c.getContext('2d'); c.width = 1920; c.height = 1080; g.imageSmoothingEnabled = false; g.drawImage(i, 0, 20, 160, 90, 0, 0, 1920, 1080); return c.toDataURL()
  }), out + 'day-05-lone.png'); await p.close(); console.log('day-05') }
  if (want('day-06')) { const p = await set('cellar'); await loop('day-06-vault', 78, i => p.evaluate(i => {
    const t = i / 12, e = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }, door = e((t - .7) / 2) - e((t - 5) / 1.2), M = h.mind; h.door = h.doorTo = door; M.tick = () => {}; M.look = () => {}
    const s = e((t - .5) / .4) - e((t - 5.9) / .5), shut = t > 3.7 && t < 3.86; M.head = [.05 + .5 * s, .02 - .04 * s, 0]; M.gaze = [.6 * s, .1 * s]; M.lids = shut ? [0, 0, .04, 0] : [1.05 + .2 * door, 1.05 + .2 * door, .04, 0]; M.tail = .14 * Math.sin(t * 2 * Math.PI / 3.25); return shoot(10 + t, [56, 0, 528, 297]).toDataURL()
  }, i)); await p.close() }
  if (want('day-07')) { const p = await set('canary'); await p.evaluate(() => { h.rest = 1e9; h.song = 1; for (let i = 0; i < 24; i++) shoot(8 + i / 12, [56, 0, 528, 297]) }); await loop('day-07-canary', 84, i => p.evaluate(i => { h.rest = 1e9; h.song = 1; h.alarm = i >= 40; return shoot(10 + i / 12, [56, 0, 528, 297]).toDataURL() }, i)); await p.close() }
  if (want('day-08')) { const p = await set('works'); save(await p.evaluate(async () => {
    const { drawPass } = await import('/src/list/card.ts'), { press } = await import('/src/list/seal.ts'), pass = document.createElement('canvas'); await drawPass(pass, await press('your_name'))
    Object.assign(h.mind, { tick() {}, look() {}, head: [.4, .1, .03], gaze: [.3, -.3], lids: [1, 1, 0, 0] }); h.smith.break = 9; h.smith.up = 5; shoot(12, [112, 14, 480, 270], 4); g.fillStyle = 'rgba(9,7,20,.18)'; g.fillRect(0, 0, f.width, f.height)
    // only the ticket is taken from the picture of the pass, not the room behind it
    g.translate(1330, 700); g.rotate(-.05); g.scale(.72, .72); g.fillStyle = 'rgba(5,4,12,.6)'; g.fillRect(-660, -318, 1352, 700); g.rotate(-.018); g.beginPath(); g.rect(-676, -350, 1352, 700); g.clip(); g.rotate(.018); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(pass, -800, -450); return f.toDataURL()
  }), out + 'day-08-pass.png'); await p.close(); console.log('day-08') }
  if (want('day-09')) {
    // the puddle of tools/wet.mjs, set in motion: it lies flat, a head comes up, it blinks, a drop falls, it sinks again
    const { rig } = await import('../../art/tools/rig.mjs'), { parts } = await import('../../art/lib/parts.node.mjs'), R = await rig(), p = await R.browser.newPage(); p.on('pageerror', e => console.log(String(e).slice(0, 900))); await p.goto(R.url); let w = parts.wet
    for (const [a, z] of [['const vec3 EL=vec3(-.43,.66,.46),ER=vec3(.43,.66,.46);', 'uniform vec4 uGo;\n#define EL vec3(-.43,.66+uGo.x,.46)\n#define ER vec3(.43,.66+uGo.x,.46)\n'], ['const float R=.34;', 'const float R=.34;'], ['ell(p-vec3(0,.26,-.02)', 'ell(p-vec3(0,.26+uGo.x,-.02)'], ['e=p-vec3(s*.66,.98,-.14)', 'e=p-vec3(s*.66,.98+uGo.x,-.14)'], ['p-vec3(.02,1.86,-.05)', 'p-vec3(.02,uGo.z,-.05)'], ['(.335-q.y', '(uGo.y-q.y'], ['sin(r*15.)', 'sin(r*15.-uGo.w)']]) { if (!w.includes(a)) throw new Error(a); w = w.replace(a, z) }
    await p.evaluate(async ({ parts, w }) => {
      const E = await import('/lib/engine.js'), { LIGHTS } = await import('/lib/look.js'), S = 288, W = 288, H = 162, c = document.createElement('canvas'), P = E.createPortrait(c, { ...parts, cat: '', portrait: w }, S), f = document.createElement('canvas'), g = f.getContext('2d'); f.width = W * 4; f.height = H * 4
      window.wet = go => { P.draw({ ...LIGHTS.Lamplight, uKeyD: [-.55, 1, .35], uKeyC: [2.3, 1.9, 1.35], uRimD: [.7, .35, -.8], uRimC: [.55, .5, 1.6], uFillC: [.16, .12, .30], uExp: 1.35, uSS: 2, uTime: 0, uWh: new Float32Array(48), uGo: go }); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 66, W, H, 0, 0, W * 4, H * 4); return f.toDataURL() }
    }, { parts, w })
    const N = 72, e = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }
    await loop('day-09-wet', N, i => { const t = i / FPS, up = e((t - .6) / 1.3) - e((t - 4.9) / .9), bob = .03 * Math.sin(t * 2 * Math.PI / 3) * up, blink = (t > 2.6 && t < 2.76) || (t > 3.9 && t < 4.06) || (t > 4.14 && t < 4.3), drop = t < .5 ? 3.4 - 12 * t * t : t > 5.6 ? 3.4 : -2; return p.evaluate(go => wet(go), [-1.25 * (1 - up) + bob, blink ? -.42 : .335 + .1 * (1 - up), drop, i / N * 2 * Math.PI * 3]) }); await R.close()
  }
  if (want('day-10')) { const p = await set('press'); await loop('day-10-drying', 104, i => p.evaluate(i => {
    const n = Math.max(0, 60 - Math.max(0, i - 4)), dry = i >= 68; h.rooms[0].slots = dry ? sheets.dry : sheets.wet; shoot(10 + i / 12, [56, 0, 528, 297]); if (i === 68) { g.fillStyle = '#fff3c4'; g.fillRect(0, 0, f.width, f.height) } else if (!dry) { strip(String(n), 40, 384, 128, '#ffd21f', '#0d0b18', 170); strip(n === 1 ? 'block to go' : 'blocks to go', 222, 470, 60, '#0d0b18', '#ffd21f', 270) } else strip('Dry', 40, 384, 128, '#ffd21f', '#0d0b18', 210); return f.toDataURL()
  }, i)); await p.close() }
} finally { v.kill(); await b.close() }
