/* FELT plug-in (round 2 look, approved 2026-12-04). groundOpts { color, panel: {color, from, to, inside, thread}, calm, seed }.
   Wool felt: fibre strokes (the pennant felt recipe) become both the colour speckle and the normal map, a soft cloud
   mottle, full sheen (velvet nap) with a lighter sheen in each panel's own colour, gentle stiff folds in the geometry.
   The second panel is lapped over the first: a real step, a straight stitch sunk into the felt. Runs in the map worker. */
import { makeCloth } from './cloth.js';
export default {
  size: [256, 180],
  gens: ['gen/grounds-a.js'],
  async maps(team, o, U, st, THREE) {
    const { clamp, sstep, hash, vn, fbm, rng, srgb, mix, lum, clothTone, seamLine, drape, sewOn } = makeCloth(THREE);
    const size = [256, 180], res = o.res || 1, W = Math.round(2560 * res), H = Math.round(1800 * res), ppu = W / size[0], n = W * H, seed = o.seed || 5;
    const dye = h => { const c = new THREE.Color(clothTone(h, .19)), hsl = {}; c.getHSL(hsl, THREE.SRGBColorSpace); if (hsl.s > .8 && hsl.l > .35) c.setHSL(hsl.h, hsl.s * .86, hsl.l * .94, THREE.SRGBColorSpace); return '#' + c.getHexString(); };   // wool takes dye softer than vinyl
    const A = dye(o.color || team.primary), B = dye((o.panel && o.panel.color) || team.secondary || A);
    const CA = srgb(A), CB = srgb(B), seam = seamLine(st, size, W, H, o.panel);
    const thread = srgb((o.panel && o.panel.thread) || (lum(B) > .55 ? mix(A, '#000000', .1) : mix(B, '#ffffff', .6)));
    // fibres: the pennant felt recipe (short curled strokes, light and dark) painted at map scale, then read back as relief
    const F = U.canvas(W, H), fx = F.getContext('2d'), R = rng(seed);
    fx.fillStyle = '#808080'; fx.fillRect(0, 0, W, H); fx.lineCap = 'round';
    for (let i = 0, N = n / 26; i < N; i++) {
      const x = R() * W, y = R() * H, a = R() * Math.PI * 2, len = (3 + R() * 11) * res, bend = (R() - .5) * len * 1.2, dx = Math.cos(a) * len, dy = Math.sin(a) * len;
      const light = R() < .55; fx.strokeStyle = light ? `rgba(255,255,255,${.12 + R() * .26})` : `rgba(0,0,0,${.1 + R() * .24})`; fx.lineWidth = (.5 + R() * .8) * res;
      fx.beginPath(); fx.moveTo(x, y); fx.quadraticCurveTo(x + dx / 2 - dy / len * bend, y + dy / 2 + dx / len * bend, x + dx, y + dy); fx.stroke();
    }
    const fib = U.grab(F, 1);
    const height = drape(W, H, size, Object.assign({ seed: seed + 30, swell: 5, ridges: 9, w0: 6, w1: 9, a0: 1.9, a1: 2.2, spread: .8 }, o.drape, { calm: o.calm }), st);
    const detail = new Float32Array(n), rough = new Float32Array(n), shA = new Uint8ClampedArray(n * 4), im = new ImageData(W, H), d = im.data;
    const SA = srgb(mix(A, '#ffffff', lum(A) < .3 ? .5 : .3)), SB = srgb(mix(B, '#ffffff', lum(B) < .3 ? .5 : .3));
    const step = (o.lap ?? .34);   // the lapped panel's thickness in world units
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, fb = fib[i] - .5;
      const lump = fbm(x / (34 * res), y / (34 * res), seed + 11, 2) - .5, cloud = fbm(x / (420 * res), y / (360 * res), seed + 12, 3) - .5;
      let side = 0, sd = 0, thr = 0, hgt = fb * 3 + lump * 3.6, tone = 1 + fb * .6 + cloud * .16 + lump * .1;
      if (seam) {
        sd = seam.sd(x, y); const run = seam.run(x, y); side = sd > 0 ? 1 : 0;
        // the cut edge of the top panel: a lit lip, then the step down (geometry does the big step, this keeps it crisp)
        const edge = sstep(-1.2 * res, 1.2 * res, sd + (vn(run / 6, 0, seed) - .5) * 1.6 * res);
        hgt += edge * 4.5 + Math.exp(-Math.pow((sd - 2 * res) / (2 * res), 2)) * 1.2;
        tone *= 1 - Math.exp(-Math.pow((sd + 3 * res) / (4 * res), 2)) * .28 * (1 - edge);   // the felt under the lap darkens right at the edge
        // straight stitch sunk into the felt
        const at = 2.3 * ppu, across = (sd - at) / (1.5 * res), along = ((run / (9.5 * res)) % 1 + 1) % 1;
        const groove = Math.exp(-Math.pow((sd - at) / (3.2 * res), 2));
        hgt -= groove * 2.2; tone *= 1 - groove * .16;
        if (Math.abs(across) < 1 && along < .64) { thr = Math.sqrt(1 - across * across) * sstep(0, .1, along) * sstep(.64, .54, along); hgt += thr * 3; }
        height[i] += step * sstep(-.4 * ppu, .4 * ppu, sd);
      }
      const C = side ? CB : CA;
      detail[i] = hgt; rough[i] = thr > 0 ? .7 : .97;
      const q = i * 4;
      for (let k = 0; k < 3; k++) d[q + k] = C[k] * tone * (1 - thr) + thread[k] * (.8 + .25 * thr) * thr;
      d[q + 3] = 255;
      const S = side ? SB : SA; shA[q] = S[0]; shA[q + 1] = S[1]; shA[q + 2] = S[2]; shA[q + 3] = 255;
    }
    const color = U.canvas(W, H); color.getContext('2d').putImageData(im, 0, 0);
    const shC = U.canvas(W, H); shC.getContext('2d').putImageData(new ImageData(shA, W, H), 0, 0);

    const dark = lum(A) < .3;
    return { W, H, color, height, detail, rough, sheen: shC, detailK: 1, normalScale: o.normalScale ?? .8, segments: [560, 394],
      material: { roughness: 1, metalness: 0, sheen: 1, sheenRoughness: o.sheenRoughness ?? .5, sheenColor: new THREE.Color(0xffffff),
        specularIntensity: .25, envMapIntensity: .35 },
      shadow: mix(A, '#000000', dark ? .55 : .62), bounce: mix(A, '#000000', .35) };
  },
};
