import { useSyncExternalStore } from 'react'
export { attributes, FACES, HATS, MOUTHS, NECKS, PLACES, TAILS } from '../../../art/lib/traits.js'
export type Cat = { plate: number; twin: number; name: string; job?: string; side: 'Plate' | 'Print' | 'Neither'; coat: string; light: string; place: number; hat: number; neck: number; face: number; mouth: number; tail: number; pupil: string; iris: string; mood: string; inkA: string; inkB: string; seed: number; head: [number, number, number]; gaze: [number, number] }
let book: Cat[] | null = null, asked = false
const heard = new Set<() => void>()
/** All 3,333 cats in the order of their prints. Loaded the first time somebody asks. */
export const useBook = () => useSyncExternalStore(f => { heard.add(f); if (!asked) { asked = true; void import('../../../art/collection.json').then(m => { book = m.default as unknown as Cat[]; heard.forEach(g => g()) }) } return () => heard.delete(f) }, () => book)
