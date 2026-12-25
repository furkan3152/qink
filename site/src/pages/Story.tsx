import { useEffect, useRef } from 'react'
import { DOORS } from '../doors'
import { Doors } from '../ui/Doors'
import { to } from '../ui/route'

/** From FheCat to Q!NK. The same cat hangs on the left, and the new print is pasted over the old one while you read. */
export function Story() {
  const print = useRef<HTMLDivElement>(null), turn = useRef<HTMLElement>(null)
  useEffect(() => {
    const paste = () => { const phone = innerWidth < 860, k = phone ? (scrollY - 20) / 260 : (innerHeight * .92 - turn.current!.getBoundingClientRect().top) / (innerHeight * .62); print.current!.style.setProperty('--paste', String(Math.round(Math.min(1, Math.max(0, k)) * 20) / 20)) }
    paste(); addEventListener('scroll', paste, { passive: true }); addEventListener('resize', paste); return () => { removeEventListener('scroll', paste); removeEventListener('resize', paste) }
  }, [])
  return (
    <main className="strip story">
      <figure className="over">
        <div ref={print}><img src="/fhecat/then.png" width={32} height={32} alt="A FheCat: a grey pixel cat with headphones and a red scarf" /><img className="now" src="/cats/awake/402.png" width={160} height={160} alt="The same kind of cat in Q!NK, drawn with ink and fur" /><i /></div>
        <figcaption><span>FheCat, 32 × 32</span><span>Q!NK, 160 × 160</span></figcaption>
      </figure>
      <div className="stubs">
        <section className="sheet"><h1>FheCat is now Q!NK</h1>
          <p>We kept the cats and changed the lock.</p>
          <p>FheCat was a collection of 4,444 pixel cats that were born encrypted. Each cat’s DNA was drawn in secret and stayed secret until its owner wanted to look. There was an arena where they fought without anybody seeing the moves. It has been running on testnet since October. It never reached mainnet.</p>
        </section>
        <section className="sheet"><h2>Why it stopped</h2>
          <p>The encryption ran on a service next to Ethereum, Fhenix’s coprocessor. On mainnet that service can decide which contracts may call it. Without that access our contracts could not have drawn a single cat, and we did not get it.</p>
          <p>We had told you to expect a mint in October 2026. It did not happen, and this is why. Nothing was ever sold on mainnet, so nobody is left holding a cat that does not work.</p>
          <p>About 2,000 of you came along anyway. Thank you.</p>
        </section>
        <section className="sheet" ref={turn}><h2>What we changed</h2>
          <p>The first rule of the new project was simple: the contracts must run without asking anybody. Q!NK checks its own signatures, in its own contract, on Ink. There is no other network in the middle and no list to get on.</p>
          <table><thead><tr><th /><td>FheCat</td><td>Q!NK</td></tr></thead><tbody>
            <tr><th>Cats</th><td>4,444</td><td>3,333</td></tr>
            <tr><th>Chain</th><td>Ethereum</td><td>Ink</td></tr>
            <tr><th>Size of a picture</th><td>32 × 32</td><td>160 × 160</td></tr>
            <tr><th>What the cryptography does</th><td>Hides the cat</td><td>Guards what you own</td></tr>
            <tr><th>Who has to let us in</th><td>Another network</td><td>Nobody</td></tr>
          </tbody></table>
        </section>
        <section className="sheet"><h2>What came with us</h2>
          <p>The cats, the pixels, and the rule that nobody can know which cat they are getting, not even us. In FheCat it was hidden by encryption. Here every picture is already on show, and a block that does not exist yet decides which face goes to which number.</p>
          <div className="do">{DOORS.cats && <a className="btn wide" {...to('/cats')}>See all 3,333</a>}</div>
          <p style={{ marginTop: 22 }}>The arena and the launchpad stay behind. They were built on the same service.</p>
        </section>
        <section className="sheet"><h2>What is new</h2>
          <ol className="steps">
            <li><b>One cat opens one vault.</b> It does not listen to your wallet key. It listens to 24 words and a signature made only of hashes, so a stolen wallet key does not open it.</li>
            <li><b>The cat sleeps inside.</b> Its picture changes, so everybody can see that it is guarding something.</li>
            <li><b>A canary watches the old lock.</b> If wallet signatures are ever broken, it stops singing, and all 3,333 pictures change for good.</li>
          </ol>
          <div className="do"><a className="btn wide" {...to('/vault')}>{DOORS.vaults ? 'Open a vault' : 'Watch it being built'}</a><a className="btn line" {...to('/ink')}>How it holds</a></div>
        </section>
        <section className="sheet"><h2>Where we are</h2>
          <Doors />
          <p style={{ marginTop: 18 }}>The contracts are written and tested, and we have played a whole mint through on a copy of Ink. They are not on the real chain yet, and nobody outside has audited them.</p>
        </section>
        <section className="sheet"><h2>If you were on the FheCat waitlist</h2>
          <p>It does not carry over, and neither do the cats from the test. Q!NK starts from zero. We would rather tell you now than let you sit in front of another door.</p>
          <p>{DOORS.list ? <>There is a new list, and it is open. <a {...to('/list')}>Put your name on it</a>.</> : <>There will be <a {...to('/list')}>a new list</a>. It is not open yet. When it opens, we will say so on X the same day.</>}</p>
          <p>There is no mint link yet. If somebody sends you one, it is not ours. We never write to you first, and we never ask for your 24 words.</p>
        </section>
      </div>
    </main>
  )
}
