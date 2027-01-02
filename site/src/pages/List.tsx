import { useEffect, useRef, useState, type FormEvent } from 'react'
import { LINKS } from '../config'
import { ask, refresh, Refused, useList } from '../list/api'
import { CARD, passFile } from '../list/card'
import { press, type Pass } from '../list/seal'
import { address, hasWallet } from '../list/wallet'
import { useBuilding, useFloor } from '../ui/Stage'
import { to } from '../ui/route'
import { ROOMS } from '../works/rooms'

type Kept = { pass?: Pass; did?: string[]; quote?: string; reply?: string; wallet?: string; in?: boolean }
const KEY = 'qink-shift', read = (): Kept => { try { return JSON.parse(localStorage.getItem(KEY) ?? '{}') } catch { return {} } }, keep = (k: Kept) => { try { localStorage.setItem(KEY, JSON.stringify(k)) } catch { /* private window */ } }
const x = (path: string, q: Record<string, string>) => `https://x.com/intent/${path}?${new URLSearchParams(q)}`, idOf = (url: string) => url.split('/').pop()!
const STATES = { new: ['Still looking', 'We have your name, but X has not shown us your quote yet. We ask again every few minutes. If your account is private, open it. If you deleted a post, hand in new links.'], human: ['You are no bot', 'You are checked. This is not a place yet. We give the places to people ourselves, and this page shows when you have one.'], yes: ['You are on the shift', 'You have a place. The wallet below can mint before everybody else.'], no: ['Not this time', 'We could not find the quote, the comment or the pass on it. You can still mint when it opens for everybody.'] } as const

