import { L, PUPILS, uniforms } from './look.js'
import { INKS, IRISES, MOODS } from './traits.js'
const lit = (h, s) => L(h).map(v => v * s)
/** From a cat's traits to the numbers the shader wants. */
export function toUniforms(t) {
  const m = MOODS[t.mood], ir = IRISES[t.iris], v = uniforms({ coat: t.coat, light: t.light, u: {
    uHat: t.hat, uNeck: t.neck, uFace: t.face, uMouth: t.mouth, uPlace: t.place, uTail: t.tail, uPupil: PUPILS[t.pupil], uSeed: t.seed,
    uHead: t.head, uGaze: t.gaze, uLid: m, uIrisL: lit(ir[0], 1.15), uIrisR: lit(ir[1], 1.15), uTintA: L(INKS[t.inkA]), uTintB: L(INKS[t.inkB]),
  } })
  v.uFurP = [v.uFurP[0], v.uFurP[1], v.uFurP[2], (t.seed * .6180339) % 1]; return v
}
