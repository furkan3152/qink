// Who can be drawn. Numbers are shares, not percentages.
export const PLACES = ['', 'Rain window', 'Ink shelf', 'Vault door', 'Printing press', 'Blackboard', 'Inside a crate', 'Rooftops', 'Harbour', 'Library', 'Aviary', 'Neon alley', 'The deep', 'Interference', 'Observatory', 'Theatre', 'Greenhouse']
export const HATS = ['', 'Printer’s visor', 'Newspaper boat', 'Bowler', 'Top hat', 'Cable knit beanie', 'Old crown', 'Sailor cap', 'Miner’s helmet', 'Headphones', 'Halo', 'Fedora', 'Wizard hat', 'Sou’wester', 'Birdcage', 'Canary', 'Spilled ink', 'Headscarf']
export const NECKS = ['', 'Bell collar', 'Striped scarf', 'Bow tie', 'Vault key', 'Turtleneck', 'Raincoat', 'Lab coat', 'Pearls', 'Printer’s apron', 'Spiked collar', 'Ruff', 'Shirt and tie', 'Medal', 'Chain and padlock']
export const FACES = ['', 'Round glasses', 'Monocle', 'Eyepatch', 'Aviator goggles', '3D glasses', 'Detector visor', 'Plasters', 'Loupe', 'Ink tears', 'Reading glasses', 'Heart sunglasses']
export const MOUTHS = ['', 'Lit match', 'Quill', 'Fishbone', 'Canary feather', 'Rose', 'Bubble gum', 'Fangs', 'Bubble pipe', 'Sealed letter', 'Gold key', 'Tongue out', 'Lollipop']
export const TAILS = ['Tucked away', 'Sure', 'Unsure']
export const PUPIL_NAMES = ['Bang', 'Question', 'Slit', 'Ring', 'Star', 'Cross', 'Both']
export const INKS = { Vermilion: 'c9352c', Canary: 'ffd21f', Teal: '2f918a', Violet: '7c63b4', Bone: 'e8e2d8', Magenta: 'd53d86', Ultramarine: '264f86', Moss: '3a6424', Copper: 'bb6a2d', Night: '2f2554' }
export const IRISES = { Canary: ['ffd21f', 'ffd21f'], Teal: ['31e0d0', '31e0d0'], Vermilion: ['ff4a2a', 'ff4a2a'], Violet: ['b79bff', 'b79bff'], Paper: ['fff4dc', 'fff4dc'], Odd: ['ffd21f', '31e0d0'] }
export const MOODS = { Awake: [1.02, 1.02, .06, 0], Sleepy: [.52, .52, 0, 0], Cross: [.70, .70, .34, 0], Startled: [1.3, 1.3, 0, 0], Winking: [1, 0, .05, 0], Doubtful: [1, .55, .10, .10] }

