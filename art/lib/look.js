// Turns a token's traits into shader inputs. Colours are written as sRGB hex and lit in linear light.
import { rgb } from './palette.js'
export const L = h => rgb(h).map(v => v ** 2.2)
const k = (h, s) => L(h).map(v => v * s)
const light = (key, kd, ks, rim, rd, rs, fill, fs, back, bs, air, as, ex = 1.5) => ({
  uKeyD: kd, uKeyC: k(key, ks), uRimD: rd, uRimC: k(rim, rs), uFillC: k(fill, fs), uUpC: k(fill, fs * 0.7), uBackC: k(back, bs),
  uGlow: k(air, as), uGlowP: [Math.sign(kd[0]) * 0.62, 0.55, 2.4], uWhC: k(key, 0.9).map(v => Math.min(1, v + 0.25)), uExp: ex,
})
/** Light of the two other editions, the same for every cat. */
export const VAULT = light('8fb6ff', [-.35, 1., .55], 1.5, 'ffc23a', [.95, .15, -.55], 2.6, '1b2a5a', 1.0, '264f86', .7, 'ffd21f', .05, 1.6)
export const ALARM = light('ff2418', [.75, .55, .7], 3.8, 'ffb21f', [-.95, .35, -.65], 3.4, '4a0c1c', 1.2, 'c9352c', .9, 'ff2a1c', .16, 1.55)
export const LIGHTS = {
  Lamplight:  light('ffb050', [-.75, .75, .75], 3.0, '5aa0ff', [.9, .35, -.75], 3.2, '42326f', .7, 'a48cd6', .7, 'ffb050', .12),
  Moonlight:  light('9cc8ff', [.7, .9, .6], 2.2, 'b8dcee', [-.9, .5, -.7], 3.0, '183059', .9, '7c63b4', .8, '76aed6', .10),
  Neon:       light('ff4f9a', [-.95, .25, .55], 3.0, '31e0d0', [.95, .30, -.55], 3.6, '2f2554', .9, 'd53d86', .8, 'ff4f9a', .13),
  Canary:     light('ffe04a', [.6, .9, .7], 2.7, 'ffd21f', [-.9, .4, -.8], 3.4, '5a4590', .9, '7c63b4', 1.0, 'ffd21f', .13),
  Darkroom:   light('ff2a1c', [-.6, .8, .7], 3.6, 'ff7a4a', [.9, .3, -.8], 2.6, '3c0a12', 1.4, 'c9352c', .9, 'ff2a1c', .12, 1.6),
  Furnace:    light('ff7a2a', [.2, -.75, .8], 3.4, 'ffd21f', [-.9, .3, -.7], 2.6, '66101b', 1.1, 'ee6141', .9, 'ff7a2a', .13),
  Deep:       light('62c2b4', [.1, 1., .45], 2.4, '7c63b4', [-.9, -.1, -.6], 3.8, '12403f', 1.1, '2f918a', 1.0, '62c2b4', .11),
  Violet:     light('b79bff', [.8, .55, .65], 2.8, 'ff9a63', [-.9, .3, -.75], 3.0, '2f2554', 1.1, '7c63b4', .9, 'a48cd6', .12),
  Phosphor:   light('b8ff7a', [0., -.5, .9], 2.2, '3a6424', [.8, .5, -.8], 4.0, '1d3a16', 1.2, 'a9cf5c', .9, 'a9cf5c', .10),
  Flash:      light('fff4dc', [.12, .22, 1.], 2.7, 'cfc0f0', [-.8, .5, -.8], 1.6, '26262f', .5, '5b5967', .5, 'f4f3f0', .02, 1.45),
}
const C = (id, a, b, c, gloss = .55, sheen = 1, tuft = 1) => ({ uCoat: id, uFurA: L(a), uFurB: L(b), uFurC: L(c), uFurP: [gloss, sheen, tuft, 0] })
export const COATS = {
  Ink:        C(0, '08070f', '1a1530', 'a48cd6', .75),
  Midnight:   C(0, '0f1a38', '264f86', '76aed6', .6),
  Ash:        C(0, '3d3c49', '7f7c8a', 'd5d3d8', .4),
  Ghost:      C(0, 'a9a6b0', 'f4f3f0', 'ffffff', .3),
  Cinnabar:   C(0, '971b22', 'ee6141', 'ff9a63', .4),
  Tuxedo:     C(1, '0a0813', '211a3c', 'e8e2d8', .7),
  Ginger:     C(2, 'bb6a2d', 'f0a65a', '6a2a10', .35),
  Tabby:      C(2, '6b6257', 'b0a290', '1f1a18', .35),
  Calico:     C(3, 'c0622a', '9a4a20', '0d0a12', .35),
  Siamese:    C(4, 'cdb596', 'f2e4cc', '24150f', .3),
  Spotted:    C(8, 'b58344', 'e2b674', '2a160a', .35),
  Halftone:   C(5, '0d0b18', '0d0b18', 'e8e2f4', .1, .6, .5),
  Marbled:    C(7, '183059', '62c2b4', 'ffd21f', .5, .8, .6),
  Unmeasured: C(6, '08070f', 'a48cd6', 'aee8d6', .5, 1.4, 1),
}
export const PUPILS = { Bang: 0, Question: 1, Slit: 2, Ring: 3, Star: 4, Cross: 5, Both: 6 }
export function uniforms(t) {
  return {
    uHead: [-.22, .05, .04], uLid: [.95, .95, .10, 0], uGaze: [-.10, .05], uPupil: 0, uIrisL: k('ffd21f', 1.15), uIrisR: k('ffd21f', 1.15),
    uHat: 0, uNeck: 0, uFace: 0, uMouth: 0, uTail: 1, uTintA: L('c9352c'), uTintB: L('ffd21f'),
    uTime: 0, uSS: 2, uCam: [0, .02, 8.2, 2.55], uPlace: 0, uLight: 0, uSeed: 0, uNoDither: 0, uIris: 0, uPose: 0, uTailX: 0, uEdition: 0,
    ...LIGHTS[t.light || 'Lamplight'], ...COATS[t.coat || 'Ink'], ...(t.u || {}),
  }
}
