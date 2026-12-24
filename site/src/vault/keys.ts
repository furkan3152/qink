import { entropyToMnemonic, mnemonicToEntropy, validateMnemonic } from '@scure/bip39'
import { wordlist } from '@scure/bip39/wordlists/english.js'
import { sha256 } from '@noble/hashes/sha2.js'
import { concatBytes } from '@noble/hashes/utils.js'
import { bytesToHex, hexToBytes, type Hex } from 'viem'

let worker: Worker | null = null, n = 0
const waiting = new Map<number, [(v: never) => void, (e: Error) => void]>()
function ask<T>(m: object, move: Transferable[] = []): Promise<T> {
  if (!worker) {
    worker = new Worker(new URL('./press.worker.ts', import.meta.url), { type: 'module' })
    worker.onmessage = e => { const w = waiting.get(e.data.id); waiting.delete(e.data.id); if (!w) return; if (e.data.error) w[1](new Error(e.data.error)); else w[0](e.data as never) }
    worker.onerror = () => { waiting.forEach(w => w[1](new Error('This browser could not start the press.'))); waiting.clear(); worker = null }
  }
  const id = ++n; return new Promise<T>((ok, no) => { waiting.set(id, [ok as never, no]); worker!.postMessage({ ...m, id }, move) })
}

/** 24 fresh words. The browser's random numbers are enough on their own; the stirring is hashed in on top. */
export function freshWords(stirred: Uint8Array): string[] { return entropyToMnemonic(sha256(concatBytes(crypto.getRandomValues(new Uint8Array(32)), stirred)), wordlist).split(' ') }
export const tidy = (text: string) => text.toLowerCase().replace(/[^a-z\s]/g, ' ').trim().split(/\s+/).filter(Boolean)
/** Says what is wrong with a list of words, or nothing if they are fine. */
export function fault(words: string[]): string | null {
  const odd = words.find(w => !wordlist.includes(w)); if (odd) return `“${odd}” is not one of the words we use.`
  if (words.length !== 24) return `That is ${words.length} ${words.length === 1 ? 'word' : 'words'}. A key has 24.`
  return validateMnemonic(words.join(' '), wordlist) ? null : 'These words do not belong together. Check the order and the spelling.'
}
export const isWord = (w: string) => wordlist.includes(w)
export async function publicKey(words: string[]): Promise<Hex> { return bytesToHex((await ask<{ pub: Uint8Array }>({ seed: mnemonicToEntropy(words.join(' '), wordlist) })).pub) }
export async function sign(words: string[], digest: Hex): Promise<Hex> { return bytesToHex((await ask<{ sig: Uint8Array }>({ seed: mnemonicToEntropy(words.join(' '), wordlist), digest: hexToBytes(digest) })).sig) }
export async function check(sig: Hex, digest: Hex, pub: Hex): Promise<boolean> { return (await ask<{ ok: boolean }>({ check: { sig: hexToBytes(sig), digest: hexToBytes(digest), pub: hexToBytes(pub) } })).ok }

/* A locked copy of the words, for people who would rather keep a file and a password. */
const ROUNDS = 1_000_000, b64 = (b: Uint8Array) => btoa(String.fromCharCode(...b)), un64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0))
async function lockFrom(password: string, salt: Uint8Array<ArrayBuffer>, rounds: number, use: KeyUsage) {
  const raw = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveKey'])
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: rounds }, raw, { name: 'AES-GCM', length: 256 }, false, [use])
}
export async function lockedCopy(words: string[], password: string, vault: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12))
  const box = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await lockFrom(password, salt, ROUNDS, 'encrypt'), new TextEncoder().encode(words.join(' ')))
  return JSON.stringify({ kind: 'qink-key', version: 1, vault, rounds: ROUNDS, salt: b64(salt), iv: b64(iv), box: b64(new Uint8Array(box)) }, null, 1)
}
export async function openCopy(file: string, password: string): Promise<string[]> {
  let j: { kind?: string; version?: number; rounds: number; salt: string; iv: string; box: string }
  try { j = JSON.parse(file) } catch { throw new Error('That is not a Q!NK key file.') }
  if (j.kind !== 'qink-key' || j.version !== 1 || !(j.rounds >= 100_000 && j.rounds <= 20_000_000)) throw new Error('That is not a Q!NK key file.')
  try { return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: un64(j.iv) }, await lockFrom(password, un64(j.salt), j.rounds, 'decrypt'), un64(j.box))).split(' ') } catch { throw new Error('Wrong password for this file.') }
}
