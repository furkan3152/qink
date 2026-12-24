import { readFileSync } from 'node:fs'
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

const live = Boolean(JSON.parse(readFileSync(new URL('./src/deployed.json', import.meta.url), 'utf8')).cats)
const host = process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : process.env.RENDER_EXTERNAL_URL || '')

export default defineConfig({
  // search engines stay out until the contracts are on the chain
  plugins: [react(), { name: 'head', transformIndexHtml: (html: string) => html.replace('%SITE%', host).replace('</head>', live ? '</head>' : '<meta name="robots" content="noindex">\n</head>') }],
  cacheDir: process.env.VITE_CACHE || 'node_modules/.vite', // the rehearsal runs two servers next to yours
  server: { fs: { allow: ['..'] } },
  worker: { format: 'es' },
  build: { target: 'es2022', assetsInlineLimit: 0, chunkSizeWarningLimit: 900 },
})
