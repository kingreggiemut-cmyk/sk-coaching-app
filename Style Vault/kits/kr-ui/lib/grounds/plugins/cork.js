/* CORK BOARD ON A WALL plug-in (round 2 look, approved 2026-12-04). The round 1 cork (gen/cork.js + gen/grounds-b.js
   wear: old pin holes, tape marks) is the face; the round 1 painted wood frame (grounds-b.js woodFrame) sits around it
   as real raised rails (rounded outer edge, flat face, bevel down to the cork), and the whole board stands off a dark
   painted wall, so the key throws the frame's shadow onto the cork and the board's shadow onto the wall.
   Real push pins on props: attachPins(stage) in ground-stage.js (prop.pins). Runs in the map worker. */
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
export default {
  size: [236, 150],
  gens: ['gen/grounds-a.js', 'gen/cork.js', 'gen/grounds-b.js'],
  async maps(team, o, U, st, THREE) {
    const res = o.res || 1, W = Math.round(2048 * res), H = Math.round(W * 150 / 236), ppu = W / 236;
    const bw = Math.round((o.board?.[0] || 190) * ppu), bh = Math.round((o.board?.[1] || 106) * ppu), fw = Math.round((o.frameW || 7.5) * ppu);
    const bx = Math.round((W - bw) / 2), by = Math.round((H - bh) / 2) + Math.round((o.boardDy || 0) * ppu);
    const color = U.canvas(W, H), cx = color.getContext('2d');
    // the wall behind: a dark warm paint with a breath of the team colour, a roller mottle
    const wallCol = o.wall || U.mixHex(U.mixHex('#2a2420', team.primary, .22), '#000000', .1);
    cx.fillStyle = wallCol; cx.fillRect(0, 0, W, H);
    const mott = window.ground.fbm(W, H, 140 * res, 3, 51), fine = window.ground.fbm(W, H, 6 * res, 2, 52);
    { const im = cx.getImageData(0, 0, W, H), d = im.data;
      for (let i = 0; i < W * H; i++) { const m = 1 + (mott[i] - .5) * .14 + (fine[i] - .5) * .05; d[i * 4] *= m; d[i * 4 + 1] *= m; d[i * 4 + 2] *= m; }
      cx.putImageData(im, 0, 0); }
    // the cork face (with its old pin holes and tape marks) and the painted frame around it
    const iw = bw - 2 * fw, ih = bh - 2 * fw;
    // the cork face's soft 0.7 px blur was approved as the page's GPU canvas draws it: in the worker this one canvas
    // stays on the GPU too (window.__gpu2d), so the granules come out the same
    window.__gpu2d = true;
    const face = await window.groundB.cork(team, { frame: 'none', w: iw, h: ih, seed: o.seed || 7, tone: o.tone });
    window.__gpu2d = false;
    cx.drawImage(face, bx + fw, by + fw);
    const frameCol = o.frameColor || team.primary;
    const fr = window.groundB.woodFrame(bw, bh, fw, o.frame === 'oak' ? null : frameCol, o.seed || 7);
    cx.save(); cx.beginPath(); cx.rect(bx, by, bw, bh); cx.rect(bx + fw, by + fw, iw, ih); cx.clip('evenodd'); cx.drawImage(fr, bx, by); cx.restore();
    // fields: height in world units (wall 0, cork face at the board's stand off, the frame rails above it)
    const n = W * H, height = new Float32Array(n), kind = new Uint8Array(n);   // 0 wall, 1 cork, 2 frame
    const stand = o.stand ?? 1.6, rail = o.rail ?? 3.4;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, lx = x - bx, ly = y - by;
      if (lx < 0 || ly < 0 || lx >= bw || ly >= bh) continue;
      const m = Math.min(lx, ly, bw - 1 - lx, bh - 1 - ly);
      if (m >= fw) { kind[i] = 1; height[i] = stand; continue; }
      const v = m / fw; let p;                                     // the rail profile: rounded outer edge, flat face, bevel in
      if (v < .18) p = Math.sin(v / .18 * Math.PI / 2); else if (v < .72) p = 1; else p = 1 - .55 * sstep(.72, 1, v);
      kind[i] = 2; height[i] = stand + rail * p;
    }
    // fine relief from the painted maps: cork granules (dark gaps sit low), wood grain, the wall's roller stipple
    const lum = U.grab(color, 0), g1 = U.grab(color, 1); for (let i = 0; i < n; i++) lum[i] = (lum[i] + g1[i]) * .5;
    const hp = U.highpass(lum, W, H, 3), detail = new Float32Array(n), rough = new Float32Array(n), ccA = new Float32Array(n);
    for (let i = 0; i < n; i++) { const k = kind[i];
      detail[i] = hp[i] * (k === 1 ? 9 : k === 2 ? 2.5 : 3) + (k === 0 ? (fine[i] - .5) * 1.2 : 0);
      rough[i] = k === 1 ? .96 : k === 2 ? .5 : .8; ccA[i] = k === 2 ? 1 : 0; }
    return { W, H, color, height: U.blur(height, W, H, Math.max(1, 1.2 * res), 2), detail, rough, ccAmt: ccA, ccRough: .32, normalScale: 1,
      segments: [Math.round(W / 2), Math.round(H / 2)],
      material: { clearcoat: .45, clearcoatRoughness: 1, envMapIntensity: .55, sheen: .15, sheenRoughness: .8, sheenColor: new THREE.Color(0xffe6c4) },
      shadow: '#2e1c0c', bounce: '#3a2614' };
  },
};
