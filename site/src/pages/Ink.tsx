import { useEffect, useRef, useState } from 'react'
import { CATS, isLive, LINKS, LIVE } from '../config'
import { pictureOf } from '../cats/Portrait'
import { DOORS } from '../doors'
import { useStatus } from '../status'
import { Doors } from '../ui/Doors'
import { to } from '../ui/route'
import { Vat } from '../vault/Vat'

/** Signatures at the same scale: one dot is one bit. */
function Dots({ bytes, seed, label }: { bytes: number; seed: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null), W = 248, H = Math.ceil(bytes * 8 / W)
  useEffect(() => { const g = ref.current!.getContext('2d')!, d = g.createImageData(W, H); let x = seed; for (let i = 0; i < bytes * 8; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; if (x & 1) d.data.set([13, 11, 24, 255], i * 4) } g.putImageData(d, 0, 0) }, [])
  return <canvas ref={ref} width={W} height={H} className="dots" role="img" aria-label={label} />
}
const Address = ({ name, at }: { name: string; at: string }) => <><dt>{name}</dt><dd>{at ? <a href={`${LINKS.explorer}/address/${at}`} target="_blank" rel="noreferrer">{at.slice(0, 8)}…{at.slice(-6)}</a> : 'Not on the chain yet'}</dd></>

