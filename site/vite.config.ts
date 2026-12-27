import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const live = Boolean(JSON.parse(readFileSync(new URL('./src/deployed.json', import.meta.url), 'utf8')).cats)
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.RENDER_EXTERNAL_URL || '')

const cats = JSON.parse(readFileSync(new URL('../art/collection.json', import.meta.url), 'utf8')) as { plate: number; name: string }[]

const said = JSON.parse(readFileSync(new URL('./src/pages.json', import.meta.url), 'utf8')) as Record<string, { title: string; about: string; picture?: string }>

// one real file per page: links work on any host, and a shared cat shows that cat
const pages = (dist: string) => {
  const home = readFileSync(`${dist}/index.html`, 'utf8'), put = (path: string, html: string) => { mkdirSync(`${dist}/${path}`, { recursive: true }); writeFileSync(`${dist}/${path}/index.html`, html) }
  const clean = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), first = said['/']
  for (const [path, { title, about, picture }] of Object.entries(said)) if (path !== '/') put(path.slice(1), home.replaceAll(first.title, () => clean(title)).replace(/(name="description" content=")[^"]*/, (_, a) => a + clean(about || first.about)).replace(/(og:description" content=")[^"]*/, (_, a) => a + clean(about || first.about)).replace('/share.png"', `${picture ?? '/share.png'}"`))
  for (const { plate, name } of cats) put(`cats/${plate}`, home.replace('og:title" content="Q!NK, post-quantum cats"', () => `og:title" content="${name === 'Q!NK' ? 'Q!NK, the odd one' : `${name}, Q!NK`}"`).replace('/share.png"', `/cats/awake/${plate}.png"`).replace('summary_large_image', 'summary'))
}

// the rules from vercel.json also travel inside the page, for hosts that do not send them. A page cannot carry frame-ancestors, main.tsx does that part
const rules = (JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as { headers: { headers: { key: string; value: string }[] }[] }).headers[0].headers.find(h => h.key === 'Content-Security-Policy')!.value.replace(/; frame-ancestors [^;]*/, '')
const guard = `<meta http-equiv="Content-Security-Policy" content="${rules}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`

export default defineConfig({
  // search engines stay out until the contracts are on the chain
  plugins: [react(), { name: 'head', transformIndexHtml: (html: string, { server }: { server?: unknown }) => html.replace('<meta charset="utf-8">', m => (server ? m : `${m}\n${guard}`)).replace('%SITE%', host).replace('</head>', live ? '</head>' : '<meta name="robots" content="noindex">\n</head>') }, { name: 'pages', writeBundle: ({ dir }) => pages(dir!) }],
  cacheDir: process.env.VITE_CACHE || 'node_modules/.vite', // the rehearsal runs two servers next to yours
  server: { fs: { allow: ['..'] } },
  worker: { format: 'es' },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
})
