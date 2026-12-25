import { useEffect } from 'react'
import { pictureOf } from '../cats/Portrait'
import { LINKS } from '../config'
import { DOORS } from '../doors'
import { useBuilding, useFloor } from '../ui/Stage'
import { roomAt } from '../works/rooms'

/** The list for the mint. It hangs in the poster room, empty until `list` opens in doors.ts. */
export function List() {
  const b = useBuilding(), wall = roomAt('wall'); useFloor(b, wall)
  useEffect(() => { if (b) void b.hang(wall, [402, 389, 1110, 547, 640, 910, 1473, 2466].map(n => pictureOf(n, 'awake'))) }, [b])
  return (
    <main className="deep site">
      <section className="room" id="list"><div><div className="sheet">
        <h1>{DOORS.list ? 'The list is open' : 'The list'}</h1>
        <p>{DOORS.list ? 'It is here and nowhere else. Nobody will write to you about it.' : 'It is not open yet. When it is, it hangs right here, and we say so on X the same day.'}</p>
        <ol className="names"><li><i><img src="/paw.png" width={16} height={16} alt="" /></i>No. 1110</li><li /><li /><li /></ol>
        {DOORS.list && <div className="do"><a className="btn wide" href={LINKS.list} target="_blank" rel="noreferrer">Put your name on it</a></div>}
        <p className="quiet">The cat signed first. Nobody else is on it, and the old FheCat list does not carry over.</p>
        {!DOORS.list && <p className="quiet">There is no form anywhere yet. If somebody sends you one, it is not ours. We never ask for your 24 words.</p>}
      </div></div></section>
    </main>
  )
}
