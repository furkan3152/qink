import type { Address, Hex } from 'viem'
import type { Call } from './digests'

export type VaultState = { address: Address; key: Hex; guard: Address; nonce: bigint; eth: bigint; heir: Hex; patience: number; lastSeen: number; cats: number[] }
/** What the vault pages need from a chain. `live.ts` talks to Ink, `practice.ts` plays the chain in memory. */
export interface Cellar {
  readonly practice: boolean
  readonly chain: number
  readonly vaults: Address
  readonly cats: Address
  who: Address | null
  connect(): Promise<Address>
  myCats(progress?: (part: number) => void): Promise<number[]>
  open(cat: number, key: Hex, guard: Address, proof: Hex): Promise<Address>
  read(vault: Address): Promise<VaultState>
  /** Finds a vault by the number of the cat inside, by its own address, or by the key that opened it. */
  find(q: { cat?: number; address?: string; key?: Hex }): Promise<Address | null>
  run(vault: Address, calls: Call[], deadline: bigint, sig: Hex): Promise<void>
  inherit(vault: Address, guard: Address, sig: Hex): Promise<void>
  /** Seconds. The practice cellar lets you move this forward. */
  now(): number
  known(): Address[]
}
const SHELF = 'qink-vaults'
export function shelf(practice: boolean) { const k = SHELF + (practice ? '-practice' : ''); return { list(): Address[] { try { return JSON.parse(localStorage.getItem(k) || '[]') } catch { return [] } }, add(a: Address) { const l = this.list(); if (!l.includes(a)) try { localStorage.setItem(k, JSON.stringify([a, ...l])) } catch { /* private window */ } } } }
