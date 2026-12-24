import { BaseError, formatEther, createPublicClient, createWalletClient, custom, decodeEventLog, defineChain, getAddress, http, isAddress, UserRejectedRequestError, type Address, type EIP1193Provider, type Hex } from 'viem'
import { ink } from 'viem/chains'
import { CATS, LIVE } from '../config'
import { CANARY, CATS_ABI, VAULT, VAULTS } from './abi'
import { shelf, type Cellar, type VaultState } from './cellar'
import { NOBODY, openingLetter, type Call } from './digests'

/** `VITE_RPC` and `VITE_CHAIN` point the site at a rehearsal chain. */
const rpc = import.meta.env.VITE_RPC as string | undefined
export const chain = rpc ? defineChain({ ...ink, id: Number(import.meta.env.VITE_CHAIN || 57073), rpcUrls: { default: { http: [rpc] } }, contracts: import.meta.env.VITE_MULTICALL === 'no' ? undefined : ink.contracts }) : ink
export const reader = createPublicClient({ chain, transport: http(rpc, { batch: { batchSize: 100 } }) })

export async function status() {
  const cats = { address: LIVE.cats as Address, abi: CATS_ABI } as const, [minted, dry, shift, dryBlock, since, eth, vaults] = await Promise.all([
    reader.readContract({ ...cats, functionName: 'totalSupply' }), reader.readContract({ ...cats, functionName: 'isDry' }), reader.readContract({ ...cats, functionName: 'shift' }), reader.readContract({ ...cats, functionName: 'dryBlock' }),
    reader.readContract({ address: LIVE.canary as Address, abi: CANARY, functionName: 'silentSince' }), reader.getBalance({ address: LIVE.canary as Address }), reader.readContract({ address: LIVE.vaults as Address, abi: VAULTS, functionName: 'count' })])
  return { minted: Number(minted), dry, shift: Number(shift), dryBlock: Number(dryBlock), silent: since > 0n, bounty: eth ? String(Number(Number(formatEther(eth)).toFixed(4))) : null, vaults: Number(vaults) }
}

type Announced = { info: { name: string; uuid: string }; provider: EIP1193Provider }
const wallets: Announced[] = []
if (typeof window !== 'undefined') { addEventListener('eip6963:announceProvider', e => { const d = (e as CustomEvent<Announced>).detail; if (!wallets.some(w => w.info.uuid === d.info.uuid)) wallets.push(d) }); dispatchEvent(new Event('eip6963:requestProvider')) }
export const walletList = () => wallets.map(w => w.info)
export function provider(uuid?: string): EIP1193Provider {
  const p = wallets.find(w => w.info.uuid === uuid)?.provider ?? wallets[0]?.provider ?? (window as never as { ethereum?: EIP1193Provider }).ethereum
  if (!p) throw new Error('No wallet found in this browser. Install one, or open this page inside your wallet’s browser.'); return p
}
export async function wallet(uuid?: string) {
  const p = provider(uuid), c = createWalletClient({ chain, transport: custom(p) }), [who] = await c.requestAddresses(); if (await c.getChainId() !== chain.id) try { await c.switchChain({ id: chain.id }) } catch (e) { if ((e as { code?: number }).code === 4001) throw e; await c.addChain({ chain }); await c.switchChain({ id: chain.id }) }
  return { c, who: getAddress(who) }
}
/** Nodes answer with the least gas that might do, and the last step of a vault is the one that runs out. Whatever is left over is never charged. */
export const roomy = (gas: bigint) => gas * 13n / 10n + 60_000n
/** Turns an error from a wallet or the chain into a sentence somebody can act on. */
export function plainly(e: unknown): string {
  if (e instanceof BaseError) {
    if (e.walk(x => x instanceof UserRejectedRequestError)) return 'You turned it down in your wallet. Nothing was sent.'
    const n = (e.walk(x => 'data' in (x as object) && Boolean((x as { data?: { errorName?: string } }).data?.errorName)) as { data?: { errorName: string } } | null)?.data?.errorName
    const known: Record<string, string> = { BadSeal: 'The door did not accept the seal. Are these the words for this vault?', NotGuard: 'This vault also wants its own wallet to send the message. Switch to that wallet.', Expired: 'That seal is too old. Make a new one.', AlreadyOpen: 'These words have already opened a vault. Mix new ones.', TooSoon: 'The owner was here not long ago. It is too soon.', NotCats: 'Only a Q!NK cat can open a vault.' }
    return (n && known[n]) || e.shortMessage
  }
  return (e as { code?: number }).code === 4001 ? 'You turned it down in your wallet. Nothing was sent.' : (e as Error).message || 'Something went wrong. Nothing was sent.'
}

