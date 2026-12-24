import { useEffect, useRef, useState } from 'react'
import { fault, isWord, openCopy, tidy } from './keys'

/** Asks for the 24 words, typed or from a locked file. Hands them over and forgets them. */
export function AskWords({ label, onWords, busy }: { label: string; onWords: (w: string[]) => void; busy?: boolean }) {
  const [text, setText] = useState(''), [bad, setBad] = useState(''), [file, setFile] = useState<{ name: string; text: string } | null>(null), [pass, setPass] = useState(''), pick = useRef<HTMLInputElement>(null), words = tidy(text)
  const go = async () => { try { if (file) { onWords(await openCopy(file.text, pass)); return } const f = fault(words); if (f) { setBad(f); return } onWords(words) } catch (e) { setBad((e as Error).message) } }
  return (
    <form className="ask" onSubmit={e => { e.preventDefault(); setBad(''); void go() }}>
      {file ? <label>Password for {file.name}<input type="password" value={pass} onChange={e => setPass(e.target.value)} autoComplete="off" autoFocus /></label>
        : <label>Your 24 words<textarea rows={4} value={text} onChange={e => { setText(e.target.value); setBad('') }} spellCheck={false} autoCapitalize="none" autoCorrect="off" autoComplete="off" data-gramm="false" /></label>}
      {bad ? <p className="bad" role="alert">{bad}</p> : !file && words.length > 0 && <p className="quiet">{words.length} of 24{words.some((w, i) => i < words.length - 1 && !isWord(w)) ? ', and one of them looks misspelt' : ''}</p>}
      <div className="do">
        <button className="btn wide" disabled={busy || (file ? !pass : words.length < 24)}>{label}</button>
        <button type="button" className="plain" onClick={() => { if (file) { setFile(null); setPass('') } else pick.current?.click() }}>{file ? 'Type the words instead' : 'Use a locked file instead'}</button>
        <input ref={pick} type="file" accept=".json,application/json" hidden onChange={async e => { const f = e.target.files?.[0]; if (f) { setFile({ name: f.name, text: await f.text() }); setText('') } e.target.value = '' }} />
      </div>
    </form>
  )
}

/** Shows new words and makes sure they were written down. */
export function NewWords({ words, title, onDone, onBack }: { words: string[]; title: string; onDone: () => void; onBack: () => void }) {
  const [step, setStep] = useState(0), [asked] = useState(() => { const n = Array.from({ length: 24 }, (_, i) => i), out: number[] = []; while (out.length < 3) out.push(...n.splice(crypto.getRandomValues(new Uint32Array(1))[0] % n.length, 1)); return out.sort((a, b) => a - b) }), [said, say] = useState(['', '', '']), [bad, setBad] = useState(false), first = useRef<HTMLInputElement>(null)
  useEffect(() => { if (step) first.current?.focus() }, [step])
  if (step === 0) return <>
    <h2>{title}</h2><p>Write these down on paper, in order. There is no copy anywhere and nobody can send them to you again.</p>
    <ol className="words">{words.map((w, i) => <li key={i}>{w}</li>)}</ol>
    <div className="do"><button className="btn wide" onClick={() => setStep(1)}>I wrote them down</button><button className="plain" onClick={onBack}>Start over</button></div></>
  return <>
    <h2>Read them back</h2><p>Three words from your paper, so we know it can open the door.</p>
    <form className="ask" onSubmit={e => { e.preventDefault(); if (asked.every((n, i) => tidy(said[i])[0] === words[n])) onDone(); else setBad(true) }}>
      {asked.map((n, i) => <label key={n}>Word {n + 1}<input ref={i ? undefined : first} value={said[i]} onChange={e => { setBad(false); say(said.map((s, k) => k === i ? e.target.value : s)) }} spellCheck={false} autoCapitalize="none" autoCorrect="off" autoComplete="off" /></label>)}
      {bad && <p className="bad" role="alert">That is not what was shown. Look at your paper again.</p>}
      <div className="do"><button className="btn wide" disabled={said.some(s => !s.trim())}>They match</button><button type="button" className="plain" onClick={() => setStep(0)}>Show the words again</button></div>
    </form></>
}
