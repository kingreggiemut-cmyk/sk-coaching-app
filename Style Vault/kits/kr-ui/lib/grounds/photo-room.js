/* photo-room.js: KR UI/UX style, PHOTO ROOM ground, round 2 (2026-12-04). lib/grounds copy (the one future screens use):
   adds fps (the drift redraws at fps once the entrance is over and the pointer is still; default 30), room.stats(),
   window.__gs timings, and photoRoom.backdrop(el, opts) (the room baked into soft drifting layers: backdrop.js).
   One flat photo turned into a room with depth: a painted depth map, a ray marched 2.5D parallax shader (WebGL 1),
   depth of field, team colour light (graded wash, bloom on the lights, light shafts, haze), film grain, vignette,
   dust in the air, and our props floating in front on their own depth layer with shadows on a near glass plane.
   Everything is a function of the clock t (seconds), so scrubbing, stills and recording agree.

   const room = await photoRoom.create(el, {
     img        URL or loaded image (his office or a stadium)
     depthMap   optional: URL / image / canvas (white = near), or a painter name from photoRoom.depth ('office' |
                'stadium'), or a function (ctx, w, h) that paints it. Default: photoRoom.depth[preset] or a plain
                floor gradient.
     preset     'office' | 'stadium': depth painter plus a matching light and focus setup
     team       a teams.json entry (primary, secondary, accent). light / shade colours are picked from it
                (opts.light / opts.shade override)
     props      [{el | make(team) -> Element, x, y, z, blur, shadow}]  x, y = stage px anchor (the prop is centred
                on it), z = depth (1 = the nearest wall of the photo, 1.1 to 1.5 = floating in front)
     title      optional {el} a lockup element; it rides z = title.z (default 1.3)
     drift      0..1 idle camera drift (default 1, it moves with no mouse, for recording)
     parallax   px of shift per unit of depth at full drift (default 90)
     pointer    0..1 how much the pointer adds (default .6)
     focus      depth that is sharp (default from preset); dof 0..1 how fast blur grows away from it
     wash, bloom, beam, haze, grain, vignette   0..1 strengths
     loop       seconds for one drift loop (default 24, the drift loops seamlessly)
    fps        redraws per second for the slow drift once the entrance is over (default 30); the pointer and the
               entrance always get every frame
     scale      render scale for the canvas (1 = 1920x1080, 2 = 4K); grain keeps its size in stage px
     intro      true plays the entrance from t = 0 (fade up, props land, title wipes)
     w, h       stage size (default 1920 x 1080)
   })
   room.seek(t)  room.play()  room.pause()  room.time  room.setTeam(team, props?, title?)  room.setImage(img, depthMap, preset)
   room.render(t)  room.canvas  room.destroy()

   Technique (credits): the parallax is steep parallax / parallax occlusion mapping run in screen space: for every
   output pixel a ray steps from the nearest depth to the farthest and stops at the first surface it hits, so near
   things cover far things instead of rubber stretching. Same idea as DepthFlow (github.com/BrokenSource/DepthFlow,
   ray marched depth parallax) and Depthy (github.com/panrafal/depthy), against the one step UV offset of
   akella/fake3d (github.com/akella/fake3d, Codrops "Fake 3D image effect with WebGL"). LearnOpenGL "Parallax
   Mapping" (learnopengl.com/Advanced-Lighting/Parallax-Mapping) has the step and interpolate maths. The depth maps
   here are painted in code (room box geometry: screen position is linear in 1 / distance, which is the disparity the
   shader needs), not estimated by a model. */