export function Ink() {
  const s = useStatus(), [part, setPart] = useState(0)
  return (
    <main className="strip">
      <img className="sleeper" src={pictureOf(389, s.silent ? 'alarm' : 'asleep')} width={160} height={160} alt="A cat asleep behind the round window of a vault" />
      <div className="stubs">
        <section className="sheet"><h1>How it holds</h1>
          <figure className="machine"><img src="/machine.webp" width={320} height={192} alt="A quantum computer: gold plates and loops of wire, hanging in a dark room" decoding="async" /></figure>
          <p>Your wallet signs with a curve. Somewhere behind the curve is one number, and whoever works it out can write your signature. Nobody can do that today. A big enough quantum computer could.</p>
          <p>A vault has no curve and no hidden number. Its signatures are made of hashes, and a hash is like mixing ink: easy to do, and there is no way back.</p>
          <Vat onStir={p => setPart(p)} /><p className="quiet">{part < 1 ? 'Stir it.' : 'Now separate it again. That is what a thief would have to do.'}</p>
        </section>
        <section className="sheet"><h2>The new ink is thicker</h2>
          <div className="scale"><figure><Dots bytes={65} seed={7331} label="65 bytes drawn as dots, two thin lines" /><figcaption>Your wallet’s signature, 65 bytes</figcaption></figure><figure><Dots bytes={7856} seed={991} label="7,856 bytes drawn as dots, a large dense square" /><figcaption>A vault’s signature, 7,856 bytes</figcaption></figure></div>
          <p>The recipe is called SLH-DSA. The US standards office, NIST, published it as FIPS 205 in 2024 for exactly this purpose: signatures that still hold when the old ones do not. That is what people mean by post-quantum. The set we use is SHA2-128s.</p>
          <p>Ink has no built-in way to check such a signature, so we wrote a contract that does. Checking one takes roughly 760,000 gas, about as much as a handful of token swaps.</p>
        </section>
        <section className="sheet"><h2>The seal on your pass</h2>
          <p>The <a {...to('/list')}>night shift pass</a> carries a small version of the same idea. Your browser rolls 512 secrets and hashes every one. Then your name decides, bit by bit, which 256 of them are shown. Those are the dots.</p>
          <p>Anybody can hash the dots and see that they fit. Nobody can sign another name with them, because the other half is thrown away. Leslie Lamport described it in 1979, and SLH-DSA grew out of it. It works once, which is enough for a pass.</p>
        </section>
        <section className="sheet"><h2>What happens to your cat</h2>
          <ol className="steps">
            <li><b>You mix a key.</b> It becomes 24 words, made in your browser. They are never sent anywhere.</li>
            <li><b>You send the cat down.</b> It is an ordinary transfer. The cellar builds a vault for your key and puts the cat inside.</li>
            <li><b>It falls asleep.</b> Its picture changes everywhere, on OpenSea too, so everybody can see it is not for sale.</li>
            <li><b>Your words wake it.</b> The vault does nothing without a signature from them. While it sleeps, OpenSea’s own permission to move cats does not reach it.</li>
          </ol>
          <p>The vault takes whatever else you send to its address on Ink: ETH, tokens, other NFTs. You can add your wallet as a second lock, change the key, or name an heir whose words start working after a silence you choose.</p>
          <div className="do"><a className="btn wide" {...to('/vault')}>{DOORS.vaults ? 'Open a vault' : 'Watch it being built'}</a></div>
        </section>
        <section className="sheet"><h2>What holds, what does not</h2>
          <table><tbody>
            <tr><th>Somebody forges your wallet’s signature</th><td>Holds</td></tr>
            <tr><th>Your wallet key is stolen</th><td>Holds</td></tr>
            <tr><th>Somebody finds your 24 words</th><td>Holds only with the second lock</td></tr>
            <tr><th>You lose the words</th><td>Gone, unless you named an heir</td></tr>
            <tr><th>A mistake in our contracts</th><td>Not covered. No outside audit yet</td></tr>
            <tr><th>Ink itself, its bridge or its operators fail</th><td>Not covered. They still sign with the old ink</td></tr>
            <tr><th>A token whose owner can freeze or move it</th><td>Not covered</td></tr>
            <tr><th>Cats that stay in your wallet</th><td>Not covered. They are ordinary NFTs</td></tr>
          </tbody></table>
        </section>
        <section className="sheet"><h2>The canary</h2>
          <p>We took a sentence, hashed it, and used the result as a point on the curve every wallet uses. That point has an address. Because it came out of a hash, nobody has ever known its key, and that includes us.</p>
          <p>So a valid signature from that address can only be a forgery. The canary contract pays whatever it holds to the first one, and then goes silent for good. All 3,333 pictures switch to their alarm edition at that moment.</p>
          <p>It only works in one direction. If it stops, the curve is broken. If it sings, that proves nothing: somebody who can forge signatures and prefers to keep quiet would go elsewhere first.</p>
          <p className="quiet">The sentence is “Q!NK canary. Nobody holds the key to this bird.” Anybody can repeat the sum.</p>
        </section>
        <section className="sheet"><h2>Which cat you get</h2>
          <p>All {CATS.toLocaleString('en')} prints are finished and <a {...to('/cats')}>on show</a>. The folder they are in is fixed before anybody can know the order. When the mint is over the contract names a block that does not exist yet, and its hash turns the whole row by some number of places. Your cat is wet until then. After that nobody can change it.</p>
        </section>
        {!DOORS.vaults && <section className="sheet"><h2>What is open</h2><Doors /><p style={{ marginTop: 18 }}>Mint comes first, then the drying, then the vaults. We will say when on X, and this list changes on the same day.</p></section>}
        <section className="sheet"><h2>Read it yourself</h2>
          <dl><Address name="Cats" at={LIVE.cats} /><Address name="Vaults" at={LIVE.vaults} /><Address name="Signature check" at={LIVE.seal} /><Address name="Canary" at={LIVE.canary} /></dl>
          <p style={{ marginTop: 16 }}>There is no owner who can open, stop or upgrade a vault. The collection has an owner, for the mint page and the royalties. <a href={LINKS.source} target="_blank" rel="noreferrer">All of the code is public</a>.</p>
          <p>{isLive ? 'Nobody outside has audited it. ' : 'It is not live yet and nobody outside has audited it. '}Until somebody does, treat a vault as a place for a cat and pocket money.</p>
          <p>This project used to be called <a {...to('/fhecat')}>FheCat</a>.</p>
          <p className="quiet">Q!NK is not run by, or connected to, Ink, Kraken, OpenSea or NIST.</p>
        </section>
      </div>
    </main>
  )
}
