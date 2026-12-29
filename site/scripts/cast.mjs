// Draws the cat and the bird once, at full quality, in every pose they take, so that a phone only has to put them in the room.
//   node scripts/cast.mjs [room]     writes public/rooms/<room>-cast*.webp and .json
// Every pose is kept twice: what the main lamp adds, and the rest. The room mixes them again with the light it has at that moment.
import { createRequire } from 'node:module'
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync } from 'node:fs'
const { chromium } = createRequire(import.meta.url)('playwright'), root = new URL('../', import.meta.url).pathname, only = process.argv[2], tmp = '/tmp/qink-cast/', wait = ms => new Promise(r => setTimeout(r, ms))
const port = 5275, v = spawn('node', ['node_modules/vite/bin/vite.js', '--port', String(port), '--strictPort'], { cwd: root, env: { ...process.env, VITE_EVERY_ROOM: '1', VITE_CACHE: `node_modules/.vite-${port}` }, stdio: 'ignore' }), base = `http://localhost:${port}`
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] })
try {
  for (let i = 0; i < 160; i++) { try { await fetch(base); break } catch { await wait(250) } }
  for (const id of ['attic', 'wall', 'press', 'canary', 'works']) {
    if (only && id !== only) continue; const dir = tmp + id + '/'; rmSync(dir, { recursive: true, force: true }); mkdirSync(dir, { recursive: true })
    const p = await b.newPage(); p.on('pageerror', e => console.log(String(e).slice(0, 900))); await p.goto(base + '/ink')
    await p.exposeFunction('keep', (n, s) => writeFileSync(dir + n, Buffer.from(s, 'base64')))
    const info = await p.evaluate(async id => {
      const { ROOMS } = await import('/src/works/rooms.ts'), { Building } = await import('/src/works/building.ts'), G = await import('/src/works/gl.ts'), room = ROOMS.find(r => r.id === id); ROOMS.splice(0, ROOMS.length, { ...room, door: [] })
      const c = document.createElement('canvas'), h = new Building(c); h.onFail = e => { throw e }; h.resize(640, 300, .5); h.w = c.width = 640; h.h = c.height = 300; h.scale = 1; h.start(); const t0 = Date.now()
      while (!h.born || !h.rooms[0] || (id === 'works' && !h.progs.smith.ready()) || (id === 'canary' && !h.progs.bird.ready())) { if (Date.now() - t0 > 180000) throw new Error('nothing was drawn'); await new Promise(r => setTimeout(r, 200)) }
      h.stop(); h.dead = false; h.quiet = true; h.live = () => {}; h.pace = () => {}; h.pointer.on = 0; const M = h.mind, S = h.smith, gl = h.gl, R = h.rooms[0]; M.tick = () => {}; M.look = () => {}; S.spray = () => {}
      const src = G.source('room'), top = src.slice(0, src.indexOf('void main(){')), dump = G.program(gl, top + `void main(){ivec2 p=ivec2(gl_FragCoord.xy);vec4 D=texelFetch(tData,T(p),0);float z=depthOf(D.b),ol=1.,a=0.;vec3 c=vec3(0);vec3 dir=ray(vec2(p)+.5);vec4 A=texelFetch(tActC,p,0),N=texelFetch(tActN,p,0);
        if(N.w<800.){int w=float(p.x)>=uAct[1].y&&uAct[1].x>0.?1:0;float az=N.w*uAct[w].x/length(dir);if(az<z+.05){a=1.;float hi=0.;
          for(int k=0;k<4;k++){ivec2 e=k==0?ivec2(1,0):k==1?ivec2(-1,0):k==2?ivec2(0,1):ivec2(0,-1);vec4 B=texelFetch(tActN,clamp(p+e,ivec2(0),SZ-1),0);float dd=B.w-N.w,nd=dot(B.xyz,N.xyz);
            if(dd>.10&&dd<100.&&k==2)hi+=.25;else if(dd<-.10)ol=min(ol,.55);else if(nd<.45&&dd<-.02)ol=min(ol,.75);}ol*=1.+hi;c=A.rgb*ol;}}
        for(int i=0;i<12;i++){vec4 w=uWh[i];if(w.x==w.z)continue;vec2 f=vec2(p)+.5,pa=f-w.xy,ba=w.zw-w.xy;float h=clamp(dot(pa,ba)/dot(ba,ba),0.,1.);vec2 g=pa-ba*h;g.y+=h*h*1.2;if(length(g)<.55){vec3 k=uWhC*(1.-.5*h);if(a==0.){c=k;a=.7;}else c=mix(c,k,.7);}}
        o=vec4(c,a);}`), out = gl.createFramebuffer(), sheet = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, sheet); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA32F, 640, 300, 0, gl.RGBA, gl.FLOAT, null); G.sampler(gl); while (!dump.ready()) await new Promise(r => setTimeout(r, 50))
      const px = new Float32Array(640 * 300 * 4)
      const read = lamp => { const cast = R.drawn; gl.bindFramebuffer(gl.FRAMEBUFFER, out); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, sheet, 0); gl.viewport(0, 0, 640, 300); gl.useProgram(dump.p); h.bind([['tActC', cast.tex[0]], ['tActN', cast.tex[1]], ['tData', R.tex.data]], dump)
        G.set(gl, dump, { uLens: R.meta.lens, uWhC: lamp ? h.whisker : [0, 0, 0] }); gl.uniform4fv(dump.u.uCam3[0], R.meta.cam); gl.uniform4fv(dump.u.uAct[0], cast.acts); gl.uniform4fv(dump.u.uWh[0], cast.wh); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.readPixels(0, 0, 640, 300, gl.RGBA, gl.FLOAT, px); gl.bindFramebuffer(gl.FRAMEBUFFER, null); return px.slice() }
      /** One pose: the share of the main lamp and everything else, stored as the lights are. */
      const e = v => { v = Math.max(0, v); return Math.round(Math.sqrt(v / (1 + v)) * 255) }; let light = null
      const shot = async (name, pose, bird) => { Object.assign(M, { head: pose.head, gaze: pose.gaze, lids: pose.lids, tail: pose.tail ?? 0 }); if (id === 'works') { S.lift = pose.lift ?? .06; S.flash = pose.flash ?? 0 } if (bird) Object.assign(h.bird, bird); h.dawn = bird?.sing ?? 0
        h.dress = {}; h.slow = 0; h.frame(1000, true); light ??= [...h.light.key, ...h.light.rest]; const full = read(true); let rest; if (bird) rest = full.map((x, i) => (i % 4 === 3 ? x : 0)); else { h.dress = { uKeyC: [0, 0, 0] }; h.slow = 0; h.frame(1000, true); rest = read(false) }
        const A = new Uint8Array(640 * 300 * 4), B = new Uint8Array(640 * 300 * 4); for (let i = 0; i < A.length; i++) if (i % 4 === 3) { A[i] = B[i] = Math.round(full[i] * 10) * 25 } else { A[i] = e(full[i] - rest[i]); B[i] = e(rest[i]) }
        const s = u => { let t = ''; for (let i = 0; i < u.length; i += 30000) t += String.fromCharCode(...u.subarray(i, i + 30000)); return btoa(t) }; await keep(name + '.a', s(A)); await keep(name + '.b', s(B)) }
      const YAWS = Array.from({ length: 31 }, (_, i) => +((i - 15) * .05).toFixed(2)), up = x => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x) }, dip = y => (id === 'works' ? .2625 * up((y - .25) / .27) : .03), at = (y, g = 0, l = 1.05) => ({ head: [y, dip(y), y * -.07], gaze: [g, id === 'works' ? -.6 * up((y - .25) / .27) : 0], lids: [l, l, .04, 0] })
      for (const [i, y] of YAWS.entries()) { await shot(`head-${i}`, at(y)); for (const [k, [g, l]] of [[-.6, 1.05], [.6, 1.05], [0, .6], [0, 0]].entries()) await shot(`eye-${i}-${k}`, at(y, g, l)) }
      for (let i = 0; i < 9; i++) await shot(`tail-${i}`, { ...at(0), tail: (i - 4) * .0525 })
      if (id === 'works') { const REST = .34, LIFT = .5, HANG = .16, FALL = .085, lift = t => (t < REST ? .10 * Math.sin(Math.min(1, t / REST * 1.6) * Math.PI) : t < REST + LIFT ? up((t - REST) / LIFT) : t < 1 ? 1 + .06 * Math.sin((t - .84) / HANG * Math.PI) : Math.max(0, 1 - ((t - 1) / FALL) ** 2)), p = { head: [.54, .2625, -.036], gaze: [.504, -.6], lids: [1.05, 1.05, .04, 0] }
        for (const [k, heat] of [0, 1, 1.5].entries()) for (let i = 0; i < 15; i++) await shot(`blow-${k * 15 + i}`, { ...p, lift: lift(i / 30), flash: heat * Math.exp(-7 * i / 30) }); for (let i = 0; i < 18; i++) await shot(`blow-${45 + i}`, { ...p, lift: lift(.5 + i / 30) }) }
      if (id === 'canary') { let i = 0; for (const s of [0, 1 / 3, 2 / 3, 1]) for (const k of s ? [0, .5, 1] : [0]) await shot(`bird-${i++}`, at(0), { sing: s, hop: s * k * .5, silent: 0 }); for (const s of [.5, 1]) await shot(`bird-${i++}`, at(0), { sing: 0, hop: 0, silent: s }) }
      return { yaws: YAWS, light, split: Math.min(640, R.drawn.acts[5] || 640) }
    }, id); await p.close(); writeFileSync(dir + 'info.json', JSON.stringify(info)); console.log(id, execFileSync('python3', [root + 'scripts/cast.py', dir, root + 'public/rooms/' + id + '-cast'], { encoding: 'utf8' }).trim())
  }
} finally { v.kill(); await b.close() }
