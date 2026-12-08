/* CREAM PAPER plug-in (round 2 look, approved 2026-12-04). The round 1 paper generator paints the stock (pulp clouds,
   fibres, worn edges, print marks); the stage folds it for real (three panels at slightly different angles catch the
   lamp differently, one corner lifts), the ink is a touch glossier than the stock (satin print), cloth-like sheen at
   grazing angles. opts.print(ctx, W, H) prints the content (a box score) into the sheet so it bends with the folds.
   A print function cannot cross to the worker, so a printed sheet is painted on the page (the stage decides). */
export default {
  size: [160, 100],
  gens: ['gen/grounds-a.js'],
  async maps(team, o, U, st, THREE) {
    const W = o.w || 2048, H = Math.round(W * o.size[1] / o.size[0]);
    const raw = window.ground.paper(Object.assign({ tone: '#EFE6D2', edges: .35, fold: 'thirds', grain: 1 }, o, { raw: true, w: W, h: H, team }));
    const color = U.rgbCanvas(raw.A, W, H), cx = color.getContext('2d');
    if (o.registration !== false) window.ground.marks(color, team, Math.random);
    // print: ink layer drawn on its own canvas, then laid on the stock with multiply (ink sits in the paper)
    const ink = U.canvas(W, H), ix = ink.getContext('2d');
    if (o.print) await o.print(ix, W, H);
    cx.globalCompositeOperation = 'multiply'; cx.drawImage(ink, 0, 0); cx.globalAlpha = .55; cx.drawImage(ink, 0, 0); cx.globalAlpha = 1;   // a second hit: ink density survives the lamp and the grade
    const ia = U.grab(ink), n = W * H, rough = new Float32Array(n), detail = new Float32Array(n);
    const hp = U.highpass(raw.Hf, W, H, 6);
    for (let i = 0; i < n; i++) { rough[i] = .9 - ia[i] * .32; detail[i] = hp[i] * .9 - ia[i] * .25; }
    // the folds (Z fold in thirds: a valley a third down, a mountain two thirds down) and a lifted corner, in world units
    const f = o.foldDepth ?? 3.2, lift = o.cornerLift ?? 3;
    const prof = v => { const k = [[0, .55], [1 / 3, 0], [2 / 3, 1], [1, .25]]; for (let j = 0; j < 3; j++) if (v <= k[j + 1][0]) { const t = (v - k[j][0]) / (k[j + 1][0] - k[j][0]); return k[j][1] + (k[j + 1][1] - k[j][1]) * t; } return .25; };
    const soft = v => { let s = 0, ws = 0; for (let d = -2; d <= 2; d++) { const w = 1 - Math.abs(d) / 3; s += prof(Math.min(1, Math.max(0, v + d * .008))) * w; ws += w; } return s / ws; };
    const edge = (u, v) => .35 * (Math.pow(Math.max(0, 1 - Math.min(u, 1 - u) / .06), 2) + Math.pow(Math.max(0, 1 - Math.min(v, 1 - v) / .06), 2));
    const fold = (u, v) => edge(u, v) + f * soft(v) + lift * Math.pow(Math.max(0, (u - .78) / .22) * Math.max(0, (v - .7) / .3), 2) + .6 * Math.pow(Math.max(0, (.12 - u) / .12) * Math.max(0, (.2 - v) / .2), 2);
    return { W, H, color, detail, rough, fold, normalScale: .8, segments: [200, Math.round(200 * H / W)],
      material: { roughness: 1, sheen: .45, sheenRoughness: .62, sheenColor: new THREE.Color(0xfff4e0), envMapIntensity: .25, side: THREE.DoubleSide },
      shadow: '#3a2a14' };
  },
};
