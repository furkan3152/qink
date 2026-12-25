import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { encodeFunctionData, formatEther, getAddress, isAddress, parseEther, type Address, type Hex } from 'viem'
import { LINKS } from '../config'
import { DOORS } from '../doors'
import { Portrait } from '../cats/Portrait'
import { useBuilding } from '../ui/Stage'
import { to } from '../ui/route'
import { CATS_ABI, VAULT } from '../vault/abi'
import type { Cellar, VaultState } from '../vault/cellar'
import { inheritDigest, newKeyDigest, NO_KEY, NOBODY, openDigest, runDigest, type Call } from '../vault/digests'
import { freshWords, lockedCopy, publicKey, sign } from '../vault/keys'
import { Practice } from '../vault/practice'
import { Seal } from '../vault/Seal'
import { Vat } from '../vault/Vat'
import { AskWords, NewWords } from '../vault/Words'
import { ROOMS } from '../works/rooms'

const short = (a: string) => `${a.slice(0, 6)}…${a.slice(-4)}`, DAY = 86400, eth = (w: bigint) => Number(formatEther(w)).toLocaleString('en', { maximumFractionDigits: 5 })
type Act = 'take' | 'send' | 'lock' | 'heir' | 'here' | 'key'
type At = { on: 'door' } | { on: 'pick' } | { on: 'stir' } | { on: 'words' } | { on: 'lock' } | { on: 'seal' } | { on: 'find' } | { on: 'vault' } | { on: 'act'; act: Act } | { on: 'inherit' }

