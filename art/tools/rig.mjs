// Headless rig: serves art/ to a WebGL2 page and hands back pixels.
import { createServer } from 'node:http'
import { readFileSync, existsSync } from 'node:fs'
import { createRequire } from 'node:module'
const root = new URL('../', import.meta.url).pathname
const { chromium } = createRequire(import.meta.url)('playwright')
export async function rig() {
  const srv = createServer((q, r) => {
    const f = root + decodeURIComponent(q.url.split('?')[0]).slice(1)
    if (q.url === '/') return r.setHeader('content-type', 'text/html'), r.end('<!doctype html><canvas></canvas>')
    if (!existsSync(f)) return (r.statusCode = 404), r.end()
    r.setHeader('content-type', f.endsWith('js') ? 'text/javascript' : 'text/plain'); r.end(readFileSync(f))
  }).listen(0)
  const url = `http://127.0.0.1:${srv.address().port}/`
  const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
  return { browser, url, close: async () => { await browser.close(); srv.close() } }
}
