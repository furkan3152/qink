import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Building } from '../works/building'
import { dated } from '../works/gl'
import { ROOMS } from '../works/rooms'

const Ctx = createContext<Building | null>(null)
export const useBuilding = () => useContext(Ctx)
const phone = () => matchMedia('(max-width: 859px)').matches

/** A small or thrifty machine starts with less, instead of finding out the hard way. */
const weak = () => { const n = navigator as Navigator & { deviceMemory?: number; connection?: { saveData?: boolean; effectiveType?: string } }; return n.connection?.saveData ? 2 : (n.deviceMemory ?? 8) <= 4 || (n.connection?.effectiveType ?? '4g') !== '4g' || (n.hardwareConcurrency ?? 8) <= 3 ? 1 : 0 }
const goalOf = () => (location.pathname === '/' ? 0 : ROOMS.length - 1)

/** Built once. Other pages put it away and it comes back as it was, with nothing to load again. */
let house: { it: Building; c: HTMLCanvasElement } | null = null

/** Keeps the one canvas alive behind the page and hands it to everybody who wants to flip a switch. */
export function Stage({ children, alarm, onHouse }: { children: ReactNode; alarm: boolean; onHouse: (b: Building | null) => void }) {
  const box = useRef<HTMLDivElement>(null), [b, setB] = useState<Building | null>(null), [failed, fail] = useState(false), [drawn, setDrawn] = useState(false)
  useEffect(() => { // the words and the still picture are painted first, the building is unpacked after that
    let shut = () => {}, wait = 0; let raf = 0, gone = false; const go = () => { if (!gone && !raf) raf = requestAnimationFrame(() => { wait = window.setTimeout(() => { shut = begin() ?? shut }, 30) }) }, late = window.setTimeout(go, 1500); if (house) { shut = begin() ?? shut; clearTimeout(late); return () => shut() } box.current!.querySelector('img')?.decode().then(go, go); return () => { gone = true; cancelAnimationFrame(raf); clearTimeout(wait); clearTimeout(late); shut() }
  }, [])
  const begin = () => {
    const el = box.current!
    if (!house) { const c = document.createElement('canvas'); try { house = { it: new Building(c, ROOMS.every(r => r.id !== 'cellar')), c } } catch { fail(true); return } }
    const { it, c } = house
    el.prepend(c); it.onReady = () => setDrawn(true); if (it.ready) setDrawn(true); it.tier = weak(); it.lift = goalOf(); it.onFail = e => { console.warn(e.message); house = null; fail(true) }
    const fit = () => { it.resize(el.clientWidth, el.clientHeight, phone() ? .5 : .355); document.documentElement.style.setProperty('--px', it.scale + 'px') }
    const seen = new ResizeObserver(fit); seen.observe(el); fit(); it.start(); setB(it); onHouse(it); if (import.meta.env.DEV) Object.assign(window, { b: it })
    const move = (e: PointerEvent) => { if (e.pointerType === 'touch' && e.type === 'pointerup') { it.pointer.x = -1; return } const r = el.getBoundingClientRect(); it.pointer.x = e.clientX - r.left; it.pointer.y = e.clientY - r.top }, out = () => { it.pointer.x = -1 }, hurry = () => { it.hurry = performance.now() }, knock = (e: PointerEvent) => { if (e.target instanceof Element && !e.target.closest('.sheet, .bar, .lift')) it.knock() }
    addEventListener('scroll', hurry, { passive: true }); addEventListener('input', hurry); addEventListener('pointermove', move); addEventListener('pointerdown', move); addEventListener('pointerdown', knock); addEventListener('pointerup', move); addEventListener('pointercancel', out); document.documentElement.addEventListener('pointerleave', out)
    return () => { onHouse(null); out(); removeEventListener('pointercancel', out); seen.disconnect(); it.stop(); c.remove(); removeEventListener('scroll', hurry); removeEventListener('input', hurry); removeEventListener('pointermove', move); removeEventListener('pointerdown', move); removeEventListener('pointerdown', knock); removeEventListener('pointerup', move); document.documentElement.removeEventListener('pointerleave', out) }
  }
  useEffect(() => { if (b) b.alarm = alarm }, [b, alarm])
  return <Ctx.Provider value={b}><div className="stage" ref={box}>{(failed || !drawn) && <img className="cannot" src={dated(`/rooms/still-${goalOf() ? 'works' : 'attic'}.webp`)} alt="" />}</div>{children}</Ctx.Provider>
}

/** Rides the lift to one floor and stays there. */
export function useFloor(b: Building | null, goal: number) {
  useEffect(() => { if (!b) return; b.bound = goal; const from = b.lift, t0 = performance.now(); let raf = 0; const ride = (t: number) => { const k = Math.min(1, (t - t0) / 1600), e = k * k * (3 - 2 * k); b.lift = from + (goal - from) * e; if (k < 1) raf = requestAnimationFrame(ride) }; if (b.quiet) b.lift = goal; else raf = requestAnimationFrame(ride); return () => { b.bound = null; cancelAnimationFrame(raf) } }, [b, goal])
}

/** Rides the lift with the scroll: each room section pulls it one floor down as it comes into view. */
export function useLift(b: Building | null) {
  const [floor, setFloor] = useState(0), bar = useRef<HTMLElement>(null)
  useEffect(() => {
    if (!b) return; b.roams = true
    // the address bar of a phone changes innerHeight in the middle of a scroll, the small viewport stays as it is
    const rod = document.createElement('div'); rod.style.cssText = 'position:fixed;top:0;height:100svh;width:0;visibility:hidden;pointer-events:none'; document.body.append(rod); let vh = rod.offsetHeight || innerHeight
    const again = () => { vh = rod.offsetHeight || innerHeight; ride() }
    const ride = () => {
      const hold = phone() ? b.h * b.scale : 0; let l = 0
      document.querySelectorAll<HTMLElement>('.room').forEach((s, i) => { if (i) l += Math.min(1, Math.max(0, (vh - s.getBoundingClientRect().top) / (vh - hold))) })
      b.lift = Math.min(l, ROOMS.length - 1); setFloor(Math.round(l)); if (bar.current) bar.current.style.translate = `0 ${l * 100}%`
    }
    ride(); addEventListener('scroll', ride, { passive: true }); addEventListener('resize', again); return () => { b.roams = false; rod.remove(); removeEventListener('scroll', ride); removeEventListener('resize', again) }
  }, [b])
  return { floor, bar }
}
