import { Room, clear, room } from './room.js'
// The list, kept in one small table. Visitors can add a row and ask about their own. Everything else needs an admin.
const P = 2n ** 256n - 2n ** 32n - 977n, N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n
const G = [0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n, 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n, 1n]
const mod = (a, m = P) => { const r = a % m; return r < 0n ? r + m : r }
const power = (b, e, m) => { let r = 1n; for (; e; e >>= 1n) { if (e & 1n) r = r * b % m; b = b * b % m } return r }
const twice = ([x, y, z]) => { if (!z) return [x, y, z]; const a = mod(y * y), s = mod(4n * x * a), m = mod(3n * x * x), u = mod(m * m - 2n * s); return [u, mod(m * (s - u) - 8n * a * a), mod(2n * y * z)] }
const plus = (p, q) => {
  if (!p[2]) return q; if (!q[2]) return p; const a = mod(p[2] * p[2]), b = mod(q[2] * q[2]), u = mod(p[0] * b), s = mod(p[1] * b * q[2]), h = mod(q[0] * a - u), r = mod(q[1] * a * p[2] - s)
  if (!h) return r ? [1n, 1n, 0n] : twice(p); const c = mod(h * h), d = mod(h * c), v = mod(u * c), x = mod(r * r - d - 2n * v); return [x, mod(r * (v - x) - s * d), mod(h * p[2] * q[2])]
}
const M64 = (1n << 64n) - 1n, rotl = (v, n) => n ? ((v << BigInt(n)) | (v >> BigInt(64 - n))) & M64 : v
const ROUNDS = (() => { let r = 1; const bit = () => { const b = r & 1; r = r & 128 ? (r << 1) ^ 0x171 : r << 1; return b }; return Array.from({ length: 24 }, () => { let c = 0n; for (let j = 0; j < 7; j++) if (bit()) c |= 1n << BigInt((1 << j) - 1); return c }) })()
export function keccak(bytes) {
  const s = Array(25).fill(0n), n = Math.floor(bytes.length / 136) + 1, b = new Uint8Array(n * 136); b.set(bytes); b[bytes.length] ^= 1; b[b.length - 1] ^= 128; const v = new DataView(b.buffer)
  for (let k = 0; k < n; k++) {
    for (let i = 0; i < 17; i++) s[i] ^= v.getBigUint64(k * 136 + i * 8, true)
    for (const rc of ROUNDS) {
      const c = [0, 1, 2, 3, 4].map(x => s[x] ^ s[x + 5] ^ s[x + 10] ^ s[x + 15] ^ s[x + 20]); for (let i = 0; i < 25; i++) s[i] ^= c[(i + 4) % 5] ^ rotl(c[(i + 1) % 5], 1)
      let x = 1, y = 0, t = s[1]; for (let i = 0; i < 24; i++) { [x, y] = [y, (2 * x + 3 * y) % 5]; const q = x + 5 * y, u = s[q]; s[q] = rotl(t, [1, 3, 6, 10, 15, 21, 28, 36, 45, 55, 2, 14, 27, 41, 56, 8, 25, 43, 62, 18, 39, 61, 20, 44][i]); t = u }
      for (let j = 0; j < 25; j += 5) { const r = s.slice(j, j + 5); for (let i = 0; i < 5; i++) s[j + i] = r[i] ^ (~r[(i + 1) % 5] & M64 & r[(i + 2) % 5]) }
      s[0] ^= rc
    }
  }
  const o = new Uint8Array(32), w = new DataView(o.buffer); for (let i = 0; i < 4; i++) w.setBigUint64(i * 8, s[i], true); return o
}
const hex = b => [...b].map(x => x.toString(16).padStart(2, '0')).join(''), text = s => new TextEncoder().encode(s), big = b => BigInt('0x' + hex(b))
/** The wallet that signed a sentence, or null. */
export function signer(message, sig) {
  if (!/^0x[0-9a-f]{130}$/i.test(sig)) return null; const m = text(message), pre = text(`\x19Ethereum Signed Message:\n${m.length}`), all = new Uint8Array(pre.length + m.length); all.set(pre); all.set(m, pre.length)
  const r = BigInt(sig.slice(0, 66)), s = BigInt('0x' + sig.slice(66, 130)), v = parseInt(sig.slice(130), 16) % 27; if (v > 1 || !r || r >= N || !s || s > N / 2n) return null
  let y = power(mod(r * r * r + 7n), (P + 1n) / 4n, P); if (mod(y * y) !== mod(r * r * r + 7n)) return null; if (Number(y & 1n) !== v) y = P - y
  const i = power(r, N - 2n, N), a = mod(-big(keccak(all)) * i, N), b = mod(s * i, N), R = [r, y, 1n], both = plus(G, R); let q = [1n, 1n, 0n]
  for (let k = 255n; k >= 0n; k--) { q = twice(q); const g = (a >> k) & 1n, h = (b >> k) & 1n; if (g || h) q = plus(q, g && h ? both : g ? G : R) }
  if (!q[2]) return null; const z = power(q[2], P - 2n, P), z2 = mod(z * z), raw = (mod(q[0] * z2).toString(16).padStart(64, '0') + mod(q[1] * z2 * z).toString(16).padStart(64, '0')).match(/../g).map(h => parseInt(h, 16)); return '0x' + hex(keccak(new Uint8Array(raw))).slice(24)
}

