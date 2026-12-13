/* ground-stage.js: King Reggie UI/UX style, grounds. ONE shared 3D stage every ground plugs into (round 2 looks,
   approved 2026-12-04; consolidated and made fast in lib/grounds 2026-12-04). Read ../README.md (Grounds section) first.

   const st = await GroundStage.create(canvasOrEl, {
     ground: 'table' | 'paper' | 'wall' | 'cork' | 'mesh' | 'felt' | 'turf' | any registered plug-in,  team,  framing: 'menu' | 'hero',
     mode: 'surface' (the live 3D ground, default) | 'backdrop' (the same ground baked into soft drifting layers, see backdrop.js),
     groundOpts: {...}          passed to the plug-in (layout, word, wear, depth ...)
     sheets: [{ ground, team, opts, at:[px,py], size:[wPx,hPx], rot, delay }]   grounds that lie ON the ground (a paper sheet on a table)
     props:  [{ kind, at:[px,py], size:px, rot, finish, bend, curl, delay, pins, ... }]  lib parts on thin bent cards
     lights: [{ from:[px,py], to:[px,py] }]   light lines (glowing tubes) lying on the ground
     gobo: { draw(ctx, t, info), from: 'lamp' | 'top', k, size, fps, radius, angle, ambient (0..1 dims the room light) }   a pattern thrown by the spot light
                (window blinds, contour lines: gobos.js). The canvas colours tint the light; draw() runs at fps (15) with the
                scene clock. info = { S, R, team, toUV(px, py) menu pixel -> gobo canvas pixel (from 'top' only) }
     dof: true | {...lens options},  parallax: true,  static: false,  at: seconds (freezes the clock), width: 1920, height: 1080,
     driftFps: 30   how often the slow drift redraws once everything has landed (the pointer and the entrance always get every frame)
     drift: true    false = after the entrance nothing redraws until the pointer moves (fully on demand)
     preview: true  on a cold first load, show a quick low resolution ground first, then sharpen
     cache: true    keep built maps and prop pictures (memory + IndexedDB, GroundCache in cache.js)
     backdrop: { blur, drift, amp, pointer, wash, washAmount, darken, grain, scale, framing }   backdrop mode options (backdrop.js) })
   st.setFraming('hero'); st.replay(); await st.rebuild(newOpts); const canvas = st.still(); st.dispose();
   const bd = await st.toBackdrop(el, backdropOpts)   bakes the live stage into a backdrop, pauses the 3D; st.resume() brings it back
   st.stats() -> { firstFrame, fps, draws, cached, ... }      GroundStage.attachPins(st) real push pins (prop.pins)

   Positions are given in pixels of the 1920 x 1080 MENU framing (where the thing lands on screen in the menu view).

   A ground plug-in (plugins/*.js): { size: [w, d] world units, gens: ['gen/grounds-a.js', ...] (classic generator scripts it
     needs), async maps(team, opts, U, layout, THREE) -> { color canvas, height Float32Array (world units, geometry),
     detail Float32Array (px units, the normal map), rough, ccAmt, ccRough, sheen canvas, W, H, material, shadow, bounce,
     segments, fold(u, v) } }. Plug-ins run in a Web Worker (ground-worker.js) unless their options hold a function
     (a print callback), then on the page. Register more with GroundStage.register(name, plugin, url).

   Techniques and where they come from:
     clearcoat + clearcoat roughness map: https://threejs.org/examples/webgl_materials_physical_clearcoat.html
     sheen: https://threejs.org/examples/webgl_loader_gltf_sheen.html
     PCSS contact-hardening soft shadows and the PaperPost lens (lens.js, from the papercraft skill)
     contact shadows: the idea of drei ContactShadows, two blurred silhouettes per prop in the surface's shadow colour
     softbox environment through PMREMGenerator (the lacquer reflects real light strips)
     maps painted in a module Web Worker with OffscreenCanvas (https://developer.mozilla.org/docs/Web/API/OffscreenCanvas),
       sent back as ImageBitmaps (zero copy, uploaded without a canvas read back); shaders compiled with
       renderer.compileAsync (KHR_parallel_shader_compile) so the page never blocks on them */
import * as THREE from 'three';
import { enableSoftShadows, PaperPost } from './lens.js';
import { MAP_VERSION, mergeFrames, placeCamera as placeCam, makeLayout, makeU, finishMaps, keyOf, hasFunction } from './core.js';
import table from './plugins/table.js';
import paper from './plugins/paper.js';
import wall from './plugins/wall.js';
import cork from './plugins/cork.js';
import mesh from './plugins/mesh.js';
import felt from './plugins/felt.js';
import turf from './plugins/turf.js';

const BASE = new URL('./', import.meta.url).href;
const now = () => performance.now();

/* ------------------------------------------------------------------ classic scripts this lib needs (loaded once) */
const scripts = {};
function loadScript(rel) {
  const url = new URL(rel, BASE).href;
  return scripts[url] || (scripts[url] = new Promise((res, rej) => { const s = document.createElement('script'); s.src = url; s.onload = res; s.onerror = rej; document.head.appendChild(s); }));
}
const libReady = Promise.all([loadScript('cache.js'), loadScript('backdrop.js')]);

/* ------------------------------------------------------------------ helpers (U) */
const U = makeU(THREE, (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, () => window.ground);
/* fonts for pictures (SVG images and html-to-image do not see page fonts): the Google Fonts CSS, latin subsets, inlined.
   Kept in the cache, so a later visit does not fetch every font file again. */
U._fontCSS = null;
U.fontCSS = async function () {
  if (U._fontCSS) return U._fontCSS;
  const link = document.querySelector('link[href*="fonts.googleapis.com/css2"]'); if (!link) return (U._fontCSS = '');
  U._fontCSS = (async () => {
    await libReady; const key = 'fontcss:' + link.href, hit = await GroundCache.get(key); if (hit) return hit;
    const css = await (await fetch(link.href)).text();
    const blocks = css.split('/* ').filter(b => b.startsWith('latin */')).map(b => b.slice(9));
    const out = await Promise.all(blocks.map(async b => { const m = b.match(/url\((https:[^)]+)\)/); if (!m) return b;
      const blob = await (await fetch(m[1])).blob(); const du = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
      return b.replace(m[1], du); }));
    const all = out.join('\n'); GroundCache.put(key, all, false); return all;
  })();
  return U._fontCSS;
};
/* the latin font files the page uses (for the worker, which loads them itself) */
let fontListP = null;
function fontList() {
  return fontListP || (fontListP = (async () => {
    const link = document.querySelector('link[href*="fonts.googleapis.com/css2"]'); if (!link) return [];
    const css = await (await fetch(link.href)).text();
    return css.split('/* ').filter(b => b.startsWith('latin */')).map(b => {
      const g = re => (b.match(re) || [])[1];
      return { family: g(/font-family:\s*'([^']+)'/), style: g(/font-style:\s*(\w+)/) || 'normal', weight: g(/font-weight:\s*(\d+)/) || '400', url: g(/url\((https:[^)]+)\)/) };
    }).filter(f => f.family && f.url);
  })().catch(() => []));
}

