import { lazy, useState, type ComponentType } from 'react'
/** A page that is fetched before it is needed. Once it is here it shows at once, without an empty moment. */
export function later<P extends object>(load: () => Promise<ComponentType<P>>) {
  let page: ComponentType<P> | null = null
  const warm = () => load().then(p => { page = p }), Slow = lazy(() => warm().then(() => ({ default: page! })))
  const Page = (p: P) => { const [It] = useState<ComponentType<P>>(() => page ?? (Slow as unknown as ComponentType<P>)); return <It {...p} /> }
  return Object.assign(Page, { warm, get here() { return page !== null } })
}
