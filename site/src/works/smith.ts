import type { Vec3 } from './rooms'
const add = (a: Vec3, b: Vec3, k = 1): Vec3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], len = (a: Vec3) => Math.hypot(...a), mix = (a: number, b: number, t: number) => a + (b - a) * t
const SHOULDER: Vec3 = [.34, -1.52, .22], AXE = 1.16, HEAD = .375, BONE = .56, LIFT = .5, HANG = .16, FALL = .085, REST = .34
type Spark = { x: number; y: number; vx: number; vy: number; k: number; fade: number }

/** The cat at the anvil. Three blows make a plate, and the plate goes up on the ring. */
export class Smith {
  /** Plates put up since you arrived, and how many there are to put up. */
  up = 0; readonly all: number
  /** 1 at the moment the hammer lands, then dying away. */
  flash = 0; sparks: Spark[] = []; onBlow?: (hard: boolean) => void
  /** How hard the last blow was, 0 after a rest, and how long ago. */
  heat = 0; since = 9; private t = 0; private blows = 0; private break = 1.2; private asked = 0; private lift = .35
  constructor(all: number) { this.all = all }
  get done() { return this.up >= this.all }
  /** While she works she looks at the iron, in between she looks at you. */
  get busy() { return this.break <= 0 }
  /** Where she is in the blow, in seconds. */
  get phase() { return this.t }
  /** Somebody wants to see a blow now. */
  knock() { this.asked = Math.min(this.asked + 1, 6); this.break = Math.min(this.break, 0) }
  tick(dt: number, still: boolean) {
    if (still) { this.lift = .92; this.flash = .35; return }
    this.since += dt; if (this.break <= 0 && this.since > 3) this.heat = 0; this.flash *= Math.exp(-dt * 7); for (const s of this.sparks) { s.x += s.vx * dt; s.y += s.vy * dt; s.vy -= 420 * dt; s.k -= dt * s.fade } this.sparks = this.sparks.filter(s => s.k > 0)
    if (this.break > 0) { this.break -= dt; this.t = 0; this.lift = mix(this.lift, .06, 1 - Math.exp(-dt * 5)); return }
    if (this.done && !this.asked) { this.break = 3; return }
    this.t += dt * (this.asked ? 1.5 : 1); const up = REST + LIFT, top = up + HANG, end = top + FALL
    if (this.t < REST) this.lift = .10 * Math.sin(Math.min(1, this.t / REST * 1.6) * Math.PI) // the hammer jumps once on the iron
    else if (this.t < up) { const k = (this.t - REST) / LIFT; this.lift = k * k * (3 - 2 * k) }
    else if (this.t < top) this.lift = 1 + .06 * Math.sin((this.t - up) / HANG * Math.PI)
    else if (this.t < end) { const k = (this.t - top) / FALL; this.lift = 1 - k * k }
    else this.land()
  }
  private land() {
    this.lift = 0; this.t = 0; this.blows++; const last = this.blows % 3 === 0; this.flash = this.heat = last ? 1.5 : 1; this.since = 0; this.asked = Math.max(0, this.asked - 1); this.fresh = last ? 24 : 16
    if (last) { if (!this.done) this.up++; if (!this.asked) this.break = this.done ? 4 : 1.5 } this.onBlow?.(last)
  }
  private fresh = 0
  /** Sparks start where the hammer met the iron, in pixels of the room. */
  spray(x: number, y: number) {
    for (; this.fresh > 0; this.fresh--) { const a = Math.random() * Math.PI, v = 60 + Math.random() * 150; if (this.sparks.length < 24) this.sparks.push({ x: x + Math.cos(a) * 4, y: y + 1, vx: Math.cos(a) * v * 1.15, vy: Math.sin(a) * v * .85 + 30, k: 1, fade: 1.3 + Math.random() * 1.8 }) }
  }
  /** Where the leg and the hammer are. `hit` is the iron as the cat sees it. */
  arm(hit: Vec3) {
    const l = this.lift, flat = [hit[0] - SHOULDER[0], hit[2] - SHOULDER[2]], n = Math.hypot(flat[0], flat[1]), d: Vec3 = [flat[0] / n, 0, flat[1] / n], side: Vec3 = [-d[2], 0, d[0]], on = (a: number, r: number): Vec3 => [d[0] * Math.cos(a) * r, Math.sin(a) * r, d[2] * Math.cos(a) * r]
    const low = [n - AXE, hit[1] + HEAD - SHOULDER[1]], a = mix(Math.atan2(low[1], low[0]), .80, l), r = mix(Math.hypot(low[0], low[1]), 1.06, l), paw = add(SHOULDER, on(a, r)), axe = on(.95 * l * (1 + .12 * l), 1)
    const half = add(paw, SHOULDER, -1).map(v => v / 2) as Vec3, h = Math.sqrt(Math.max(0, BONE * BONE - len(half) ** 2)); return { uPaw: paw, uElb: add(add(SHOULDER, half), on(a - Math.PI / 2, h)), uAxe: axe, uSide: side }
  }
  /** Segments for the shader: head and tail of every spark, and its heat. */
  trails() { const at = new Float32Array(96), k = new Float32Array(24); this.sparks.forEach((s, i) => { at.set([s.x, s.y, s.x - s.vx * .022, s.y - s.vy * .022], i * 4); k[i] = s.k }); return { at, k, n: this.sparks.length } }
}