export class Live implements Cellar {
  readonly practice = false; readonly chain = chain.id; readonly vaults = LIVE.vaults as Address; readonly cats = LIVE.cats as Address; who: Address | null = null
  private c: Awaited<ReturnType<typeof wallet>>['c'] | null = null; private books = shelf(false)
  now() { return Math.floor(Date.now() / 1000) }
  known() { return this.books.list() }
  async connect(uuid?: string) { const w = await wallet(uuid); this.c = w.c; this.who = w.who; return w.who }
  async myCats(progress?: (part: number) => void) {
    const me = this.who!, cats = { address: this.cats, abi: CATS_ABI } as const, want = Number(await reader.readContract({ ...cats, functionName: 'balanceOf', args: [me] })), out: number[] = []; if (!want) return out
    const top = Math.min(CATS, Number(await reader.readContract({ ...cats, functionName: 'totalSupply' }))) // ids run from 1 without gaps, nothing can be burned
    for (let i = 1; i <= top && out.length < want; i += 500) {
      const ids = Array.from({ length: Math.min(500, top - i + 1) }, (_, k) => i + k), calls = ids.map(id => ({ ...cats, functionName: 'ownerOf' as const, args: [BigInt(id)] as const }))
      const owners = chain.contracts?.multicall3 ? (await reader.multicall({ contracts: calls })).map(r => r.result) : await Promise.all(calls.map(c => reader.readContract(c)))
      owners.forEach((o, k) => { if (o && getAddress(o) === me) out.push(ids[k]) }); progress?.(i / top)
    }
    return out
  }
  private async send(request: unknown) { const gas = roomy(await reader.estimateContractGas(request as never)); return this.settle(await this.c!.writeContract({ ...(request as object), gas } as never)) }
  private async settle(hash: Hex) { const r = await reader.waitForTransactionReceipt({ hash }); if (r.status !== 'success') throw new Error('The chain turned it down. Nothing moved.'); return r }
  async open(cat: number, key: Hex, guard: Address, proof: Hex) {
    const { request } = await reader.simulateContract({ account: this.who!, address: this.cats, abi: [...CATS_ABI, ...VAULTS], functionName: 'safeTransferFrom', args: [this.who!, this.vaults, BigInt(cat), openingLetter(key, guard, proof)] })
    const r = await this.send(request); let at: Address | null = null
    for (const l of r.logs) if (l.address.toLowerCase() === this.vaults.toLowerCase()) try { const d = decodeEventLog({ abi: VAULTS, ...l }); if (d.eventName === 'Opened') at = d.args.vault } catch { /* another event */ }
    if (!at) throw new Error('The cat was sent, but the cellar did not answer. Look the vault up by the number of the cat.'); this.books.add(at); return at
  }
  async read(address: Address): Promise<VaultState> {
    const v = { address, abi: VAULT } as const, get = <F extends 'key' | 'guard' | 'nonce' | 'heir' | 'patience' | 'lastSeen'>(functionName: F) => reader.readContract({ ...v, functionName })
    const [key, guard, nonce, heir, patience, lastSeen, eth] = await Promise.all([get('key'), get('guard'), get('nonce'), get('heir'), get('patience'), get('lastSeen'), reader.getBalance({ address })])
    const me = this.who; this.who = address; try { return { address, key: key as Hex, guard: guard as Address, nonce: nonce as bigint, heir: heir as Hex, patience: Number(patience), lastSeen: Number(lastSeen), eth, cats: await this.myCats() } } finally { this.who = me }
  }
  async find(q: { cat?: number; address?: string; key?: Hex }) {
    const cellar = { address: this.vaults, abi: VAULTS } as const; let at: Address | null = null
    if (q.cat) at = await reader.readContract({ address: this.cats, abi: CATS_ABI, functionName: 'ownerOf', args: [BigInt(q.cat)] }).catch(() => null); else if (q.address && isAddress(q.address)) at = getAddress(q.address); else if (q.key) at = await reader.readContract({ ...cellar, functionName: 'vaultOf', args: [q.key] })
    if (!at || !(await reader.readContract({ ...cellar, functionName: 'isVault', args: [at] }))) return null; this.books.add(at); return at
  }
  async run(vault: Address, calls: Call[], deadline: bigint, sig: Hex) { const { request } = await reader.simulateContract({ account: this.who!, address: vault, abi: VAULT, functionName: 'run', args: [calls, deadline, sig] }); await this.send(request) }
  async inherit(vault: Address, guard: Address, sig: Hex) { const { request } = await reader.simulateContract({ account: this.who!, address: vault, abi: VAULT, functionName: 'inherit', args: [guard, sig] }); await this.send(request) }
}
export { NOBODY }