const sha = async s => hex(new Uint8Array(await crypto.subtle.digest('SHA-256', text(s)))), now = () => Math.floor(Date.now() / 1000), fresh = () => hex(crypto.getRandomValues(new Uint8Array(32)))
class No extends Error { constructor(code, status = 400) { super(code); this.status = status } }
const HANDLE = /^[A-Za-z0-9_]{1,15}$/, WALLET = /^0x[0-9a-f]{40}$/
/** Takes any address of a post and gives back the plain one, with whose it is. */
export const post = s => { const m = /^(?:https?:\/\/)?(?:www\.|mobile\.)?(?:x|twitter)\.com\/([A-Za-z0-9_]{1,15})\/status\/(\d{5,25})(?:[/?#].*)?$/.exec(String(s ?? '').trim()); return m && { who: m[1].toLowerCase(), id: m[2], url: `https://x.com/${m[1]}/status/${m[2]}` } }
const settings = async db => Object.fromEntries((await db.prepare('SELECT k, v FROM settings').all()).results.map(r => [r.k, r.v]))
const put = (db, k, v) => db.prepare('INSERT INTO settings (k, v) VALUES (?1, ?2) ON CONFLICT (k) DO UPDATE SET v = ?2').bind(k, v)
/** Counts what somebody does within a window of time. Addresses are kept as a salted hash and forgotten after a day. */
async function slow(env, req, what, most, span) {
  const who = (await sha(env.SALT + (req.headers.get('CF-Connecting-IP') ?? ''))).slice(0, 24), t = now(), k = `${what}:${who}:${Math.floor(t / span)}`
  const r = await env.DB.prepare('INSERT INTO taps (k, n, until) VALUES (?1, 1, ?2) ON CONFLICT (k) DO UPDATE SET n = n + 1 RETURNING n').bind(k, t + span).first(); if (Math.random() < .002) await env.DB.prepare('DELETE FROM taps WHERE until < ?').bind(t).run(); if (r.n > most) throw new No('slow', 429)
}
async function admin(env, req) {
  const t = (req.headers.get('Authorization') ?? '').replace(/^Bearer /, ''); if (!/^[0-9a-f]{64}$/.test(t)) throw new No('door', 401)
  const s = await env.DB.prepare('SELECT * FROM sessions WHERE id = ? AND until > ?').bind(await sha(t), now()).first(); if (!s) throw new No('door', 401)
  if (s.who !== 'code' && !(await env.DB.prepare('SELECT 1 FROM admins WHERE wallet = ?').bind(s.who).first())) throw new No('door', 401); return s
}
async function enter(env, who) { const t = fresh(); await env.DB.batch([env.DB.prepare('DELETE FROM sessions WHERE until < ?').bind(now()), env.DB.prepare('INSERT INTO sessions (id, who, until) VALUES (?, ?, ?)').bind(await sha(t), who, now() + 12 * 3600)]); return { token: t, who } }
const say = (nonce, site) => `Q!NK admin\n\nI am signing in to look after the list.\nThis costs nothing and moves nothing.\n\nSite: ${site}\nNumber: ${nonce}`
/** Checks a signed number, once. */
async function proven(env, b, site) {
  const n = await env.DB.prepare('DELETE FROM nonces WHERE n = ? AND until > ? RETURNING n').bind(String(b.nonce ?? ''), now()).first(); if (!n) throw new No('stale', 401)
  const w = signer(say(n.n, site), String(b.sig ?? '')); if (!w || w !== String(b.wallet ?? '').toLowerCase()) throw new No('signature', 401); return w
}

let kept = null, told = ''
/** What somebody handed in, made plain, or the reason it cannot be right. */
const wrote = id => Number((BigInt(id) >> 22n) + 1288834974657n) / 1000
/** A post on X carries its own time. Was this pair really written after ours, before now, and by hand? */
function written(q, r, at, lanes) {
  const near = Math.abs(wrote(q) - wrote(r)) <= 3, own = id => { const n = Number(BigInt(id) >> 12n & 1023n); return String(lanes ?? '').split(' ').some(x => { const [a, b] = x.split('-').map(Number); return n >= a && n <= b }) }
  return [q, r].every(id => BigInt(id) > BigInt(at) && wrote(id) < now() + 120) && !(near && !(own(q) && own(r)))
}
function checked(b, at, lanes) {
  const handle = String(b.handle ?? '').trim().replace(/^@/, ''), wallet = String(b.wallet ?? '').trim().toLowerCase(), quote = post(b.quote), reply = post(b.reply), seal = String(b.seal ?? '').toUpperCase()
  if (!HANDLE.test(handle)) throw new No('handle'); if (!WALLET.test(wallet) || /^0x0{40}$/.test(wallet)) throw new No('wallet'); if (!quote) throw new No('quote'); if (!reply) throw new No('reply'); if (quote.who !== handle.toLowerCase()) throw new No('quote-other'); if (reply.who !== handle.toLowerCase()) throw new No('reply-other')
  if (quote.id === reply.id || quote.id === post(at)?.id || reply.id === post(at)?.id) throw new No('same'); if (!written(quote.id, reply.id, post(at)?.id ?? 0, lanes)) throw new No('unreal'); if (!/^[0-9A-F]{8}$/.test(seal)) throw new No('seal')
  return { handle, wallet, quote: quote.url, reply: reply.url, seal }
}
/** How many places there are. Every person gets one, and whoever comes after that is in line as 'human'. */
const PLACES = 1111, looked = new WeakMap(), ABOUT = /q[!i]nk|the night shift|quantum vault/i, US = /\/\/(?:www\.)?(?:(?:x|twitter)\.com\/Qinknft|qinks\.app)\b/i
const PLACE = `CASE WHEN COALESCE((SELECT n FROM tally WHERE state = 'yes'), 0) < ${PLACES} THEN 'yes' ELSE 'human' END`
/** What X says about a post: whose it is and what is in it. '' is a post that X does not show, null is X not answering. X only hears the number. */
async function about(url) {
  try { const r = await fetch('https://publish.x.com/oembed?omit_script=1&dnt=1&url=https://x.com/i/status/' + post(url).id, { signal: AbortSignal.timeout(7000) }); if (r.status === 404) return ''; if (!r.ok) return null; const j = await r.json(); return { who: String(j.author_url).split('/').pop().toLowerCase(), says: /<p[^>]*>([^]*)<\/p>/.exec(j.html ?? '')?.[1] ?? '' } } catch { return null }
}
/** Are these posts about us? Every quote carries a short link, and X says where that one leads. null is not knowing. */
async function ours(says, at) {
  if (says.some(t => ABOUT.test(t.replace(/<[^>]+>/g, ' ')))) return true
  const links = [...new Set(says.flatMap(t => t.match(/https:\/\/t\.co\/\w+/g) ?? []))].slice(0, 5), to = await Promise.all(links.map(async l => { try { const r = await fetch(l, { redirect: 'manual', signal: AbortSignal.timeout(7000) }); return r.status >= 300 && r.status < 400 ? r.headers.get('Location') ?? '' : r.ok ? await r.text() : null } catch { return null } }))
  return to.some(t => t && (t.includes(post(at).id) || US.test(t))) || (to.includes(null) ? null : false)
}
async function look({ handle, quote, reply }, at) {
  const [q, r] = await Promise.all([about(quote), about(reply)]), me = handle.toLowerCase(), own = [q, r].filter(p => p && p.who === me)
  return { q, r, me, sure: own.length ? await ours(own.map(p => p.says), at) : q === null || r === null ? null : false }
}
/** Turns away what cannot be a person who wrote about us. True means that X has confirmed it. If X does not answer, nobody is turned away for it: they are looked at again later. */
async function seen(b, row, at) {
  if (looked.has(b)) return looked.get(b); const { q, r, me, sure } = await look(row, at)
  if (q === '' || r === '') throw new No('unseen'); if (q && q.who !== me) throw new No('quote-other'); if (r && r.who !== me) throw new No('reply-other'); if (sure === false && q && r) throw new No('elsewhere'); looked.set(b, sure === true); return sure === true
}
/** Every few minutes: free places go to the people in line, and names that X could not confirm are asked about again, a few at a time. */
export async function round(env) {
  const db = env.DB, s = await settings(db); if (!s.post) return
  await db.prepare(`UPDATE list SET state = 'yes' WHERE id IN (SELECT id FROM list WHERE state = 'human' ORDER BY id LIMIT MAX(0, ${PLACES} - COALESCE((SELECT n FROM tally WHERE state = 'yes'), 0)))`).run()
  const from = Number(s.round) || 0, rows = (await db.prepare("SELECT id, handle, quote, reply FROM list WHERE state = 'new' AND id > ? ORDER BY id LIMIT 5").bind(from).all()).results
  for (const r of rows) if ((await look(r, s.post)).sure) await db.prepare(`UPDATE list SET state = ${PLACE} WHERE id = ? AND state = 'new'`).bind(r.id).run()
  const next = rows.length === 5 ? rows[4].id : 0; if (next !== from) await put(db, 'round', String(next)).run()
}
let taps = new Map(), minute = 0
/** Looking somebody up is counted in memory only, so that it never uses up what signing up needs. */
function quick(req) { const m = Math.floor(Date.now() / 60000), who = req.headers.get('CF-Connecting-IP') ?? ''; if (m !== minute) { minute = m; taps = new Map() } const n = (taps.get(who) ?? 0) + 1; taps.set(who, n); if (n > 120) throw new No('slow', 429) }
/** How many there are of each. Triggers keep the tally, so nothing is counted row by row. */
async function sums(db) { const r = (await db.prepare('SELECT state, n FROM tally').all().catch(() => db.prepare('SELECT state, COUNT(*) AS n FROM list GROUP BY state').all())).results; return Object.fromEntries(r.filter(x => x.n).map(x => [x.state, x.n])) }
const doors = {
  // every visit asks this, so it must never read the list itself, and it is kept for a moment
  async 'GET /state'({ env }) {
    if (kept && kept.until > Date.now()) return kept.v
    try { const s = await settings(env.DB), on = s.open === '1' && Boolean(s.post); kept = { v: { open: on, post: on ? s.post : '' }, until: Date.now() + 15000 }; await tell(env, kept.v) } catch (e) { console.error(e); kept = { v: await room(env, 'state'), until: Date.now() + 15000 } } return kept.v
  },
  async 'POST /join'({ env, req, b }) {
    const db = env.DB, s = await settings(db); if (s.open !== '1' || !s.post) throw new No('shut', 403); await slow(env, req, 'join', 60, 3600)
    const row = checked(b, s.post, env.LANES), { handle, wallet, quote, reply, seal } = row, sure = await seen(b, row, s.post), same = '(handle = ?1 OR wallet = ?2 OR quote = ?3 OR reply = ?4)'; await clear(db, row)
    // whoever X confirms goes before a row that nobody could confirm, and keeps the number of their own
    const old = sure ? await db.prepare("SELECT id, at FROM list WHERE handle = ? AND wallet = ? AND state = 'new'").bind(handle, wallet).first() : null, add = db.prepare(`INSERT INTO list (id, handle, wallet, quote, reply, seal, at, state) VALUES (?8, ?1, ?2, ?3, ?4, ?5, ?6, CASE WHEN ?7 = 0 THEN 'new' ELSE ${PLACE} END) ON CONFLICT DO NOTHING RETURNING id, state`).bind(handle, wallet, quote, reply, seal, old?.at ?? now(), sure ? 1 : 0, old?.id ?? null)
    const r = sure ? (await db.batch([db.prepare(`DELETE FROM list WHERE +state = 'new' AND ${same} AND NOT EXISTS (SELECT 1 FROM list WHERE +state <> 'new' AND ${same})`).bind(handle, wallet, quote, reply), add]))[1].results[0] : await add.first(); if (r) return { number: r.id, state: r.state }
    // the same person again, perhaps from another phone
    const me = await db.prepare('SELECT id, state FROM list WHERE handle = ? AND wallet = ?').bind(handle, wallet).first(); if (me) return { number: me.id, state: me.state }
    throw new No((await db.prepare('SELECT 1 FROM list WHERE handle = ?').bind(handle).first()) ? 'handle-taken' : (await db.prepare('SELECT 1 FROM list WHERE wallet = ?').bind(wallet).first()) ? 'wallet-taken' : 'link-taken', 409)
  },
  // a name is enough to ask, so the answer is only where that name stands: never the wallet, and never why
  async 'POST /check'({ env, req, b }) {
    quick(req); const handle = String(b.handle ?? '').trim().replace(/^@/, ''); if (!HANDLE.test(handle)) throw new No('handle'); let r, lost = false
    try { r = await env.DB.prepare('SELECT state FROM list WHERE handle = ?').bind(handle).first() } catch (e) { console.error(e); lost = true }
    if (r && r.state !== 'bot') return { state: r.state }; if ((await room(env, 'known', { handle })).waiting) return { state: 'new' }; throw lost ? new No('busy', 503) : new No('nobody', 404)
  },
  // both halves are needed, so nobody can look up somebody else's wallet or name
  async 'POST /mine'({ env, req, b }) { await slow(env, req, 'mine', 200, 3600); const r = await env.DB.prepare('SELECT id, state FROM list WHERE handle = ? AND wallet = ?').bind(String(b.handle ?? '').trim().replace(/^@/, ''), String(b.wallet ?? '').trim().toLowerCase()).first(); if (!r || r.state === 'bot') throw new No('nobody', 404); return { number: r.id, state: r.state } },
  async 'GET /admin/how'({ env }) { return { code: (await settings(env.DB)).code !== 'off' } },
  async 'POST /admin/code'({ env, req, b }) { await slow(env, req, 'code', 8, 900); if ((await settings(env.DB)).code === 'off') throw new No('code-off', 403); if ((await sha(String(b.code ?? '').trim())) !== env.CODE) throw new No('code', 401); return enter(env, 'code') },
  async 'POST /admin/nonce'({ env, req, site }) { await slow(env, req, 'nonce', 40, 900); const n = fresh().slice(0, 32); await env.DB.batch([env.DB.prepare('DELETE FROM nonces WHERE until < ?').bind(now()), env.DB.prepare('INSERT INTO nonces (n, until) VALUES (?, ?)').bind(n, now() + 600)]); return { nonce: n, message: say(n, site) } },
  async 'POST /admin/wallet'({ env, req, b, site }) { await slow(env, req, 'wallet', 20, 900); const w = await proven(env, b, site); if (!(await env.DB.prepare('SELECT 1 FROM admins WHERE wallet = ?').bind(w).first())) throw new No('stranger', 403); return enter(env, w) },
}
const inside = {
  async 'GET /admin/list'({ env, url }) {
    const q = url.searchParams, state = q.get('state') ?? '', find = (q.get('find') ?? '').trim().replace(/^@/, ''), w = ['id > ?'], a = [Number(q.get('after')) || 0]
    if (state) { w.push('state = ?'); a.push(state) } if (find) { w.push("(handle LIKE ? ESCAPE '\\' OR wallet LIKE ? ESCAPE '\\' OR seal LIKE ? ESCAPE '\\')"); const f = `%${find.replace(/[\\%_]/g, '\\$&')}%`; a.push(f, f, f) }
    return { rows: (await env.DB.prepare(`SELECT * FROM list WHERE ${w.join(' AND ')} ORDER BY id LIMIT 100`).bind(...a).all()).results, sums: await sums(env.DB) }
  },
  async 'POST /admin/mark'({ env, b }) { const ids = (Array.isArray(b.ids) ? b.ids : []).filter(Number.isInteger).slice(0, 100); if (!ids.length || !['new', 'human', 'yes', 'no', 'bot'].includes(b.state)) throw new No('mark')
    if (b.state !== 'yes') { await env.DB.batch(ids.map(i => env.DB.prepare('UPDATE list SET state = ? WHERE id = ?').bind(b.state, i))); return {} }
    // a place only ever goes to a person, and never to more people than there are places
    await env.DB.batch(ids.map(i => env.DB.prepare("UPDATE list SET state = 'yes' WHERE id = ? AND state = 'human' AND COALESCE((SELECT n FROM tally WHERE state = 'yes'), 0) < ?").bind(i, PLACES)))
    const left = (await env.DB.prepare(`SELECT state FROM list WHERE id IN (${ids.map(() => '?').join()}) AND state <> 'yes'`).bind(...ids).all()).results; if (left.length) throw new No(left.some(r => r.state === 'human') ? 'full' : 'people', 409); return {}
  },
  async 'POST /admin/remove'({ env, b }) { if (!Number.isInteger(b.id)) throw new No('mark'); await env.DB.prepare('DELETE FROM list WHERE id = ?').bind(b.id).run(); return {} },
  async 'GET /admin/settings'({ env, me }) { const s = await settings(env.DB); return { open: s.open === '1', post: s.post ?? '', code: s.code !== 'off', me: me.who, admins: (await env.DB.prepare('SELECT wallet, at FROM admins ORDER BY at').all()).results } },
  async 'POST /admin/settings'({ env, b }) {
    const s = await settings(env.DB), p = b.post === undefined ? post(s.post) : post(b.post); if (b.post && !p) throw new No('post'); if (b.open && !p) throw new No('post'); const w = []
    if (b.post !== undefined) w.push(put(env.DB, 'post', p?.url ?? '')); if (b.open !== undefined) w.push(put(env.DB, 'open', b.open ? '1' : '0')); if (w.length) await env.DB.batch(w); kept = null; await doors['GET /state']({ env }); return {}
  },
  /** The code is only there for the first visit. As soon as a wallet has proven itself, the code is dead. */
  async 'POST /admin/admins'({ env, b, me, site }) {
    if (b.sig) { const w = await proven(env, b, site); await env.DB.batch([env.DB.prepare('INSERT INTO admins (wallet, at) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(w, now()), put(env.DB, 'code', 'off'), env.DB.prepare("DELETE FROM sessions WHERE who = 'code'")]); return enter(env, w) }
    if (me.who === 'code') throw new No('sign-first', 403); const w = String(b.wallet ?? '').trim().toLowerCase(); if (!WALLET.test(w)) throw new No('wallet')
    if (b.remove) { if (w === me.who) throw new No('yourself'); await env.DB.batch([env.DB.prepare('DELETE FROM admins WHERE wallet = ?').bind(w), env.DB.prepare('DELETE FROM sessions WHERE who = ?').bind(w)]) } else await env.DB.prepare('INSERT INTO admins (wallet, at) VALUES (?, ?) ON CONFLICT DO NOTHING').bind(w, now()).run(); return {}
  },
  async 'POST /admin/leave'({ env, me }) { await env.DB.prepare('DELETE FROM sessions WHERE id = ?').bind(me.id).run(); return {} },
}
/** Keeps the waiting room up to date about whether the list is open. */
async function tell(env, state) { const v = JSON.stringify(state); if (v !== told) try { await room(env, 'tell', { state }); told = v } catch (e) { console.error(e) } }
const { 'POST /join': join, 'POST /mine': mine } = doors
/** If the list does not answer, the name goes to the waiting room. Number 0 means that it is safe, but has no number yet. */
doors['POST /join'] = async x => {
  try { return await join(x) } catch (e) {
    if (e instanceof No) throw e; console.error(e); const s = await room(x.env, 'state'); if (!s.open) throw new No('shut', 403)
    const row = checked(x.b, s.post, x.env.LANES); await seen(x.b, row, s.post); const r = await room(x.env, 'wait', { row, who: (await sha(x.env.SALT + (x.req.headers.get('CF-Connecting-IP') ?? ''))).slice(0, 24) }); if (r.error) throw new No(r.error, r.status); return { number: 0 }
  }
}
doors['POST /mine'] = async x => {
  try { return await mine(x) } catch (e) {
    if (e instanceof No && e.message !== 'nobody') throw e; const r = await room(x.env, 'mine', { handle: String(x.b.handle ?? '').trim().replace(/^@/, ''), wallet: String(x.b.wallet ?? '').trim().toLowerCase() })
    if (r.error) throw new No(r.error, r.status); if (r.waiting) return { number: 0, state: 'new' }; throw e
  }
}
export { Room }
export default {
  async scheduled(_, env) { await round(env) },
  async fetch(req, env) {
    const url = new URL(req.url), from = req.headers.get('Origin') ?? '', site = env.SITES.split(' ').includes(from) ? from : '', head = { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', Vary: 'Origin', ...(site ? { 'Access-Control-Allow-Origin': site, 'Access-Control-Allow-Headers': 'Authorization, Content-Type', 'Access-Control-Max-Age': '86400' } : {}) }
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: head })
    try {
      const at = `${req.method} ${url.pathname}`, open = Object.hasOwn(doors, at) ? doors[at] : null, shut = Object.hasOwn(inside, at) ? inside[at] : null; if (!open && !shut) throw new No('nothing', 404); if (req.method === 'POST' && !site) throw new No('site', 403)
      const me = shut ? await admin(env, req) : null; let b = {}; if (req.method === 'POST') { const t = await req.text(); if (t.length > 5000) throw new No('long', 413); try { b = JSON.parse(t || '{}') } catch { throw new No('json') } if (!b || typeof b !== 'object') throw new No('json') }
      return new Response(JSON.stringify(await (open ?? shut)({ env, req, url, b, me, site })), { headers: head })
    } catch (e) { if (!(e instanceof No)) console.error(e); return new Response(JSON.stringify({ error: e instanceof No ? e.message : 'broken' }), { status: e.status ?? 500, headers: head }) }
  },
}
