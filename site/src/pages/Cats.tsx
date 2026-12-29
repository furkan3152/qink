import { memo, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react'
import { CATS } from '../config'
import { FACES, HATS, MOUTHS, NECKS, PLACES, TAILS, useBook, type Cat } from '../cats/book'

import { pictureOf, type Edition } from '../cats/Portrait'
import { DOORS } from '../doors'
import { useStatus } from '../status'
import { go, to } from '../ui/route'

const FAMILIES: [string, (c: Cat) => string | undefined][] = [
  ['Place', c => PLACES[c.place]], ['Coat', c => c.coat], ['Light', c => c.light], ['Head', c => HATS[c.hat] || 'Bare'], ['Face', c => FACES[c.face] || 'Bare'], ['Mouth', c => MOUTHS[c.mouth] || 'Nothing'], ['Neck', c => NECKS[c.neck] || 'Bare'],
  ['Pupil', c => c.pupil], ['Iris', c => c.iris], ['Mood', c => c.mood], ['Tail', c => TAILS[c.tail]], ['Side', c => c.side], ['Job', c => c.job],
]
const ODD = 'The other half is missing'
type Picked = Record<string, string[]>
const read = (): { picked: Picked; q: string; pairs: boolean } => { const u = new URLSearchParams(location.search), picked: Picked = {}; for (const [f] of FAMILIES) { const v = u.get(f.toLowerCase()); if (v) picked[f] = v.split('~') } return { picked, q: u.get('q') ?? '', pairs: u.has('pairs') } }

const Print = memo(({ plate, name, edition }: { plate: number; name: string; edition: Edition }) => <li><a {...to('/cats/' + plate)}><img src={pictureOf(plate, edition)} width={160} height={160} loading="lazy" decoding="async" alt="" /><span><b>{name}</b>{plate}</span></a></li>)
const STEP = matchMedia('(pointer: coarse)').matches ? 48 : 120

export function Cats() {
  const book = useBook(), s = useStatus(), [{ picked, q, pairs }, set] = useState(read), [shown, setShown] = useState(STEP), more = useRef<HTMLDivElement>(null), [open, setOpen] = useState(() => matchMedia('(min-width: 860px)').matches)
  const change = (n: Partial<ReturnType<typeof read>>) => { const v = { picked, q, pairs, ...n }, u = new URLSearchParams(); for (const [f, l] of Object.entries(v.picked)) if (l.length) u.set(f.toLowerCase(), l.join('~')); if (v.q) u.set('q', v.q); if (v.pairs) u.set('pairs', ''); const x = u.toString(); history.replaceState(null, '', location.pathname + (x ? '?' + x : '')); set(v); setShown(STEP) }
  const flip = (f: string, v: string) => { const l = picked[f] ?? []; change({ picked: { ...picked, [f]: l.includes(v) ? l.filter(x => x !== v) : [...l, v] } }) }
  const passes = (c: Cat) => FAMILIES.every(([f, g]) => !picked[f]?.length || picked[f].includes(g(c) ?? ''))
  const typed = useDeferredValue(q), text = typed.trim().toLowerCase(), found = useMemo(() => {
    if (!book) return []; let l = book.filter(c => passes(c) && (!text || (/^\d+$/.test(text) ? String(c.plate) === text : c.name.toLowerCase().includes(text))))
    if (pairs) { const seen = new Set<number>(), out: Cat[] = []; for (const c of l) { if (seen.has(c.plate)) continue; const t = c.twin ? book[c.twin - 1] : null, two = t ? (c.side === 'Plate' ? [c, t] : [t, c]) : [c]; two.forEach(x => { seen.add(x.plate); out.push(x) }) } l = out }
    return l
  }, [book, picked, text, pairs])
  // a cat counts for a choice if nothing but that family stands in its way
  const counts = useMemo(() => {
    const out: Record<string, [string, number][]> = {}; if (!book) return out; const all = FAMILIES.map(() => new Map<string, number>()), want = FAMILIES.map(([f]) => (picked[f]?.length ? new Set(picked[f]) : null))
    for (const c of book) { const has = FAMILIES.map(([, g]) => g(c)); let no = 0, where = -1; want.forEach((w, i) => { if (w && !w.has(has[i] ?? '')) { no++; where = i } }); has.forEach((v, i) => { if (v) all[i].set(v, (all[i].get(v) ?? 0) + (!no || (no === 1 && where === i) ? 1 : 0)) }) }
    FAMILIES.forEach(([f], i) => { out[f] = [...all[i]].sort((a, b) => b[1] - a[1]) }); return out
  }, [book, picked])
  useEffect(() => { const el = more.current; if (!el) return; const o = new IntersectionObserver(e => { if (e[0].isIntersecting) setShown(n => n + STEP) }, { rootMargin: '900px' }); o.observe(el); return () => o.disconnect() }, [book, found])
  const any = Object.values(picked).some(l => l.length) || Boolean(text), edition = s.silent ? 'alarm' : 'awake'
  const lucky = () => { const l = found.length ? found : book!; go('/cats/' + l[Math.floor(Math.random() * l.length)].plate) }

  return (
    <main className="wall">
      <aside><div className="sheet">
        {!DOORS.mint && <p className="stub">Nobody owns one yet. Looking is free.</p>}
        <h1>The cats</h1>
        <p>{s.dry ? 'The ink is dry. Every number has found its picture.' : `All ${CATS.toLocaleString('en')} prints. Which one belongs to which number is only settled after the mint, by the hash of a block nobody has seen yet.`}</p>
        <form className="ask" onSubmit={e => e.preventDefault()} role="search"><label>Name or print number<input value={q} onChange={e => change({ q: e.target.value })} spellCheck={false} autoComplete="off" /></label></form>
        <div className="do"><button className="btn line" aria-pressed={pairs} onClick={() => change({ pairs: !pairs })}>Twins together</button><button className="btn line" onClick={lucky} disabled={!book}>Any cat</button></div>
        <p className="more"><button className="plain" onClick={() => change({ picked: { Job: (counts.Job ?? []).map(([v]) => v).filter(v => v !== ODD) }, q: '', pairs: true })} disabled={!book}>The ones with a trade</button><a className="plain" {...to('/cats/1110')}>The one without a twin</a></p>
        <details open={open} onToggle={e => setOpen(e.currentTarget.open)}><summary>Sort them out</summary>
          {FAMILIES.map(([f]) => <details key={f} className="family" open={Boolean(picked[f]?.length) || undefined}><summary>{f}{picked[f]?.length ? <b>{picked[f].join(', ')}</b> : null}</summary><ul>{counts[f]?.map(([v, n]) => <li key={v}><button aria-pressed={picked[f]?.includes(v) ?? false} onClick={() => flip(f, v)} disabled={!n && !picked[f]?.includes(v)}><span>{v}</span><i>{n}</i></button></li>)}</ul></details>)}
        </details>
      </div></aside>
      <section aria-label="Prints">
        <p className="count" aria-live="polite">{book ? <>{found.length === CATS ? 'All of them' : `${found.length.toLocaleString('en')} ${found.length === 1 ? 'cat' : 'cats'}`}{any && <button className="plain" onClick={() => change({ picked: {}, q: '' })}>Show all</button>}</> : 'Hanging them up'}</p>
        {book && !found.length && <p>No cat looks like that. Take one of the choices off.</p>}
        <ul className={pairs ? 'prints pairs' : 'prints'}>{found.slice(0, shown).map(c => <Print key={c.plate} plate={c.plate} name={c.name} edition={edition} />)}</ul>
        {shown < found.length && <div ref={more} className="more" />}
      </section>
    </main>
  )
}