export function Vault() {
  const b = useBuilding(), [cellar, setCellar] = useState<Cellar | null>(null), [at, setAt] = useState<At>({ on: 'door' }), [cats, setCats] = useState<number[] | null>(null), [cat, setCat] = useState(0), [part, setPart] = useState(0), [words, setWords] = useState<string[]>([]), [v, setV] = useState<VaultState | null>(null)
  const [busy, setBusy] = useState(''), [bad, setBad] = useState(''), [sig, setSig] = useState<Hex | null>(null), trail = useRef<Uint8Array>(new Uint8Array(64))
  const go = (n: At) => { setBad(''); setSig(null); setAt(n); scrollTo(0, 0) }

  // the room follows what happens on the ticket
  useEffect(() => { if (!b) return; const from = b.lift, goal = ROOMS.length - 1, t0 = performance.now(); let raf = 0; const ride = (t: number) => { const k = Math.min(1, (t - t0) / 1600), e = k * k * (3 - 2 * k); b.lift = from + (goal - from) * e; if (k < 1) raf = requestAnimationFrame(ride) }; if (b.quiet) b.lift = goal; else raf = requestAnimationFrame(ride); return () => cancelAnimationFrame(raf) }, [b])
  const inside = at.on === 'vault' || at.on === 'act', asleep = Boolean(inside && v?.cats.length), ajar = busy ? .55 : inside && !v?.cats.length ? 1 : asleep ? 1 : at.on === 'door' || at.on === 'find' ? 0 : .3
  useEffect(() => { if (b) { b.doorTo = ajar; b.asleep = asleep } }, [b, ajar, asleep])
  useEffect(() => () => { if (b) { b.doorTo = 0; b.asleep = false } }, [b])

  const say = async (e: unknown) => setBad(cellar?.practice === false ? (await import('../vault/live')).plainly(e) : (e as Error).message)
  const enter = async (practice: boolean, next: At) => {
    setBad(''); try {
      setBusy(practice ? '' : 'Waiting for your wallet'); const c: Cellar = practice ? new Practice() : new (await import('../vault/live')).Live(); await c.connect(); setCellar(c); setBusy('Looking for your cats'); setCats(null); if (next.on === 'pick') setCats(await c.myCats()); go(next)
    } catch (e) { setBad(practice ? (e as Error).message : (await import('../vault/live')).plainly(e)) } finally { setBusy('') }
  }
  const show = async (a: Address) => { setV(await cellar!.read(a)); go({ on: 'vault' }) }

  // somebody may have sent something in the meantime
  useEffect(() => {
    const here = v?.address; if (!cellar || !here || (at.on !== 'act' && at.on !== 'vault')) return
    let on = true; const look = () => { void cellar.read(here).then(n => { if (on) setV(n) }, () => {}) }; if (at.on === 'act') look(); addEventListener('focus', look); return () => { on = false; removeEventListener('focus', look) }
  }, [at, cellar, v?.address])

  const open = async (guard: Address) => {
    go({ on: 'seal' }); setBusy('Pressing the seal'); try {
      const c = cellar!, key = await publicKey(words), proof = await sign(words, openDigest(c.chain, c.vaults, key, guard, c.who!)); setSig(proof); setBusy(c.practice ? 'Carrying the cat down' : 'Confirm it in your wallet'); const a = await c.open(cat, key, guard, proof); setV(await c.read(a)); setBusy(''); await new Promise(r => setTimeout(r, 900)); go({ on: 'vault' })
    } catch (e) { setBusy(''); await say(e) }
  }
  const run = async (w: string[], calls: Call[] | ((nonce: bigint) => Promise<Call[]>)) => {
    setBad(''); setSig(null); setBusy('Pressing the seal'); try {
      const c = cellar!, now = await c.read(v!.address), list = typeof calls === 'function' ? await calls(now.nonce) : calls, until = BigInt(c.now() + 3600)
      if (await publicKey(w) !== now.key) throw new Error('These are not the words for this vault.')
      const s = await sign(w, runDigest(c.chain, v!.address, now.nonce, until, list)); setSig(s); setBusy(c.practice ? 'Turning the wheel' : 'Confirm it in your wallet'); await c.run(v!.address, list, until, s); await show(v!.address)
    } catch (e) { await say(e) } finally { setBusy('') }
  }

  let page: ReactNode
  if (at.on === 'door') page = DOORS.vaults ? <>
    <h1>Open a vault</h1>
    <p>Send a cat down with a new kind of key. The door it opens listens to that key and nothing else.</p>
    <div className="do"><button className="btn wide" onClick={() => enter(false, { on: 'pick' })} disabled={!!busy}>Bring a cat down</button><button className="btn line" onClick={() => enter(true, { on: 'pick' })}>Try it without a cat</button><button className="btn line" onClick={() => enter(false, { on: 'find' })}>I have a vault</button></div>
    <p className="quiet" style={{ marginTop: 18 }}>No outside audit yet. Start with one cat and nothing else.</p></>
    : <>
    <h1>Not open yet</h1>
    <p>The real vaults open after the mint. Until then there is a practice door. It takes the same steps, makes the same 24 words and presses the same signature, and none of it touches a chain.</p>
    {DOORS.practice && <div className="do"><button className="btn wide" onClick={() => enter(true, { on: 'pick' })}>Try the practice door</button><a className="btn line" {...to('/ink')}>How it holds</a></div>}
    <hr />
    <ol className="steps short"><li><b>Bring a cat.</b> One cat opens one vault.</li><li><b>Mix a key.</b> It becomes 24 words on paper.</li><li><b>Let it sleep.</b> The door now listens to your words, not to your wallet.</li></ol></>
  else if (at.on === 'pick') page = <>
    <h2>Which cat?</h2>
    {cats?.length ? <><p>It keeps its number and stays yours. It just sleeps down here.</p><ul className="pick">{cats.map(c => <li key={c}><button onClick={() => { setCat(c); setPart(0); go({ on: 'stir' }) }}><Portrait cat={c} practice={cellar?.practice} /><b>{c}</b></button></li>)}</ul></> : <p>There is no cat in this wallet. <a href={LINKS.opensea || undefined}>Find one on OpenSea</a> and come back.</p>}</>
  else if (at.on === 'stir') page = <>
    <h2>Mix your ink</h2><p>{part < 1 ? 'Stir. Your key is made from what comes out.' : 'Now try to unmix it. That is why the key holds.'}</p>
    <Vat onStir={(p, t) => { trail.current = t; setPart(p) }} />
    <div className="gauge" role="progressbar" aria-valuenow={Math.round(part * 100)} aria-label="Mixed"><i style={{ width: part * 100 + '%' }} /></div>
    <div className="do"><button className="btn wide" disabled={part < 1} onClick={() => { setWords(freshWords(trail.current)); go({ on: 'words' }) }}>Bottle it</button></div></>
  else if (at.on === 'words') page = <NewWords words={words} title="Your key" onDone={() => go({ on: 'lock' })} onBack={() => { setPart(0); go({ on: 'stir' }) }} />
  else if (at.on === 'lock') page = <>
    <h2>Who may open it?</h2>
    <button className="choice" onClick={() => open(cellar!.who!)}><b>My words and this wallet</b><span>Somebody who finds your paper still needs your wallet. If you lose the wallet, the paper alone is not enough, so name an heir.</span></button>
    <button className="choice" onClick={() => open(NOBODY)}><b>My words alone</b><span>The paper opens it from any wallet. Whoever has the paper has the vault.</span></button>
    <p className="quiet">You can change this later. Until there is an outside audit, we would pick the first.</p>
    <Copy words={words} /></>
  else if (at.on === 'seal') page = <><h2>{busy ? busy : bad ? 'It did not open' : 'Open'}</h2><Seal sig={sig} />{bad ? <><p className="bad" role="alert">{bad}</p><div className="do"><button className="btn wide" onClick={() => go({ on: 'lock' })}>Try again</button></div></> : <p className="quiet">{sig ? '7,856 bytes. Every dot is one bit of your signature.' : 'This takes a few seconds. It is a long signature.'}</p>}</>
  else if (at.on === 'find') page = <Find cellar={cellar!} onFound={show} onError={say} />
  else if (at.on === 'vault' && v) page = <Inside v={v} cellar={cellar!} go={go} reload={() => show(v.address)} />
  else if (at.on === 'act' && v) page = busy ? <><h2>{busy}</h2><Seal sig={sig} /></> : <Action act={at.act} v={v} cellar={cellar!} run={run} />
  else if (at.on === 'inherit' && v) page = busy ? <><h2>{busy}</h2><Seal sig={sig} /></> : <><h2>Take over</h2><p>The owner has not been here for {Math.round(v.patience / DAY)} days. The heir’s words open the vault now.</p><AskWords label="Take over the vault" onWords={async w => { setBusy('Pressing the seal'); try { const n = await cellar!.read(v.address), s = await sign(w, inheritDigest(cellar!.chain, v.address, n.nonce, NOBODY)); setSig(s); await cellar!.inherit(v.address, NOBODY, s); await show(v.address) } catch (e) { await say(e) } finally { setBusy('') } }} /></>

  return (
    <main className="deep">
      <section className="room" id="vault"><div><div className="sheet" aria-busy={!!busy}>
        {cellar?.practice && <p className="stub">Practice. Nothing here is on a chain.</p>}
        {page}
        {bad && at.on !== 'seal' && <p className="bad" role="alert">{bad}</p>}{busy && at.on === 'door' && <p className="quiet">{busy}…</p>}
        {(at.on === 'pick' || at.on === 'find' || at.on === 'lock') && <button className="plain" onClick={() => go({ on: 'door' })}>Leave</button>}
        {(at.on === 'act' || at.on === 'inherit') && !busy && <button className="plain" onClick={() => go({ on: 'vault' })}>Back to the vault</button>}
      </div></div></section>
    </main>
  )
}