/** The night shift: press a pass, show it on X, hand in the links. */
export function List() {
  const b = useBuilding(), s = useList(), [k, setK] = useState<Kept>(read), [step, setStep] = useState(() => (read().in ? 3 : read().pass ? 1 : 0)), [bad, setBad] = useState(''), [busy, setBusy] = useState(false), [mine, setMine] = useState<{ number: number; state: keyof typeof STATES } | null>(null)
  useFloor(b, ROOMS.length - 1); const save = (n: Kept) => { const all = { ...k, ...n }; setK(all); keep(all) }, go = (n: number) => { setBad(''); setStep(n); scrollTo(0, 0) }
  const look = async (w: Kept) => { try { setMine(await ask('POST /mine', { handle: w.pass!.handle, wallet: w.wallet })) } catch (e) { if ((e as Refused).code === 'nobody') { save({ in: false }); go(1) } else setBad((e as Error).message) } }
  useEffect(() => { if (k.in && !mine) void look(k) }, [])
  const hand = async (e: FormEvent) => {
    e.preventDefault(); setBad(''); setBusy(true); try { const r = await ask<{ number: number; state?: keyof typeof STATES }>('POST /join', { handle: k.pass!.handle, wallet: k.wallet, quote: k.quote, reply: k.reply, seal: k.pass!.seal }); save({ in: true }); setMine({ number: r.number, state: r.state ?? 'new' }); go(3); b?.knock(); void refresh() } catch (e) { setBad((e as Error).message); if ((e as Refused).code === 'shut') void refresh() } finally { setBusy(false) }
  }
  const shut = s.open === false, steps = <ol className="ladder" aria-label="Steps">{['Your pass', 'On X', 'Hand it in'].map((n, i) => <li key={n} aria-current={step === i ? 'step' : undefined} data-done={step > i || undefined}><button disabled={i > step} onClick={() => go(i)}>{n}</button></li>)}</ol>
  const did = (n: string) => k.did?.includes(n), task = (n: string, name: string, about: string, href: string) => <li data-done={did(n) || undefined}><a href={href} target="_blank" rel="noreferrer" onClick={() => save({ did: [...new Set([...(k.did ?? []), n])] })}><b>{name}</b><span>{about}</span></a></li>
  return (
    <main className="deep site">
      <section className="room" id="list"><div><div className="sheet">
        {step === 0 && <>
          <h1>Night shift wanted</h1>
          <p>Somewhere a machine is being built that could one day work out the key to your wallet. In here a cat is building a post-quantum vault, on Ink, for the night that happens.</p>
          <p>The machine never sleeps. The cat sleeps eighteen hours a day. So we are hiring.</p>
          {s.open && steps}
          <Press onPass={p => { save({ pass: p }); go(1) }} />
          <div className="do"><a className="btn line wide" {...to('/check')}>Am I on the list?</a></div>
          <p className="quiet more">{shut ? 'The list itself opens with a post on X. You can press your pass now and have it ready.' : 'We check that you are no bot. Places to mint before everybody else go to people, and we give them out ourselves.'} We never ask for your 24 words, and nobody will write to you about this.</p>
        </>}
        {step === 1 && k.pass && <>
          <h2>{shut ? 'Your pass is ready' : 'Show it on X'}</h2>{!shut && steps}
          <Card pass={k.pass} />
          {shut ? <><p className="more">The list opens with a post from <a href={LINKS.x} target="_blank" rel="noreferrer">@Qinknft</a>. Follow it, so that you see the post.</p></> : s.open === null ? <p className="more">Asking the list…</p> : <>
            <ol className="tasks">
              {task('follow', 'Follow @Qinknft', 'So you hear when the mint opens', x('follow', { screen_name: 'Qinknft' }))}
              {task('like', 'Like the post', 'The one that opened the list', x('like', { tweet_id: idOf(s.post) }))}
              {task('reply', 'Leave a comment', 'Tell the cat why you can stay awake', x('post', { in_reply_to: idOf(s.post) }))}
              {task('quote', 'Quote it with your pass', 'Attach the picture you just saved', x('post', { text: `Reporting for the night shift.\n\nSomebody has to stay awake while the cat builds a post-quantum vault on @inkonchain.`, url: s.post }))}
            </ol>
            <div className="do"><button className="btn wide" onClick={() => go(2)}>I did all four</button></div>
          </>}
          <div className="do"><button className="plain" onClick={() => { save({ pass: undefined }); go(0) }}>Wrong name, press another</button></div>
        </>}
        {step === 2 && k.pass && (shut ? <><h2>The list is closed</h2><p>Your pass is still yours. We say on X if it opens again.</p></> : <>
          <h2>Hand it in</h2>{steps}
          <form className="ask" onSubmit={hand}>
            <p>On X, open your post, press share and copy the link.</p>
            <label>Link to your quote<input value={k.quote ?? ''} onChange={e => save({ quote: e.target.value })} placeholder={`x.com/${k.pass.handle}/status/…`} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} required /></label>
            <label>Link to your comment<input value={k.reply ?? ''} onChange={e => save({ reply: e.target.value })} placeholder={`x.com/${k.pass.handle}/status/…`} inputMode="url" autoCapitalize="none" autoCorrect="off" spellCheck={false} required /></label>
            <label>Wallet you will mint with<input value={k.wallet ?? ''} onChange={e => save({ wallet: e.target.value.trim() })} placeholder="0x…" autoCapitalize="none" autoCorrect="off" spellCheck={false} maxLength={42} required /></label>
            {hasWallet() && !k.wallet && <button type="button" className="plain" onClick={() => address().then(w => save({ wallet: w }), () => {})}>Take it from my wallet</button>}
            <p className="quiet">Only the address. We never ask for a signature, a key or your 24 words here.</p>
            {bad && <p className="bad" role="alert">{bad}</p>}
            <div className="do"><button className="btn wide" disabled={busy}>{busy ? 'Writing it down' : 'Put me on the list'}</button></div>
          </form>
        </>)}
        {step === 3 && k.pass && <>
          <h2>{mine ? STATES[mine.state][0] : 'Looking you up'}</h2>
          {mine && <><p>{mine.number ? STATES[mine.state][1] : 'Your name is written down and safe. The list is very busy, so your number comes later. Come back here to see it.'}</p><dl className="more"><dt>Name</dt><dd>@{k.pass.handle}</dd><dt>Number</dt><dd>{mine.number ? mine.number.toLocaleString('en') : 'Comes later today'}</dd><dt>Seal</dt><dd>{k.pass.seal}</dd><dt>Wallet</dt><dd>{k.wallet!.slice(0, 6)}…{k.wallet!.slice(-4)}</dd></dl></>}
          {bad && <p className="bad" role="alert">{bad}</p>}{mine?.state === 'new' && mine.number > 0 && s.open && <div className="do"><button className="btn wide" onClick={() => go(2)}>Hand in new links</button></div>}{(mine?.state === 'yes' || mine?.state === 'human') && mine.number > 0 && <div className="do"><a className="btn wide" {...to('/check')}>Get your card</a></div>}
          <Card pass={k.pass} />
          <div className="do"><a className="btn line" {...to('/ink')}>What the seal is made of</a></div>
        </>}
      </div></div></section>
    </main>
  )
}

