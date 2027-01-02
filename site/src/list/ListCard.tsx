import { useEffect, useState, type ReactNode } from 'react'
import { to } from '../ui/route'
import { CARD } from './card'
import { wallFile, WALLS } from './wall'

/** The card of a person: with a place on the list, or only known to be no bot. It can be hung on another wall, kept, and shown on X. */
export function ListCard({ handle, cat, placed }: { handle: string; cat: number; placed: boolean }) {
  const [wall, setWall] = useState(cat % WALLS.length), [pic, setPic] = useState<{ file: File; url: string } | null>(null), [note, say] = useState<ReactNode>('')
  useEffect(() => {
    let on = true, url = ''; say('')
    wallFile(handle, cat, WALLS[wall], placed).then(p => { if (on) setPic({ file: new File([p], `qink-${placed ? 'list' : 'human'}-${handle}.png`, { type: 'image/png' }), url: url = URL.createObjectURL(p) }) }).catch(() => on && say('The card did not load. Refresh the page.')); return () => { on = false; if (url) setTimeout(() => URL.revokeObjectURL(url), 4000) }
  }, [handle, cat, wall, placed])
  const text = placed ? `On the Q!NK list with cat ${cat}.\n\nAre you? @Qinknft` : `Not a bot. Cat ${cat} checked.\n\nCan you say the same? @Qinknft`, link = 'https://qinks.app/check', post = `https://x.com/intent/post?${new URLSearchParams({ text, url: link })}`
  const phone = matchMedia('(pointer: coarse)').matches, share = Boolean(phone && pic && navigator.canShare?.({ files: [pic.file] })), hold = 'Press and hold the card to save it, then add it to your post.'
  const save = () => { const a = document.createElement('a'); a.href = pic!.url; a.download = pic!.file.name; a.click() }, open = (about: string) => { const w = window.open(post, '_blank'); if (w) w.opener = null; say(<>{about} <a href={post} target="_blank" rel="noreferrer">{w ? 'Open X again' : 'Open X'}</a></>) }
  const tell = async () => {
    if (share) { try { await navigator.share({ files: [pic!.file], text: `${text}\n${link}` }) } catch (e) { if ((e as Error).name !== 'AbortError') open(hold) } return }
    if (phone) return open(hold)
    try { await navigator.clipboard.write([new ClipboardItem({ 'image/png': pic!.file })]); open('The card is copied. Paste it into your post.') } catch { save(); open('The card is in your downloads. Add it to your post.') }
  }
  return <>
    {pic ? <img key={pic.url} src={pic.url} className="pass lit" width={CARD.w} height={CARD.h} data-ready alt={`@${handle} is ${placed ? 'on the list' : 'not a bot'}, with cat ${cat}`} /> : <div className="pass dark" aria-hidden />}
    <p>{placed ? 'You have a place. The wallet you handed in can mint before everybody else.' : 'You are a person, and the cat knows it. This is not a place yet. We give the places to people ourselves, and this page shows when you have one.'}</p>
    <div className="do"><button className="btn wide" disabled={!pic} onClick={tell}>Share it on X</button><button className="btn line" disabled={!pic} onClick={() => setWall(w => (w + 1) % WALLS.length)}>Another wall</button>{!phone && <button className="btn line" disabled={!pic} onClick={save}>Save it</button>}</div>
    <p className="quiet more" role="status">{note || (share ? 'Pick X in the menu. The card goes with it.' : phone ? 'You can also press and hold the card to save it.' : <a {...to(`/cats/${cat}`)}>Meet cat {cat}</a>)}</p>
  </>
}