function Copy({ words }: { words: string[] }) {
  const [on, set] = useState(false), [p, setP] = useState(''), [saved, setSaved] = useState(false)
  if (saved) return <p className="quiet">Saved. The file is useless without its password.</p>
  if (!on) return <button className="plain" onClick={() => set(true)}>Also save a locked copy of the words</button>
  return <form className="ask" onSubmit={async e => { e.preventDefault(); const u = URL.createObjectURL(new Blob([await lockedCopy(words, p, '')], { type: 'application/json' })), a = document.createElement('a'); a.href = u; a.download = 'qink-key.json'; a.click(); setTimeout(() => URL.revokeObjectURL(u), 5000); setSaved(true) }}><label>A password of 12 characters or more<input type="password" value={p} onChange={e => setP(e.target.value)} autoComplete="new-password" autoFocus /></label><div className="do"><button className="btn line" disabled={p.length < 12}>Save the file</button></div></form>
}

function Find({ cellar, onFound, onError }: { cellar: Cellar; onFound: (a: Address) => void; onError: (e: unknown) => void }) {
  const [q, setQ] = useState(''), known = cellar.known()
  const look = async (x: { cat?: number; address?: string; key?: Hex }) => { try { const a = await cellar.find(x); if (a) onFound(a); else throw new Error('No vault there. Is the cat awake, or was the address mistyped?') } catch (e) { onError(e) } }
  return <><h2>Find your vault</h2>
    {known.length > 0 && <ul className="known">{known.map(a => <li key={a}><button className="btn line" onClick={() => onFound(a)}>{short(a)}</button></li>)}</ul>}
    <form className="ask" onSubmit={e => { e.preventDefault(); void look(/^\d{1,4}$/.test(q.trim()) ? { cat: Number(q) } : { address: q.trim() }) }}><label>Number of the cat inside, or the address of the vault<input value={q} onChange={e => setQ(e.target.value)} spellCheck={false} autoComplete="off" /></label><div className="do"><button className="btn wide" disabled={!q.trim()}>Find it</button></div></form></>
}