/** Asks for a name and presses the seal. The dots on the drum are noise until the real ones come out. */
function Press({ onPass }: { onPass: (p: Pass) => void }) {
  const [name, setName] = useState(''), [bad, setBad] = useState(''), [busy, setBusy] = useState(false), drum = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    if (!busy) return; const g = drum.current!.getContext('2d')!, m = g.createImageData(256, 48); let raf = 0, last = 0
    const turn = (t: number) => { raf = requestAnimationFrame(turn); if (t - last < 40) return; last = t; for (let y = 0; y < 48; y++) { const w = (.5 + .5 * Math.sin(y * .3 - t * .012)) ** 3; for (let x = 0; x < 256; x++) m.data.set(Math.random() < .06 + .5 * w ? [13, 11, 24, 255] : [0, 0, 0, 0], (y * 256 + x) * 4) } g.putImageData(m, 0, 0) }; raf = requestAnimationFrame(turn); return () => cancelAnimationFrame(raf)
  }, [busy])
  const go = async (e: FormEvent) => {
    e.preventDefault(); const h = name.trim().replace(/^(https?:\/\/)?(www\.)?(x|twitter)\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); if (!/^[A-Za-z0-9_]{1,15}$/.test(h)) { setBad(new Refused('handle').message); return }
    setBad(''); setBusy(true); try { const [p] = await Promise.all([press(h), new Promise(r => setTimeout(r, matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 1100))]); onPass(p) } catch (e) { setBad((e as Error).message); setBusy(false) }
  }
  return (
    <form className="ask" onSubmit={go}>
      <label>Your X username<input value={name} onChange={e => { setName(e.target.value); setBad('') }} placeholder="@name" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} /></label>
      {bad && <p className="bad" role="alert">{bad}</p>}{busy && <canvas ref={drum} className="drum" width={256} height={48} aria-hidden />}
      <div className="do"><button className="btn wide" disabled={busy || !name.trim()}>{busy ? 'Mixing 512 secrets' : 'Press my pass'}</button></div>
    </form>
  )
}
/** The pass as a picture. It is a real one, so that a phone can keep it with a long press: browsers inside other apps ignore downloads without a word, and an iPhone puts them in Files, not in Photos. */
function Card({ pass }: { pass: Pass }) {
  const [pic, setPic] = useState<{ file: File; url: string } | null>(null), [note, say] = useState('')
  useEffect(() => {
    let on = true, url = ''; setPic(null); say('');
    passFile(pass).then(p => { if (on) setPic({ file: new File([p], `qink-night-shift-${pass.handle}.png`, { type: 'image/png' }), url: url = URL.createObjectURL(p) }) }).catch(() => on && say('The picture did not load. Refresh the page.')); return () => { on = false; if (url) URL.revokeObjectURL(url) }
  }, [pass])
  const phone = matchMedia('(pointer: coarse)').matches, share = Boolean(phone && pic && navigator.canShare?.({ files: [pic.file] })), hold = 'Press and hold the pass above, then save the picture. If that does nothing, take a screenshot, or open qinks.app/list in Safari or Chrome.'
  const down = () => { const a = document.createElement('a'); a.href = pic!.url; a.download = pic!.file.name; a.click(); say(phone ? `Not in your photos? ${hold}` : 'It is in your downloads. Attach it to your quote.') }
  const keepIt = () => (share ? navigator.share({ files: [pic!.file] }).then(() => say(`Not in your photos? ${hold}`), e => say((e as Error).name === 'AbortError' ? '' : hold)) : down())
  return <>{pic ? <img src={pic.url} className="pass" width={CARD.w} height={CARD.h} data-ready alt={`Night shift pass of @${pass.handle}, seal number ${pass.seal}`} /> : <div className="pass" aria-hidden />}
    <div className="do"><button className="btn wide" disabled={!pic} onClick={keepIt}>{share ? 'Save the pass to your phone' : 'Save the pass'}</button>{!phone && 'ClipboardItem' in window && <button className="btn line" disabled={!pic} onClick={() => navigator.clipboard.write([new ClipboardItem({ 'image/png': pic!.file })]).then(() => say('Copied. Paste it into your quote.'), () => say('This browser does not copy pictures. Save it instead.'))}>Copy it</button>}</div>{phone && pic && !note && <p className="quiet more">You can also press and hold the pass to save it.</p>}{note && <p className="quiet more" role="status">{note}</p>}</>
}
