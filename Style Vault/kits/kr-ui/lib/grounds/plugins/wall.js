/* PAINTED TEAM WALL plug-in (round 2 look, approved 2026-12-04). The round 1 block wall generator (gen/grounds-a.js
   ground.wall, opts.raw) paints the albedo and the height; the stage makes it real. The mortar joints and the proud or
   shy blocks become geometry, so a lamp grazing down the wall from above fills every joint with real shadow; the paint
   film, roller stipple and the giant word's thicker paint go to the normal map. Satin paint: a soft clearcoat, a touch
   more on the word. Runs in the map worker. */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
export default {
  size: [236, 150],
  gens: ['gen/grounds-a.js'],
  async maps(team, o, U, st, THREE) {
    const res = o.res || 1, W = Math.round(2048 * res), H = Math.round(W * 150 / 236), ppu = W / 236;
    const raw = window.ground.wall(team, Object.assign({ surface: 'block', wear: .35, x0: .1, over: 1.22, block: H / 9.4 }, o, { raw: true, w: W, h: H }));
    const n = W * H, coarse = U.blur(raw.Hf, W, H, Math.max(1, 2.2 * res), 3), height = new Float32Array(n), detail = new Float32Array(n);
    const ex = o.relief ?? 2.3;
    for (let i = 0; i < n; i++) { height[i] = coarse[i] / ppu * ex; detail[i] = clamp(raw.Hf[i] - coarse[i], -1.6, 1.6) * 1.4; }
    // satin: the base paint a soft sheen, the word's paint film a touch glossier, chips and grime dull it
    const rough = new Float32Array(n), ccA = new Float32Array(n), ccR = new Float32Array(n), mott = window.ground.fbm(W, H, 90 * res, 3, 31);
    for (let i = 0; i < n; i++) { const w = raw.word[i], j = raw.joint[i], s = raw.sp[i];
      rough[i] = .58 - w * .1 + j * .25 + (mott[i] - .5) * .1 + (s < .4 ? .2 : 0);
      ccA[i] = (.45 + w * .45) * (1 - j * .7) * (s < .4 ? .3 : 1); ccR[i] = clamp(.38 - w * .1 + (mott[i] - .5) * .12 + j * .3, .05, 1); }
    const base = team.primary, dark = U.lum(base) < .12;
    return { W, H, color: U.rgbCanvas(raw.A, W, H), height, detail, rough, ccAmt: ccA, ccRough: ccR, normalScale: 1,
      segments: [Math.round(W / 2), Math.round(H / 2)],
      material: { clearcoat: .55, clearcoatRoughness: 1, envMapIntensity: dark ? .8 : .6, sheen: 0 },
      shadow: U.mixHex(base, '#000000', dark ? .5 : .66), bounce: U.mixHex(base, '#000000', .4) };
  },
};