function Inside({ v, cellar, go, reload }: { v: VaultState; cellar: Cellar; go: (a: At) => void; reload: () => void }) {
  const p = cellar instanceof Practice ? cellar : null, late = v.heir !== NO_KEY && cellar.now() > v.lastSeen + v.patience, [copied, setCopied] = useState(false)
  return <><h2>{v.cats.length ? v.cats.length === 1 ? `Cat ${v.cats[0]} is asleep` : `${v.cats.length} cats are asleep` : 'The vault is open'}</h2>
    {v.cats.length > 0 && <ul className="pick small">{v.cats.map(c => <li key={c}><Portrait cat={c} asleep practice={cellar.practice} /></li>)}</ul>}
    <dl><dt>Address</dt><dd><button className="plain" onClick={() => { void navigator.clipboard.writeText(v.address); setCopied(true) }}>{copied ? 'Copied' : short(v.address)}</button></dd><dt>ETH</dt><dd>{eth(v.eth)}</dd><dt>Second lock</dt><dd>{v.guard === NOBODY ? 'None' : v.guard === cellar.who ? 'This wallet' : short(v.guard)}</dd><dt>Heir</dt><dd>{v.heir === NO_KEY ? 'Nobody' : `After ${Math.round(v.patience / DAY)} days of silence`}</dd></dl>
    <div className="do">{v.cats.length > 0 && <button className="btn wide" onClick={() => go({ on: 'act', act: 'take' })}>Wake {v.cats.length === 1 ? 'the cat' : 'a cat'}</button>}<button className="btn line" onClick={() => go({ on: 'act', act: 'send' })}>Send ETH</button><button className="btn line" onClick={() => go({ on: 'act', act: 'heir' })}>Heir</button><button className="btn line" onClick={() => go({ on: 'act', act: 'lock' })}>Second lock</button><button className="btn line" onClick={() => go({ on: 'act', act: 'key' })}>New key</button>{v.heir !== NO_KEY && <button className="btn line" onClick={() => go({ on: 'act', act: 'here' })}>I’m still here</button>}{late && <button className="btn line" onClick={() => go({ on: 'inherit' })}>I’m the heir</button>}</div>
    {p ? <p className="quiet more">Pretend: <button className="plain" onClick={() => { p.gift(v.address, parseEther('0.25')); reload() }}>drop in 0.25 ETH</button>{v.heir !== NO_KEY && <button className="plain" onClick={() => { p.skipped += v.patience + DAY; reload() }}>skip {Math.round(v.patience / DAY) + 1} days</button>}<button className="plain" onClick={() => go({ on: 'pick' })}>open another</button></p>
      : <p className="quiet more">Send anything on Ink to this address and it lands in the vault. <a href={`${LINKS.explorer}/address/${v.address}`} target="_blank" rel="noreferrer">Look at it in the explorer</a></p>}</>
}