export const SHARE = {
  coat: { Ink: 16, Midnight: 9, Ash: 7, Ghost: 9, Cinnabar: 6, Tuxedo: 9, Ginger: 9, Tabby: 9, Calico: 6, Siamese: 7, Spotted: 5, Halftone: 4, Marbled: 2.5 },
  light: { Lamplight: 15, Moonlight: 15, Neon: 13, Phosphor: 7, Canary: 10, Violet: 10, Darkroom: 7, Deep: 9, Furnace: 7, Flash: 7 },
  place: [0, 9, 8, 6, 7, 6, 6, 9, 8, 7, 6, 7, 6, 3, 5, 5, 6],
  hat: [24, 5, 6, 6, 5, 7, 2.5, 5, 5, 6, 2, 6, 4, 5, 3, 3, 4, 4],
  neck: [24, 8, 8, 7, 4, 7, 6, 4, 5, 6, 5, 4, 7, 3, 4],
  face: [46, 7, 5, 5, 6, 4, 2.5, 5, 3, 4, 6, 4],
  mouth: [44, 4, 5, 7, 4, 5, 5, 6, 4, 4, 2.5, 6, 5],
  tail: [10, 48, 42],
  pupil: { Bang: 60, Question: 15, Slit: 9, Ring: 6, Star: 6, Cross: 4 },
  iris: { Canary: 74, Teal: 7, Vermilion: 6, Violet: 6, Paper: 3, Odd: 4 },
  mood: { Awake: 52, Sleepy: 14, Cross: 12, Startled: 9, Winking: 6, Doubtful: 7 },
}
/** A print answers its plate: dark for light, warm for cold. */
const both = o => Object.fromEntries(Object.entries(o).flatMap(([a, b]) => [[a, b], [b, a]]))
export const OTHER_LIGHT = both({ Lamplight: 'Moonlight', Neon: 'Phosphor', Canary: 'Violet', Darkroom: 'Deep', Furnace: 'Flash' })
export const OTHER_COAT = both({ Ink: 'Ghost', Midnight: 'Ginger', Ash: 'Cinnabar', Tuxedo: 'Siamese', Tabby: 'Calico', Spotted: 'Halftone', Marbled: 'Marbled' })
const TINTED = { hat: [3, 4, 5, 6, 7, 8, 9, 11, 12, 16, 17], neck: [1, 2, 3, 4, 5, 7, 9, 12, 13], face: [4, 6, 9, 10, 11], mouth: [2, 9, 12], place: [4] }
export const isTinted = t => Object.entries(TINTED).some(([k, l]) => l.includes(t[k]))

/** What cannot be worn together, or cannot be read. Returns true when a cat is fine. */
export function fits(t) {
  const { hat, neck, face, mouth, light, coat, place, mood } = t
  if (hat === 17 && (neck || mouth === 9)) return false
  if (face === 4 && hat) return false
  if (face === 7 && ![0, 9, 10].includes(hat)) return false
  if (face === 8 && ![0, 10, 9].includes(hat)) return false
  if ([1, 11, 13].includes(hat) && ![0, 3, 9, 10].includes(face)) return false
  if (hat === 8 && [5, 6].includes(face)) return false
  if (face === 2 && ![0, 1, 3, 10].includes(neck)) return false
  if (face === 10 && [2, 11, 6].includes(neck)) return false
  if (mouth === 9 && [2, 3, 5, 11, 12].includes(neck)) return false
  if (mouth === 8 && face === 8) return false
  if (mood === 'Winking' && [2, 3, 5, 6, 8, 11].includes(face)) return false
  if (mood === 'Sleepy' && [6, 11].includes(face)) return false
  if (coat === 'Ghost' && light === 'Flash' && [7, 8, 11, 12].includes(neck)) return false
  if (coat === 'Ghost' && light === 'Moonlight' && [2, 3].includes(mouth)) return false
  if (['Ghost', 'Siamese', 'Cinnabar'].includes(coat) && light === 'Neon' && [7, 11].includes(mouth) && mouth === 11) return false
  if (place === 15 && light === 'Darkroom') return false
  if (place === 12 && ['Darkroom', 'Furnace'].includes(light)) return false
  if (place === 16 && light === 'Phosphor') return false
  if (place === 13 && light === 'Darkroom') return false
  if (hat === 14 && place === 10 && neck > 8) return false
  return true
}

