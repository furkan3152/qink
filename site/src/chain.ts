import { LIVE } from './config'
/** The few numbers the whole site shows, asked for in one go and without a library, because every page needs them. */
const rpc = (import.meta.env.VITE_RPC as string | undefined) || 'https://rpc-gel.inkonchain.com'
const ASK = [['cats', '0x18160ddd'], ['cats', '0x056f4f97'], ['cats', '0x12fc41ca'], ['cats', '0xe8d6669c'], ['canary', '0x8f6c0a18'], ['vaults', '0x06661abd']] as const // totalSupply, isDry, shift, dryBlock, silentSince, count
export async function status() {
  const calls = [...ASK.map(([to, data]) => ['eth_call', [{ to: LIVE[to], data }, 'latest']]), ['eth_getBalance', [LIVE.canary, 'latest']]].map(([method, params], id) => ({ jsonrpc: '2.0', id, method, params }))
  const got = await (await fetch(rpc, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(calls) })).json() as { id: number; result?: string }[]
  const [minted, dry, shift, dryBlock, since, eth, vaults] = [0, 1, 2, 3, 4, 6, 5].map(id => { const r = got.find(g => g.id === id)?.result; if (!r || r === '0x') throw new Error('No answer'); return BigInt(r) })
  return { minted: Number(minted), dry: dry > 0n, shift: Number(shift), dryBlock: Number(dryBlock), silent: since > 0n, bounty: eth ? String(Number((Number(eth) / 1e18).toFixed(4))) : null, vaults: Number(vaults) }
}