type Run = (w: string[], calls: Call[] | ((nonce: bigint) => Promise<Call[]>)) => void
function Action({ act, v, cellar, run }: { act: Act; v: VaultState; cellar: Cellar; run: Run }) {
  const [goal, setGoal] = useState<string>(cellar.who ?? ''), [sum, setSum] = useState(''), [which, setWhich] = useState(v.cats[0] ?? 0), [days, setDays] = useState(180), [other, setOther] = useState<string[] | null>(null), [ready, setReady] = useState(false), okTo = isAddress(goal.trim()), self = (data: Hex): Call => ({ to: v.address, value: 0n, gas: 0n, data })
  const wei = useMemo(() => { try { return parseEther(sum.replace(',', '.')) } catch { return -1n } }, [sum])
  if (act === 'take') return <><h2>Wake {v.cats.length === 1 ? `cat ${v.cats[0]}` : 'a cat'}</h2>
    <div className="ask">{v.cats.length > 1 && <label>Which one<select value={which} onChange={e => setWhich(Number(e.target.value))}>{v.cats.map(c => <option key={c}>{c}</option>)}</select></label>}<label>Send it to<input value={goal} onChange={e => setGoal(e.target.value)} spellCheck={false} /></label></div>
    <AskWords label="Wake it" busy={!okTo} onWords={w => run(w, [{ to: cellar.cats, value: 0n, gas: 0n, data: encodeFunctionData({ abi: CATS_ABI, functionName: 'safeTransferFrom', args: [v.address, getAddress(goal.trim()), BigInt(which)] }) }])} /></>
  if (act === 'send') return <><h2>Send ETH</h2><p>There is {eth(v.eth)} in the vault.</p>
    <div className="ask"><label>How much<input inputMode="decimal" value={sum} onChange={e => setSum(e.target.value)} placeholder="0.1" /></label><label>To<input value={goal} onChange={e => setGoal(e.target.value)} spellCheck={false} /></label>{wei > v.eth && <p className="bad">That is more than there is.</p>}</div>
    <AskWords label="Send it" busy={!okTo || wei <= 0n || wei > v.eth} onWords={w => run(w, [{ to: getAddress(goal.trim()), value: wei, gas: 0n, data: '0x' }])} /></>
  if (act === 'here') return <><h2>Still here</h2><p>This starts the heir’s clock again. Any other move does the same.</p><AskWords label="I’m still here" onWords={w => run(w, [])} /></>
  if (act === 'lock') { const has = v.guard !== NOBODY, next = has ? NOBODY : cellar.who!; return <><h2>Second lock</h2><p>{has ? `Right now ${v.guard === cellar.who ? 'this wallet' : short(v.guard)} also has to send every message. Take the lock off and your words alone will be enough.` : 'Right now your words are enough, from any wallet. Add this wallet and both will be needed.'}</p><AskWords label={has ? 'Take the lock off' : 'Add this wallet'} onWords={w => run(w, [self(encodeFunctionData({ abi: VAULT, functionName: 'setGuard', args: [next] }))])} /></> }
  if (act === 'heir' && v.heir !== NO_KEY && !other) return <><h2>The heir</h2><p>Somebody else’s words can take over once nothing has happened here for {Math.round(v.patience / DAY)} days.</p><AskWords label="Remove the heir" onWords={w => run(w, [self(encodeFunctionData({ abi: VAULT, functionName: 'setHeir', args: [NO_KEY, 0n] }))])} /></>
  if (!other) return act === 'heir' ? <><h2>Name an heir</h2><p>We make a second set of 24 words. Give them to somebody you trust, or keep them in another place. They do nothing until you have been silent for this long.</p><div className="days">{[90, 180, 365].map(d => <button key={d} className="btn line" aria-pressed={days === d} onClick={() => setDays(d)}>{d} days</button>)}</div><div className="do"><button className="btn wide" onClick={() => setOther(freshWords(new Uint8Array(0)))}>Make the heir’s words</button></div></>
    : <><h2>New key</h2><p>For when your paper may have been seen. The vault keeps its address and everything in it. The old words stop working.</p><div className="do"><button className="btn wide" onClick={() => setOther(freshWords(new Uint8Array(0)))}>Make new words</button></div></>
  if (!ready) return <NewWords words={other} title={act === 'heir' ? 'The heir’s words' : 'Your new key'} onDone={() => setReady(true)} onBack={() => setOther(freshWords(new Uint8Array(0)))} />
  return act === 'heir' ? <><h2>Seal it</h2><p>Now your own words, to name the heir.</p><AskWords label="Name the heir" onWords={w => run(w, async () => [self(encodeFunctionData({ abi: VAULT, functionName: 'setHeir', args: [await publicKey(other), BigInt(days * DAY)] }))])} /></>
    : <><h2>Seal it</h2><p>Now your old words, one last time.</p><AskWords label="Change the key" onWords={w => run(w, async nonce => { const k = await publicKey(other); return [self(encodeFunctionData({ abi: VAULT, functionName: 'setKey', args: [k, await sign(other, newKeyDigest(cellar.chain, v.address, nonce + 1n, k))] }))] })} /></>
}
export { to }
