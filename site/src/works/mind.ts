/** What the cat is up to: where it looks, when it blinks, what the tail says. */
const mix = (a: number, b: number, t: number) => a + (b - a) * t, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
export class Mind {
  head: [number, number, number] = [0, 0, 0]; gaze: [number, number] = [0, 0]; lids: [number, number, number, number] = [1.05, 1.05, .04, 0]; tail = 0; puzzled = false; asleep = false; alert = false
  private want: [number, number, number] = [-.2, 0, 0]; private eye: [number, number] = [0, 0]; private blink = 2.4; private next = 3; private startle = 0; private to: [number, number] | null = null
  /** Point of interest relative to the face, in head widths, or nothing. */
  look(p: [number, number] | null) { this.to = p; if (p) { this.want = [clamp(p[0] * .75, -.75, .75) , clamp(-p[1] * .35, -.28, .34), clamp(p[0] * -.05, -.1, .1)]; this.eye = [clamp(p[0] * .7, -.8, .8), clamp(p[1] * .8, -.6, .6)] } }
  poke() { this.startle = .5; this.blink = .22 }
  tick(dt: number, t: number, still: boolean) {
    if (still) { this.head = [-.22, .03, .02]; return }
    if (!this.to && !this.asleep) { this.next -= dt; if (this.next < 0) { this.next = 1.6 + Math.random() * 3.4; const r = Math.random() * 2 - 1; this.want = [r * .55, (Math.random() - .5) * .22, (Math.random() - .5) * .12]; this.eye = [clamp(r * 1.1, -.7, .7), (Math.random() - .5) * .4] } }
    if (this.alert && !this.to && !this.asleep) { this.want = [-.12, -.02, .03]; this.eye = [0, 0] }
    if (this.asleep) { this.want = [.12, .34, .06]; this.eye = [0, -.2] }
    const k = 1 - Math.exp(-dt * (this.to ? 6 : 3.2)); this.head = this.head.map((v, i) => mix(v, this.want[i], k)) as never; const e = 1 - Math.exp(-dt * 14); this.gaze = [mix(this.gaze[0], this.eye[0], e), mix(this.gaze[1], this.eye[1], e)]
    this.blink -= dt; const shut = this.asleep || !this.alert && this.blink < .12 && this.blink > 0; if (this.blink < 0) this.blink = Math.random() < .18 ? .24 : 2 + Math.random() * 4.2
    this.startle = Math.max(0, this.startle - dt); const open = shut ? 0 : this.startle > 0 || this.alert ? 1.3 : 1.05; this.lids = [mix(this.lids[0], open, shut ? 1 : .6), mix(this.lids[1], open, shut ? 1 : .6), .04, 0]
    this.tail = (this.asleep ? .04 : .16) * Math.sin(t * 1.25) + .05 * Math.sin(t * 2.9)
  }
}
