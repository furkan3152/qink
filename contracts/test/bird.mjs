// Works out the canary's address without Solidity: node test/bird.mjs
import { keccak_256 as keccak } from '@noble/hashes/sha3.js'
const P = 2n ** 256n - 2n ** 32n - 977n, big = (b) => BigInt('0x' + Buffer.from(b).toString('hex')), word = (n) => Uint8Array.from(Buffer.from(n.toString(16).padStart(64, '0'), 'hex'))
const pow = (b, e) => { let r = 1n; for (b %= P; e; e >>= 1n, b = b * b % P) if (e & 1n) r = r * b % P; return r }
export function bird(sentence = 'Q!NK canary. Nobody holds the key to this bird.') {
  const seed = keccak(new TextEncoder().encode(sentence))
  for (let i = 0n; ; i++) {
    const x = big(keccak(Buffer.concat([seed, word(i)]))) % P, rhs = (x ** 3n + 7n) % P; let y = pow(rhs, (P + 1n) / 4n)
    if (y * y % P !== rhs) continue
    if (y & 1n) y = P - y
    return { tries: Number(i) + 1, x: '0x' + x.toString(16), y: '0x' + y.toString(16), address: '0x' + Buffer.from(keccak(Buffer.concat([word(x), word(y)]))).toString('hex').slice(24) }
  }
}
if (process.argv[1]?.endsWith('bird.mjs')) console.log(bird())
