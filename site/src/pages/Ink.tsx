import { useEffect, useRef, useState } from 'react'
import { CATS, isLive, LINKS, LIVE } from '../config'
import { pictureOf } from '../cats/Portrait'
import { DOORS } from '../doors'
import { useStatus } from '../status'
import { to } from '../ui/route'
import { Vat } from '../vault/Vat'

/** A signature drawn bit by bit, as wide as the page allows. Every one on this page uses the same size of dot. */
function Dots({ bytes, seed, label }: { bytes: number; seed: number; label: string }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!, draw = () => {
      const room = c.parentElement!.clientWidth, k = room < 600 ? 1 : 2, W = Math.max(60, Math.floor(room / k)), H = Math.ceil(bytes * 8 / W); if (c.width === W) return; c.width = W; c.height = H; c.style.width = W * k + 'px'
      const g = c.getContext('2d')!, d = g.createImageData(W, H); let x = seed; for (let i = 0; i < bytes * 8; i++) { x ^= x << 13; x ^= x >>> 17; x ^= x << 5; if (x & 1) d.data.set([13, 11, 24, 255], i * 4) } g.putImageData(d, 0, 0)
    }, o = new ResizeObserver(draw); o.observe(c.parentElement!); return () => o.disconnect()
  }, [])
  return <canvas ref={ref} width={1} height={1} className="dots" role="img" aria-label={label} />
}
const Address = ({ name, at }: { name: string; at: string }) => <><dt>{name}</dt><dd>{at ? <a href={`${LINKS.explorer}/address/${at}`} target="_blank" rel="noreferrer">{at.slice(0, 8)}…{at.slice(-6)}</a> : 'Not on the chain yet'}</dd></>

