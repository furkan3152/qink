// Writes the name and the cat as files: brand/name.svg, name.png, avatar.png, the X profile picture and the site's icons. Needs Playwright.  node scripts/logo.mjs
import { createRequire } from 'node:module'
import { writeFileSync } from 'node:fs'
import { letters } from '../src/ui/letters.ts'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../../', import.meta.url).pathname, YELLOW = '#ffd21f', INK = '#0d0b18', SIDE = '#b3480f'
const sized = (svg, w, h) => svg.replace('<svg ', `<svg width="${w}" height="${h}" `)
const name = letters({ face: YELLOW, side: SIDE, edge: INK, steps: 24 }); writeFileSync(root + 'brand/name.svg', sized(name, 1402, 544))
const cat = (box, steps = 24) => letters({ only: true, face: INK, side: SIDE, edge: YELLOW, eye: YELLOW, steps, box })
const b = await chromium.launch(), p = await b.newPage()
const take = async (file, w, h, svg, back) => { await p.setViewportSize({ width: w, height: h }); await p.setContent(`<style>body{margin:0${back ? `;background:${back}` : ''}}svg{display:block}</style>${sized(svg, w, h)}`); await p.screenshot({ path: root + file, omitBackground: !back }); console.log(file) }
await take('brand/name.png', 2804, 1088, name); await take('brand/avatar.png', 1000, 1000, cat('-420 -2430 3640 3640'), YELLOW)
await take('brand/x/profile.png', 1000, 1000, cat('-572 -2648 4055 4055'), YELLOW) // X cuts it round, so there is air on every side
await take('site/public/icon-180.png', 180, 180, cat('-230 -2260 3260 3260', 8), YELLOW); await take('site/public/icon.png', 64, 64, letters({ only: true, face: YELLOW, side: YELLOW, edge: INK, steps: 1, box: '-20 -1960 2720 2720' }))
await b.close()
