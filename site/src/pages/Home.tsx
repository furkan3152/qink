import { useEffect, type ReactNode } from 'react'
import { pictureOf } from '../cats/Portrait'
import { CATS, LINKS } from '../config'
import { DOORS } from '../doors'
import { Doors } from '../ui/Doors'
import { useList } from '../list/api'
import { useBuilding, useLift } from '../ui/Stage'
import { to } from '../ui/route'
import type { Status } from '../status'
import { roomAt } from '../works/rooms'

/** What hangs in the press room tonight: the cats with a job, in a new order each time, and the one without a twin. */
const GOOD = [389, 547, 630, 640, 696, 839, 910, 1110, 1473, 1596, 1683, 1810, 1934, 2074, 2103, 2176, 2446, 2466, 2547, 2721, 2887, 2896, 3144, 3146, 3306]
const handful = () => [...GOOD].sort(() => Math.random() - .5).slice(0, 8)

const FLOORS = [['attic', 'Attic'], ['wall', 'Poster room'], ['press', 'Press room'], ['canary', 'Canary room'], ['cellar', 'Cellar']] as const
const Room = ({ id, children }: { id: string; children: ReactNode }) => <section className="room" id={id}><div><div className="sheet">{children}</div></div></section>
/** What the poster room does while a sheet is being read: which lights lead, and what the cat is looking at. */
const SCENES: Record<string, { mood: Record<string, number>; interest: [number, number] | null; aside: number }> = {
  two: { mood: { lamp: .6, moon: 1.5 }, interest: [1, -.2], aside: 0 },
  what: { mood: {}, interest: null, aside: 0 },
  before: { mood: { lamp: .34, amb: .75, moon: 1.5, old: 1.9 }, interest: [-1, -.05], aside: -70 },
  doors: { mood: { old: .45, moon: .8 }, interest: null, aside: 46 },
}

