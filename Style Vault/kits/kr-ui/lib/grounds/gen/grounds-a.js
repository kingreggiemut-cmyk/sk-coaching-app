/* grounds-a.js: King Reggie UI/UX style, grounds round 1, set A (2026-12-04).
   ROUND 2 COPY (grounds-r2/stage): adds opts.raw (return the albedo and height fields unlit, for the 3D ground stage),
   opts._oy (where the view box sits in a bigger map) and the 'stage' layout (word far, logo near: made for a perspective camera).
   WALLCORK COPY (grounds-r2/wallcork): wall() takes opts.raw (albedo + height + paint sheen, unlit) opts.x0 (where the word starts, 0..1) and opts.capMin (smallest cap height, share of H).
   Three ground templates, all drawn in code on a canvas (no texture files, no generated images).
   Every ground is a pure generator: a team spec in, a finished canvas out, so any team drops in.

   await ground.prep(team, 'img/')      loads the logo once: returns a copy of the team with logoImg, logoSrc, logoAR
                                         (fonts used by a ground must be loaded first: document.fonts.load)

   ground.table(team, opts)  TEAM TABLE: a table top in the main team colour, the logo and the team word pressed
                             into it (lit relief: bevelled walls, a lighter floor, the wall's shadow inside the recess).
       opts.layout  'center' (logo over the word) | 'side' (giant logo cropped off the left edge, word bottom right)
                    | 'pattern' (small logos pressed in rows, the word across the middle)
       opts.word    the pressed word (default team.name upper case)     opts.font  CSS font family (default Big Shoulders Display 900)
       opts.angle   0 = straight down, 8 to 20 = the table seen slightly angled (perspective, far edge softly out of focus)
       opts.grooves true = a routed groove inset round the table (default true)    opts.depth relief depth (default 1)
       opts.wear    0..1 scratches and scuffs on the paint (default .35)
   ground.wall(team, opts)   PAINTED TEAM WALL: the main colour rolled onto a wall, a giant team word painted on in the second colour.
       opts.surface 'block' (painted concrete block, default) | 'plaster' (smooth rolled wall)
       opts.word, opts.font (default Bowlby One), opts.over (how far the word runs past the right edge, 1.25 = 25% cropped)
       opts.wear    0..1 chips, lap marks and scuffs (default .4)
   ground.paper(opts)        CREAM PAPER STOCK: card stock for data heavy screens.
       opts.tone    paper colour (default #EFE6D2)   opts.team  optional, tints the print marks
       opts.registration  true = faint crop marks, targets and a colour bar, printed slightly out of register
       opts.edges   0..1 edge wear (yellowed, scuffed edges and corners)     opts.fold 'none' | 'half' | 'quarters' | 'thirds'
       opts.creases number of small creases (default 0)                      opts.grain fibre strength (default 1)
   Every generator takes opts.w, opts.h (default 1920 x 1080) and opts.seed. Returns an HTMLCanvasElement.

   How it works: each ground is built as two fields at full resolution: an albedo (the colour of the material) and a
   height field (the relief). The height field is lit with a single light (Lambert diffuse plus a small Blinn
   specular, both measured against flat so flat areas keep their true colour), then screen space light is added
   (a light pool, a vignette). Blurs are float box blurs (3 passes = near Gaussian) so the relief never bands. */
