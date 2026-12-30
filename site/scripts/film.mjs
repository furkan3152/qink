// The film for the night shift, and the pictures the list needs. Rooms come from scenes/machine.py and scenes/story.py, baked and packed first.
//   BAKED=<folder with the packed rooms> node scripts/film.mjs stills | film [first last] | one <second> <file> | play <cues.json> <folder> | ride <cues.json> <folder>
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url).pathname, [mode = 'film', a1, a2] = process.argv.slice(2), from = process.env.BAKED || root + 'scenes/bake/story/', out = process.env.FRAMES || '/tmp/qink-film/', wait = ms => new Promise(r => setTimeout(r, ms)), FPS = 24
const port = 5260, v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: root + 'site', env: { ...process.env, VITE_EVERY_ROOM: '1', VITE_CACHE: `node_modules/.vite-${port}` }, stdio: 'ignore' }), base = `http://localhost:${port}`
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
/** Opens a page with one building of its own: `machine`, `works` or `strike`. */
async function set(id) {
  const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log(String(e).slice(0, 900)))
  await p.route('**/rooms/*', r => { const f = new URL(r.request().url()).pathname.split('/').pop(); return id === 'machine' && f.startsWith('machine') ? r.fulfill({ path: from + f }) : id === 'strike' && /^works[-.]/.test(f) ? r.fulfill({ path: from + f.replace('works', 'strike') }) : r.continue() }); await p.route('**/src/works/gl.ts*', async r => { const a = await r.fetch(); return r.fulfill({ response: a, body: (await a.text()).replace(/^const known = .*$/m, 'const known = {}') }) }); await p.goto(base + '/ink')
  await p.evaluate(async id => {
    const { ROOMS } = await import('/src/works/rooms.ts'), { Building } = await import('/src/works/building.ts'), all = [...ROOMS]
    const machine = { id: 'machine', lights: ['gold', 'cold', 'core', 'ledA', 'ledB'], mix: { gold: 1, cold: 1.25, core: 1, ledA: 1, ledB: 1 }, exposure: 1.6, focus: [330, 150], rain: 0, slots: 0, rig: { fill: '42326f', key: [{ light: 'gold', from: [0, 1, 0], color: 'ffb050', power: 1 }], rim: [{ light: 'cold', from: [0, 1, 0], color: '9db4ff', power: 1 }] } }
    const works = all.find(r => r.id === 'works'), room = id === 'machine' ? machine : id === 'works' ? works : id === 'strike' ? { ...works, door: [], mix: { lamp: .8, cold: 1, door: .6, hot: .75, amb: .9 }, focus: [320, 150] } : all.find(r => r.id === id); ROOMS.splice(0, ROOMS.length, room)
    let k = 77; Math.random = () => (k = k * 16807 % 2147483647) / 2147483647
    const c = document.createElement('canvas'), h = new Building(c); h.onFail = e => { throw e }; h.resize(640, 300, .5); h.w = c.width = 640; h.h = c.height = 300; h.scale = 1; h.start(); const t0 = Date.now()
    while (!h.born || (room.door && (!h.progs.smith.ready() || h.rooms[0].doors.filter(Boolean).length < room.door.length))) { if (Date.now() - t0 > 180000) throw new Error('nothing was drawn'); await new Promise(r => setTimeout(r, 200)) }
    h.stop(); h.dead = false; h.born = -99999; h.pace = () => {}; h.last = 0; h.quiet = false; h.pointer.on = 0; h.smith.break = .15; window.h = h; window.c = c; const M = h.mind; M.tick = () => {}; M.look = () => {}
    /** One picture of the room. `o` may hold light levels, head, gaze and lids. */
    window.shoot = (t, o = {}) => { h.slow = 0; h.tier = 0; for (const [n, v] of Object.entries(o.dim ?? {})) { h.dim[n] = v; h.mood[n] = v } M.head = o.head ?? [0, 0, 0]; M.gaze = o.gaze ?? [0, 0]; M.lids = o.lids ?? [1, 1, 0, 0]; if (o.up !== undefined) h.smith.up = o.up; if (o.rest) { h.smith.break = 9; h.smith.lift = .0 } h.frame(t * 1000, true); return c }
  }, id); return p
}
const webp = (png, file, w, h, box, q = 86) => { writeFileSync('/tmp/qink-s.png', Buffer.from(png.split(',')[1], 'base64')); execFileSync('python3', ['-c', `from PIL import Image\ni=Image.open('/tmp/qink-s.png').convert('RGB').crop((${box}))\ni=i.resize((${w},${h}),Image.NEAREST)\ni.save('${file}'${file.endsWith('webp') ? `,'WEBP',quality=${q},method=6` : ',optimize=True'})`]); console.log(file) }

