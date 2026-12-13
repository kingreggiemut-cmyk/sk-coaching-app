/* PRACTICE TURF plug-in (2026-12-08, for the League Desk Top 25 formation; his pick: "practice turf, out of focus").
   groundOpts { los: [px, py] menu pixel the line of scrimmage runs through (a yard line lands on it), yardPx: menu px per
   yard (default 50), hashX: [x1, x2] menu px of the two hash columns, calm, seed }.
   A practice field: grass in mowing bands five yards deep (light, dark), blade strokes for the speckle and the normal map,
   painted yard lines every five yards with a little wear, one-yard hash ticks down both hash columns and a short tick at
   each sideline edge. The yard lines run across the screen, so a formation drawn with the line on top stands on the field.
   Shown as a blurred backdrop it reads as a field behind the cards, never a busy texture. Runs in the map worker. */
import { makeCloth } from './cloth.js';
export default {
  size: [256, 180],
  gens: [],
  async maps(team, o, U, st, THREE) {
    const { clamp, sstep, fbm, rng, srgb, uvAt } = makeCloth(THREE);
    const size = [256, 180], res = o.res || 1, W = Math.round(2048 * res), H = Math.round(1440 * res), n = W * H, seed = o.seed || 7;
    // where the field sits: texture rows for the yard lines, texture columns for the hashes
    const los = o.los || [1300, 262], ypx = o.yardPx || 50;
    const p0 = uvAt(st, size, los[0], los[1]), p1 = uvAt(st, size, los[0], los[1] + ypx * 5);
    const y0 = p0[1] * H, dy5 = (p1[1] - p0[1]) * H, dyd = dy5 / 5;                    // texture px per 5 yards, per yard
    const hx = (o.hashX || [los[0] - ypx * 10, los[0] + ypx * 10]).map(x => uvAt(st, size, x, los[1])[0] * W);
    const lineW = Math.max(4, dyd * (o.lineYd || .34)), hashLen = dyd * .9, hashW = Math.max(3, dyd * .22);
    // blades: short strokes leaning down the screen (grass seen from a low angle), light and dark
    const F = U.canvas(W, H), fx = F.getContext('2d'), R = rng(seed);
    fx.fillStyle = '#808080'; fx.fillRect(0, 0, W, H); fx.lineCap = 'round';
    for (let i = 0, N = n / 14; i < N; i++) {
      const x = R() * W, y = R() * H, len = (2 + R() * 6) * res, a = Math.PI / 2 + (R() - .5) * .9;
      fx.strokeStyle = R() < .5 ? `rgba(255,255,255,${.1 + R() * .25})` : `rgba(0,0,0,${.12 + R() * .25})`; fx.lineWidth = (.5 + R() * .7) * res;
      fx.beginPath(); fx.moveTo(x, y); fx.lineTo(x + Math.cos(a) * len, y + Math.sin(a) * len); fx.stroke();
    }
    const bl = U.grab(F, 1);
    const G1 = srgb(o.light || '#57983f'), G2 = srgb(o.dark || '#3a7431'), PAINT = srgb('#f3f1e6');
    const detail = new Float32Array(n), rough = new Float32Array(n), height = new Float32Array(n), im = new ImageData(W, H), d = im.data;
    for (let y = 0; y < H; y++) {
      const fy = (y - y0) / dy5, band = ((Math.floor(fy) % 2) + 2) % 2;                 // mowing band (5 yards)
      const near = Math.abs((fy - Math.round(fy)) * dy5);                                 // px to the nearest yard line
      const yy = (y - y0) / dyd, nearYd = Math.abs((yy - Math.round(yy)) * dyd);         // px to the nearest yard
      for (let x = 0; x < W; x++) {
        const i = y * W + x, b = bl[i] - .5, cl = fbm(x / (300 * res), y / (240 * res), seed + 3, 3) - .5, wear = fbm(x / (18 * res), y / (18 * res), seed + 9, 2);
        const G = band ? G2 : G1;
        let tone = 1 + b * .7 + cl * .22, paint = 0;
        paint = Math.max(paint, sstep(lineW / 2 + 1, lineW / 2 - 1, near));
        for (const h of hx) if (Math.abs(x - h) < hashLen / 2 && nearYd < hashW / 2 + 1) paint = Math.max(paint, sstep(hashW / 2 + 1, hashW / 2 - 1, nearYd));
        paint *= clamp(.55 + wear * .7 - Math.max(0, b) * .5, 0, 1);                        // paint sits in the blades and wears
        const q = i * 4;
        for (let k = 0; k < 3; k++) d[q + k] = clamp(G[k] * tone * (1 - paint) + PAINT[k] * (.86 + b * .3) * paint, 0, 255);
        d[q + 3] = 255;
        detail[i] = b * 3 * (1 - paint * .6) + cl; rough[i] = .92 - paint * .2; height[i] = cl * .4;
      }
    }
    const color = U.canvas(W, H); color.getContext('2d').putImageData(im, 0, 0);
    return { W, H, color, height, detail, rough, detailK: 1, normalScale: o.normalScale ?? .7, segments: [256, 180],
      material: { roughness: 1, metalness: 0, sheen: .4, sheenRoughness: .7, sheenColor: new THREE.Color(0xd8f0c8), envMapIntensity: .3 },
      shadow: '#16300f', bounce: '#2a5a22' };
  },
};