/* ------------------------------------------------------------------ the map workers (a small pool, made on first use) */
let NO_WORKER = false;
const POOL = [], MAXW = Math.max(1, Math.min(3, (navigator.hardwareConcurrency || 4) - 1));
let jobId = 0;
function worker() {
  let w = POOL.find(p => p.jobs === 0);
  if (!w && POOL.length < MAXW) {
    w = { w: new Worker(new URL('./ground-worker.js', import.meta.url), { type: 'module' }), jobs: 0, cbs: new Map() };
    w.w.onmessage = e => { const cb = w.cbs.get(e.data.id); if (cb) cb(e.data); };
    w.w.onerror = e => { for (const cb of w.cbs.values()) cb({ error: 'worker failed: ' + (e.message || 'load error') }); };
    POOL.push(w);
  }
  return w || POOL.reduce((a, b) => (a.jobs <= b.jobs ? a : b));
}
/* warm two workers the moment this file loads (three, the generators, the fonts), while the page is still loading
   its own fonts and logos: the first ground then starts painting at once */
function warmWorkers() {
  if (typeof Worker === 'undefined' || NO_WORKER) return;
  try {
  const gens = ['gen/grounds-a.js', 'gen/cork.js', 'gen/grounds-b.js'];
  for (let i = 0; i < Math.min(2, MAXW); i++) {
    const w = worker(); w.jobs++;
    fontList().then(fonts => { w.w.postMessage({ warm: true, gens, fonts, base: BASE, plugins: Object.values(PLUGINS).map(p => p.url).filter(Boolean) }); w.jobs--; });
  }
  } catch (e) { NO_WORKER = true; console.warn('workers blocked here, grounds paint on the page', e); }
}
/* anything structured clone cannot carry (page canvases, images) becomes an ImageBitmap; DOM and functions are left out */
async function portable(v, d = 0) {
  if (v == null || typeof v !== 'object') return typeof v === 'function' ? undefined : v;
  if (d > 6) return undefined;
  if (v instanceof HTMLCanvasElement || v instanceof HTMLImageElement || v instanceof ImageBitmap) return createImageBitmap(v);
  if (ArrayBuffer.isView(v) || v instanceof Blob) return v;
  if (v instanceof Element) return undefined;
  if (Array.isArray(v)) return Promise.all(v.map(x => portable(x, d + 1)));
  const o = {}; for (const k in v) { if (k === 'logoImg') continue; const p = await portable(v[k], d + 1); if (p !== undefined) o[k] = p; }
  return o;
}
async function inWorker(name, team, opts, layoutInfo, wantBlobs) {
  const pl = PLUGINS[name], w = worker(), id = ++jobId;
  w.jobs++;   // counted now, so a second job picks another worker
  const [t, o, fonts] = await Promise.all([portable(team), portable(opts), fontList()]);
  if (team.logoImg) t.logoBitmap = await createImageBitmap(team.logoImg);
  return new Promise((res, rej) => {
    let built = null;
    w.cbs.set(id, m => {
      if (m.error) { w.jobs--; w.cbs.delete(id); rej(new Error(m.error)); return; }
      if (m.built) { built = m.built; if (!wantBlobs) { w.jobs--; w.cbs.delete(id); } res(built); return; }
      if (m.blobs) { w.jobs--; w.cbs.delete(id); built.blobs = m.blobs; if (built.onBlobs) built.onBlobs(m.blobs); }
    });
    w.w.postMessage({ id, url: pl.url, team: t, opts: o, layout: layoutInfo, fonts, gens: pl.gens || [], base: BASE, blobs: wantBlobs });
  });
}
/* the same job on the page (a plug-in with a print callback) */
async function onPage(name, team, opts, st) {
  const pl = PLUGINS[name];
  await Promise.all((pl.gens || []).map(loadScript));
  const t0 = now(), m = await pl.maps(team, opts, U, st, THREE), t1 = now();
  const b = await finishMaps(THREE, m, pl, opts, U), canv = b.img; b.img = {};
  const bmo = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
  for (const k in canv) b.img[k] = await createImageBitmap(canv[k], bmo);
  b.ms = { paint: Math.round(t1 - t0), finish: Math.round(now() - t1) }; b.onPage = true; b.canv = canv; b.norKeep = b.geo.nor;
  return b;
}

/* built maps -> a cache record (PNG images, the height grid, normals as 16 bit) and back */
async function toRecord(b) {
  let blobs = b.blobs;
  if (!blobs && b.canv) { blobs = {}; for (const k in b.canv) blobs[k] = await new Promise(r => b.canv[k].toBlob(r, 'image/png')); }
  if (!blobs) blobs = await new Promise(r => { b.onBlobs = r; });
  const n = b.norKeep, nor = new Int16Array(n.length); for (let i = 0; i < n.length; i++) nor[i] = Math.round(n[i] * 32767);
  return { v: MAP_VERSION, W: b.W, H: b.H, size: b.size, segs: b.segs, material: b.material, normalScale: b.normalScale, ccAmt: b.ccAmt, ccRough: b.ccRough,
    shadow: b.shadow, bounce: b.bounce, hgrid: b.hgrid, nor, blobs };
}
async function fromRecord(r) {
  const bmo = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' }, img = {};
  await Promise.all(Object.keys(r.blobs).map(async k => { img[k] = await createImageBitmap(r.blobs[k], bmo); }));
  const nor = new Float32Array(r.nor.length); for (let i = 0; i < nor.length; i++) nor[i] = r.nor[i] / 32767;
  return Object.assign({}, r, { img, geo: null, nor, fromCache: true });
}

