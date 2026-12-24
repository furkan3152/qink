import { decodeFunctionData, getAddress, keccak256, toHex, type Address, type Hex } from 'viem'
import { CATS_ABI, VAULT } from './abi'
import type { Cellar, VaultState } from './cellar'
import { inheritDigest, newKeyDigest, NO_KEY, NOBODY, openDigest, runDigest, type Call } from './digests'
import { check } from './keys'

/** A pretend chain in this tab. The keys, the words and the seals are real and are checked with the same rules as on Ink. */
const addr = (s: string) => getAddress(('0x' + keccak256(toHex(s)).slice(26)) as Address), wait = (ms: number) => new Promise(r => setTimeout(r, ms))
export class Practice implements Cellar {
  readonly practice = true; readonly chain = 57073; readonly vaults = addr('pretend cellar'); readonly cats = addr('pretend cats')
  who: Address | null = addr('pretend wallet'); skipped = 0
  private mine: number[]; private all = new Map<Address, VaultState>()
  constructor() { const n = new Set<number>(); while (n.size < 3) n.add(1 + Math.floor(Math.random() * 3333)); this.mine = [...n].sort((a, b) => a - b) }
  now() { return Math.floor(Date.now() / 1000) + this.skipped }
  async connect() { return this.who! }
  async myCats() { return this.mine }
  known() { return [...this.all.keys()] }
  async open(cat: number, key: Hex, guard: Address, proof: Hex) {
    await wait(900); const at = addr('vault ' + key); if (this.all.has(at)) throw new Error('These words have already opened a vault. Mix new ones.')
    if (!this.mine.includes(cat)) throw new Error('That cat is not yours.'); if (!(await check(proof, openDigest(this.chain, this.vaults, key, guard, this.who!), key))) throw new Error('The door did not accept the seal.')
    this.mine = this.mine.filter(c => c !== cat); this.all.set(at, { address: at, key, guard, nonce: 0n, eth: 0n, heir: NO_KEY, patience: 0, lastSeen: this.now(), cats: [cat] }); return at
  }
  async read(vault: Address) { const v = this.all.get(vault); if (!v) throw new Error('There is no such vault.'); return { ...v, cats: [...v.cats] } }
  async find(q: { cat?: number; address?: string; key?: Hex }) { for (const v of this.all.values()) if (v.address.toLowerCase() === q.address?.toLowerCase() || (q.cat && v.cats.includes(q.cat)) || (q.key && v.address === addr('vault ' + q.key))) return v.address; return null }
  /** Drops some pretend ETH in, to have something to send. */
  gift(vault: Address, wei: bigint) { const v = this.all.get(vault); if (v) v.eth += wei }
  async run(vault: Address, calls: Call[], deadline: bigint, sig: Hex) {
    await wait(900); const v = this.all.get(vault)!; if (v.guard !== NOBODY && v.guard !== this.who) throw new Error('This vault also wants its own wallet to send the message.'); if (BigInt(this.now()) > deadline) throw new Error('That seal is too old. Make a new one.')
    if (!(await check(sig, runDigest(this.chain, vault, v.nonce, deadline, calls), v.key))) throw new Error('The door did not accept the seal.')
    const next: VaultState = { ...v, cats: [...v.cats], nonce: v.nonce + 1n, lastSeen: this.now() }, home: number[] = []
    for (const c of calls) {
      if (c.to === this.cats) { const { args } = decodeFunctionData({ abi: CATS_ABI, data: c.data }), a = args as unknown as [Address, Address, bigint]; const id = Number(a[2]); if (!next.cats.includes(id)) throw new Error('That cat is not in this vault.'); next.cats = next.cats.filter(x => x !== id); if (a[1] === this.who) home.push(id) }
      else if (c.to === vault) { const d = decodeFunctionData({ abi: VAULT, data: c.data }); if (d.functionName === 'setGuard') next.guard = d.args[0]; else if (d.functionName === 'setHeir') { next.heir = d.args[0]; next.patience = Number(d.args[1]) } else if (d.functionName === 'setKey') { if (!(await check(d.args[1], newKeyDigest(this.chain, vault, next.nonce, d.args[0]), d.args[0]))) throw new Error('The new key did not prove itself.'); next.key = d.args[0] } }
      else { if (c.value > next.eth) throw new Error('There is not that much ETH in the vault.'); next.eth -= c.value }
    }
    this.mine.push(...home); this.all.set(vault, next)
  }
  async inherit(vault: Address, guard: Address, sig: Hex) {
    await wait(900); const v = this.all.get(vault)!; if (v.heir === NO_KEY) throw new Error('This vault has no heir.'); if (this.now() <= v.lastSeen + v.patience) throw new Error('The owner was here not long ago. It is too soon.')
    if (!(await check(sig, inheritDigest(this.chain, vault, v.nonce, guard), v.heir))) throw new Error('These are not the heir’s words.'); this.all.set(vault, { ...v, key: v.heir, guard, heir: NO_KEY, patience: 0, nonce: v.nonce + 1n, lastSeen: this.now() })
  }
}