export function Ink() {
  const s = useStatus(), [part, setPart] = useState(0)
  return (
    <main className="ink">
      <section className="view"><img src="/machine.webp" width={480} height={288} alt="A quantum computer: gold plates and loops of wire, hanging in a dark room" decoding="async" />
        <div className="sheet"><h1>One hidden number</h1>
          <p>That is all your wallet has. Whoever works it out can sign as you.</p><p>Nobody can do that today. A big enough quantum computer could, so we build vaults that have no such number.</p>
          <div className="do"><a className="btn wide" {...to('/vault')}>{DOORS.vaults ? 'Open a vault' : 'See the vault'}</a><a className="btn line wide" {...to('/list')}>Get your pass</a></div>
        </div>
      </section>

      <section className="band paper-band"><h2>The new ink is thicker</h2>
        <div className="weigh">
          <p><b>65</b> bytes, the signature of your wallet</p><div><Dots bytes={65} seed={7331} label="65 bytes drawn as dots, a thin line" /></div>
          <p><b>7,856</b> bytes, the signature of a vault</p><div><Dots bytes={7856} seed={991} label="7,856 bytes drawn as dots, a thick block" /></div>
        </div>
      </section>

      <section className="band stir"><div className="tray"><Vat onStir={p => setPart(p)} /></div>
        <div><h2>Easy to mix, no way back</h2><p>A vault signs with hashes, and a hash is like mixing ink.</p><p className="cue">{part < 1 ? 'Stir the tray.' : 'Now separate it again. That is what a thief would have to do.'}</p></div>
      </section>

      <section className="band"><h2>What happens to your cat</h2>
        <ol className="frames">
          <li><img src="/ink/mix.webp" width={240} height={240} alt="The cat in a barrel of ink" loading="lazy" /><b>You mix a key</b>24 words, made in your browser and never sent anywhere.</li>
          <li><img src="/ink/down.webp" width={240} height={240} alt="The cat in front of the open vault" loading="lazy" /><b>You send the cat down</b>One ordinary transfer to a vault that only your key opens.</li>
          <li><img src={pictureOf(389, s.silent ? 'alarm' : 'asleep')} width={160} height={160} alt="The cat asleep behind the round window" loading="lazy" /><b>It falls asleep</b>The picture changes on OpenSea too. Everybody sees it is not for sale.</li>
          <li><img src={pictureOf(389, s.silent ? 'alarm' : 'awake')} width={160} height={160} alt="The same cat awake" loading="lazy" /><b>Your words wake it</b>Without a signature from them the vault does nothing.</li>
        </ol>
      </section>

      <section className="band paper-band"><h2>What holds, what does not</h2>
        <div className="holds">
          <div><h3>Holds</h3><ul><li>Somebody forges your wallet’s signature</li><li>Your wallet key is stolen</li><li>Somebody finds your 24 words, if you set the second lock</li><li>You lose the words, if you named an heir</li></ul></div>
          <div className="not"><h3>Not covered</h3><ul><li>A mistake in our contracts. No outside audit yet</li><li>Ink itself, its bridge or its operators fail. They still sign with the old ink</li><li>A token whose owner can freeze or move it</li><li>Cats that stay in your wallet. They are ordinary NFTs</li></ul></div>
        </div>
      </section>

      <section className="view bird"><img src="/ink/canary.webp" width={640} height={300} alt="A yellow bird in a cage on a desk, with the cat next to it" loading="lazy" decoding="async" />
        <div className="sheet"><h2>The canary</h2><p>An address whose key nobody has ever known, not even us. A signature from it can only be a forgery.</p><p>If one turns up, the bird stops singing and all {CATS.toLocaleString('en')} pictures turn red for good.</p></div>
      </section>

      <section className="band small"><h2>The small print</h2>
        <div>
          <details><summary>The recipe</summary><p>It is called SLH-DSA. The US standards office, NIST, published it as FIPS 205 in 2024 for signatures that still hold when the old ones do not. That is what people mean by post-quantum. The set we use is SHA2-128s.</p><p>Ink has no built-in way to check such a signature, so we wrote a contract that does. Checking one takes roughly 760,000 gas, about as much as a handful of token swaps.</p></details>
          <details><summary>What else a vault can do</summary><p>It takes whatever you send to its address on Ink: ETH, tokens, other NFTs. You can add your wallet as a second lock, change the key, or name an heir whose words start working after a silence you choose. While a cat sleeps, OpenSea’s own permission to move cats does not reach it.</p></details>
          <details><summary>The seal on your pass</summary><p>The <a {...to('/list')}>night shift pass</a> carries a small version of the same idea. Your browser rolls 512 secrets and hashes every one. Then your name decides, bit by bit, which 256 of them are shown. Those are the dots.</p><p>Anybody can hash the dots and see that they fit. Nobody can sign another name with them, because the other half is thrown away. Leslie Lamport described it in 1979, and SLH-DSA grew out of it. It works once, which is enough for a pass.</p></details>
          <details><summary>How the canary works</summary><p>We took the sentence “Q!NK canary. Nobody holds the key to this bird.”, hashed it, and used the result as a point on the curve every wallet uses. That point has an address. Anybody can repeat the sum.</p><p>The contract pays whatever it holds to the first valid signature and then goes silent. It only works in one direction. If it stops, the curve is broken. If it sings, that proves nothing: somebody who can forge signatures and prefers to keep quiet would go elsewhere first.</p></details>
          <details><summary>Which cat you get</summary><p>All {CATS.toLocaleString('en')} prints are finished and <a {...to('/cats')}>on show</a>. The folder they are in is fixed before anybody can know the order. When the mint is over the contract names a block that does not exist yet, and its hash turns the whole row by some number of places. Your cat is wet until then. After that nobody can change it.</p></details>
          <details><summary>The contracts</summary><dl><Address name="Cats" at={LIVE.cats} /><Address name="Vaults" at={LIVE.vaults} /><Address name="Signature check" at={LIVE.seal} /><Address name="Canary" at={LIVE.canary} /></dl><p>There is no owner who can open, stop or upgrade a vault. The collection has an owner, for the mint page and the royalties. <a href={LINKS.source} target="_blank" rel="noreferrer">All of the code is public</a>.</p></details>
          <p className="last">{isLive ? 'Nobody outside has audited it. ' : 'It is not live yet and nobody outside has audited it. '}Until somebody does, treat a vault as a place for a cat and pocket money. This project used to be called <a {...to('/fhecat')}>FheCat</a>. Q!NK is not run by, or connected to, Ink, Kraken, OpenSea or NIST.</p>
        </div>
      </section>
    </main>
  )
}