export function Home({ status, preview, onAlarm }: { status: Status; preview: boolean; onAlarm: (on: boolean) => void }) {
  const b = useBuilding(), { floor, bar } = useLift(b), { minted, bounty, silent } = status, list = Boolean(useList().open)
  const ride = (id: string) => (e: { preventDefault(): void }) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }) }
  useEffect(() => () => onAlarm(false), [])
  useEffect(() => { if (b) void b.hang(roomAt('press'), handful().map(n => pictureOf(n, silent ? 'alarm' : 'awake'))) }, [b, silent])
  useEffect(() => { if (b) void b.hang(roomAt('wall'), handful().map(n => pictureOf(n, silent ? 'alarm' : 'awake'))) }, [b, silent])
  useEffect(() => {
    if (!b) return; const seen = new IntersectionObserver(l => { for (const e of l) if (e.isIntersecting) { const s = SCENES[(e.target as HTMLElement).dataset.scene!]; b.mood = s.mood; b.interest = s.interest; b.aside = s.aside } }, { rootMargin: matchMedia('(max-width: 859px)').matches ? '-62% 0px -30% 0px' : '-45% 0px -45% 0px' })
    document.querySelectorAll('[data-scene]').forEach(e => seen.observe(e)); return () => { seen.disconnect(); b.mood = {}; b.interest = null; b.aside = 0 }
  }, [b])
  useEffect(() => { if (b && floor !== roomAt('wall')) { b.mood = {}; b.interest = null; b.aside = 0 } }, [b, floor])
  // the vault stays shut for a moment, so that the mark on it can be read, and then it opens
  useEffect(() => { if (!b || floor !== roomAt('cellar')) return; const t = setTimeout(() => { b.doorTo = 1 }, 1600); return () => { clearTimeout(t); b.doorTo = 0 } }, [b, floor])
  return (
    <main>
      <ol className="lift" aria-label="Floors">
        {FLOORS.map(([id, name], i) => <li key={id}>{i === 0 && <i ref={bar} />}<a href={'#' + id} onClick={ride(id)} aria-current={floor === i ? 'true' : undefined}><b>{FLOORS.length - i}</b>{name}</a></li>)}
      </ol>
      <Room id="attic">
        <h1>Post-quantum cats</h1>
        <p>3,333 of them, made of ink and living on Ink. Each one opens a vault for the day a quantum computer can sign with your wallet.</p>
        <div className="do">
          {DOORS.mint ? <a className="btn wide" href={LINKS.opensea}>Mint on OpenSea</a> : <a className="btn wide" {...to('/list')}>{list ? 'Join the night shift' : 'Night shift wanted'}</a>}
          <a className="btn line" href="#wall" onClick={ride('wall')}>What is this?</a><a className="btn line" {...to('/cats')}>The cats</a>{list && <a className="btn line" {...to('/check')}>Am I on the list?</a>}
        </div>
        <hr />
        <dl>{minted === null || !DOORS.mint ? <><dt>Mint</dt><dd>Not open yet</dd></> : <><dt>Minted</dt><dd>{minted.toLocaleString('en')} of {CATS.toLocaleString('en')}</dd></>}{!DOORS.mint && <><dt><a {...to('/list')}>The list</a></dt><dd>{list ? 'Open' : 'Opens on X'}</dd></>}<dt>Chain</dt><dd>Ink</dd></dl>
      </Room>
      <section className="room long" id="wall"><div>
        <div className="sheet" data-scene="two">
          <h2>Two things are being built</h2>
          <figure className="machine"><img src="/machine.webp" width={320} height={192} alt="A quantum computer: gold plates and loops of wire, hanging in a dark room" loading="lazy" decoding="async" /></figure>
          <p>One is a quantum computer big enough to work out a private key from a wallet that has signed before. Nobody has one today, and nobody knows the date.</p>
          <p>The other is a vault that does not depend on that kind of key. A cat is building it, and this is its workshop.</p>
          <div className="do"><a className="btn wide" {...to('/ink')}>How it holds</a></div>
        </div>
        <div className="sheet" data-scene="what">
          <h2>What is Q!NK?</h2>
          <p>A collection of 3,333 pixel cats on Ink, and a post-quantum vault that every one of them can open.</p>
          <ul className="states">{([['awake', 'Awake', 'In your wallet. Keep it or trade it.'], ['asleep', 'Asleep', 'In its vault, guarding what you put there.'], ['alarm', 'Alarmed', 'If wallet signatures are ever broken.']] as const).map(([e, name, text]) => <li key={e}><img src={pictureOf(389, e)} width={160} height={160} loading="lazy" decoding="async" alt="" /><span><b>{name}</b>{text}</span></li>)}</ul>
          <p>The cats are ordinary NFTs. The vault is the new part. It does not listen to your wallet key. It listens to 24 words that you keep on paper.</p>
        </div>
        <div className="sheet" data-scene="before">
          <h2>It used to be FheCat</h2>
          <p>That is the poster underneath. FheCat’s cats were born encrypted, with the help of another network. On mainnet that network has to let you in first, and we never got in.</p>
          <p>So we kept the cats and changed the lock. Q!NK brings its own contracts, and they need nobody’s permission to run.</p>
          <div className="do"><a className="btn wide" {...to('/fhecat')}>Read the whole story</a></div>
        </div>
        <div className="sheet" data-scene="doors">
          <h2>What is open</h2>
          <Doors />
          {!DOORS.mint && <p className="quiet more">There is no mint link yet. If somebody sends you one, it is not ours.</p>}
        </div>
      </div></section>
      <Room id="press">
        <h2>Hung up to dry</h2>
        <p>A printing plate is the mirror image of its print, so the cats come in pairs: same place, mirrored pose, swapped colours. One of the 3,333 has no other half.</p>
        <p>Yours will come out wet: a puddle with two eyes. It gets its face when the mint is over, and nobody can know which one before that.</p>
        <div className="do"><a className="btn wide" {...to('/cats')}>See every cat</a></div>
      </Room>
      <Room id="canary">
        <h2>{silent ? 'It has stopped' : preview ? 'If it stops' : 'Still singing'}</h2>
        {silent || preview
          ? <p>Somebody signed for an address that nobody has the key to. The old ink can be copied. Every cat in the collection changes its picture, for good, and only the vaults still hold.</p>
          : <p>This canary guards an address on Ink that nobody has ever had the key to. The day somebody signs for it anyway, ordinary wallet signatures can be forged, and the bird goes quiet.</p>}
        {!silent && <div className="do"><button className="btn wide" onClick={() => onAlarm(!preview)} aria-pressed={preview}>{preview ? 'Let it sing again' : 'What if it stops?'}</button></div>}
        {!DOORS.canary && !preview && <p className="quiet more">Its cage is not on the chain yet. Until it is, this one only shows you how it works.</p>}
        {bounty && <><hr /><dl><dt>Bounty for silencing it</dt><dd>{bounty} ETH</dd></dl></>}
      </Room>
      <Room id="cellar">
        {DOORS.vaults ? <>
          <h2>One cat opens one vault</h2>
          <p>Carry a cat down and it falls asleep inside. The door then listens to a new kind of key, made only of hashes. Put anything you like in there with it.</p>
          <div className="do"><a className="btn wide" {...to('/vault')}>Open a vault</a><a className="btn line" {...to('/ink')}>How it holds</a></div>
          <p className="quiet" style={{ marginTop: 18 }}>No outside audit yet. You can practise with a pretend cat first.</p></> : <>
          <h2>The vault is being built</h2>
          <p>Down here every cat will open one vault. The cat falls asleep inside, and the door listens to a new kind of key, made only of hashes. For now it is all hammering.</p>
          <div className="do"><button className="btn wide" onClick={() => b?.knock()}>Lend a paw</button><a className="btn line" {...to('/ink')}>How it holds</a></div>
          <p className="quiet" style={{ marginTop: 18 }}>The vaults open after the mint. No outside audit yet.</p></>}
      </Room>
    </main>
  )
}
