import { plateOf, useStatus } from '../status'
export type Edition = 'awake' | 'asleep' | 'alarm'
export const pictureOf = (plate: number, e: Edition) => (plate ? `/cats/${e}/${plate}.png` : '/cats/wet.png')
/** The picture of a cat by its number on the chain. In the practice cellar numbers are plates. */
export function Portrait({ cat, asleep, practice, size = 160 }: { cat: number; asleep?: boolean; practice?: boolean; size?: number }) {
  const s = useStatus(), plate = practice ? cat : plateOf(cat, s)
  return <img className="cat" src={pictureOf(plate, s.silent && !practice ? 'alarm' : asleep ? 'asleep' : 'awake')} width={size} height={size} alt={plate ? `Cat ${cat}` : `Cat ${cat}, still wet`} loading="lazy" decoding="async" />
}