(function (root) {
  'use strict';
  /* ---------- small helpers ---------- */
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
    return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16) / 255); };
  const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const lumc = c => 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  function canvas(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }

  /* alpha (or a colour channel) of a canvas as a 0..1 field */
  function grab(c, ch = 3) { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data, f = new Float32Array(c.width * c.height);
    for (let i = 0; i < f.length; i++) f[i] = d[i * 4 + ch] / 255; return f; }

  /* separable float box blur, rx / ry radius, 3 passes */
  function blur(src, W, H, rx, ry = rx, passes = 3) {
    let a = Float32Array.from(src); const b = new Float32Array(W * H);
    rx = Math.round(rx); ry = Math.round(ry);
    for (let p = 0; p < passes; p++) {
      if (rx > 0) { const n = 2 * rx + 1;
        for (let y = 0; y < H; y++) { const o = y * W; let s = 0;
          for (let k = -rx; k <= rx; k++) s += a[o + Math.min(W - 1, Math.max(0, k))];
          for (let x = 0; x < W; x++) { b[o + x] = s / n; s += a[o + Math.min(W - 1, x + rx + 1)] - a[o + Math.max(0, x - rx)]; } }
      } else b.set(a);
      if (ry > 0) { const n = 2 * ry + 1;
        for (let x = 0; x < W; x++) { let s = 0;
          for (let k = -ry; k <= ry; k++) s += b[Math.min(H - 1, Math.max(0, k)) * W + x];
          for (let y = 0; y < H; y++) { a[y * W + x] = s / n; s += b[Math.min(H - 1, y + ry + 1) * W + x] - b[Math.max(0, y - ry) * W + x]; } }
      } else a.set(b);
    }
    return a;
  }
  /* smooth value noise on a grid of `cell` px (cx, cy for stretched noise), 0..1 */
  function vnoise(W, H, cell, seed, cy = cell) {
    const f = new Float32Array(W * H);
    for (let y = 0; y < H; y++) { const gy = y / cy, yi = Math.floor(gy), yf = gy - yi, v = yf * yf * (3 - 2 * yf);
      for (let x = 0; x < W; x++) { const gx = x / cell, xi = Math.floor(gx), xf = gx - xi, u = xf * xf * (3 - 2 * xf);
        const a = hash(xi, yi, seed), b = hash(xi + 1, yi, seed), c = hash(xi, yi + 1, seed), d = hash(xi + 1, yi + 1, seed);
        f[y * W + x] = a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; } }
    return f;
  }
  function fbm(W, H, cell, oct, seed) { const f = new Float32Array(W * H); let amp = 1, tot = 0;
    for (let o = 0; o < oct; o++) { const n = vnoise(W, H, cell / (1 << o), seed + o * 101); for (let i = 0; i < f.length; i++) f[i] += n[i] * amp; tot += amp; amp *= .5; }
    for (let i = 0; i < f.length; i++) f[i] /= tot; return f; }
  function white(W, H, seed) { const r = rng(seed), f = new Float32Array(W * H); for (let i = 0; i < f.length; i++) f[i] = r(); return f; }

  /* light an albedo with a height field. L = direction to the light. amt = how strong the relief shading is.
     spec / shin: Blinn specular (sp = optional per pixel specular weight). Flat stays exactly the albedo. */
  function light(W, H, A, Hf, o) {
    const L = norm(o.L || [-.55, -.65, .52]), hv = norm([L[0], L[1], L[2] + 1]), amt = o.amt ?? 1, spec = o.spec || 0, shin = o.shin || 40;
    const d0 = L[2], s0 = Math.pow(hv[2], shin), sp = o.sp, k = o.k || 1;
    const img = new ImageData(W, H), D = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, xl = x > 0 ? i - 1 : i, xr = x < W - 1 ? i + 1 : i, yu = y > 0 ? i - W : i, yd = y < H - 1 ? i + W : i;
      const dx = (Hf[xr] - Hf[xl]) * .5 * k, dy = (Hf[yd] - Hf[yu]) * .5 * k, il = 1 / Math.sqrt(dx * dx + dy * dy + 1);
      const nx = -dx * il, ny = -dy * il, nz = il;
      const df = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]) / d0, sh = 1 + (df - 1) * amt;
      let s = 0; if (spec) { const c = Math.max(0, nx * hv[0] + ny * hv[1] + nz * hv[2]); s = Math.max(0, Math.pow(c, shin) - s0) * spec * (sp ? sp[i] : 1); }
      D[i * 4] = (A[0][i] * sh + s) * 255; D[i * 4 + 1] = (A[1][i] * sh + s) * 255; D[i * 4 + 2] = (A[2][i] * sh + s) * 255; D[i * 4 + 3] = 255;
    }
    const c = canvas(W, H); c.getContext('2d').putImageData(img, 0, 0); return c;
  }
  function norm(v) { const l = Math.hypot(v[0], v[1], v[2]); return [v[0] / l, v[1] / l, v[2] / l]; }
  function albedo(W, H, col) { return [new Float32Array(W * H).fill(col[0]), new Float32Array(W * H).fill(col[1]), new Float32Array(W * H).fill(col[2])]; }

  /* screen space light: a soft pool of light and a vignette */
  function pool(c, o) {
    const x = c.getContext('2d'), W = c.width, H = c.height;
    if (o.pool) { const [px, py, pr, pa] = o.pool; const g = x.createRadialGradient(px * W, py * H, 0, px * W, py * H, pr * W);
      g.addColorStop(0, `rgba(255,248,235,${pa})`); g.addColorStop(1, 'rgba(255,248,235,0)');
      x.globalCompositeOperation = 'soft-light'; x.fillStyle = g; x.fillRect(0, 0, W, H); }
    if (o.vig) { const g = x.createRadialGradient(W * .5, H * .45, H * .35, W * .5, H * .5, W * .72);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(1, `rgba(${o.vigCol || '10,6,2'},${o.vig})`);
      x.globalCompositeOperation = 'multiply'; x.fillStyle = g; x.fillRect(0, 0, W, H); }
    x.globalCompositeOperation = 'source-over';
  }

  /* text and logo masks */
  function fontStr(font, px) { return /^\d/.test(font) ? font.replace(/\d+px/, px + 'px') : `${px}px ${font}`; }
  function capOf(ctx, font) { ctx.font = fontStr(font, 100); const m = ctx.measureText('H'); return m.actualBoundingBoxAscent / 100; }
  /* draws word so its cap height is `cap`, left edge at x (or centred when align = 'center'), baseline at y; maxW squeezes it */
  function drawWord(ctx, word, font, cap, x, y, o = {}) {
    const px = cap / capOf(ctx, font); ctx.font = fontStr(font, px);
    const track = (o.track || 0) * px; let w = 0; const ws = [...word].map(ch => { const a = ctx.measureText(ch).width; w += a + track; return a; }); w -= track;
    const sx = o.maxW && w > o.maxW ? o.maxW / w : 1;
    ctx.save(); ctx.translate(o.align === 'center' ? x - w * sx / 2 : x, y); ctx.scale(sx, 1); let cx = 0;
    [...word].forEach((ch, i) => { ctx.fillText(ch, cx, 0); cx += ws[i] + track; }); ctx.restore();
    return { w: w * sx, px };
  }
  function wordWidth(ctx, word, font, cap, track = 0) { const px = cap / capOf(ctx, font); ctx.font = fontStr(font, px);
    let w = 0; for (const ch of word) w += ctx.measureText(ch).width + track * px; return w - track * px; }

  /* the logo as a relief: alpha = the pressed shape, the logo's own colour areas step at different depths by luminance,
     so the art keeps its inner lines (like a die struck coin) */
  function logoRelief(W, H, img, boxes) {
    const c = canvas(W, H), x = c.getContext('2d');
    boxes.forEach(b => x.drawImage(img, b[0], b[1], b[2], b[3]));
    const d = x.getImageData(0, 0, W, H).data, a = new Float32Array(W * H), l = new Float32Array(W * H);
    for (let i = 0; i < a.length; i++) { a[i] = d[i * 4 + 3] / 255; l[i] = (0.2126 * d[i * 4] + 0.7152 * d[i * 4 + 1] + 0.0722 * d[i * 4 + 2]) / 255; }
    return { a, l };
  }
  function fitBox(ar, cx, cy, maxW, maxH) { let w = maxW, h = w / ar; if (h > maxH) { h = maxH; w = h * ar; } return [cx - w / 2, cy - h / 2, w, h]; }

  /* ================= 1. TEAM TABLE ================= */
  function table(team, o = {}) {
    const W = o.w || 1920, H = o.h || 1080, angle = o.angle || 0;
    if (o.raw) return tableFlat(team, o, W, H);
    if (!angle) { const c = tableFlat(team, o, W, H, 1); tablePost(c, team, o); return c; }
    // angled: render a wider, taller flat table, then project it row by row (each row scaled as it recedes)
    const k = Math.tan(angle * Math.PI / 180) * 1.5;
    const Ws = Math.ceil(W * (1 + k)) + 4, Hs = Math.ceil(H * (1 + k / 2)) + 4;
    const src = tableFlat(team, Object.assign({}, o, { _view: [W, H] }), Ws, Hs, 1);
    const out = canvas(W, H), x = out.getContext('2d'); x.imageSmoothingQuality = 'high';
    let v = Hs - 2;
    for (let y = H - 1; y >= 0; y--) { const sc = 1 + k * (1 - y / H); v -= sc;
      x.drawImage(src, (Ws - W * sc) / 2, Math.max(0, v), W * sc, sc, 0, y, W, 1); }
    // the far edge drifts out of focus (a shallow lens), the near edge stays sharp
    const b = canvas(W, H), bx = b.getContext('2d'); bx.filter = 'blur(3px)'; bx.drawImage(out, 0, 0); bx.filter = 'none';
    const m = canvas(W, H), mx = m.getContext('2d'); const g = mx.createLinearGradient(0, 0, 0, H * .55);
    g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); mx.fillStyle = g; mx.fillRect(0, 0, W, H);
    mx.globalCompositeOperation = 'source-in'; mx.drawImage(b, 0, 0); x.drawImage(m, 0, 0);
    tablePost(out, team, Object.assign({}, o, { _angled: true })); return out;
  }
  function tablePost(c, team, o) {
    const dark = lumc(rgb(team.primary)) < .12;
    pool(c, { pool: [.42, o._angled ? .55 : .34, .6, dark ? .26 : .22], vig: dark ? .5 : .4 });
  }
  function tableFlat(team, o, W, H) {
    const seed = o.seed || 11, layout = o.layout || 'center', word = (o.word || team.name || '').toUpperCase();
    const font = o.font || '900 100px "Big Shoulders Display"', depth = (o.depth ?? 1), wear = o.wear ?? .35;
    const [VW, VH] = o._view || [W, H], ox = (W - VW) / 2, oy = o._oy != null ? o._oy : H - VH;   // view box inside a bigger angled source
    const base = rgb(team.primary), L0 = lumc(base);
    // --- masks: the word, the logo, the grooves
    const wc = canvas(W, H), w = wc.getContext('2d'); w.fillStyle = '#fff';
    const img = team.logoImg, ar = team.logoAR || (img ? img.naturalWidth / img.naturalHeight : 1);
    let boxes = [];
    if (layout === 'stage') {   // round 2: word across the far side, a big logo nearer the camera
      boxes.push(fitBox(ar, ox + VW * .5, oy + VH * .6, VW * .5, VH * .58));
      drawWord(w, word, font, VH * .2, ox + VW * .5, oy + VH * .23, { align: 'center', track: .05, maxW: VW * .9 });
    } else if (layout === 'center') {
      boxes.push(fitBox(ar, ox + VW * .5, oy + VH * .36, VW * .44, VH * .46));
      drawWord(w, word, font, VH * .2, ox + VW * .5, oy + VH * .875, { align: 'center', track: .05, maxW: VW * .82 });
    } else if (layout === 'side') {
      const lh = VH * .92; boxes.push(fitBox(ar, ox + VW * .1, oy + VH * .4, lh * 1.5, lh));
      drawWord(w, word, font, VH * .2, ox + VW * .97, oy + VH * .91, { align: 'center', track: .05, maxW: VW * .62 });
      // right aligned: redraw by measuring
      w.clearRect(0, 0, W, H); const ww = Math.min(VW * .62, wordWidth(w, word, font, VH * .2, .05));
      drawWord(w, word, font, VH * .2, ox + VW * .95 - ww, oy + VH * .91, { track: .05, maxW: VW * .62 });
    } else { // pattern: small logos in offset rows, the word across the middle on a pressed band
      const cell = VH * .2, lw = cell * .55; let row = 0;
      for (let y = oy - cell * .5; y < H + cell; y += cell * .86, row++)
        for (let x = (row % 2) * cell * .5 - cell; x < W + cell; x += cell) {
          const cy = y + cell * .43; if (Math.abs(cy - (oy + VH * .5)) < VH * .2) continue;   // keep the word band clear
          boxes.push(fitBox(ar, x, cy, lw, lw * .8)); }
      drawWord(w, word, font, VH * .27, ox + VW * .5, oy + VH * .5 + VH * .135, { align: 'center', track: .06, maxW: VW * .86 });
    }
    const Mw = grab(wc);
    const LR = img ? logoRelief(W, H, img, boxes) : { a: new Float32Array(W * H), l: new Float32Array(W * H) };
    // grooves: a routed inset frame
    const gc = canvas(W, H), g = gc.getContext('2d');
    if (o.grooves ?? layout === 'center') { g.strokeStyle = '#fff'; g.lineWidth = 5; const m = VH * .055;
      g.beginPath(); g.roundRect(ox + m, oy + m, VW - 2 * m, VH - 2 * m, 18); g.stroke();
      g.lineWidth = 2.5; g.beginPath(); g.roundRect(ox + m + 16, oy + m + 16, VW - 2 * m - 32, VH - 2 * m - 32, 10); g.stroke(); }
    const Mg = grab(gc);

    // --- height: pressed word and logo (bevelled walls, flat floor), the logo's inner steps, routed grooves, a satin peel
    const Bw = blur(Mw, W, H, 2), La = blur(LR.a, W, H, 2), Ll = blur(LR.l, W, H, 1), Bg = blur(Mg, W, H, 1);
    const peel = blur(white(W, H, seed + 5), W, H, 1), mid = fbm(W, H, 90, 3, seed + 9);
    const Hf = new Float32Array(W * H), rec = new Float32Array(W * H), relief = new Float32Array(W * H);
    // logo: luminance ranks inside the art (light areas stand higher than dark ones)
    let lmin = 1, lmax = 0; for (let i = 0; i < Ll.length; i++) if (LR.a[i] > .9) { if (Ll[i] < lmin) lmin = Ll[i]; if (Ll[i] > lmax) lmax = Ll[i]; }
    const lr = Math.max(.05, lmax - lmin);
    const D = 7 * depth;
    for (let i = 0; i < Hf.length; i++) {
      const ww = sstep(.05, .95, Bw[i]), la = sstep(.05, .95, La[i]);
      const step = la * (.35 * ((Ll[i] - lmin) / lr));         // the logo's inner levels
      const r = Math.max(ww, la); rec[i] = r;
      relief[i] = -D * r + D * step - 3.2 * sstep(.1, .9, Bg[i]);
      Hf[i] = relief[i] + (peel[i] - .5) * .7 + (mid[i] - .5) * 2;
    }
    // --- albedo: painted table, a lighter floor in the recess (lighter still on dark tables), the wall's shadow on the floor
    const floorT = L0 < .06 ? .2 : L0 < .15 ? .14 : .08;
    const floor = mixc(base, [1, 1, 1], floorT);
    const A = albedo(W, H, base), mott = fbm(W, H, 260, 4, seed + 1), fine = white(W, H, seed + 3);
    // occlusion: points on the floor whose path toward the light runs back into the wall
    const dirx = -.64, diry = -.77, occ = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x; if (rec[i] < .02) continue; let s = 0;
      for (let d = 3; d <= 15; d += 3) { const xx = Math.round(x + dirx * d), yy = Math.round(y + diry * d);
        if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue; s += 1 - rec[yy * W + xx]; }
      occ[i] = rec[i] * s / 5; }
    const occB = blur(occ, W, H, 2);
    for (let i = 0; i < Hf.length; i++) {
      const m = 1 + (mott[i] - .5) * .05 + (fine[i] - .5) * .02, r = rec[i], sh = 1 - (o.raw ? .2 : .55) * occB[i];
      for (let ch = 0; ch < 3; ch++) A[ch][i] = (base[ch] + (floor[ch] - base[ch]) * r) * m * sh;
    }
    // --- scratches and scuffs: fine light lines in the paint, a few dull rub marks
    if (wear > 0) {
      const sc = canvas(W, H), s = sc.getContext('2d'), R = rng(seed + 21); s.lineCap = 'round';
      for (let n = 0; n < 420 * wear * (W * H) / (1920 * 1080); n++) {
        const x0 = R() * W, y0 = R() * H, a = (R() < .6 ? -.3 : 1.2) + R() * .6, Ln = 8 + R() * R() * 120;
        s.strokeStyle = `rgba(255,255,255,${.08 + R() * .26})`; s.lineWidth = .4 + R() * .6;
        s.beginPath(); s.moveTo(x0, y0); s.quadraticCurveTo(x0 + Math.cos(a) * Ln * .5 + R() * 4, y0 + Math.sin(a) * Ln * .5 + R() * 4, x0 + Math.cos(a) * Ln, y0 + Math.sin(a) * Ln); s.stroke(); }
      for (let n = 0; n < 14 * wear; n++) { const x0 = R() * W, y0 = R() * H, rr = 30 + R() * 90, gg = s.createRadialGradient(x0, y0, 0, x0, y0, rr);
        gg.addColorStop(0, 'rgba(255,255,255,.10)'); gg.addColorStop(1, 'rgba(255,255,255,0)'); s.fillStyle = gg; s.fillRect(x0 - rr, y0 - rr, rr * 2, rr * 2); }
      var Sa = grab(sc); const lift = L0 < .12 ? .32 : .2;
      for (let i = 0; i < Sa.length; i++) if (Sa[i] > 0) { const t = Sa[i] * lift; for (let ch = 0; ch < 3; ch++) A[ch][i] += (1 - A[ch][i]) * t; Hf[i] -= Sa[i] * .6; }
    }
    if (o.raw) return { W, H, A, Hf, rec, relief, scratch: typeof Sa !== 'undefined' ? Sa : null };
    // satin paint: a soft broad sheen, the bevels catch a little specular
    return light(W, H, A, Hf, { L: [-.55, -.65, .5], amt: .9, spec: L0 < .12 ? .5 : .35, shin: 22 });
  }

  /* ================= 2. PAINTED TEAM WALL ================= */
  function wall(team, o = {}) {
    const W = o.w || 1920, H = o.h || 1080, seed = o.seed || 23, surface = o.surface || 'block', wear = o.wear ?? .4;
    const word = (o.word || team.name || '').toUpperCase(), font = o.font || '400 100px "Anton"';
    const base = rgb(team.primary), sec0 = rgb(team.secondary || '#ffffff');
    const ink = lumc(sec0) > .85 ? rgb('#E3DCCA') : sec0;     // white paint reads as warm off white on a wall
    const R = rng(seed);
    // --- the wall's own relief
    const Hf = new Float32Array(W * H), A = albedo(W, H, base), joint = new Float32Array(W * H);
    if (surface === 'block') {
      const bh = Math.round(o.block || H / 8.6), bw = bh * 2, jw = Math.max(6, bh * .095);
      const pore = vnoise(W, H, 2.2, seed + 3), pore2 = vnoise(W, H, 5, seed + 4), face = fbm(W, H, 60, 3, seed + 5);
      for (let y = 0; y < H; y++) { const row = Math.floor(y / bh), ly = y - row * bh, off = (row % 2) * bw / 2;
        for (let x = 0; x < W; x++) { const i = y * W + x, bx = x + off + bh * .37, col = Math.floor(bx / bw), lx = bx - col * bw;
          const d = Math.min(lx, bw - lx, ly, bh - ly);
          const j = 1 - sstep(jw * .5 - 3, jw * .5 + 3, d); joint[i] = j;
          const bv = hash(col, row, seed);                                     // each block sits a touch proud or shy
          const p = (pore[i] > .78 ? (pore[i] - .78) * 9 : 0) + (pore2[i] > .82 ? (pore2[i] - .82) * 6 : 0);   // open pores the paint bridged
          Hf[i] = -3.4 * j + (1 - j) * ((bv - .5) * .6 + (face[i] - .5) * 1.3 - p * .7);
          const m = 1 + (bv - .5) * .03 - j * .05; for (let ch = 0; ch < 3; ch++) A[ch][i] *= m; } }
      Hf.set(blur(Hf, W, H, 1, 1, 2));                                      // the paint film softens every edge and pore
    } else {
      const tr = fbm(W, H, 220, 4, seed + 6);
      for (let i = 0; i < Hf.length; i++) Hf[i] = (tr[i] - .5) * 14;
    }
    // --- the roller: vertical passes, each with its own stipple, lap marks where passes overlap
    const passes = []; for (let x = -40; x < W; ) { const pw = 150 + R() * 140; passes.push([x, pw, (R() - .5) * .035, .7 + R() * .6]); x += pw - 18 - R() * 20; }
    const stip = blur(white(W, H, seed + 7), W, H, 1, 3, 2), stip2 = blur(white(W, H, seed + 8), W, H, 2, 5, 2);
    const passOf = new Int16Array(W), lap = new Float32Array(W);
    for (let x = 0; x < W; x++) { let pi = 0; for (let p = 0; p < passes.length; p++) if (x >= passes[p][0]) pi = p; passOf[x] = pi;
      const p = passes[pi], e = Math.min(x - p[0], p[0] + p[1] - x); lap[x] = e < 22 ? 1 - e / 22 : 0; }
    const fade = vnoise(W, H, 300, seed + 9, 900);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, p = passes[passOf[x]];
      const st = ((stip[i] - .5) * 2.6 + (stip2[i] - .5) * 2.6) * p[3];
      Hf[i] += st * (1 - joint[i] * .6) + lap[x] * .9;
      const m = 1 + p[2] * (.6 + fade[i] * .8) - lap[x] * .02 * (fade[i] > .5 ? 1 : 0);
      for (let ch = 0; ch < 3; ch++) A[ch][i] *= m; }
    // --- the giant word, painted on in the second colour, cropped off the right edge and a little off the bottom
    const wc = canvas(W, H), w = wc.getContext('2d'); w.fillStyle = '#fff';
    const over = o.over || 1.32, x0 = W * (o.x0 ?? .045);
    let cap = H * .7; const tw = wordWidth(w, word, font, cap, .02); cap = Math.max(H * (o.capMin ?? .56), Math.min(H * .9, cap * (W * over - x0) / tw));
    drawWord(w, word, font, cap, x0, H * .5 + cap * .5 + H * .07, { track: .02 });
    const rough = vnoise(W, H, 3, seed + 11), Mw0 = blur(grab(wc), W, H, 1), Mw = new Float32Array(W * H);
    for (let i = 0; i < Mw.length; i++) Mw[i] = sstep(.38, .62, Mw0[i] + (rough[i] - .5) * .18 - joint[i] * .06);
    // wear: chips where the word paint came off (more along block edges), base paint chips showing the grey block
    const chipN = fbm(W, H, 26, 3, seed + 13), chipF = vnoise(W, H, 6, seed + 14), scuff = fbm(W, H, 40, 3, seed + 15);
    const grey = rgb('#9b968c'), sp = new Float32Array(W * H);
    const edgeB = blur(Mw, W, H, 2);
    for (let i = 0; i < Mw.length; i++) {
      const y = (i / W) | 0, low = sstep(H * .62, H, y);
      let m = Mw[i];
      const chip = chipN[i] + chipF[i] * .25 + joint[i] * .18 + low * .12;
      const cutW = 1.1 - wear * .14;
      if (m > 0 && chip > cutW) m *= 1 - sstep(cutW, cutW + .02, chip);
      const t = m, rat = (A[0][i] + A[1][i] + A[2][i] + .03) / (base[0] + base[1] + base[2] + .03);   // keep the roller's light and dark
      for (let ch = 0; ch < 3; ch++) A[ch][i] += (ink[ch] * rat - A[ch][i]) * t;
      // the word's paint film: a hair thicker, a satin sheen, a ridge along the edge
      const ridge = Math.max(0, 1 - Math.abs(edgeB[i] - .5) * 3.2);
      Hf[i] += t * 1.2 + ridge * .8 * (Mw[i] > .02 ? 1 : 0);
      sp[i] = .5 + t * .3;
      // base paint chips off to the block below (small, fewer)
      const bc = chipF[i] * .7 + chipN[i] * .5 + joint[i] * .2 + low * .06;
      if (wear > 0 && bc > 1.14 - wear * .1) { const g = sstep(1.14 - wear * .1, 1.17 - wear * .1, bc);
        for (let ch = 0; ch < 3; ch++) A[ch][i] += (grey[ch] * (.92 + chipF[i] * .12) - A[ch][i]) * g; Hf[i] -= g * 1.1; sp[i] *= 1 - g; }
      // grime and scuffs low on the wall
      const gr = low * low * (.06 + (scuff[i] - .5) * .2) * wear * 2;
      if (gr > 0) for (let ch = 0; ch < 3; ch++) A[ch][i] *= 1 - gr;
    }
    // rubber scuffs: short dark strokes near the floor
    const sc = canvas(W, H), s = sc.getContext('2d'); s.lineCap = 'round';
    for (let n = 0; n < 60 * wear; n++) { const x = R() * W, y = H * (.78 + R() * .22), L = 10 + R() * 60;
      s.strokeStyle = `rgba(0,0,0,${.15 + R() * .3})`; s.lineWidth = 1 + R() * 2.5; s.beginPath(); s.moveTo(x, y); s.lineTo(x + L, y + (R() - .5) * 8); s.stroke(); }
    const Sa = grab(sc); for (let i = 0; i < Sa.length; i++) if (Sa[i]) for (let ch = 0; ch < 3; ch++) A[ch][i] *= 1 - Sa[i] * .5;
    if (o.raw) return { W, H, A, Hf, sp, joint, word: Mw };
    const c = light(W, H, A, Hf, { L: [-.18, -.82, .5], amt: .85, spec: .12, shin: 14, sp });
    // a wash of light from the ceiling, darker toward the floor and the corners
    const x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, H);
    g.addColorStop(0, 'rgba(255,250,240,.10)'); g.addColorStop(.5, 'rgba(255,250,240,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
    x.globalCompositeOperation = 'soft-light'; x.fillStyle = g; x.fillRect(0, 0, W, H); x.globalCompositeOperation = 'source-over';
    pool(c, { pool: [.45, -.05, .75, .2], vig: .36 });
    return c;
  }

  /* ================= 3. CREAM PAPER STOCK ================= */
  function paper(o = {}) {
    const W = o.w || 1920, H = o.h || 1080, seed = o.seed || 41, tone = rgb(o.tone || '#EFE6D2'), gs = o.grain ?? 1, edges = o.edges || 0;
    const A = albedo(W, H, tone), Hf = new Float32Array(W * H), R = rng(seed);
    // formation: the cloudy look of pulp, warm and soft
    const cloud = fbm(W, H, 70, 4, seed + 1), big = fbm(W, H, 500, 3, seed + 2), tooth = blur(white(W, H, seed + 3), W, H, 1, 1, 1), tooth2 = blur(white(W, H, seed + 4), W, H, 2, 2, 2);
    for (let i = 0; i < Hf.length; i++) {
      const m = 1 + ((cloud[i] - .5) * .045 + (big[i] - .5) * .03) * gs;
      A[0][i] *= m; A[1][i] *= m; A[2][i] *= m * (1 - (cloud[i] - .5) * .02);
      Hf[i] = ((tooth[i] - .5) * .9 + (tooth2[i] - .5) * .7 + (cloud[i] - .5) * 2.5) * gs;
    }
    // fibres: short curved pale and dark fibres, laid mostly one way, a rare coloured fleck
    const fc = canvas(W, H), f = fc.getContext('2d'); f.lineCap = 'round';
    const nF = Math.round(3600 * gs * W * H / (1920 * 1080));
    for (let n = 0; n < nF; n++) { const x0 = R() * W, y0 = R() * H, a = (R() - .5) * .9 + (R() < .25 ? 1.4 : 0), Ln = 5 + R() * R() * 34;
      const lightF = R() < .55; f.strokeStyle = lightF ? `rgba(255,253,245,${.12 + R() * .26})` : `rgba(120,96,62,${.05 + R() * .1})`;
      f.lineWidth = .4 + R() * .8; f.beginPath(); f.moveTo(x0, y0);
      f.quadraticCurveTo(x0 + Math.cos(a) * Ln * .5 + (R() - .5) * 5, y0 + Math.sin(a) * Ln * .5 + (R() - .5) * 5, x0 + Math.cos(a) * Ln, y0 + Math.sin(a) * Ln); f.stroke(); }
    for (let n = 0; n < 40 * gs; n++) { const x0 = R() * W, y0 = R() * H, a = R() * 6.3, Ln = 4 + R() * 10;
      f.strokeStyle = R() < .5 ? 'rgba(70,90,150,.28)' : 'rgba(160,70,60,.24)'; f.lineWidth = .6; f.beginPath(); f.moveTo(x0, y0); f.lineTo(x0 + Math.cos(a) * Ln, y0 + Math.sin(a) * Ln); f.stroke(); }
    for (let n = 0; n < 160 * gs; n++) { f.fillStyle = `rgba(90,70,45,${.15 + R() * .3})`; f.beginPath(); f.arc(R() * W, R() * H, .4 + R() * .9, 0, 7); f.fill(); }
    const fd = f.getImageData(0, 0, W, H).data;
    for (let i = 0; i < Hf.length; i++) { const a = fd[i * 4 + 3] / 255; if (!a) continue;
      for (let ch = 0; ch < 3; ch++) A[ch][i] += (fd[i * 4 + ch] / 255 - A[ch][i]) * a; Hf[i] += a * (fd[i * 4] > 200 ? .8 : -.4); }
    // folds: two planes meeting at a sharp crease, easing flat away from it (valley or mountain), a broken fibre line on the crease
    const folds = [];
    if (o.fold === 'half' || o.fold === 'quarters') folds.push(['v', W / 2, 1]);
    if (o.fold === 'quarters') folds.push(['h', H / 2, -1]);
    if (o.fold === 'thirds') { folds.push(['h', H / 3, 1]); folds.push(['h', H * 2 / 3, -1]); }
    const creaseLine = new Float32Array(W * H), wob = vnoise(W, H, 40, seed + 31);
    folds.forEach(([dir, pos, s], fi) => { const wdt = 260;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
        const d = (dir === 'v' ? x - pos : y - pos) + (wob[i] - .5) * 3;
        const ad = Math.abs(d); Hf[i] += s * (-4.5 * wdt / 100 * (1 - Math.exp(-ad / wdt)) - 1.6 * (1 - Math.exp(-ad / 6)));
        if (ad < 2.2) creaseLine[i] = Math.max(creaseLine[i], 1 - ad / 2.2); } });
    // small creases: short bent lines with a narrow tent profile
    for (let n = 0; n < (o.creases || 0); n++) {
      const cx = W * (.1 + R() * .8), cy = H * (.1 + R() * .8), a = R() * Math.PI, Ln = 50 + R() * 150, bend = (R() - .5) * .16, amp = (R() < .5 ? 1 : -1) * (1.2 + R() * 1.4), wdt = 4 + R() * 5;
      const x0 = Math.max(0, Math.floor(cx - Ln - wdt * 3)), x1 = Math.min(W, Math.ceil(cx + Ln + wdt * 3)), y0 = Math.max(0, Math.floor(cy - Ln - wdt * 3)), y1 = Math.min(H, Math.ceil(cy + Ln + wdt * 3));
      const ca = Math.cos(a), sa = Math.sin(a);
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) { const dx = x - cx, dy = y - cy; const u = dx * ca + dy * sa; let v = -dx * sa + dy * ca;
        const t = u / Ln; if (Math.abs(t) > 1) continue; v -= bend * Ln * t * t;          // a slight curve
        const env = Math.pow(1 - t * t, 2), av = Math.abs(v); if (av > wdt * 7) continue;
        const i = y * W + x; Hf[i] += amp * env * Math.exp(-av / wdt);
        if (av < 1.4) creaseLine[i] = Math.max(creaseLine[i], env * (1 - av / 1.4) * .7); }
    }
    for (let i = 0; i < Hf.length; i++) { const c = creaseLine[i]; if (c) { const m = 1 - c * .07; for (let ch = 0; ch < 3; ch++) A[ch][i] *= m; } }
    // edge wear: the sheet yellows and greys toward its edges, corners scuffed, a few nicks
    if (edges > 0) { const ed = fbm(W, H, 30, 3, seed + 41), yel = rgb('#D9C59A');
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x;
        const d = Math.min(x, y, W - 1 - x, H - 1 - y), cd = Math.min(Math.hypot(x, y), Math.hypot(W - x, y), Math.hypot(x, H - y), Math.hypot(W - x, H - y));
        const e = clamp01((1 - d / (90 * edges + 20)) + (ed[i] - .5) * .5) * edges + clamp01(1 - cd / 260) * .5 * edges;
        if (e > 0) { const t = Math.min(.6, e * .55); for (let ch = 0; ch < 3; ch++) A[ch][i] += (yel[ch] * .97 - A[ch][i]) * t;
          } 
        if (cd < 140 * edges) Hf[i] += (ed[i] - .5) * 3 * edges * (1 - cd / (140 * edges)); } }
    if (o.raw) return { W, H, A, Hf, crease: creaseLine };
    const c = light(W, H, A, Hf, { L: [-.55, -.62, .56], amt: .55, spec: .04, shin: 10 });
    // print marks, faint and slightly out of register (the two plates miss each other by a pixel or two)
    if (o.registration) marks(c, o.team, R);
    pool(c, { pool: [.4, .3, .8, .22], vig: .16 });
    return c;
  }
  function marks(c, team, R) {
    const x = c.getContext('2d'), W = c.width, H = c.height, m = 46, L = 26;
    const plates = [[team ? team.primary : '#2f6fb5', 1.4, .9], [team ? (team.secondary && lumc(rgb(team.secondary)) < .85 ? team.secondary : '#c0392b') : '#c0392b', -.8, -1.2], ['#1b1712', 0, 0]];
    x.globalCompositeOperation = 'multiply';
    plates.forEach(([col, dx, dy]) => { x.save(); x.translate(dx, dy); x.strokeStyle = col; x.globalAlpha = .26; x.lineWidth = 1;
      // crop marks (the top right corner is the face cam box: left empty)
      [[m, m, 1, 1], [m, H - m, 1, -1], [W - m, H - m, -1, -1]].forEach(([cx, cy, sx, sy]) => {
        // two short hairlines outside the trim corner (cx, cy), pointing to the paper edge
        x.beginPath(); x.moveTo(cx - sx * 8, cy); x.lineTo(cx - sx * (8 + L), cy);
        x.moveTo(cx, cy - sy * 8); x.lineTo(cx, cy - sy * (8 + L)); x.stroke(); });
      // registration targets
      [[W / 2, m + 6], [m + 6, H / 2], [W / 2, H - m - 6]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 9, 0, 7); x.stroke();
        x.beginPath(); x.moveTo(cx - 15, cy); x.lineTo(cx + 15, cy); x.moveTo(cx, cy - 15); x.lineTo(cx, cy + 15); x.stroke();
        x.beginPath(); x.arc(cx, cy, 4, 0, 7); x.stroke(); });
      x.restore(); });
    // a colour bar along the bottom margin: the team plates plus greys, as solid patches
    const cols = [team && team.primary, team && team.secondary, '#1b1712', '#7a746b', '#b8b1a5', team && team.accent].filter(Boolean);
    x.globalAlpha = .2; cols.forEach((col, i) => { x.fillStyle = col; x.fillRect(W - m - 30 - (cols.length - i) * 22, H - m - 5, 20, 10); });
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  /* ---------- load a team's logo once ---------- */
  async function prep(team, base) {
    const t = Object.assign({}, team); if (!team.logo) return t;
    const blob = await (await fetch((base || '') + team.logo)).blob();
    t.logoSrc = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
    const img = new Image(); await new Promise(r => { img.onload = r; img.onerror = r; img.src = t.logoSrc; }); t.logoImg = img; t.logoAR = img.naturalWidth / img.naturalHeight; return t;
  }

  root.ground = { table, wall, paper, prep, marks, blur, fbm, drawWord };
})(typeof window !== 'undefined' ? window : globalThis);
