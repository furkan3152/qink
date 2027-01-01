import { useSyncExternalStore } from 'react'
import { LIST } from '../config'
/** What the list says about itself. While nobody has answered yet, `open` is null. */
export type State = { open: boolean | null; post: string }
const SAID: Record<string, string> = {
  shut: 'The list has just closed.', slow: 'That was a lot of tries. Wait a while and come back.', handle: 'That is not an X username. Letters, numbers and _ only, 15 at most.', wallet: 'That is not a wallet address. It starts with 0x and has 42 characters.',
  quote: 'That is not a link to a post on X. Open your quote, press share, then copy the link.', reply: 'That is not a link to a post on X. Open your comment, press share, then copy the link.', 'quote-other': 'That quote belongs to a different username than yours.', 'reply-other': 'That comment belongs to a different username than yours.',
  unseen: 'X does not show one of those posts. Check both links, and open your account if it is private. If you have just posted, wait a minute and try again.', elsewhere: 'Those posts are yours, but they are not about our post. Quote our post, then hand in the link to that quote.', busy: 'The list is very busy. Your place is safe. Ask again in a minute.', unreal: 'These do not look like your quote and your comment. Open each of them on X, press share, and copy both links again.', same: 'The quote and the comment need to be two different posts, both of them yours.', seal: 'Your pass is missing. Go back and press it again.', 'handle-taken': 'This username is already on the list.', 'wallet-taken': 'This wallet is already on the list, under another name.', 'link-taken': 'Somebody has already handed in one of these links.', nobody: 'Nobody is on the list with that name and that wallet.',
}
export class Refused extends Error { constructor(public code: string) { super(SAID[code] ?? 'The list did not answer. Nothing was saved. Try again in a minute.') } }
export async function ask<T>(at: string, body?: object, token?: string): Promise<T> {
  const [method, path] = at.split(' '); let r: Response, j: T & { error?: string }
  try { r = await fetch(LIST + path, { method, headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(token ? { Authorization: 'Bearer ' + token } : {}) }, body: body && JSON.stringify(body), signal: AbortSignal.timeout(15000) }); j = await r.json() } catch { throw new Refused('silent') }
  if (!r.ok) throw new Refused(j.error ?? 'broken'); return j
}
let now: State = { open: null, post: '' }, asked = 0; const heard = new Set<() => void>()
export async function refresh() { asked = Date.now(); try { now = await ask<State>('GET /state') } catch { now = { ...now, open: now.open ?? false } } heard.forEach(f => f()) }
export const useList = () => useSyncExternalStore(f => { heard.add(f); if (Date.now() - asked > 45_000) void refresh(); return () => heard.delete(f) }, () => now)