/* ------------------------------------------------------------------ props: lib parts -> canvases */
async function svgToCanvas(svg, widthPx, scale = 2) {
  const css = await U.fontCSS();
  if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  svg = svg.replace(/<svg([^>]*)>/, m => m + `<style>${css}</style>`);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  await img.decode();
  const ar = img.naturalHeight / img.naturalWidth || 1, c = U.canvas(Math.round(widthPx * scale), Math.round(widthPx * scale * ar));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
}
/* an SVG string (dev emblems) -> canvas, with the page's Google fonts inlined so its words keep their face */
export async function svgCanvas(svg, px, scale = 2) {
  const css = await U.fontCSS();
  if (!/xmlns=/.test(svg)) svg = svg.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"');
  svg = svg.replace(/<svg([^>]*)>/, m => m + `<style>${css}</style>`);
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg); await img.decode();
  const c = U.canvas(Math.round(px * scale), Math.round(px * scale * (img.naturalHeight / img.naturalWidth || 1)));
  c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); return c;
}
/* DOM parts (polaroid, sticker) via html-to-image; their own painted cast shadows are switched off (the stage casts real ones) */
async function domToCanvas(el, scale = 2) {
  let host = document.getElementById('gs-host');
  if (!host) { host = document.createElement('div'); host.id = 'gs-host'; host.style.cssText = 'position:fixed;left:-6000px;top:0;width:2000px;height:2000px;pointer-events:none';
    const s = document.createElement('style'); s.textContent = '#gs-host .pl-cast,#gs-host .pl-pin .sh{display:none!important}#gs-host .st-body{filter:none!important}#gs-host .pl-clip{filter:none!important}';
    document.head.appendChild(s); document.body.appendChild(host); }
  const wrap = document.createElement('div'); wrap.style.cssText = 'position:absolute;left:60px;top:60px'; host.appendChild(wrap);
  el.style.position = el.style.position || 'relative'; wrap.appendChild(el);
  if (el.ready) await el.ready;
  await new Promise(r => requestAnimationFrame(() => r()));
  const isSt = el.classList.contains('st');
  if (isSt) { el.style.left = '0px'; el.style.top = '0px'; el.style.transform = 'none'; }
  const pad = 40, w = el.offsetWidth, h = el.offsetHeight;
  wrap.style.width = (w + 2 * pad) + 'px'; wrap.style.height = (h + 2 * pad) + 'px'; wrap.style.padding = pad + 'px'; el.style.position = 'relative';
  if (isSt) el.style.position = 'absolute', el.style.left = pad + 'px', el.style.top = pad + 'px';
  const c = await window.htmlToImage.toCanvas(wrap, { pixelRatio: scale, fontEmbedCSS: await U.fontCSS(), width: w + 2 * pad, height: h + 2 * pad, style: { left: '0', top: '0' } });
  host.removeChild(wrap);
  return trim(c);
}
/* crop a canvas to its alpha bounds (+ a small margin) */
function trim(c) {
  const x = c.getContext('2d'), d = x.getImageData(0, 0, c.width, c.height).data; let x0 = c.width, y0 = c.height, x1 = 0, y1 = 0;
  for (let y = 0; y < c.height; y++) for (let X = 0; X < c.width; X++) if (d[(y * c.width + X) * 4 + 3] > 8) { if (X < x0) x0 = X; if (X > x1) x1 = X; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 <= x0) return c; const m = 6; x0 = Math.max(0, x0 - m); y0 = Math.max(0, y0 - m); x1 = Math.min(c.width - 1, x1 + m); y1 = Math.min(c.height - 1, y1 + m);
  const o = U.canvas(x1 - x0 + 1, y1 - y0 + 1); o.getContext('2d').drawImage(c, -x0, -y0); return o;
}
const stripShadow = {
  helmet: s => s.replace(/<feMergeNode in="shadow2"\/><feMergeNode in="shadow"\/>/g, ''),
  pennant: s => s.replace(/<feMergeNode in="shadow"\/><feMergeNode in="contact"\/>/g, ''),
};
async function rasterPropRaw(p) {
  if (p.canvas) return p.canvas;
  if (p.draw) { const c = U.canvas(p.px[0], p.px[1]); await p.draw(c.getContext('2d'), c.width, c.height); return c; }
  if (p.kind === 'helmet') return trim(await svgToCanvas(stripShadow.helmet(window.helmet(p.team, Object.assign({ size: 600 }, p.opts))), 600, 1.4));
  if (p.kind === 'pennant') return trim(await svgToCanvas(stripShadow.pennant(window.pennant(p.team, Object.assign({ size: 900 }, p.opts))), 900, 1.4));
  if (p.kind === 'polaroid') { const el = window.polaroid(Object.assign({ tilt: 0, hold: 'none', width: 300 }, p.opts)); return domToCanvas(el, 2); }
  if (p.kind === 'sticker') { const el = window.sticker(p.src, Object.assign({ size: 220, tilt: 0 }, p.opts)); return domToCanvas(el, 2); }
  throw new Error('unknown prop ' + p.kind);
}
/* the slow kinds (SVG with inlined fonts, html-to-image) are cached as pictures */
async function rasterProp(p, useCache, stat) {
  if (p.canvas || p.draw || !useCache) return rasterPropRaw(p);
  await libReady;
  const key = 'prop:' + MAP_VERSION + ':' + keyOf({ kind: p.kind, team: p.team, opts: p.opts, src: p.src });
  const m = GroundCache.mem.get(key); if (m) { stat.hit++; return m; }
  const rec = await GroundCache.get(key);
  if (rec) { const bm = await createImageBitmap(rec); const c = U.canvas(bm.width, bm.height); c.getContext('2d').drawImage(bm, 0, 0); GroundCache.mem.set(key, c); stat.hit++; return c; }
  const c = await rasterPropRaw(p); GroundCache.mem.set(key, c); stat.miss++;
  c.toBlob(b => b && GroundCache.put(key, b, false), 'image/png');
  return c;
}

/* ------------------------------------------------------------------ motion (every move is a function of the clock) */
const ease = { outCubic: t => 1 - Math.pow(1 - Math.min(1, Math.max(0, t)), 3), inOut: t => { t = Math.min(1, Math.max(0, t)); return t * t * (3 - 2 * t); } };
/* fall with gravity, one bounce sized by the material (paper 3 to 5%, vinyl and foam 15 to 25%), a small second tap */
function dropY(t, H0, b) {
  const ta = .34, tb = .2, tc = .12; if (t <= 0) return H0;
  if (t < ta) { const k = t / ta; return H0 * (1 - k * k); }
  if (t < ta + tb) return H0 * b * Math.sin(Math.PI * (t - ta) / tb);
  if (t < ta + tb + tc) return H0 * b * .22 * Math.sin(Math.PI * (t - ta - tb) / tc);
  return 0;
}
const BOUNCE = { paper: .04, card: .04, gloss: .07, vinyl: .18, felt: .05, matte: .05 };
const placeCamera = (cam, f, aspect, yaw, dPitch, dolly) => placeCam(THREE, cam, f, aspect, yaw, dPitch, dolly);

/* ------------------------------------------------------------------ the environment: a dark studio with softbox strips */
function studioEnv(renderer, o = {}) {
  const s = new THREE.Scene();
  s.add(new THREE.Mesh(new THREE.BoxGeometry(100, 100, 100), new THREE.MeshBasicMaterial({ color: o.room || 0x0b0a09, side: THREE.BackSide })));
  const strip = (w, h, x, y, z, k, col = 0xffffff) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(col).multiplyScalar(k), side: THREE.DoubleSide }));
    m.position.set(x, y, z); m.lookAt(0, 0, 0); s.add(m); };
  strip(70, 2.2, 0, 34, -32, o.k || 7, 0xfff4e6);
  strip(60, 1.4, -6, 22, -44, (o.k || 7) * .6, 0xffffff);
  strip(1.2, 30, -40, 30, -18, (o.k || 7) * .35, 0xfff0dc);
  strip(26, 18, -26, 44, 10, .22, 0xffe3c0);      // the big warm lamp up left (soft fill in the reflections)
  strip(30, 10, 34, 18, 26, .5, 0xc8d8ff);         // a cool bounce from the right
  const pm = new THREE.PMREMGenerator(renderer), rt = pm.fromScene(s, .02); pm.dispose(); return rt.texture;
}

/* ------------------------------------------------------------------ one renderer per canvas (rebuilds reuse it) */
const RENDERERS = new WeakMap();
function rendererFor(canvas, W, H) {
  let r = RENDERERS.get(canvas);
  if (!r) { r = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: 'high-performance' }); RENDERERS.set(canvas, r); }
  r.setPixelRatio(1); r.setSize(W, H, false);   // the stage draws at its own 1920 x 1080 whatever the screen's pixel ratio
  r.shadowMap.enabled = true; r.shadowMap.type = THREE.BasicShadowMap;
  return r;
}

