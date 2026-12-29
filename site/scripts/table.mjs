// Works out the table of inks once, for the site to load. Run it again when art/lib/palette.js changes.
import { writeFileSync } from 'node:fs'
import { buildLut } from '../../art/lib/palette.js'
writeFileSync(new URL('../public/rooms/inks.bin', import.meta.url), buildLut(32))
