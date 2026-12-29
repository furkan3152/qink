import '../works/shaders'
import { fixedOf, settle, whiskers } from '../../../art/lib/engine.js'
import { edition } from '../../../art/lib/editions.js'
import { toUniforms } from '../../../art/lib/spec.js'
import { Mind } from '../works/mind'
import { type GL, palette, type Program, program, sampler, set, source } from '../works/gl'
import type { Cat } from './book'
import type { Edition } from './Portrait'

type Look = Record<string, number | number[]> & { uHead: number[]; uLid: number[]; uGaze: number[]; uWh?: Float32Array }
const SIZE = 160, clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v))

/** One portrait, drawn again thirty times a second. Same shader and same numbers as the print. */
export class LiveCat {
  private gl: GL; private main: Program | null = null; private post: Program; private worn = ''; private tex: WebGLTexture[]; private fb: WebGLFramebuffer; private lut: WebGLTexture; private pal: WebGLTexture
  private base!: Look; private raf = 0; private last = 0; private began = performance.now(); private slow = 0; private mind = new Mind(); private quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
  edition: Edition = 'awake'; mirrored = false
  /** Pointer in picture widths from the middle, or nothing. */
  pointer: [number, number] | null = null
  onReady?: () => void
  constructor(canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true }); if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('No live picture in this browser'); this.gl = gl; canvas.width = canvas.height = SIZE
    const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    this.tex = [0, 1].map(() => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, SIZE, SIZE, 0, gl.RGBA, gl.FLOAT, null); sampler(gl); return t })
    this.fb = gl.createFramebuffer()!; gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); this.tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
    const p = palette(gl); this.lut = p.lut; this.pal = p.pal; this.inked = p.ready; this.post = program(gl, source('post'))
  }
  /** Twins wear the same things, so going from one to the other needs no new program. */
  show(cat: Cat) {
    this.base = toUniforms(cat) as Look; this.mirrored = cat.side === 'Plate'; const f = fixedOf(this.base) as Record<string, number>, k = JSON.stringify(f)
    if (k !== this.worn) { if (this.main) this.gl.deleteProgram(this.main.p); this.main = program(this.gl, settle(source('portrait'), f)); this.worn = k; this.told = false }
    if (!this.raf) { const step = (t: number) => { this.raf = requestAnimationFrame(step); if (!document.hidden) try { this.frame(t) } catch (e) { this.stop(); console.warn(e) } }; this.raf = requestAnimationFrame(step) }
  }
  private told = false; private inked = () => false
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.gl.getExtension('WEBGL_lose_context')?.loseContext() }
  private frame(t: number) {
    if (t - this.last < (this.slow > 1.5 ? 90 : 31) || !this.inked() || !this.main!.ready() || !this.post.ready()) return
    const gl = this.gl, dt = Math.min(.1, (t - this.last) / 1000), s = (t - this.began) / 1000; this.last = t; if (this.quiet && this.told && !this.dirty) return; this.dirty = false
    const v = { ...edition(this.base, this.edition) } as Look, m = this.mind, home = v.uHead
    if (!this.quiet) {
      v.uTime = s; const p = this.pointer && ([this.mirrored ? -this.pointer[0] : this.pointer[0], this.pointer[1]] as [number, number])
      if (this.edition === 'asleep') { const b = Math.sin(s * 1.15); v.uHead = [home[0], home[1] + .022 * b, home[2]] }
      else {
        m.alert = this.edition === 'alarm'; m.look(p); m.tick(dt, s, false); const far = p ? 1 : .35, lids = v.uLid, blink = clamp(m.lids[0] / 1.05, 0, 1)
        v.uHead = p ? [m.head[0], m.head[1], home[2] * .5 + m.head[2]] : [home[0] + m.head[0] * far, home[1] + m.head[1] * far, home[2] + m.head[2] * far]
        v.uLid = [lids[0] * blink, lids[1] * blink, lids[2], lids[3]]; v.uGaze = p ? m.gaze : [v.uGaze[0] * .6 + m.gaze[0] * .5, v.uGaze[1] * .6 + m.gaze[1] * .5]
      }
    }
    if (this.slow > 1) v.uSS = 2; const began = performance.now(), all = { ...v, uRes: [SIZE, SIZE] }; gl.viewport(0, 0, SIZE, SIZE)
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.useProgram(this.main!.p); set(gl, this.main!, all); gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(this.post.p); [this.tex[0], this.tex[1], this.lut, this.pal].forEach((x, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, x) }); set(gl, this.post, { ...all, tC: 0, tN: 1, tL: 2, tP: 3 }); if (this.post.u.uWh) gl.uniform4fv(this.post.u.uWh[0], whiskers(v, SIZE) as Float32Array); gl.drawArrays(gl.TRIANGLES, 0, 3)
    if (!this.told) { this.told = true; this.onReady?.() } else this.slow = this.slow * .9 + (performance.now() - began > 26 ? .25 : 0)
  }
  private dirty = false
  set(e: Edition) { this.edition = e; this.dirty = true }
}