// ---------------------------------------------------------------- the script: [seconds, set, words, how the camera moves over the room, what happens]
const SHOTS = [
  { len: 2.9, set: 'machine', say: 'Two things are being built tonight.', pan: [[212, 14], [212, 14]], beside: 'strike' },
  { len: 3.1, set: 'machine', say: 'One is a machine that works out keys.', pan: [[0, 30], [22, 30]], locks: true },
  { len: 3.2, set: 'works', say: 'The other is a vault. A cat is building it.', pan: [[30, 20], [74, 20]], up: 1 },
  { len: 2.5, set: 'strike', pan: [[90, 18], [102, 18]], hit: true },
  { len: 2.3, set: 'machine', say: 'The machine never sleeps.', pan: [[214, 128], [214, 140]], fast: true, zoom: 2 },
  { len: 2.9, set: 'strike', say: 'The cat does.', pan: [[88, 18], [82, 18]], sleep: true },
  { len: 2.75, set: 'card', say: '' },
  { len: 3.6, set: 'works', pan: [[88, 22], [88, 22]], sleep: true, end: true },
], TOTAL = SHOTS.reduce((s, x) => s + x.len, 0)
const FACE = { head: [.40, .10, .03], gaze: [.30, -.32], lids: [.92, .92, .1, .1] }

