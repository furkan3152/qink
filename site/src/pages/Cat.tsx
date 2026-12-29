import { useEffect, useRef, useState } from 'react'
import { CATS, isLive } from '../config'
import { attributes, useBook, type Cat as Kind } from '../cats/book'
import type { LiveCat } from '../cats/live'
import { pictureOf, type Edition } from '../cats/Portrait'
import { savePoster } from '../cats/poster'
import { DOORS } from '../doors'
import { useStatus } from '../status'
import { go, to } from '../ui/route'

const NIGHTS: [Edition, string][] = [['awake', 'Awake'], ['asleep', 'In a vault'], ['alarm', 'If the canary stops']], number = (n: number) => n.toLocaleString('en')

/** How many cats share a trait, counted once for the whole visit. */
let tally: Map<string, number> | null = null
const share = (book: Kind[], k: string, v: string) => { if (!tally) { tally = new Map(); for (const c of book) for (const [a, b] of attributes(c) as string[][]) tally.set(`${a}|${b}`, (tally.get(`${a}|${b}`) ?? 0) + 1) } return tally.get(`${k}|${v}`) ?? 0 }

export function Cat({ plate, onAlarm }: { plate: number; onAlarm: (on: boolean) => void }) {
  const book = useBook(), s = useStatus(), cat = book?.[plate - 1], twin = cat?.twin ? book![cat.twin - 1] : null, box = useRef<HTMLDivElement>(null), live = useRef<LiveCat | null>(null), now = useRef<Kind | null>(null), tonight = useRef<Edition>('awake'), [moving, setMoving] = useState(false), [night, setNight] = useState<Edition>(s.silent ? 'alarm' : 'awake')
  useEffect(() => { onAlarm(night === 'alarm'); return () => onAlarm(false) }, [night])
  useEffect(() => {
    if (matchMedia('(pointer: coarse)').matches) return // a phone shows the finished picture: drawing this fur live would make the page stick
    let shut = () => {}, gone = false; void import('../cats/live').then(m => { if (!gone) shut = begin(m.LiveCat) ?? shut }).catch(() => {}); return () => { gone = true; shut() }
  }, [])
  const begin = (Kind: typeof LiveCat) => {
    const el = box.current!, c = document.createElement('canvas'); let l: LiveCat; try { l = new Kind(c) } catch { return } el.append(c); live.current = l; if (now.current) { l.set(tonight.current); l.show(now.current) } l.onReady = () => setMoving(true)
    const move = (e: PointerEvent) => { const r = c.getBoundingClientRect(); l.pointer = [(e.clientX - r.left) / r.width * 2 - 1, 1 - (e.clientY - r.top) / r.height * 2].map(v => v * 1.6) as [number, number] }, out = () => { l.pointer = null }
    addEventListener('pointermove', move); document.documentElement.addEventListener('pointerleave', out); const up = (e: PointerEvent) => { if (e.pointerType === 'touch') out() }; addEventListener('pointerup', up)
    return () => { l.stop(); c.remove(); live.current = null; removeEventListener('pointermove', move); removeEventListener('pointerup', up); document.documentElement.removeEventListener('pointerleave', out) }
  }
  now.current = cat ?? null; tonight.current = night
  useEffect(() => { if (cat) { live.current?.show(cat); document.title = cat.name === 'Q!NK' ? 'Q!NK, the odd one' : `${cat.name}, Q!NK` } }, [cat])
  useEffect(() => { live.current?.set(night) }, [night])
  if (!(plate >= 1 && plate <= CATS)) return <main className="page"><div className="sheet"><h1>No such print</h1><p>They run from 1 to 3,333.</p><div className="do"><a className="btn wide" {...to('/cats')}>All cats</a></div></div></main>
  return (
    <main className="hang">
      <figure className="paper" data-side={cat?.side}>
        <div className="picture" ref={box} data-moving={moving || undefined}><img key={plate + night} src={pictureOf(plate, night)} fetchPriority="high" width={160} height={160} alt={cat ? `${cat.name}, ${attributes(cat).map(([, v]: string[]) => v).join(', ')}` : ''} /></div>
        <figcaption><span>{plate}/{CATS}</span><b>{cat?.name}</b><span>{cat?.side === 'Plate' ? 'plate' : cat?.side === 'Print' ? 'print' : 'the only one'}</span></figcaption>
      </figure>
      <aside><div className="sheet">
        <h1>{cat?.name ?? '…'}</h1>
        {cat && <>
          <div className="nights" role="group" aria-label="Edition">{NIGHTS.map(([e, name]) => <button key={e} aria-pressed={night === e} onClick={() => setNight(e)}>{name}</button>)}</div>
          {twin ? <a className="twin" {...to('/cats/' + twin.plate)}><img src={pictureOf(twin.plate, night)} width={80} height={80} alt="" /><span>{cat.side === 'Plate' ? 'Printed as' : 'Printed from'}<b>{twin.name}</b></span></a> : <p>3,333 is an odd number. Everybody else came off the press in pairs.</p>}
          <dl className="traits">{attributes(cat).filter(([k]: string[]) => k !== 'Side').map(([k, v]: string[]) => <div key={k}><dt>{k}</dt><dd>{v}<i>{k === 'Inks' ? '' : number(share(book!, k, v))}</i></dd></div>)}</dl>
          <div className="do"><button className="btn wide" onClick={() => savePoster(cat, night)}>Make a poster</button><button className="btn line" onClick={() => save(cat, night)}>Save the picture</button><button className="btn line" onClick={() => go('/cats/' + (1 + Math.floor(Math.random() * CATS)))}>Another cat</button></div>
          {!DOORS.mint && <p className="quiet more">Nobody owns this one yet. Which number it gets is settled after the mint.</p>}
          {isLive && s.dry && <p className="quiet more">This is number {((plate - 1 - s.shift + CATS) % CATS) + 1} on the chain.</p>}
        </>}
      </div></aside>
    </main>
  )
}

/** Enlarges the print nineteen times without softening a pixel. */
async function save(cat: Kind, e: Edition) {
  const i = new Image(); i.src = pictureOf(cat.plate, e); await i.decode(); const c = document.createElement('canvas'); c.width = c.height = 3040; const g = c.getContext('2d')!; g.imageSmoothingEnabled = false; g.drawImage(i, 0, 0, 3040, 3040)
  c.toBlob(b => { const u = URL.createObjectURL(b!), a = document.createElement('a'); a.href = u; a.download = `qink-${cat.plate}${e === 'awake' ? '' : '-' + e}.png`; a.click(); setTimeout(() => URL.revokeObjectURL(u), 9000) }, 'image/png')
}
