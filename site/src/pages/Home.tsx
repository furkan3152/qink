import { useEffect, type ReactNode } from 'react'
import { pictureOf } from '../cats/Portrait'
import { CATS, isLive, LINKS } from '../config'
import { useBuilding, useLift } from '../ui/Stage'
import { to } from '../ui/route'
import type { Status } from '../status'
import { roomAt } from '../works/rooms'

/** What hangs in the press room tonight: the cats with a job, in a new order each time, and the one without a twin. */
const GOOD = [389, 547, 630, 640, 696, 839, 910, 1110, 1473, 1596, 1683, 1810, 1934, 2074, 2103, 2176, 2446, 2466, 2547, 2721, 2887, 2896, 3144, 3146, 3306]
const handful = () => [...GOOD].sort(() => Math.random() - .5).slice(0, 8)

const FLOORS = [['attic', 'Attic'], ['press', 'Press room'], ['canary', 'Canary room'], ['cellar', 'Cellar']] as const
const Room = ({ id, children }: { id: string; children: ReactNode }) => <section className="room" id={id}><div><div className="sheet">{children}</div></div></section>

export function Home({ status, preview, onAlarm }: { status: Status; preview: boolean; onAlarm: (on: boolean) => void }) {
  const b = useBuilding(), { floor, bar } = useLift(b), { minted, bounty, silent } = status
  const ride = (id: string) => (e: { preventDefault(): void }) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  useEffect(() => () => onAlarm(false), [])
  useEffect(() => { if (b) void b.hang(roomAt('press'), handful().map(n => pictureOf(n, silent ? 'alarm' : 'awake'))) }, [b, silent])
  // the vault stays shut for a moment, so that the mark on it can be read, and then it opens
  useEffect(() => { if (!b || floor !== roomAt('cellar')) return; const t = setTimeout(() => { b.doorTo = 1 }, 1600); return () => { clearTimeout(t); b.doorTo = 0 } }, [b, floor])
  return (
    <main>
      <ol className="lift" aria-label="Floors">
        {FLOORS.map(([id, name], i) => <li key={id}>{i === 0 && <i ref={bar} />}<a href={'#' + id} onClick={ride(id)} aria-current={floor === i ? 'true' : undefined}><b>{4 - i}</b>{name}</a></li>)}
      </ol>
      <Room id="attic">
        <h1>3,333 cats made of ink</h1>
        <p>Each one can open a vault that a stolen wallet key cannot.</p>
        <div className="do">
          {isLive ? <a className="btn wide" href={LINKS.opensea}>Mint on OpenSea</a> : <a className="btn wide" {...to('/cats')}>Meet the cats</a>}
          <a className="btn line" href="#press" onClick={ride('press')}>Ride down</a>
        </div>
        <hr />
        <dl><dt>Minted</dt><dd>{minted === null ? 'Opens soon on OpenSea' : `${minted.toLocaleString('en')} of ${CATS.toLocaleString('en')}`}</dd><dt>Chain</dt><dd>Ink</dd></dl>
      </Room>
      <Room id="press">
        <h2>Hung up to dry</h2>
        <p>A printing plate is the mirror image of its print, so the cats come in pairs: same place, mirrored pose, swapped colours. One of the 3,333 has no other half.</p>
        <div className="do"><a className="btn wide" {...to('/cats')}>See every cat</a></div>
      </Room>
      <Room id="canary">
        <h2>{silent ? 'It has stopped' : preview ? 'If it stops' : 'Still singing'}</h2>
        {silent || preview
          ? <p>Somebody signed for an address that nobody has the key to. The old ink can be copied. Every cat in the collection changes its picture, for good, and only the vaults still hold.</p>
          : <p>This canary guards an address on Ink that nobody has ever had the key to. The day somebody signs for it anyway, ordinary wallet signatures can be forged, and the bird goes quiet.</p>}
        {!silent && <div className="do"><button className="btn wide" onClick={() => onAlarm(!preview)} aria-pressed={preview}>{preview ? 'Let it sing again' : 'What if it stops?'}</button></div>}
        {bounty && <><hr /><dl><dt>Bounty for silencing it</dt><dd>{bounty} ETH</dd></dl></>}
      </Room>
      <Room id="cellar">
        <h2>One cat opens one vault</h2>
        <p>Carry a cat down and it falls asleep inside. The door then listens to a new kind of key, made only of hashes. Put anything you like in there with it.</p>
        <div className="do"><a className="btn wide" {...to('/vault')}>Open a vault</a><a className="btn line" {...to('/ink')}>How it holds</a></div>
        <p className="quiet" style={{ marginTop: 18 }}>No outside audit yet. You can practise with a pretend cat first.</p>
      </Room>
    </main>
  )
}
