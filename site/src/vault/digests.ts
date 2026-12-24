import { encodeAbiParameters, keccak256, toHex, type Address, type Hex } from 'viem'
/** The four messages a key can sign. They mirror InkVault.sol and InkVaults.sol word for word. */
export type Call = { to: Address; value: bigint; gas: bigint; data: Hex }
export const NOBODY = '0x0000000000000000000000000000000000000000' as Address
export const NO_KEY = ('0x' + '0'.repeat(64)) as Hex
const tag = (s: string) => keccak256(toHex(s))
const RUN = tag('QINK run(uint256 chain,address vault,uint256 nonce,uint256 deadline,bytes32 calls)'), NEW_KEY = tag('QINK new key(uint256 chain,address vault,uint256 nonce,bytes32 key)')
const INHERIT = tag('QINK inherit(uint256 chain,address vault,uint256 nonce,address guard)'), OPEN = tag('QINK open(uint256 chain,address vaults,bytes32 key,address guard,address from)')
const b32 = { type: 'bytes32' } as const, u = { type: 'uint256' } as const, a = { type: 'address' } as const
const CALLS = [{ type: 'tuple[]', components: [{ name: 'to', type: 'address' }, { name: 'value', type: 'uint256' }, { name: 'gas', type: 'uint256' }, { name: 'data', type: 'bytes' }] }] as const
export const runDigest = (chain: number, vault: Address, nonce: bigint, deadline: bigint, calls: Call[]) => keccak256(encodeAbiParameters([b32, u, a, u, u, b32], [RUN, BigInt(chain), vault, nonce, deadline, keccak256(encodeAbiParameters(CALLS, [calls]))]))
export const newKeyDigest = (chain: number, vault: Address, nonce: bigint, key: Hex) => keccak256(encodeAbiParameters([b32, u, a, u, b32], [NEW_KEY, BigInt(chain), vault, nonce, key]))
export const inheritDigest = (chain: number, vault: Address, nonce: bigint, guard: Address) => keccak256(encodeAbiParameters([b32, u, a, u, a], [INHERIT, BigInt(chain), vault, nonce, guard]))
export const openDigest = (chain: number, vaults: Address, key: Hex, guard: Address, from: Address) => keccak256(encodeAbiParameters([b32, u, a, b32, a, a], [OPEN, BigInt(chain), vaults, key, guard, from]))
/** What travels with the cat when it is sent to the cellar. */
export const openingLetter = (key: Hex, guard: Address, proof: Hex) => encodeAbiParameters([b32, a, { type: 'bytes' }], [key, guard, proof])
