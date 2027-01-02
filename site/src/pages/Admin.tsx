import { useCallback, useEffect, useState, type FormEvent } from 'react'
import { pictureOf } from '../cats/Portrait'
import { ask as fetchList, refresh, Refused } from '../list/api'
import { partner } from '../list/seal'
import { address, hasWallet, signed } from '../list/wallet'

/** The door behind the list. Only for the people who run it, so it speaks Turkish. */
type Row = { id: number; handle: string; wallet: string; quote: string; reply: string; seal: string; state: 'new' | 'human' | 'yes' | 'no' | 'bot'; at: number }
type Rules = { open: boolean; post: string; code: boolean; me: string; admins: { wallet: string; at: number }[] }
const SAID: Record<string, string> = { code: 'Kod yanlış.', 'code-off': 'Kod kapatıldı. Artık yalnızca cüzdanla giriliyor.', slow: 'Çok fazla deneme oldu. 15 dakika sonra tekrar dene.', stranger: 'Bu cüzdan yönetici değil.', stale: 'İmzanın süresi doldu. Tekrar dene.', signature: 'İmza bu cüzdana ait değil. Akıllı cüzdanlar burada çalışmaz.', post: 'Önce X gönderisinin linkini gir (x.com/Qinknft/status/…).', wallet: 'Bu bir cüzdan adresi değil.', yourself: 'Kendini çıkaramazsın.', 'sign-first': 'Önce kendi cüzdanını ekle.', silent: 'Sunucu cevap vermedi. Biraz sonra tekrar dene.', full: '1.111 yer doldu. Kalanlara WL verilmedi.', people: 'WL yalnızca insan onaylı olanlara verilir. Diğerlerine verilmedi.' }
const NAMES = { new: 'Belirsiz', human: 'İnsan', yes: 'WL verildi', no: 'Ret', bot: 'Bot' } as const, KEY = 'qink-door', short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`
const say = (e: unknown) => (e instanceof Refused ? SAID[e.code] ?? 'Olmadı. Tekrar dene.' : (e as { code?: number }).code === 4001 ? 'Cüzdanda reddettin.' : (e as Error).message || 'Olmadı. Tekrar dene.')
const prove = async () => { const wallet = (await address()).toLowerCase(), n = await fetchList<{ nonce: string; message: string }>('POST /admin/nonce', {}); return { wallet, nonce: n.nonce, sig: await signed(wallet, n.message) } }

export function Admin() {
  const [token, setToken] = useState(() => sessionStorage.getItem(KEY) ?? ''), enter = (t: string) => { if (t) sessionStorage.setItem(KEY, t); else sessionStorage.removeItem(KEY); setToken(t) }
  return token ? <Office token={token} enter={enter} /> : <Door enter={enter} />
}

function Door({ enter }: { enter: (t: string) => void }) {
  const [code, setCode] = useState(''), [bad, setBad] = useState(''), [busy, setBusy] = useState(false), [how, setHow] = useState(false)
  useEffect(() => { fetchList<{ code: boolean }>('GET /admin/how').then(h => setHow(h.code), e => setBad(say(e))) }, [])
  const go = async (f: () => Promise<{ token: string }>) => { setBad(''); setBusy(true); try { enter((await f()).token) } catch (e) { setBad(say(e)); setBusy(false) } }
  return <main className="page"><div className="sheet"><h1>Kapı</h1><p>Vardiya listesine buradan bakılıyor.</p>
    {how && <form className="ask" onSubmit={(e: FormEvent) => { e.preventDefault(); void go(() => fetchList('POST /admin/code', { code })) }}><label>Giriş kodu<input type="password" value={code} onChange={e => setCode(e.target.value)} autoComplete="off" /></label><div className="do"><button className="btn wide" disabled={busy || !code}>Kodla gir</button></div></form>}
    <div className="do"><button className={how ? 'btn line' : 'btn wide'} disabled={busy} onClick={() => (hasWallet() ? void go(async () => fetchList('POST /admin/wallet', await prove())) : setBad('Bu tarayıcıda cüzdan yok. Telefondaysan sayfayı cüzdanın kendi tarayıcısında aç.'))}>Cüzdanla gir</button></div>
    {bad && <p className="bad" role="alert">{bad}</p>}</div></main>
}

function Office({ token, enter }: { token: string; enter: (t: string) => void }) {
  const [rules, setRules] = useState<Rules | null>(null), [rows, setRows] = useState<Row[]>([]), [sums, setSums] = useState<Partial<Record<Row['state'], number>>>({}), [state, setState] = useState<Row['state'] | ''>('human'), [find, setFind] = useState(''), [more, setMore] = useState(false), [bad, setBad] = useState(''), [note, tell] = useState(''), [post, setPost] = useState(''), [other, setOther] = useState('')
  const ask = useCallback(async <T,>(at: string, body?: object) => { try { return await fetchList<T>(at, body, token) } catch (e) { if ((e as Refused).code === 'door') enter(''); throw e } }, [token])
  const go = async (f: () => Promise<unknown>, done = '') => { setBad(''); tell(''); try { await f(); tell(done) } catch (e) { setBad(say(e)) } }
  const page = (after: number, s: string = state) => ask<{ rows: Row[]; sums: typeof sums }>(`GET /admin/list?${new URLSearchParams({ state: s, find, after: String(after) })}`)
  const load = async (after = 0) => { const r = await page(after); setRows(o => (after ? [...o, ...r.rows] : r.rows)); setSums(r.sums); setMore(r.rows.length === 100) }
  const settle = async () => { const r = await ask<Rules>('GET /admin/settings'); setRules(r); setPost(r.post) }
  useEffect(() => { void go(settle) }, []); useEffect(() => { const t = setTimeout(() => void go(() => load()), find ? 300 : 0); return () => clearTimeout(t) }, [state, find])
  const put = async (ids: number[], s: Row['state']) => { try { await ask('POST /admin/mark', { ids, state: s }) } catch (e) { await load(); throw e } setRows(o => (state ? o.filter(r => !ids.includes(r.id)) : o.map(r => (ids.includes(r.id) ? { ...r, state: s } : r)))); const left = state ? rows.filter(r => !ids.includes(r.id)) : rows; if (left.length || !more) setSums((await page(1e12)).sums); else await load() }, mark = (ids: number[], s: Row['state']) => go(() => put(ids, s))
  const everybody = async (s: string) => { const all: Row[] = []; for (let after = 0; ;) { const r = await ask<{ rows: Row[] }>(`GET /admin/list?${new URLSearchParams({ state: s, find: '', after: String(after) })}`); all.push(...r.rows); if (r.rows.length < 100) return all; after = r.rows[99].id } }
  const file = (name: string, lines: string[]) => { const u = URL.createObjectURL(new Blob([lines.join('\n') + '\n'], { type: 'text/csv' })), a = document.createElement('a'); a.href = u; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000) }
  const change = (b: object, done: string) => go(async () => { await ask('POST /admin/settings', b); await settle(); void refresh() }, done), all = (sums.new ?? 0) + (sums.yes ?? 0) + (sums.human ?? 0) + (sums.no ?? 0)
  return (
    <main className="office">
      <aside><div className="sheet">
        <h1>Vardiya</h1>
        <dl><dt>Toplam başvuru</dt><dd>{all.toLocaleString('tr')}</dd><dt>İnsan, WL bekliyor</dt><dd>{(sums.human ?? 0).toLocaleString('tr')}</dd><dt>WL verildi</dt><dd>{(sums.yes ?? 0).toLocaleString('tr')} / 1.111</dd><dt>Belirsiz</dt><dd>{(sums.new ?? 0).toLocaleString('tr')}</dd><dt>Ret</dt><dd>{(sums.no ?? 0).toLocaleString('tr')}</dd><dt>Bot, sayılmadı</dt><dd>{(sums.bot ?? 0).toLocaleString('tr')}</dd></dl>
        {bad && <p className="bad" role="alert">{bad}</p>}{note && <p className="quiet more" role="status">{note}</p>}
        {rules && <>
          <hr /><h3>{rules.open ? 'Liste açık' : 'Liste kapalı'}</h3>
          <form className="ask" onSubmit={e => { e.preventDefault(); void change({ post }, 'Link kaydedildi.') }}><label>WL gönderisinin linki<input value={post} onChange={e => setPost(e.target.value)} placeholder="https://x.com/Qinknft/status/…" /></label>{post !== rules.post && <button className="btn line">Linki kaydet</button>}</form>
          <div className="do"><button className="btn wide" onClick={() => change(rules.open ? { open: false } : { open: true, post }, rules.open ? 'Liste kapandı.' : 'Liste açıldı. Site hemen görür.')}>{rules.open ? 'Listeyi kapat' : 'Listeyi aç'}</button></div>
          <hr /><h3>Dışa aktar</h3>
          <div className="do"><button className="btn line" onClick={() => go(async () => file('qink-wl-cuzdanlar.csv', (await everybody('yes')).map(r => r.wallet)), 'WL verilen cüzdanlar indi.')}>WL verilen cüzdanlar</button><button className="btn line" onClick={() => go(async () => file('qink-wl-hepsi.csv', ['no,x,cuzdan,durum,muhur,quote,yorum,tarih', ...(await everybody('')).map(r => [r.id, r.handle, r.wallet, NAMES[r.state], r.seal, r.quote, r.reply, new Date(r.at * 1000).toISOString()].join(','))]), 'Bütün başvurular indi.')}>Hepsi</button></div>
          <hr /><h3>Yöneticiler</h3>
          {rules.me === 'code' ? <><p>Kodla girdin. Kendi cüzdanını eklersen kod kapanır, bundan sonra yalnızca cüzdanla girilir. Ekipten başkalarını sonra adresleriyle eklersin.</p><div className="do"><button className="btn wide" onClick={() => go(async () => { if (!hasWallet()) throw new Error('Bu tarayıcıda cüzdan yok.'); enter((await ask<{ token: string }>('POST /admin/admins', await prove())).token); setRules(null); location.reload() })}>Cüzdanımı ekle</button></div></>
            : <><ul className="keys">{rules.admins.map(a => <li key={a.wallet}><span title={a.wallet}>{short(a.wallet)}{a.wallet === rules.me && ', sen'}</span>{a.wallet !== rules.me && <button className="plain" onClick={() => go(async () => { await ask('POST /admin/admins', { wallet: a.wallet, remove: true }); await settle() }, 'Çıkarıldı.')}>Çıkar</button>}</li>)}</ul>
              <form className="ask" onSubmit={e => { e.preventDefault(); void go(async () => { await ask('POST /admin/admins', { wallet: other }); setOther(''); await settle() }, 'Yönetici eklendi.') }}><label>Yeni yönetici<input value={other} onChange={e => setOther(e.target.value.trim())} placeholder="0x…" maxLength={42} /></label>{other && <button className="btn line">Ekle</button>}</form></>}
          <button className="plain" onClick={() => { void ask('POST /admin/leave', {}).catch(() => {}); enter('') }}>Çıkış yap</button>
        </>}
      </div></aside>
      <section>
        <div className="sieve"><div className="nights" role="group" aria-label="Durum">{([['human', 'İnsan'], ['yes', 'WL verildi'], ['new', 'Belirsiz'], ['no', 'Ret'], ['bot', 'Bot'], ['', 'Hepsi']] as const).map(([s, n]) => <button key={n} aria-pressed={state === s} onClick={() => setState(s)}>{n}</button>)}</div><input value={find} onChange={e => setFind(e.target.value)} placeholder="İsim, cüzdan ya da mühür" aria-label="Ara" />{state === 'human' && rows.length > 1 && <button className="btn" onClick={() => { if (confirm(`Ekrandaki ${rows.length} kişinin hepsine WL verilsin mi?`)) void go(async () => { for (let i = 0; i < rows.length; i += 100) await ask('POST /admin/mark', { ids: rows.slice(i, i + 100).map(r => r.id), state: 'yes' }).catch(async e => { await load(); throw e }); await load() }) }}>Ekrandakilere WL ver</button>}</div>
        {rows.length ? <ul className="rows">{rows.map(r => <Line key={r.id} r={r} mark={s => mark([r.id], s)} remove={() => { if (confirm(`@${r.handle} tamamen silinsin mi? Bu geri alınmaz.`)) void go(async () => { await ask('POST /admin/remove', { id: r.id }); await load() }) }} />)}</ul> : <p className="none">Burada başvuru yok.</p>}
        {more && <div className="do dark"><button className="btn" onClick={() => go(() => load(rows[rows.length - 1].id))}>Sonraki 100</button></div>}
      </section>
    </main>
  )
}
function Line({ r, mark, remove }: { r: Row; mark: (s: Row['state']) => void; remove: () => void }) {
  const [cat, setCat] = useState(0); useEffect(() => { void partner(r.handle).then(setCat) }, [r.handle]); const out = { target: '_blank', rel: 'noreferrer' }
  return <li data-state={r.state}>{cat ? <img src={pictureOf(cat, 'awake')} width={64} height={64} alt={`Kedi ${cat}`} loading="lazy" /> : <i />}
    <div><b><a href={`https://x.com/${r.handle}`} {...out}>@{r.handle}</a></b><span>No. {r.id}, kedi {cat || '…'}, mühür {r.seal}</span><button className="copy" title="Kopyala" onClick={() => void navigator.clipboard.writeText(r.wallet)}>{r.wallet}</button></div>
    <nav><a href={r.quote} {...out}>Quote</a><a href={r.reply} {...out}>Yorum</a></nav>
    <div className="acts">{r.state === 'human' ? <button className="btn" onClick={() => mark('yes')}>WL ver</button> : <button className={r.state === 'yes' ? 'btn line' : 'btn'} onClick={() => mark('human')}>{r.state === 'yes' ? 'WL geri al' : 'İnsan'}</button>}{r.state !== 'no' && <button className="btn line" onClick={() => mark('no')}>Ret</button>}<button className="plain" onClick={remove}>Sil</button></div></li>
}
