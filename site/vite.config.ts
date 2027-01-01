import { createHash } from 'node:crypto'
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const live = Boolean(JSON.parse(readFileSync(new URL('./src/deployed.json', import.meta.url), 'utf8')).cats)
const host = process.env.SITE_URL || 'https://qinks.app'

const cats = JSON.parse(readFileSync(new URL('../art/collection.json', import.meta.url), 'utf8')) as { plate: number; name: string }[]

const said = JSON.parse(readFileSync(new URL('./src/pages.json', import.meta.url), 'utf8')) as Record<string, { title: string; about: string; picture?: string }>

// browsers keep the rooms for a year, so their address changes when a picture does
const folder = new URL('./public/rooms/', import.meta.url), rooms = readdirSync(folder).sort().reduce((h, f) => h.update(f).update(readFileSync(new URL(f, folder))), createHash('sha256')).digest('hex').slice(0, 8)
const small = Object.fromEntries(readdirSync(folder).filter(f => /^[a-z]+(-cast)?\.json$/.test(f)).map(f => ['/rooms/' + f, JSON.parse(readFileSync(new URL(f, folder), 'utf8'))]))

// what every page needs is asked for at once, instead of one after the other
type Built = Record<string, { type: string; facadeModuleId?: string | null; imports?: string[] }>
const early = (html: string, path: string, bundle: Built) => {
  const names = Object.keys(bundle), tag = (rel: string, href: string, rest = '') => `<link rel="${rel}" href="${href}"${rest}>`, out = names.filter(n => /sofia-sans-(extra-)?condensed-latin-wght.*woff2$/.test(n)).map(n => tag('preload', '/' + n, ' as="font" type="font/woff2" crossorigin'))
  const page = ({ '/list': 'List', '/check': 'Check', '/vault': 'Shut', '/ink': 'Ink', '/cats': 'Cats', '/fhecat': 'Story', cat: 'Cat' } as Record<string, string>)[path], chunk = page && names.find(n => bundle[n].facadeModuleId?.endsWith(`/pages/${page}.tsx`)); if (chunk) out.push(...[chunk, ...bundle[chunk].imports ?? []].filter(n => !html.includes(n)).map(n => tag('modulepreload', '/' + n, ' crossorigin')))
  const still = path === '/' ? 'attic' : path === '/list' || path === '/check' || path === '/vault' ? 'works' : ''; if (still) out.push(tag('preload', `/rooms/still-${still}.webp?v=${rooms}`, ' as="image" fetchpriority="high"')); if (path === '/ink') out.push(tag('preload', '/machine.webp', ' as="image" fetchpriority="high"'))
  const book = names.find(n => /collection-.*json$/.test(n)); if (book && (path === '/cats' || path === 'cat')) out.push(tag('preload', '/' + book, ' as="fetch" crossorigin'))
  return html.replace('</head>', out.join('\n') + '\n</head>')
}

// one real file per page: links work on any host, and a shared cat shows that cat
const pages = (dist: string, bundle: Built) => {
  const home = readFileSync(`${dist}/index.html`, 'utf8'), put = (path: string, html: string) => { mkdirSync(`${dist}/${path}`, { recursive: true }); writeFileSync(`${dist}/${path}/index.html`, html) }
  const clean = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;'), first = said['/']
  for (const [path, { title, about, picture }] of Object.entries(said)) if (path !== '/') put(path.slice(1), early(home, path, bundle).replaceAll(first.title, () => clean(title)).replace(/(name="description" content=")[^"]*/, (_, a) => a + clean(about || first.about)).replace(/(og:description" content=")[^"]*/, (_, a) => a + clean(about || first.about)).replace('/share.png"', `${picture ?? '/share.png'}"`))
  writeFileSync(`${dist}/index.html`, early(home, '/', bundle)); const cat = early(home, 'cat', bundle)
  for (const { plate, name } of cats) put(`cats/${plate}`, cat.replace('</head>', `<link rel="preload" as="image" href="/cats/awake/${plate}.png" fetchpriority="high">\n</head>`).replace('og:title" content="Q!NK, post-quantum cats"', () => `og:title" content="${name === 'Q!NK' ? 'Q!NK, the odd one' : `${name}, Q!NK`}"`).replace('/share.png"', `/cats/awake/${plate}.png"`).replace('summary_large_image', 'summary'))
}

// the rules from vercel.json also travel inside the page, for hosts that do not send them. A page cannot carry frame-ancestors, main.tsx does that part
const rules = (JSON.parse(readFileSync(new URL('./vercel.json', import.meta.url), 'utf8')) as { headers: { headers: { key: string; value: string }[] }[] }).headers[0].headers.find(h => h.key === 'Content-Security-Policy')!.value.replace(/; frame-ancestors [^;]*/, '')
const guard = `<meta http-equiv="Content-Security-Policy" content="${rules}">\n<meta name="referrer" content="strict-origin-when-cross-origin">`

export default defineConfig({
  // search engines stay out until the contracts are on the chain
  plugins: [react(), { name: 'head', transformIndexHtml: (html: string, { server }: { server?: unknown }) => html.replace('<meta charset="utf-8">', m => (server ? m : `${m}\n${guard}`)).replace('%SITE%', host).replace('</head>', live ? '</head>' : '<meta name="robots" content="noindex">\n</head>') }, { name: 'pages', writeBundle: ({ dir }, bundle) => pages(dir!, bundle as unknown as Built) }],
  define: { __ROOMS__: JSON.stringify(rooms), __SMALL__: JSON.stringify(small) },
  cacheDir: process.env.VITE_CACHE || 'node_modules/.vite', // the rehearsal runs two servers next to yours
  server: { fs: { allow: ['..'] } },
  worker: { format: 'es' },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
})
