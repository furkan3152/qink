import { whiskersIn } from './whiskers'
import { BARE, small, parts, type GL, type Program, palette, picture, program, sampler, set, settle, source, texture } from './gl'
import { COATS, L, PUPILS } from '../../../art/lib/look.js'
import { FLOOR_H, ROOM_H, ROOM_W, ROOMS, type Room, type Vec3 } from './rooms'
import { Mind } from './mind'
import { Cast, forget } from './cast'
import { Smith } from './smith'

type Meta = { lights: Record<string, number>; cam: number[]; lens: number; slots: number; cat?: number[]; bird?: number[]; cushion?: number[]; anvil?: number[] }
type View = { tex: Record<string, WebGLTexture>; lights: WebGLTexture[] }
type Loaded = View & { room: Room; meta: Meta; doors: (View | undefined)[]; slots?: WebGLTexture; slotsOn: number; /** Fetches the room with one more plate on the ring. */ next?: (n: number) => Promise<View>; hung?: number; drawn?: Drawn; cast?: Cast }
/** The cat and the bird as they were drawn last. They cost ten times as much as the room, so they are kept and used again. */
type Drawn = { tex: WebGLTexture[]; at: number; acts: number[]; wh: Float32Array }
type Pose = { cam: Float32Array; at: Vec3; ball: number[]; scale: number; box: [number, number, number, number] }

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v)), mix = (a: number, b: number, t: number) => a + (b - a) * t
const smooth = (a: number, b: number, x: number) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t) }

/** The whole building on one small canvas. The page scales it up with hard pixels. */
export class Building {
  gl: GL; w = 0; h = 0; scale = 3; lift = 0; mind = new Mind(); dead = false
  /** Light levels that the page can change, by name: `lamp`, `alarm`, `door`... Multiplies what the room asks for. */
  dim: Record<string, number> = {}
  /** Where `dim` is heading. The page sets this one and the lights follow. */
  mood: Record<string, number> = {}
  /** Something in the room that the cat looks at instead of the pointer, in head widths from its face. */
  interest: [number, number] | null = null
  /** How far the camera should stand to the side of the room's subject, in pixels of the room. */
  aside = 0; private side = 0
  pointer = { x: -1, y: -1, on: 0 }
  coat = 'Ink'
  onReady?: () => void
  onFail: (e: Error) => void = e => console.error(e.message.slice(0, 1200))
  private rooms: (Loaded | undefined)[] = []; private asked = new Set<number>(); private progs!: { cat?: Program; bird?: Program; room: Program; floor: Program; smith?: Program }
  private fb!: WebGLFramebuffer; private lut!: WebGLTexture; private pal!: WebGLTexture; private blank!: WebGLTexture; private blankSlots!: WebGLTexture
  private born = 0; private raf = 0; private last = 0; private started = false; private slow = 0; private gap = 24; private seen = 0; private calm = 0; private red = 0; private song = 0; private rest = 1.5; private dawn = 0
  /** True when the visitor asked for less motion. */
  quiet: boolean
  /** How far the vault door is open, 0 to 1, and where it is going. */
  door = 0; doorTo = 0
  /** Set when the canary has stopped, or when somebody wants to see what that looks like. */
  alarm = false
  /** Builds the vault in the room called `works`. */
  smith = new Smith(ROOMS.find(r => r.id === 'works')?.door?.length ?? 0)
  /** Called when the bird starts a phrase. */
  onSong?: () => void