(function (root) {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = h => { const [r, g, b] = rgb(h); return (r * .299 + g * .587 + b * .114) / 255; };
  const sat = h => { const c = rgb(h).map(v => v / 255), mx = Math.max(...c), mn = Math.min(...c); return mx === 0 ? 0 : (mx - mn) / mx; };
  const v3 = h => rgb(h).map(v => v / 255);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const loadImg = s => new Promise((res, rej) => { const i = new Image(); i.crossOrigin = 'anonymous'; i.onload = () => res(i); i.onerror = rej; i.src = s; });
  const easeOut = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const easeInOut = x => { x = clamp(x, 0, 1); return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
  // paper landing: ease out with a 4% overshoot (motion principles rule 3, paper props 3 to 5%)
  const land = x => { x = clamp(x, 0, 1); const c1 = .9, c3 = c1 + 1; return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2); };

  /* ---------------- team light: which colour is the light in the room, which is the shade ---------------- */
  function teamLight(t, o = {}) {
    const cols = [t.primary, t.secondary, t.accent].filter(Boolean);
    const colour = cols.filter(c => lum(c) < .93 && sat(c) > .25);
    const light = o.light || (colour.length ? colour.slice().sort((a, b) => (lum(b) + sat(b) * .4) - (lum(a) + sat(a) * .4))[0] : t.primary);
    const darks = cols.filter(c => c !== light && lum(c) < .45);
    const shade = o.shade || (darks.length ? darks.sort((a, b) => lum(a) - lum(b))[0] : t.primary);
    return { light, shade };
  }

  /* ---------------- depth painters (white = near, black = far), drawn at the photo's own size ---------------- */
  const depth = {};
  // a room box: the back wall rectangle B (x0,y0,x1,y1 as fractions of the frame); walls, floor and ceiling run from
  // it out to the frame edge. Screen position along a wall is linear in disparity, so t = how far out of B you are.
  function boxDepth(ctx, w, h, B, back, near) {
    const id = ctx.getImageData(0, 0, w, h), d = id.data;
    const bx0 = B[0] * w, by0 = B[1] * h, bx1 = B[2] * w, by1 = B[3] * h;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const t = Math.max(0, (bx0 - x) / bx0, (x - bx1) / (w - bx1), (by0 - y) / by0, (y - by1) / (h - by1));
      const v = Math.round((back + clamp(t, 0, 1) * (near - back)) * 255), i = (y * w + x) * 4;
      d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255;
    }
    ctx.putImageData(id, 0, 0);
  }
  const g255 = v => { const c = Math.round(clamp(v, 0, 1) * 255); return `rgb(${c},${c},${c})`; };
  function poly(ctx, pts, fill) { ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); }
  function vgrad(ctx, y0, y1, a, b) { const g = ctx.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, g255(a)); g.addColorStop(1, g255(b)); return g; }

  // his office (1280 x 720 reference): window wall at the back, stadium outside, desk mid, floor and shelves near
  depth.office = (ctx, w, h) => {
    const sx = w / 1280, sy = h / 720; ctx.save();
    boxDepth(ctx, w, h, [490 / 1280, 78 / 720, 1148 / 1280, 540 / 720], .2, 1);
    ctx.scale(sx, sy);
    // outside the window: sky farthest, the bowl a touch nearer
    ctx.fillStyle = vgrad(ctx, 90, 530, 0, .07); ctx.fillRect(500, 86, 638, 448);
    // mullions and the frame sit on the back wall plane
    ctx.fillStyle = g255(.2); [[494, 80, 10, 456], [690, 86, 12, 446], [906, 86, 12, 446], [1132, 80, 12, 456], [494, 78, 650, 12], [494, 524, 650, 14]].forEach(r => ctx.fillRect(...r));
    // credenza behind the desk, the chair, the lamp, then the desk (top recedes, front face square to us)
    ctx.fillStyle = g255(.5); ctx.fillRect(622, 414, 350, 130);
    poly(ctx, [[718, 362], [740, 350], [820, 350], [846, 364], [850, 470], [714, 470]], g255(.62));
    // the lamp and its pool of light read as one soft blob (its glow sits in front of the window in the photo)
    ctx.save(); ctx.filter = `blur(${10 * sx}px)`;
    poly(ctx, [[528, 350], [644, 350], [650, 380], [640, 460], [516, 466]], g255(.64)); ctx.restore();
    poly(ctx, [[468, 452], [952, 452], [962, 484], [458, 484]], vgrad(ctx, 452, 484, .66, .8));
    poly(ctx, [[458, 482], [962, 482], [952, 690], [466, 692]], g255(.82));
    ctx.restore();
  };
  // the stadium walk (1280 x 720): sky, the bowl, campus buildings, the lawn as a ground plane, the near hills
  depth.stadium = (ctx, w, h) => {
    const sx = w / 1280, sy = h / 720; ctx.save(); ctx.scale(sx, sy);
    ctx.fillStyle = g255(0); ctx.fillRect(0, 0, 1280, 720);
    // ground plane below the horizon (y 300): disparity linear in screen y
    ctx.fillStyle = vgrad(ctx, 300, 720, .2, 1); ctx.fillRect(0, 300, 1280, 420);
    ctx.fillStyle = vgrad(ctx, 0, 300, 0, .04); ctx.fillRect(0, 0, 1280, 300);
    // the bowl and the far tree line
    poly(ctx, [[366, 225], [386, 165], [470, 152], [810, 152], [895, 168], [912, 205], [912, 320], [366, 320]], g255(.13));
    poly(ctx, [[0, 300], [0, 250], [140, 232], [300, 248], [366, 270], [366, 322], [0, 322]], g255(.16));
    poly(ctx, [[912, 322], [912, 262], [1040, 250], [1180, 240], [1280, 250], [1280, 322]], g255(.16));
    // campus buildings left and right, standing on the lawn
    poly(ctx, [[0, 255], [100, 245], [160, 290], [300, 288], [360, 318], [360, 395], [140, 410], [0, 404]], g255(.3));
    poly(ctx, [[900, 300], [1040, 255], [1280, 262], [1280, 420], [1100, 408], [900, 362]], g255(.31));
    // the near hills either side of the brick path: crest about .72, falling toward us
    poly(ctx, [[0, 390], [160, 404], [350, 436], [552, 476], [380, 720], [0, 720]], vgrad(ctx, 400, 720, .74, 1));
    poly(ctx, [[728, 476], [900, 444], [1100, 424], [1280, 414], [1280, 720], [884, 720]], vgrad(ctx, 420, 720, .74, 1));
    ctx.restore();
  };
  depth.floor = (ctx, w, h) => { ctx.fillStyle = vgrad(ctx, h * .35, h, .15, 1); ctx.fillRect(0, 0, w, h); };

  // per preset: focus depth, where the light comes from (in the photo's own 0..1 coords), shaft direction
  const PRESET = {
    office: { quiet: [{ x: .211, y: .375, r: .085, dim: .55, blur: 4 }], focus: .66, dof: 1, beam: { x: .6, y: .12, ang: 118, spread: 30 }, haze: .28, bloomT: .82, beamAmt: 2.6, exposure: 1.05 },
    stadium: { focus: .5, dof: 1.1, beam: { x: .5, y: .3, ang: -90, spread: 80 }, haze: .4, bloomT: .8, beamAmt: .5, exposure: 1.0 },
    none: { focus: .6, dof: .8, beam: { x: .5, y: .1, ang: 90, spread: 30 }, haze: .4, bloomT: .6, beamAmt: 1, exposure: 1.1 }
  };

  /* ---------------- image prep: blur levels for depth of field, bloom from the bright parts ---------------- */
  function levels(img, W, H) {
    const out = [];
    for (const b of [0, 3, 7.5]) {   // px at the photo's size; on a 1280 photo filling 1920 that is about x1.7 on screen
      const c = mk(W, H), x = c.getContext('2d'); x.drawImage(img, 0, 0, W, H);
      if (b) { x.filter = `blur(${b}px)`; x.drawImage(img, 0, 0, W, H); x.filter = 'none'; }
      out.push(c);
    }
    return out;
  }
  function bloomMap(img, W, H, thr) {
    const w = W >> 1, h = H >> 1, c = mk(w, h), x = c.getContext('2d'); x.drawImage(img, 0, 0, w, h);
    const id = x.getImageData(0, 0, w, h), d = id.data;
    for (let i = 0; i < d.length; i += 4) {
      const l = (d[i] * .299 + d[i + 1] * .587 + d[i + 2] * .114) / 255, k = clamp((l - thr) / (1 - thr), 0, 1);
      const m = k * k; d[i] *= m; d[i + 1] *= m; d[i + 2] *= m; d[i + 3] = 255;
    }
    x.putImageData(id, 0, 0);
    const o = mk(w, h), ox = o.getContext('2d'); ox.fillStyle = '#000'; ox.fillRect(0, 0, w, h);
    ox.globalCompositeOperation = 'lighter';
    ox.filter = 'blur(3px)'; ox.globalAlpha = .6; ox.drawImage(c, 0, 0);
    ox.filter = 'blur(12px)'; ox.globalAlpha = .9; ox.drawImage(c, 0, 0);
    ox.filter = 'blur(30px)'; ox.globalAlpha = 1; ox.drawImage(c, 0, 0);
    return o;
  }
  async function depthCanvas(src, W, H, preset, soft = 2.5) {
    const c = mk(W, H), x = c.getContext('2d');
    if (!src) src = depth[preset] || depth.floor;
    if (typeof src === 'string' && depth[src]) src = depth[src];
    if (typeof src === 'function') src(x, W, H);
    else { if (typeof src === 'string') src = await loadImg(src); x.drawImage(src, 0, 0, W, H); }
    // soften the cut lines a touch so steps do not shimmer, keep the shapes
    const o = mk(W, H), ox = o.getContext('2d'); ox.filter = `blur(${soft}px)`; ox.drawImage(c, 0, 0);
    return o;
  }

  /* ---------------- the shader ---------------- */
  const VS = `attribute vec2 p; varying vec2 vUv; void main(){ vUv = p * .5 + .5; vUv.y = 1. - vUv.y; gl_Position = vec4(p, 0., 1.); }`;
  const FS = `precision highp float;
varying vec2 vUv;
uniform sampler2D uC0, uC1, uC2, uBloom, uDepth, uDof2;
uniform vec2 uRes, uShift, uFit;
uniform float uZoom, uFocus, uS, uT, uFrame, uDof;
uniform float uDbg, uExp, uWash, uHaze, uGrain, uVig, uFade, uBloomAmt, uBeamAmt;
uniform vec3 uLight, uShade;
uniform vec4 uBeam;   // x, y (photo uv), angle (rad), spread (rad)
float hash(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float vnoise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1., 0.)), f.x), mix(hash(i + vec2(0., 1.)), hash(i + vec2(1., 1.)), f.x), f.y); }
vec2 srcAt(vec2 s, float h){
  vec2 c = vec2(.5); float k = h - uFocus;
  vec2 p = (s - c) / (1. + uZoom * k) - uShift * k;
  return c + p * uS * uFit;
}
float dep(vec2 uv){ return texture2D(uDepth, uv).r; }
void main(){
  vec2 s = vUv;
  // ray march from near (1) to far (0); first surface hit wins, then refine between the two last steps
  const int N = 56;
  float h0 = 1.; vec2 uv0 = srcAt(s, 1.); float d0 = dep(uv0) - 1.;
  vec2 uvHit = uv0; float hHit = 1.;
  if (d0 < 0.) {
    for (int i = 1; i <= N; i++) {
      float h = 1. - float(i) / float(N);
      vec2 uv = srcAt(s, h); float d = dep(uv) - h;
      if (d >= 0.) { float a = d0 / (d0 - d); uvHit = mix(uv0, uv, a); hHit = mix(h0, h, a); break; }
      h0 = h; uv0 = uv; d0 = d; uvHit = uv; hHit = h;
    }
  }
  vec2 uv = clamp(uvHit, vec2(.001), vec2(.999));
  float z = dep(uv), zs = texture2D(uDof2, uv).r;   // zs: a soft copy, so blur changes gently across cut lines
  // depth of field: the far room blurs most, the mid (focus) is near sharp, the near floor softens a little
  float coc = clamp(abs(zs - uFocus) * uDof * (zs < uFocus ? 2.4 : 1.6), 0., 2.);
  vec3 c0 = texture2D(uC0, uv).rgb, c1 = texture2D(uC1, uv).rgb, c2 = texture2D(uC2, uv).rgb;
  vec3 col = coc < 1. ? mix(c0, c1, coc) : mix(c1, c2, coc - 1.);
  float l = dot(col, vec3(.299, .587, .114));
  // team light grade: a gradient map shade -> light -> warm white, mixed over the photo so its own light stays
  vec3 mid = mix(uShade, uLight, .6);
  vec3 gm = l < .45 ? mix(uShade * .16, mid * .8, l / .45) : mix(mid * .8, mix(uLight, vec3(1., .97, .92), .62), (l - .45) / .55);
  col = mix(col * vec3(.9), gm, uWash * (.62 + .38 * smoothstep(.0, .5, zs))) * uExp;
  // the lights in the photo bloom in the team colour
  vec3 bl = texture2D(uBloom, uv).rgb; float bll = dot(bl, vec3(.333));
  col += mix(vec3(bll), bl, .35) * mix(uLight, vec3(1.), .45) * uBloomAmt * 1.6;
  // light shafts: rays out of the light source, broken up by slow moving dust noise, inside a cone
  vec2 lv = (uv - uBeam.xy) * vec2(1.78, 1.);
  float ang = atan(lv.y, lv.x), dist = length(lv);
  float da = abs(mod(ang - uBeam.z + 3.14159, 6.28318) - 3.14159);
  float cone = smoothstep(uBeam.w, uBeam.w * .2, da);
  // shafts: a fixed comb of bands (they always read) that slowly breathe, plus finer moving streaks
  float comb = vnoise(vec2(ang * 11. + 2., 3.7));
  float rays = smoothstep(.3, .8, comb) * (.75 + .25 * sin(uT * .5 + comb * 9.)) + smoothstep(.45, .9, vnoise(vec2(ang * 26. + 4., uT * .06))) * .45;
  float beam = cone * rays * smoothstep(.02, .2, dist) * exp(-dist * 1.7) * uBeamAmt;
  beam *= .55 + .45 * vnoise(uv * 6. + vec2(uT * .03, -uT * .02));
  col = 1. - (1. - col) * (1. - uLight * beam * .9 - vec3(beam * .12));
  // haze: far depths sit in lit air (aerial perspective), so the room reads as deep
  vec3 hazeC = mix(uLight, uShade, .35) * .75 + .08;
  col = mix(col, hazeC, (1. - zs) * (1. - zs) * uHaze * .55);
  // gentle s curve, vignette
  col = clamp(col, 0., 1.); col = mix(col, col * col * (3. - 2. * col), .3);
  vec2 q = (s - .5) * vec2(1., .82);
  col *= mix(1. - uVig * .75, 1., smoothstep(.78, .18, length(q)));
  // film grain in stage pixels (keeps its size at any output scale), new grain every frame at 24 fps
  vec2 gp = floor(gl_FragCoord.xy / (uRes.x / 1920.) / 1.25);
  float gr = (hash(gp + uFrame * 17.13) + hash(gp * 1.7 + uFrame * 3.1 + 9.) - 1.);
  float ll = dot(col, vec3(.299, .587, .114));
  col += gr * uGrain * .11 * (1. - ll * .6);
  gl_FragColor = uDbg > .5 ? vec4(vec3(z), 1.) : vec4(col * uFade, 1.);
}`;

  function glSetup(canvas) {
    const gl = canvas.getContext('webgl', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false });
    if (!gl) throw new Error('WebGL is off in this browser');
    const sh = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; };
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr);
    if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(pr));
    gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    const U = {}; const n = gl.getProgramParameter(pr, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const u = gl.getActiveUniform(pr, i); U[u.name] = gl.getUniformLocation(pr, u.name); }
    return { gl, U };
  }
  function tex(gl, unit, src) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  /* ---------------- dust in the air: motes at many depths, out of focus ones turn into soft discs ---------------- */
  function makeMotes(n, seed) {
    let a = seed >>> 0 || 7; const r = () => ((a = (a * 1664525 + 1013904223) >>> 0) / 4294967296);
    return Array.from({ length: n }, () => ({ x: r(), y: r(), z: .35 + r() * 1.05, s: .6 + r() * 1.4, p: r() * 6.28, v: .004 + r() * .01, b: .3 + r() * .7 }));
  }

  /* ---------------- create ---------------- */
  async function create(el, o = {}) {
    const W = o.w || 1920, H = o.h || 1080;
    const st = { t: 0, playing: !o.paused, last: 0, raf: 0, ptr: [0, 0], ptrS: [0, 0], lastDraw: 0, draws: 0, frames: 0, fps: 0, fpsT: 0, drawRate: 0, d0: 0, t0: performance.now() };
    const opt = Object.assign({ drift: 1, parallax: 90, pointer: .6, wash: .68, bloom: .18, beam: 0, haze: null, grain: .55, vignette: .6, loop: 24, scale: 1, intro: true, dof: null, fps: 30 }, o);
    el.classList.add('pr-room');
    el.style.position = el.style.position || 'absolute';
    const canvas = mk(Math.round(W * opt.scale), Math.round(H * opt.scale)); canvas.className = 'pr-gl';
    Object.assign(canvas.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px' });
    const motes = mk(W, H); motes.className = 'pr-motes';
    Object.assign(motes.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', pointerEvents: 'none', mixBlendMode: 'screen' });
    const layer = document.createElement('div'); layer.className = 'pr-props';
    Object.assign(layer.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px' });
    el.append(canvas, motes, layer);
    const { gl, U } = glSetup(canvas);
    const mctx = motes.getContext('2d'), dust = makeMotes(70, 23);
    let P = PRESET.none, focus = .6, dofK = 1, hazeK = .4, beam = P.beam, cols = { light: '#ffffff', shade: '#000000' }, props = [], title = null, fit = [1, 1];

    async function setImage(img, dmap, preset) {
      if (typeof img === 'string') img = await loadImg(img);
      P = PRESET[preset || opt.preset] || PRESET.none;
      focus = opt.focus != null ? opt.focus : P.focus; dofK = opt.dof != null ? opt.dof : P.dof; hazeK = opt.haze != null ? opt.haze : P.haze; beam = opt.beamAt || P.beam;
      const iw = img.naturalWidth || img.width, ih = img.naturalHeight || img.height;
      // quiet spots: bright things in the photo (his wall sign) pushed back, darker and softer, so the room stays subtle
      if (P.quiet && opt.quiet !== false) {
        const c = mk(iw, ih), x = c.getContext('2d'); x.drawImage(img, 0, 0);
        for (const q of P.quiet) {
          const cx = q.x * iw, cy = q.y * ih, r = q.r * iw;
          const t = mk(iw, ih), tx = t.getContext('2d');
          tx.filter = `blur(${q.blur}px) brightness(${q.dim}) saturate(.6)`; tx.drawImage(img, 0, 0); tx.filter = 'none';
          const g = tx.createRadialGradient(cx, cy, r * .9, cx, cy, r * 1.6);
          g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
          tx.globalCompositeOperation = 'destination-in'; tx.fillStyle = g; tx.fillRect(0, 0, iw, ih);
          x.drawImage(t, 0, 0);
        }
        img = c;
      }
      // cover fit to the stage aspect
      const ia = iw / ih, sa = W / H; fit = ia > sa ? [sa / ia, 1] : [1, ia / sa];
      const L = levels(img, iw, ih);
      L.forEach((c, i) => tex(gl, i, c));
      tex(gl, 3, bloomMap(img, iw, ih, P.bloomT));
      const dsrc = dmap != null ? dmap : (preset || opt.preset);
      tex(gl, 4, await depthCanvas(dsrc, iw, ih, preset || opt.preset));
      tex(gl, 5, await depthCanvas(dsrc, iw, ih, preset || opt.preset, 16));
      ['uC0', 'uC1', 'uC2', 'uBloom', 'uDepth', 'uDof2'].forEach((n, i) => gl.uniform1i(U[n], i));
    }

    function place(list) {
      layer.innerHTML = ''; props = [];
      (list || []).forEach((p, i) => {
        const w = document.createElement('div'); w.className = 'pr-prop';
        Object.assign(w.style, { position: 'absolute', left: p.x + 'px', top: p.y + 'px', width: 0, height: 0, willChange: 'transform,filter' });
        const inner = p.el || (p.make && p.make(cols));
        w.appendChild(inner); layer.appendChild(w);
        props.push(Object.assign({ w, i, z: 1.2, blur: 0, shadow: 1 }, p));
      });
    }
    function setTitle(t) {
      if (title) title.w.remove(); title = null;
      if (!t) return;
      const w = document.createElement('div'); w.className = 'pr-title';
      Object.assign(w.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', pointerEvents: 'none' });
      w.appendChild(t.el); layer.appendChild(w); title = Object.assign({ w, z: 1.3 }, t);
    }
    async function setTeam(team, list, t) {
      cols = teamLight(team, o);
      if (list) place(list);
      if (t !== undefined) setTitle(t);
    }

    // the camera: a seamless loop (periods divide the loop) plus the pointer, eased
    function cam(t) {
      const L = opt.loop, w = Math.PI * 2 / L;
      const cx = .7 * Math.sin(w * t) + .22 * Math.sin(w * 3 * t + 1.3);
      const cy = .34 * Math.sin(w * 2 * t + .6) + .1 * Math.sin(w * 4 * t);
      const zm = .05 * (.5 - .5 * Math.cos(w * t));
      return [cx * opt.drift + st.ptrS[0] * opt.pointer, cy * opt.drift + st.ptrS[1] * opt.pointer, zm * opt.drift];
    }

    function render(t) {
      st.t = t;
      const [cx, cy, zm] = cam(t), A = opt.parallax;
      const intro = opt.intro ? t : 99;
      const fade = easeOut(intro / 1.1);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(U.uRes, canvas.width, canvas.height);
      gl.uniform2f(U.uShift, cx * A / W, cy * A / H);
      gl.uniform2f(U.uFit, fit[0], fit[1]);
      gl.uniform1f(U.uZoom, zm); gl.uniform1f(U.uFocus, focus); gl.uniform1f(U.uS, .9); gl.uniform1f(U.uDof, dofK);
      gl.uniform1f(U.uT, t); gl.uniform1f(U.uFrame, Math.floor(t * 24) % 997);
      gl.uniform1f(U.uWash, opt.wash); gl.uniform1f(U.uHaze, hazeK); gl.uniform1f(U.uGrain, opt.grain); gl.uniform1f(U.uVig, opt.vignette);
      gl.uniform1f(U.uFade, fade); gl.uniform1f(U.uBloomAmt, opt.bloom); gl.uniform1f(U.uBeamAmt, opt.beam * (P.beamAmt || 1)); gl.uniform1f(U.uExp, P.exposure || 1); gl.uniform1f(U.uDbg, opt.debugDepth ? 1 : 0);
      gl.uniform3fv(U.uLight, v3(cols.light)); gl.uniform3fv(U.uShade, v3(cols.shade));
      gl.uniform4f(U.uBeam, beam.x, beam.y, beam.ang * Math.PI / 180, beam.spread * Math.PI / 180);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);

      // the same projection the shader uses, for anything floating in front (props, title, dust)
      const proj = (x, y, z) => { const k = z - focus, s = 1 + zm * k; return [W / 2 + ((x - W / 2) + cx * A * k) * s, H / 2 + ((y - H / 2) + cy * A * k) * s, s]; };

      // dust
      mctx.clearRect(0, 0, W, H);
      const [lr, lg, lb] = rgb(cols.light).map(v => Math.round(v * .5 + 127));
      for (const m of dust) {
        const x = ((m.x + Math.sin(t * .11 + m.p) * .02 + t * m.v * .3) % 1) * W, y = ((m.y + t * m.v * .5 + Math.cos(t * .17 + m.p) * .015) % 1) * H;
        const [px, py, s] = proj(x, y, m.z), coc = Math.abs(m.z - focus);
        const rad = (m.s + coc * 9) * s, a = fade * m.b * .5 / (1 + coc * 3);
        const g = mctx.createRadialGradient(px, py, 0, px, py, rad);
        g.addColorStop(0, `rgba(${lr},${lg},${lb},${a})`); g.addColorStop(.5, `rgba(${lr},${lg},${lb},${a * .45})`); g.addColorStop(1, `rgba(${lr},${lg},${lb},0)`);
        mctx.fillStyle = g; mctx.fillRect(px - rad, py - rad, rad * 2, rad * 2);
      }

      // props: on their own depth, shadow on a glass plane at z = 1 (the nearest wall of the photo)
      const stagger = .09;
      for (const p of props) {
        const [px, py, s] = proj(p.x, p.y, p.z), [gx, gy] = proj(p.x, p.y, 1);
        const k = opt.intro ? land((t - .55 - p.i * stagger) / .6) : 1, ks = opt.intro ? easeOut((t - .65 - p.i * stagger) / .7) : 1;  // the shadow trails
        const lift = (1 - k) * 60;
        const gap = (p.z - 1) * 10;     // further off the glass: the shadow sits further away and softer
        const sdx = (gx - px) + 14 + gap * 9, sdy = (gy - py) + 22 + gap * 12, sb = 6 + gap * 6;
        p.w.style.transform = `translate(${(px - p.x).toFixed(2)}px,${(py - p.y + lift).toFixed(2)}px) scale(${s.toFixed(4)})`;
        p.w.style.opacity = clamp(k * 1.5, 0, 1);
        const sh = p.shadow ? `drop-shadow(${sdx.toFixed(1)}px ${sdy.toFixed(1)}px ${sb.toFixed(1)}px rgba(6,4,2,${(.5 * ks * p.shadow).toFixed(3)}))` : '';
        p.w.style.filter = (p.blur ? `blur(${p.blur}px) ` : '') + sh;
      }
      if (title) {
        const [px, py, s] = proj(W * .3, H * .65, title.z);
        title.w.style.transform = `translate(${(px - W * .3).toFixed(2)}px,${(py - H * .65).toFixed(2)}px)`;
        title.w.style.transformOrigin = '30% 65%';
        if (title.anim) title.anim(opt.intro ? t : 99);
      }
      if (o.onFrame) o.onFrame(t);
    }

    function tick(now) {
      st.raf = requestAnimationFrame(tick);
      const dt = st.last ? Math.min(.1, (now - st.last) / 1000) : 0; st.last = now;
      st.ptrS[0] += (st.ptr[0] - st.ptrS[0]) * Math.min(1, dt * 2.2); st.ptrS[1] += (st.ptr[1] - st.ptrS[1]) * Math.min(1, dt * 2.2);
      if (st.playing) st.t += dt;
      st.frames++; if (!st.fpsT) st.fpsT = now; if (now - st.fpsT >= 1000) { st.fps = Math.round(st.frames * 1000 / (now - st.fpsT)); st.drawRate = Math.round((st.draws - st.d0) * 1000 / (now - st.fpsT)); st.d0 = st.draws; st.frames = 0; st.fpsT = now; }
      // every frame while the entrance plays or the pointer moves the room, opt.fps for the slow drift
      const moving = Math.abs(st.ptr[0] - st.ptrS[0]) + Math.abs(st.ptr[1] - st.ptrS[1]) > .002;
      const busy = st.dirty || moving || (opt.intro && st.t < 3.2);
      if (!busy && (!st.playing || now - st.lastDraw < 1000 / opt.fps - 2)) return;
      st.dirty = false; st.lastDraw = now; st.draws++;
      render(st.t);
    }
    const onMove = e => { const r = el.getBoundingClientRect(); st.ptr = [((e.clientX - r.left) / r.width - .5) * -2, ((e.clientY - r.top) / r.height - .5) * -2]; };
    const onLeave = () => { st.ptr = [0, 0]; };
    el.addEventListener('pointermove', onMove); el.addEventListener('pointerleave', onLeave);

    await setImage(o.img, o.depthMap, o.preset);
    await setTeam(o.team, o.props, o.title || null);
    render(o.time || 0); st.t = o.time || 0; st.draws++;
    const ff = Math.round(performance.now());
    root.__gs = { firstFrame: ff, buildMs: Math.round(ff - st.t0), cached: 'n/a', mode: 'surface' };
    if (!o.still) st.raf = requestAnimationFrame(tick);

    return {
      canvas, el,
      get time() { return st.t; },
      get playing() { return st.playing; },
      seek(t) { st.t = t; render(t); st.draws++; },
      play() { st.playing = true; st.dirty = true; if (!st.raf && !o.still) st.raf = requestAnimationFrame(tick); }, pause() { st.playing = false; },
      stop() { cancelAnimationFrame(st.raf); st.raf = 0; }, resume() { st.dirty = true; if (!st.raf) st.raf = requestAnimationFrame(tick); },
      stats() { return { firstFrame: root.__gs && root.__gs.firstFrame, fps: st.fps, drawRate: st.drawRate, draws: st.draws }; },
      render, setTeam, setImage: async (img, d, pre) => { await setImage(img, d, pre); render(st.t); },
      set(k, v) { opt[k] = v; render(st.t); },
      destroy() { cancelAnimationFrame(st.raf); el.removeEventListener('pointermove', onMove); el.removeEventListener('pointerleave', onLeave); canvas.remove(); motes.remove(); layer.remove(); }
    };
  }

  // debug: the painted depth map as a canvas
  const photoRoomDepth = async (img, preset) => { if (typeof img === 'string') img = await loadImg(img); return depthCanvas(preset, img.naturalWidth, img.naturalHeight, preset); };
  /* BACKDROP: the room (no props, no title) rendered once at time t, plus its own depth (the shader's depth view),
     split into a far layer and a near layer (depth above opts.near), then handed to GroundBackdrop. Cached. */
  async function backdrop(el, o = {}) {
    const t0 = performance.now(), B = root.GroundBackdrop, C = root.GroundCache;
    const bo = Object.assign({ scale: .5, near: .62, time: 6 }, o.backdrop || {});
    const tl = teamLight(o.team || {}, o);
    const key = 'bd-photo:pr3:' + [typeof o.img === 'string' ? o.img : 'img', o.preset, tl.light, tl.shade, bo.time, bo.near, bo.scale, o.grain, o.wash].join('|');
    let layers = null, cached = 'no';
    if (C && o.cache !== false) { const rec = C.mem.get(key) || await C.get(key); if (rec) { layers = B.unpack(rec); cached = 'yes'; } }
    if (!layers) {
      const host = document.createElement('div'); host.style.cssText = 'position:fixed;left:-4000px;top:0;width:1920px;height:1080px;overflow:hidden;pointer-events:none';
      document.body.appendChild(host);
      const room = await create(host, Object.assign({}, o, { props: [], title: null, still: true, intro: false, time: bo.time }));
      room.seek(bo.time);
      const W = room.canvas.width, H = room.canvas.height, full = mk(W, H); full.getContext('2d').drawImage(room.canvas, 0, 0);
      room.set('debugDepth', true);
      const dz = mk(W, H), dx = dz.getContext('2d'); dx.drawImage(room.canvas, 0, 0);
      room.destroy(); host.remove();
      // near = the room's front (depth above bo.near), soft edged
      const im = dx.getImageData(0, 0, W, H), d = im.data, lo = bo.near - .06, hi = bo.near + .06;
      for (let i = 0; i < d.length; i += 4) { const z = d[i] / 255, k = clamp((z - lo) / (hi - lo), 0, 1), v = k * k * (3 - 2 * k) * 255; d[i] = d[i + 1] = d[i + 2] = v; }
      dx.putImageData(im, 0, 0);
      layers = B.layersFrom(full, dz, bo.scale, 2);
      if (C && o.cache !== false) B.pack(layers).then(rec => { C.mem.set(key, rec); C.put(key, rec, false); });
    }
    const bd = B.create(el, Object.assign({ amp: 34 }, bo, { layers }));
    await bd.ready;
    bd.speed = { firstFrame: Math.round(performance.now()), buildMs: Math.round(performance.now() - t0), cached, mode: 'backdrop' };
    root.__gs = Object.assign({}, bd.speed);
    return bd;
  }

  root.photoRoom = { create, backdrop, depth, teamLight, preset: PRESET, depthCanvas: photoRoomDepth, ease: { easeOut, easeInOut, land } };
})(window);