/* ------------------------------------------------------------------ the stage */
const PLUGINS = {};
class Stage {
  constructor(canvas, o) { this.canvas = canvas; this.o = o; this.t0 = now(); this.ptr = { x: 0, y: 0 }; this.par = { x: 0, y: 0 };
    this.st = { start: now(), marks: {}, draws: 0, frames: 0, fps: 0, fpsT: now(), cache: { hit: 0, miss: 0 }, propCache: { hit: 0, miss: 0 } }; }
  mark(k) { if (this.st.marks[k] == null) this.st.marks[k] = Math.round(now()); window.__gs = this.stats(); }
  async init() {
    const o = this.o, W = o.width || 1920, H = o.height || 1080;
    const r = this.renderer = rendererFor(this.canvas, W, H);
    r.shadowMap.autoUpdate = false; r.shadowMap.needsUpdate = true;
    this.W = W; this.H = H;
    this.scene = new THREE.Scene(); this.scene.background = new THREE.Color(0x050403);
    this.camera = new THREE.PerspectiveCamera(26, W / H, 1, 1000);
    this.FR = mergeFrames(o.frames);
    this.layout = makeLayout(THREE, W, H, o.frames); this.layoutCam = this.layout.layoutCam;
    this.world = new THREE.Group(); this.scene.add(this.world);
    // the lamp: a warm key with contact hardening soft shadows, a spot for the hot spot and its falloff, a cool fill, the room
    const key = this.key = new THREE.DirectionalLight(0xfff0dc, 1.6);
    key.castShadow = true; const sc = key.shadow.camera; sc.left = -150; sc.right = 150; sc.top = 110; sc.bottom = -110; sc.near = 40; sc.far = 420;
    key.shadow.mapSize.set(4096, 4096); key.shadow.bias = -0.0006; key.shadow.normalBias = .05;
    this.scene.add(key, key.target);
    enableSoftShadows(key, { softness: .06, maxPenumbra: 3.2, minPenumbra: .04, sheet: .2 });
    const spot = this.spot = new THREE.SpotLight(0xffe9cf, 0, 0, .46, 1, 0); this.scene.add(spot, spot.target);
    spot.castShadow = true; spot.shadow.mapSize.set(2048, 2048); spot.shadow.bias = -0.0004; spot.shadow.normalBias = .05; spot.shadow.camera.near = 60; spot.shadow.camera.far = 600;
    if (o.gobo) this.setGobo(o.gobo);
    this.fill = new THREE.DirectionalLight(0xc4d6ff, .35); this.fill.position.set(140, 90, 120); this.scene.add(this.fill);
    this.hemi = new THREE.HemisphereLight(0xfff1de, 0x202020, .22); this.scene.add(this.hemi);
    this.scene.environment = studioEnv(r, o.env); this.scene.environmentIntensity = 1;
    this.post = new PaperPost(r, this.scene, this.camera, Object.assign({ exposure: 1, contrast: 1.06, saturation: 1.02, tint: [1.01, 1, .985], greenDesat: 0, hazeAmount: 0,
      vignette: .38, vignetteColor: '#050302', grain: .022, grainSize: 1.15, chroma: .7, falloff: .1, falloffTint: .05, ao: 1.1, aoRadius: 2.2, aoBias: .06,
      edgeLine: .18, sharpen: .25, highlightBoost: .45 }, typeof o.dof === 'object' ? o.dof : {}));
    this.post.setSize(W, H);
    if (o.parallax !== false && !o.static) { this._pm = e => { const b = this.canvas.getBoundingClientRect();
        this.ptr.x = ((e.clientX - b.left) / b.width) * 2 - 1; this.ptr.y = ((e.clientY - b.top) / b.height) * 2 - 1; };
      this._pl = () => { this.ptr.x = 0; this.ptr.y = 0; };
      this.canvas.addEventListener('pointermove', this._pm); this.canvas.addEventListener('pointerleave', this._pl); }
    this.setFraming(o.framing || 'menu', true);
    await this.build(true);
    if (!this._looping) { this._looping = true; this.startLoop(); }
    return this;
  }
  /* pixel in the menu framing -> a point on the table (y = 0); screen px per world unit at a table point (menu framing) */
  toWorld(px, py) { return this.layout.toWorld(px, py); }
  pxPerUnit(p) { return this.layout.pxPerUnit(p); }

  /* ---------- maps: memory cache, then IndexedDB, then a worker (a quick preview first on a cold load) */
  layoutInfo() { return { W: this.W, H: this.H, frames: this.o.frames || null }; }
  async maps(name, team, opts, onPreview) {
    await libReady;
    const pl = PLUGINS[name], useCache = this.o.cache !== false;
    const key = 'map:' + MAP_VERSION + ':' + name + ':' + keyOf({ team, opts, frames: pl.usesLayout ? this.o.frames || null : null, W: this.W, H: this.H });
    if (useCache) {
      const m = GroundCache.mem.get(key); if (m) { this.st.cache.hit++; return m; }
      const rec = await GroundCache.get(key);
      if (rec && rec.v === MAP_VERSION) { const b = await fromRecord(rec); GroundCache.mem.set(key, b); this.st.cache.hit++; return b; }
    }
    this.st.cache.miss++;
    const page = hasFunction(opts) || this.o.worker === false || NO_WORKER;
    // if a browser or sandbox blocks workers, paint on the page instead: slower, never blank
    const job = page ? onPage(name, team, opts, this) : Promise.resolve().then(() => inWorker(name, team, opts, this.layoutInfo(), useCache)).catch(e => { NO_WORKER = true; console.warn('worker failed, painting on the page', e); return onPage(name, team, opts, this); });
    if (onPreview && !page && this.o.preview !== false && pl.preview !== false) {
      // a quick low resolution copy on a second worker: the ground shows while the real one paints
      const pv = inWorker(name, team, Object.assign({}, opts, { res: (opts.res || 1) * .25 }), this.layoutInfo(), false).catch(() => null);
      const first = await Promise.race([job.then(b => ({ b })), pv.then(b => ({ pv: b }))]);
      if (first.pv) { this.mark('previewMaps'); onPreview(first.pv); }
    }
    const b = await job;
    if (useCache) { GroundCache.mem.set(key, b); trimMem(); toRecord(b).then(rec => { this.mark('cacheRecord'); return GroundCache.put(key, rec); }).then(() => this.mark('cacheSaved')).catch(e => console.warn('ground cache', e)); }
    return b;
  }

  async build(first) {
    const o = this.o; this.disposeWorld(); this.props = []; this.sheets = []; this.lines = []; this.groundInfo = null;
    const team = o.team, myBuild = this.buildId = (this.buildId || 0) + 1;
    // prop pictures start now, on the page, while the worker paints the ground
    const pc = this.st.propCache, useCache = o.cache !== false;
    const rasters = (o.props || []).map(p => rasterProp(p, useCache, pc).catch(e => { console.warn('prop', e); return null; }));
    let shown = false;
    const showGround = async (b, preview) => {
      if (myBuild !== this.buildId) return;
      const old = this.groundInfo;
      const g = this.surfaceFrom(b, PLUGINS[o.ground], o.groundOpts || {}, null);
      g.preview = preview;
      if (old) { this.world.remove(old.mesh); disposeMesh(old.mesh); }
      this.groundInfo = g;
      const sh = g.shadow || '#1a1208';
      this.shadowCol = sh;
      this.hemi.groundColor = new THREE.Color(g.bounce || sh);
      Object.assign(this.post.o, { aoTint: U.mixHex(sh, '#ffffff', .18), shadowTint: sh }); this.post.apply();
      if (g.extras) g.extras(this);
      if (old) this.reseat();
      if (!shown) { shown = true; await this.firstFrame(); }
      this.dirty = true;
    };
    const gb = await this.maps(o.ground, team, o.groundOpts || {}, first ? b => showGround(b, true) : null);
    this.mark('groundMaps'); this.st.groundMs = gb.ms || null; this.st.fromCache = !!gb.fromCache || this.st.cache.miss === 0;
    await showGround(gb, false);
    if (myBuild !== this.buildId) return;
    this.mark('groundFull');
    // sheets lying on it
    const sheetMaps = (o.sheets || []).map(s => {
      const at = this.toWorld(...s.at), ppu = this.pxPerUnit(at);
      const opts = Object.assign({}, s.opts, { size: [s.size[0] / ppu, s.size[1] / ppu] });
      return this.maps(s.ground, s.team || team, opts).then(b => ({ s, b, at, opts }));
    });
    for (const sm of await Promise.all(sheetMaps)) {
      const { s, b, at, opts } = sm;
      const info = this.surfaceFrom(b, PLUGINS[s.ground], opts, s);
      info.mesh.position.set(at.x, s.y ?? .14, at.z); info.mesh.rotation.y = THREE.MathUtils.degToRad(-(s.rot || 0));
      info.delay = (s.delay ?? .1) + this.lateBy(); info.home = info.mesh.position.clone(); this.sheets.push(info);
    }
    for (const L of (o.lights || [])) this.lightLine(L);
    const cs = await Promise.all(rasters);
    if (myBuild !== this.buildId) return;
    const late = this.lateBy();
    (o.props || []).forEach((p, i) => { if (cs[i]) this.prop(p, cs[i], late); });
    this.mark('props');
    // the props' shaders compile off the page too, then everything is in
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    this.dirty = true; this.settleUntil = Math.max(this.settleUntil || 0, (now() - this.t0) / 1000 + 1.4);
    if (this.o.static) { this.renderer.shadowMap.needsUpdate = true; this.frame(); this.renderer.shadowMap.needsUpdate = true; this.frame(); }
    this.mark('built');
    if (this.o.onBuilt) this.o.onBuilt(this);
  }
  /* how late a part arrives after the entrance started: it drops in from then, keeping its own stagger */
  lateBy() { if (this.o.at != null || this.o.static) return 0; const t = (now() - this.t0) / 1000; return t > .25 ? t - .1 : 0; }
  async firstFrame() {
    this.mark('compileStart');
    await this.renderer.compileAsync(this.scene, this.camera).catch(() => {});
    this.t0 = now(); this._lt = 0; this.renderer.shadowMap.needsUpdate = true; this.frame(); this.st.draws++;
    this.mark('firstFrame');
    if (!this._looping) { this._looping = true; this.startLoop(); }
    if (this.o.onFirstFrame) this.o.onFirstFrame(this);
  }

