import deployed from './deployed.json'

/** Fill in `deployed.json` after launch with what the launch desk prints. Empty strings mean "not live yet". `VITE_DEPLOYED` stands in for it during a rehearsal. */
export const LIVE = (import.meta.env.VITE_DEPLOYED ? JSON.parse(import.meta.env.VITE_DEPLOYED) : deployed) as { cats: string; vaults: string; canary: string; seal: string; opensea: string; block: number }
export const isLive = Boolean(LIVE.cats)
export const CATS = 3333
export const LINKS = { opensea: LIVE.opensea, explorer: 'https://explorer.inkonchain.com', source: 'https://github.com/furkan3152/qink' }
export type Address = `0x${string}`
