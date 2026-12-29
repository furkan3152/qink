import { useSyncExternalStore, type MouseEvent } from 'react'
const heard = new Set<() => void>(), tell = () => heard.forEach(f => f())
addEventListener('popstate', tell)
type Page = { warm(): Promise<void>; readonly here: boolean }
let find: (path: string) => Page | null = () => null, latest = 0
/** Tells the links which page lies behind an address. */
export const pages = (f: typeof find) => { find = f }
/** Fetches a page ahead of time. Nobody has to know if that fails. */
export const warm = (href: string) => find(href.split(/[?#]/)[0])?.warm().catch(() => {})
/** The page that is open stays until the next one is ready. If the site has been renewed in the meantime, the browser fetches it whole. */
export async function go(to: string) {
  if (to === location.pathname + location.hash) return; const mine = ++latest, next = find(to.split(/[?#]/)[0])
  if (next && !next.here) try { await Promise.race([next.warm(), new Promise(r => setTimeout(r, 1500))]) } catch { if (mine === latest) location.assign(to); return }
  if (mine !== latest) return; history.pushState(null, '', to); scrollTo(0, 0); tell()
}
addEventListener('popstate', () => { latest++ })
export const useRoute = () => useSyncExternalStore(f => (heard.add(f), () => heard.delete(f)), () => location.pathname.replace(/(?<=.)\/$/, ""))
/** Props for a plain link that changes the page without loading it again. */
export const to = (href: string) => ({ href, onPointerDown: () => { void warm(href) }, onClick: (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); void go(href) } })
