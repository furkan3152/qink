import { Fragment, useEffect, useState, type ReactNode } from 'react'
import { encodeDeployData, formatEther, isAddress, parseEther, type Abi, type Address, type Hex } from 'viem'
import artifacts from '../desk/artifacts.json'
import { CATS, LINKS, LIVE } from '../config'
import { DOORS } from '../doors'
import { CATS_ABI } from '../vault/abi'
import { chain, plainly, reader, roomy, wallet } from '../vault/live'

/** The owner's own page, linked from nowhere. It puts the contracts on the chain with a browser wallet. In Turkish, because its only reader is. */
const SEADROP = '0x00005EA00Ac477B1030CE78506496e8C2dE24bf5' as Address, SHELF = 'qink-desk'
type Name = 'canary' | 'cats' | 'seal' | 'vaults'; type Placed = Partial<Record<Name, Address>> & { block?: number }
type Facts = { owner: Address; art: string; wet: string; vaults: Address; proof: Hex; minted: number; dryBlock: number; dry: boolean; now: number }
const start = (): Placed => { try { return { ...(LIVE.cats ? (LIVE as never as Placed) : {}), ...JSON.parse(localStorage.getItem(SHELF) || '{}') } } catch { return {} } }

export function Desk() {
  const [who, setWho] = useState<{ c: Awaited<ReturnType<typeof wallet>>['c']; who: Address; eth: bigint } | null>(null), [at, setAt] = useState<Placed>(start), [f, setFacts] = useState<Facts | null>(null), [busy, setBusy] = useState(''), [bad, setBad] = useState(''), [bounty, setBounty] = useState('0.01'), [art, setArt] = useState(''), [wet, setWet] = useState(''), [proof, setProof] = useState(''), [copied, setCopied] = useState(false)
  const keep = (n: Placed) => { const v = { ...at, ...n }; setAt(v); localStorage.setItem(SHELF, JSON.stringify(v)) }
  const look = async (cats = at.cats) => {
    if (!cats) return; const c = { address: cats, abi: CATS_ABI } as const, r = <F extends 'owner' | 'art' | 'baseURI' | 'vaults' | 'provenanceHash' | 'totalSupply' | 'dryBlock' | 'isDry'>(functionName: F) => reader.readContract({ ...c, functionName })
    const [owner, a, w, v, p, m, d, dry, now] = await Promise.all([r('owner'), r('art'), r('baseURI'), r('vaults'), r('provenanceHash'), r('totalSupply'), r('dryBlock'), r('isDry'), reader.getBlockNumber()]); setFacts({ owner: owner as Address, art: a as string, wet: w as string, vaults: v as Address, proof: p as Hex, minted: Number(m), dryBlock: Number(d), dry: dry as boolean, now: Number(now) })
  }
  useEffect(() => { void look().catch(e => setBad(plainly(e))) }, [])
  const job = async (name: string, work: () => Promise<void>) => { setBad(''); setBusy(name); try { await work(); await look() } catch (e) { setBad(plainly(e)) } finally { setBusy('') } }
  const connect = () => job('Cüzdan', async () => { const w = await wallet(); setWho({ ...w, eth: await reader.getBalance({ address: w.who }) }) })
  const put = (n: Name, file: keyof typeof artifacts, args: unknown[], value = 0n) => job(n, async () => {
    const a = artifacts[file], data = encodeDeployData({ abi: (a.inputs ? [a.inputs] : []) as Abi, bytecode: a.code as Hex, args }), gas = roomy(await reader.estimateGas({ account: who!.who, data, value })), hash = await who!.c.sendTransaction({ account: who!.who, data, value, gas, chain }), r = await reader.waitForTransactionReceipt({ hash })
    if (r.status !== 'success' || !r.contractAddress) throw new Error('Zincir işlemi geri çevirdi, kontrat kurulmadı.'); keep({ [n]: r.contractAddress, ...(n === 'cats' ? { block: Number(r.blockNumber) } : {}) }); if (n === 'cats') await look(r.contractAddress)
  })
  const call = (name: string, functionName: 'setVaults' | 'setArt' | 'setBaseURI' | 'setProvenanceHash' | 'startDrying' | 'dry', args: readonly unknown[] = []) => job(name, async () => { const { request } = await reader.simulateContract({ account: who!.who, address: at.cats!, abi: CATS_ABI, functionName, args } as never); const r = await reader.waitForTransactionReceipt({ hash: await who!.c.writeContract({ ...(request as object), gas: roomy(await reader.estimateContractGas(request as never)) } as never) }); if (r.status !== 'success') throw new Error('Zincir işlemi geri çevirdi.') })
  const off = !who || !!busy, mine = f && who && f.owner.toLowerCase() === who.who.toLowerCase(), zero = /^0x0*$/
  const Step = ({ n, title, done, children }: { n: number; title: string; done: boolean; children: ReactNode }) => <li data-done={done || undefined} data-n={n}><b>{title}{done ? ', tamam' : ''}</b><div>{children}</div></li>
  const Put = ({ name, file, title, needs, args, value }: { name: Name; file: keyof typeof artifacts; title: string; needs: boolean; args: unknown[]; value?: bigint }) => at[name] ? <p><a href={`${LINKS.explorer}/address/${at[name]}`} target="_blank" rel="noreferrer">{at[name]}</a><br /><a href={`/desk/${file}.json`} download>Doğrulama dosyası</a>, <a href={`${LINKS.explorer}/address/${at[name]}/contract-verification`} target="_blank" rel="noreferrer">doğrulama sayfası</a></p> : <button className="btn line" disabled={off || !needs} onClick={() => put(name, file, args, value)}>{busy === name ? 'Bekleniyor' : title}</button>
  const eth = (() => { try { return parseEther(bounty.replace(',', '.') || '0') } catch { return -1n } })(), json = JSON.stringify({ cats: at.cats ?? '', vaults: at.vaults ?? '', canary: at.canary ?? '', seal: at.seal ?? '', opensea: LIVE.opensea, block: at.block ?? 0 }, null, 2)

  return (
    <main className="strip desk"><div className="stubs">
      <section className="sheet"><h1>Yayın masası</h1>
        <p>Kontratları buradan, kendi cüzdanınla kurarsın. Bu cüzdan koleksiyonun sahibi olur: OpenSea Studio’ya da aynı cüzdanla gir.</p>
        <p>Zincir: {chain.name} ({chain.id})</p>
        {who ? <p><b>{who.who}</b><br />{Number(formatEther(who.eth)).toFixed(5)} ETH</p> : <div className="do"><button className="btn wide" onClick={connect} disabled={!!busy}>Cüzdanı bağla</button></div>}
        {bad && <p className="bad" role="alert">{bad}</p>}{f && who && !mine && <p className="bad">Bu cüzdan koleksiyonun sahibi değil.</p>}
      </section>
      <section className="sheet"><h2>Kur</h2><ol className="steps">
        {Step({ n: 1, title: 'Kanarya', done: !!at.canary, children: <>{!at.canary && <div className="ask"><label>Kafese konacak ödül, ETH. Geri alınamaz, 0 da olur<input value={bounty} onChange={e => setBounty(e.target.value)} inputMode="decimal" /></label></div>}{Put({ name: 'canary', file: 'Canary', title: 'Kanaryayı kur', needs: eth >= 0n, args: [], value: eth })}</> })}
        {Step({ n: 2, title: 'Kediler', done: !!at.cats, children: Put({ name: 'cats', file: 'Qink', title: 'Koleksiyonu kur', needs: !!at.canary, args: [[SEADROP], at.canary] }) })}
        {Step({ n: 3, title: 'İmza denetçisi', done: !!at.seal, children: Put({ name: 'seal', file: 'InkSeal', title: 'Denetçiyi kur', needs: true, args: [] }) })}
        {Step({ n: 4, title: 'Mahzen', done: !!at.vaults, children: Put({ name: 'vaults', file: 'InkVaults', title: 'Mahzeni kur', needs: !!at.cats && !!at.seal, args: [at.cats, at.seal] }) })}
        {Step({ n: 5, title: 'Mahzeni kedilere tanıt', done: !!f && !zero.test(f.vaults), children: <button className="btn line" disabled={off || !mine || !at.vaults || !zero.test(f!.vaults)} onClick={() => call('Mahzen', 'setVaults', [at.vaults])}>Bağla</button> })}
      </ol></section>
      <section className="sheet"><h2>Resimler</h2><p>IPFS’e yüklediğin klasörün adresi. Rehberde adım adım yazıyor.</p><ol className="steps">
        {Step({ n: 6, title: 'Islak kedi', done: !!f?.wet, children: <div className="ask"><label>Mint sırasında herkesin göreceği dosya<input value={wet} onChange={e => setWet(e.target.value.trim())} placeholder={f?.wet || 'ipfs://…/wet'} spellCheck={false} /></label><button className="btn line" disabled={off || !mine || !/^(ipfs|https):\/\/.+[^/]$/.test(wet)} onClick={() => call('Islak', 'setBaseURI', [wet])}>Yaz</button></div> })}
        {Step({ n: 7, title: 'Asıl klasör', done: !!f?.art, children: <div className="ask"><label>Sonunda / olmalı. Kuruma başlayınca bir daha değişmez<input value={art} onChange={e => setArt(e.target.value.trim())} placeholder={f?.art || 'ipfs://…/'} spellCheck={false} /></label><button className="btn line" disabled={off || !mine || !/^(ipfs|https):\/\/.+\/$/.test(art) || !!f?.dryBlock} onClick={() => call('Klasör', 'setArt', [art])}>Yaz</button></div> })}
        {Step({ n: 8, title: 'Resimlerin parmak izi', done: !!f && !zero.test(f.proof), children: <div className="ask"><label>İlk mint’ten önce yazılmalı, sonra yazılamaz<input value={proof} onChange={e => setProof(e.target.value.trim())} placeholder={f && !zero.test(f.proof) ? f.proof : '0x…'} spellCheck={false} /></label><button className="btn line" disabled={off || !mine || !/^0x[0-9a-f]{64}$/i.test(proof) || !!f?.minted} onClick={() => call('Parmak izi', 'setProvenanceHash', [proof])}>Yaz</button></div> })}
      </ol></section>
      <section className="sheet"><h2>Siteyi aç</h2><p>Bunu <code>site/src/deployed.json</code> dosyasına yapıştır ve gönder. OpenSea adresini de yaz. Site o an zinciri okumaya başlar, ama mint ve kasa kapıları kapalı kalır.</p><pre>{json}</pre><div className="do"><button className="btn line" onClick={() => { void navigator.clipboard.writeText(json); setCopied(true) }}>{copied ? 'Kopyalandı' : 'Kopyala'}</button></div></section>
      <section className="sheet"><h2>Kapılar</h2><p>Ziyaretçinin neyi kullanabileceğini <code>site/src/doors.ts</code> dosyası belirler. Hazır olunca ilgili kelimeyi <code>true</code> yap ve gönder. Mint kapısı için OpenSea adresi de yazılmış olmalı.</p>
        <dl>{([['Kediler', DOORS.cats], ['Deneme kasası', DOORS.practice], ['Mint', DOORS.mint], ['Gerçek kasalar', DOORS.vaults], ['Kanarya', DOORS.canary]] as const).map(([n, on]) => <Fragment key={n}><dt>{n}</dt><dd>{on ? 'Açık' : 'Kapalı'}</dd></Fragment>)}</dl></section>
      <section className="sheet"><h2>Mint bitince</h2><p>{f ? `${f.minted.toLocaleString('tr')} / ${CATS.toLocaleString('tr')} kedi çıktı.` : 'Önce koleksiyonu kur.'} {f?.dry ? 'Mürekkep kurudu.' : f?.dryBlock ? f.now > f.dryBlock ? 'Beklenen blok geldi, kurutabilirsin.' : `${f.dryBlock - f.now} blok kaldı.` : ''}</p><ol className="steps">
        {Step({ n: 9, title: 'Kurumaya bırak', done: !!f?.dryBlock, children: <><p>Mint’i kapatır ve sırayı belirleyecek bloğu seçer. 3.333’ten az kedi çıktıysa sayı orada kalır.</p><button className="btn line" disabled={off || !mine || !f?.minted || !f.art || !!f.dryBlock} onClick={() => confirm('Mint kapanacak ve resim klasörü bir daha değişmeyecek. Devam?') && call('Kuruma', 'startDrying')}>Başlat</button></> })}
        {Step({ n: 10, title: 'Kurut', done: !!f?.dry, children: <><p>Bir iki dakika sonra bas. Herkes basabilir.</p><button className="btn line" disabled={off || !f?.dryBlock || f.dry || f.now <= f.dryBlock} onClick={() => call('Kurut', 'dry')}>Kurut</button> <button className="plain" onClick={() => job('Bak', async () => {})}>Yenile</button></> })}
      </ol></section>
      <section className="sheet"><h2>Başka yerde kurduysan</h2><div className="ask">{(['canary', 'cats', 'seal', 'vaults'] as Name[]).map(n => <label key={n}>{{ canary: 'Kanarya', cats: 'Kediler', seal: 'İmza denetçisi', vaults: 'Mahzen' }[n]}<input defaultValue={at[n] ?? ''} spellCheck={false} onBlur={e => { const v = e.target.value.trim(); if (!v || isAddress(v)) { keep({ [n]: (v || undefined) as Address }); if (n === 'cats' && v) void look(v as Address).catch(x => setBad(plainly(x))) } }} /></label>)}</div></section>
    </div></main>
  )
}