  /* built maps -> MeshPhysicalMaterial on a displaced plane (the round 2 surface, unchanged) */
  surfaceFrom(b, plugin, opts, sheet) {
    const size = opts.size || plugin.size || b.size, [sx, sz] = b.segs;
    let geo;
    if (b.geo) {
      geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(b.geo.pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(b.geo.nor, 3));
      geo.setAttribute('uv', new THREE.BufferAttribute(b.geo.uv, 2)); geo.setIndex(new THREE.BufferAttribute(b.geo.index, 1));
    } else {   // from the cache: the plane again, heights and normals from the record
      geo = new THREE.PlaneGeometry(size[0], size[1], sx, sz); geo.rotateX(-Math.PI / 2);
      const pos = geo.attributes.position; for (let i = 0; i < pos.count; i++) pos.setY(i, b.hgrid[i]);
      geo.setAttribute('normal', new THREE.BufferAttribute(b.nor, 3));
    }
    const aniso = this.renderer.capabilities.getMaxAnisotropy();
    const tex = (bm, srgb, an = aniso) => { const t = new THREE.Texture(bm); t.flipY = false; t.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.anisotropy = an; t.needsUpdate = true; return t; };
    const mp = Object.assign({ roughness: 1, metalness: 0 }, revive(b.material));
    mp.map = tex(b.img.color, true);
    if (b.img.normal) { mp.normalMap = tex(b.img.normal); mp.normalScale = new THREE.Vector2(b.normalScale || 1, b.normalScale || 1); }
    if (b.img.rough) mp.roughnessMap = tex(b.img.rough);
    if (b.img.cc) { const cc = tex(b.img.cc); if (b.ccAmt) mp.clearcoatMap = cc; if (b.ccRough) mp.clearcoatRoughnessMap = cc; }
    if (b.img.sheen) mp.sheenColorMap = tex(b.img.sheen, true, 1);
    const mat = new THREE.MeshPhysicalMaterial(mp);
    const mesh = new THREE.Mesh(geo, mat); mesh.receiveShadow = true; mesh.castShadow = !!sheet;
    this.world.add(mesh);
    const hg = b.hgrid;
    return { mesh, size, shadow: b.shadow, bounce: b.bounce, sample: (x, z) => { // world height at a world point (bilinear on the plane's own vertices)
      mesh.updateMatrixWorld(true); const p = mesh.worldToLocal(new THREE.Vector3(x, 0, z)), u = p.x / size[0] + .5, v = .5 - p.z / size[1];
      if (u < 0 || u > 1 || v < 0 || v > 1) return null;
      const X = u * sx, Y = (1 - v) * sz, x0 = Math.min(sx - 1, Math.floor(X)), y0 = Math.min(sz - 1, Math.floor(Y)), fx = X - x0, fy = Y - y0, r = sx + 1, i = y0 * r + x0;
      return mesh.position.y + (hg[i] * (1 - fx) + hg[i + 1] * fx) * (1 - fy) + (hg[i + r] * (1 - fx) + hg[i + r + 1] * fx) * fy; } };
  }
  heightAt(x, z) { return this.surfaceAt(x, z).h; }
  /* what a point rests on: the height and the surface (its shadow colour) */
  surfaceAt(x, z) { let h = this.groundInfo.sample(x, z) ?? 0, on = this.groundInfo; for (const s of this.sheets) { const v = s.sample(x, z); if (v != null && v >= h) { h = v; on = s; } } return { h, on }; }

