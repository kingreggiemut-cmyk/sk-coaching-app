/* sk-packs-r2/rack (2026-12-07): copied from sk-packs-r1/rack for the pack emblems. Additions, the six traits and the
   two state badges untouched:
     EMB3.C.define(key, spec)   add a trait (the four scheme emblems in emblems.js); the same spec format as below
     layer.pattern              {kind:'houndstooth', ink, cell, angle} woven into the twill face (multiplied, the weave shows)
     layer.logo                 {img, x, y, w, h, pad} a team logo printed on the twill face (the weave shows through it)
     layer.draw may draw an image: its alpha is the cut shape (the script A cut from crimson twill)
     EMB3.C.picture(key, S, q, light) -> Promise of a settled still on a canvas (shadow, twill, satin, lettering, one lamp),
                                the pack fronts carry these (no live loop on a pack)
   Copied from kr-ui/emblems-r3 for sk-picker-r1/a (2026-12-07). Only change: two more entries in TRAITS,
   'installready' and 'comingsoon', the scheme card's state badges in the same sewn twill.
   style-c.js: dev trait emblems round 3, style C, sewn tackle twill (2026-12-05).
   Every trait is its own cut shape, built from layered tackle twill pieces, each with its own twill colour and satin
   borders made by lib/stitch.js (sdf, twill, satin). The word is a twill strip with satin stitched letters (Anton, the kit's heavy title face, with a satin edge).
     generational  crown: five layers, black twill backing in metallic gold satin, gold crown face, jewel row, gold
                   satin balls, a cream band with the word; gold thread glints run the border, a slow shimmer, a rare
                   big glint (one at a time on the page, shared lock window.__krGlint)
     xfactor       X: black twill X with a hot orange satin edge, orange X, a hot yellow core, a slanted strip;
                   a pulse of heat runs round the edge on a beat
     superstar     star with points: a navy burst, a blue star, a small cream star, a swallowtail banner; a sweep of
                   light crosses it now and then
     star          star: two star layers and a straight strip; the satin catches the light on one tip now and then
     normal        shield: one plain grey layer, the word stitched straight onto it; nearly still
     bust          torn shield: dark backing, a red face torn open, the torn flap lifting at its edge, loose threads
                   swaying, a crooked strip with a torn end
   Contract: EMB3.C.mount(el, trait, {size, seed}) -> { enter(), exit(), destroy() }.
   enter() drops the layers on one by one while a needle runs each satin border, then the idle loop runs; exit() peels
   the top layers back and drops the base away. Both return Promises.
   Weight: layers are drawn once per trait and pixel size into canvases (stitch.js is heavy) and shared by every mount;
   a frame is drawImage calls plus the moving light (masked highlight canvases). One requestAnimationFrame for the
   whole file; emblems off screen and hidden tabs do not draw; reduced motion shows the settled still.
   Light: KRShine (lib/ui/shine.js) moves the lamp per emblem (own seed, own spring, one glint at a time); the satin
   border lights where its thread direction catches that lamp, so the sheen runs along the stitches.
   Sizes: 300 (big), 110 (card: lettering printed flat, no satin letters), 44 (row: base layers only, no word).
   Extras for test pages: EMB3.C.setClock(fn) drives every timer from fn() (ms), EMB3.C.still(bool), EMB3.C.ready(). */
