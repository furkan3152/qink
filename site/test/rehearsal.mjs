// The whole life of a cat on a local chain, through the real pages: launch desk, SeaDrop mint, drying, opening a vault, sending ETH out of it, waking the cat.
// Needs Foundry, `forge build` in contracts/ and `node scripts/artifacts.mjs`. Run: node test/rehearsal.mjs [folder for screenshots]
// FORK=https://rpc-gel.inkonchain.com node test/rehearsal.mjs plays it on a copy of Ink itself, with the SeaDrop that is really there. Nothing is spent.
import { spawn } from 'node:child_process'
import { mkdirSync, readFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { createPublicClient, createWalletClient, http, parseAbi, parseEther } from 'viem'
const { chromium } = createRequire(import.meta.url)('playwright')
const tabs = [], here = new URL('../', import.meta.url).pathname, shots = process.argv[2], RPC = 'http://127.0.0.1:8547', FORK = process.env.FORK, ID = FORK ? 57073 : 31337, SEADROP = '0x00005EA00Ac477B1030CE78506496e8C2dE24bf5', kids = [], wait = ms => new Promise(r => setTimeout(r, ms))
const run = (cmd, args, env = {}) => { const c = spawn(cmd, args, { cwd: here, env: { ...process.env, ...env }, stdio: 'ignore' }); kids.push(c); return c }, up = async url => { for (let i = 0; i < 120; i++) { try { await fetch(url); return } catch { await wait(250) } } throw new Error(url + ' did not start') }
const site = async (port, env) => { run('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort', '--bypass-lock'], { VITE_CACHE: `node_modules/.vite-${port}`, VITE_RPC: RPC, VITE_CHAIN: String(ID), ...(FORK ? {} : { VITE_MULTICALL: 'no' }), ...env }); await up(`http://localhost:${port}/`); return `http://localhost:${port}` }
if (shots) mkdirSync(shots, { recursive: true })
try {
  run(process.env.ANVIL || homedir() + '/.foundry/bin/anvil', ['--port', '8547', '--silent', ...(FORK ? ['--fork-url', FORK, '--mnemonic-random'] : ['--hardfork', 'cancun'])]); await up(RPC)
  const chain = { id: ID, name: 'local', nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 }, rpcUrls: { default: { http: [RPC] } } }, read = createPublicClient({ chain, transport: http(RPC), cacheTime: 0 }), send = createWalletClient({ chain, transport: http(RPC) }), rpc = (method, params = []) => read.request({ method, params }), [owner, ana, bob] = await rpc('eth_accounts')
  const done = async h => { const r = await read.waitForTransactionReceipt({ hash: h }); assert.equal(r.status, 'success'); return r }
  if (!FORK) { const drop = JSON.parse(readFileSync(here + '../contracts/out/SeaDrop.sol/SeaDrop.json', 'utf8')), at = (await done(await send.sendTransaction({ account: owner, data: drop.bytecode.object }))).contractAddress; await rpc('anvil_setCode', [SEADROP, await read.getCode({ address: at })]); await rpc('anvil_setStorageAt', [SEADROP, '0x0', await read.getStorageAt({ address: at, slot: '0x0' })]) } // its reentrancy lock starts at 1

  const browser = await chromium.launch(), page = await browser.newPage({ viewport: { width: 1280, height: 1000 } }); let who = owner, n = 0
  tabs.push(page); page.setDefaultTimeout(60_000); page.on('pageerror', e => console.log('page error', String(e).slice(0, 400))); page.on('dialog', d => d.accept())
  await page.exposeFunction('chainRpc', (method, params) => rpc(method, params)); await page.exposeFunction('chainWho', () => who)
  await page.addInitScript(() => { window.ethereum = { request: async ({ method, params }) => method === 'eth_requestAccounts' || method === 'eth_accounts' ? [await window.chainWho()] : method.startsWith('wallet_') ? null : window.chainRpc(method, params), on() {}, removeListener() {} } })
  const press = name => page.getByRole('button', { name, exact: true }).click(), sees = t => page.getByText(t).first().waitFor(), shot = async name => { if (shots) await page.screenshot({ path: `${shots}/${String(++n).padStart(2, '0')}-${name}.png` }) }

  // the launch desk
  const desk = await site(5201); await page.goto(desk + '/desk'); await press('Cüzdanı bağla'); await sees('ETH'); await shot('desk')
  for (const [b, t] of [['Kanaryayı kur', 'Kanarya, tamam'], ['Koleksiyonu kur', 'Kediler, tamam'], ['Denetçiyi kur', 'İmza denetçisi, tamam'], ['Mahzeni kur', 'Mahzen, tamam'], ['Bağla', 'Mahzeni kedilere tanıt, tamam']]) { await press(b); await sees(t) }
  const fill = async (n, v) => { const li = page.locator(`li[data-n="${n}"]`); await li.locator('input').fill(v); await li.getByRole('button').click(); await page.locator(`li[data-n="${n}"][data-done]`).waitFor() }
  await fill(6, 'ipfs://meta/wet'); await fill(7, 'ipfs://meta/'); await fill(8, '0x' + 'ab'.repeat(32)); await shot('desk-done')
  const placed = JSON.parse(await page.locator('.desk pre').innerText()), cats = { address: placed.cats, abi: parseAbi(['function ownerOf(uint256) view returns (address)', 'function owner() view returns (address)', 'function tokenURI(uint256) view returns (string)', 'function shift() view returns (uint256)', 'function provenanceHash() view returns (bytes32)', 'function updateCreatorPayoutAddress(address,address)', 'function updateAllowedFeeRecipient(address,address,bool)', 'struct PublicDrop { uint80 mintPrice; uint48 startTime; uint48 endTime; uint16 maxTotalMintableByWallet; uint16 feeBps; bool restrictFeeRecipients; }', 'function updatePublicDrop(address,PublicDrop)']) }, get = (functionName, args = []) => read.readContract({ ...cats, functionName, args })
  assert.equal((await get('owner')).toLowerCase(), owner.toLowerCase()); assert.equal(await read.getBalance({ address: placed.canary }), parseEther('0.01')); assert.equal(await get('provenanceHash'), '0x' + 'ab'.repeat(32)); console.log('launch desk: ok')

  // what OpenSea Studio does, then a mint of three
  const now = Number((await read.getBlock()).timestamp), w = (functionName, args) => send.writeContract({ ...cats, account: owner, functionName, args }).then(done)
  await w('updateCreatorPayoutAddress', [SEADROP, owner]); await w('updateAllowedFeeRecipient', [SEADROP, bob, true]); await w('updatePublicDrop', [SEADROP, { mintPrice: parseEther('0.001'), startTime: now - 1, endTime: now + 86400, maxTotalMintableByWallet: 10, feeBps: 1000, restrictFeeRecipients: true }])
  await done(await send.writeContract({ account: ana, address: SEADROP, abi: parseAbi(['function mintPublic(address nftContract, address feeRecipient, address minterIfNotPayer, uint256 quantity) payable']), functionName: 'mintPublic', args: [placed.cats, bob, '0x0000000000000000000000000000000000000000', 3n], value: parseEther('0.003') }))
  assert.equal(await get('tokenURI', [2n]), 'ipfs://meta/wet'); console.log('mint through SeaDrop: ok')

  // drying
  await press('Yenile').catch(() => {}); await page.reload(); await press('Cüzdanı bağla'); await sees('3 / 3.333'); await press('Başlat'); await page.locator('li[data-n="9"][data-done]').waitFor(); await rpc('anvil_mine', ['0x3e']); await press('Yenile').catch(() => {}); await page.reload(); await press('Cüzdanı bağla'); await sees('Beklenen blok geldi'); await press('Kurut'); await sees('Mürekkep kurudu')
  const shift = Number(await get('shift')), plate = id => ((id - 1 + shift) % 3333) + 1; assert.equal(await get('tokenURI', [2n]), `ipfs://meta/awake/${plate(2)}`); console.log('drying: ok, shift', shift)

  // a vault, with the second lock
  who = ana; const live = await site(5202, { VITE_DEPLOYED: JSON.stringify(placed) }); await page.goto(live + '/vault'); await shot('vault'); await press('Bring a cat down'); await sees('Which cat?'); await page.locator('.pick button').nth(1).click()
  const vat = await page.locator('.vat').boundingBox(); for (let i = 0; i < 400; i++) { const a = i / 7; await page.mouse.move(vat.x + vat.width * (.5 + .33 * Math.cos(a)), vat.y + vat.height * (.5 + .33 * Math.sin(a * 1.3))); if (i % 20 === 0 && await page.getByRole('button', { name: 'Bottle it' }).isEnabled()) break } await shot('stir')
  await press('Bottle it'); const words = await page.locator('.words li').allInnerTexts(); assert.equal(words.length, 24); await shot('words'); await press('I wrote them down')
  for (const l of await page.locator('.ask label').all()) await l.locator('input').fill(words[Number(/Word (\d+)/.exec(await l.innerText())[1]) - 1]); await press('They match'); await shot('lock')
  let t0 = Date.now(); await page.locator('.choice').first().click(); await sees('Cat 2 is asleep'); await shot('asleep'); const vault = await get('ownerOf', [2n]); assert.equal(await get('tokenURI', [2n]), `ipfs://meta/asleep/${plate(2)}`); console.log('vault opened in', ((Date.now() - t0) / 1000).toFixed(1), 's at', vault)

  // money in and out, then the cat
  await done(await send.sendTransaction({ account: bob, to: vault, value: parseEther('0.5') })); const before = await read.getBalance({ address: bob })
  await press('Send ETH'); await page.getByLabel('How much').fill('0.2'); await page.getByLabel('To', { exact: true }).fill(bob); await page.getByLabel('Your 24 words').fill(words.join(' ')); await press('Send it'); await sees('Cat 2 is asleep'); assert.equal(await read.getBalance({ address: bob }) - before, parseEther('0.2')); assert.equal(await read.getBalance({ address: vault }), parseEther('0.3')); console.log('ETH out of the vault: ok')
  who = bob; await page.goto(live + '/vault'); await press('I have a vault'); await page.getByLabel(/Number of the cat/).fill('2'); await press('Find it'); await sees('Cat 2 is asleep'); await press('Wake the cat'); await page.getByLabel('Your 24 words').fill(words.join(' ')); await press('Wake it'); await sees('This vault also wants its own wallet'); assert.equal(await get('ownerOf', [2n]), vault); console.log('wrong wallet with the right words is refused: ok')
  who = ana; await page.goto(live + '/vault'); await press('I have a vault'); await page.locator('.known button').first().click(); await sees('Cat 2 is asleep'); await press('Wake the cat'); await page.getByLabel('Your 24 words').fill([...words].reverse().join(' ')); await press('Wake it'); await page.locator('.bad').waitFor(); await shot('wrong-words')
  await page.getByLabel('Your 24 words').fill(words.join(' ')); await press('Wake it'); await sees('The vault is open'); assert.equal((await get('ownerOf', [2n])).toLowerCase(), ana.toLowerCase()); assert.equal(await get('tokenURI', [2n]), `ipfs://meta/awake/${plate(2)}`); await shot('awake'); console.log('cat awake and home: ok')
  await browser.close()
} catch (e) { if (shots) for (const p of tabs) await p.screenshot({ path: `${shots}/failed.png`, fullPage: true }); throw e } finally { kids.forEach(k => k.kill()) }
