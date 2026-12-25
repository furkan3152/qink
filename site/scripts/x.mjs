// Takes the pictures for X: article cover, a second header and the posters for posts (the header and the profile picture come from pictures.mjs and logo.mjs). The sets are baked wider than a room, so each gets its own dev server.
//   python scenes/wall.py bake 96 cover|header, python scenes/pack.py for each into scenes/bake/x/<name>/, then: node scripts/x.mjs [only]
import { createRequire } from 'node:module'
import { spawn } from 'node:child_process'
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url).pathname, only = process.argv[2], from = process.env.BAKED || root + 'scenes/bake/x/', wait = ms => new Promise(r => setTimeout(r, ms))
const lamp = (id, over = {}) => ({ id, lights: ['lamp', 'moon', 'old', 'amb'], mix: { lamp: 1, moon: 1, old: 1, amb: 1 }, exposure: 1.6, focus: [320, 150], rain: 0, slots: 8, rig: { key: [{ light: 'lamp', from: [.6, .75, .6], color: 'ffb85a', power: 1.5 }], fill: '42326f', rim: [{ light: 'moon', from: [-.9, .4, -.45], color: '8fa6ff', power: 2.2 }, { light: 'old', from: [-.85, -.45, .2], color: '22d8ff', power: .8 }] }, ...over })
const SHOTS = [
  { file: 'header-2.png', dir: 'header', id: 'wall_header', w: 750, h: 250, k: 2, cats: [1473, 640, 2466, 910, 2074, 1110, 389, 1810, 696, 2446, 3144, 547], look: [-.55, -.25], room: lamp('wall_header', { rig: { key: [{ light: 'lamp', from: [.5, .8, .5], color: 'ffb85a', power: 1.6 }], fill: '42326f', rim: [{ light: 'moon', from: [-.9, .4, -.45], color: '8fa6ff', power: 1.6 }, { light: 'old', from: [.9, .2, -.4], color: 'ff4f9a', power: 1.6 }] } }) },
  { file: 'article-cover.png', dir: 'cover', id: 'wall_cover', w: 750, h: 300, k: 2, cats: [1110, 1473, 389, 910, 2466, 640, 2074, 1810], look: [-.75, .05], room: lamp('wall_cover') },
].filter(s => !only || s.file.includes(only))
// The posters for posts. One thing on each: a few big words, one line, one print. Number 6 is a room and comes from pictures.mjs.
const POSTS = [
  { file: 'post-1-name', title: 'FheCat is now Q!NK', line: 'We kept the cats and changed the lock.', foot: '3,333 cats made of ink, on Ink', picture: '/cats/awake/402.png' },
  { file: 'post-2-vault', title: 'One cat opens one vault', line: 'It listens to 24 words, not to your wallet.', foot: 'The vault is being built', picture: '/cats/asleep/389.png' },
  { file: 'post-3-twin', title: 'Everybody has a twin. Not me.', line: '1,666 pairs came off the press. Then this one.', foot: 'Print 1110 of 3,333', picture: '/cats/awake/1110.png' },
  { file: 'post-4-canary', title: 'If it stops singing', line: 'all 3,333 pictures turn red, for good.', foot: 'It means wallet signatures are broken', picture: '/cats/alarm/389.png', red: true },
  { file: 'post-5-wet', title: 'Not dry yet', line: 'No mint date. No mint link either.', foot: 'If somebody sends you one, it is not ours', picture: '/cats/wet.png' },
].filter(s => !only || s.file.includes(only))
mkdirSync(root + 'brand/x', { recursive: true }); const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
for (const [n, s] of SHOTS.entries()) {
  const port = 5230 + n, v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: root + 'site', env: { ...process.env, VITE_FRAME: `${s.w}x${s.h}`, VITE_CACHE: `node_modules/.vite-${port}` }, stdio: 'ignore' }), base = `http://localhost:${port}`
  try {
    for (let i = 0; i < 120; i++) { try { await fetch(base); break } catch { await wait(250) } }
    const p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log(String(e).slice(0, 500)))
    await p.route('**/rooms/*', r => { const f = `${from}${s.dir}/${new URL(r.request().url()).pathname.split('/').pop()}`; return existsSync(f) ? r.fulfill({ path: f }) : r.continue() })
    await p.goto(base + '/ink'); // no building there, so the rooms can be changed before one is made
    const url = await p.evaluate(async ({ s, over }) => {
      const { ROOMS } = await import('/src/works/rooms.ts'), { Building } = await import('/src/works/building.ts'); ROOMS.splice(0, ROOMS.length, s.room); const c = document.createElement('canvas'), h = new Building(c); h.onFail = e => { throw e }; window.b = h
      if (s.cats.length) void h.hang(0, s.cats.map(n => `/cats/awake/${n}.png`)); h.resize(s.w, s.h, .5); h.w = c.width = s.w; h.h = c.height = s.h; h.scale = 1; h.quiet = true; h.start(); const t0 = Date.now()
      while (!h.born || (s.cats.length && !h.rooms[0]?.slotsOn)) { if (Date.now() - t0 > 90000) throw new Error('nothing was drawn'); await new Promise(r => setTimeout(r, 200)) }
      h.stop(); h.mind.look = () => {}; Object.assign(h.mind, { tick() {} }); h.mind.head = [...(over?.head ?? [s.look[0] * .55, s.look[1] * .4, 0])]; h.mind.gaze = s.look; h.dead = false; h.slow = 0; h.frame(performance.now() + 100, true)
      const o = document.createElement('canvas'); o.width = s.w * s.k; o.height = s.h * s.k; const g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o.toDataURL('image/png')
    }, { s, over: null })
    writeFileSync(`${root}brand/x/${s.file}`, Buffer.from(url.split(',')[1], 'base64')); console.log(s.file); await p.close()
  } finally { v.kill() }
}
if (POSTS.length) {
  const port = 5240, v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: root + 'site', env: { ...process.env, VITE_CACHE: `node_modules/.vite-${port}` }, stdio: 'ignore' }), base = `http://localhost:${port}`
  try {
    for (let i = 0; i < 120; i++) { try { await fetch(base); break } catch { await wait(250) } }
    const p = await b.newPage(); p.on('pageerror', e => console.log(String(e).slice(0, 500))); await p.goto(base + '/ink')
    for (const s of POSTS) { const url = await p.evaluate(async s => (await (await import('/src/cats/poster.ts')).poster(s)).toDataURL('image/png'), s); writeFileSync(`${root}brand/x/${s.file}.png`, Buffer.from(url.split(',')[1], 'base64')); console.log(s.file) }
  } finally { v.kill() }
}
await b.close()
