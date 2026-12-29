// Works out the table of inks once, for the site to load. Run it again when art/lib/palette.js changes.
// Text, because hosts only pack text: first ink, second ink, and how much of it in two digits.
import { writeFileSync } from 'node:fs'
import { buildLut } from '../../art/lib/palette.js'
const t = buildLut(32), say = (...n) => String.fromCharCode(...n.map(v => v + 35)); let s = ''
for (let i = 0; i < t.length; i += 4) s += say(t[i], t[i + 1], t[i + 2] >> 4, t[i + 2] & 15)
writeFileSync(new URL('../public/rooms/inks.txt', import.meta.url), s)
