/* sk-packs-r2/rack (2026-12-07): copied from sk-packs-r1/rack. Round 2 additions (his notes: the words print solid and
   readable, the foil shine half as strong, every pack its own design):
     spec.print(api)   the pack's own front print (prints.js). api: fill(path, colour, metal), word(text, o), stroke(path, colour,
                       width, metal), houndstooth(path, ink, cell), both(fnAlbedo, fnMask). metal 0 = matte ink (the light
                       never washes it), 1 = bare foil. The tear guide and the seal rules print on every pack.
     spec.stickers     [{c, x, y, w, h, rot}] sewn pieces over the foil (the emblem, the team patches): matte, their own light
     spec.shine        how strong the foil catches the light (round 2: .5, half of round 1)
   sk-packs-r1/rack (2026-12-07): copied from sk-picker-r1/a/pack.js for the Pack Rack. Additions, marked RACK below, the
   print and the shader untouched (the Phenom front prints exactly as the picker's):
     spec.yearLines  the big word on two lines (['VEER N', 'SHOOT']); spec.yearStroke an ink keyline round it (unset: as the picker)
     spec.hole       a euro slot hang hole punched through the top seal (default on), so the pack hangs on a peg hook
     spec.back       the BACK print: {title, count, word, rows:[[label, value]], list:[...], book, bookImg, side} on the same
                     foil, a cream matte label panel with what is inside (used by a second pack for the turn over)
     FoilPack.field(W, H, q, seed)  -> Promise of the crinkle height field, painted in a worker (off the page's thread)
     pack.makeDesign(spec, field, mirror) -> a design kept in memory; pack.useDesign(d) uploads it (a few ms), so one
                     WebGL pack serves every pack on the rack (the rest are pictures)
     pack.snapshot(lx, ly, torn) -> a 2D canvas of the lit pack, patch included (torn = only the body under the tear line)
   Earlier note:
   pack.js: copied from kr-ui/pack-r1 for sk-picker-r1/a (2026-12-07). Only change: optional print lines
   (spec.pre, spec.yearInk, spec.sub, spec.teamY, spec.bandTop, spec.patchY, spec.yearPx) and printed logo roundels
   (spec.logos: [{img, x, y, r}]); with none of them set it prints as pack-r1.
   pack.js: King Reggie UI/UX style, the foil pack for a pack opening (pack round 1, 2026-12-04).
   Everything drawn in code: a printed design on coloured foil, a crinkle height field, and a WebGL foil shader
   (studio soft box reflections that follow a light, a hot specular, matte ink where the print sits).
   No images except the team logo, which arrives as the stitched patch canvas (stitch.js).

   const pack = FoilPack.create({w, h, res})        one pack element, reused across teams
   pack.el                                          the element to place (w x h CSS px)
   pack.setDesign(spec)                             spec: {body, band, ink, bandInk, year, title, team, brand, seed, patch}
                                                      body = foil colour, band = second team colour (printed band),
                                                      ink = print colour on the foil, bandInk = print colour on the band,
                                                      patch = a canvas from Stitch.logoPatch (sewn on the front)
   pack.render(lx, ly)                              draw with the light at (lx, ly), each -1..1 (x right, y up)
   pack.setTear(p)                                  0 sealed .. 1 strip fully torn (the strip lifts from the left)
   pack.stripEl                                     the torn strip element (the board flies it off)
   pack.tearY                                       the tear line, CSS px from the top
*/
(function (root) {
  'use strict';
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* the pack outline: crimped seals top and bottom with a serrated cut edge, the body pinches a little at the seals */
  const CRIMP = 46, TOOTH = 11;
  function outline(ctx, W, H) {
    ctx.beginPath();
    const n = Math.round(W / TOOTH), tw = W / n, d = 6;
    ctx.moveTo(0, d);
    for (let i = 0; i < n; i++) { ctx.lineTo(i * tw + tw / 2, 0); ctx.lineTo((i + 1) * tw, d); }
    // right side: straight along the seal, then a slight pinch into the body and out again
    ctx.lineTo(W, CRIMP);
    ctx.bezierCurveTo(W - 7, CRIMP + 40, W - 3, CRIMP + 120, W - 2, H / 2);
    ctx.bezierCurveTo(W - 3, H - CRIMP - 120, W - 7, H - CRIMP - 40, W, H - CRIMP);
    ctx.lineTo(W, H - d);
    for (let i = n; i > 0; i--) { ctx.lineTo(i * tw - tw / 2, H); ctx.lineTo((i - 1) * tw, H - d); }
    ctx.lineTo(0, H - CRIMP);
    ctx.bezierCurveTo(7, H - CRIMP - 40, 3, H - CRIMP - 120, 2, H / 2);
    ctx.bezierCurveTo(3, CRIMP + 120, 7, CRIMP + 40, 0, CRIMP);
    ctx.closePath();
  }

  /* the jagged tear line (CSS px), the same points every time for a seed */
  function tearLine(W, y0, seed) {
    const r = rng(seed + 31), pts = [];
    for (let x = 0, i = 0; x <= W + 0.1; x += 7, i++) pts.push([Math.min(x, W), y0 + (i % 2 ? 3.2 : -3.2) + (r() - .5) * 3.4]);
    return pts;
  }

  /* ---------- height field: pillow, crimp ridges, wrinkles off the seals, a few creases, crumpled facets ---------- */
  function heightField(W, H, q, seed) {
    const w = Math.round(W * q), h = Math.round(H * q), F = new Float32Array(w * h), r = rng(seed);
    // creases: long soft V folds across the body
    const creases = [];
    for (let i = 0; i < 5; i++) { const a = (r() - .5) * 1.4 + (i % 2 ? .5 : -.4), cx = W * (.15 + r() * .7), cy = H * (.2 + r() * .6);
      creases.push({ nx: Math.cos(a), ny: Math.sin(a), c: cx * Math.cos(a) + cy * Math.sin(a), k: (r() * .7 + .5) * (r() < .5 ? 1 : -1), len: 90 + r() * 160, px: cx, py: cy, tx: -Math.sin(a), ty: Math.cos(a) }); }
    // crumple facets: jittered cells with a random tilted plane each
    const cell = 64, gw = Math.ceil(W / cell) + 2, gh = Math.ceil(H / cell) + 2, cells = [];
    for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) cells.push({ x: (i - .5 + r()) * cell, y: (j - .5 + r()) * cell, a: (r() - .5) * .07, b: (r() - .5) * .07 });
    for (let py = 0; py < h; py++) {
      const y = py / q;
      for (let px = 0; px < w; px++) {
        const x = px / q, i = py * w + px;
        let v = 0;
        const inTop = y < CRIMP, inBot = y > H - CRIMP;
        if (inTop || inBot) {
          // seal: fine pressed ridges, slightly wavy
          v = 1.1 * Math.sin((x + vn(x * .02, y * .1, seed) * 6) * Math.PI * 2 / 4.6) + vn(x * .05, y * .05, seed + 3) * 2;
        } else {
          const u = x / W, vv = (y - CRIMP) / (H - 2 * CRIMP);
          // pillow: the body is filled, so it rises toward the middle and falls off at the edges and the seals
          v = 26 * Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), .55) * Math.pow(Math.sin(Math.PI * vv), .35);
          // wrinkles running off the seals into the body
          const dT = y - CRIMP, dB = H - CRIMP - y, dS = Math.min(dT, dB);
          const wr = Math.sin((x + vn(x * .012, 0, seed + 5) * 40) * Math.PI * 2 / 23) * (0.6 + vn(x * .03, 1, seed + 6));
          v += wr * 3.6 * Math.exp(-dS / 34);
          // side wrinkles where the pillow pinches
          const dE = Math.min(x, W - x);
          v += Math.sin((y + vn(0, y * .015, seed + 7) * 50) * Math.PI * 2 / 31) * 3.2 * Math.exp(-dE / 26);
          // creases
          for (const c of creases) { const d = x * c.nx + y * c.ny - c.c, along = (x - c.px) * c.tx + (y - c.py) * c.ty;
            const fall = Math.exp(-(along * along) / (2 * c.len * c.len)); v += c.k * 5 * Math.max(0, 1 - Math.abs(d) / 30) * fall; }
          // facets
          const ci = Math.floor(x / cell) + 1, cj = Math.floor(y / cell) + 1; let best = 1e9, bc = null;
          for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const cc = cells[(cj + dj) * gw + (ci + di)]; if (!cc) continue;
            const dx = x - cc.x, dy = y - cc.y, dd = dx * dx + dy * dy; if (dd < best) { best = dd; bc = cc; } }
          if (bc) v += (bc.a * (x - bc.x) + bc.b * (y - bc.y)) * sstep(0, 26, dS);
          v += (vn(x * .05, y * .05, seed + 9) - .5) * 1.6 + (vn(x * .3, y * .3, seed + 10) - .5) * .25;
        }
        F[i] = v;
      }
    }
    // soften the facet edges a touch (box blur 1 px, 2 passes)
    const T = new Float32Array(w * h);
    for (let p = 0; p < 2; p++) {
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; T[i] = (F[i] * 2 + F[y * w + Math.max(0, x - 1)] + F[y * w + Math.min(w - 1, x + 1)]) / 4; }
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = y * w + x; F[i] = (T[i] * 2 + T[Math.max(0, y - 1) * w + x] + T[Math.min(h - 1, y + 1) * w + x]) / 4; }
    }
    return { F, w, h };
  }

  /* ---------- the printed design: colour (albedo) and how much of each spot is bare foil (metal) ---------- */
  function design(W, H, q, s) {
    const A = mk(Math.round(W * q), Math.round(H * q)), M = mk(A.width, A.height);
    const a = A.getContext('2d'), m = M.getContext('2d');
    for (const c of [a, m]) { c.scale(q, q); c.save(); outline(c, W, H); c.clip(); }
    const both = (fnA, fnM) => { a.save(); fnA(a); a.restore(); m.save(); fnM(m); m.restore(); };
    // bare coloured foil everywhere
    a.fillStyle = s.body; a.fillRect(0, 0, W, H); m.fillStyle = '#fff'; m.fillRect(0, 0, W, H);
    if (s.back) { backPrint(a, m, W, H, s); for (const c of [a, m]) c.restore(); return { A, M }; }   // RACK: the back print
    if (s.print) { ownPrint(a, m, W, H, s, both); for (const c of [a, m]) c.restore(); return { A, M }; }   // r2: the pack's own print
    // printed sunburst from the patch in a deeper tint of the foil (thin ink, still mostly foil)
    const cx = W / 2, cy = s.patchY || 220;
    both(c => { c.globalAlpha = .22; c.fillStyle = '#000'; for (let i = 0; i < 36; i++) { const a0 = i / 36 * Math.PI * 2;
        if (i % 2) continue; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 900, a0, a0 + Math.PI * 2 / 36); c.closePath(); c.fill(); } },
      c => { c.globalAlpha = .12; c.fillStyle = '#000'; for (let i = 0; i < 36; i++) { const a0 = i / 36 * Math.PI * 2;
        if (i % 2) continue; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, 900, a0, a0 + Math.PI * 2 / 36); c.closePath(); c.fill(); } });
    // the band: a slanted slab of the second team colour, ink on foil (half matte)
    const bandTop = s.bandTop || 470, bandH = 104, sk = 28;
    const bandPath = c => { c.beginPath(); c.moveTo(-10, bandTop + sk); c.lineTo(W + 10, bandTop); c.lineTo(W + 10, bandTop + bandH); c.lineTo(-10, bandTop + bandH + sk); c.closePath(); };
    both(c => { bandPath(c); c.fillStyle = s.band; c.fill(); }, c => { bandPath(c); c.fillStyle = '#5a5a5a'; c.fill(); });
    // thin rules either side of the band in the ink colour (matte)
    const rule = (c, col, off, w) => { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-10, bandTop + sk - off); c.lineTo(W + 10, bandTop - off); c.stroke();
      c.beginPath(); c.moveTo(-10, bandTop + bandH + sk + off); c.lineTo(W + 10, bandTop + bandH + off); c.stroke(); };
    both(c => rule(c, s.ink, 9, 4), c => rule(c, '#222', 9, 4));
    // type helpers: the same text into both layers
    const text = (str, font, x, y, col, mcol, o = {}) => both(c => { c.font = font; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic';
        if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
        if (o.track) c.letterSpacing = o.track + 'px';
        if (o.maxW) { const w = c.measureText(str).width; if (w > o.maxW) { c.translate(x, y); c.scale(o.maxW / w, 1); x = 0; y = 0; } }
        c.fillStyle = col; c.fillText(str, x, y); },
      c => { c.font = font; c.textAlign = o.align || 'center'; if (o.rot) { c.translate(x, y); c.rotate(o.rot); x = 0; y = 0; }
        if (o.track) c.letterSpacing = o.track + 'px';
        if (o.maxW) { const w = c.measureText(str).width; if (w > o.maxW) { c.translate(x, y); c.scale(o.maxW / w, 1); x = 0; y = 0; } }
        c.fillStyle = mcol; c.fillText(str, x, y); });
    const slant = -Math.atan2(sk, W + 20);
    // the year: big, printed white ink straight onto the foil above the band
    // sk-picker-r1/a: an optional small line over the big word ("THE"), the big word in its own ink, a second line under the team
    if (s.pre) { // a small printed tab in deep ink so the word reads on bright foil
      both(c => { c.translate(W / 2, bandTop - 136); c.rotate(slant); c.fillStyle = s.preTab || '#0b1733'; c.beginPath(); c.roundRect(-46, -24, 92, 40, 4); c.fill(); },
        c => { c.translate(W / 2, bandTop - 136); c.rotate(slant); c.fillStyle = '#1c1c1c'; c.beginPath(); c.roundRect(-46, -24, 92, 40, 4); c.fill(); });
      text(s.pre, '700 32px "Barlow Condensed"', W / 2 + 6, bandTop - 124, s.yearInk || s.ink, '#1c1c1c', { rot: slant, track: 12 }); }
    if (s.yearLines || s.yearStroke) {   // RACK: the big word on one or two lines, with an ink keyline so it reads on bright foil
      const yl = s.yearLines || [s.year], px = s.yearPx || 150, font = `400 ${px}px Anton`;
      yl.forEach((str, k) => { const yy = bandTop + 16 - (yl.length - 1 - k) * px * .86;
        if (s.yearStroke) both(c => { c.font = font; c.textAlign = 'center'; c.letterSpacing = '2px'; c.translate(W / 2, yy); c.rotate(slant);
            const w = c.measureText(str).width; if (w > W - 56) c.scale((W - 56) / w, 1); c.lineJoin = 'round'; c.lineWidth = s.yearStrokeW || 12; c.strokeStyle = s.yearStroke; c.strokeText(str, 0, 0); },
          c => { c.font = font; c.textAlign = 'center'; c.letterSpacing = '2px'; c.translate(W / 2, yy); c.rotate(slant);
            const w = c.measureText(str).width; if (w > W - 56) c.scale((W - 56) / w, 1); c.lineJoin = 'round'; c.lineWidth = s.yearStrokeW || 12; c.strokeStyle = '#202020'; c.strokeText(str, 0, 0); });
        text(str, font, W / 2, yy, s.yearInk || s.ink, '#262626', { rot: slant, track: 2, maxW: W - 56 }); });
    } else
    text(s.year, `400 ${s.yearPx || 150}px Anton`, W / 2, bandTop + 16, s.yearInk || s.ink, '#262626', { rot: slant, track: 2, maxW: W - 56 });
    // DRAFT CLASS on the band
    text(s.title, '400 62px Anton', W / 2, bandTop + 80, s.bandInk, '#1c1c1c', { rot: slant, track: 3, maxW: W - 70 });
    // team name under the band, and the brand above the bottom seal
    text(s.team, `700 ${s.teamPx || 30}px "Barlow Condensed"`, W / 2, s.teamY || 636, s.ink, '#2a2a2a', { track: s.teamTrack ?? 4, maxW: W - 80 });   // RACK: teamPx / teamTrack for long playbook names
    if (s.sub) text(s.sub, '700 22px "Barlow Condensed"', W / 2, (s.teamY || 636) + 30, s.ink, '#2a2a2a', { track: 6, maxW: W - 80 });
    text(s.brand, '700 20px "Barlow Condensed"', W / 2, H - 16, s.ink, '#2a2a2a', { track: 8 });
    // the tear guide: a notch mark, a dotted line and the words, printed just under the top seal
    const ty = s.tearY;
    both(c => { c.strokeStyle = s.ink; c.globalAlpha = .75; c.setLineDash([2, 7]); c.lineWidth = 2.4; c.lineCap = 'round';
        c.beginPath(); c.moveTo(16, ty + 10); c.lineTo(W - 16, ty + 10); c.stroke(); },
      c => { c.strokeStyle = '#333'; c.setLineDash([2, 7]); c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, ty + 10); c.lineTo(W - 16, ty + 10); c.stroke(); });
    text('TEAR TO OPEN', '700 28px "Barlow Condensed"', W / 2, ty + 44, s.ink, '#2a2a2a', { track: 6 });
    // sk-picker-r1/a: printed roundels (cream ink disc, a ring in the band colour, a logo printed inside), matte, not foil
    (s.logos || []).forEach(L => both(c => { c.beginPath(); c.arc(L.x, L.y, L.r, 0, Math.PI * 2); c.fillStyle = s.band; c.fill();
        c.beginPath(); c.arc(L.x, L.y, L.r - 3.5, 0, Math.PI * 2); c.fillStyle = '#F4ECD8'; c.fill();
        const ar = L.img.naturalWidth / L.img.naturalHeight, bw = (L.r - 7) * 1.62; let w = bw, h = bw / ar; if (h > bw * .86) { h = bw * .86; w = h * ar; }
        c.drawImage(L.img, L.x - w / 2, L.y - h / 2, w, h); },
      c => { c.beginPath(); c.arc(L.x, L.y, L.r, 0, Math.PI * 2); c.fillStyle = '#1c1c1c'; c.fill(); }));
    // seals: the crimp bands carry a faint printed edge rule
    both(c => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, CRIMP - 3, W, 3); c.fillRect(0, H - CRIMP, W, 3); },
      c => { c.fillStyle = '#999'; c.fillRect(0, CRIMP - 3, W, 3); c.fillRect(0, H - CRIMP, W, 3); });
    for (const c of [a, m]) c.restore();
    // silhouette alpha into the albedo (outside the outline stays clear)
    return { A, M };
  }


  /* r2: the pack's own front, drawn by its print (prints.js) through a small api; every word is matte ink unless asked */
  const grey = v => { const n = Math.round(Math.max(0, Math.min(1, v)) * 255); return `rgb(${n},${n},${n})`; };
  const HT = ['11110011', '11110110', '11111100', '11111001', '11000000', '10010000', '00110000', '01100000'];
  function ownPrint(a, m, W, H, s, both) {
    const api = { W, H, CRIMP, a, m, both,
      fill(path, col, metal = 0) { both(c => { path(c); c.fillStyle = col; c.fill(); }, c => { path(c); c.fillStyle = grey(metal); c.fill(); }); },
      stroke(path, col, lw, metal = 0, dash) { both(c => { path(c); if (dash) c.setLineDash(dash); c.strokeStyle = col; c.lineWidth = lw; c.stroke(); },
        c => { path(c); if (dash) c.setLineDash(dash); c.strokeStyle = grey(metal); c.lineWidth = lw; c.stroke(); }); },
      /* o: font, x, y, color, metal, align, track, maxW, rot, stroke (outline colour), strokeW, under (a second, wider outline) */
      word(str, o) {
        const go = (c, fill, line, line2) => { c.font = o.font; c.textAlign = o.align || 'center'; c.textBaseline = 'alphabetic'; if (o.track != null) c.letterSpacing = o.track + 'px';
          c.translate(o.x, o.y); if (o.rot) c.rotate(o.rot); if (o.maxW) { const w = c.measureText(str).width; if (w > o.maxW) c.scale(o.maxW / w, 1); }
          c.lineJoin = 'round'; if (line2) { c.strokeStyle = line2; c.lineWidth = o.underW || (o.strokeW || 10) * 2; c.strokeText(str, 0, 0); }
          if (line) { c.strokeStyle = line; c.lineWidth = o.strokeW || 10; c.strokeText(str, 0, 0); } c.fillStyle = fill; c.fillText(str, 0, 0); };
        const g = grey(o.metal || 0);
        both(c => go(c, o.color, o.stroke, o.under), c => go(c, g, o.stroke ? g : null, o.under ? g : null));
      },
      /* a printed houndstooth (the woven 4 and 4 check), matte, inside a path */
      houndstooth(path, ink, cell, metal = 0) {
        both(c => { path(c); c.clip(); c.fillStyle = ink; for (let y = -2; y < H / cell + 2; y++) for (let x = -2; x < W / cell + 2; x++) if (HT[((y % 8) + 8) % 8][((x % 8) + 8) % 8] === '1') c.fillRect(x * cell, y * cell, cell + .3, cell + .3); },
          c => { path(c); c.clip(); c.fillStyle = grey(metal); c.fill(); });
      } };
    s.print(api, s);
    // the tear guide (every pack): the dotted line and the words, just under the top seal, matte
    const ty = s.tearY;
    both(c => { c.strokeStyle = s.tearInk || s.ink; c.globalAlpha = .8; c.setLineDash([2, 7]); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, ty + 10); c.lineTo(W - 16, ty + 10); c.stroke(); },
      c => { c.strokeStyle = '#000'; c.setLineDash([2, 7]); c.lineWidth = 2.6; c.lineCap = 'round'; c.beginPath(); c.moveTo(16, ty + 10); c.lineTo(W - 16, ty + 10); c.stroke(); });
    api.word('TEAR TO OPEN', { font: '700 36px "Barlow Condensed"', x: W / 2, y: ty + 48, color: s.tearInk || s.ink, track: 7 });
    both(c => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, CRIMP - 3, W, 3); c.fillRect(0, H - CRIMP, W, 3); }, c => { c.fillStyle = '#999'; c.fillRect(0, CRIMP - 3, W, 3); c.fillRect(0, H - CRIMP, W, 3); });
  }

  /* RACK: the back of the pack. The same foil, a cream label printed matte with what is inside (only the given content). */
  function backPrint(a, m, W, H, s) {
    const B = s.back, both = (fA, fM) => { a.save(); fA(a); a.restore(); m.save(); fM(m); m.restore(); };
    const fit = (c, str, max) => { const w = c.measureText(str).width; return w > max ? max / w : 1; };
    const txt = (str, font, x, y, col, o = {}) => both(c => { c.font = font; c.textAlign = o.align || 'left'; if (o.track) c.letterSpacing = o.track + 'px';
        const k = o.max ? fit(c, str, o.max) : 1; c.translate(x, y); c.scale(k, 1); c.fillStyle = col; c.fillText(str, 0, 0); },
      c => { c.font = font; c.textAlign = o.align || 'left'; if (o.track) c.letterSpacing = o.track + 'px';
        const k = o.max ? fit(c, str, o.max) : 1; c.translate(x, y); c.scale(k, 1); c.fillStyle = o.foil ? '#fff' : '#1c1c1c'; c.fillText(str, 0, 0); });
    // a faint printed sunburst, the same as the front, from the bottom
    both(c => { c.globalAlpha = .18; c.fillStyle = '#000'; for (let i = 0; i < 36; i += 2) { const a0 = i / 36 * Math.PI * 2; c.beginPath(); c.moveTo(W / 2, H * .55); c.arc(W / 2, H * .55, 900, a0, a0 + Math.PI / 18); c.closePath(); c.fill(); } },
      c => { c.globalAlpha = .1; c.fillStyle = '#000'; for (let i = 0; i < 36; i += 2) { const a0 = i / 36 * Math.PI * 2; c.beginPath(); c.moveTo(W / 2, H * .55); c.arc(W / 2, H * .55, 900, a0, a0 + Math.PI / 18); c.closePath(); c.fill(); } });
    // the pack's name across the top in its ink, straight on the foil
    { a.save(); a.font = '400 46px Anton'; a.letterSpacing = '1px'; const tw = a.measureText(B.title).width; a.restore();   // r2: left, the emblem sits top right; a long name prints smaller, never squashed
      const px = Math.max(28, Math.min(46, Math.floor(46 * (W - 160) / tw))); txt(B.title, `400 ${px}px Anton`, 30, 108, s.yearInk || s.ink, { align: 'left', track: 1, max: W - 160 }); }
    // the label: cream stock, printed matte, a rule in the body colour
    const L = { x: 26, y: 126, w: W - 52, h: 452 };
    both(c => { c.fillStyle = '#F4ECD8'; c.beginPath(); c.roundRect(L.x, L.y, L.w, L.h, 10); c.fill(); c.strokeStyle = s.body; c.lineWidth = 3; c.beginPath(); c.roundRect(L.x + 7, L.y + 7, L.w - 14, L.h - 14, 6); c.stroke(); },
      c => { c.fillStyle = '#161616'; c.beginPath(); c.roundRect(L.x, L.y, L.w, L.h, 10); c.fill(); });
    const ink = s.labelInk || '#1d1712', hue = s.labelHue || s.body;
    // the count: one big number and its word
    both(c => { c.font = '400 150px Anton'; c.textAlign = 'left'; c.fillStyle = hue; c.fillText(String(B.count), L.x + 30, L.y + 160); },
      c => { c.font = '400 150px Anton'; c.fillStyle = '#1c1c1c'; c.fillText(String(B.count), L.x + 30, L.y + 160); });
    a.save(); a.font = '400 150px Anton'; const nw = a.measureText(String(B.count)).width; a.restore();
    txt(B.word, '400 52px Anton', L.x + 48 + nw, L.y + 112, ink, { track: 1, max: L.w - nw - 80 });
    txt(B.side, '700 30px "Barlow Condensed"', L.x + 50 + nw, L.y + 154, hue, { track: 5, max: L.w - nw - 80 });
    // ready and coming soon, one row each
    let y = L.y + 214;
    const rule = yy => both(c => { c.strokeStyle = ink; c.globalAlpha = .45; c.setLineDash([5, 5]); c.lineWidth = 2; c.beginPath(); c.moveTo(L.x + 30, yy); c.lineTo(L.x + L.w - 30, yy); c.stroke(); },
      c => { c.strokeStyle = '#1c1c1c'; c.lineWidth = 2; c.beginPath(); c.moveTo(L.x + 30, yy); c.lineTo(L.x + L.w - 30, yy); c.stroke(); });
    rule(y - 34);
    B.rows.forEach(([lab, val]) => { txt(lab, '700 34px "Barlow Condensed"', L.x + 32, y, ink, { track: 2, max: L.w - 120 });
      txt(String(val), '400 40px Anton', L.x + L.w - 32, y + 2, hue, { align: 'right' }); y += 48; });
    rule(y - 30);
    // what is in it, one line each
    B.list.forEach(it => { both(c => { c.fillStyle = hue; c.translate(L.x + 40, y - 10); c.rotate(Math.PI / 4); c.fillRect(-5, -5, 10, 10); }, c => { c.fillStyle = '#1c1c1c'; c.translate(L.x + 40, y - 10); c.rotate(Math.PI / 4); c.fillRect(-5, -5, 10, 10); });
      let tw = 0; if (it.tag) { a.save(); a.font = '700 20px "Barlow Condensed"'; a.letterSpacing = '2px'; tw = a.measureText(it.tag).width; a.restore(); }
      txt(it.name, '700 30px "Barlow Condensed"', L.x + 58, y, ink, { max: L.w - 58 - 30 - (tw ? tw + 16 : 0) });
      if (it.tag) txt(it.tag, '700 20px "Barlow Condensed"', L.x + L.w - 30, y - 3, it.soon ? '#7a6a58' : hue, { align: 'right', track: 2 });
      y += 40; });
    // the playbook: its logo in a roundel and its name, on the foil under the label
    const by = L.y + L.h + 46;
    if (B.bookImg) both(c => { c.beginPath(); c.arc(62, by, 30, 0, Math.PI * 2); c.fillStyle = s.band; c.fill(); c.beginPath(); c.arc(62, by, 26, 0, Math.PI * 2); c.fillStyle = '#F4ECD8'; c.fill();
        const im = B.bookImg, ar = im.naturalWidth / im.naturalHeight; let w = 40, h = 40 / ar; if (h > 34) { h = 34; w = h * ar; } c.drawImage(im, 62 - w / 2, by - h / 2, w, h); },
      c => { c.beginPath(); c.arc(62, by, 30, 0, Math.PI * 2); c.fillStyle = '#1c1c1c'; c.fill(); });
    txt(B.book, '700 30px "Barlow Condensed"', 104, by + 11, s.ink, { track: 3, max: W - 130 });
    both(c => { c.fillStyle = 'rgba(0,0,0,.18)'; c.fillRect(0, CRIMP - 3, W, 3); c.fillRect(0, H - CRIMP, W, 3); }, c => { c.fillStyle = '#999'; c.fillRect(0, CRIMP - 3, W, 3); c.fillRect(0, H - CRIMP, W, 3); });
  }

  /* RACK: the hang hole, a euro slot punched through the top seal (centre x, y in CSS px) */
  const HOLE = { y: 23, w: 62, h: 13, r: 10 };
  function holePath(c, W) { const x = W / 2, y = HOLE.y; c.beginPath(); c.roundRect(x - HOLE.w / 2, y - HOLE.h / 2, HOLE.w, HOLE.h, HOLE.h / 2); c.moveTo(x + HOLE.r, y - 1); c.arc(x, y - 1, HOLE.r, 0, Math.PI * 2); }

  /* RACK: the height field in a worker, so four to ten packs never block the page */
  let pool = null, jobs = 0; const waits = {};
  function field(W, H, q, seed) {
    if (!pool) { try {
      const src = `const CRIMP=${CRIMP};${rng};${hash};${vn};const sstep=${sstep};${heightField};onmessage=e=>{const d=e.data,r=heightField(d.W,d.H,d.q,d.seed);postMessage({id:d.id,F:r.F,w:r.w,h:r.h},[r.F.buffer]);}`;
      const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })), n = Math.max(1, Math.min(4, (navigator.hardwareConcurrency || 4) - 1));
      pool = Array.from({ length: n }, () => { const w = new Worker(url); w.onmessage = e => { const r = waits[e.data.id]; delete waits[e.data.id]; r({ F: e.data.F, w: e.data.w, h: e.data.h }); }; return w; });
    } catch (e) { pool = []; } }
    if (!pool.length) return Promise.resolve(heightField(W, H, q, seed));
    const id = ++jobs; return new Promise(r => { waits[id] = r; pool[id % pool.length].postMessage({ id, W, H, q, seed }); });
  }

  /* ---------- WebGL ---------- */
  const VS = `attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
  const FS = `precision highp float;varying vec2 v;uniform sampler2D uA,uN;uniform vec2 uP;uniform vec2 uPx;uniform float uK;
  float box(vec2 r,vec2 c,vec2 s){vec2 d=(r-c)/s;return exp(-dot(d,d));}
  void main(){
    vec4 a=texture2D(uA,v); if(a.a<.004){gl_FragColor=vec4(0.);return;}
    vec3 base=a.rgb/a.a;
    vec4 nn=texture2D(uN,v); vec3 n=normalize(nn.xyz*2.-1.); float m=nn.a;
    vec3 V=vec3(0.,0.,1.); vec3 R=reflect(-V,n);
    vec2 c=uP*.62;
    // studio: one big soft box that follows the light, a long strip light across it, a dim room
    float e=box(R.xy,c,vec2(.34,.26))*1.35 + box(R.xy,vec2(-c.x*.6-.35,c.y*.4+.3),vec2(.9,.07))*.55 + .08+.06*R.y;
    vec3 L=normalize(vec3(uP*.85,.7)); vec3 Hh=normalize(L+V);
    float sp=pow(max(dot(n,Hh),0.),140.);
    float sp2=pow(max(dot(n,Hh),0.),18.);
    vec3 tint=max(base,vec3(.13));
    vec3 metal=tint*(.06+.22*(1.-uK)+1.3*e*uK) + mix(tint,vec3(1.),.55)*pow(e,3.)*.5*uK + vec3(1.)*sp*.9*uK + tint*sp2*.18*uK;
    vec3 ni=normalize(mix(vec3(0.,0.,1.),n,.4*uK)); float dif=max(dot(ni,L),0.); float spi=pow(max(dot(ni,Hh),0.),60.);
    vec3 ink=base*(.9+.12*dif) + vec3(1.)*spi*.12*uK;
    vec3 col=mix(ink,metal,m);
    gl_FragColor=vec4(col*a.a,a.a);
  }`;
  function sh(gl, t, src) { const s = gl.createShader(t); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }

  function create(o) {
    const W = o.w || 440, H = o.h || 700, q = o.res || 1.5;
    const el = document.createElement('div'); el.className = 'foilpack'; el.style.cssText = `position:absolute;width:${W}px;height:${H}px`;
    const glc = mk(Math.round(W * q), Math.round(H * q)); glc.className = 'fp-body'; glc.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:${H}px`;
    const strip = mk(Math.round(W * q), Math.round(120 * q)); strip.className = 'fp-strip'; strip.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:120px`;
    const edge = mk(Math.round(W * q), Math.round(120 * q)); edge.className = 'fp-edge'; edge.style.cssText = `position:absolute;left:0;top:0;width:${W}px;height:120px;pointer-events:none`;
    const patchWrap = document.createElement('div'); patchWrap.className = 'fp-patch'; patchWrap.style.cssText = 'position:absolute;pointer-events:none';
    el.append(glc, patchWrap, edge, strip);
    const gl = glc.getContext('webgl', { premultipliedAlpha: true, preserveDrawingBuffer: true, antialias: false });
    const pack = { el, stripEl: strip, edgeEl: edge, W, H, tearY: 76, ok: !!gl };
    /* r4: without WebGL (a locked down page) the pack still shows: its print drawn flat in 2D, a soft light over it */
    const g2 = gl ? null : glc.getContext('2d');
    if (!gl && !g2) return pack;
    let uP = null, uK = null, tA = null, tN = null, shineK = 1;
    if (gl) {
    const pr = gl.createProgram(); gl.attachShader(pr, sh(gl, gl.VERTEX_SHADER, VS)); gl.attachShader(pr, sh(gl, gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pr); gl.useProgram(pr);
    const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
    uP = gl.getUniformLocation(pr, 'uP'); uK = gl.getUniformLocation(pr, 'uK');
    const tex = (unit, name) => { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.uniform1i(gl.getUniformLocation(pr, name), unit); return t; };
    tA = tex(0, 'uA'); tN = tex(1, 'uN');
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    }
    let tearPts = null, tearP = 0;

    /* RACK: a design is made once (print, normals, patch, tear line) and kept; useDesign uploads it */
    pack.makeDesign = function (s, hf, mirror) {
      s = Object.assign({ year: '', title: 'DRAFT CLASS', team: '', brand: 'KINGMAKER PRO', seed: 7, ink: '#ffffff', bandInk: '#ffffff' }, s, { tearY: pack.tearY });
      const { A, M } = design(W, H, q, s);
      // silhouette alpha, and the hang hole punched through the top seal
      const ax = A.getContext('2d'); ax.save(); ax.globalCompositeOperation = 'destination-in'; ax.scale(q, q); outline(ax, W, H); ax.fillStyle = '#000'; ax.fill(); ax.restore();
      ax.setTransform(1, 0, 0, 1, 0, 0);   // design() leaves its scale on the context
      if (s.hole !== false) { ax.save(); ax.globalCompositeOperation = 'destination-out'; ax.scale(q, q); holePath(ax, W); ax.fillStyle = '#000'; ax.fill(); ax.restore();
        ax.save(); ax.scale(q, q); ax.globalCompositeOperation = 'source-atop'; ax.strokeStyle = 'rgba(0,0,0,.35)'; ax.lineWidth = 3; holePath(ax, W); ax.stroke(); ax.restore(); }
      hf = hf || heightField(W, H, q, s.seed);
      // normals (y up) and the foil amount from the print mask (mirror = the back of the same crinkled foil)
      const md = M.getContext('2d').getImageData(0, 0, M.width, M.height).data, N = new ImageData(hf.w, hf.h), nd = N.data, F = hf.F, w = hf.w, h = hf.h;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
        const xs = mirror ? w - 1 - x : x;
        const i = y * w + x, dx = (F[y * w + Math.min(w - 1, xs + 1)] - F[y * w + Math.max(0, xs - 1)]) * .5 * q * (mirror ? -1 : 1),
          dy = (F[Math.min(h - 1, y + 1) * w + xs] - F[Math.max(0, y - 1) * w + xs]) * .5 * q;
        let nx = -dx, ny = dy, nz = 1; const l = Math.hypot(nx, ny, nz); nx /= l; ny /= l; nz /= l;
        nd[i * 4] = (nx * .5 + .5) * 255; nd[i * 4 + 1] = (ny * .5 + .5) * 255; nd[i * 4 + 2] = (nz * .5 + .5) * 255; nd[i * 4 + 3] = md[i * 4];
      }
      let patch = null, patchPos = null;
      if (s.patch) { patch = s.patch; patchPos = [W / 2 - patch.cssW / 2, (s.patchY || 220) - patch.cssH / 2]; }
      return { A, N, patch, patchPos, stickers: s.stickers || [], shine: s.shine ?? 1, tearPts: tearLine(W, pack.tearY, s.seed) };
    };
    let cur = null;
    pack.useDesign = function (d) {
      if (cur === d) return; cur = d;
      if (gl) {
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tA); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d.A);
      gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, tN); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, d.N);
      }
      // the patch, sewn on above the year; r2: the sewn pieces (emblem, team patches), each placed and turned
      patchWrap.innerHTML = ''; patchWrap.style.left = '0px'; patchWrap.style.top = '0px';
      if (d.patch) { const p = d.patch; p.style.cssText = `position:absolute;left:${d.patchPos[0]}px;top:${d.patchPos[1]}px;width:${p.cssW}px;height:${p.cssH}px`; patchWrap.appendChild(p); }
      d.stickers.forEach(st => { const c = st.c; c.style.cssText = `position:absolute;left:${st.x}px;top:${st.y}px;width:${st.w}px;height:${st.h}px;transform:rotate(${st.rot || 0}deg)`; patchWrap.appendChild(c); });
      shineK = d.shine;
      tearPts = d.tearPts;
      // body keeps everything under the tear line, the strip everything above it
      glc.style.clipPath = 'polygon(' + ['0px ' + pack.tearY + 'px'].concat(tearPts.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px'), [W + 'px ' + H + 'px', '0px ' + H + 'px']).join(',') + ')';
      strip.style.transformOrigin = W + 'px ' + pack.tearY + 'px';
      edge.style.transformOrigin = W + 'px ' + pack.tearY + 'px';
      pack.setTear(tearP);
    };
    pack.setDesign = function (s, hf, mirror) { const d = pack.makeDesign(s, hf, mirror); cur = null; pack.useDesign(d); return d; };
    /* RACK: the lit pack as a picture (the rack shows these; only the pack in focus draws live) */
    pack.snapshot = function (d, lx, ly, torn) {
      pack.useDesign(d); const keep = tearP; pack.setTear(torn ? 1 : 0); pack.render(lx, ly);
      const c = mk(glc.width, glc.height), x = c.getContext('2d');
      x.save();
      if (torn) { x.scale(q, q); x.beginPath(); x.moveTo(0, pack.tearY); d.tearPts.forEach(p => x.lineTo(p[0], p[1])); x.lineTo(W, H); x.lineTo(0, H); x.closePath(); x.clip(); x.setTransform(1, 0, 0, 1, 0, 0); }
      x.drawImage(glc, 0, 0);
      if (d.patch) x.drawImage(d.patch, d.patchPos[0] * q, d.patchPos[1] * q, d.patch.cssW * q, d.patch.cssH * q);
      d.stickers.forEach(st => { x.save(); x.translate((st.x + st.w / 2) * q, (st.y + st.h / 2) * q); x.rotate((st.rot || 0) * Math.PI / 180); x.drawImage(st.c, -st.w / 2 * q, -st.h / 2 * q, st.w * q, st.h * q); x.restore(); });
      x.restore();
      if (torn) x.drawImage(edge, 0, 0);
      pack.setTear(keep);
      return c;
    };

    pack.render = function (lx, ly) {
      if (gl) { gl.viewport(0, 0, glc.width, glc.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
        gl.uniform2f(uP, lx, ly); gl.uniform1f(uK, shineK); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); }
      else if (cur) { g2.setTransform(1, 0, 0, 1, 0, 0); g2.clearRect(0, 0, glc.width, glc.height); g2.globalCompositeOperation = 'source-over'; g2.drawImage(cur.A, 0, 0);
        const gx = (lx * .5 + .5) * glc.width, gy = (.5 - ly * .5) * glc.height, gr = g2.createRadialGradient(gx, gy, 0, gx, gy, glc.width * .9);
        gr.addColorStop(0, `rgba(255,255,255,${.22 * shineK})`); gr.addColorStop(1, 'rgba(255,255,255,0)');
        g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = gr; g2.fillRect(0, 0, glc.width, glc.height); g2.globalCompositeOperation = 'source-over'; }
      // copy the strip from the body render, cut along the tear line
      const c = strip.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, strip.width, strip.height);
      c.save(); c.scale(q, q); c.beginPath(); c.moveTo(0, 0); c.lineTo(W, 0); for (let i = tearPts.length - 1; i >= 0; i--) c.lineTo(tearPts[i][0], tearPts[i][1]); c.closePath(); c.clip();
      c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(glc, 0, 0, strip.width, strip.height, 0, 0, strip.width, strip.height); c.restore();
      if (tearP > 0) { // the torn foil shows its pale paper-backed edge
        c.save(); c.scale(q, q); c.globalAlpha = Math.min(1, tearP * 4); c.strokeStyle = 'rgba(245,240,230,.95)'; c.lineWidth = 2.2; c.lineJoin = 'miter';
        c.beginPath(); tearPts.forEach((p, i) => i ? c.lineTo(p[0], p[1] - .8) : c.moveTo(p[0], p[1] - .8)); c.stroke(); c.restore(); }
    };

    pack.setTear = function (p) {
      tearP = Math.max(0, Math.min(1, p)); if (!tearPts) return;
      // the strip lifts from the left end, pivoting where it still holds on the right
      const ang = -tearP * 9;
      strip.style.transform = tearP ? `rotate(${ang}deg) translateY(${-tearP * 4}px)` : 'none';
      // the body's torn edge: pale rim along the part that is open, and the inside of the pack in shadow
      const c = edge.getContext('2d'); c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, edge.width, edge.height);
      if (!tearP) return;
      c.save(); c.scale(q, q);
      const open = W * Math.min(1, tearP * 1.15);
      c.beginPath(); tearPts.forEach((pp, i) => i ? c.lineTo(pp[0], pp[1]) : c.moveTo(pp[0], pp[1]));
      c.strokeStyle = 'rgba(248,244,236,.95)'; c.lineWidth = 2.4; c.save(); c.beginPath(); c.rect(0, 0, open, 200); c.clip();
      c.beginPath(); tearPts.forEach((pp, i) => i ? c.lineTo(pp[0], pp[1] + .6) : c.moveTo(pp[0], pp[1] + .6)); c.stroke();
      // a little shadow just under the rim where the strip still overhangs
      c.globalAlpha = .35 * Math.min(1, tearP * 3); c.strokeStyle = '#000'; c.lineWidth = 3; c.beginPath();
      tearPts.forEach((pp, i) => i ? c.lineTo(pp[0], pp[1] + 3.2) : c.moveTo(pp[0], pp[1] + 3.2)); c.stroke(); c.restore(); c.restore();
    };
    return pack;
  }

  root.FoilPack = { create, field, HOLE };
})(typeof window !== 'undefined' ? window : globalThis);
