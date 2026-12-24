// Copies what the launch desk needs out of the Foundry build. Run `forge build` in contracts/ first.
// Also writes the file an explorer wants for verification, after checking that it really compiles to the same code.
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
const root = new URL('../../', import.meta.url).pathname, out = {}
mkdirSync(root + 'site/public/desk', { recursive: true })
for (const n of ['Canary', 'Qink', 'InkSeal', 'InkVaults']) {
  const a = JSON.parse(readFileSync(`${root}contracts/out/${n}.sol/${n}.json`, 'utf8')), meta = typeof a.metadata === 'string' ? JSON.parse(a.metadata) : a.metadata, { compilationTarget, libraries, ...settings } = meta.settings, version = meta.compiler.version.split('+')[0]
  const input = { language: 'Solidity', sources: Object.fromEntries(Object.keys(meta.sources).map(k => [k, { content: readFileSync(`${root}contracts/${k}`, 'utf8') }])), settings: { ...settings, outputSelection: { '*': { '*': ['abi', 'evm.bytecode.object', 'evm.deployedBytecode.object', 'metadata'] } } } }
  const again = JSON.parse(execFileSync(process.env.SOLC || `${homedir()}/.svm/${version}/solc-${version}`, ['--standard-json'], { input: JSON.stringify(input), maxBuffer: 1e9 })), code = again.contracts?.[`src/${n}.sol`]?.[n]?.evm.bytecode.object
  if ('0x' + code !== a.bytecode.object) throw new Error(`${n}: the verification file does not give the same code`)
  out[n] = { inputs: a.abi.find(x => x.type === 'constructor') ?? null, code: a.bytecode.object }; writeFileSync(`${root}site/public/desk/${n}.json`, JSON.stringify(input)); console.log(n, 'matches', meta.compiler.version, Object.keys(meta.sources).length, 'sources')
}
writeFileSync(root + 'site/src/desk/artifacts.json', JSON.stringify(out) + '\n')