(function () {
  'use strict';
  const EMB3 = window.EMB3 = window.EMB3 || {};
  const PI = Math.PI, TAU = PI * 2;
  const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v;
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const css = (c, a) => a == null ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mul = (c, k) => [clamp(c[0] * k, 0, 255), clamp(c[1] * k, 0, 255), clamp(c[2] * k, 0, 255)];
  const lift = (c, k) => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];
  const hash = (a, b = 0) => { const x = Math.sin(a * 127.1 + b * 311.7 + .5) * 43758.5453; return x - Math.floor(x); };
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const easeOut = x => 1 - Math.pow(1 - clamp(x), 3);
  const easeIn = x => Math.pow(clamp(x), 3);
  const backOut = (x, s) => { x = clamp(x); const u = x - 1; return 1 + (s + 1) * u * u * u + s * u * u; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, w | 0); c.height = Math.max(1, h | 0); return c; };
  const angDist = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
  const U0 = -30, UW = 260;   // every canvas covers design units -30..230 (the emblem lives in 0..200)

  /* ---------- where the libs live: load stitch.js and shine.js if the page has not ---------- */
  const HERE = (document.currentScript && document.currentScript.src) || location.href;
  const libUrl = p => new URL('../lib/' + p, HERE).href;
  const loadScript = src => new Promise((res, rej) => { const s = document.createElement('script'); s.src = src; s.onload = res; s.onerror = rej; document.head.appendChild(s); });
  let libsP = null;
  function libs() {
    if (!libsP) libsP = (async () => {
      if (!window.Stitch) await loadScript(libUrl('stitch.js'));
      if (!window.KRShine) await loadScript(libUrl('ui/shine.js')).catch(() => {});
      if (!document.querySelector('link[href*="family=Anton"]') && !document.fonts.check('40px Anton')) {
        const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = 'https://fonts.googleapis.com/css2?family=Anton&display=swap'; document.head.appendChild(l);
      }
      const t0 = Date.now();
      while (!document.fonts.check('40px Anton') && Date.now() - t0 < 4000) { try { await document.fonts.load('40px Anton'); } catch (e) {} await new Promise(r => setTimeout(r, 60)); }
    })();
    return libsP;
  }

  /* ---------- shapes in design units ---------- */
  const poly = pts => c => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const starPts = (cx, cy, R, r, n = 5, rot = -PI / 2) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = rot + i * PI / n, rr = i % 2 ? r : R; o.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return o; };
  const dots = list => c => list.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); });
  const union = (...fs) => c => fs.forEach(f => f(c));
  const rrect = (x0, y0, x1, y1, r) => c => { c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, r); c.fill(); };
  const shield = (x0, y0, x1, ym, yt) => c => {
    const mx = (x0 + x1) / 2; c.beginPath(); c.moveTo(x0 + 6, y0); c.quadraticCurveTo(mx, y0 + 7, x1 - 6, y0); c.lineTo(x1, y0 + 4); c.lineTo(x1, ym);
    c.quadraticCurveTo(x1, ym + (yt - ym) * .72, mx, yt); c.quadraticCurveTo(x0, ym + (yt - ym) * .72, x0, ym); c.lineTo(x0, y0 + 4); c.closePath(); c.fill();
  };
  const rot = (f, cx, cy, deg) => c => { c.save(); c.translate(cx, cy); c.rotate(deg * PI / 180); c.translate(-cx, -cy); f(c); c.restore(); };

  /* ---------- the six traits ---------- */
  const GOLD = '#e9b322', GOLD_HI = '#ffe08a';
  const TEAR = [[111, 34], [117, 48], [110, 59], [122, 69], [117, 81], [130, 89], [128, 100], [141, 103], [146, 109], [152, 112]];
  const TRAITS = {
    generational: { word: 'GENERATIONAL', mat: 'gold', stagger: 190, needle: 380, drift: .34, sheen: 1.15,
      layers: [
        { id: 'back', draw: union(poly([[24, 150], [12, 64], [48, 96], [64, 42], [84, 86], [100, 28], [116, 86], [136, 42], [152, 96], [188, 64], [176, 150]]),
            dots([[14, 60, 13], [64, 38, 13], [100, 24, 14], [136, 38, 13], [186, 60, 13]]), rrect(18, 110, 182, 160, 5)),
          twill: '#241805', borders: [{ c: GOLD_HI, w: 1.6, metal: 1 }, { c: GOLD, w: 6.2, metal: 1 }, { c: '#3a2600', w: 2.2 }], metal: 1 },
        { id: 'face', draw: poly([[36, 120], [27, 77], [54, 100], [68, 58], [86, 96], [100, 45], [114, 96], [132, 58], [146, 100], [173, 77], [164, 120]]),
          twill: '#cf9d08', angle: 22, borders: [{ c: GOLD, w: 3, metal: 1 }], metal: 1 },
        { id: 'jewels', draw: dots([[62, 109, 6.5], [100, 106, 8], [138, 109, 6.5]]), satinFill: '#f7efd9', borders: [{ c: GOLD, w: 2, metal: 1 }], row: 0, metal: 1 },
        { id: 'balls', draw: dots([[14, 60, 8], [64, 38, 8], [100, 24, 9], [136, 38, 8], [186, 60, 8]]), satinFill: '#e9b92c', borders: [{ c: '#6b4a00', w: 1.6 }], metal: 1 },
        { id: 'band', draw: rrect(26, 117, 174, 154, 3), twill: '#2a1d07', borders: [{ c: GOLD, w: 3.2, metal: 1 }, { c: '#3a2600', w: 1.4 }], metal: 1,
          text: { s: 'GENERATIONAL', x: 100, y: 135.5, h: 18, w: 134, ink: '#f2c53c', outline: '#140c02' } },
      ] },
    xfactor: { word: 'X-FACTOR', mat: 'foil', stagger: 180, needle: 330, drift: .26, sheen: .85,
      layers: [
        { id: 'back', draw: poly([[12, 14], [66, 14], [100, 62], [134, 14], [188, 14], [128, 96], [190, 180], [136, 180], [100, 130], [64, 180], [10, 180], [72, 96]]),
          twill: '#1c120b', borders: [{ c: '#ff9a1a', w: 5.2 }, { c: '#3a1a06', w: 2 }], hot: 1 },
        { id: 'face', draw: poly([[30, 24], [60, 24], [100, 80], [140, 24], [170, 24], [117, 96], [172, 170], [142, 170], [100, 112], [58, 170], [28, 170], [83, 96]]),
          twill: '#e07a1f', angle: 20, borders: [{ c: '#ffd9a0', w: 2.6 }] },
        { id: 'core', draw: poly([[100, 74], [118, 96], [100, 118], [82, 96]]), twill: '#ffc94a', angle: -30, borders: [{ c: '#fff1d0', w: 2 }], row: 0 },
        { id: 'strip', draw: poly([[30, 128], [184, 114], [176, 150], [22, 164]]), twill: '#241008', borders: [{ c: '#ff9a1a', w: 2.6 }], row: 0,
          text: { s: 'X-FACTOR', x: 102, y: 139.5, h: 21, w: 134, rot: -5.2, ink: '#ffb347', outline: '#120904' } },
      ] },
    superstar: { word: 'SUPERSTAR', mat: 'foil', stagger: 160, needle: 320, drift: .2, sheen: .85,
      layers: [
        { id: 'burst', draw: poly(starPts(100, 86, 98, 74, 16)), twill: '#1d3778', borders: [{ c: '#f2f5fc', w: 3.4 }, { c: '#0f1f45', w: 1.6 }] },
        { id: 'star', draw: poly(starPts(100, 84, 64, 26)), twill: '#3e68c4', angle: 24, borders: [{ c: '#e3ebfb', w: 3.2 }], zig: '#a9c1f2' },
        { id: 'small', draw: poly(starPts(100, 87, 24, 10)), twill: '#f6f2e6', borders: [{ c: '#7fa2e8', w: 2 }], row: 0 },
        { id: 'banner', draw: poly([[4, 140], [196, 140], [182, 158], [196, 176], [4, 176], [18, 158]]), twill: '#1d3778', borders: [{ c: '#f2f5fc', w: 2.8 }], row: 0,
          text: { s: 'SUPERSTAR', x: 100, y: 158, h: 21, w: 146, ink: '#f6f2e6', outline: '#0f1f45' } },
      ] },
    star: { word: 'STAR', mat: 'vinyl', stagger: 170, needle: 300, drift: .16, sheen: .7,
      layers: [
        { id: 'tab', draw: rrect(60, 128, 140, 174, 4), twill: '#16552d', borders: [{ c: '#f3ecd8', w: 2.6 }], row: 0,
          text: { s: 'STAR', x: 100, y: 159, h: 21, w: 62, ink: '#f3ecd8', outline: '#0b2e17' } },
        { id: 'star', draw: poly(starPts(100, 80, 70, 30)), twill: '#2f9455', angle: 24, borders: [{ c: '#f3ecd8', w: 3.8 }, { c: '#16552d', w: 1.6 }] },
      ] },
    normal: { word: 'NORMAL', mat: 'matte', stagger: 200, needle: 300, drift: .07, sheen: .38,
      layers: [
        { id: 'back', draw: shield(42, 26, 158, 94, 176), twill: '#4a4742', borders: [{ c: '#cfcabe', w: 3.2 }] },
        { id: 'face', draw: shield(54, 38, 146, 94, 162), twill: '#94908a', angle: 20, borders: [{ c: '#ece7da', w: 2.4 }],
          text: { s: 'NORMAL', x: 100, y: 96, h: 24, w: 84, ink: '#f4efe3', outline: '#34312c' } },
      ] },
    bust: { word: 'BUST', mat: 'matte', stagger: 170, needle: 300, drift: .1, sheen: .45,
      layers: [
        { id: 'back', draw: shield(38, 26, 162, 92, 178), twill: '#3a100c', borders: [{ c: '#8e3a32', w: 3 }] },
        { id: 'face', draw: shield(54, 40, 146, 94, 160), twill: '#c23b30', angle: 18, borders: [{ c: '#e2b8ae', w: 2.4 }],
          clip: { mode: 'out', draw: poly([...TEAR, [170, 112], [170, 20], [111, 20]]) }, fray: TEAR,
          threads: [{ a: [117, 50], len: 24, ph: 0 }, { a: [121, 71], len: 34, ph: 1.7 }, { a: [129, 92], len: 20, ph: 3.1 }] },
        { id: 'flap', draw: shield(54, 40, 146, 94, 160), twill: '#c23b30', angle: 18, borders: [{ c: '#e2b8ae', w: 2.4 }],
          clip: { mode: 'in', draw: poly([...TEAR, [170, 112], [170, 20], [111, 20]]) }, fray: TEAR, pivot: [148, 110], flap: 1,
          threads: [{ a: [119, 42], len: 15, ph: 2.4, row: 0 }] },
        { id: 'strip', draw: rot(rrect(34, 146, 162, 174, 3), 98, 160, -6), twill: '#2e0d0a', borders: [{ c: '#d9b9a8', w: 2.4 }], row: 0,
          clip: { mode: 'out', draw: rot(poly([[20, 136], [44, 140], [38, 148], [46, 155], [39, 163], [47, 171], [40, 182], [20, 184]]), 98, 160, -6) },
          fray: [[44, 140], [38, 148], [46, 155], [39, 163], [47, 171], [40, 182]].map(([x, y]) => { const a = -6 * PI / 180, dx = x - 98, dy = y - 160; return [98 + dx * Math.cos(a) - dy * Math.sin(a), 160 + dx * Math.sin(a) + dy * Math.cos(a)]; }),
          text: { s: 'BUST', x: 104, y: 160, h: 20, w: 84, rot: -6, ink: '#efe3cc', outline: '#8e2a22' } },
      ] },
    /* sk-picker-r1/a: two state badges in the same sewn twill, for scheme cards (no dev traits on a scheme) */
    installready: { word: 'INSTALL READY', mat: 'gold', stagger: 180, needle: 340, drift: .22, sheen: .95,
      layers: [
        { id: 'back', draw: dots([[100, 82, 76]]), twill: '#13254A', borders: [{ c: '#ffe08a', w: 1.6, metal: 1 }, { c: '#F3B222', w: 5.4, metal: 1 }, { c: '#0a1530', w: 2 }], metal: 1 },
        { id: 'face', draw: dots([[100, 82, 58]]), twill: '#1f3d78', angle: 20, borders: [{ c: '#e9eef8', w: 2.4 }], zig: '#8fa8d8' },
        { id: 'check', draw: poly([[58, 84], [74, 68], [92, 86], [130, 44], [147, 60], [92, 118]]), twill: '#F3B222', angle: -24, borders: [{ c: '#fff1c8', w: 2.4, metal: 1 }], row: 0, metal: 1 },
        { id: 'banner', draw: poly([[2, 138], [198, 138], [184, 157], [198, 176], [2, 176], [16, 157]]), twill: '#13254A', borders: [{ c: '#F3B222', w: 2.8, metal: 1 }], row: 0, metal: 1,
          text: { s: 'INSTALL READY', x: 100, y: 157, h: 20, w: 150, ink: '#F3B222', outline: '#0a1530' } },
      ] },
    comingsoon: { word: 'COMING SOON', mat: 'matte', stagger: 190, needle: 300, drift: .08, sheen: .45,
      layers: [
        { id: 'back', draw: dots([[100, 82, 72]]), twill: '#3a404c', borders: [{ c: '#cfd4dc', w: 3.2 }] },
        { id: 'face', draw: dots([[100, 82, 56]]), twill: '#7b8394', angle: 20, borders: [{ c: '#eef0f4', w: 2.2 }] },
        { id: 'hands', draw: union(rrect(94, 40, 106, 90, 5), rot(rrect(94, 76, 106, 120, 5), 100, 82, -62), dots([[100, 82, 10]])), twill: '#f3ecd8', angle: 10,
          borders: [{ c: '#3a404c', w: 1.8 }], row: 0 },
        { id: 'strip', draw: rrect(10, 138, 190, 176, 4), twill: '#262b35', borders: [{ c: '#cfd4dc', w: 2.6 }], row: 0,
          text: { s: 'COMING SOON', x: 100, y: 157, h: 20, w: 150, ink: '#f3ecd8', outline: '#15181f' } },
      ] },
  };
  const key = t => { const k = String(t || '').toLowerCase().replace(/[^a-z]/g, ''); return TRAITS[k] ? k : 'normal'; };

  /* ---------- small canvas tools ---------- */
  function maskOf(F, w, h, fn) {
    const c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let k = 0; k < F.length; k++) { const a = fn(F[k]); if (a > 0) { const p = k * 4; d[p] = d[p + 1] = d[p + 2] = 255; d[p + 3] = clamp(a) * 255; } }
    x.putImageData(im, 0, 0); return c;
  }
  const band = (a, b) => f => clamp(b - f + .5) * clamp(f - a + .5);
  const inside = e => f => clamp(e - f + .5);
  function shadowOnly(src, blur, dx, dy, alpha) {
    const c = mk(src.width, src.height), x = c.getContext('2d');
    x.filter = `blur(${Math.max(.3, blur)}px)`; x.drawImage(src, dx, dy); x.filter = 'none';
    x.globalCompositeOperation = 'source-in'; x.fillStyle = `rgba(30,16,6,${alpha})`; x.fillRect(0, 0, c.width, c.height); return c;
  }
  function resamplePoly(poly, step) {
    const out = []; let acc = 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > 40) continue;
      let t = acc; while (t < L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
      acc = t - L;
    }
    return out;
  }
  /* tack stitch: a zigzag just inside the twill edge, as on the jersey numbers */
  function zigzag(c, F, w, h, lvl, amp, step, color, lw) {
    const C = rgb(color), S_ = window.Stitch._;
    c.save(); c.lineCap = 'round';
    for (const p0 of S_.isolines(F, w, h, lvl)) {
      const pts = resamplePoly(p0, step); if (pts.length < 6) continue;
      const q = pts.map((p, i) => { const a = pts[(i + pts.length - 1) % pts.length], b = pts[(i + 1) % pts.length]; let nx = -(b[1] - a[1]), ny = b[0] - a[0]; const l = Math.hypot(nx, ny) || 1; const s = i % 2 ? 1 : -1; return [p[0] + nx / l * amp * s, p[1] + ny / l * amp * s]; });
      for (let i = 1; i < q.length; i++) {
        const a = q[i - 1], b = q[i]; if (Math.hypot(b[0] - a[0], b[1] - a[1]) > step * 4) continue;
        c.strokeStyle = 'rgba(20,10,0,.35)'; c.lineWidth = lw * 1.5; c.beginPath(); c.moveTo(a[0] + .4, a[1] + .7); c.lineTo(b[0] + .4, b[1] + .7); c.stroke();
        c.strokeStyle = css(mul(C, .95)); c.lineWidth = lw; c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
        c.strokeStyle = css(lift(C, .45), .7); c.lineWidth = lw * .4; c.beginPath(); c.moveTo(a[0] - .25, a[1] - .3); c.lineTo(b[0] - .25, b[1] - .3); c.stroke();
      }
    }
    c.restore();
  }
  /* frayed fibres along a torn edge */
  function fray(c, ptsU, xf, k, color, seed) {
    const C = rgb(color); let s = seed * 999 + 7; const R = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    const P = ptsU.map(([x, y]) => [x * xf.a + xf.e, y * xf.d + xf.f]);
    c.save(); c.lineCap = 'round';
    for (let i = 1; i < P.length; i++) {
      const a = P[i - 1], b = P[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
      for (let d = 0; d < L; d += .55 * k) {
        const x = a[0] + tx * d, y = a[1] + ty * d, side = R() < .5 ? 1 : -1, an = Math.atan2(tx * side, -ty * side) + (R() - .5) * 1.1, l = (.8 + R() * 2.6) * k;
        c.strokeStyle = css(R() < .5 ? lift(C, .3) : mul(C, .62), .85); c.lineWidth = Math.max(.6, .32 * k);
        c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(an + .5) * l * .5, y + Math.sin(an + .5) * l * .5, x + Math.cos(an) * l, y + Math.sin(an) * l); c.stroke();
      }
    }
    c.restore();
  }

  /* sk-packs-r2: houndstooth woven into the twill (the real 4 and 4 check on a 2/2 twill: warp up where (x + y) mod 4 < 2) */
  const HT = ['11110011', '11110110', '11111100', '11111001', '11000000', '10010000', '00110000', '01100000'];
  function weavePattern(face, P, xf, w, h) {
    const pc = mk(w, h), px = pc.getContext('2d'); px.setTransform(xf); px.rotate((P.angle || 0) * PI / 180);
    const c = P.cell || 2.4; px.fillStyle = P.ink || '#111';
    for (let y = -60; y < 300; y++) for (let x = -60; x < 300; x++) if (HT[((y % 8) + 8) % 8][((x % 8) + 8) % 8] === '1') px.fillRect(x * c - 40, y * c - 40, c + .02, c + .02);
    px.setTransform(1, 0, 0, 1, 0, 0); px.globalCompositeOperation = 'destination-in'; px.drawImage(face, 0, 0);
    const fx = face.getContext('2d'); fx.globalCompositeOperation = 'multiply'; fx.globalAlpha = P.alpha || .92; fx.drawImage(pc, 0, 0); fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1;
  }
  /* sk-packs-r2: a logo printed on the twill face, fitted in its box, the weave shows through the ink */
  function printLogo(face, G, xf, F, w, h, k, seed) {
    const im = G.img, ar = im.naturalWidth / im.naturalHeight; let lw = G.w, lh = G.w / ar; if (lh > G.h) { lh = G.h; lw = lh * ar; }
    const lc = mk(w, h), lx = lc.getContext('2d'); lx.setTransform(xf); lx.imageSmoothingQuality = 'high'; lx.drawImage(im, G.x + (G.w - lw) / 2, G.y + (G.h - lh) / 2, lw, lh);
    lx.setTransform(1, 0, 0, 1, 0, 0); lx.globalCompositeOperation = 'destination-in'; lx.drawImage(face, 0, 0);
    const fx = face.getContext('2d'); fx.drawImage(lc, 0, 0);
    const gw = window.Stitch._.twill(F, w, h, .5, '#8c8c8c', { cell: Math.max(1.3, 1.5 * k), seed: seed + 40, angle: -14, puff: 0 });
    const gx = gw.getContext('2d'); gx.globalCompositeOperation = 'destination-in'; gx.drawImage(lc, 0, 0);
    fx.globalCompositeOperation = 'overlay'; fx.globalAlpha = .55; fx.drawImage(gw, 0, 0); fx.globalCompositeOperation = 'source-over'; fx.globalAlpha = 1;
  }

  /* ---------- build one layer: twill face, satin border, lettering, highlight, shadow, needle path ---------- */
  async function buildLayer(L, S, q, lod, li) {
    const S_ = window.Stitch._, k = S / 200 * q, row = lod === 'row', bmul = row ? 1.7 : 1;
    const bws = (L.borders || []).map(b => Math.max(1.3 * q, b.w * k * bmul));
    const btot = bws.reduce((a, b) => a + b, 0), sp = clamp(S * q / 230, 1.05, 2.6);
    const W = Math.ceil(UW * k), fc = mk(W, W), fx = fc.getContext('2d');
    fx.setTransform(k, 0, 0, k, -U0 * k, -U0 * k); fx.fillStyle = '#fff'; L.draw(fx);
    const fd = fx.getImageData(0, 0, W, W).data;
    let x0 = W, y0 = W, x1 = 0, y1 = 0;
    for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) if (fd[(y * W + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    const pad = Math.ceil(btot + 4 * q + 2), ox = x0 - pad, oy = y0 - pad, w = x1 - x0 + 1 + 2 * pad, h = y1 - y0 + 1 + 2 * pad;
    const xf = new DOMMatrix([k, 0, 0, k, -U0 * k - ox, -U0 * k - oy]);
    const cov = new Float32Array(w * h); let cx = 0, cy = 0, cn = 0;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const X = x + ox, Y = y + oy; if (X < 0 || Y < 0 || X >= W || Y >= W) continue;
      const a = fd[(Y * W + X) * 4 + 3] / 255; cov[y * w + x] = a; if (a > .5) { cx += x; cy += y; cn++; }
    }
    cx /= cn || 1; cy /= cn || 1;
    const F = S_.sdf(cov, w, h);
    const seed = 3 + li * 7 + (L.id.length * 13);
    /* face: tackle twill, or satin all over for small stitched pieces (jewels, balls) */
    let face;
    if (L.satinFill) {
      let deep = 0; for (let i = 0; i < F.length; i++) if (-F[i] > deep) deep = -F[i];
      face = maskOf(F, w, h, inside(.4)); { const fx2 = face.getContext('2d'); fx2.globalCompositeOperation = 'source-in'; fx2.fillStyle = css(mul(rgb(L.satinFill), .78)); fx2.fillRect(0, 0, w, h); fx2.globalCompositeOperation = 'source-over'; }
      S_.satin(face.getContext('2d'), F, w, h, -deep - 1, .6, { color: L.satinFill, spacing: sp * .9, slant: 35, seed, spec: L.metal ? .9 : .55, specExp: L.metal ? 5 : 10 });
      /* the stitches never meet in the middle of a round piece: a domed core of the same thread fills it */
      const core = maskOf(F, w, h, inside(-deep * .42)), cx2 = core.getContext('2d'), C0 = rgb(L.satinFill);
      let mx = 0, my = 0, mn = 0; for (let i = 0; i < F.length; i++) if (F[i] < -deep * .42) { mx += i % w; my += (i / w) | 0; mn++; }
      cx2.globalCompositeOperation = 'source-in'; const g = cx2.createRadialGradient(mx / mn - deep * .25, my / mn - deep * .3, 0, mx / mn, my / mn, deep * .7);
      g.addColorStop(0, css(lift(C0, .55))); g.addColorStop(.5, css(C0)); g.addColorStop(1, css(mul(C0, .7))); cx2.fillStyle = g; cx2.fillRect(0, 0, w, h);
      face.getContext('2d').drawImage(core, 0, 0);
    } else {
      const twEdge = bws.length ? Math.min(bws[0] * .4, 2 * q) : .5;
      face = S_.twill(F, w, h, twEdge, L.twill, { cell: clamp(S / 120, 1.3, 2.7) * q, seed, angle: L.angle == null ? -14 : L.angle, puff: k * 200 * .025 });
      if (L.zig && !row) zigzag(face.getContext('2d'), F, w, h, -Math.max(2.2 * q, k * 3.2), Math.max(.7, k * .55), Math.max(1.6, k * 1.15), L.zig, Math.max(.6, k * .32));
      if (L.pattern) weavePattern(face, L.pattern, xf, w, h);
      if (L.logo) printLogo(face, L.logo, xf, F, w, h, k, seed);
    }
    await tick();
    /* satin borders, outer first, each throwing a soft shadow onto what is under it */
    const r = [bws.length ? -bws[0] * .18 : 0]; bws.forEach((b, i) => r.push((i ? r[i] : 0) + b));
    const bc = mk(w, h), bx = bc.getContext('2d');
    for (let i = bws.length - 1; i >= 0; i--) {
      const m = maskOf(F, w, h, band(r[i], r[i + 1]));
      const sh = shadowOnly(m, sp * 2.2, sp * .7, sp * 1.1, .55); const sx = sh.getContext('2d');
      sx.globalCompositeOperation = 'destination-in'; sx.drawImage(maskOf(F, w, h, inside(r[i] + .5)), 0, 0);
      bx.drawImage(sh, 0, 0);
      const B = L.borders[i];
      S_.satin(bx, F, w, h, r[i], r[i + 1], { color: B.c, spacing: sp, slant: 14, seed: seed + 20 + i, spec: B.metal ? .95 : .55, specExp: B.metal ? 5 : 10 });
    }
    await tick();
    /* lettering: satin stitched at the big size, printed flat on the card, none on the row */
    let deco = null;
    if (L.text && !row) {
      const T = L.text; deco = mk(w, h); const dx = deco.getContext('2d');
      const tc = mk(w, h), tx = tc.getContext('2d'); tx.setTransform(xf);
      tx.translate(T.x, T.y); tx.rotate((T.rot || 0) * PI / 180);
      tx.font = '100px Anton'; const asc = tx.measureText('H').actualBoundingBoxAscent || 72;
      const fs = 100 * T.h / asc; tx.font = `${fs}px Anton`; try { tx.letterSpacing = (T.h * .1).toFixed(2) + 'px'; } catch (e) {}
      const tw = tx.measureText(T.s).width, sxk = Math.min(1, T.w / tw);
      tx.scale(sxk, 1); tx.textAlign = 'center'; tx.textBaseline = 'alphabetic'; tx.fillStyle = '#fff'; tx.fillText(T.s, 0, T.h / 2);
      /* bolder than the font: the letters are grown out of their distance field, then an optional satin edge */
      const td = tx.getImageData(0, 0, w, h).data, tcov = new Float32Array(w * h);
      for (let i = 0; i < tcov.length; i++) tcov[i] = td[i * 4 + 3] / 255;
      const FT = S_.sdf(tcov, w, h), bold = T.h * (lod === 'big' ? .012 : .03) * k;
      for (let i = 0; i < FT.length; i++) FT[i] -= bold;
      const OUT = T.outline || (() => { const c = mul(rgb(T.ink), .6); return '#' + c.map(v => (v | 0).toString(16).padStart(2, '0')).join(''); })();
      const ow = Math.max(1.1 * q, T.h * (lod === 'big' ? .08 : .09) * k);
      let deep = 0; for (let i = 0; i < FT.length; i++) if (-FT[i] > deep) deep = -FT[i];
      const onStrip = maskOf(F, w, h, inside(0));
      const sh = shadowOnly(maskOf(FT, w, h, inside(ow)), sp * 1.6, sp * .5, sp * .9, .55); { const shx = sh.getContext('2d'); shx.globalCompositeOperation = 'destination-in'; shx.drawImage(onStrip, 0, 0); }
      dx.drawImage(sh, 0, 0);
      const solid = (lvl, color) => { const c = maskOf(FT, w, h, inside(lvl)), x = c.getContext('2d'); x.globalCompositeOperation = 'source-in'; x.fillStyle = color; x.fillRect(0, 0, w, h); return c; };
      if (lod === 'big') {
        /* tackle twill letters with a satin edge, as on the jersey numbers */
        dx.drawImage(S_.twill(FT, w, h, ow * .4, T.ink, { cell: clamp(S / 150, 1.2, 2.2) * q, seed: seed + 60, angle: 30, puff: T.h * k * .12 }), 0, 0);
        { const m2 = maskOf(FT, w, h, band(-ow * .2, ow)), sh2 = shadowOnly(m2, sp * 1.4, sp * .4, sp * .8, .5), s2x = sh2.getContext('2d'); s2x.globalCompositeOperation = 'destination-in'; s2x.drawImage(maskOf(FT, w, h, inside(-ow * .2)), 0, 0); dx.drawImage(sh2, 0, 0); }
        S_.satin(dx, FT, w, h, -ow * .2, ow, { color: OUT, spacing: sp * .8, slant: 30, seed: seed + 61, spec: .6 });
      } else {
        dx.drawImage(solid(ow, OUT), 0, 0);
        dx.drawImage(solid(0, T.ink), 0, 0);
        const hl = solid(-.6 * q, css(lift(rgb(T.ink), .3), .55)), hlx = hl.getContext('2d'); hlx.globalCompositeOperation = 'destination-out'; hlx.drawImage(solid(-.6 * q, '#000'), .5 * q, .7 * q);
        dx.drawImage(hl, -.3 * q, -.4 * q);
      }
      await tick();
    }
    /* torn layers: cut along the tear, then fray the cut edge */
    if (L.clip) {
      for (const c of [face, bc, deco]) { if (!c) continue; const x = c.getContext('2d'); x.save(); x.globalCompositeOperation = L.clip.mode === 'in' ? 'destination-in' : 'destination-out'; x.setTransform(xf); x.fillStyle = '#000'; L.clip.draw(x); x.restore(); }
    }
    if (L.fray) fray(face.getContext('2d'), L.fray, xf, k, L.twill, li + 3);
    /* highlight: the border threads (and satin faces and letters) lifted toward white, weighted by their own sheen */
    const hc = mk(w, h), hx = hc.getContext('2d'); hx.drawImage(bc, 0, 0); if (L.satinFill) hx.drawImage(face, 0, 0); if (deco && lod === 'big') hx.drawImage(deco, 0, 0);
    const hd = hx.getImageData(0, 0, w, h), d = hd.data, bA = new Uint8Array(w * h);
    for (let p = 0, i = 0; p < d.length; p += 4, i++) {
      const a = d[p + 3] / 255; bA[i] = d[p + 3]; if (a < .04) { d[p + 3] = 0; continue; }
      const Lm = (d[p] * .299 + d[p + 1] * .587 + d[p + 2] * .114) / 255, v = a * Math.pow(clamp((Lm - .12) / .8), 1.25);
      const lk = L.metal ? .5 : .62;
      d[p] = d[p] + (255 - d[p]) * lk; d[p + 1] = d[p + 1] + (255 - d[p + 1]) * lk; d[p + 2] = d[p + 2] + (255 - d[p + 2]) * (L.metal ? .3 : lk); d[p + 3] = v * 255;
    }
    hx.putImageData(hd, 0, 0);
    /* hot edge glow (X-Factor): the border alpha, blurred, in hot orange */
    let glow = null;
    if (L.hot) { glow = mk(w, h); const gx = glow.getContext('2d'); gx.filter = `blur(${Math.max(1, k * 2.4)}px)`; gx.drawImage(bc, 0, 0); gx.filter = 'none'; gx.globalCompositeOperation = 'source-in'; gx.fillStyle = '#ffb030'; gx.fillRect(0, 0, w, h); }
    /* the back of the piece, for the fold: cream stabilizer with the bobbin side of the satin showing through */
    const back = S_.felt(F, w, h, bws.length ? r[bws.length] : 0, '#e8e0cf', { seed: seed + 5 }), bkx = back.getContext('2d');
        { const sil = mk(w, h), sx3 = sil.getContext('2d'); sx3.drawImage(face, 0, 0); sx3.drawImage(bc, 0, 0); bkx.globalCompositeOperation = 'destination-in'; bkx.drawImage(sil, 0, 0); }
    bkx.globalCompositeOperation = 'source-atop'; bkx.globalAlpha = .42; bkx.drawImage(bc, 0, 0); bkx.globalAlpha = 1;
    /* drop shadow of the whole piece, at half resolution (it is soft anyway) */
    const m = Math.ceil(k * 7), shc = mk((w + 2 * m) / 2, (h + 2 * m) / 2), shx = shc.getContext('2d');
    shx.filter = `blur(${Math.max(.6, k * 1.1)}px)`; shx.drawImage(face, m / 2, m / 2, w / 2, h / 2); shx.drawImage(bc, m / 2, m / 2, w / 2, h / 2); shx.filter = 'none';
    shx.globalCompositeOperation = 'source-in'; shx.fillStyle = 'rgb(34,18,6)'; shx.fillRect(0, 0, shc.width, shc.height);
    /* the needle's path: the outermost border point per 2 degrees round the centre, where the border is really there */
    const lvl = bws.length ? r[bws.length] - bws[bws.length - 1] * .5 : 0, bins = new Array(180).fill(null);
    for (const pl of S_.isolines(F, w, h, lvl)) for (const p of pl) {
      const ix = p[0] | 0, iy = p[1] | 0; if (bA[iy * w + ix] < 40) continue;
      const a = Math.atan2(p[1] - cy, p[0] - cx), b = Math.min(179, ((a + PI) / TAU * 180) | 0), rr = Math.hypot(p[0] - cx, p[1] - cy);
      if (!bins[b] || rr > bins[b][2]) bins[b] = [p[0], p[1], rr];
    }
    let pmin = 1e9, pmax = -1e9; for (const b of bins) if (b) { const p = b[0] * .78 + b[1] * .626; if (p < pmin) pmin = p; if (p > pmax) pmax = p; }
    if (pmin > pmax) { pmin = 0; pmax = w * .78 + h * .626; }
    const piv = L.pivot ? [L.pivot[0] * k - U0 * k - ox, L.pivot[1] * k - U0 * k - oy] : [cx, cy];
    const threads = (L.threads || []).filter(t => !(row && t.row === 0)).map(t => ({ ...t, ax: t.a[0] * k - U0 * k - ox, ay: t.a[1] * k - U0 * k - oy }));
    return { L, ox, oy, w, h, face, bc, deco, back, hi: hc, glow, sh: shc, m, cx, cy, pmin, pmax, px: piv[0], py: piv[1], bins, k, threads, hasBorder: bws.length > 0 };
  }
  const tick = () => new Promise(r => setTimeout(r, 0));

  /* builds are shared: one per trait, size and pixel density */
  const builds = new Map();
  let queue = Promise.resolve();
  function build(trait, S, q) {
    const lod = S >= 150 ? 'big' : S >= 64 ? 'card' : 'row', id = `${trait}|${S}|${q}`;
    if (!builds.has(id)) {
      const p = queue = queue.then(async () => {
        await libs();
        const spec = TRAITS[trait], out = [];
        for (let i = 0; i < spec.layers.length; i++) { const L = spec.layers[i]; if (lod === 'row' && L.row === 0) continue; out.push(await buildLayer(L, S, q, lod, i)); await tick(); }
        return { spec, layers: out, lod, k: S / 200 * q, W: Math.ceil(UW * S / 200 * q) };
      });
      builds.set(id, p);
    }
    return builds.get(id);
  }

  /* ---------- clock, loop, visibility ---------- */
  let clock = () => performance.now();
  let STILL = false;
  const RM = () => STILL || matchMedia('(prefers-reduced-motion: reduce)').matches;
  const insts = new Set();
  let raf = 0;
  const tmp = { c: null, x: null };
  function getTmp(w, h) {
    if (!tmp.c || tmp.c.width < w || tmp.c.height < h) { tmp.c = mk(Math.max(w, tmp.c ? tmp.c.width : 0), Math.max(h, tmp.c ? tmp.c.height : 0)); tmp.x = tmp.c.getContext('2d'); }
    return tmp;
  }
  let lastLoop = 0;
  function loop() {
    raf = 0; const rt = performance.now();
    if (rt - lastLoop < 28) { raf = requestAnimationFrame(loop); return; }   // 30 fps at most (the speed check 2026-12-08)
    lastLoop = rt; const now = clock();
    for (const it of insts) {
      if (!it.B) continue;
      if (it.state === 'enter' && now >= it.t0 + it.enterDur) { it.state = 'idle'; it.res && it.res(); it.res = null; }
      if (it.state === 'exit' && now >= it.t0 + it.exitDur) { it.state = 'gone'; it.ctx.clearRect(0, 0, it.cv.width, it.cv.height); it.res && it.res(); it.res = null; }
      if (it.state === 'hidden' || it.state === 'gone') continue;
      if (!it.vis || document.hidden) continue;
      if (RM() && it.state === 'idle' && it.drewStill) continue;
      draw(it, now); it.drewStill = RM() && it.state === 'idle';
    }
    if (insts.size) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf && insts.size) raf = requestAnimationFrame(loop); };
  const io = 'IntersectionObserver' in window ? new IntersectionObserver(es => es.forEach(e => { const it = e.target.__emb3c; if (it) { it.vis = e.isIntersecting; it.drewStill = false; } }), { rootMargin: '80px' }) : null;

  /* timed events from the clock and the seed, so frames are repeatable */
  function event(t, P, J, dur, seed, salt) {
    const n = Math.floor(t / P);
    for (const m of [n - 1, n]) { const s = m * P + hash(m + salt * 31, seed) * J; const p = (t - s) / dur; if (p >= 0 && p < 1) return { p, m }; }
    return null;
  }

  /* ---------- light ---------- */
  function conicMask(c, cx, cy, prof) {
    const g = c.createConicGradient(0, cx, cy), N = 48;
    for (let i = 0; i <= N; i++) g.addColorStop(i / N, `rgba(255,255,255,${clamp(prof(i / N * TAU)).toFixed(3)})`);
    return g;
  }
  /* draw a highlight canvas masked by a fill style, added as light */
  function lightPass(ctx, src, w, h, fill, alpha, op) {
    if (alpha < .01) return;
    const T = getTmp(w, h), x = T.x;
    x.globalCompositeOperation = 'copy'; x.globalAlpha = 1; x.drawImage(src, 0, 0);
    x.globalCompositeOperation = 'destination-in'; x.fillStyle = fill; x.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = op || 'lighter'; ctx.globalAlpha = clamp(alpha); ctx.drawImage(T.c, 0, 0, w, h, 0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
  }
  function sparkle(ctx, x, y, s, a) {
    if (a < .02) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = clamp(a);
    const g = ctx.createRadialGradient(x, y, 0, x, y, s); g.addColorStop(0, 'rgba(255,252,235,1)'); g.addColorStop(.25, 'rgba(255,240,190,.55)'); g.addColorStop(1, 'rgba(255,230,160,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, s, 0, TAU); ctx.fill();
    ctx.fillStyle = 'rgba(255,250,230,.9)';
    for (const r of [0, PI / 2]) { ctx.save(); ctx.translate(x, y); ctx.rotate(r + PI / 4 * .15); ctx.beginPath(); ctx.ellipse(0, 0, s * 1.7, s * .09, 0, 0, TAU); ctx.fill(); ctx.restore(); }
    ctx.restore();
  }

  /* ---------- one frame of one emblem ---------- */
  function draw(it, now) {
    const { ctx, cv, B } = it, spec = B.spec, k = B.k, rm = RM(), n = B.layers.length;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height);
    const te = it.state === 'enter' ? now - it.t0 : 1e9, tx = it.state === 'exit' ? now - it.t0 : -1;
    const t = rm ? 4.2 + it.seed % 3 : (now - it.born) / 1000;   // idle clock in seconds
    /* the lamp: KRShine moves it per emblem; a slow drift of our own on top */
    let lx = .38, ly = .3, shs = .5;
    if (!rm) { const st = it.el.style; lx = parseFloat(st.getPropertyValue('--lx')) || lx; ly = parseFloat(st.getPropertyValue('--ly')) || ly; shs = parseFloat(st.getPropertyValue('--shine')) || shs; }
    const drift = rm ? 0 : Math.sin(t * spec.drift * 1.3 + it.seed) * .55 + Math.sin(t * spec.drift * .53 + it.seed * 2.1) * .35;
    const phi = Math.atan2(ly - .62, lx - .5) + drift;
    const S0 = spec.sheen * (.55 + shs * .8);
    const tr = it.trait, row = B.lod === 'row';
    /* trait events */
    const gBig = tr === 'generational' && !rm ? it.bigGlint(now) : null;
    const beat = tr === 'xfactor' && !rm ? ((t + it.seed * .37) % 2.3) / 2.3 : -1;
    const sweep = tr === 'superstar' && !rm ? event(t, 4.4, 1.6, 1.15, it.seed, 3) : null;
    const catchE = tr === 'star' && !rm ? event(t, 5.6, 2.6, .55, it.seed, 5) : null;
    const lastIdle = n - 1;
    let needle = null; const late = [];
    for (let i = 0; i < n; i++) {
      const Ly = B.layers[i], L = Ly.L;
      /* entrance: drop on, needle runs the border, lettering stitches in */
      const s0 = i * spec.stagger, dp = (te - s0) / 280;
      if (dp <= 0) continue;
      const ns = s0 + 200, np = clamp((te - ns) / spec.needle), wp = clamp((te - ns - spec.needle * .6) / 260);
      const e = backOut(dp, 1), lf = 1 - easeOut(dp);
      let press = 0;
      for (let j = i + 1; j < n; j++) { const x = te - (j * spec.stagger + 140); if (x > 0 && x < 220) press += Math.sin(PI * x / 220) * (1 - x / 220) * .05; }
      if (dp > .5 && dp < 1.3) press += Math.sin(PI * (dp - .5) / .8) * .025;   // its own landing: the press
      let sx = (1 + .16 * (1 - e)) * (1 - press), sy = sx, dx = 0, dy = -14 * (1 - e), r = (hash(i, it.seed) - .5) * .12 * (1 - e), alpha = clamp(dp / .25), lift = lf - press * 6;
      /* idle life per trait */
      if (L.flap) {
        const big = rm ? null : event(t, 6.5, 2.5, 1.6, it.seed, 9), bump = big ? Math.sin(PI * smooth(big.p)) : 0;
        r += (13 + (rm ? 0 : 2.5 * Math.sin(t * .9 + it.seed)) + 7 * bump) * PI / 180 * clamp(dp);
        lift += .12 + .25 * bump; sx *= 1 + .015 + .02 * bump; sy = sx; dx += 2.5 * clamp(dp); dy += 1.2 * clamp(dp);
      }
      /* exit: top layers peel back one by one, then the base drops away */
      let peel = 0, off = 0;
      if (tx >= 0) {
        if (i > 0) { const pp = clamp((tx - (n - 1 - i) * EX_STAG) / EX_FOLD); peel = smooth(clamp(pp / .7)); off = smooth((pp - .55) / .45); alpha *= 1 - off; }
        else { const pp = clamp((tx - (n - 1) * EX_STAG - 160) / 360), ee = easeIn(pp); dy += 44 * ee; r += .16 * ee; sx *= 1 - .08 * ee; sy = sx; alpha *= 1 - smooth((pp - .3) / .7); lift += .4 * ee; }
      }
      if (alpha <= .004) continue;
      ctx.save();
      ctx.translate(Ly.ox + Ly.px + dx * k, Ly.oy + Ly.py + dy * k); ctx.rotate(r); ctx.scale(sx, sy); ctx.translate(-Ly.px, -Ly.py);
      if (peel > 0) { foldDraw(ctx, Ly, peel, off, alpha, k); ctx.restore(); continue; }
      ctx.globalAlpha = alpha;
      /* shadow: further and softer while it is in the air */
      const so = (.5 + 6 * lift) * k, sa = clamp(.5 - .22 * lift, .12, .5) * alpha;
      ctx.globalAlpha = sa; ctx.drawImage(Ly.sh, -Ly.m + so * .5, -Ly.m + so, Ly.w + 2 * Ly.m, Ly.h + 2 * Ly.m);
      ctx.globalAlpha = alpha; ctx.drawImage(Ly.face, 0, 0);
      /* the border, revealed by the needle sweeping round from the upper left */
      if (Ly.hasBorder && np > 0) {
        if (np < 1) {
          const a0 = -PI * .75, a1 = a0 + np * TAU;
          ctx.save(); ctx.beginPath(); ctx.moveTo(Ly.cx, Ly.cy); ctx.arc(Ly.cx, Ly.cy, Ly.w + Ly.h, a0, a1); ctx.closePath(); ctx.clip(); ctx.drawImage(Ly.bc, 0, 0); ctx.restore();
          const b = Ly.bins[Math.min(179, ((((a1 + PI) % TAU) + TAU) % TAU / TAU * 180) | 0)];
          if (b) needle = { x: b[0], y: b[1], m: ctx.getTransform(), c: L.borders[L.borders.length - 1].c };
        } else ctx.drawImage(Ly.bc, 0, 0);
      }
      if (Ly.deco && wp > 0) {
        if (wp < 1) { ctx.save(); ctx.beginPath(); ctx.rect(0, 0, Ly.w * (.08 + .92 * wp), Ly.h); ctx.clip(); ctx.drawImage(Ly.deco, 0, 0); ctx.restore(); }
        else ctx.drawImage(Ly.deco, 0, 0);
      }
      /* loose threads (Bust) */
      if (Ly.threads.length) late.push({ m: ctx.getTransform(), Ly, L, show: clamp((te - ns - spec.needle) / 500) * alpha });
      /* the border closes: the whole satin ring catches the light once */
      const cf = te - (ns + spec.needle);
      if (cf > 0 && cf < 460 && Ly.hasBorder) lightPass(ctx, Ly.hi, Ly.w, Ly.h, '#fff', .8 * Math.pow(1 - cf / 460, 2) * alpha);
      /* light, once the border is on */
      const on = smooth(np) * alpha;
      if (on > .02) {
        const w = Ly.w, h = Ly.h, lw = row ? .9 : .55;
        let A = S0 * on;
        /* main sheen: the threads square to the lamp light up, two lobes that swing with it */
        const prof = a => { let v = Math.exp(-Math.pow(angDist(a, phi + PI / 2) / lw, 2)) + Math.exp(-Math.pow(angDist(a, phi - PI / 2) / lw, 2)) * .7;
          if (tr === 'generational' && L.metal) { v += 1.2 * Math.exp(-Math.pow(angDist(a, t * .8 + it.seed + i) / .16, 2)) + .5 * Math.exp(-Math.pow(angDist(a, -t * .45 + it.seed * 2 + i) / .3, 2)); if (gBig) v += 2.2 * Math.sin(PI * gBig.p) * Math.exp(-Math.pow(angDist(a, -PI + gBig.p * TAU * 1.1) / .22, 2)); }
          if (catchE && i === 0) v += 2 * Math.sin(PI * catchE.p) * Math.exp(-Math.pow(angDist(a, it.catchAng(catchE.m)) / .14, 2));
          return v * .62; };
        if (tr === 'generational') A *= .85 + .25 * Math.sin(t * 1.1 + i);   // the slow shimmer
        if (Ly.hasBorder || L.satinFill) lightPass(ctx, Ly.hi, w, h, conicMask(ctx, Ly.cx, Ly.cy, prof), A);
        /* the weave catches it too, gently, by the twill's own angle */
        if (!L.satinFill) { const wa = ((L.angle == null ? -14 : L.angle) * PI / 180); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = (.05 + .07 * Math.pow(Math.cos(phi - wa), 2)) * spec.sheen * on; ctx.drawImage(Ly.face, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
        /* X-Factor: heat runs round the edge on every beat */
        if (Ly.glow && beat >= 0) {
          const hp = easeOut(beat / .55), env = beat < .55 ? Math.sin(PI * beat / .55) : 0, ha = -PI * .75 + hp * TAU;
          const hprof = a => .18 + 1.1 * env * Math.exp(-Math.pow(angDist(a, ha) / .5, 2)) + .5 * env * Math.exp(-Math.pow(angDist(a, ha - .6) / .7, 2));
          const g = conicMask(ctx, Ly.cx, Ly.cy, hprof);
          lightPass(ctx, Ly.glow, w, h, g, (.55 + .3 * env) * on);
          lightPass(ctx, Ly.hi, w, h, g, (.5 + .5 * env) * on);
        }
        /* Superstar: a sweep of light crosses the whole emblem */
        if (sweep) {
          const gx = (smooth(sweep.p) * 1.3 - .15) * B.W - Ly.ox, gy = B.W * .5 - Ly.oy, g = ctx.createLinearGradient(gx - 17 * k, gy - 10 * k, gx + 17 * k, gy + 10 * k);
          g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.5, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
          const sa2 = Math.sin(PI * sweep.p) * on;
          lightPass(ctx, Ly.hi, w, h, g, sa2);
          lightPass(ctx, Ly.face, w, h, g, .38 * sa2);
          if (Ly.deco) lightPass(ctx, Ly.deco, w, h, g, .35 * sa2);
        }
        if (gBig && i === 0) { const ga = -PI + gBig.p * TAU * 1.1, b = Ly.bins[Math.min(179, ((((ga + PI) % TAU) + TAU) % TAU / TAU * 180) | 0)]; if (b) sparkle(ctx, b[0], b[1], 9 * k, Math.sin(PI * gBig.p) * 1.1); }
        if (catchE && i === 0) { const ca = it.catchAng(catchE.m), b = Ly.bins[Math.min(179, ((((ca + PI) % TAU) + TAU) % TAU / TAU * 180) | 0)]; if (b) sparkle(ctx, b[0], b[1], 11 * k, Math.sin(PI * catchE.p) * 1.2); }
      }
      ctx.restore();
    }
    for (const d of late) { ctx.save(); ctx.setTransform(d.m); drawThreads(ctx, d.Ly, d.L, t, rm, d.show, k); ctx.restore(); }
    if (needle && !row) drawNeedle(ctx, needle, k);
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1;
  }

  /* the fold back: a crease runs from the bottom right corner toward the top left; past it the piece flips over and
     shows its back (stabilizer and the bobbin side of the satin), lit at the crease and casting a shadow */
  const EX_STAG = 120, EX_FOLD = 520;
  const fold = { c: null, x: null };
  function foldDraw(ctx, Ly, f, off, alpha, k) {
    const w = Ly.w, h = Ly.h, dX = .78, dY = .626, P = Ly.pmax, s = Ly.pmax - (Ly.pmax - Ly.pmin) * .62 * f, big = (w + h) * 3;
    const half = (c, keepLess) => { const px = s * dX, py = s * dY, tX = -dY, tY = dX, sg = keepLess ? -1 : 1;
      c.beginPath(); c.moveTo(px + tX * big, py + tY * big); c.lineTo(px - tX * big, py - tY * big);
      c.lineTo(px - tX * big + dX * big * sg, py - tY * big + dY * big * sg); c.lineTo(px + tX * big + dX * big * sg, py + tY * big + dY * big * sg); c.closePath(); };
    /* what stays down */
    ctx.save(); half(ctx, true); ctx.clip();
    ctx.globalAlpha = .45 * alpha; ctx.drawImage(Ly.sh, -Ly.m + .5 * k, -Ly.m + k, w + 2 * Ly.m, h + 2 * Ly.m);
    ctx.globalAlpha = alpha; ctx.drawImage(Ly.face, 0, 0); ctx.drawImage(Ly.bc, 0, 0); if (Ly.deco) ctx.drawImage(Ly.deco, 0, 0);
    ctx.restore();
    /* the flap, mirrored over the crease, drawn into its own canvas so it can be shaded */
    const W2 = w * 2, H2 = h * 2, o2x = w * .6, o2y = h * .6;
    if (!fold.c || fold.c.width < W2 || fold.c.height < H2) { fold.c = mk(Math.max(W2, fold.c ? fold.c.width : 0), Math.max(H2, fold.c ? fold.c.height : 0)); fold.x = fold.c.getContext('2d'); }
    const x = fold.x; x.setTransform(1, 0, 0, 1, 0, 0); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.clearRect(0, 0, fold.c.width, fold.c.height);
    x.save(); x.translate(o2x, o2y); x.transform(1 - 2 * dX * dX, -2 * dX * dY, -2 * dX * dY, 1 - 2 * dY * dY, 2 * s * dX, 2 * s * dY);
    half(x, false); x.clip(); x.drawImage(Ly.back, 0, 0); x.restore();
    /* shading: bright where it curls over the crease, darker toward its far edge */
    x.save(); x.globalCompositeOperation = 'source-atop'; x.translate(o2x, o2y);
    const px = s * dX, py = s * dY, D = Math.max(20, (P - s)), g = x.createLinearGradient(px, py, px - dX * D, py - dY * D);
    g.addColorStop(0, 'rgba(255,250,235,.55)'); g.addColorStop(.12, 'rgba(255,250,235,0)'); g.addColorStop(.55, 'rgba(40,24,10,.06)'); g.addColorStop(1, 'rgba(40,24,10,.28)');
    x.fillStyle = g; x.fillRect(-o2x, -o2y, fold.c.width, fold.c.height); x.restore();
    /* lifting off at the end: it rises toward the lamp and fades */
    const lx = -(1.5 + 4 * off) * k * f, ly = -(2.5 + 7 * off) * k * f, sc = 1 + .04 * off;
    ctx.save(); ctx.translate(lx, ly); ctx.translate(w * .3, h * .3); ctx.scale(sc, sc); ctx.translate(-w * .3, -h * .3);
    ctx.globalAlpha = .4 * alpha * Math.min(1, f * 4); ctx.filter = `brightness(0) blur(${(1.5 + 4 * f + 6 * off) * k * .5}px)`;
    ctx.drawImage(fold.c, 0, 0, W2, H2, -o2x - lx * .9 + 1.2 * k, -o2y - ly * .9 + 2.4 * k, W2, H2); ctx.filter = 'none';
    ctx.globalAlpha = alpha; ctx.drawImage(fold.c, 0, 0, W2, H2, -o2x, -o2y, W2, H2);
    ctx.restore();
  }

  function drawThreads(ctx, Ly, L, t, rm, show, k) {
    if (show <= 0) return;
    const C = rgb(L.twill);
    ctx.save(); ctx.lineCap = 'round';
    for (const th of Ly.threads) {
      const Ln = th.len * k * (.3 + .7 * easeOut(show)), damp = 1 + 2.5 * (1 - easeOut(show));
      const sw = rm ? .12 : (.16 * Math.sin(t * 1.25 + th.ph) + .07 * Math.sin(t * 2.9 + th.ph * 1.7)) * damp;
      const ax = th.ax, ay = th.ay, ex = ax + Math.sin(sw) * Ln + Ln * .12, ey = ay + Math.cos(sw) * Ln;
      const c1x = ax + Ln * .18, c1y = ay + Ln * .3, c2x = ex - Math.sin(sw * 1.6) * Ln * .35, c2y = ey - Ln * .4;
      const path = () => { ctx.beginPath(); ctx.moveTo(ax, ay); ctx.bezierCurveTo(c1x, c1y, c2x, c2y, ex, ey); };
      ctx.globalAlpha = .35; ctx.strokeStyle = 'rgb(30,10,6)'; ctx.lineWidth = Math.max(1, 1.4 * k); ctx.save(); ctx.translate(.6 * k, 1.4 * k); path(); ctx.stroke(); ctx.restore();
      ctx.globalAlpha = 1; ctx.strokeStyle = css(mul(C, .95)); ctx.lineWidth = Math.max(.9, 1.5 * k); path(); ctx.stroke();
      ctx.strokeStyle = css(lift(C, .4), .85); ctx.lineWidth = Math.max(.4, .55 * k); ctx.save(); ctx.translate(-.25 * k, -.2 * k); path(); ctx.stroke(); ctx.restore();
      ctx.fillStyle = css(mul(C, .7)); ctx.beginPath(); ctx.arc(ex, ey, Math.max(.6, .75 * k), 0, TAU); ctx.fill();
    }
    ctx.restore();
  }

  function drawNeedle(ctx, nd, k) {
    ctx.save(); ctx.setTransform(nd.m);
    const x = nd.x, y = nd.y, a = -PI * .32, L = 34 * k, ex = x + Math.cos(a) * L, ey = y + Math.sin(a) * L;
    ctx.lineCap = 'round';
    ctx.strokeStyle = css(rgb(nd.c), .9); ctx.lineWidth = Math.max(.7, .45 * k); ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8 * k, y - 4 * k, ex - Math.cos(a) * 3 * k, ey - Math.sin(a) * 3 * k); ctx.stroke();
    ctx.strokeStyle = 'rgba(20,14,8,.35)'; ctx.lineWidth = Math.max(1.2, 1.6 * k); ctx.beginPath(); ctx.moveTo(x + 1.2 * k, y + 2 * k); ctx.lineTo(ex + 1.2 * k, ey + 2 * k); ctx.stroke();
    const g = ctx.createLinearGradient(x, y, ex, ey); g.addColorStop(0, '#f8f8f4'); g.addColorStop(.5, '#a9aeb4'); g.addColorStop(1, '#e8eaec');
    ctx.strokeStyle = g; ctx.lineWidth = Math.max(1.2, 1.8 * k); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(ex, ey); ctx.stroke();
    ctx.strokeStyle = '#7d8288'; ctx.lineWidth = Math.max(.5, .35 * k); ctx.beginPath(); ctx.ellipse(ex - Math.cos(a) * 3 * k, ey - Math.sin(a) * 3 * k, 1.8 * k, .6 * k, a, 0, TAU); ctx.stroke();
    sparkle(ctx, x, y, 3.2 * k, .8);
    ctx.restore();
  }

  /* ---------- the big gold glint: one at a time on the page ---------- */
  let glintBusyUntil = 0;
  function mount(el, trait, o = {}) {
    const tr = key(trait), S = Math.round(o.size || el.clientWidth || 110), seed = o.seed != null ? o.seed : (insts.size * 7 + 3);
    const q = (window.devicePixelRatio || 1) >= 1.5 ? 2 : 1.5;
    if (getComputedStyle(el).position === 'static') el.style.position = 'relative';
    const W = Math.ceil(UW * S / 200 * q), cv = document.createElement('canvas');
    cv.width = W; cv.height = W;
    Object.assign(cv.style, { position: 'absolute', left: (U0 / 200 * S) + 'px', top: (U0 / 200 * S) + 'px', width: (UW / 200 * S) + 'px', height: (UW / 200 * S) + 'px', pointerEvents: 'none' });
    cv.setAttribute('aria-label', 'Dev trait: ' + TRAITS[tr].word); cv.setAttribute('role', 'img');
    el.appendChild(cv);
    const it = { el, cv, ctx: cv.getContext('2d'), trait: tr, S, seed, state: 'hidden', vis: !io, born: clock(), B: null, res: null, drewStill: false, shine: null };
    it.catchAng = m => -PI / 2 + Math.floor(hash(m, seed + 5) * 5) * TAU / 5;
    let bgNext = clock() + 3500 + hash(seed, 2) * 5000, bgStart = -1;
    it.bigGlint = now => {
      if (bgStart >= 0) { const p = (now - bgStart) / 1300; if (p < 1) return { p }; bgStart = -1; bgNext = now + 7000 + Math.random() * 6000; }
      if (now > bgNext && it.state === 'idle' && it.vis && now > glintBusyUntil && !(window.__krGlint > performance.now())) {
        bgStart = now; glintBusyUntil = now + 1300; window.__krGlint = performance.now() + 1300; return { p: 0 };
      }
      return null;
    };
    el.__emb3c = it; if (io) io.observe(el);
    insts.add(it);
    const ready = build(tr, S, q).then(B => { it.B = B; if (window.KRShine && !RM()) it.shine = window.KRShine.add(el, { material: TRAITS[tr].mat, seed: seed * 13 + 5 }); kick(); });
    it.ready = ready;
    const spec = TRAITS[tr];
    return {
      el, canvas: cv, trait: tr, ready,
      async enter() {
        await ready; it.res && it.res();
        const n = it.B.layers.length;
        it.enterDur = (n - 1) * spec.stagger + 200 + spec.needle + (it.B.layers.some(l => l.deco) ? 260 : 0) + 120;
        it.born = clock(); it.drewStill = false;
        if (RM()) { it.state = 'idle'; it.t0 = clock() - it.enterDur; kick(); return; }
        it.state = 'enter'; it.t0 = clock(); kick();
        return new Promise(r => { it.res = r; });
      },
      async exit() {
        await ready; it.res && it.res();
        const n = it.B.layers.length; it.exitDur = (n - 1) * EX_STAG + 160 + 360;
        if (RM()) { it.state = 'gone'; it.ctx.clearRect(0, 0, cv.width, cv.height); return; }
        it.state = 'exit'; it.t0 = clock(); kick();
        return new Promise(r => { it.res = r; });
      },
      destroy() { insts.delete(it); if (io) io.unobserve(el); if (it.shine) it.shine.remove(); cv.remove(); delete el.__emb3c; it.res && it.res(); },
    };
  }

  /* sk-packs-r2: a settled still (no loop): every layer down, the satin lit once by a lamp at the upper left */
  async function picture(trait, S, q, o = {}) {
    const B = await build(key(trait), S, q), spec = B.spec, k = B.k, W = B.W, cv = mk(W, W), ctx = cv.getContext('2d');
    const phi = o.phi != null ? o.phi : -2.2, prof = a => (Math.exp(-Math.pow(angDist(a, phi + PI / 2) / .55, 2)) + Math.exp(-Math.pow(angDist(a, phi - PI / 2) / .55, 2)) * .7) * .62;
    for (const Ly of B.layers) {
      const L = Ly.L; ctx.save(); ctx.translate(Ly.ox, Ly.oy);
      ctx.globalAlpha = .5; ctx.drawImage(Ly.sh, -Ly.m + .25 * k, -Ly.m + .5 * k, Ly.w + 2 * Ly.m, Ly.h + 2 * Ly.m); ctx.globalAlpha = 1;
      ctx.drawImage(Ly.face, 0, 0); if (Ly.hasBorder) ctx.drawImage(Ly.bc, 0, 0); if (Ly.deco) ctx.drawImage(Ly.deco, 0, 0);
      if (Ly.hasBorder || L.satinFill) lightPass(ctx, Ly.hi, Ly.w, Ly.h, conicMask(ctx, Ly.cx, Ly.cy, prof), spec.sheen * .8 * (o.sheen ?? 1));
      if (!L.satinFill) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .06 * spec.sheen; ctx.drawImage(Ly.face, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
      ctx.restore();
    }
    cv.cssW = UW / 200 * S; cv.cssH = cv.cssW; cv.cssOff = U0 / 200 * S;   // the canvas covers design units -30..230
    return cv;
  }
  function define(k, spec) { TRAITS[k] = spec; }

  EMB3.C = {
    define, picture,
    key: 'C', name: 'Sewn twill',
    blurb: 'Layered tackle twill cut shapes with satin borders, sewn on one layer at a time.',
    traits: Object.keys(TRAITS),
    mount,
    /* build a trait at a size ahead of time (on an idle screen), so mount() finds it ready */
    warm(trait, size) { const q = (window.devicePixelRatio || 1) >= 1.5 ? 2 : 1.5; return build(key(trait), Math.round(size), q).then(() => true, () => false); },
    setClock(fn) { clock = fn || (() => performance.now()); insts.forEach(it => { it.drewStill = false; }); kick(); },
    still(v) { STILL = !!v; if (window.KRShine) window.KRShine.still(!!v); insts.forEach(it => { it.drewStill = false; }); kick(); },
    ready() { return Promise.all([...insts].map(it => it.ready)); },
  };
})();
