/** A signature made only of hashes, small enough to press on a phone: Lamport's one-time scheme with SHA-256, the ancestor of the one the vaults use.
 *  There are 256 pairs of secrets. Every bit of the message opens one of the two, and the other 256 are thrown away. */
export type Pass = { handle: string; seal: string; sig: string }
const text = new TextEncoder(), hash = async (b: Uint8Array) => new Uint8Array(await crypto.subtle.digest('SHA-256', b as BufferSource)), bit = (d: Uint8Array, i: number) => (d[i >> 3] >> (7 - (i & 7))) & 1
const join = (l: Uint8Array[]) => { const o = new Uint8Array(l.length * 32); l.forEach((b, i) => o.set(b, i * 32)); return o }
export const sentence = (handle: string) => `Q!NK night shift: @${handle.toLowerCase()}`
export const pack = (b: Uint8Array) => { let s = ''; for (const x of b) s += String.fromCharCode(x); return btoa(s) }, unpack = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0))

export async function press(handle: string): Promise<Pass> {
  const secrets = Array.from({ length: 512 }, () => crypto.getRandomValues(new Uint8Array(32))), locks = await Promise.all(secrets.map(hash)), d = await hash(text.encode(sentence(handle))), open = Array.from({ length: 256 }, (_, i) => secrets[i * 2 + bit(d, i)])
  // anybody who has the locks can check it: hash what was opened and compare
  const good = (await Promise.all(open.map(hash))).every((h, i) => h.every((v, k) => v === locks[i * 2 + bit(d, i)][k])); secrets.forEach((s, i) => { if (i % 2 !== bit(d, i >> 1)) s.fill(0) }); if (!good) throw new Error('The seal smudged. Press it again.')
  return { handle, seal: [...(await hash(join(locks))).slice(0, 4)].map(x => x.toString(16).padStart(2, '0')).join('').toUpperCase(), sig: pack(join(open)) }
}
/** The cat on duty with you. The same name always gets the same one. */
export async function partner(handle: string) { const d = await hash(text.encode(sentence(handle))); return 1 + (new DataView(d.buffer).getUint32(0) % 3333) }
