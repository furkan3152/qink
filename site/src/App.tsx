import { Suspense, useEffect, useRef, useState } from 'react'
import about from './pages.json'
import { Home } from './pages/Home'
import { DOORS } from './doors'
import { useStatus } from './status'
import { Mark } from './ui/Mark'
import { later } from './ui/later'
import { pages, to, useRoute, warm } from './ui/route'
import { Stage } from './ui/Stage'
import type { Sound } from './sound'
import type { Building } from './works/building'

const Vault = later<object>(() => (DOORS.vaults || DOORS.practice ? import('./pages/Vault').then(m => m.Vault) : import('./pages/Shut').then(m => m.Site))), Cats = later<object>(() => import('./pages/Cats').then(m => m.Cats)), Cat = later(() => import('./pages/Cat').then(m => m.Cat)), Ink = later<object>(() => import('./pages/Ink').then(m => m.Ink))
const Story = later<object>(() => import('./pages/Story').then(m => m.Story)), List = later<object>(() => import('./pages/List').then(m => m.List)), Check = later<object>(() => import('./pages/Check').then(m => m.Check)), Admin = later<object>(() => import('./pages/Admin').then(m => m.Admin)), Desk = later<object>(() => import('./pages/Desk').then(m => m.Desk))
const PAGES: Record<string, { warm(): Promise<void>; readonly here: boolean }> = { '/vault': Vault, '/cats': Cats, '/ink': Ink, '/fhecat': Story, '/list': List, '/check': Check, '/admin': Admin, '/desk': Desk }
pages(p => PAGES[p.replace(/(.)\/$/, '$1')] ?? (/^\/cats\/\d+\/?$/.test(p) ? Cat : null))

export function App() {
  const path = useRoute().replace(/(.)\/$/, '$1'), s = useStatus(), [preview, setPreview] = useState(false), [loud, setLoud] = useState(false), sound = useRef<Sound | null>(null), house = useRef<Building | null>(null)
  const alarm = s.silent || preview, inside = path === '/' || path === '/vault' || path === '/list' || path === '/check', cat = /^\/cats\/(\d+)$/.exec(path)
  useEffect(() => { document.documentElement.classList.toggle('alarm', alarm) }, [alarm])
  useEffect(() => { if (!cat) document.title = (about as Record<string, { title: string }>)[path]?.title ?? 'Q!NK' }, [path])
  // the other pages come over while nothing else is going on
  useEffect(() => { if ((navigator as { connection?: { saveData?: boolean } }).connection?.saveData) return; const t = setTimeout(() => ['/list', '/check', '/cats', '/cats/1', '/vault', '/ink', '/fhecat'].forEach(p => void warm(p)), 6000); return () => clearTimeout(t) }, [])
  // it is quiet on the pages without a room, and while nobody is looking
  useEffect(() => { const say = () => sound.current?.play(loud && inside && !document.hidden); say(); document.addEventListener('visibilitychange', say); return () => document.removeEventListener('visibilitychange', say) }, [loud, inside])
  const hear = async () => { const on = !loud; setLoud(on); if (!sound.current) sound.current = new (await import('./sound')).Sound(() => house.current); sound.current.play(on) }
  const here = (p: string) => (path === p || path.startsWith(p + '/') ? { 'aria-current': 'page' as const } : {})
  return (
    <>
      <header className={inside ? 'bar' : 'bar solid'}><a className="mark" {...to('/')} aria-label="Q!NK, home"><Mark /></a><nav><a {...to('/list')} {...here('/list')}>Night shift</a><a {...to('/cats')} {...here('/cats')}>Cats</a><a {...to('/vault')} {...here('/vault')}>Vault</a><a {...to('/ink')} {...here('/ink')}>Quantum</a><a {...to('/fhecat')} {...here('/fhecat')}>Story</a>{inside && <button className="hear" onClick={hear} aria-pressed={loud}>{loud ? 'Sound off' : 'Sound on'}</button>}</nav></header>
      <Suspense fallback={null}>
        {inside ? <Stage alarm={alarm} onHouse={b => { house.current = b }}>{path === '/' ? <Home status={s} preview={preview} onAlarm={setPreview} /> : path === '/list' ? <List /> : path === '/check' ? <Check /> : <Vault />}</Stage>
          : path === '/cats' ? <Cats /> : cat ? <Cat plate={Number(cat[1])} onAlarm={setPreview} /> : path === '/ink' ? <Ink /> : path === '/fhecat' ? <Story /> : path === '/desk' ? <Desk /> : path === '/admin' ? <Admin />
            : <main className="page"><div className="sheet"><h1>Wrong floor</h1><p>There is nothing on this one.</p><div className="do"><a className="btn wide" {...to('/')}>Back to the lift</a></div></div></main>}
      </Suspense>
    </>
  )
}
