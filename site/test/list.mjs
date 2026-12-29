// A visitor gets on the list, and the people behind it let them in. Needs `wrangler dev` in list/ on port 8799 with SITES=http://localhost:5201 and the code `test-kod`.
//   node test/list.mjs [folder for screenshots]
import { spawn } from 'node:child_process'
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
import { generatePrivateKey, privateKeyToAccount } from 'viem/accounts'
import { hexToString } from 'viem'
const { chromium } = createRequire(import.meta.url)('playwright'), shots = process.argv[2], here = new URL('../', import.meta.url).pathname, wait = ms => new Promise(r => setTimeout(r, ms)), site = 'http://localhost:5201', me = privateKeyToAccount(generatePrivateKey()), wallet = privateKeyToAccount(generatePrivateKey()).address
const v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', '5201', '--strictPort'], { cwd: here, env: { ...process.env, VITE_CACHE: 'node_modules/.vite-5201', VITE_LIST: 'http://localhost:8799' }, stdio: 'ignore' }), b = await chromium.launch()
try {
  for (let i = 0; i < 160; i++) { try { await fetch(site); break } catch { await wait(250) } }
  const open = async (o, sign) => { const c = await b.newContext(o), p = await c.newPage(); p.setDefaultTimeout(40000); p.on('pageerror', e => { console.log('page error', String(e).slice(0, 300)) }); p.on('dialog', d => d.accept()); if (sign) { await p.exposeFunction('sign', h => me.signMessage({ message: hexToString(h) })); await p.addInitScript(a => { window.ethereum = { request: ({ method, params }) => method === 'personal_sign' ? window.sign(params[0]) : Promise.resolve([a]) } }, me.address) } return p }
  const snap = async (p, n) => { if (shots) { await wait(900); await p.screenshot({ path: `${shots}/${n}.png`, fullPage: true }) } }, press = (p, name) => p.getByRole('button', { name, exact: true }).click()
  const a = await open({ viewport: { width: 1360, height: 900 } }, true); await a.goto(site + '/admin'); await a.getByLabel('Giriş kodu').fill('yanlis'); await press(a, 'Kodla gir'); await a.getByText('Kod yanlış.').waitFor(); await a.getByLabel('Giriş kodu').fill('test-kod'); await press(a, 'Kodla gir'); await a.getByText('Liste kapalı').waitFor()

  const p = await open({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); await p.goto(site + '/list'); await p.getByText('The list itself opens with a post on X').waitFor(); await snap(p, 'phone-1'); await p.getByLabel('Your X username').fill('https://x.com/Night_Owl'); await press(p, 'Press my pass'); await p.locator('.pass[data-ready]').waitFor(); await p.getByText('Your pass is ready').waitFor(); await snap(p, 'phone-2-shut')
  if (shots) { const all = await p.locator('.pass').evaluate(async i => [...new Uint8Array(await (await fetch(i.src)).arrayBuffer())]).catch(() => null); if (all) (await import('node:fs')).writeFileSync(shots + '/pass.png', Buffer.from(all)) }
  await press(a, 'Listeyi aç'); await a.getByText('Önce X gönderisinin linkini gir').waitFor(); await a.getByLabel('WL gönderisinin linki').fill('https://x.com/Qinknft/status/1999999999999999999?s=20'); await press(a, 'Listeyi aç'); await a.getByRole('heading', { name: 'Liste açık' }).waitFor()

  await p.reload(); await p.getByText('Quote it with your pass').waitFor(); const quote = await p.getByText('Quote it with your pass').locator('..').getAttribute('href'); assert.ok(new URL(quote).searchParams.get('url') === 'https://x.com/Qinknft/status/1999999999999999999'); await snap(p, 'phone-3'); await press(p, 'I did all four')
  await p.getByLabel('Link to your quote').fill('https://x.com/somebody/status/1999999999999999111'); await p.getByLabel('Link to your comment').fill('https://x.com/night_owl/status/1999999999999999222'); await p.getByLabel('Wallet you will mint with').fill(wallet); await press(p, 'Put me on the list'); await p.getByText('belongs to a different username').waitFor()
  await p.getByLabel('Link to your quote').fill('https://x.com/night_owl/status/1999999999999999111'); await snap(p, 'phone-4'); await press(p, 'Put me on the list'); await p.getByText('Your name is down').waitFor(); await snap(p, 'phone-5')

  await a.reload(); await a.getByText('@Night_Owl').waitFor(); await snap(a, 'desk-admin'); await a.locator('.acts').getByRole('button', { name: 'Kabul' }).click(); await a.getByText('Burada başvuru yok').waitFor(); await p.reload(); await p.getByText('You are on the shift').waitFor()
  await press(a, 'Cüzdanımı ekle'); await a.getByText(', sen').waitFor(); await press(a, 'Çıkış yap'); await a.getByText('Vardiya listesine buradan bakılıyor').waitFor(); await wait(600); assert.equal(await a.getByLabel('Giriş kodu').count(), 0); await press(a, 'Cüzdanla gir'); await a.getByText('Yöneticiler').waitFor(); await snap(a, 'desk-admin-2')
  const down = a.waitForEvent('download'); await a.getByRole('button', { name: 'Kabul edilen cüzdanlar' }).click(); const f = await (await down).path(); assert.equal((await import('node:fs')).readFileSync(f, 'utf8').trim(), wallet.toLowerCase())
  const d = await open({ viewport: { width: 1440, height: 900 } }); await d.goto(site + '/list'); await d.getByText('Night shift wanted').waitFor(); await wait(6000); await snap(d, 'wide-list'); await d.goto(site + '/'); await d.getByRole('link', { name: 'Join the night shift' }).waitFor(); await wait(5000); await d.screenshot({ path: (shots ?? '/tmp') + '/wide-home.png' }); console.log('the list: ok')
} finally { v.kill(); await b.close() }
