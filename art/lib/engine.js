import { PALETTE, buildLut, rgb } from './palette.js'

const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n'
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
export const expand = (src, parts) => src.replace(/#include <(\w+)>/g, (_, k) => expand(parts[k], parts))

/** Turns integer uniforms into constants, so the compiler drops every accessory and place a cat does not use. Forty times faster. */
export const settle = (src, fixed) => src.replace(/uniform int ([^;]+);/g, (_, l) => l.split(',').map(n => n.trim()).map(n => (n in fixed ? `const int ${n}=${fixed[n]};` : `uniform int ${n};`)).join(''))
export const settleAll = (parts, fixed) => Object.fromEntries(Object.entries(parts).map(([k, v]) => [k, settle(v, fixed)]))
export const fixedOf = v => Object.fromEntries(['uHat', 'uNeck', 'uFace', 'uMouth', 'uPlace', 'uPose'].map(k => [k, v[k]]))

function program(gl, fs) {
  const p = gl.createProgram()
  for (const [t, s] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
    const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); gl.attachShader(p, o)
    if (!gl.getShaderParameter(o, gl.COMPILE_STATUS) && !gl.isContextLost()) throw new Error(gl.getShaderInfoLog(o) + '\n' + s.split('\n').map((l, i) => i + 1 + ' ' + l).filter((_, i) => (gl.getShaderInfoLog(o) || '').includes(`:${i + 1}:`)).join('\n'))
  }
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p)
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || 'link')
  const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
  for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name), a.type, a.size] }
  return { p, u }
}
export function setUniforms(gl, { u }, v) {
  for (const k in v) {
    const e = u[k]; if (!e) continue
    const [l, t] = e, x = v[k]
    if (t === gl.FLOAT) gl.uniform1f(l, x)
    else if (t === gl.INT || t === gl.SAMPLER_2D || t === gl.UNSIGNED_INT_SAMPLER_2D || t === gl.SAMPLER_2D_ARRAY) gl.uniform1i(l, x)
    else if (t === gl.FLOAT_VEC2) gl.uniform2fv(l, x)
    else if (t === gl.FLOAT_VEC3) gl.uniform3fv(l, x)
    else if (t === gl.FLOAT_VEC4) gl.uniform4fv(l, x)
  }
}
export function paletteTextures(gl, table = buildLut(32)) {
  const lut = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, lut)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8UI, 1024, 32, 0, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, table); nearest(gl)
  const pal = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, pal)
  const b = new Uint8Array(PALETTE.length * 4); PALETTE.forEach((h, i) => b.set([...rgb(h).map(v => Math.round(v * 255)), 255], i * 4))
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, PALETTE.length, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, b); nearest(gl)
  return { lut, pal }
}
const nearest = gl => { for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v) }

/** Portrait renderer. `parts` holds the shader sources: common, cat, props, place, portrait, post. */
export function createPortrait(canvas, parts, size) {
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, alpha: false })
  if (!gl || !gl.getExtension('EXT_color_buffer_float')) throw new Error('WebGL2 with float targets is not available')
  canvas.width = canvas.height = size
  const main = program(gl, HEAD + parts.common + expand(parts.cat + parts.portrait, parts))
  const post = program(gl, HEAD + parts.common + parts.post)
  const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
  const tex = [0, 1].map(() => { const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, size, size, 0, gl.RGBA, gl.FLOAT, null); nearest(gl); return t })
  const fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
  tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0))
  gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
  const { lut, pal } = paletteTextures(gl)
  return {
    gl, bindMain: () => gl.bindFramebuffer(gl.FRAMEBUFFER, fb),
    draw(v) {
      const all = { ...v, uRes: [size, size] }
      gl.viewport(0, 0, size, size)
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.useProgram(main.p); setUniforms(gl, main, all); gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.useProgram(post.p)
      ;[tex[0], tex[1], lut, pal].forEach((t, i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, t) })
      setUniforms(gl, post, { ...all, tC: 0, tN: 1, tL: 2, tP: 3 })
      if (post.u.uWh) gl.uniform4fv(post.u.uWh[0], v.uWh)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

/** Projects the whiskers from head space to pixels, following the same transform as toHead(). */
export function whiskers(v, size) {
  const [yaw, pitch, roll] = v.uHead, [cx, cy, cz, f] = v.uCam, HC = [0, 0.18, 0]
  const rot = (a, b, t) => { const c = Math.cos(t), s = Math.sin(t); return [c * a + s * b, c * b - s * a] } // inverse of p*=rt(t)
  const out = new Float32Array(48), browless = [1, 2, 3, 4, 5, 7, 8, 11, 12, 13, 17].includes(v.uHat) || [4, 5, 6, 7].includes(v.uFace)
  const proj = (x, y, z) => {
    y += 0.55; let r = rot(x, z, yaw); x = r[0]; z = r[1]
    r = rot(y, z, pitch); y = r[0]; z = r[1]; r = rot(x, y, roll); x = r[0]; y = r[1]
    x += HC[0]; y += HC[1] - 0.55; z += HC[2]
    const k = (f * size) / (cz - z)
    return [(x - cx) * k + size / 2, (y - cy) * k + size / 2]
  }
  let n = 0
  for (const s of [-1, 1]) for (let i = 0; i < 4; i++) {
    const a = proj(s * 0.27, -0.29 - i * 0.045 + 0, 0.90), b = proj(s * (1.22 - 0.05 * i), -0.10 - i * 0.17, 0.52)
    out.set([...a, ...b], n * 4); n++
  }
  if (!browless) for (const s of [-1, 1]) for (let i = 0; i < 2; i++) { const a = proj(s * (0.36 + 0.07 * i), 0.36, 0.72), b = proj(s * (0.44 + 0.22 * i), 0.86 - 0.05 * i, 0.86); out.set([...a, ...b], n * 4); n++ }
  return out
}
