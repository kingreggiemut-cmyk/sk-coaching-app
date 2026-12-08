/* TEAM TABLE plug-in (round 2 look, approved 2026-12-04). The round 1 table generator paints the fields
   (gen/grounds-a.js, opts.raw), the stage makes them real: the pressed logo and word become geometry (walls that shade
   themselves), the paint becomes a satin base under a lacquer clearcoat whose scratches roughen the reflection, the
   recess floor is matte (no clearcoat), so the logo reads by gloss as well as by shadow.
   Runs in the map worker (no page objects needed). maps(team, opts, U, layout, THREE). */
export default {
  size: [256, 180],
  gens: ['gen/grounds-a.js'],
  async maps(team, o, U) {
    const res = o.res || 1, W = Math.round(2048 * res), H = Math.round(1440 * res), ppu = W / 256;
    const raw = window.ground.table(team, Object.assign({ layout: 'stage', font: '400 100px "Anton"', wear: .3, depth: 1.5, grooves: true }, o,
      { raw: true, w: W, h: H, _view: [Math.round(1600 * res), Math.round(900 * res)], _oy: Math.round(270 * res) }));
    // geometry gets only the built relief (the pressed logo, word and grooves); paint noise, peel and scratches go to the normal map
    const n = W * H, coarse = U.blur(raw.relief, W, H, Math.max(1, 2.6 * res), 3), height = new Float32Array(n), detail = new Float32Array(n);
    const ex = o.relief ?? 1.25;
    for (let i = 0; i < n; i++) { height[i] = coarse[i] / ppu * ex; detail[i] = Math.max(-1.4, Math.min(1.4, raw.Hf[i] - coarse[i])); }   // the walls' residual stays out of the normal map (no stair stripes)
    const rough = new Float32Array(n), ccA = new Float32Array(n), ccR = new Float32Array(n), mott = window.ground.fbm(W, H, 120 * res, 3, 77);
    for (let i = 0; i < n; i++) { const r = raw.rec[i], s = raw.scratch ? raw.scratch[i] : 0;
      rough[i] = .62 + r * .25 + (mott[i] - .5) * .12 + s * .15; ccA[i] = 1 - r * .75; ccR[i] = Math.min(1, .15 + (mott[i] - .5) * .05 + s * 1.6 + r * .2); }
    const base = team.primary, dark = U.lum(base) < .12;
    return { W, H, color: U.rgbCanvas(raw.A, W, H), height, detail, rough, ccAmt: ccA, ccRough: ccR, normalScale: .9,
      segments: [Math.round(W / 2), Math.round(H / 2)],
      material: { clearcoat: 1, clearcoatRoughness: 1, envMapIntensity: dark ? .95 : .8, sheen: 0 },
      shadow: U.mixHex(base, '#000000', dark ? .55 : .62), bounce: U.mixHex(base, '#000000', .35) };
  },
};
