// Gets the collection ready for IPFS, in two steps because the metadata has to name the folder of the pictures.
//   node tools/pack.mjs pictures                                       ->  dist/pictures   pin this folder first
//   node tools/pack.mjs metadata ipfs://<pictures CID> https://<site>  ->  dist/metadata   then pin this one
import { createHash } from 'node:crypto'
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { availableParallelism } from 'node:os'
import { isMainThread, Worker, workerData } from 'node:worker_threads'
import { decode, enlarge } from '../lib/png.mjs'
import { attributes } from '../lib/traits.js'
const root = new URL('../', import.meta.url).pathname, prints = new URL('../../site/public/cats/', import.meta.url).pathname, cats = JSON.parse(readFileSync(root + 'collection.json', 'utf8')), EDITIONS = ['awake', 'asleep', 'alarm'], [, , what, pictures, site] = process.argv, TIMES = 19
const big = n => { const out = `${root}dist/pictures/${n}.png`; if (!existsSync(out)) writeFileSync(out, enlarge(decode(readFileSync(`${prints}${n}.png`)), TIMES)) }
if (!isMainThread) for (const n of workerData) big(n)
else if (what === 'pictures') {
  EDITIONS.forEach(e => mkdirSync(`${root}dist/pictures/${e}`, { recursive: true })); const all = ['wet', ...EDITIONS.flatMap(e => cats.map(c => `${e}/${c.plate}`))], n = availableParallelism()
  await Promise.all(Array.from({ length: n }, (_, i) => new Promise((ok, no) => new Worker(new URL(import.meta.url), { workerData: all.filter((_, k) => k % n === i) }).on('error', no).on('exit', ok)))); console.log(all.length, 'pictures of', 160 * TIMES, 'pixels in dist/pictures')
} else if (what === 'metadata' && /^\w+:\/\/./.test(pictures ?? '')) {
  const from = pictures.replace(/\/$/, ''), web = (site ?? '').replace(/\/$/, ''), write = (n, o) => writeFileSync(`${root}dist/metadata/${n}`, JSON.stringify(o)); EDITIONS.forEach(e => mkdirSync(`${root}dist/metadata/${e}`, { recursive: true }))
  const NIGHT = { awake: ['Awake', ''], asleep: ['Asleep in a vault', ' Asleep in a vault right now. It wakes when its owner takes it out.'], alarm: ['Alarm', ' The canary has stopped. Ordinary wallet signatures can be forged.'] }
  for (const c of cats) { const t = c.twin ? cats[c.twin - 1] : null, about = t ? (c.side === 'Plate' ? `A plate. Its print is ${t.name}, number ${t.plate}.` : `A print. Its plate is ${t.name}, number ${t.plate}.`) : 'The only one without another half.'
    for (const e of EDITIONS) write(`${e}/${c.plate}`, { name: c.name, description: about + NIGHT[e][1], image: `${from}/${e}/${c.plate}.png`, ...(web && { external_url: `${web}/cats/${c.plate}` }), attributes: [...attributes(c).map(([trait_type, value]) => ({ trait_type, value })), { trait_type: 'Edition', value: NIGHT[e][0] }] }) }
  write('wet', { name: 'Still wet', description: 'A cat made of ink that has not dried yet. It shows its face after the mint.', image: `${from}/wet.png`, ...(web && { external_url: web }), attributes: [{ trait_type: 'Edition', value: 'Still wet' }] })
  write('collection.json', { name: 'Q!NK', description: '3,333 cats made of ink. Each one can open a vault on Ink that listens to post-quantum signatures.', image: `${from}/wet.png`, ...(web && { external_link: web }) })
  const hash = b => createHash('sha256').update(b).digest(), proof = '0x' + hash(cats.map(c => hash(readFileSync(`${prints}awake/${c.plate}.png`)).toString('hex')).join('')).toString('hex'); writeFileSync(`${root}dist/provenance.txt`, proof + '\n')
  console.log(`dist/metadata is ready. After pinning it:\n  art          <ipfs://metadata CID>/\n  wet          <ipfs://metadata CID>/wet\n  provenance   ${proof}`)
} else console.log('node tools/pack.mjs pictures\nnode tools/pack.mjs metadata ipfs://<pictures CID> https://<site>')
