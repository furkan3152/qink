// The waiting room. When the list cannot be reached, names are written down here and carried over as soon as it answers.
/** A name that only a machine has used so far is free for whoever it belongs to. The + keeps it from walking through every bot. */
export const clear = (db, r) => db.prepare("DELETE FROM list WHERE +state = 'bot' AND (handle = ? OR wallet = ? OR quote = ? OR reply = ?)").bind(r.handle, r.wallet, r.quote, r.reply).run()
const now = () => Math.floor(Date.now() / 1000), AGAIN = 10 * 60 * 1000
export class Room {
  constructor(ctx, env) {
    this.ctx = ctx; this.env = env; this.sql = ctx.storage.sql
    this.sql.exec("CREATE TABLE IF NOT EXISTS waiting (id INTEGER PRIMARY KEY, handle TEXT NOT NULL UNIQUE COLLATE NOCASE, wallet TEXT NOT NULL UNIQUE, quote TEXT NOT NULL UNIQUE COLLATE NOCASE, reply TEXT NOT NULL UNIQUE COLLATE NOCASE, seal TEXT NOT NULL, at INTEGER NOT NULL, done TEXT NOT NULL DEFAULT '')")
    this.sql.exec("CREATE INDEX IF NOT EXISTS waiting_open ON waiting (id) WHERE done = ''"); this.sql.exec('CREATE TABLE IF NOT EXISTS taps (k TEXT PRIMARY KEY, n INTEGER NOT NULL)'); this.sql.exec('CREATE TABLE IF NOT EXISTS says (k TEXT PRIMARY KEY, v TEXT NOT NULL)')
  }
  one(q, ...a) { return this.sql.exec(q, ...a).toArray()[0] ?? null }
  async fetch(req) { const { what, ...x } = await req.json(); return new Response(JSON.stringify(await this[{ state: 'state', tell: 'tell', wait: 'wait', mine: 'mine', known: 'known' }[what]](x))) }
  state() { const r = this.one("SELECT v FROM says WHERE k = 'state'"); return r ? JSON.parse(r.v) : { open: Boolean(this.env.POST), post: this.env.POST ?? '' } }
  tell({ state }) { const v = JSON.stringify(state); if (this.one("SELECT v FROM says WHERE k = 'state'")?.v !== v) this.sql.exec("INSERT INTO says (k, v) VALUES ('state', ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v", v); return {} }
  async wait({ row: r, who }) {
    const k = `${who}:${Math.floor(now() / 3600)}`, t = this.one('INSERT INTO taps (k, n) VALUES (?, 1) ON CONFLICT (k) DO UPDATE SET n = n + 1 RETURNING n', k); if (t.n > 60) return { error: 'slow', status: 429 }
    const same = this.one('SELECT wallet, done FROM waiting WHERE handle = ?', r.handle); if (same) return same.wallet === r.wallet && !same.done ? { waiting: true } : { error: 'handle-taken', status: 409 }
    if (this.one('SELECT 1 FROM waiting WHERE wallet = ?', r.wallet)) return { error: 'wallet-taken', status: 409 }
    if (!this.one('INSERT INTO waiting (handle, wallet, quote, reply, seal, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING id', r.handle, r.wallet, r.quote, r.reply, r.seal, now())) return { error: 'link-taken', status: 409 }
    if (!(await this.ctx.storage.getAlarm())) await this.ctx.storage.setAlarm(Date.now() + AGAIN); return { waiting: true }
  }
  mine({ handle, wallet }) { const r = this.one('SELECT done FROM waiting WHERE handle = ? AND wallet = ?', handle, wallet); return !r || r.done === 'in' ? {} : r.done ? { error: r.done, status: 409 } : { waiting: true } }
  known({ handle }) { return { waiting: this.one('SELECT done FROM waiting WHERE handle = ?', handle)?.done === '' } }
  /** Carries everybody over, first come first served. Whoever cannot be carried stays, and is tried again. */
  async alarm() {
    const db = this.env.DB; try {
      for (;;) {
        const rows = this.sql.exec("SELECT * FROM waiting WHERE done = '' ORDER BY id LIMIT 50").toArray(); if (!rows.length) { this.sql.exec('DELETE FROM taps'); return }
        for (const r of rows) {
          let done = 'in'; await clear(db, r); if (!(await db.prepare('INSERT INTO list (handle, wallet, quote, reply, seal, at) VALUES (?, ?, ?, ?, ?, ?) ON CONFLICT DO NOTHING RETURNING id').bind(r.handle, r.wallet, r.quote, r.reply, r.seal, r.at).first())) {
            const h = await db.prepare('SELECT wallet FROM list WHERE handle = ?').bind(r.handle).first(); done = h ? (h.wallet === r.wallet ? 'in' : 'handle-taken') : (await db.prepare('SELECT 1 FROM list WHERE wallet = ?').bind(r.wallet).first()) ? 'wallet-taken' : 'link-taken'
          }
          this.sql.exec('UPDATE waiting SET done = ? WHERE id = ?', done, r.id)
        }
      }
    } catch (e) { console.error(e); await this.ctx.storage.setAlarm(Date.now() + AGAIN) }
  }
}
export const room = async (env, what, x = {}) => (await env.ROOM.get(env.ROOM.idFromName('room')).fetch('https://room/', { method: 'POST', body: JSON.stringify({ what, ...x }) })).json()
