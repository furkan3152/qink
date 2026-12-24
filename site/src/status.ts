import { useSyncExternalStore } from 'react'
import { CATS, isLive } from './config'
/** What the chain says right now. Before launch everything stays null. */
export type Status = { minted: number | null; dry: boolean; shift: number; dryBlock: number; silent: boolean; bounty: string | null; vaults: number | null }
let now: Status = { minted: null, dry: false, shift: 0, dryBlock: 0, silent: false, bounty: null, vaults: null }, asked = 0
const heard = new Set<() => void>()
async function ask() {
  if (!isLive || Date.now() - asked < 45_000) return; asked = Date.now()
  try { now = { ...now, ...(await (await import('./vault/live')).status()) }; heard.forEach(f => f()) } catch (e) { console.warn('The chain did not answer', e) }
}
export const useStatus = () => useSyncExternalStore(f => { heard.add(f); void ask(); const i = setInterval(ask, 60_000); return () => { heard.delete(f); clearInterval(i) } }, () => now)
/** Picture number of a cat, or 0 while the cats are still wet. */
export const plateOf = (id: number, s: Status) => (s.dry ? ((id - 1 + s.shift) % CATS) + 1 : 0)