  /** `easy` puts the cat in from drawings made beforehand. Nothing heavy is asked of the machine, not even a compiler. */
  constructor(private canvas: HTMLCanvasElement, private easy = false, private base = '/rooms/') {
    const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'high-performance' })
    if (!gl || (!easy && !gl.getExtension('EXT_color_buffer_float'))) throw new Error('This browser cannot draw the building')
    this.gl = gl; this.quiet = matchMedia('(prefers-reduced-motion: reduce)').matches
    canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); this.life++; cancelAnimationFrame(this.raf) })
    canvas.addEventListener('webglcontextrestored', () => { this.rooms = []; this.asked.clear(); this.tape = null; forget(this.gl); this.setup(); if (!this.dead) this.start(); for (const [i, urls] of this.hung) void this.hang(i, urls) })
    this.setup()
  }
  private inked = () => false
  /** Goes up when the machine takes the canvas away, so that work begun before that is dropped. */
  private life = 0; private hung = new Map<number, string[]>(); private taken = 0
  /** Everything for the graphics card goes one piece a frame, and rooms out of sight wait until the finger rests. */
  private async turn(i: number, life: number) {
    for (;;) {
      const t = await new Promise<number>(requestAnimationFrame); if (life !== this.life) throw new Error('The canvas was taken away')
      if (t === this.taken || (this.born && i !== Math.round(this.lift) && performance.now() - this.hurry < 180)) continue; this.taken = t; return
    }
  }
  private actors() {
    const gl = this.gl; return {
      cat: program(gl, settle(source('actor', BARE), { uHat: 0, uNeck: 0, uFace: 0, uMouth: 0, uPose: 1, uJob: 0, uCoat: COATS[this.coat as 'Ink'].uCoat })),
      bird: program(gl, source('bird')),
      ...(ROOMS.some(r => r.id === 'works') ? { smith: program(gl, settle(source('actor', { props: parts.works }), { uHat: 8, uNeck: 0, uFace: 0, uMouth: 0, uPose: 1, uJob: 1, uCoat: COATS[this.coat as 'Ink'].uCoat })) } : {}),
    }
  }
  private setup() {
    const gl = this.gl, vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0)
    const p = palette(gl); this.lut = p.lut; this.pal = p.pal; this.inked = p.ready
    this.progs = {
      room: program(gl, source('room').replace('ivec2(640,300)', `ivec2(${ROOM_W},${ROOM_H})`).replace('DRAWN=false', `DRAWN=${this.easy}`)), floor: program(gl, source('floor')),
    }
    if (!this.easy) void import('./shaders').then(() => Object.assign(this.progs, this.actors()))
    this.fb = gl.createFramebuffer()!
    this.blank = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, this.blank); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); sampler(gl)
    this.blankSlots = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.blankSlots); gl.texImage3D(gl.TEXTURE_2D_ARRAY, 0, gl.SRGB8_ALPHA8, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4)); sampler(gl, gl.NEAREST, gl.TEXTURE_2D_ARRAY)
  }

  /** Fits the drawing to a box in CSS pixels. `aim` is where the subject should sit, 0 left to 1 right. */
  resize(cssW: number, cssH: number, aim: number) {
    const dpr = Math.min(window.devicePixelRatio || 1, 4), n = Math.max(1, Math.ceil(Math.max(cssH * dpr / ROOM_H, cssW * dpr / ROOM_W) - .02))
    this.scale = n / dpr; this.w = Math.min(ROOM_W, Math.ceil(cssW * dpr / n)); this.h = Math.min(ROOM_H, Math.ceil(cssH * dpr / n)); this.aim = aim
    this.canvas.width = this.w; this.canvas.height = this.h; this.canvas.style.width = this.w * this.scale + 'px'; this.canvas.style.height = this.h * this.scale + 'px'; if (this.started) this.frame(performance.now(), true)
  }
  private aim = .5; private was = -1

  private async load(i: number) {
    if (this.asked.has(i) || !ROOMS[i]) return; this.asked.add(i)
    const room = ROOMS[i], at = this.base + room.id, gl = this.gl, life = this.life
    try {
      const meta: Meta = await small(at + '.json') as Meta; if (meta.bird && room.bird) meta.bird[3] = room.bird
      const names = [...room.lights.map(l => '-' + l), '-data', '-normal', '-albedo', ...(meta.slots ? ['-uv'] : [])], k = room.lights.length
      const view = async (at: string): Promise<View> => { const got = await Promise.all(names.map(n => picture(`${at}${n}.webp`))), t: WebGLTexture[] = []; for (const p of got) { await this.turn(i, life); t.push(texture(gl, p)); p.close() } return { lights: t.slice(0, k), tex: { data: t[k], normal: t[k + 1], albedo: t[k + 2], uv: t[k + 3] } } }
      const [seen, cast] = await Promise.all([view(at), this.easy && room.id !== 'cellar' ? this.unpack(at, i) : undefined]), r: Loaded = { room, meta, ...seen, cast, doors: [], slotsOn: 0 }; this.rooms[i] = r; if (this.easy && room.id === 'works') { r.next = n => view(this.base + room.door![n]); return }
      // the widest first, so that there is something to show if the door has to open early. The ring goes up in order
      for (const n of room.door?.map((_, n) => n).sort((a, b) => (room.id === 'works' ? 0 : (b === room.door!.length - 1 ? 1 : 0) - (a === room.door!.length - 1 ? 1 : 0))) ?? []) if (!this.tier || n % 3 === 1) r.doors[n] = await view(this.base + room.door![n])
    } catch (e) { if (life === this.life) { this.asked.delete(i); console.warn(e) } }
  }
  /** The drawings of the cat for one room, a sheet at a time so that the page never waits for them. */
  private async unpack(at: string, i: number) {
    const life = this.life, data = await small(at + '-cast.json') as ConstructorParameters<typeof Cast>[1], gl = this.gl, page = async (n: number) => { const t: WebGLTexture[] = []; for (const p of await Promise.all(['a', 'b'].map(k => picture(`${at}-cast-${n}${k}.webp`)))) { await this.turn(i, life); t.push(texture(gl, p)); p.close() } return t }
    const cast = new Cast(gl, data, await page(0)) // she sits on the first sheet, the hammer comes after her
    void (async () => { for (let n = 1; n < data.pages; n++) cast.pages.push(...await page(n)); cast.full = true })().catch(e => console.warn(e)); return cast
  }
  /** Hangs pictures on the lines of a room. */
  async hang(i: number, urls: string[]) {
    this.hung.set(i, urls); const life = this.life, old = () => life !== this.life || this.hung.get(i) !== urls
    while (!this.rooms[i]) { if (old()) return; await new Promise(r => setTimeout(r, 120)) }
    const got = (await Promise.allSettled(urls.map(picture))).flatMap(r => (r.status === 'fulfilled' ? [r.value] : [])); if (!got.length) return; const pics = urls.map((_, n) => got[n % got.length]);
    const gl = this.gl; let t: WebGLTexture | undefined
    try { for (const [n, p] of pics.entries()) { await this.turn(i, life); t ??= this.sheets(p.width, pics.length); this.print(t, n, p) } await this.turn(i, life) } catch { return } finally { got.forEach(p => p.close()) }
    if (old()) { gl.deleteTexture(t!); return } gl.bindTexture(gl.TEXTURE_2D_ARRAY, t!); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); const r = this.rooms[i]!; if (r.slots) gl.deleteTexture(r.slots); r.slots = t
  }

  private sheets(s: number, n: number) {
    const gl = this.gl, t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1 + Math.floor(Math.log2(s)), gl.SRGB8_ALPHA8, s, s, n)
    sampler(gl, gl.LINEAR, gl.TEXTURE_2D_ARRAY); gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); return t
  }
  private print(t: WebGLTexture, n: number, p: ImageBitmap | HTMLCanvasElement) {
    const gl = this.gl; gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, n, p.width, p.height, 1, gl.RGBA, gl.UNSIGNED_BYTE, p)
  }
  private tape: { c: HTMLCanvasElement; g: CanvasRenderingContext2D; x: number; y: number; at: number; t?: WebGLTexture } | null = null
  /** The strip on the desk records the bird. When it stops, the pen draws a straight line. */
  private record(r: Loaded, t: number) {
    const W = 256; if (!this.tape) { const c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true })!; g.fillStyle = '#efe3c4'; g.fillRect(0, 0, W, W); this.tape = { c, g, x: 0, y: W / 2, at: 0 }; for (let i = 0; i < 128; i++) this.pen(i * .11, i % 41 < 22 ? 1 : 0) }
    const p = this.tape; if (!r.slots || !p.t) { p.t = this.sheets(W, 1); r.slots = p.t; p.at = 0 }
    if (t - p.at < 90 || (p.at && t - this.hurry < 180)) return; p.at = t; if (!this.quiet) this.pen(t / 1000, this.bird.sing * (1 - this.bird.silent)); this.print(p.t, 0, p.c); this.gl.generateMipmap(this.gl.TEXTURE_2D_ARRAY)
  }
  private pen(s: number, loud: number) { // two columns of paper per call; the paper is stretched four times on the desk
    const { c, g } = this.tape!, W = c.width, to = W / 2 + loud * W * .36 * Math.sin(s * 23) * (.45 + .55 * Math.sin(s * 5.1) ** 2); g.globalCompositeOperation = 'copy'; g.drawImage(c, -3, 0); g.globalCompositeOperation = 'source-over'; g.fillStyle = '#efe3c4'; g.fillRect(W - 3, 0, 3, W)
    if (++this.tape!.x % 9 === 0) { g.fillStyle = '#c9b48a'; g.fillRect(W - 2, 0, 1, W) } g.fillStyle = this.alarm ? '#a3101c' : '#1a1230'; g.fillRect(W - 3, Math.min(this.tape!.y, to) - 7, 3, Math.abs(to - this.tape!.y) + 14); this.tape!.y = to
  }

  /** 0 draws everything. Higher numbers are for machines that cannot keep up: fewer pictures a second, then only when something moves. */
  tier = 0
  /** Measures how fast this machine really is, and asks for less when it struggles. */
  private pace(t: number) {
    const d = t - this.seen; this.seen = t
    if (this.easy) { if (this.drew && this.rode && d < 300) this.gap = mix(this.gap, d, .12); this.drew = false; if (this.gap > 27) { this.half = t + 3000; this.gap = 17 } return }
    if (!this.born || d > 900 || t - this.born < 1500) return; if (this.drew) this.gap = mix(this.gap, d, .12); this.drew = false; this.calm = this.gap > 42 ? this.calm + d : 0
    if (this.calm > 1400 && this.tier < 3) { this.tier++; this.calm = 0; this.gap = 24 }
  }
  private drew = false; private rode = false; /** Until then every second picture is left out while the lift moves. */ private half = 0
  /** Which room the lift is on its way to, and whether it may stop at the ones around it. */
  bound: number | null = null; roams = false
  get ready() { return this.born > 0 }
  start() { this.dead = false; this.started = true; this.load(clamp(Math.round(this.lift), 0, ROOMS.length - 1)); cancelAnimationFrame(this.raf); const step = (t: number) => { this.raf = requestAnimationFrame(step); if (!document.hidden) try { this.pace(t); this.frame(t) } catch (e) { this.stop(); this.onFail(e as Error) } }; this.raf = requestAnimationFrame(step) }
  stop() { this.dead = true; cancelAnimationFrame(this.raf) }

  /** Left edge and top edge of room `i` on the canvas, top counted downwards. */
  private place(i: number) {
    const fx = ROOMS[i].focus[0], crop = (j: number) => clamp(Math.round(ROOMS[j].focus[1] - this.h * .5), 0, ROOM_H - this.h)
    const a = clamp(Math.floor(this.lift), 0, ROOMS.length - 1), b = Math.min(a + 1, ROOMS.length - 1), camY = mix(a * (ROOM_H + FLOOR_H) + crop(a), b * (ROOM_H + FLOOR_H) + crop(b), this.lift - a)
    return [clamp(Math.round(this.w * this.aim - fx - this.side), this.w - ROOM_W, 0), Math.round(i * (ROOM_H + FLOOR_H) - camY)]
  }
  /** Room and pixel under a point given in CSS pixels of the canvas. */
  under(x: number, y: number) { const px = Math.floor(x / this.scale), py = Math.floor(y / this.scale); for (let i = 0; i < ROOMS.length; i++) { const [ox, oy] = this.place(i); if (py >= oy && py < oy + ROOM_H) return { room: i, x: px - ox, y: py - oy } } return null }

  private pose(m: Meta, at: number[], center: Vec3, r: number, foot: number): Pose {
    const c = m.cam, s = at[3], cy = Math.cos(at[4]), sy = Math.sin(at[4])
    const toA = (v: Vec3): Vec3 => { const x = cy * v[0] + sy * v[1], y = -sy * v[0] + cy * v[1]; return [x, v[2], -y] } // room to actor: y up, z towards the viewer
    const cols = [0, 1, 2].map(k => toA([c[k], c[4 + k], c[8 + k]])), o = toA([c[3] - at[0], c[7] - at[1], c[11] - at[2]]).map(v => v / s) as Vec3; o[1] += foot
    const cam = new Float32Array(9); cols.forEach((v, k) => cam.set(v, k * 3))
    const pr = this.project(m, at, center, foot), rr = r * s / pr[2] * m.lens * ROOM_W * 1.08
    return { cam, at: o, scale: s, ball: [...center, r], box: [Math.floor(pr[0] - rr), Math.floor(pr[1] - rr), Math.ceil(rr * 2), Math.ceil(rr * 2)] }
  }
  /** Actor space to room pixels (y up) and distance in front of the camera. */
  private project(m: Meta, at: number[], p: Vec3, foot: number): Vec3 {
    const s = at[3], x = p[0] * s, y = -p[2] * s, z = (p[1] - foot) * s, cy = Math.cos(at[4]), sy = Math.sin(at[4]), w = [cy * x - sy * y + at[0], sy * x + cy * y + at[1], z + at[2]], c = m.cam
    const d = [w[0] - c[3], w[1] - c[7], w[2] - c[11]], e = [0, 1, 2].map(k => d[0] * c[k] + d[1] * c[4 + k] + d[2] * c[8 + k]); return [e[0] / -e[2] * m.lens * ROOM_W + ROOM_W / 2, e[1] / -e[2] * m.lens * ROOM_W + ROOM_H / 2, -e[2]]
  }

  private level(r: Loaded, name: string, t: number) {
    const now = (t - this.born) / 1000, base = (r.room.mix[name] ?? 1) * (this.dim[name] ?? 1); let k = 1
    if (r.room.id === 'attic' && !this.quiet) { // the evening starts here: eyes first, then the sign, then somebody pulls the cord
      if (name === 'lamp') k = now < 1.5 ? 0 : now < 1.58 ? .7 : now < 1.72 ? .05 : now < 1.80 ? .9 : now < 1.92 ? .25 : 1
      if (name === 'neon') k = now < .7 ? 0 : now < .75 ? 1 : now < .95 ? .1 : 1
      if (name === 'moon') k = .25 + .75 * smooth(.2, 2.2, now)
      if (name === 'box') k = smooth(1.9, 3.4, now)
      if (name === 'amb') k = .15 + .85 * smooth(1.5, 2, now)
    }
    if (!this.quiet) { const s = t / 1000; if (name === 'lamp') k *= .97 + .03 * Math.sin(s * 9.1) * Math.sin(s * 3.7); if (name === 'old') k *= Math.sin(s * 1.3) * Math.sin(s * .57 + 2) > .62 ? (Math.sin(s * 31) > -.2 ? .25 : .9) : .94 + .06 * Math.sin(s * 47); if (name === 'neon') k *= (Math.sin(s * 1.7) * Math.sin(s * .43 + 1) > .93 ? .45 : 1) * (.96 + .04 * Math.sin(s * 50)); if (name === 'box' || name === 'glow') k *= .92 + .08 * Math.sin(s * 1.3); }
    if (name === 'hot') k *= (this.quiet ? .8 : .72 + .08 * Math.sin(t / 1000 * 7.3) * Math.sin(t / 1000 * 2.9)) + .9 * this.smith.flash; if (name === 'door' && r.room.id === 'works') k *= .8 + .5 * this.lit
    const red = this.red; if (name === 'alarm') return base * red * this.beat(t); if (name === 'dawn') return base * this.dawn * (1 - red); if (name === 'moon') k *= 1 - .5 * red - .6 * this.dawn; else if (red > 0 && name !== 'door' && name !== 'hot') k *= mix(1, (name === 'lamp' ? .75 : .9) * this.beat(t), red)
    return base * k
  }

  /** The beacon goes round. */
  private beat(t: number) { return this.quiet ? .8 : .35 + .65 * Math.pow(.5 + .5 * Math.sin(t / 1000 * 5.2), 2) }
  private live(dt: number, near: number) {
    const ease = (v: number, to: number, s: number) => (this.quiet ? to : Math.abs(to - v) < .004 ? to : mix(v, to, 1 - Math.exp(-dt * s)))
    this.red = ease(this.red, this.alarm ? 1 : 0, 3); this.door = ease(this.door, this.doorTo, 2.2); this.mind.asleep = this.asleep && ROOMS[near].id === 'cellar'; this.mind.alert = this.alarm; this.side = ease(this.side, this.aside, 1.6); for (const k in { ...this.dim, ...this.mood }) this.dim[k] = ease(this.dim[k] ?? 1, this.mood[k] ?? 1, 2.4)
    if (ROOMS[near].id === 'works' && this.rooms[near] && (this.rooms[near]!.cast?.full ?? this.progs.smith?.ready())) { this.smith.tick(dt, this.quiet); this.ahead(this.rooms[near]!) } this.lit = ease(this.lit, this.smith.all && this.smith.done ? 1 : 0, 1.2)
    const b = this.bird, here = ROOMS[near].id === 'canary'; b.silent = ease(b.silent, this.alarm ? 1 : 0, 2.5)
    if (here && !this.alarm) { this.rest -= dt; if (this.rest < 0) { this.song = this.song > 0 ? 0 : 1; this.rest = this.song ? 2.6 + Math.random() * 1.6 : 2.5 + Math.random() * 3; if (this.song) this.onSong?.() } } else this.song = 0
    b.sing = ease(b.sing, this.song, 7); this.dawn = ease(this.dawn, here && !this.alarm ? this.song : 0, this.song ? 1.5 : .8); b.hop = b.sing * Math.max(0, Math.sin(this.last / 90)) * .5
  }
  /** Somebody touched the picture. */
  knock() { if (ROOMS[clamp(Math.round(this.lift), 0, ROOMS.length - 1)].id === 'works') this.smith.knock() }
  /** The ring is closed and the light behind it comes up. */
  private lit = 0
  frame(t: number, force = false) {
    const moving = this.lift !== this.was; if (!force && t - this.last < (this.easy ? (moving && t > this.half ? 0 : 31) : this.tier > 2 ? (moving ? 90 : 700) : this.tier > 1 ? (moving ? 62 : 125) : this.tier || this.slow > 1 ? 62 : 31)) return; 
    if (!this.easy && this.tier && !force && !moving && this.born && t - this.hurry < 180) return; this.was = this.lift; this.drew = true; this.rode = moving
    const gl = this.gl, pr = this.progs, dt = Math.min(.1, (t - this.last) / 1000); this.last = t
    const near = Math.round(this.lift); if (this.bound !== null) this.load(this.bound); this.load(clamp(near, 0, ROOMS.length - 1)); if (this.roams && this.born && t - this.born > 2500) { this.load(near + 1); this.load(near - 1) }
    if (!this.inked() || !pr.room.ready() || !pr.floor.ready() || !(this.easy || pr.cat?.ready()) || (!this.born && !this.rooms[clamp(near, 0, ROOMS.length - 1)])) return
    if (!this.born) { this.born = this.quiet ? t - 9999 : t; this.onReady?.() }
    this.pointer.on = mix(this.pointer.on, this.pointer.x >= 0 ? 1 : 0, .15); this.mind.tick(dt, t / 1000, this.quiet); this.live(dt, clamp(near, 0, ROOMS.length - 1))
    const began = performance.now()
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h); gl.clearColor(.03, .025, .055, 1); gl.clear(gl.COLOR_BUFFER_BIT)
    for (let i = 0; i < ROOMS.length; i++) {
      const [ox, top] = this.place(i)
      if (i < ROOMS.length - 1 && top + ROOM_H < this.h && top + ROOM_H + FLOOR_H > 0) this.drawFloor(ox, this.h - top - ROOM_H - FLOOR_H, t)
      if (top >= this.h || top + ROOM_H <= 0) continue
      const r = this.rooms[i]; if (r) this.drawRoom(r, ox, this.h - top - ROOM_H, t, i === near, force)
    }
    this.slow = mix(this.slow, performance.now() - began > 40 ? 3 : 0, .1)
  }
  /** When somebody last scrolled. Until that is over a phone keeps its strength for the page. */
  hurry = -9999
  /** A sheet of its own for the actors of each room. */
  private stage(): Drawn {
    const gl = this.gl, tex = [0, 1].map(() => { const t = gl.createTexture()!; gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, ROOM_W, ROOM_H, 0, gl.RGBA, gl.HALF_FLOAT, null); sampler(gl); return t }); return { tex, at: -9999, acts: [0, 0, 0, 0, 0, 0, 0, 0], wh: new Float32Array(48) }
  }
  private bind(list: [string, WebGLTexture, number?][], prog: Program) { const gl = this.gl, u: Record<string, number> = {}; list.forEach(([n, t, target], i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(target ?? gl.TEXTURE_2D, t); u[n] = i }); set(gl, prog, u) }
  /** Only the pixels of this strip are worked out. */
  private within(x: number, y: number, h: number) { const gl = this.gl; gl.enable(gl.SCISSOR_TEST); gl.scissor(x, y, ROOM_W, h); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.disable(gl.SCISSOR_TEST) }
  private drawFloor(ox: number, oy: number, t: number) {
    const gl = this.gl, p = this.progs.floor; gl.useProgram(p.p); this.bind([['tL', this.lut], ['tP', this.pal]], p); set(gl, p, { uOrg: [ox, oy], uSize: [ROOM_W, FLOOR_H], uTime: t / 1000, uTone: [mix(.62, 1.1, this.red), mix(.5, .22, this.red), mix(.78, .22, this.red)] }); this.within(ox, oy, FLOOR_H)
  }
  private coming = false
  /** One plate ahead of the hammer, and the rooms behind it are given back. A phone cannot hold nine of them. */
  private ahead(r: Loaded) {
    if (!r.next || this.coming) return; const at = this.quiet ? 5 : this.smith.up, n = this.quiet ? 4 : Math.min(at, this.smith.all - 1)
    for (let k = 0; k < at - 1; k++) { const v = r.doors[k]; if (v && r.doors.slice(k + 1, at).some(Boolean)) { [...v.lights, ...Object.values(v.tex)].forEach(t => this.gl.deleteTexture(t ?? null)); r.doors[k] = undefined } }
    if (!r.doors[n]) { this.coming = true; r.next(n).then(v => { r.doors[n] = v }, e => { console.warn(e); return new Promise(f => setTimeout(f, 4000)) }).finally(() => { this.coming = false }) }
  }
  /** The room as it looks with the door where it is now. */
  private view(r: Loaded): View { const n = r.room.id === 'works' ? this.quiet ? 5 : this.smith.up : Math.round(this.door * (r.room.door?.length ?? 0)); for (let k = n; k > 0; k--) if (r.doors[k - 1]) return r.doors[k - 1]!; return r }
  private drawRoom(r: Loaded, ox: number, oy: number, t: number, here: boolean, force: boolean) {
    const gl = this.gl, { room, meta } = r, seen = this.view(r), lv = Object.fromEntries(room.lights.map(l => [l, this.level(r, l, t)])), time = t / 1000, pr = this.progs
    if (room.id === 'canary' && meta.slots) this.record(r, t)
    // the light that falls on the actors: the strongest lamp is the key, the strongest from behind is the rim
    const pick = (list: Room['rig']['key']) => list.map(k => ({ ...k, p: k.power * (lv[k.light] ?? 0) / (room.mix[k.light] || 1) })).sort((a, b) => b.p - a.p)
    const col = (h: string, s: number) => (L(h) as number[]).map(v => v * s), hot = (k: { light: string; color: string; p: number }) => { const t = this.tint(k.light); return col(k.color, k.p).map((v, i) => v * t[i]) }, key = pick(room.rig.key)[0], rims = pick(room.rig.rim), rim = rims[0], back = rims[1] ?? rim, amb = lv.amb ?? 1
    const rig = { uKeyD: key.from, uKeyC: hot(key), uRimD: rim.from, uRimC: hot(rim), uFillC: col(room.rig.fill, .8 * amb), uUpC: col(room.rig.fill, .5 * amb), uBackC: hot({ ...back, p: .4 * back.p }) }
    const lit = this.light = { key: rig.uKeyC, rest: [0, 1, 2].map(i => rig.uRimC[i] + rig.uBackC[i] + rig.uFillC[i] + rig.uUpC[i]) }
    const cast = r.drawn ??= this.easy ? { tex: [this.blank, this.blank], at: 0, acts: [0, 0, 0, 0, 0, 0, 0, 0], wh: new Float32Array(48) } : this.stage(), busy = room.id === 'works' && this.smith.busy, fresh = !this.easy && (force || cast.at < 0 || (!(this.tier && t - this.hurry < 180) && t - cast.at >= [0, busy ? 55 : 115, 180, 0][this.tier])), { acts } = cast
    if (fresh) {
      cast.at = t; acts.fill(0); cast.wh.fill(0); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); cast.tex.forEach((t, i) => gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, t, 0)); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
      gl.viewport(0, 0, ROOM_W, ROOM_H); gl.clearBufferfv(gl.COLOR, 0, [0, 0, 0, 0]); gl.clearBufferfv(gl.COLOR, 1, [0, 0, 1, 900]); gl.enable(gl.SCISSOR_TEST)
    }
    const box = (p: Pose) => { const x = clamp(p.box[0], 0, ROOM_W), y = clamp(p.box[1], 0, ROOM_H); gl.scissor(x, y, clamp(p.box[0] + p.box[2], 0, ROOM_W) - x, clamp(p.box[1] + p.box[3], 0, ROOM_H) - y) }
    const catAt = room.id === 'cellar' && meta.cushion && this.asleep ? this.door > .6 || this.quiet ? meta.cushion : undefined : meta.cat
    const job = room.id === 'works' && meta.anvil && (this.easy || pr.smith?.ready()) ? this.smith : null, who = (job ? pr.smith : pr.cat)!, glare = [0, 0, 0]
    if (catAt) {
      const foot = -2.95, ps = this.pose(meta, catAt, [.25, -.75, -.1], 2.75, foot), m = this.mind, target = here && job?.busy ? [.72, -.75] as [number, number] : here && this.interest ? this.interest : this.pointer.x >= 0 && here ? this.lookAt(meta, catAt, ox, oy) : null; m.look(target)
      const head = m.head.slice() as typeof m.head, arm = job && fresh ? this.reach(meta, catAt, job) : {}, v = { ...COATS[this.coat as 'Ink'], ...rig, uHead: head, uLid: m.lids, uGaze: m.gaze, uPupil: m.asleep ? PUPILS.Slit : m.puzzled ? PUPILS.Question : PUPILS.Bang, uIrisL: col('ffd21f', 1.15), uIrisR: col('ffd21f', 1.15), uTail: m.puzzled ? 2 : 1, uTailX: m.tail, uTime: time, uSS: this.tier || this.slow > 1 ? 1 : 2, uTintA: [0, 0, 0], uTintB: job ? col('ffd21f', .85) : [0, 0, 0], ...arm, ...this.dress }
      if (job) { head[1] += .10 * Math.min(1, job.flash) - .05 * (1 - Math.min(1, job.flash)); if (job.flash > .55) v.uLid = [.62, .62, .04, .4] }
      if (fresh) { box(ps); gl.useProgram(who.p); set(gl, who, { ...v, uCamM: 0, uCamO: ps.at, uLens: meta.lens, uView: [ROOM_W, ROOM_H], uBall: ps.ball }); gl.uniformMatrix3fv(who.u.uCamM[0], false, ps.cam); gl.drawArrays(gl.TRIANGLES, 0, 3); acts[0] = ps.scale; cast.wh = whiskersIn(head, p => this.project(meta, catAt, p, foot)) }
      if (job) { const at = this.project(meta, catAt, this.iron(meta, catAt), foot); job.spray(at[0], at[1]); glare.splice(0, 3, at[0], at[1], .16 * (lv.hot ?? 0) + (this.quiet ? 0 : .9 * job.flash)) }
    }
    if (fresh && meta.bird && pr.bird?.ready()) {
      const b = this.bird, ps = this.pose(meta, meta.bird, [0, .45, -.05], .75, 0); box(ps); gl.useProgram(pr.bird.p); set(gl, pr.bird, { ...rig, uSS: 2, uTime: time, uSing: b.sing, uHop: b.hop, uSilent: b.silent, uTurn: b.turn, uCamO: ps.at, uLens: meta.lens, uView: [ROOM_W, ROOM_H], uBall: ps.ball }); gl.uniformMatrix3fv(pr.bird.u.uCamM[0], false, ps.cam); gl.drawArrays(gl.TRIANGLES, 0, 3); acts[4] = ps.scale; acts[5] = ps.box[0]
    }
    r.cast?.pose(this.mind, job, meta.bird ? this.bird : null, this.quiet); const shine = r.cast?.shine(lit, this.tint('lamp').map(v => v * (this.dim.lamp ?? 1) * mix(1, .75 * this.beat(t), this.red)))
    gl.disable(gl.SCISSOR_TEST); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, this.w, this.h); gl.useProgram(pr.room.p)
    if (r.slots) { r.hung ??= performance.now(); r.slotsOn = this.quiet ? 1 : Math.min(1, (performance.now() - r.hung) / 900) }
    this.bind([...[0, 1, 2, 3, 4].map(i => [`tG${i}`, seen.lights[i] ?? this.blank] as [string, WebGLTexture]), ['tData', seen.tex.data], ['tNormal', seen.tex.normal], ['tAlbedo', seen.tex.albedo], ['tUV', seen.tex.uv ?? this.blank], ['tActC', r.cast?.tex[0] ?? cast.tex[0]], ['tActN', r.cast?.tex[1] ?? cast.tex[1]], ['tL', this.lut], ['tP', this.pal], ['tSlots', r.slots ?? this.blankSlots, gl.TEXTURE_2D_ARRAY]], pr.room)
    const cam = meta.cam, cur = here && this.pointer.on > .02 ? this.torch(meta, ox, oy) : [0, 0, 0, 0], awake = lv[key.light] ?? 1; this.whisker = catAt ? col(key.color, .55 * Math.min(1, awake) + .12) : [0, 0, 0]
    set(gl, pr.room, { ...Object.fromEntries([0, 1, 2, 3, 4].map(i => [`uW${i}`, room.lights[i] ? this.tint(room.lights[i]).map(v => v * lv[room.lights[i]]) : [0, 0, 0]])), uOrg: [ox, oy], uLens: meta.lens, uExp: room.exposure, uTime: this.quiet ? 0 : time, uSlotsOn: r.slotsOn, uRain: this.quiet ? 0 : room.rain, uCur: cur, uCurC: L('ffb050'), uWhC: this.easy ? [0, 0, 0] : this.whisker, uLitA: shine?.[0] ?? [0, 0, 0], uLitB: shine?.[1] ?? [0, 0, 0] })
    const fly = job?.trails(); set(gl, pr.room, { uGlare: glare, uSpN: fly?.n ?? 0 }); if (fly && pr.room.u.uSp) { gl.uniform4fv(pr.room.u.uSp[0], fly.at); gl.uniform1fv(pr.room.u.uSpK[0], fly.k) }
    if (pr.room.u.uCam3) gl.uniform4fv(pr.room.u.uCam3[0], cam); if (pr.room.u.uAct) gl.uniform4fv(pr.room.u.uAct[0], acts); if (pr.room.u.uWh) gl.uniform4fv(pr.room.u.uWh[0], cast.wh)
    this.within(ox, oy, ROOM_H)
  }
  asleep = false
  /** What falls on the cat now, kept for the script that draws her beforehand. */
  light = { key: [0, 0, 0], rest: [0, 0, 0] }; whisker = [0, 0, 0]
  /** Anything about the cat that a picture wants otherwise: other fur, other cloth, other light. */
  dress: Record<string, number | number[]> = {}
  /** The spot on the anvil, as the cat sees it. */
  private iron(m: Meta, at: number[]): Vec3 { const d = m.anvil!.map((v, i) => (v - at[i]) / at[3]), c = Math.cos(at[4]), s = Math.sin(at[4]); return [c * d[0] + s * d[1], d[2] - 2.95, s * d[0] - c * d[1]] }
  private reach(m: Meta, at: number[], job: Smith) { return job.arm(this.iron(m, at)) }
  bird = { sing: 0, hop: 0, silent: 0, turn: [0, 0] as [number, number] }
  /** During the alarm every lamp in the house burns red. */
  private tint(name: string): Vec3 { const r = name === 'alarm' || name === 'moon' || name === 'cold' || name === 'door' ? 0 : this.red; // what is behind the door does not care
     return [mix(1, 1.5, r), mix(1, .13, r), mix(1, .10, r)] }
  /** Pointer as a small lamp held a little in front of the room. */
  private torch(m: Meta, ox: number, oy: number) {
    const px = this.pointer.x / this.scale - ox, py = this.h - this.pointer.y / this.scale - oy, c = m.cam, q = [(px - ROOM_W / 2) / (ROOM_W * m.lens), (py - ROOM_H / 2) / (ROOM_W * m.lens), -1], z = 5.4
    return [0, 1, 2].map(k => c[k * 4 + 3] + z * (c[k * 4] * q[0] + c[k * 4 + 1] * q[1] + c[k * 4 + 2] * q[2])).concat(.55 * this.pointer.on)
  }
  private lookAt(m: Meta, at: number[], ox: number, oy: number): [number, number] {
    const e = this.project(m, at, [0, .2, .9], -2.95); return [(this.pointer.x / this.scale - ox - e[0]) / 150, (this.h - this.pointer.y / this.scale - oy - e[1]) / 130]
  }
}
