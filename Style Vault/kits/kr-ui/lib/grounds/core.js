/* core.js: the parts of the ground stage that run the same on the page and in the map worker (ground-worker.js).
   No imports: three is passed in (THREE), so the page (import map 'three') and the worker (full URL) share this code.
   FRAMINGS + placeCamera: the two views. makeLayout: the menu framing's pixel <-> table maths the plug-ins use to place
   things (st.toWorld, st.pxPerUnit). makeU: the map helpers handed to every plug-in. finishMaps: a plug-in's fields
   turned into what the GPU takes (colour, normal, roughness, clearcoat and sheen images, the displaced plane's
   vertices), so the page only uploads. */
export const THREE_URL = 'https://cdn.jsdelivr.net/npm/three@0.187.0/build/three.module.js';
export const MAP_VERSION = 'gs4';   // bump when a plug-in's look changes: every cached map is rebuilt

export const FRAMINGS = {
  // the menu: looking down at the table at a slight angle, long lens, wide sharp band (every word on the cards reads)
  menu: { pitch: 58, fov: 26, width: 204, target: [0, 0, 4], lens: { focusBand: .62, ramp: .42, maxBlur: 9, depthWeight: .55, nearGain: 1.3 } },
  // the hero: low across the table, the pressed logo in focus, the far side and the near edge melt (the CFB 27 table shot)
  hero: { pitch: 27, fov: 22, width: 150, target: [0, 0, 10], lens: { focusBand: .2, ramp: .3, maxBlur: 20, depthWeight: .85, nearGain: 1.6 } },
};
export function mergeFrames(frames) {
  const FR = {};
  for (const k in FRAMINGS) FR[k] = Object.assign({}, FRAMINGS[k], (frames || {})[k] || {}, { lens: Object.assign({}, FRAMINGS[k].lens, ((frames || {})[k] || {}).lens || {}) });
  return FR;
}
export function placeCamera(THREE, cam, f, aspect, yaw = 0, dPitch = 0, dolly = 1) {
  cam.fov = f.fov; cam.aspect = aspect;
  const d = f.width / (2 * Math.tan(THREE.MathUtils.degToRad(f.fov / 2)) * aspect) * dolly;
  const p = THREE.MathUtils.degToRad(f.pitch + dPitch), y = THREE.MathUtils.degToRad(yaw), t = new THREE.Vector3(...f.target);
  cam.position.set(t.x + Math.sin(y) * Math.cos(p) * d, t.y + Math.sin(p) * d, t.z + Math.cos(y) * Math.cos(p) * d);
  cam.near = d * .25; cam.far = d * 3; cam.lookAt(t); cam.updateProjectionMatrix(); cam.updateMatrixWorld();
  return d;
}
/* the menu framing's layout camera: pixel <-> table point */
export function makeLayout(THREE, W, H, frames) {
  const FR = mergeFrames(frames), layoutCam = new THREE.PerspectiveCamera(26, W / H, 1, 1000);
  placeCamera(THREE, layoutCam, FR.menu, W / H);
  return {
    W, H, FR, layoutCam,
    toWorld(px, py) {
      const v = new THREE.Vector3(px / W * 2 - 1, -(py / H * 2 - 1), .5).unproject(layoutCam);
      const dir = v.sub(layoutCam.position).normalize(), t = -layoutCam.position.y / dir.y;
      return layoutCam.position.clone().addScaledVector(dir, t);
    },
    pxPerUnit(p) { const a = p.clone().project(layoutCam), b = p.clone().add(new THREE.Vector3(1, 0, 0)).project(layoutCam); return Math.abs(b.x - a.x) * W / 2; },
  };
}

