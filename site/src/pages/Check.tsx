import { useEffect, useRef, useState, type FormEvent } from 'react'
import { pictureOf } from '../cats/Portrait'
import { ask, Refused, useList } from '../list/api'
import { partner } from '../list/seal'
import { useBuilding, useFloor } from '../ui/Stage'
import { to } from '../ui/route'
import { ROOMS } from '../works/rooms'

type Stand = 'yes' | 'line' | 'new' | 'no' | 'nobody'
const SAYS: Record<Stand, [stamp: string, text: string]> = {
  yes: ['On the shift', 'You are approved. The wallet you handed in can mint before everybody else.'],
  line: ['Next in line', 'You are on the list, but all 2,222 places are taken. When one opens, it goes to the first in line.'],
  new: ['Still looking', 'We have your name, but X has not shown us your quote yet. We ask again every few minutes. If your account is private, open it. If you deleted a post, hand in new links.'],
  no: ['Not this time', 'You can still mint when it opens for everybody.'],
  nobody: ['Not here', 'We have nobody by this name. Check the spelling. If you changed your username on X, try the old one.'],
}
const QUEUE = [7, 404, 1201, 1888, 2570, 3002], mine = () => { try { return (JSON.parse(localStorage.getItem('qink-shift') ?? '{}') as { pass?: { handle: string } }).pass?.handle ?? '' } catch { return '' } }

/** Looks a name up on the list. Every name has its own cat: it is awake when that name is on the shift. */
export function Check() {
  const b = useBuilding(), list = useList(), [name, setName] = useState(mine), [found, setFound] = useState<{ handle: string; cat: number; state: Stand } | null>(null), [bad, setBad] = useState(''), [busy, setBusy] = useState(false), [turn, setTurn] = useState(0), ahead = useRef<HTMLImageElement[]>([]), card = useRef<HTMLDivElement>(null)
  useFloor(b, ROOMS.length - 1)
  useEffect(() => { ahead.current = QUEUE.map(c => Object.assign(new Image(), { src: pictureOf(c, 'awake') })) }, [])
  useEffect(() => { if (!busy || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = setInterval(() => setTurn(n => n + 1), 90); return () => clearInterval(t) }, [busy])
  useEffect(() => { if (found) card.current?.scrollIntoView({ block: 'center' }) }, [found])
  const go = async (e: FormEvent) => {
    e.preventDefault(); const handle = name.trim().replace(/^(https?:\/\/)?(www\.|mobile\.)?(x|twitter)\.com\//i, '').replace(/^@/, '').replace(/[/?].*$/, ''); setBad(''); setFound(null); if (!/^[A-Za-z0-9_]{1,15}$/.test(handle)) { setBad(new Refused('handle').message); return } setBusy(true)
    try {
      const [state, cat] = await Promise.all([ask<{ state: Stand }>('POST /check', { handle }).then(r => r.state, e => { if ((e as Refused).code === 'nobody') return 'nobody' as const; throw e }), partner(handle), new Promise(r => setTimeout(r, 700))])
      const pic = new Image(); pic.src = pictureOf(state === 'nobody' ? 0 : cat, state === 'yes' ? 'awake' : 'asleep'); await pic.decode().catch(() => {}); setFound({ handle, cat, state }); if (state === 'yes') b?.knock()
    } catch (e) { setBad((e as Refused).code === 'silent' || (e as Refused).code === 'broken' ? 'The list did not answer. Ask again in a minute.' : (e as Error).message) } finally { setBusy(false) }
  }
  const s = found?.state
  return (
    <main className="deep site"><section className="room" id="check"><div><div className="sheet">
      <h1>Am I on the list?</h1>
      <div className="card" ref={card} data-state={s} aria-live="polite">
        <img src={found ? pictureOf(s === 'nobody' ? 0 : found.cat, s === 'yes' ? 'awake' : 'asleep') : busy ? pictureOf(QUEUE[turn % QUEUE.length], 'awake') : pictureOf(0, 'awake')} width={160} height={160} alt="" />
        <div><b>{found ? '@' + found.handle : busy ? 'One moment' : 'Who goes there?'}</b><span>{found ? (s === 'nobody' ? 'No cat on duty' : `With cat ${found.cat}`) : busy ? 'The cat is reading the list' : 'The cat has the list'}</span></div>
        {found && <i key={found.handle}>{SAYS[found.state][0]}</i>}
      </div>
      {found && <p>{SAYS[found.state][1]}</p>}
      {s === 'yes' && <div className="do"><a className="btn wide" href={`https://x.com/intent/post?${new URLSearchParams({ text: `I am on the night shift with cat ${found!.cat}.\n\nAre you? @Qinknft`, url: 'https://qinks.app/check' })}`} target="_blank" rel="noreferrer">Tell X</a><a className="btn line wide" {...to(`/cats/${found!.cat}`)}>Meet cat {found!.cat}</a></div>}
      {(s === 'nobody' || s === 'new') && list.open && <div className="do"><a className="btn wide" {...to('/list')}>{s === 'new' ? 'Hand in new links' : 'Join the night shift'}</a></div>}
      <form className="ask" onSubmit={go}>
        <label>Your X username<input value={name} onChange={e => { setName(e.target.value); setBad('') }} placeholder="@name" autoCapitalize="none" autoCorrect="off" autoComplete="off" spellCheck={false} enterKeyHint="search" /></label>
        {bad && <p className="bad" role="alert">{bad}</p>}
        <div className="do"><button className={found ? 'btn line wide' : 'btn wide'} disabled={busy || !name.trim()}>{busy ? 'Reading the list' : found ? 'Look up another' : 'Look me up'}</button></div>
      </form>
    </div></div></section></main>
  )
}