  /* a lib part on a thin card: soft shadow from the key, a contact shadow tinted by the ground, settle in on the clock */
  prop(p, c, late = 0) {
    const at = this.toWorld(...p.at), ppu = this.pxPerUnit(at), w = p.size / ppu, h = w * c.height / c.width, under = this.surfaceAt(at.x, at.z);
    const fin = p.finish || 'paper';
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    const geo = new THREE.PlaneGeometry(w, h, 24, 24); geo.rotateX(-Math.PI / 2);
    // bend: a gentle bow across the card plus a lifted corner (curl), so the light runs across it
    const pa = geo.attributes.position, bend = p.bend ?? .004, curl = p.curl ?? 0;
    for (let i = 0; i < pa.count; i++) { const x = pa.getX(i) / (w / 2), z = pa.getZ(i) / (h / 2);
      pa.setY(i, bend * w * (x * x) * .5 + curl * w * Math.pow(Math.max(0, (x + z) / 2), 3)); }
    geo.computeVertexNormals();
    const look = {
      paper: { roughness: .82, sheen: .35, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff3dc) },
      card: { roughness: .78, sheen: .3, sheenRoughness: .7, sheenColor: new THREE.Color(0xfff3dc) },
      gloss: { roughness: .35, clearcoat: 1, clearcoatRoughness: .07 },
      vinyl: { roughness: .4, clearcoat: .8, clearcoatRoughness: .12 },
      matte: { roughness: .7 },
      felt: { roughness: 1, sheen: 1, sheenRoughness: .45, sheenColor: new THREE.Color(0xffffff) },
    }[fin];
    const mat = new THREE.MeshPhysicalMaterial(Object.assign({ map: tex, alphaTest: .5, alphaToCoverage: true, side: THREE.DoubleSide, envMapIntensity: .6 }, look));
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = true; mesh.receiveShadow = true;
    // contact shadows: the silhouette blurred twice (a tight dark core where it touches, a wide soft skirt), the world's shadow colour
    const contact = (blurU, k) => { const pad = Math.ceil(blurU * ppu * 3), cv = U.canvas(Math.round((w * ppu + pad * 2)), Math.round((h * ppu + pad * 2)));
      const x = cv.getContext('2d'); x.filter = `blur(${blurU * ppu}px)`; x.drawImage(c, pad, pad, w * ppu, h * ppu);
      const t = new THREE.CanvasTexture(cv); const g2 = new THREE.PlaneGeometry(w + pad * 2 / ppu, h + pad * 2 / ppu); g2.rotateX(-Math.PI / 2);
      const m2 = new THREE.MeshBasicMaterial({ color: new THREE.Color(under.on.shadow || this.shadowCol), map: t, transparent: true, depthWrite: false, opacity: k });
      x.globalCompositeOperation = 'source-in'; x.filter = 'none'; x.fillStyle = '#fff'; x.fillRect(0, 0, cv.width, cv.height); t.needsUpdate = true;
      const d = new THREE.Mesh(g2, m2); d.renderOrder = 2; return d; };
    const tight = contact(.25, .55), wide = contact(1.6, .32);
    const grp = new THREE.Group(); grp.add(mesh);
    const P = { p, grp, mesh, tight, wide, at, w, h, rot: THREE.MathUtils.degToRad(-(p.rot || 0)), delay: (p.delay ?? .4) + late, bounce: BOUNCE[fin] ?? .05 };
    grp.rotation.y = P.rot;
    [tight, wide].forEach(d => { d.rotation.y = grp.rotation.y; this.world.add(d); });
    this.world.add(grp);
    this.seat(P);
    this.props.push(P);
  }
  /* lift: how far the card stands off the surface: sets the soft shadow's offset and width */
  seat(P) {
    const { at, w, h, p } = P; let base = this.surfaceAt(at.x, at.z).h;
    for (const [dx, dz] of [[-.5, -.5], [.5, -.5], [-.5, .5], [.5, .5], [0, 0]]) base = Math.max(base, this.heightAt(at.x + dx * w, at.z + dz * h));
    P.grp.position.set(at.x, base + .12 + (p.lift ?? .45), at.z); P.home = P.grp.position.clone();
    P.tight.position.set(at.x, base + .015, at.z); P.wide.position.set(at.x, base + .015, at.z);
  }
  reseat() { for (const P of this.props) this.seat(P); for (const g of this.lines) if (g.userData.mid) { const m = g.userData.mid; g.position.y = this.heightAt(m.x, m.z) + g.userData.r + .1; } }
  /* a light line: a glowing tube lying on the ground plus the pool of light it throws on the lacquer */
  lightLine(L) {
    const a = this.toWorld(...L.from), b = this.toWorld(...L.to), len = a.distanceTo(b), mid = a.clone().add(b).multiplyScalar(.5);
    const ang = Math.atan2(b.z - a.z, b.x - a.x), r = L.radius || .32;
    const tube = new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 6, 16), new THREE.MeshBasicMaterial({ color: new THREE.Color(L.color || 0xfff6ea).multiplyScalar(L.power || 7) }));
    tube.rotation.z = Math.PI / 2; const g = new THREE.Group(); g.add(tube); g.position.set(mid.x, this.heightAt(mid.x, mid.z) + r + .1, mid.z); g.rotation.y = -ang;
    const gc = U.canvas(64, 256), gx = gc.getContext('2d'), gr = gx.createLinearGradient(0, 0, 0, 256);
    gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(.5, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); gx.fillStyle = gr; gx.fillRect(0, 0, 64, 256);
    const gt = new THREE.CanvasTexture(gc);
    const pool = new THREE.Mesh(new THREE.PlaneGeometry(len + 6, L.glow || 9).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: gt, color: new THREE.Color(L.color || 0xfff1e0).multiplyScalar(L.glowK || .12), transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
    pool.position.set(0, -r + .35, 0); pool.rotation.y = 0; g.add(pool);
    g.userData = { mid, r, light: true };
    tube.castShadow = false; this.world.add(g); this.lines.push(g);
  }

  /* GOBO: a canvas pattern on the spot light (three SpotLight.map). 'lamp' throws it from the key lamp's direction
     (blinds rake across the relief), 'top' from straight above, so the canvas lies flat on the ground and toUV maps a
     menu pixel to it (contours over data). The light stays put while a gobo is on; only the pattern moves. */
  setGobo(g) {
    const S = g.size || 1024, c = U.canvas(S, S), tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    this.spot.map = tex; this.spot.color.set(0xffffff); this.spot.penumbra = g.penumbra ?? .2;
    if (g.from === 'top') this.spot.shadow.camera.up.set(0, 0, -1);
    this.gobo = { g, c, x: c.getContext('2d'), tex, slot: -1, S };
  }
  poseGobo(t, up, T, kd) {
    const G = this.gobo, g = G.g, sp = this.spot;
    if (g.from === 'top') { const R = g.radius || 150, h = g.height || 330; G.R = R;
      sp.position.set(T.x, h, T.z); sp.target.position.set(T.x, 0, T.z); sp.angle = Math.atan(R / h); }
    else { const hot = new THREE.Vector3(T.x + (g.at ? g.at[0] : -10), 0, T.z + (g.at ? g.at[1] : -6));
      sp.position.copy(hot).addScaledVector(kd, 260); sp.target.position.copy(hot); sp.angle = g.angle || .5; }
    sp.target.updateMatrixWorld(); sp.intensity = (g.k ?? 5) * up;
    if (g.ambient != null) { this.scene.environmentIntensity = up * g.ambient; this.hemi.intensity = .22 * g.ambient; this.fill.intensity = .35 * g.ambient; }
    const fps = g.fps || 15, slot = Math.floor(t * fps);
    if (slot === G.slot) return; G.slot = slot;
    if (!G.info) G.info = { S: G.S, R: G.R, team: this.o.team, toUV: (px, py) => { const p = this.toWorld(px, py), R = G.R || 150;
      return [((p.x - T.x) / (2 * R) + .5) * G.S, ((p.z - T.z) / (2 * R) + .5) * G.S]; } };
    g.draw(G.x, slot / fps, G.info); G.tex.needsUpdate = true;
  }
  setFraming(name, quiet) { this.renderer.shadowMap.needsUpdate = true; this.framing = name; this.F = this.FR[name]; Object.assign(this.post.o, this.F.lens); this.post.apply(); this.dirty = true; if (!quiet && this.o.static) this.frame(); }
  replay() { this.t0 = now(); this._lt = 0; this.dirty = true; this.settleUntil = 0; }
  /* state of the world at time t (seconds since replay). static = everything settled, the light at rest. */
  pose(t, drift) {
    const F = this.F, st = this.o.static;
    const k = st ? 1 : ease.outCubic(t / 1.8);
    if (!st) { const dt = Math.min(.05, (t - (this._lt || 0))); this._lt = t; const a = 1 - Math.exp(-dt * 3.2);
      this.par.x += (this.ptr.x - this.par.x) * a; this.par.y += (this.ptr.y - this.par.y) * a; }
    const yaw = -this.par.x * 2.6, dp = this.par.y * 1.6;
    placeCamera(this.camera, F, this.W / this.H, yaw, dp + (1 - k) * 4, 1 + (1 - k) * .07);
    this.post.focus.set(...F.target);
    const up = st ? 1 : .25 + .75 * ease.outCubic(t / 1.1), az = THREE.MathUtils.degToRad((this.o.keyAz ?? -140) + 5 * Math.sin(drift * 2 * Math.PI / 16)), el = THREE.MathUtils.degToRad(this.o.keyElev || 47);
    const T = new THREE.Vector3(...F.target);
    this.key.position.set(T.x + Math.cos(az) * Math.cos(el) * 200, Math.sin(el) * 200, T.z + Math.sin(az) * Math.cos(el) * 200);
    this.key.target.position.copy(T); this.key.target.updateMatrixWorld(); this.key.intensity = (this.o.keyK || 1.7) * up;
    const kd = this.key.position.clone().sub(T).normalize(), hot = new THREE.Vector3(T.x - 14 + 8 * Math.sin(drift * 2 * Math.PI / 21), 0, T.z - 8);
    this.spot.position.copy(hot).addScaledVector(kd, 260); this.spot.target.position.copy(hot);
    this.spot.target.updateMatrixWorld(); this.spot.intensity = (this.o.spotK || 2.4) * up;
    this.scene.environmentRotation.y = .07 * Math.sin(drift * 2 * Math.PI / 18);
    this.scene.environmentIntensity = up;
    if (this.gobo) this.poseGobo(drift, up, T, kd);
    for (const s of this.sheets) { const tt = st ? 9 : t - s.delay; s.mesh.visible = tt > 0; s.mesh.position.y = s.home.y + dropY(tt, 3, .03); }
    for (const P of this.props) {
      const tt = st ? 9 : t - P.delay, y = dropY(tt, 7, P.bounce), spin = 1 - ease.outCubic(tt / .6);
      P.grp.visible = tt > 0; P.tight.visible = P.wide.visible = tt > 0;
      P.grp.position.y = P.home.y + y; P.grp.rotation.y = P.rot + spin * THREE.MathUtils.degToRad(P.p.spin ?? 9);
      P.grp.rotation.x = spin * .05; P.tight.rotation.y = P.wide.rotation.y = P.grp.rotation.y;
      const near = Math.max(0, 1 - y / 2.2);   // contact shadows only when it is close to the table
      P.tight.material.opacity = .55 * near * near; P.wide.material.opacity = .32 * Math.max(0, 1 - y / 6);
    }
  }
  clock() { return this.o.at != null ? this.o.at : (now() - this.t0) / 1000; }   // opts.at freezes the clock (checks, scrubbing)
  frame(shadows) {
    if (shadows !== false && !this._looping) this.renderer.shadowMap.needsUpdate = true;
    const t = this.clock();
    this.pose(this.o.static ? 99 : t, this.o.static ? 0 : t);
    this.post.render(this.o.static ? 0 : t);
  }
  /* the loop draws only when something changes: every frame while things land or the pointer moves the camera,
     driftFps while only the slow lamp drift runs, nothing at all with a frozen clock or drift:false */
  startLoop() {
    if (this.o.static) { this.renderer.shadowMap.needsUpdate = true; this.frame(); this.renderer.shadowMap.needsUpdate = true; this.frame(); this.st.draws += 2; return; }
    this._last = 0;
    const loop = ts => {
      if (this.dead) return; this._raf = requestAnimationFrame(loop);
      this.st.frames++; if (ts - this.st.fpsT >= 1000) { this.st.fps = Math.round(this.st.frames * 1000 / (ts - this.st.fpsT)); this.st.drawRate = Math.round(((this.st.draws - (this._d0 || 0)) * 1000) / (ts - this.st.fpsT)); this._d0 = this.st.draws; this.st.frames = 0; this.st.fpsT = ts; }
      if (this.paused || !this.groundInfo) return;
      const t = this.clock(), frozen = this.o.at != null;
      const moving = Math.abs(this.ptr.x - this.par.x) + Math.abs(this.ptr.y - this.par.y) > .002;
      const settling = !frozen && (t < 2.4 || t < this.settleUntil || this.props.some(P => t - P.delay < 1.3) || this.sheets.some(s => t - s.delay < 1));
      let due;
      if (this.dirty || settling || (moving && !frozen)) due = true;
      else if (frozen || this.o.drift === false) due = false;
      else due = ts - this._last >= 1000 / (this.o.driftFps || 30) - 2;
      if (!due) return;
      // the shadow maps depend only on the lamp and the props, not the camera: redraw them while things land, then at
      // shadowFps for the slow lamp drift (it moves a fraction of a degree between updates); pointer moves skip them
      const shadowDue = this.dirty || settling || frozen || ts - (this._lastShadow || 0) >= 1000 / (this.o.shadowFps || 10) - 2;
      if (shadowDue) { this.renderer.shadowMap.needsUpdate = true; this._lastShadow = ts; }
      this.dirty = false; this._last = ts;
      this.frame(); this.st.draws++;
    };
    this._raf = requestAnimationFrame(loop);
  }
  pause() { this.paused = true; }
  resume() { this.paused = false; this.dirty = true; }
  /* the finished frame as a canvas (for Download PNG): one clean render with the clock frozen */
  still() { this.renderer.shadowMap.needsUpdate = true; this.frame(); const c = U.canvas(this.W, this.H); c.getContext('2d').drawImage(this.canvas, 0, 0); return c; }
  async rebuild(o) { Object.assign(this.o, o); if (o.frames) { this.FR = mergeFrames(this.o.frames); this.layout = makeLayout(THREE, this.W, this.H, this.o.frames); this.layoutCam = this.layout.layoutCam; }
    if (o.framing) this.setFraming(o.framing, true); else this.setFraming(this.framing, true);
    await this.build(false); this.replay(); if (this.o.static) { this.frame(); this.frame(); } }
  disposeWorld() { this.world.traverse(n => disposeMesh(n, true)); this.world.clear(); }
  dispose() { this.dead = true; cancelAnimationFrame(this._raf); this.disposeWorld();
    if (this._pm) { this.canvas.removeEventListener('pointermove', this._pm); this.canvas.removeEventListener('pointerleave', this._pl); } }
  stats() { const m = this.st.marks, s = this.st;
    return { marks: m, firstFrame: m.firstFrame ?? null, groundFull: m.groundFull ?? null, built: m.built ?? null, startedAt: Math.round(s.start), fps: s.fps, drawRate: s.drawRate ?? null, draws: s.draws,
      cached: s.cache.miss === 0 ? 'yes' : s.cache.hit ? 'partly' : 'no', propsCached: s.propCache.miss === 0 ? 'yes' : s.propCache.hit ? 'partly' : 'no', groundMs: s.groundMs, mode: this.paused ? 'backdrop' : 'surface' }; }

  /* ---------- backdrop: the settled frame, plus the props cut out as a near layer */
  bakeLayers(o = {}) {
    const fr = o.framing ? this.FR[o.framing] : null, oldF = this.framing, saveAt = this.o.at, saveStatic = this.o.static;
    if (fr) this.setFraming(o.framing, true);
    const par = { x: this.par.x, y: this.par.y }; this.par.x = this.par.y = 0;
    this.o.static = true; this.renderer.shadowMap.needsUpdate = true; this.frame(); this.renderer.shadowMap.needsUpdate = true; this.frame();
    const full = U.canvas(this.W, this.H); full.getContext('2d').drawImage(this.canvas, 0, 0);
    let mask = null;
    if (this.props.length && o.layers !== 1) {
      // the mask: props white (cut by their own alpha), everything else black, no lens
      const swaps = [], white = new THREE.MeshBasicMaterial({ color: 0xffffff }), black = new THREE.MeshBasicMaterial({ color: 0x000000, side: THREE.DoubleSide });
      const cut = new Map();
      const cutMat = m => { if (!m.map) return white; if (!cut.has(m.map)) cut.set(m.map, new THREE.ShaderMaterial({ side: THREE.DoubleSide, uniforms: { map: { value: m.map } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }',
        fragmentShader: 'uniform sampler2D map; varying vec2 vUv; void main(){ if (texture2D(map, vUv).a < .5) discard; gl_FragColor = vec4(1.); }' })); return cut.get(m.map); };
      const propSet = new Set(); for (const P of this.props) P.grp.traverse(n => propSet.add(n));
      this.scene.traverse(n => { if (!n.isMesh) return; swaps.push([n, n.material, n.visible]);
        if (propSet.has(n)) n.material = cutMat(n.material);
        else if (this.props.some(P => P.tight === n || P.wide === n) || (n.parent && n.parent.userData && n.parent.userData.light)) n.visible = false;
        else n.material = black; });
      const bg = this.scene.background, env = this.scene.environment; this.scene.background = new THREE.Color(0); this.scene.environment = null;
      const sm = this.renderer.shadowMap.enabled; this.renderer.shadowMap.enabled = false;
      this.renderer.setRenderTarget(null); this.renderer.render(this.scene, this.camera);
      mask = U.canvas(this.W, this.H); mask.getContext('2d').drawImage(this.canvas, 0, 0);
      for (const [n, m, v] of swaps) { n.material = m; n.visible = v; }
      this.scene.background = bg; this.scene.environment = env; this.renderer.shadowMap.enabled = sm;
      white.dispose(); black.dispose(); for (const m of cut.values()) m.dispose();
    }
    this.o.static = saveStatic; this.o.at = saveAt; this.par.x = par.x; this.par.y = par.y;
    if (fr) this.setFraming(oldF, true);
    this.dirty = true;
    return GroundBackdrop.layersFrom(full, mask, o.scale ?? .5);
  }
  async toBackdrop(el, o = {}) {
    await libReady;
    const layers = this.bakeLayers(o);
    this.pause();
    const bd = GroundBackdrop.create(el, Object.assign({}, o, { layers }));
    await bd.ready;
    return bd;
  }
}
function trimMem() { const ks = [...GroundCache.mem.keys()].filter(k => k.startsWith('map:')); while (ks.length > 8) GroundCache.mem.delete(ks.shift()); }
function revive(mat) { const o = {}; for (const k in mat) { const v = mat[k]; o[k] = v && v.__c ? new THREE.Color(...v.__c) : v; } return o; }
function disposeMesh(n, keepImages) {
  if (n.geometry) n.geometry.dispose();
  if (n.material) { for (const k in n.material) { const v = n.material[k]; if (v && v.isTexture) v.dispose(); } n.material.dispose(); }
}

