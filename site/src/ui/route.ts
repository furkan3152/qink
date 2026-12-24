import { useSyncExternalStore, type MouseEvent } from 'react'
const heard = new Set<() => void>(), tell = () => heard.forEach(f => f())
addEventListener('popstate', tell)
export function go(to: string) { if (to === location.pathname + location.hash) return; history.pushState(null, '', to); scrollTo(0, 0); tell() }
export const useRoute = () => useSyncExternalStore(f => (heard.add(f), () => heard.delete(f)), () => location.pathname.replace(/(?<=.)\/$/, ""))
/** Props for a plain link that changes the page without loading it again. */
export const to = (href: string) => ({ href, onClick: (e: MouseEvent) => { if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return; e.preventDefault(); go(href) } })