try {
  for (let i = 0; i < 160; i++) { try { await fetch(base); break } catch { await wait(250) } }
  if (mode === 'stills') {
    const url = (p, t, o) => p.evaluate(({ t, o }) => shoot(t, o).toDataURL('image/png'), { t, o })
    let p = await set('machine'), u = await url(p, 5, {}); webp(u, root + 'site/public/machine.webp', 480, 288, '110,6,590,294', 88); await p.close()
    p = await set('strike'); u = await url(p, 1, { ...FACE, dim: { lamp: .55, hot: .7, cold: .8 }, rest: true }); webp(u, root + 'site/public/pass.webp', 400, 225, '120,40,520,265', 80); await p.close()
    p = await set('works'); u = await url(p, 1, { up: 5, rest: true, gaze: [0, 0] }); webp(u, root + 'site/public/rooms/still-works.webp', 640, 300, '0,0,640,300', 80); webp(u, root + 'site/public/shift.png', 1200, 630, '64,0,635,300'); await p.close()
    p = await set('attic'); await wait(1500); u = await url(p, 9, {}); webp(u, root + 'site/public/rooms/still-attic.webp', 640, 300, '0,0,640,300', 80)
  } else if (mode === 'play') { // the cat at the anvil, moved picture by picture: where the hammer is, when it lands, where she looks
    const cues = JSON.parse(readFileSync(a1, 'utf8')), p = await set('strike'); mkdirSync(a2, { recursive: true })
    await p.evaluate(() => { const S = h.smith; S.break = 9; S.tick = dt => { for (const s of S.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 420 * dt; s.k -= dt * s.fade } S.sparks = S.sparks.filter(s => s.k > 0); S.lift = window.cue.lift; S.flash = window.cue.flash; if (window.cue.hit) S.fresh = 24 } })
    for (const [i, cue] of cues.entries()) { const u = await p.evaluate(cue => { window.cue = cue; return shoot(cue.t, cue).toDataURL('image/png') }, cue); writeFileSync(`${a2}/${String(i).padStart(4, '0')}.png`, Buffer.from(u.split(',')[1], 'base64')) }
  } else if (mode === 'ride') { // the whole house, seen from a lift: how far down it is, how far the vault door is open, what she does
    const cues = JSON.parse(readFileSync(a1, 'utf8')), p = await b.newPage({ viewport: { width: 1280, height: 800 } }); mkdirSync(a2, { recursive: true }); p.on('pageerror', e => console.log(String(e).slice(0, 900))); await p.goto(base + '/ink')
    await p.evaluate(async () => {
      const { ROOMS } = await import('/src/works/rooms.ts'), { Building } = await import('/src/works/building.ts'), all = [...ROOMS]; ROOMS.splice(0, ROOMS.length, ...['attic', 'press', 'canary', 'cellar'].map(n => all.find(r => r.id === n)))
      let k = 77; Math.random = () => (k = k * 16807 % 2147483647) / 2147483647
      const c = document.createElement('canvas'), h = new Building(c); h.onFail = e => { throw e }; h.resize(640, 300, .5); h.w = c.width = 640; h.h = c.height = 300; h.scale = 1; h.start(); const t0 = Date.now(), until = async f => { while (!f()) { if (Date.now() - t0 > 240000) throw new Error('nothing was drawn'); await new Promise(r => setTimeout(r, 200)) } }
      await until(() => h.born); for (let i = 0; i < 4; i++) { h.lift = i; await until(() => h.rooms[i] && h.rooms[i].doors.filter(Boolean).length === (ROOMS[i].door?.length ?? 0)) } h.lift = 1; await h.hang(1, [2896, 1473, 389, 910, 1110, 640, 2466, 2074].map(n => `/cats/awake/${n}.png`)); await until(() => h.rooms[1].slotsOn > .98)
      h.stop(); h.dead = false; h.born = -99999; h.pace = () => {}; h.last = 0; h.quiet = false; h.pointer.on = 0; const M = h.mind; M.tick = () => {}; M.look = () => {}
      window.ride = q => { h.slow = 0; h.tier = 0; h.lift = q.lift; h.door = h.doorTo = q.door; M.head = q.head; M.gaze = q.gaze; M.lids = q.lids; M.tail = q.tail ?? 0; h.rest = 1e9; h.song = 1; h.frame(q.t * 1000, true); return c.toDataURL('image/png') }
    }); for (const [i, q] of cues.entries()) writeFileSync(`${a2}/${String(i).padStart(4, '0')}.png`, Buffer.from((await p.evaluate(q => ride(q), q)).split(',')[1], 'base64'))
  } else {
    mkdirSync(out, { recursive: true }); const sets = {}, t0 = mode === 'one' ? Math.round(Number(a1) * FPS) / FPS : Number(a1 ?? 0), t1 = mode === 'one' ? t0 + .5 / FPS : Number(a2 ?? TOTAL); let start = 0, n = 0
    for (const s of SHOTS) {
      const frames = Math.round(s.len * FPS); if (start < t1 && start + s.len > t0) {
        const p = sets[s.set] ??= await set(s.set === 'card' ? 'machine' : s.set); if (s.beside) sets[s.beside] ??= await set(s.beside)
        await p.evaluate(async ({ s, FACE, root }) => {
          const { letters } = await import('/src/ui/letters.ts'), W = 1920, H = 1080, K = 4, f = document.createElement('canvas'); f.width = W; f.height = H; const g = f.getContext('2d'); window.film = f
          const F = "'Sofia Sans Extra Condensed Variable'"; await document.fonts.load(`900 99px ${F}`); await document.fonts.load(`700 40px 'Sofia Sans Condensed Variable'`); const ease = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }, INK = '#0d0b18', PAPER = '#ffd21f'
          const mark = (face, side, edge) => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.src = 'data:image/svg+xml,' + encodeURIComponent(letters({ face, side, edge, eye: edge, steps: 20 }).replace('<svg ', '<svg width="1402" height="544" ')) }), logo = await mark(PAPER, '#b3480f', INK)
          /** Words on a strip of yellow stock with a torn edge. It is slapped on, and stays. */
          const strip = (text, t) => { if (!text || t < .22) return; const k = Math.min(1, (t - .22) / .125), z = k < .34 ? 1.14 : k < .67 ? .985 : 1, size = 132; g.save(); g.font = `900 ${size}px ${F}`; const w = g.measureText(text).width + 84, h = 168, x = 72, y = H - 72 - h; g.translate(x + w / 2, y + h / 2); g.scale(z, z); g.rotate(-.008); g.fillStyle = 'rgba(5,4,12,.55)'; g.fillRect(-w / 2 + 12, -h / 2 + 14, w, h); g.fillStyle = PAPER; g.fillRect(-w / 2, -h / 2 + 8, w, h - 16); for (let i = 0; i < w - 8; i += 24) { g.fillRect(-w / 2 + i, -h / 2, 16, 8); g.fillRect(-w / 2 + i, h / 2 - 8, 16, 8) } g.fillStyle = INK; g.textBaseline = 'alphabetic'; g.fillText(text, -w / 2 + 42, 45); g.restore() }
          const strip2 = (text, x, y, size, back, ink, t) => { g.save(); g.font = `900 ${size}px ${F}`; const w = 840, h = size * 1.32, z = t < .05 ? 1.1 : t < .09 ? .985 : 1; g.translate(x + w / 2, y + h / 2); g.scale(z, z); g.rotate(-.008); g.fillStyle = back; g.fillRect(-w / 2, -h / 2 + 8, w, h - 16); for (let i = 0; i < w - 8; i += 24) { g.fillRect(-w / 2 + i, -h / 2, 16, 8); g.fillRect(-w / 2 + i, h / 2 - 8, 16, 8) } g.fillStyle = ink; g.textAlign = 'center'; g.fillText(text, 0, size * .34, w - 50); g.restore() }
          const show = (c, x, y, z = 1) => { g.imageSmoothingEnabled = false; g.drawImage(c, Math.round(x), Math.round(y), W / K / z, H / K / z, 0, 0, W, H) }
          if (s.set === 'card') {
            const { drawPass } = await import('/src/list/card.ts'), { press } = await import('/src/list/seal.ts'), pass = document.createElement('canvas'), blank = document.createElement('canvas'); const p = await press('your_name'); p.seal = '7F3A91C4'; await drawPass(pass, p); await drawPass(blank, { ...p, sig: btoa('\0'.repeat(8192)) })
            window.play = t => { // the pass comes down, the seal is pressed row by row, then the camera leaves it
              const z = t < .13 ? 1.12 : t < .2 ? .99 : 1; g.fillStyle = INK; g.fillRect(0, 0, W, H); g.save(); g.translate(W / 2, H / 2); g.scale(z * 1.2, z * 1.2); g.imageSmoothingEnabled = true; g.drawImage(blank, -800, -450); const k = Math.round(ease((t - .5) / 1.3) * 32) / 32; if (k > 0) { g.beginPath(); g.rect(-800, -450, 1600, 460 + k * 285 - 80); g.clip(); g.drawImage(pass, -800, -450) } g.restore()
            }
          } else window.play = (t, at, side) => {
            const [a, z] = s.pan, k = ease(t / s.len), x = a[0] + (z[0] - a[0]) * k, y = a[1] + (z[1] - a[1]) * k, o = {}
            if (s.set === 'machine') { const v = s.fast ? 2.2 : 1, sq = (f, p) => (Math.sin(at * f * v + p) > 0 ? 1.25 : .35); o.dim = { core: .8 + .5 * Math.sin(at * 7 * v) ** 2, ledA: sq(9, 0) * .6 + sq(23, 1) * .4, ledB: sq(11, 2) * .6 + sq(19, 0) * .4, gold: .94 + .06 * Math.sin(at * 2) } }
            if (s.set === 'works') { Object.assign(o, FACE, { gaze: [.3, -.3] }); if (t < .1) { h.smith.up = 1; h.smith.break = 0 } }
            if (s.hit) { Object.assign(o, FACE); if (t < .06) h.smith.break = 0; h.smith.asked = t < 1.7 ? 3 : 0 }
            if (s.sleep) { const n = t < .5 ? 1 : t < 1 ? .55 : t < 1.18 ? .75 : t < 1.55 ? .3 : 0, d = ease((t - .5) / 1.2); o.rest = true; o.head = [.40 - .1 * d, .10 + .30 * d + .025 * Math.sin(t * 2.4), .03 + .14 * d]; o.gaze = [.1, -.3]; o.lids = [n, n, .05, 0]; o.dim = { hot: 1 - .5 * d } }
            if (s.end) { const n = 0; o.head = [.12, .40 + .025 * Math.sin(t * 2.4), .15]; o.lids = [n, n, .05, 0]; o.gaze = [0, -.3]; o.dim = { hot: .35, lamp: .45 } }
            show(shoot(at, o), x, y, s.zoom)
            if (side) { // the cat's half of the picture, torn off along the middle; it slides in on the first beat
              const e = t < .1 ? 90 : t < .16 ? -14 : 0; g.save(); g.beginPath(); g.moveTo(W, 0); g.lineTo(1040 + e, 0); for (let q = 0; q < H; q += 24) { const m = 1040 + e - q * .16; g.lineTo(m, q); g.lineTo(m - 14, q); g.lineTo(m - 14, q + 12); g.lineTo(m, q + 12) } g.lineTo(870 + e, H); g.lineTo(W, H); g.closePath(); g.save(); g.clip(); g.imageSmoothingEnabled = false; g.drawImage(side, 0, 18, 480, 270, 750 + e, 0, W, H); g.restore(); g.strokeStyle = PAPER; g.lineWidth = 16; g.stroke(); g.restore() }
            if (s.end) { g.fillStyle = 'rgba(9,7,20,.38)'; g.fillRect(0, 0, W, H); const e = t - .25, w = e < .08 ? 800 : e < .14 ? 706 : 716; if (e > 0) g.drawImage(logo, 1120 - (w - 716) / 2, 110, w, w * 544 / 1402); if (e > .4) strip2('Night shift wanted', 1016, 470, 128, PAPER, INK, e - .4); if (e > .8) strip2('3,333 post-quantum cats, on Ink', 1016, 660, 68, INK, PAPER, e - .8) }
            if (s.locks) [[0, 1.05], [1, 1.45], [2, 1.85], [3, 2.25]].forEach(([i, when]) => { if (t < when) return; const L = window.LOCKS[i]; g.fillStyle = t - when < .09 ? '#ffffff' : '#ee4a3a'; const px = (L[0] - Math.round(x)) * K, py = (L[1] - Math.round(y)) * K; g.fillRect(px - 8, py - 16, 16, 32); if (t - when < .18) { g.globalAlpha = .35; g.fillRect(px - 44, py - 52, 88, 104); g.globalAlpha = 1 } })
            strip(s.say, t)
          }
        }, { s, FACE, root }); if (s.locks) await p.evaluate(l => { window.LOCKS = l }, JSON.parse(process.env.LOCKS || '[[122,224],[156,224],[189,224],[223,224]]'))
        for (let i = 0; i < frames; i++) { const at = start + i / FPS; if (at < t0 - (s.set === 'works' || s.set === 'strike' ? 9 : 0) || at >= t1) continue; const half = s.beside && await sets[s.beside].evaluate(({ t, at, FACE }) => { if (t < .03) h.smith.break = 0; h.smith.asked = 3; return shoot(at, { ...FACE }).toDataURL() }, { t: i / FPS, at, FACE }); const url = await p.evaluate(async ({ t, at, need, half }) => { let side; if (half) { side = new Image(); side.src = half; await side.decode() } play(t, at, side); return need ? film.toDataURL('image/jpeg', .96) : '' }, { t: i / FPS, at, half, need: at >= t0 - 1e-6 }); if (url) writeFileSync(mode === 'one' ? a2 : `${out}${String(Math.round(at * FPS)).padStart(4, '0')}.jpg`, Buffer.from(url.split(',')[1], 'base64')); n++ } console.log(s.set, start.toFixed(2), n)
      } start = Math.round((start + s.len) * FPS) / FPS
    }
  }
} finally { v.kill(); await b.close() }