/* ------------------------------------------------------------------ real push pins on props (prop.pins = [[u, v, colour], ...],
   -0.5..0.5 across the prop, v = -0.5 is its top): a glossy head and a steel shank down into the surface. They ride
   with the prop as it settles in, and cast their own soft shadow. Call after create (and after rebuild). */
export function attachPins(st, o = {}) {
  const shank = new THREE.MeshPhysicalMaterial({ color: 0xc9ccd0, metalness: 1, roughness: .28 });
  for (const P of st.props) {
    const pins = P.p.pins; if (!pins || P.pinned) continue; P.pinned = true;
    const prm = P.mesh.geometry.parameters, w = prm.width, h = prm.height, lift = P.home.y - st.surfaceAt(P.home.x, P.home.z).h;
    for (const [u, v, col] of pins) {
      const c = new THREE.Color(col || P.p.pinColor || o.color || 0xd8262e);
      const head = new THREE.MeshPhysicalMaterial({ color: c, roughness: .32, clearcoat: 1, clearcoatRoughness: .06, envMapIntensity: .9 });
      const g = new THREE.Group(), r = P.p.pinR || 1.2;
      const cap = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), head); cap.position.y = r * .9;
      const neck = new THREE.Mesh(new THREE.CylinderGeometry(r * .45, r * .62, r * .9, 20), head); neck.position.y = r * .45;
      const collar = new THREE.Mesh(new THREE.CylinderGeometry(r * .95, r * .95, r * .28, 24), head); collar.position.y = r * .14;
      const pin = new THREE.Mesh(new THREE.CylinderGeometry(.07, .07, lift + .4, 8), shank); pin.position.y = -(lift + .4) / 2;
      [cap, neck, collar, pin].forEach(m => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
      g.position.set(u * w, .12, v * h); P.grp.add(g);
    }
  }
  st.dirty = true;
}

