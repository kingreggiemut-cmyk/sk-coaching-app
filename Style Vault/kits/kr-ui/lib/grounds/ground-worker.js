/* ground-worker.js: paints ground maps off the page (module worker, OffscreenCanvas). The page sends a plug-in's URL,
   the team, the options and the layout; the worker runs the same plug-in code the page would (core.js finishMaps) and
   sends back finished images (ImageBitmaps, already flipped for upload) and the plane's vertices, then the same images
   as PNG blobs for the cache. The round 1 generators (gen/*.js, classic scripts) run here unchanged: document is a
   tiny shim that makes OffscreenCanvases, fonts are loaded into the worker from the page's Google Fonts files. */
import { THREE_URL, makeU, makeLayout, finishMaps } from './core.js';

self.window = self;
// every 2D canvas here is read back pixel by pixel: keep them on the CPU (no GPU readbacks that would stall the page's
// WebGL frames while the worker paints or encodes)
const getCtx = OffscreenCanvas.prototype.getContext;
OffscreenCanvas.prototype.getContext = function (type, o) { return getCtx.call(this, type, type === '2d' && !self.__gpu2d ? Object.assign({ willReadFrequently: true }, o) : o); };
self.document = { createElement: () => new OffscreenCanvas(1, 1), fonts: self.fonts };
const queue = [];
let ready = null;
self.onmessage = e => { queue.push(e.data); pump(); };

let THREE = null;
const gens = {}, plugins = {};
let fontsP = null;
const loadGen = url => gens[url] || (gens[url] = fetch(url).then(r => r.text()).then(code => { (0, eval)(code + '\n//# sourceURL=' + url); }));
const loadFonts = list => fontsP || (fontsP = Promise.all((list || []).map(async f => {
  try { const ff = new FontFace(f.family, `url(${f.url})`, { weight: f.weight, style: f.style }); await ff.load(); self.fonts.add(ff); } catch (e) { /* a missing face falls back like the page would */ }
})));

let busy = false;
async function pump() {
  if (busy) return; busy = true;
  try {
    if (!THREE) THREE = await import(THREE_URL);
    while (queue.length) await job(queue.shift());
  } finally { busy = false; }
}

async function job(d) {
  const { id, url, team, opts, layout, fonts, gens: gl, base, blobs } = d;
  if (d.warm) { await Promise.all([loadFonts(fonts), ...(gl || []).map(g => loadGen(new URL(g, base).href)), ...(d.plugins || []).map(u => plugins[u] ? 0 : import(u).then(m => { plugins[u] = m.default; }))]).catch(() => {}); return; }
  try {
    const t0 = performance.now();
    await Promise.all([loadFonts(fonts), ...(gl || []).map(g => loadGen(new URL(g, base).href))]);
    const plugin = plugins[url] || (plugins[url] = (await import(url)).default);
    if (team.logoBitmap) team.logoImg = team.logoBitmap;
    const U = makeU(THREE, (w, h) => new OffscreenCanvas(w, h), () => self.ground);
    const L = makeLayout(THREE, layout.W, layout.H, layout.frames);
    const t1 = performance.now();
    const m = await plugin.maps(team, opts, U, L, THREE);
    const t2 = performance.now();
    const built = await finishMaps(THREE, m, plugin, opts, U);
    const canv = built.img; built.img = {};
    const bmo = { imageOrientation: 'flipY', premultiplyAlpha: 'none', colorSpaceConversion: 'none' };
    for (const k in canv) built.img[k] = await createImageBitmap(canv[k], bmo);
    const t3 = performance.now();
    built.ms = { setup: Math.round(t1 - t0), paint: Math.round(t2 - t1), finish: Math.round(t3 - t2) };
    const tr = [...Object.values(built.img), built.geo.pos.buffer, built.geo.nor.buffer, built.geo.uv.buffer, built.geo.index.buffer];
    // the page keeps the height grid and the normals for the cache record: send copies of those two
    built.hgrid = built.hgrid.slice(); built.norKeep = built.geo.nor.slice();
    tr.push(built.hgrid.buffer, built.norKeep.buffer);
    self.postMessage({ id, built }, tr);
    if (blobs) {
      const out = {};
      for (const k in canv) out[k] = await canv[k].convertToBlob({ type: 'image/png' });
      self.postMessage({ id, blobs: out });
    }
  } catch (err) {
    self.postMessage({ id, error: String((err && err.stack) || err) });
  }
}
