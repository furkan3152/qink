/** Just enough of a wallet to read an address and sign a sentence, without the big library. */
type Eth = { request(a: { method: string; params?: unknown[] }): Promise<unknown> }
const found: Eth[] = []; addEventListener('eip6963:announceProvider', e => { found.push((e as CustomEvent<{ provider: Eth }>).detail.provider) }); dispatchEvent(new Event('eip6963:requestProvider'))
const eth = () => (window as never as { ethereum?: Eth }).ethereum ?? found[0]
export const hasWallet = () => Boolean(eth())
export async function address() { const e = eth(); if (!e) throw new Error('No wallet in this browser.'); return ((await e.request({ method: 'eth_requestAccounts' })) as string[])[0] }
export const signed = (who: string, message: string) => eth()!.request({ method: 'personal_sign', params: ['0x' + [...new TextEncoder().encode(message)].map(b => b.toString(16).padStart(2, '0')).join(''), who] }) as Promise<string>
