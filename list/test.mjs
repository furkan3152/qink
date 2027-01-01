// Runs the worker against a real SQLite file: node list/test.mjs (Node 22.5 or newer)
import { DatabaseSync } from 'node:sqlite'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import worker, { Room, keccak, post, signer } from './worker.js'
const need = createRequire(new URL('../site/package.json', import.meta.url)), { keccak256, toHex } = need('viem'), { privateKeyToAccount, generatePrivateKey } = need('viem/accounts')
for (const n of [0, 1, 135, 136, 137, 300]) { const b = new Uint8Array(n).map((_, i) => i * 7); assert.equal(toHex(keccak(b)), keccak256(b)) }
for (let i = 0; i < 40; i++) { const a = privateKeyToAccount(generatePrivateKey()), m = 'Q!NK ş ' + i, s = await a.signMessage({ message: m }); assert.equal(signer(m, s), a.address.toLowerCase()); assert.notEqual(signer(m + '.', s), a.address.toLowerCase()) }
assert.equal(signer('x', '0x' + '00'.repeat(65)), null); assert.equal(post('https://x.com.evil.io/a/status/12345'), null); assert.equal(post('twitter.com/Abc/status/12345?s=20').url, 'https://x.com/Abc/status/12345')

const sql = new DatabaseSync(':memory:'); sql.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'))
const made = (q, a = []) => ({ bind: (...b) => made(q, b), run: async () => sql.prepare(q).all(...a), all: async () => ({ results: sql.prepare(q).all(...a) }), first: async () => sql.prepare(q).get(...a) ?? null })
const DB = { prepare: q => made(q), batch: async l => { sql.exec('BEGIN'); try { const o = []; for (const s of l) o.push(await s.all()); sql.exec('COMMIT'); return o } catch (e) { sql.exec('ROLLBACK'); throw e } } }
const box = new DatabaseSync(':memory:'), ctx = { at: null, storage: { sql: { exec: (q, ...a) => { const r = box.prepare(q).all(...a); return { toArray: () => r } } }, getAlarm: async () => ctx.at, setAlarm: async t => { ctx.at = t } } }
const ROOM = { idFromName: n => n, get: () => ({ fetch: (u, o) => waitingRoom.fetch(new Request(u, o)) }) }
const env = { DB, ROOM, LANES: '400-450', SALT: 's', SITES: 'https://q.test', CODE: createHash('sha256').update('open-sesame').digest('hex') }
const waitingRoom = new Room(ctx, env)
const ask = async (at, b, { token, origin = 'https://q.test', ip = '1.1.1.1' } = {}) => { const [m, p] = at.split(' '), r = await worker.fetch(new Request('https://w.test' + p, { method: m, headers: { Origin: origin, 'CF-Connecting-IP': ip, ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: m === 'POST' ? JSON.stringify(b ?? {}) : undefined }), env), j = await r.json(); return j.error ?? j }
// a post id as X makes them: the time, then the machine it was written on
const t0 = Date.now() - 9000_000, at = (s, lane = 428) => String((BigInt(t0 + Math.round(s * 1000)) - 1288834974657n) << 22n | BigInt(lane) << 12n)
const owner = new Map(), X = { down: false, asked: [] }
globalThis.fetch = async u => { const id = /status\/(\d+)$/.exec(u)[1], who = owner.get(id) ?? 'eve'; X.asked.push(u); return X.down ? new Response('', { status: 429 }) : who === 'gone' ? new Response('', { status: 404 }) : Response.json({ author_url: 'https://x.com/' + who }) }
const row = (h, w, k, over = {}) => (owner.set(at(k * 60), h).set(at(k * 60 + 20), h), { handle: '@' + h, wallet: '0x' + w.repeat(40), quote: `https://x.com/${h}/status/${at(k * 60)}`, reply: `https://x.com/${h}/status/${at(k * 60 + 20)}?s=20`, seal: 'ABCDEF01', ...over })

assert.equal((await ask('GET /state')).open, false); assert.equal(await ask('POST /join', row('ann', 'a', 1)), 'shut')
for (const at of ['GET /admin/list', 'GET /admin/settings', 'POST /admin/mark', 'POST /admin/remove', 'POST /admin/settings', 'POST /admin/admins']) { assert.equal(await ask(at), 'door'); assert.equal(await ask(at, {}, { token: 'f'.repeat(64) }), 'door') }
assert.equal(await ask('POST /admin/code', { code: 'nope' }), 'code'); assert.equal(await ask('POST /admin/code', { code: 'open-sesame' }, { origin: 'https://evil.test' }), 'site')
let token = (await ask('POST /admin/code', { code: 'open-sesame' })).token
assert.equal(await ask('POST /admin/settings', { open: true }, { token }), 'post'); assert.equal(await ask('POST /admin/settings', { post: 'https://evil.io' }, { token }), 'post')
await ask('POST /admin/settings', { post: 'https://x.com/Qinknft/status/800000', open: true }, { token }); assert.deepEqual(await ask('GET /state'), { open: true, post: 'https://x.com/Qinknft/status/800000' })
assert.deepEqual(await ask('POST /join', row('ann', 'a', 1)), { number: 1 })
for (const [b, e] of [[row('ANN', 'b', 8), 'handle-taken'], [row('bob', 'a', 2), 'wallet-taken'], [row('bob', 'b', 2, { quote: 'https://x.com/ann/status/9000' }), 'quote'], [row('bob', 'b', 2, { quote: 'https://x.com/ann/status/90001' }), 'quote-other'], [row('bob', 'b', 2, { reply: `https://x.com/bob/status/${at(120)}` }), 'same'], [row('bob', '0', 2), 'wallet'], [row('bo b', 'b', 2), 'handle'], [row('bob', 'b', 2, { seal: '<b>' }), 'seal']]) assert.equal(await ask('POST /join', b), e)
assert.deepEqual(await ask('POST /join', row('bob', 'b', 2)), { number: 2 }); assert.deepEqual(await ask('POST /mine', { handle: 'Ann', wallet: '0x' + 'A'.repeat(40) }), { number: 1, state: 'new' }); assert.equal(await ask('POST /mine', { handle: 'ann', wallet: '0x' + 'b'.repeat(40) }), 'nobody')
for (let i = 0; i < 62; i++) await ask('POST /join', {}, { ip: '2.2.2.2' }); assert.equal(await ask('POST /join', row('cat', 'c', 3), { ip: '2.2.2.2' }), 'slow')
await ask('POST /admin/mark', { ids: [1], state: 'yes' }, { token }); assert.deepEqual((await ask('GET /admin/list?state=yes', null, { token })).rows.map(r => r.handle), ['ann']); assert.equal((await ask('GET /admin/list?find=%25', null, { token })).rows.length, 0); assert.equal((await ask('GET /admin/list?find=BOB', null, { token })).rows.length, 1)
// links that nobody can have written: before our post, in the future, or both at once by a machine that X does not have
{ const pair = (q, r) => ({ quote: 'https://x.com/eve/status/' + q, reply: 'https://x.com/eve/status/' + r }), old = { open: true, post: 'https://x.com/Qinknft/status/' + at(0) }; await ask('POST /admin/settings', old, { token })
  for (const [q, r] of [[at(-60), at(99)], ['123456', '123457'], [at(50), at(99999)], [at(50, 7), at(51)], [at(50, 7), at(52, 900)]]) assert.equal(await ask('POST /join', row('eve', 'e', 5, pair(q, r)), { ip: '5.5.5.5' }), 'unreal')
  // posts that X does not know, or knows as somebody else's; and X not answering at all
  const no = row('eve', 'e', 5); owner.set(at(300), 'gone'); assert.equal(await ask('POST /join', no, { ip: '5.5.5.5' }), 'unseen'); owner.set(at(300), 'ann'); assert.equal(await ask('POST /join', no, { ip: '5.5.5.5' }), 'quote-other'); owner.set(at(300), 'eve').set(at(320), 'ann'); assert.equal(await ask('POST /join', no, { ip: '5.5.5.5' }), 'reply-other'); assert.ok(!X.asked.some(u => /eve|ann/.test(u)))
  X.down = true; const yes = await ask('POST /join', no, { ip: '5.5.5.5' }); X.down = false; assert.ok(yes.number); await ask('POST /admin/remove', { id: yes.number }, { token })
  // somebody quick, and somebody whose name a machine used first
  const bot = await ask('POST /join', row('eve', 'e', 5, pair(at(50), at(52))), { ip: '5.5.5.5' }); assert.ok(bot.number); await ask('POST /admin/mark', { ids: [bot.number], state: 'bot' }, { token }); assert.equal(await ask('POST /mine', { handle: 'eve', wallet: '0x' + 'e'.repeat(40) }), 'nobody')
  const eve = await ask('POST /join', row('eve', 'd', 6), { ip: '5.5.5.5' }); assert.ok(eve.number); assert.equal(sql.prepare("SELECT COUNT(*) AS n FROM list WHERE handle = 'eve'").get().n, 1); assert.equal(await ask('POST /join', row('eve', 'f', 7), { ip: '5.5.5.5' }), 'handle-taken'); await ask('POST /admin/remove', { id: eve.number }, { token }) }
// the first wallet kills the code
const a = privateKeyToAccount(generatePrivateKey()), z = privateKeyToAccount(generatePrivateKey()), prove = async w => { const n = await ask('POST /admin/nonce'); return { nonce: n.nonce, wallet: w.address, sig: await w.signMessage({ message: n.message }) } }
assert.equal(await ask('POST /admin/wallet', await prove(a)), 'stranger'); assert.equal(await ask('POST /admin/admins', { wallet: z.address }, { token }), 'sign-first')
const p = await prove(a), old = token; token = (await ask('POST /admin/admins', p, { token })).token; assert.equal(await ask('POST /admin/wallet', p), 'stale'); assert.equal(await ask('GET /admin/list', null, { token: old }), 'door'); assert.equal(await ask('POST /admin/code', { code: 'open-sesame' }), 'code-off')
await ask('POST /admin/admins', { wallet: z.address }, { token }); const zt = (await ask('POST /admin/wallet', await prove(z))).token; assert.ok(zt); assert.equal(await ask('POST /admin/admins', { wallet: a.address, remove: true }, { token }), 'yourself'); await ask('POST /admin/admins', { wallet: z.address, remove: true }, { token }); assert.equal(await ask('GET /admin/list', null, { token: zt }), 'door')
assert.equal(await ask('POST /admin/wallet', { ...(await prove(z)), wallet: a.address }), 'signature'); await ask('POST /admin/remove', { id: 2 }, { token }); const tally = () => Object.fromEntries(sql.prepare('SELECT state, n FROM tally WHERE n').all().map(r => [r.state, r.n])), real = () => Object.fromEntries(sql.prepare('SELECT state, COUNT(*) AS n FROM list GROUP BY state').all().map(r => [r.state, r.n])); assert.deepEqual(tally(), real()); assert.ok(Object.keys(real()).length)
// the list goes away: names wait, nobody is lost, nobody gets in twice
{ await ask('POST /admin/settings', { open: true }, { token }); const p = DB.prepare, off = () => { DB.prepare = () => { throw new Error('limit') } }, on = () => { DB.prepare = p }, had = sql.prepare('SELECT * FROM list LIMIT 1').get()
  off(); assert.equal((await ask('GET /state')).open, true); assert.deepEqual(await ask('POST /join', row('wai', '7', 71)), { number: 0 }); assert.deepEqual(await ask('POST /join', row('wai', '7', 71)), { number: 0 }); assert.equal(await ask('POST /join', row('wai', '8', 72)), 'handle-taken'); assert.equal(await ask('POST /join', row('wau', '7', 73)), 'wallet-taken'); assert.equal(await ask('POST /join', row('wau', '9', 71, { quote: 'https://x.com/other/status/900011' })), 'quote-other')
  assert.deepEqual(await ask('POST /join', row(had.handle, '6', 74)), { number: 0 }); assert.deepEqual(await ask('POST /mine', { handle: 'wai', wallet: '0x' + '7'.repeat(40) }), { number: 0, state: 'new' }); assert.equal(await ask('POST /mine', { handle: had.handle, wallet: had.wallet }), 'broken'); assert.ok(ctx.at)
  await waitingRoom.alarm(); on(); const n = sql.prepare('SELECT COUNT(*) AS n FROM list').get().n; await waitingRoom.alarm(); await waitingRoom.alarm(); assert.equal(sql.prepare('SELECT COUNT(*) AS n FROM list').get().n, n + 1); assert.ok((await ask('POST /mine', { handle: 'wai', wallet: '0x' + '7'.repeat(40) })).number > 0); assert.equal(await ask('POST /mine', { handle: had.handle, wallet: '0x' + '6'.repeat(40) }), 'handle-taken') }
const asked = []; { const p = DB.prepare; DB.prepare = q => { asked.push(q); return p(q) }; await ask('POST /admin/settings', { open: true }, { token }); assert.ok(asked.length && !asked.some(q => /\blist\b/.test(q))); asked.length = 0; await ask('GET /state'); await ask('GET /state'); assert.equal(asked.length, 0); DB.prepare = p }
{ const got = (await ask('GET /admin/list', null, { token })).sums; assert.deepEqual(got, real()); sql.exec('ALTER TABLE tally RENAME TO gone'); assert.deepEqual((await ask('GET /admin/list', null, { token })).sums, real()); sql.exec('ALTER TABLE gone RENAME TO tally') }
await ask('POST /admin/leave', {}, { token }); assert.equal(await ask('GET /admin/settings', null, { token }), 'door')
console.log('the list holds')
