import { program, sampler, set, type GL, type Program } from './gl'
import type { Mind } from './mind'
import type { Smith } from './smith'

/** Box in the room, then corner and page on the sheets. */
type Cut = [number, number, number, number, number, number, number]
type Data = { yaws: number[]; light: number[]; pages: number; head: Cut[]; eye?: Cut[]; tail: Cut[]; blow?: Cut[]; bird?: Cut[] }
const W = 640, H = 300, STEP = .05, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))
const FS = 'precision highp float;precision highp int;\nuniform sampler2D tA,tB;uniform vec2 uOff;layout(location=0) out vec4 a;layout(location=1) out vec4 b;void main(){ivec2 p=ivec2(gl_FragCoord.xy)+ivec2(uOff);a=texelFetch(tA,p,0);if(a.a<.1)discard;b=vec4(texelFetch(tB,p,0).rgb,1.);}'
const tools = new WeakMap<GL, { prog: Program; fb: WebGLFramebuffer }>()

/** After the canvas was taken away and given back, what was made for it is worth nothing. */
export const forget = (gl: GL) => tools.delete(gl)

/** The cat of one room, put together from drawings that were made at full quality beforehand. Costs next to nothing to show. */
export class Cast {
  /** What the main lamp adds, and everything else. The first one also says where she is. */
  tex: WebGLTexture[]
  /** False while the drawings of the hammer are still on their way. */
  full = false
  private yaw = -1; private sway = 0; private was = ''; private struck = false
  constructor(private gl: GL, private data: Data, public pages: WebGLTexture[]) {
    if (!tools.has(gl)) tools.set(gl, { prog: program(gl, '#version 300 es\n' + FS), fb: gl.createFramebuffer()! })
    this.tex = [0, 1].map(() => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null); sampler(gl); return t })
  }
  /** Chooses the drawings that fit what she is doing, and lays them on top of each other if that changed. */
  pose(m: Mind, job: Smith | null, bird: { sing: number; hop: number; silent: number } | null, still: boolean) {
    const d = this.data, n = d.yaws.length, y = m.head[0], out: Cut[] = []
    if (this.yaw < 0 || Math.abs(y - d.yaws[this.yaw]) > STEP * .65) this.yaw = clamp(Math.round((y - d.yaws[0]) / STEP), 0, n - 1)
    const blow = job && d.blow && this.full ? this.strike(job, still) : -1; this.struck = blow >= 0
    if (blow >= 0) out.push(d.blow![blow])
    else {
      out.push(d.head[this.yaw]); const open = (m.lids[0] + m.lids[1]) / 2, g = m.gaze[0], e = open < .3 ? 3 : open < .85 ? 2 : g < -.35 ? 0 : g > .35 ? 1 : -1
      if (e >= 0 && d.eye) out.push(d.eye[this.yaw * 4 + e])
    }
    this.sway += ((blow >= 0 || still ? 0 : m.tail) - this.sway) * .3; out.push(d.tail[clamp(Math.round(this.sway / .0525) + 4, 0, d.tail.length - 1)])
    if (bird && d.bird) { const s = Math.round(bird.sing * 3); out.push(d.bird[bird.silent > .75 ? 11 : bird.silent > .25 ? 10 : s ? 1 + (s - 1) * 3 + clamp(Math.round(bird.hop / Math.max(.01, bird.sing) * 4), 0, 2) : 0]) }
    const key = out.map(c => c.join()).join(' '); if (key === this.was) return
    const gl = this.gl, { prog, fb } = tools.get(gl)!; if (!prog.ready()) return; this.was = key
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); this.tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
    gl.disable(gl.SCISSOR_TEST); gl.viewport(0, 0, W, H); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT); gl.useProgram(prog.p)
    for (const [x, y, w, h, sx, sy, page] of out) { [0, 1].forEach(i => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, this.pages[page * 2 + i]) }); set(gl, prog, { tA: 0, tB: 1, uOff: [sx - x, sy - y] }); gl.viewport(x, y, w, h); gl.drawArrays(gl.TRIANGLES, 0, 3) }
  }
  /** Drawing number for the hammer, or -1 while it rests. */
  private strike(s: Smith, still: boolean) {
    if (still) return 57; if (!s.busy) return s.heat && s.since < .3 ? 30 + Math.floor(s.since * 30) : -1
    const i = Math.floor(s.phase * 30); return i < 15 ? (s.heat > 1 ? 30 : s.heat ? 15 : 0) + i : Math.min(62, 30 + i)
  }
  /** How the two sheets have to be lit now. The hammer drawings already hold the glow of the iron. */
  shine(now: { key: number[]; rest: number[] }, plain: number[]) {
    if (this.struck) return [plain, plain]; const was = this.data.light
    return [now.key.map((v, i) => Math.min(3, v / was[i])), now.rest.map((v, i) => Math.min(6, v / was[i + 3]))]
  }
}
