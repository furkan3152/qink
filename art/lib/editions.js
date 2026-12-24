import { ALARM, L, VAULT } from './look.js'
/** The same cat on another night. Takes the uniforms of the awake edition and returns those of another one. */
export function edition(v, which) {
  if (which === 'asleep') return { ...v, ...VAULT, uEdition: 1, uCam: [0, .06, 8.2, 2.22], uHead: [v.uHead[0] * .55, .30, (v.uHead[0] < 0 ? -1 : 1) * .15], uLid: [0, 0, 0, 0], uGaze: [0, -.2] }
  if (which === 'alarm') return { ...v, ...ALARM, uEdition: 2, uHead: [-v.uHead[0] * .8 || .2, -.03, -v.uHead[2]], uLid: [1.3, 1.3, 0, 0], uGaze: [0, .02], uPupil: 0, uIrisL: L('ffd21f').map(x => x * 1.35), uIrisR: L('ffd21f').map(x => x * 1.35) }
  return v
}
