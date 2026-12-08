/* cloth.js: shared helpers for the jersey mesh and felt plug-ins (round 2, approved 2026-12-04): noise, cloth colour,
   the seam line between two panels, the drape, patches sewn into the maps. No imports: makeCloth(THREE). */
export function makeCloth(THREE) {
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
const fbm = (x, y, s, o = 3) => { let t = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += vn(x * f, y * f, s + i * 13) * a; n += a; a *= .5; f *= 2.03; } return t / n; };
function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const C3 = h => { const c = new THREE.Color(); c.setStyle(h, THREE.SRGBColorSpace); return c; };
const srgb = h => { const c = C3(h); c.convertLinearToSRGB(); return [c.r * 255, c.g * 255, c.b * 255]; };
const hexOf = c => '#' + c.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = srgb(a), B = srgb(b); return hexOf(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = srgb(h); return (r * .299 + g * .587 + b * .114) / 255; };
/* cloth colour: very dark dye gets a floor on its lightness (navy keeps its hue and reads as navy under one lamp),
   pure white gets a touch of cream (undyed wool and poly are never paper white) */
function clothTone(h, floor = .2) {
  const c = new THREE.Color(); c.setStyle(h); const hsl = {}; c.getHSL(hsl, THREE.SRGBColorSpace);
  if (hsl.l < floor) c.setHSL(hsl.h, Math.min(1, hsl.s * .95), floor, THREE.SRGBColorSpace);
  let out = '#' + c.getHexString();
  if (lum(out) > .9) out = mix(out, '#efe7d6', .35);
  return out;
}

/* menu pixel -> canvas fraction (u across, v down) on a ground of `size` units */
const uvAt = (st, size, px, py) => { const p = st.toWorld(px, py); return [p.x / size[0] + .5, p.z / size[1] + .5]; };

/* the seam line between two panels, in texture px: signed distance (positive on the second panel's side) and the run */
function seamLine(st, size, W, H, panel) {
  if (!panel) return null;
  const a = uvAt(st, size, ...panel.from), b = uvAt(st, size, ...panel.to), ins = uvAt(st, size, ...(panel.inside || panel.to));
  const ax = a[0] * W, ay = a[1] * H, dx = b[0] * W - ax, dy = b[1] * H - ay, L = Math.hypot(dx, dy), tx = dx / L, ty = dy / L;
  let nx = -ty, ny = tx; if ((ins[0] * W - ax) * nx + (ins[1] * H - ay) * ny < 0) { nx = -nx; ny = -ny; }
  return { ax, ay, tx, ty, nx, ny, sd: (x, y) => (x - ax) * nx + (y - ay) * ny, run: (x, y) => (x - ax) * tx + (y - ay) * ty };
}

/* THE DRAPE: a slow swell plus soft ridges (rounded crests, tapered ends, a little bend), world units on a coarse grid,
   calmed around the given spots (patches and props sit on flatter cloth). Bilinear up to the full map. */
function drape(W, H, size, o, st) {
  const cw = Math.ceil(W / 6), ch = Math.ceil(H / 6), f = new Float32Array(cw * ch), R = rng(o.seed || 9);
  const ridges = [], dir0 = o.dir ?? -.5;
  for (let i = 0; i < (o.ridges ?? 8); i++) {
    const a = dir0 + (R() - .5) * (o.spread ?? 1.1), len = 50 + R() * 90, cx = (R() - .5) * size[0] * .95, cz = (R() - .5) * size[1] * .9;
    ridges.push({ cx, cz, tx: Math.cos(a), tz: Math.sin(a), len, w: (o.w0 ?? 2.6) + R() * (o.w1 ?? 3.8), amp: (o.a0 ?? .9) + R() * (o.a1 ?? 1.5), bend: (R() - .5) * 14 });
  }
  const calm = (o.calm || []).map(c => { const p = st.toWorld(c[0], c[1]); return { x: p.x, z: p.z, r: c[2] / st.pxPerUnit(p) }; });
  for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
    const x = (i / (cw - 1) - .5) * size[0], z = (j / (ch - 1) - .5) * size[1];
    let h = (fbm(x / 70, z / 55, (o.seed || 9) + 3, 3) - .5) * (o.swell ?? 2.4);
    for (const r of ridges) {
      const dx = x - r.cx, dz = z - r.cz, t = (dx * r.tx + dz * r.tz) / r.len + .5;
      if (t <= 0 || t >= 1) continue;
      const d = -dx * r.tz + dz * r.tx - r.bend * Math.sin(Math.PI * t), k = d / r.w;
      h += r.amp * Math.exp(-k * k) * Math.pow(Math.sin(Math.PI * t), .8);
    }
    let damp = 1; for (const c of calm) { const d = Math.hypot(x - c.x, z - c.z) / c.r; damp *= 1 - (o.calmK ?? .8) * Math.exp(-d * d * 1.4); }
    f[j * cw + i] = h * damp;
  }
  const out = new Float32Array(W * H);
  for (let y = 0; y < H; y++) { const gy = y / (H - 1) * (ch - 1), y0 = Math.min(ch - 2, Math.floor(gy)), fy = gy - y0;
    for (let x = 0; x < W; x++) { const gx = x / (W - 1) * (cw - 1), x0 = Math.min(cw - 2, Math.floor(gx)), fx = gx - x0, k = y0 * cw + x0;
      out[y * W + x] = (f[k] * (1 - fx) + f[k + 1] * fx) * (1 - fy) + (f[k + cw] * (1 - fx) + f[k + cw + 1] * fx) * fy; } }
  return out;
}

/* sew canvases (stitch.js, shadow:false) into the maps: returns {canvas, cover} drawn at full map size */
function sewOn(st, size, W, H, patches, U) {
  if (!patches || !patches.length) return null;
  const T = U.canvas(W, H), x = T.getContext('2d'), ppuTex = W / size[0];
  for (const p of patches) {
    const [u, v] = uvAt(st, size, ...p.at), wu = p.size / st.pxPerUnit(st.toWorld(...p.at)), w = wu * ppuTex, h = w * p.canvas.height / p.canvas.width;
    x.save(); x.translate(u * W, v * H); x.rotate((p.rot || 0) * Math.PI / 180); x.drawImage(p.canvas, -w / 2, -h / 2, w, h); x.restore();
  }
  return { canvas: T, cover: U.grab(T, 3), lumF: U.grab(T, 1) };
}
  return { clamp, sstep, hash, vn, fbm, rng, C3, srgb, hexOf, mix, lum, clothTone, uvAt, seamLine, drape, sewOn };
}
