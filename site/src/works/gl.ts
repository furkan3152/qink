import { expand, paletteTextures, setUniforms } from '../../../art/lib/engine.js'
import { buildLut } from '../../../art/lib/palette.js'
export { setUniforms } from '../../../art/lib/engine.js'

let table: Promise<Uint8Array> | undefined
/** The table of inks is worked out beforehand, see scripts/table.mjs: a phone would need seconds for it. */
const inks = () => (table ??= fetch(dated('/rooms/inks.txt')).then(async r => { const s = await r.text(), b = new Uint8Array(131072).fill(255); if (!r.ok || s.length !== 131072) throw new Error('no table'); for (let i = 0; i < 131072; i += 4) { b[i] = s.charCodeAt(i) - 35; b[i + 1] = s.charCodeAt(i + 1) - 35; b[i + 2] = (s.charCodeAt(i + 2) - 35) * 16 + s.charCodeAt(i + 3) - 35 } return b }).catch(() => buildLut(32) as Uint8Array))
/** Palette textures that are empty at first. `ready()` says when they can be used. */
export function palette(gl: WebGL2RenderingContext) {
  const { lut, pal } = paletteTextures(gl, new Uint8Array(131072)); let full = false
  inks().then(t => { if (gl.isContextLost()) return; gl.bindTexture(gl.TEXTURE_2D, lut); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, 1024, 32, gl.RGBA_INTEGER, gl.UNSIGNED_BYTE, t); full = true })
  return { lut, pal, ready: () => full }
}

import common from '../../../art/glsl/common.glsl?raw'
import floor from '../../../art/glsl/floor.glsl?raw'
import room from '../../../art/glsl/room.glsl?raw'
declare const __ROOMS__: string
/** Address of a file in public/rooms, marked with its version. */
export const dated = (url: string) => (url.startsWith('/rooms/') ? `${url}?v=${__ROOMS__}` : url)
declare const __SMALL__: Record<string, unknown>
const known = __SMALL__
/** The little files about the rooms travel with the site, so that the pictures can be asked for at once. */
export const small = async (url: string): Promise<unknown> => { const k = known[url]; return k ? structuredClone(k) : (await fetch(url)).json() }
/** Shader sources. The rooms need only these; `shaders.ts` adds the cat and everything she wears. */
export const parts: Record<string, string> = { common, floor, room }

const HEAD = '#version 300 es\nprecision highp float;precision highp int;\n'
const VS = '#version 300 es\nin vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'
export type GL = WebGL2RenderingContext
export type Program = { p: WebGLProgram; u: Record<string, [WebGLUniformLocation, number, number]>; ready: () => boolean }

/** Turns integer uniforms into constants, so the compiler can drop every accessory this cat does not wear. */
export function settle(src: string, fixed: Record<string, number>) {
  return src.replace(/uniform int ([^;]+);/g, (_, list: string) => list.split(',').map(n => n.trim()).map(n => (n in fixed ? `const int ${n}=${fixed[n]};` : `uniform int ${n};`)).join(''))
}
export const source = (name: string, over: Record<string, string> = {}) => HEAD + parts.common + expand((name === 'actor' || name === 'portrait' ? parts.cat : '') + parts[name], { ...parts, ...over })
export const BARE = {
  props: 'void props(vec3 p,vec3 h,inout float d){}\nvoid propMat(float m,vec3 p,vec3 h,inout vec3 n,inout vec3 al,inout vec3 em,inout float sp,inout float sh,inout float fz){}\n',
}

/** Starts compiling and returns at once. `ready()` is true when the program can be used without stalling the page. */
export function program(gl: GL, fs: string): Program {
  const ext = gl.getExtension('KHR_parallel_shader_compile'), p = gl.createProgram()!, sh = [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]].map(([t, s]) => {
    const o = gl.createShader(t as number)!; gl.shaderSource(o, s as string); gl.compileShader(o); gl.attachShader(p, o); return o
  })
  gl.bindAttribLocation(p, 0, 'a'); gl.linkProgram(p)
  let done = false
  const out: Program = {
    p, u: {}, ready() {
      if (done) return true
      if (ext && !gl.getProgramParameter(p, ext.COMPLETION_STATUS_KHR)) return false
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.isContextLost() ? 'context lost' : gl.getShaderInfoLog(sh[1]) || gl.getProgramInfoLog(p) || 'link')
      const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS)
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i)!; out.u[a.name.replace('[0]', '')] = [gl.getUniformLocation(p, a.name)!, a.type, a.size] }
      return (done = true)
    },
  }
  return out
}
export function sampler(gl: GL, filter: number = gl.NEAREST, target: number = gl.TEXTURE_2D) {
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, filter], [gl.TEXTURE_MAG_FILTER, filter], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(target, k, v)
}
export async function picture(url: string): Promise<ImageBitmap> {
  for (let n = 0; ; n++) try {
    const r = await fetch(dated(url)); if (!r.ok) throw new Error(`${url} ${r.status}`)
    return await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })
  } catch (e) { if (n === 2) throw e; await new Promise(f => setTimeout(f, 400 * (n + 1))) } // a phone short of memory sometimes gives up on the first try
}
export function texture(gl: GL, src: ImageBitmap) {
  const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, src); sampler(gl); return t
}
export function set(gl: GL, prog: Program, v: Record<string, unknown>) { setUniforms(gl, prog as never, v as never) }
