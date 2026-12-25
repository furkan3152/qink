// Takes the banners and the share pictures straight from the rooms. Needs `VITE_EVERY_ROOM=1 npm run dev` on the side and Playwright.
//   node scripts/pictures.mjs [http://localhost:5173]
import { createRequire } from 'node:module'
import { readFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url).pathname, base = process.argv[2] || 'http://localhost:5173', only = process.argv[3]
const cat = n => 'data:image/png;base64,' + readFileSync(`${root}site/public/cats/${n}.png`).toString('base64'), name = 'data:image/svg+xml;base64,' + readFileSync(root + 'brand/name.svg').toString('base64')
// [file, width, height, pixels per pixel, room, where the subject sits (0 to 1), what to change, logo width, logo x, logo y]
const SHOTS = [
  ['brand/banner.png', 2500, 1042, 5, 'canary', .5, { dawn: .85 }], ['brand/banner-phone.png', 1200, 1500, 5, 'cellar', .5, { door: 1 }], ['brand/x/header.png', 1500, 500, 3, 'attic', .62, {}],
  ['site/public/share.png', 1200, 630, 3, 'cellar', .70, { door: 1 }, 470, 34, 26], ['site/public/rooms/still.png', 640, 300, 1, 'attic', .5, {}], ['site/public/fhecat.png', 1200, 630, 3, 'wall', .5, { side: -62 }], ['site/public/works.png', 1200, 600, 2, 'works', .5, { up: 5 }], ['brand/x/post-6-works.png', 1600, 900, 3, 'works', .42, { up: 7 }],
  ['brand/room-attic.png', 1920, 900, 3, 'attic', .5, {}], ['brand/room-wall.png', 1920, 900, 3, 'wall', .5, {}], ['brand/room-press.png', 1920, 900, 3, 'press', .5, {}], ['brand/room-canary.png', 1920, 900, 3, 'canary', .5, {}], ['brand/room-works.png', 1920, 900, 3, 'works', .5, { up: 3 }], ['brand/room-cellar.png', 1920, 900, 3, 'cellar', .5, { door: .6 }],
].filter(s => !only || s[0].includes(only))
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 1280, height: 800 } }); p.on('pageerror', e => console.log(String(e)))
await p.goto(base); await p.waitForFunction(() => window.b && window.b.rooms[0] && window.b.born, null, { timeout: 120000 }); await p.waitForTimeout(6000)
for (const [file, W, H, k, id, aim, change, u, lx, ly] of SHOTS) {
  const room = await p.evaluate(id => window.b.rooms.findIndex((r, i) => r?.room.id === id) >= 0 ? window.b.rooms.findIndex(r => r?.room.id === id) : import('/src/works/rooms.ts').then(m => m.ROOMS.findIndex(r => r.id === id)), id); if (room < 0) throw new Error(`${id} is not in the building. Start the dev server with VITE_EVERY_ROOM=1`)
  await p.evaluate(({ room, change }) => { const h = window.b; h.load(room); h.door = h.doorTo = change.door ?? 0; h.asleep = !!change.asleep; h.smith.up = change.up ?? 0; h.smith.tick = () => {}; h.smith.lift = change.lift ?? 1; h.smith.flash = change.flash ?? 0 }, { room, change })
  await p.waitForFunction(({ room, change }) => { const r = window.b.rooms[room], n = r?.room.door?.length ?? 0; return r && (!change.door || r.doors.filter(Boolean).length === n) && (!change.up || (r.doors[change.up - 1] && window.b.progs.smith?.ready())) && (!['wall', 'press'].includes(r.room.id) || r.slotsOn >= 1 || (window.b.lift = room, false)) }, { room, change }, { timeout: 180000 })
  const url = await p.evaluate(async ({ W, H, k, room, aim, change, logo, lx, ly }) => {
    const h = window.b, w = Math.min(640, Math.ceil(W / k)), hh = Math.min(300, Math.ceil(H / k)), c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.imageSmoothingEnabled = false
    h.resize(w, hh, aim); h.w = h.canvas.width = w; h.h = h.canvas.height = hh; h.scale = 1; h.lift = room; h.slow = 0; Object.assign(h, change); h.quiet = true; h.frame(performance.now(), true); h.quiet = false; g.drawImage(h.canvas, 0, 0, w * k, hh * k)
    if (logo) { const i = new Image(); i.src = logo[0]; await i.decode(); g.imageSmoothingEnabled = true; g.drawImage(i, lx, ly, logo[1], logo[1] * i.height / i.width) } return c.toDataURL('image/png')
  }, { W, H, k, room, aim, change, logo: u ? [name, u] : null, lx, ly })
  const { writeFileSync } = await import('node:fs'); writeFileSync(root + file, Buffer.from(url.split(',')[1], 'base64')); console.log(file)
}
if (!only || 'brand/preview'.includes(only)) for (const [n, f] of ['awake/1110', 'awake/389', 'asleep/2466', 'alarm/1473'].entries()) {
  const url = await p.evaluate(async src => { const i = new Image(); i.src = src; await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 1120; const g = c.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(i, 0, 0, 1120, 1120); return c.toDataURL('image/png') }, cat(f)); (await import('node:fs')).writeFileSync(`${root}brand/preview-${n + 1}.png`, Buffer.from(url.split(',')[1], 'base64'))
}
await b.close()
