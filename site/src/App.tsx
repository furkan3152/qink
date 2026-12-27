import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import pages from './pages.json'
import { Home } from './pages/Home'
import { useStatus } from './status'
import { Mark } from './ui/Mark'
import { to, useRoute } from './ui/route'
import { Stage } from './ui/Stage'
import type { Sound } from './sound'
import type { Building } from './works/building'

const Vault = lazy(() => import('./pages/Vault').then(m => ({ default: m.Vault }))), Cats = lazy(() => import('./pages/Cats').then(m => ({ default: m.Cats }))), Cat = lazy(() => import('./pages/Cat').then(m => ({ default: m.Cat }))), Ink = lazy(() => import('./pages/Ink').then(m => ({ default: m.Ink }))), Story = lazy(() => import('./pages/Story').then(m => ({ default: m.Story }))), List = lazy(() => import('./pages/List').then(m => ({ default: m.List }))), Admin = lazy(() => import('./pages/Admin').then(m => ({ default: m.Admin }))), Desk = lazy(() => import('./pages/Desk').then(m => ({ default: m.Desk })))

export function App() {
  const path = useRoute().replace(/(.)\/$/, '$1'), s = useStatus(), [preview, setPreview] = useState(false), [loud, setLoud] = useState(false), sound = useRef<Sound | null>(null), house = useRef<Building | null>(null)
  const alarm = s.silent || preview, inside = path === '/' || path === '/vault' || path === '/list', cat = /^\/cats\/(\d+)$/.exec(path)
  useEffect(() => { document.documentElement.classList.toggle('alarm', alarm) }, [alarm])
  useEffect(() => { if (!cat) document.title = (pages as Record<string, { title: string }>)[path]?.title ?? 'Q!NK' }, [path])
  const hear = async () => { const on = !loud; setLoud(on); if (!sound.current) sound.current = new (await import('./sound')).Sound(() => house.current); sound.current.play(on) }
  const here = (p: string) => (path === p || path.startsWith(p + '/') ? { 'aria-current': 'page' as const } : {})
  return (
    <>
      <header className={inside ? 'bar' : 'bar solid'}><a className="mark" {...to('/')} aria-label="Q!NK, home"><Mark /></a><nav><a {...to('/list')} {...here('/list')}>Night shift</a><a {...to('/cats')} {...here('/cats')}>Cats</a><a {...to('/vault')} {...here('/vault')}>Vault</a><a {...to('/ink')} {...here('/ink')}>Quantum</a><a {...to('/fhecat')} {...here('/fhecat')}>Story</a>{inside && <button className="hear" onClick={hear} aria-pressed={loud}>{loud ? 'Sound off' : 'Sound on'}</button>}</nav></header>
      <Suspense fallback={null}>
        {inside ? <Stage alarm={alarm} onHouse={b => { house.current = b }}>{path === '/' ? <Home status={s} preview={preview} onAlarm={setPreview} /> : path === '/list' ? <List /> : <Vault />}</Stage>
          : path === '/cats' ? <Cats /> : cat ? <Cat plate={Number(cat[1])} onAlarm={setPreview} /> : path === '/ink' ? <Ink /> : path === '/fhecat' ? <Story /> : path === '/desk' ? <Desk /> : path === '/admin' ? <Admin />
            : <main className="page"><div className="sheet"><h1>Wrong floor</h1><p>There is nothing on this one.</p><div className="do"><a className="btn wide" {...to('/')}>Back to the lift</a></div></div></main>}
      </Suspense>
    </>
  )
}
