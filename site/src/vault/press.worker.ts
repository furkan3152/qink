import { slh_dsa_sha2_128s as slh } from '@noble/post-quantum/slh-dsa.js'
import { hkdf } from '@noble/hashes/hkdf.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { utf8ToBytes } from '@noble/hashes/utils.js'

/** The heavy work, off the page: 32 bytes from the words become an SLH-DSA key, and the key signs. Nothing is kept between messages. */
type Ask = { id: number; seed: Uint8Array; digest?: Uint8Array } | { id: number; check: { sig: Uint8Array; digest: Uint8Array; pub: Uint8Array } }
const context = utf8ToBytes('QINK-VAULT-V1')
onmessage = (e: MessageEvent<Ask>) => {
  const m = e.data
  try {
    if ('check' in m) { postMessage({ id: m.id, ok: slh.verify(m.check.sig, m.check.digest, m.check.pub, { context }) }); return }
    const wide = hkdf(sha256, m.seed, undefined, utf8ToBytes('QINK-KEY-V1'), 48), pair = slh.keygen(wide); m.seed.fill(0); wide.fill(0)
    const sig = m.digest ? slh.sign(m.digest, pair.secretKey, { context }) : undefined; pair.secretKey.fill(0)
    if (sig && !slh.verify(sig, m.digest!, pair.publicKey, { context })) throw new Error('The seal came out smudged. Try again.')
    postMessage({ id: m.id, pub: pair.publicKey, sig })
  } catch (err) { postMessage({ id: m.id, error: (err as Error).message }) }
}
