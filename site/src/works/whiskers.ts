import type { Vec3 } from './rooms'
/** End points of the whiskers in room pixels. Same head turn as in cat.glsl, undone. */
export function whiskersIn(head: number[], project: (p: Vec3) => Vec3) {
  const [yaw, pitch, roll] = head, out = new Float32Array(48), turn = (a: number, b: number, t: number) => [Math.cos(t) * a + Math.sin(t) * b, Math.cos(t) * b - Math.sin(t) * a]; let n = 0
  const at = (x: number, y: number, z: number) => { y += .55; [x, z] = turn(x, z, yaw); [y, z] = turn(y, z, pitch); [x, y] = turn(x, y, roll); const p = project([x, y + .18 - .55, z]); return [p[0], p[1]] }
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) out.set([...at(s * .27, -.29 - i * .045, .9), ...at(s * (1.22 - .05 * i), -.1 - i * .17, .52)], n++ * 4)
  return out
}
