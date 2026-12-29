import type { Building } from './works/building'
import { ROOMS } from './works/rooms'
/** The building, heard. Everything is made on the spot, there are no recordings. */
export class Sound {
  private c = new AudioContext(); private out = this.c.createGain(); private beds: Record<string, GainNode> = {}; private timer = 0; private beat = 0
  constructor(private b: () => Building | null) {
    const c = this.c; this.out.gain.value = 0; this.out.connect(c.destination); const noise = c.createBuffer(1, c.sampleRate * 3, c.sampleRate), d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
    const bed = (name: string, make: (to: GainNode) => void) => { const g = c.createGain(); g.gain.value = 0; g.connect(this.out); make(g); this.beds[name] = g }
    const hiss = (to: AudioNode, type: BiquadFilterType, f: number, q: number, v: number) => { const s = c.createBufferSource(), b = c.createBiquadFilter(), g = c.createGain(); s.buffer = noise; s.loop = true; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = v; s.connect(b).connect(g).connect(to); s.start() }
    const hum = (to: AudioNode, f: number, v: number, type: OscillatorType = 'sine') => { const o = c.createOscillator(), g = c.createGain(); o.type = type; o.frequency.value = f; g.gain.value = v; o.connect(g).connect(to); o.start() }
    bed('attic', g => { hiss(g, 'bandpass', 2600, .4, .10); hiss(g, 'lowpass', 500, .3, .16); hum(g, 100, .010, 'sawtooth') }); bed('press', g => { hiss(g, 'lowpass', 260, .6, .20); hum(g, 55, .10) })
    bed('canary', g => { hiss(g, 'lowpass', 700, .3, .05); hum(g, 98, .012) }); bed('works', g => { hum(g, 41, .16); hiss(g, 'bandpass', 900, .5, .05); hiss(g, 'lowpass', 160, .8, .26) }); bed('cellar', g => { hum(g, 41, .20); hum(g, 61.5, .07); hiss(g, 'lowpass', 160, .8, .30) })
  }
  private sleep = 0
  play(on: boolean) { clearTimeout(this.sleep); if (on) void this.c.resume(); this.out.gain.setTargetAtTime(on ? .7 : 0, this.c.currentTime, .25); clearInterval(this.timer); if (on) { this.timer = window.setInterval(() => this.tick(), 120); this.tick() } else this.sleep = window.setTimeout(() => { if (this.out.gain.value < .02) void this.c.suspend() }, 1500) }
  private tick() {
    const b = this.b(), l = b && !b.dead ? b.lift : -9, t = this.c.currentTime; ROOMS.forEach((r, i) => this.beds[r.id]?.gain.setTargetAtTime(Math.max(0, 1 - Math.abs(l - i) * 1.3), t, .2)); if (!b) return; b.onSong = () => this.sing(); b.smith.onBlow = hard => this.clank(hard)
    const id = ROOMS[Math.round(l)]?.id; this.beat++; if (id === 'press' && this.beat % 7 === 0) { this.thud(68, .30); setTimeout(() => this.thud(140, .10), 260) } if (id === 'cellar' && Math.random() < .02) this.drip(); if (b.alarm && this.beat % 10 === 0) this.bell()
  }
  private tone(f: number, to: number, at: number, len: number, v: number, type: OscillatorType = 'sine') { const c = this.c, o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(v, t + len * .15); g.gain.exponentialRampToValueAtTime(.0001, t + len); o.connect(g).connect(this.out); o.start(t); o.stop(t + len + .02) }
  private sing() { let t = 0; const n = 9 + Math.random() * 10 | 0; for (let i = 0; i < n; i++) { const f = 2900 + Math.random() * 1500, len = .05 + Math.random() * .08; this.tone(f, f * (Math.random() < .5 ? 1.25 : .78), t, len, .05); t += len + .02 + Math.random() * .09 } }
  private clank(hard: boolean) { const f = 1180 + Math.random() * 60; this.thud(150, .22); this.tone(f, f * .995, 0, hard ? .9 : .5, .07, 'triangle'); this.tone(f * 2.76, f * 2.74, 0, .32, .035); this.tone(f * 5.4, f * 5.3, 0, .12, .02) }
  private thud(f: number, v: number) { this.tone(f, f * .5, 0, .22, v) } private drip() { this.tone(900 + Math.random() * 500, 1900, 0, .07, .05) } private bell() { this.tone(740, 735, 0, 1, .06, 'triangle'); this.tone(1480, 1470, 0, .6, .025) }
}
