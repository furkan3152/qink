// Signs for the Solidity tests. Usage: node seal.mjs key <seed byte> | node seal.mjs sign <seed byte> <32-byte digest>
import { slh_dsa_sha2_128s as slh } from '@noble/post-quantum/slh-dsa.js'
const [, , what, seed, digest] = process.argv, bytes = (h) => Uint8Array.from(Buffer.from(h.replace(/^0x/, ''), 'hex'))
const pair = slh.keygen(new Uint8Array(48).fill(Number(seed)))
const out = what === 'key' ? pair.publicKey : slh.sign(bytes(digest), pair.secretKey, { context: new TextEncoder().encode('QINK-VAULT-V1'), extraEntropy: false })
process.stdout.write('0x' + Buffer.from(out).toString('hex'))
