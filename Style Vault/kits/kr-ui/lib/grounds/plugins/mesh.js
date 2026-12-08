/* JERSEY MESH plug-in (round 2 look, approved 2026-12-04). groundOpts { color, panel: {color, from:[px,py], to:[px,py],
   inside:[px,py], thread}, patches, calm, pitch, seed, res }. A knit athletic mesh that is real cloth: the drape is
   real geometry, the knit (yarn loops, staggered holes, rims) is a normal map, the holes show the jersey's back layer in
   a deep tone of the same colour, sheen per panel plus a low anisotropic spec, a side panel joined by a twin needle
   cover stitch. patches [{canvas, at, size, rot}] (stitch.js, shadow:false) are sewn into the cloth.
   Positions are pixels of the 1920 x 1080 menu framing. Runs in the map worker (patch canvases cross as bitmaps). */
import { makeCloth } from './cloth.js';
export default {
  size: [256, 180],
  gens: ['gen/grounds-a.js'],
  async maps(team, o, U, st, THREE) {
    const { clamp, sstep, hash, vn, fbm, rng, srgb, mix, lum, clothTone, seamLine, drape, sewOn } = makeCloth(THREE);
    const size = [256, 180], res = o.res || 1, W = Math.round(3072 * res), H = Math.round(2160 * res), ppu = W / size[0], n = W * H, seed = o.seed || 3;
    const A = clothTone(o.color || team.primary), B = clothTone((o.panel && o.panel.color) || team.secondary || A);
    const CA = srgb(A), CB = srgb(B), seam = seamLine(st, size, W, H, o.panel);
    const thread = srgb(clothTone((o.panel && o.panel.thread) || mix(lum(A) < .35 ? A : B, '#ffffff', .25), .3));
    // the drape (world units) and its slope (to stretch the knit over the folds)
    const height = drape(W, H, size, Object.assign({ seed: seed + 20, swell: 2.2, ridges: 9, a0: .9, a1: 1.6 }, o.drape, { calm: o.calm }), st);
    // the knit, per pixel: staggered round holes in rows, wale loops between them, a raised rim round each hole
    const p = (o.pitch || 11.5) * res, rowH = p * .866, hr = p * (o.hole || .27), wale = p / 3, course = p * .3;
    const detail = new Float32Array(n), rough = new Float32Array(n), shA = new Uint8ClampedArray(n * 4), im = new ImageData(W, H), d = im.data;
    const SA = srgb(mix(A, '#ffffff', lum(A) < .3 ? .55 : .42)), SB = srgb(mix(B, '#ffffff', lum(B) < .3 ? .55 : .42));
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      // the knit wanders a little (hand of the cloth) and stretches over the folds
      const hx = height[x < W - 1 ? i + 1 : i] - height[x > 0 ? i - 1 : i], hy = height[y < H - 1 ? i + W : i] - height[y > 0 ? i - W : i];
      let wx = x + (vn(x / 9, y / 9, seed + 1) - .5) * 1.3 + (vn(x / 400, y / 300, seed + 5) - .5) * 10 + hx * ppu * 1.6;
      let wy = y + (vn(x / 9, y / 9, seed + 2) - .5) * 1.3 + (vn(x / 380, y / 420, seed + 6) - .5) * 10 + hy * ppu * 1.6;
      let side = 0, sd = 0, run = 0;
      if (seam) { sd = seam.sd(x, y); run = seam.run(x, y); if (sd > 0) { side = 1; wx = run + 3.3; wy = sd + 1.7; } }   // the side panel is cut on its own grain, along the seam
      const j0 = Math.round(wy / rowH); let best = 1e9, rr = hr, bx = 0, by = 0;
      for (let j = j0 - 1; j <= j0 + 1; j++) {
        const off = (j & 1) ? p / 2 : 0, ii = Math.round((wx - off) / p), cx = ii * p + off, cy = j * rowH, dx = wx - cx, dy = (wy - cy) / 1.12, dd = dx * dx + dy * dy;
        if (dd < best) { best = dd; bx = dx; by = dy; rr = hr * (.88 + .24 * hash(ii, j, seed + side)); }
      }
      const dist = Math.sqrt(best), m = sstep(rr - .7, rr + .9, dist);
      const f = ((wx / wale) % 1 + 1) % 1, cc = ((wy / course + Math.abs(f - .5) * .95) % 1 + 1) % 1;
      const loop = Math.sin(Math.PI * f) * (.55 + .45 * Math.cos(2 * Math.PI * cc));
      const rim = Math.exp(-Math.pow((dist - rr - 1.1) / 1.5, 2));
      let hgt = m * (.45 + .32 * loop + .5 * rim) * 1.9 - (1 - m) * (.4 + .3 * (bx + by) / Math.max(1, rr));
      let C = side ? CB : CA, tone = m * (.84 + .2 * loop) + (1 - m) * .48, rg = m * (.5 + .16 * (1 - loop)) + (1 - m) * .95, thr = 0;
      if (seam) {
        // the seam: the folded allowance makes a soft ridge on the side panel, a valley right at the join, twin needle cover stitch over it
        const ridge = Math.exp(-Math.pow((sd - 8 * res) / (5 * res), 2)), valley = Math.exp(-Math.pow((sd + .5) / (2 * res), 2));
        hgt += ridge * 2.4 - valley * 2.2; tone *= 1 - valley * .45;
        for (const at of [4 * res, 14 * res]) {
          const across = Math.abs(sd - at) / (1.3 * res), along = ((run / (7 * res)) % 1 + 1) % 1;
          if (across < 1 && along < .68) { const k = Math.sqrt(1 - across * across) * sstep(0, .1, along) * sstep(.68, .58, along); thr = Math.max(thr, k); }
        }
        if (thr > 0) { hgt += thr * 1.6; rg = rg * (1 - thr) + .42 * thr; }
      }
      detail[i] = hgt; rough[i] = rg;
      const q = i * 4;
      for (let k = 0; k < 3; k++) d[q + k] = C[k] * tone * (1 - thr) + thread[k] * (.75 + .3 * thr) * thr;
      d[q + 3] = 255;
      const S = side ? SB : SA; shA[q] = S[0]; shA[q + 1] = S[1]; shA[q + 2] = S[2]; shA[q + 3] = 255;
      if (seam) height[i] += .32 * Math.exp(-Math.pow((sd - 8 * res) / (1.4 * ppu), 2));   // the stiff seam lifts the cloth a touch
    }
    const color = U.canvas(W, H), cx = color.getContext('2d'); cx.putImageData(im, 0, 0);
    // colour clouds: dye lots and handling (very soft, keeps the cloth from looking printed)
    cx.globalCompositeOperation = 'soft-light'; const cl = U.canvas(256, 180), clx = cl.getContext('2d'), ci = clx.createImageData(256, 180);
    for (let y = 0; y < 180; y++) for (let x = 0; x < 256; x++) { const v = fbm(x / 40, y / 34, seed + 77, 3) * 255; const q = (y * 256 + x) * 4; ci.data[q] = ci.data[q + 1] = ci.data[q + 2] = v; ci.data[q + 3] = 70; }
    clx.putImageData(ci, 0, 0); cx.drawImage(cl, 0, 0, W, H); cx.globalCompositeOperation = 'source-over';
    // patches sewn in: drawn into the cloth, raised (twill thickness, its own stitch texture), no knit under them
    const sewn = sewOn(st, size, W, H, o.patches, U);
    if (sewn) {
      cx.drawImage(sewn.canvas, 0, 0);
      const P = sewn.cover, Pb = U.blur(P, W, H, 2 * res, 2), Lb = U.blur(sewn.lumF, W, H, 2, 2);
      for (let i = 0; i < n; i++) if (Pb[i] > .001) {
        const k = P[i], own = 3.2 * Pb[i] + (sewn.lumF[i] - Lb[i]) * 5;
        detail[i] = detail[i] * (1 - k) + own * k + (1 - k) * Pb[i] * 1.2;   // the cloth pulls up to the stitched edge
        rough[i] = rough[i] * (1 - k) + .5 * k;
      }
    }
    const shC = U.canvas(W, H); shC.getContext('2d').putImageData(new ImageData(shA, W, H), 0, 0);

    const dark = lum(A) < .3;
    return { W, H, color, height, detail, rough, sheen: shC, detailK: 1, normalScale: o.normalScale ?? 1.05, segments: [640, 450],
      material: { roughness: 1, metalness: 0, sheen: 1, sheenRoughness: o.sheenRoughness ?? .42, sheenColor: new THREE.Color(0xffffff),
        specularIntensity: .55, anisotropy: .55, anisotropyRotation: Math.PI / 2, envMapIntensity: dark ? .75 : .55 },
      shadow: mix(A, '#000000', dark ? .55 : .64), bounce: mix(A, '#000000', .35) };
  },
};
