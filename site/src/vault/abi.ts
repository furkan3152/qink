import { parseAbi } from 'viem'
export const VAULT = parseAbi([
  'struct Call { address to; uint256 value; uint256 gas; bytes data; }',
  'function key() view returns (bytes32)', 'function guard() view returns (address)', 'function nonce() view returns (uint256)', 'function heir() view returns (bytes32)', 'function patience() view returns (uint64)', 'function lastSeen() view returns (uint64)',
  'function run(Call[] calls, uint256 deadline, bytes sig) payable returns (bytes[])', 'function inherit(address guard, bytes sig)',
  'function setKey(bytes32 key, bytes proof)', 'function setGuard(address guard)', 'function setHeir(bytes32 heir, uint64 patience)',
  'error NotVaults()', 'error NotSelf()', 'error NotGuard()', 'error Expired()', 'error BadSeal()', 'error EmptyKey()', 'error TooSoon(uint256 opensAt)', 'error PatienceTooShort()', 'error MoreGas()',
])
export const VAULTS = parseAbi([
  'function vaultOf(bytes32 key) view returns (address)', 'function isVault(address) view returns (bool)', 'function count() view returns (uint256)', 'function cats() view returns (address)',
  'event Opened(address indexed vault, bytes32 indexed key, address indexed from, address guard, uint256 cat)',
  'error NotCats()', 'error EmptyKey()', 'error BadSeal()', 'error AlreadyOpen(address vault)',
])
export const CATS_ABI = parseAbi([
  'function ownerOf(uint256) view returns (address)', 'function balanceOf(address) view returns (uint256)', 'function totalSupply() view returns (uint256)', 'function isAsleep(uint256) view returns (bool)', 'function isDry() view returns (bool)', 'function shift() view returns (uint16)', 'function dryBlock() view returns (uint256)',
  'function plateOf(uint256) view returns (uint256)', 'function tokenURI(uint256) view returns (string)', 'function owner() view returns (address)', 'function art() view returns (string)', 'function vaults() view returns (address)', 'function baseURI() view returns (string)', 'function contractURI() view returns (string)', 'function provenanceHash() view returns (bytes32)',
  'function safeTransferFrom(address from, address to, uint256 id, bytes data) payable', 'function safeTransferFrom(address from, address to, uint256 id) payable',
  'function setVaults(address)', 'function setArt(string)', 'function setBaseURI(string)', 'function setContractURI(string)', 'function setProvenanceHash(bytes32)', 'function startDrying()', 'function dry()', 'function ring()',
])
export const CANARY = parseAbi(['function silentSince() view returns (uint256)', 'function bird() view returns (address)', 'function silencedBy() view returns (address)', 'function digest(address) view returns (bytes32)'])
