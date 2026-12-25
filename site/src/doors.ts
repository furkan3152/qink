import { LINKS, LIVE } from './config'

/** Which doors visitors may use. Each one opens on its own: turn the word to true, push, done. Contracts that are already on the chain do not open anything by themselves. */
const OPEN = { cats: true, list: false, mint: false, vaults: false, canary: false, practice: false }

/** A rehearsal opens everything. */
const all = Boolean(import.meta.env.VITE_DEPLOYED), up = Boolean(LIVE.cats)
export const DOORS = { cats: OPEN.cats, practice: OPEN.practice, list: OPEN.list && Boolean(LINKS.list), mint: up && (all || (OPEN.mint && Boolean(LIVE.opensea))), vaults: up && (all || OPEN.vaults), canary: up && (all || OPEN.canary) }