/* the helpers every plug-in gets (U). mk(w, h) makes a canvas (a page canvas, or an OffscreenCanvas in the worker). */
export function makeU(THREE, mk, getGround) {
  const U = {
    canvas: mk,
    rgbCanvas(A, W, H) {
      const c = U.canvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
      for (let i = 0, n = W * H; i < n; i++) { d[i * 4] = A[0][i] * 255; d[i * 4 + 1] = A[1][i] * 255; d[i * 4 + 2] = A[2][i] * 255; d[i * 4 + 3] = 255; }
      x.putImageData(im, 0, 0); return c;
    },
    packCanvas(W, H, ch) {
      const c = U.canvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data, v = (f, i) => f == null ? 0 : typeof f === 'number' ? f : f[i];
      for (let i = 0, n = W * H; i < n; i++) { d[i * 4] = v(ch.r, i) * 255; d[i * 4 + 1] = v(ch.g, i) * 255; d[i * 4 + 2] = v(ch.b, i) * 255; d[i * 4 + 3] = 255; }
      x.putImageData(im, 0, 0); return c;
    },
    /* height (pixel units) -> tangent space normal map (OpenGL convention: green up). Central differences. */
    normalCanvas(Hf, W, H, k = 1) {
      const c = U.canvas(W, H), x = c.getContext('2d'), im = x.createImageData(W, H), d = im.data;
      for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) {
        const i = y * W + X, l = X > 0 ? i - 1 : i, r = X < W - 1 ? i + 1 : i, u = y > 0 ? i - W : i, dn = y < H - 1 ? i + W : i;
        const gx = (Hf[r] - Hf[l]) * .5 * k, gy = (Hf[dn] - Hf[u]) * .5 * k, il = 1 / Math.sqrt(gx * gx + gy * gy + 1);
        d[i * 4] = (-gx * il * .5 + .5) * 255; d[i * 4 + 1] = (gy * il * .5 + .5) * 255; d[i * 4 + 2] = (il * .5 + .5) * 255; d[i * 4 + 3] = 255;
      }
      x.putImageData(im, 0, 0); return c;
    },
    blur(f, W, H, r, passes = 3) { return getGround().blur(f, W, H, r, r, passes); },
    highpass(f, W, H, r) { const b = U.blur(f, W, H, r), o = new Float32Array(f.length); for (let i = 0; i < f.length; i++) o[i] = f[i] - b[i]; return o; },
    grab(c, ch = 3) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height);
      for (let i = 0; i < f.length; i++) f[i] = d[i * 4 + ch] / 255; return f; },
    hex(h) { return new THREE.Color(h); },
    mixHex(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); },
    lum(h) { const c = new THREE.Color(h); return .2126 * c.r + .7152 * c.g + .0722 * c.b; },
  };
  return U;
}

/* a plug-in's maps -> the finished parts: images (flipped for upload as ImageBitmaps) and the displaced plane.
   The same maths as round 2 (the plane, the bilinear height sample, normals from the geometry). */
export async function finishMaps(THREE, m, plugin, opts, U) {
  const size = opts.size || plugin.size, [sx, sz] = m.segments || [Math.round(m.W / 2.6), Math.round(m.H / 2.6)];
  const geo = new THREE.PlaneGeometry(size[0], size[1], sx, sz); geo.rotateX(-Math.PI / 2);
  const pos = geo.attributes.position, uv = geo.attributes.uv;
  const sample = (f, u, v) => { const X = u * (m.W - 1), Y = (1 - v) * (m.H - 1), x0 = Math.floor(X), y0 = Math.floor(Y), x1 = Math.min(m.W - 1, x0 + 1), y1 = Math.min(m.H - 1, y0 + 1), fx = X - x0, fy = Y - y0;
    return (f[y0 * m.W + x0] * (1 - fx) + f[y0 * m.W + x1] * fx) * (1 - fy) + (f[y1 * m.W + x0] * (1 - fx) + f[y1 * m.W + x1] * fx) * fy; };
  const hgrid = new Float32Array(pos.count);
  for (let i = 0; i < pos.count; i++) { const u = uv.getX(i), v = uv.getY(i); let y = 0;
    if (m.height) y += sample(m.height, u, v); if (m.fold) y += m.fold(u, 1 - v); pos.setY(i, y); hgrid[i] = y; }
  geo.computeVertexNormals();
  const img = {};
  img.color = m.color;
  if (m.detail) img.normal = U.normalCanvas(m.detail, m.W, m.H, m.detailK || 1);
  if (m.rough) img.rough = U.packCanvas(m.W, m.H, { g: m.rough });
  if (m.ccAmt || m.ccRough) img.cc = U.packCanvas(m.W, m.H, { r: m.ccAmt || 1, g: m.ccRough || .1 });
  if (m.sheen) img.sheen = m.sheen;
  // plain material params (colours as {r,g,b}) so the parts can cross to the page and into the cache
  const material = {}; for (const k in (m.material || {})) { const v = m.material[k]; material[k] = v && v.isColor ? { __c: [v.r, v.g, v.b] } : v; }
  return {
    W: m.W, H: m.H, size, segs: [sx, sz], img, normalScale: m.normalScale, ccAmt: !!m.ccAmt, ccRough: !!m.ccRough, material,
    shadow: m.shadow, bounce: m.bounce,
    geo: { pos: pos.array, nor: geo.attributes.normal.array, uv: uv.array, index: geo.index.array },
    hgrid,
  };
}