/* ------------------------------------------------------------------ backdrop mode without a live stage: cached layers,
   or a quick build (maps at half resolution: the blur hides it), baked, then the 3D is thrown away */
async function backdropFor(el, opts) {
  await libReady;
  const bo = Object.assign({ scale: .5 }, opts.backdrop || {});
  const key = 'bd:' + MAP_VERSION + ':' + keyOf({ g: opts.ground, team: opts.team, go: opts.groundOpts, sheets: opts.sheets, props: (opts.props || []).map(p => Object.assign({}, p, { team: p.team && p.team.name })), lights: opts.lights, frames: opts.frames, framing: bo.framing || opts.framing, keyAz: opts.keyAz, keyElev: opts.keyElev, keyK: opts.keyK, spotK: opts.spotK, scale: bo.scale });
  const t0 = now(), useCache = opts.cache !== false;
  let layers = null, cached = false;
  if (useCache) { const rec = GroundCache.mem.get(key) || await GroundCache.get(key); if (rec) { layers = GroundBackdrop.unpack(rec); cached = true; } }
  let st = null;
  if (!layers) {
    const cv = document.createElement('canvas'); cv.width = opts.width || 1920; cv.height = opts.height || 1080;
    const go = Object.assign({}, opts.groundOpts); if (go.res == null && opts.backdropRes !== 1) go.res = .5;
    st = new Stage(cv, Object.assign({}, opts, { groundOpts: go, static: true, preview: false, mode: 'surface' }));
    await st.init();
    if (opts.afterBuild) await opts.afterBuild(st);
    const ls = st.bakeLayers(bo);
    layers = ls;
    if (useCache) GroundBackdrop.pack(ls).then(rec => { GroundCache.mem.set(key, rec); GroundCache.put(key, rec, false); });
    st.dispose(); st.renderer.dispose(); st.renderer.forceContextLoss();
  }
  const bd = GroundBackdrop.create(el, Object.assign({}, bo, { layers }));
  await bd.ready;
  const ms = Math.round(now() - t0);
  bd.speed = { firstFrame: Math.round(now()), buildMs: ms, cached: cached ? 'yes' : 'no', mode: 'backdrop' };
  window.__gs = Object.assign({}, bd.speed);
  return bd;
}

export const GroundStage = {
  U, THREE, FRAMINGS: mergeFrames(), plugins: PLUGINS, svgCanvas, attachPins,
  register(name, plugin, url) { PLUGINS[name] = Object.assign(plugin, { url: url || plugin.url }); },
  async create(el, opts = {}) {
    await libReady;
    if (opts.mode === 'backdrop') return backdropFor(el, opts);
    let canvas = el; if (!(el instanceof HTMLCanvasElement)) { canvas = document.createElement('canvas'); el.appendChild(canvas); }
    const s = new Stage(canvas, opts); return s.init();
  },
  backdrop: (el, opts) => backdropFor(el, opts),
  clearCache: async () => { await libReady; return GroundCache.clear(); },
};
window.GroundStage = GroundStage;
const P = n => new URL('./plugins/' + n + '.js', import.meta.url).href;
GroundStage.register('table', table, P('table'));
GroundStage.register('paper', paper, P('paper'));
GroundStage.register('wall', wall, P('wall'));
GroundStage.register('cork', cork, P('cork'));
GroundStage.register('mesh', Object.assign(mesh, { usesLayout: true }), P('mesh'));
GroundStage.register('felt', Object.assign(felt, { usesLayout: true }), P('felt'));
GroundStage.register('turf', Object.assign(turf, { usesLayout: true }), P('turf'));
warmWorkers();