/** Twelve pairs of twins have a job. They were dressed by hand. */
export const JOBS = [
  { job: 'Printer', hat: 1, neck: 9, mouth: 2, place: 4, coat: 'Tuxedo', light: 'Lamplight', inkA: 'Vermilion', inkB: 'Teal' },
  { job: 'Harbour master', hat: 13, neck: 6, mouth: 8, place: 8, coat: 'Ash', light: 'Deep', inkA: 'Ultramarine', inkB: 'Canary' },
  { job: 'Detective', hat: 11, neck: 12, mouth: 1, place: 11, coat: 'Ink', light: 'Neon', inkA: 'Night', inkB: 'Vermilion' },
  { job: 'Locksmith', face: 8, neck: 14, mouth: 10, place: 3, coat: 'Midnight', light: 'Canary', inkA: 'Copper', inkB: 'Canary' },
  { job: 'Librarian', face: 10, neck: 5, place: 9, coat: 'Tabby', light: 'Lamplight', inkA: 'Moss', inkB: 'Copper' },
  { job: 'Astronomer', hat: 12, neck: 4, face: 1, place: 14, coat: 'Marbled', light: 'Violet', inkA: 'Ultramarine', inkB: 'Canary' },
  { job: 'Diva', face: 11, neck: 8, mouth: 5, place: 15, coat: 'Siamese', light: 'Flash', inkA: 'Magenta', inkB: 'Canary' },
  { job: 'King', hat: 6, neck: 11, mouth: 7, place: 15, coat: 'Cinnabar', light: 'Canary', inkA: 'Vermilion', inkB: 'Violet' },
  { job: 'Canary keeper', hat: 15, neck: 1, mouth: 4, place: 10, coat: 'Ginger', light: 'Violet', inkA: 'Teal', inkB: 'Canary' },
  { job: 'Gardener', hat: 17, mouth: 5, place: 16, coat: 'Calico', light: 'Moonlight', inkA: 'Vermilion', inkB: 'Bone' },
  { job: 'Physicist', hat: 0, face: 1, neck: 7, place: 5, coat: 'Halftone', light: 'Lamplight', pupil: 'Question', inkA: 'Vermilion', inkB: 'Ultramarine' },
  { job: 'Miner', hat: 8, neck: 13, mouth: 3, place: 6, coat: 'Spotted', light: 'Furnace', inkA: 'Canary', inkB: 'Vermilion' },
]
/** The one cat without a twin. */
export const LONE = { job: 'The other half is missing', hat: 0, neck: 0, face: 0, mouth: 0, place: 13, coat: 'Unmeasured', light: 'Violet', pupil: 'Both', iris: 'Odd', mood: 'Startled', tail: 2, inkA: 'Night', inkB: 'Canary' }

export const FIRST = 'Smudge Blot Nib Pip Mabel Otis Soot Biscuit Olive Juno Percy Dot Wick Marlow Tilda Bram Hazel Moth Fig Edna Clove Rufus Ada Pim Oslo Vesper Tansy Gus Inka Bruno Lux Minnow Odette Rook Sable Wren Felix Ivy Kit Mosi Nell Pearl Quill Sorrel Tib Una Viggo Winnie Yuki Zeno Agnes Basil Cleo Dash Elsie Fen Greta Hugo Iris Jasper Kiki Lola Milo Nora Ozzy Poppy Remy Suki Theo Ursa Vera Wilma Zazu Bean Crumb Dumpling Ember Fidget Gizmo Hopper Jinx Pickle Mochi Noodle Pepper Rascal Scamp Tuppence Truffle Waffle Banjo Cricket Domino Echo Fable Ghillie Hiccup Juniper'.split(' ')
export const LAST = 'Galley Quarto Folio Gutter Ampersand Vellum Carbon Sepia Umber Indigo Pulp Platen Roller Proof Margin Serif Stencil Mezzotint Offset Octavo Burnish Colophon Foundry Halfpenny Letterpress Linocut Quire Ream Typecase Imprint Gravure Etching Bindery Broadside Chapbook Deckle Emboss Flong Gallnut Hopper Inkwell Kerning Ligature Matrix Nonpareil Overprint Parchment Quoin Register Stamper Tympan Undercut Varnish Watermark Woodcut Duotone Almanac Frisket Brayer Tarlatan Aquatint Blotter Chase Dingbat Endpaper Fleuron Gazette'.split(' ')

/** Attributes in the order OpenSea shows them. Things a cat does not have are left out. */
export function attributes(t) {
  const a = [['Side', t.side], ['Coat', t.coat], ['Light', t.light], ['Place', PLACES[t.place]]], add = (k, v) => v && a.push([k, v])
  add('Head', HATS[t.hat]); add('Face', FACES[t.face]); add('Mouth', MOUTHS[t.mouth]); add('Neck', NECKS[t.neck]); a.push(['Tail', TAILS[t.tail]], ['Pupil', t.pupil], ['Iris', t.iris], ['Mood', t.mood]); if (isTinted(t)) add('Inks', `${t.inkA} and ${t.inkB}`); add('Job', t.job); return a
}