/* a stable text key for anything a scene is built from (functions by source, canvases by a pixel hash, images by src) */
export function keyOf(v) {
  const seen = new WeakSet();
  const h32 = (arr) => { let h = 2166136261 >>> 0; const step = Math.max(1, Math.floor(arr.length / 65536)); for (let i = 0; i < arr.length; i += step) { h ^= arr[i]; h = Math.imul(h, 16777619) >>> 0; } return h.toString(36); };
  const walk = (x, d) => {
    if (d > 8) return '~';
    if (x == null || typeof x === 'number' || typeof x === 'boolean') return String(x);
    if (typeof x === 'string') return JSON.stringify(x);
    if (typeof x === 'function') return 'fn:' + h32(Array.from(x.toString(), c => c.charCodeAt(0)));
    if (typeof HTMLCanvasElement !== 'undefined' && x instanceof HTMLCanvasElement || typeof OffscreenCanvas !== 'undefined' && x instanceof OffscreenCanvas) {
      const d2 = x.getContext('2d').getImageData(0, 0, x.width, x.height).data; return `cv${x.width}x${x.height}:${h32(new Uint32Array(d2.buffer))}`; }
    if (typeof HTMLImageElement !== 'undefined' && x instanceof HTMLImageElement) return 'img:' + x.src.slice(-120);
    if (typeof ImageBitmap !== 'undefined' && x instanceof ImageBitmap) return `bm${x.width}x${x.height}`;
    if (typeof Element !== 'undefined' && x instanceof Element) return 'el:' + h32(Array.from(x.outerHTML, c => c.charCodeAt(0)));
    if (ArrayBuffer.isView(x)) return 'ta' + x.length + ':' + h32(x);
    if (typeof x === 'object') { if (seen.has(x)) return '^'; seen.add(x);
      if (Array.isArray(x)) return '[' + x.map(e => walk(e, d + 1)).join(',') + ']';
      return '{' + Object.keys(x).sort().filter(k => k !== 'logoImg').map(k => k + ':' + walk(x[k], d + 1)).join(',') + '}'; }
    return String(x);
  };
  const s = walk(v, 0);
  let a = 5381, b = 52711; for (let i = 0; i < s.length; i++) { const c = s.charCodeAt(i); a = (Math.imul(a, 33) ^ c) >>> 0; b = (Math.imul(b, 31) + c) >>> 0; }
  return a.toString(36) + b.toString(36) + s.length.toString(36);
}
export function hasFunction(v, d = 0) {
  if (typeof v === 'function') return true;
  if (!v || typeof v !== 'object' || d > 6 || ArrayBuffer.isView(v)) return false;
  if (typeof Element !== 'undefined' && v instanceof Element) return false;
  for (const k in v) if (k !== 'logoImg' && hasFunction(v[k], d + 1)) return true;
  return false;
}
