import { useSyncExternalStore } from 'react'
import where from '../../../art/collection.json?url'
export { attributes, FACES, HATS, MOUTHS, NECKS, PLACES, TAILS } from '../../../art/lib/traits.js'
export type Cat = { plate: number; twin: number; name: string; job?: string; side: 'Plate' | 'Print' | 'Neither'; coat: string; light: string; place: number; hat: number; neck: number; face: number; mouth: number; tail: number; pupil: string; iris: string; mood: string; inkA: string; inkB: string; seed: number; head: [number, number, number]; gaze: [number, number] }
let book: Cat[] | null = null, asked = false
const heard = new Set<() => void>()
/** All 3,333 cats in the order of their prints. Loaded the first time somebody asks. */
export const useBook = () => useSyncExternalStore(f => { heard.add(f); if (!asked) { asked = true; void fetch(where).then(r => { if (!r.ok) throw new Error('The book did not come'); return r.json() }).then(b => { book = b as Cat[]; heard.forEach(g => g()) }).catch(e => { asked = false; console.warn(e) }) } return () => heard.delete(f) }, () => book)
