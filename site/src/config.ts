import deployed from './deployed.json'

/** Fill in `deployed.json` after launch with what the launch desk prints. Empty strings mean "not live yet". `VITE_DEPLOYED` stands in for it during a rehearsal. */
export const LIVE = (import.meta.env.VITE_DEPLOYED ? JSON.parse(import.meta.env.VITE_DEPLOYED) : deployed) as { cats: string; vaults: string; canary: string; seal: string; opensea: string; block: number }
export const isLive = Boolean(LIVE.cats)
export const CATS = 3333
export const LINKS = { x: 'https://x.com/Qinknft', opensea: LIVE.opensea, explorer: 'https://explorer.inkonchain.com', source: 'https://github.com/furkan3152/qink' }
/** Where the list is kept, see `list/` at the top of the repository. It opens and closes from /admin. */
export const LIST = (import.meta.env.VITE_LIST as string | undefined) || 'https://qink-list.kletia.workers.dev'
export type Address = `0x${string}`
