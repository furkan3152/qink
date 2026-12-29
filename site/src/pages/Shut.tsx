import type { ReactNode } from 'react'
import { useBuilding, useFloor } from '../ui/Stage'
import { to } from '../ui/route'
import { ROOMS } from '../works/rooms'

/** What there is to read while no vault can be opened. */
export function Shut({ children }: { children?: ReactNode }) {
  const b = useBuilding()
  return <>
    <h1>Being built</h1>
    <p>This is where your cat will open its vault. The ring goes up plate by plate, and the door is still leaning against the wall.</p>
    <div className="do"><button className="btn wide" onClick={() => b?.knock()}>Lend a paw</button><a className="btn line" {...to('/ink')}>How it holds</a></div>
    <hr />
    <p>What you will do here, after the mint:</p>
    <ol className="steps short"><li><b>Bring a cat.</b> One cat opens one vault.</li><li><b>Mix a key.</b> It becomes 24 words on paper.</li><li><b>Let it sleep.</b> The door listens to your words, not to your wallet.</li></ol>
    {children}</>
}
/** The whole page while the doors are shut. Everything a vault needs stays where it is until then. */
export function Site() {
  useFloor(useBuilding(), ROOMS.length - 1)
  return <main className="deep site"><section className="room" id="vault"><div><div className="sheet"><Shut /></div></div></section></main>
}
