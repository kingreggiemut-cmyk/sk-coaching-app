/* finish2.js: King Reggie UI/UX style, logo finishes part 2 (2026-12-04). Canvas 2D, no image generation, no texture files.
   Any team logo PNG in, a finish out. Every finish draws as a pure function of its clock e (seconds), so the scrubber,
   ?static=1 and the Download PNG all agree. Part 1 (gold, holo, halftone) is logofx-r2/logo-fx.js.

   const f = Finish2.neon(canvas, { color, box })    f.setLogo(img)  f.frame(e, hum)   (hum: seconds for the idle hum)
   const f = Finish2.shine(canvas, { light, box })   f.setLogo(img)  f.frame(e)
   const f = Finish2.pixel(canvas, { palette, cell, tag, box }) f.setLogo(img) f.frame(e)
   const f = Finish2.dither(canvas, { parts:[{img, crop, rect, mode:'atkinson'|'bayer', gamma, contrast}], cell, ink })
                                                     f.build()       f.frame(e)

   NEON    the logo's own edges (the silhouette and every colour edge inside it) become glass tubes in the team colour,
           a few px off the wall: unlit glass, a cast shadow, a cable, clips. Each tube is its own circuit: it strikes on
           its own beat with its own stutter, then holds with a hum at its own speed (never in lockstep). The glow is
           this screen's glow: a near and a far bloom per tube plus the light pool it throws on the wall.
   SHINE   intro reveal: the logo (a cut acrylic slab, its edge showing) lands, a halo blooms behind it and one ring
           opens, ONE sweep crosses the face, then it rests. Nothing repeats at rest.
   PIXEL   the logo resampled to a chunky grid in the team palette (nearest colour, no blending, no glow), a hard one
           cell drop shadow, built pixel by pixel top down with scatter; then the era tag plate builds the same way.
   DITHER  archive print: each part (a player photo, the logo) in one bit ink at a coarse print pixel, Atkinson error
           diffusion for photos, an 8 x 8 Bayer screen for flat art; the print develops in screen order.
*/
(function (root) {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const ease3 = x => 1 - Math.pow(1 - clamp(x, 0, 1), 3);
  const back = (x, c = 1.4) => { x = clamp(x, 0, 1); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(i) { i = Math.imul(i ^ 61 ^ (i >>> 16), 9); i ^= i >>> 4; i = Math.imul(i, 0x27d4eb2d); i ^= i >>> 15; return (i >>> 0) / 4294967296; }
  function vn(x, seed) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i * 7919 + seed) * (1 - u) + hash((i + 1) * 7919 + seed) * u; }
  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  /* fit the logo inside box (fractions of the canvas), crisp alpha after the upscale */
  function placeLogo(img, W, H, box) {
    const bw = box[2] * W, bh = box[3] * H, s = Math.min(bw / img.naturalWidth, bh / img.naturalHeight);
    const w = Math.round(img.naturalWidth * s), h = Math.round(img.naturalHeight * s);
    const x = Math.round(box[0] * W + (bw - w) / 2), y = Math.round(box[1] * H + (bh - h) / 2);
    const c = cv(W, H), x2 = c.getContext('2d'); x2.imageSmoothingQuality = 'high'; x2.drawImage(img, x, y, w, h);
    const id = x2.getImageData(0, 0, W, H), d = id.data;
    for (let i = 3; i < d.length; i += 4) d[i] = Math.round(255 * sstep(.3, .7, d[i] / 255));
    x2.putImageData(id, 0, 0);
    return { c, id, rect: [x, y, w, h] };
  }

  /* two pass distance transform carrying the nearest seed (and its label): squared px distance to the nearest seed */
  function edt(W, H, seed, lab) {
    const n = W * H, sx = new Int32Array(n).fill(-1), sy = new Int32Array(n), dd = new Float32Array(n).fill(1e9), cl = new Int8Array(n).fill(-1);
    for (let i = 0; i < n; i++) if (seed[i]) { sx[i] = i % W; sy[i] = (i / W) | 0; dd[i] = 0; if (lab) cl[i] = lab[i]; }
    const pass = (nb, fwd) => { const y0 = fwd ? 0 : H - 1, y1 = fwd ? H : -1, s = fwd ? 1 : -1;
      for (let y = y0; y !== y1; y += s) for (let x = fwd ? 0 : W - 1; fwd ? x < W : x >= 0; x += s) { const i = y * W + x;
        for (let k = 0; k < 4; k++) { const qx = x + nb[k][0], qy = y + nb[k][1]; if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue; const q = qy * W + qx; if (sx[q] < 0) continue;
          const ex = x - sx[q], ey = y - sy[q], v = ex * ex + ey * ey; if (v < dd[i]) { dd[i] = v; sx[i] = sx[q]; sy[i] = sy[q]; cl[i] = cl[q]; } } } };
    const F = [[-1, -1], [0, -1], [1, -1], [-1, 0]], B = [[1, 1], [0, 1], [-1, 1], [1, 0]];
    pass(F, true); pass(B, false); pass(F, true); pass(B, false);
    return { dd, cl };
  }

  /* ---------------------------------------------------------------- NEON */
  function neon(canvas, o) {
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
    const col = hex(o.color || '#FFCB05'), R = o.tube || 5.2;
    let L = null;
    function setLogo(img) {
      const P = placeLogo(img, W, H, o.box || [.1, .08, .8, .8]), d = P.id.data, n = W * H;
      /* two maps: the silhouette, and the bright parts inside it. Their edges are the tubes. */
      const A = new Uint8Array(n), B = new Uint8Array(n);
      for (let i = 0; i < n; i++) { const a = d[i * 4 + 3]; A[i] = a > 128; const l = (.2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]) / 255; B[i] = A[i] && l > .45; }
      /* the colour edge is pulled in (o.inset px) so the inner tube never touches the outline tube */
      const notB = new Uint8Array(n); for (let i = 0; i < n; i++) notB[i] = !B[i];
      const dB = edt(W, H, notB).dd, IN = (o.inset ?? 9) ** 2, B2 = new Uint8Array(n);
      for (let i = 0; i < n; i++) B2[i] = B[i] && dB[i] >= IN;
      const edge = new Uint8Array(n);
      for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x;
        if (A[i] && (!A[i + 1] || !A[i - 1] || !A[i + W] || !A[i - W])) edge[i] = 1;
        else if (B2[i] && (!B2[i + 1] || !B2[i - 1] || !B2[i + W] || !B2[i - W])) edge[i] = 1; }
      /* label the edge pixels into circuits (8 connected) */
      const lab = new Int16Array(n).fill(-1), sizes = []; const st = [];
      for (let i = 0; i < n; i++) if (edge[i] && lab[i] < 0) { const id = sizes.length; let cnt = 0; st.push(i); lab[i] = id;
        while (st.length) { const p = st.pop(); cnt++; const px = p % W, py = (p / W) | 0;
          for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const qx = px + dx, qy = py + dy; if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue; const q = qy * W + qx; if (edge[q] && lab[q] < 0) { lab[q] = id; st.push(q); } } }
        sizes.push(cnt); }
      const order = sizes.map((s, i) => [s, i]).sort((a, b) => b[0] - a[0]);
      const MAXC = 4, keep = new Int16Array(sizes.length).fill(-1); let nc = 0;
      order.forEach(([s, i], k) => { if (s < 60) return; keep[i] = k < MAXC ? (nc = Math.max(nc, k + 1), k) : (k % MAXC); });
      /* distance to the nearest tube centre line, and which circuit it is */
      const seeds = new Uint8Array(n), lab2 = new Int8Array(n).fill(-1);
      for (let i = 0; i < n; i++) if (edge[i] && keep[lab[i]] >= 0) { seeds[i] = 1; lab2[i] = keep[lab[i]]; }
      const E = edt(W, H, seeds, lab2), dd = E.dd, cl = E.cl, BIG = 1e9;
      /* the layers: per circuit a lit tube and two blooms; one unlit glass layer; one under layer (shadow, clips, cable) */
      const lit = [], glowN = [], glowF = [], glass = cv(W, H), gid = glass.getContext('2d').createImageData(W, H), gd = gid.data;
      const ids = []; for (let c = 0; c < nc; c++) { const k = cv(W, H); lit.push(k); ids.push(k.getContext('2d').createImageData(W, H)); }
      const off = col.map(v => v * .32 + 40);
      for (let i = 0; i < n; i++) { const c = cl[i]; if (c < 0) continue; const dist = Math.sqrt(dd[i]); if (dist > R + 1.2) continue;
        const a = sstep(R + 1.1, R - .9, dist), hot = Math.pow(clamp(1 - dist / R, 0, 1), 1.6);
        const q = ids[c].data, j = i * 4;
        q[j] = col[0] + (255 - col[0]) * hot * .85; q[j + 1] = col[1] + (255 - col[1]) * hot * .85; q[j + 2] = col[2] + (255 - col[2]) * hot * .8; q[j + 3] = 255 * a;
        const rim = .42 + sstep(R * .5, R, dist) * .2, spec = (dist < R * .55 ? Math.exp(-Math.pow((dist - R * .2) / 1.3, 2)) : 0) * .3;
        gd[j] = off[0] + 90 * spec; gd[j + 1] = off[1] + 90 * spec; gd[j + 2] = off[2] + 90 * spec; gd[j + 3] = 255 * a * (rim + spec); }
      glass.getContext('2d').putImageData(gid, 0, 0);
      for (let c = 0; c < nc; c++) { lit[c].getContext('2d').putImageData(ids[c], 0, 0);
        const gn = cv(W, H), gf = cv(W, H), a = gn.getContext('2d'), b = gf.getContext('2d');
        a.filter = 'blur(7px)'; a.drawImage(lit[c], 0, 0); a.filter = 'blur(3px)'; a.drawImage(lit[c], 0, 0);
        b.filter = 'blur(30px)'; b.drawImage(lit[c], 0, 0); b.drawImage(lit[c], 0, 0); glowN.push(gn); glowF.push(gf); }
      /* under layer: the tubes stand 20 mm off the wall on clips; their shadow, the clips, the cable to the transformer */
      const under = cv(W, H), u = under.getContext('2d');
      const sh = cv(W, H), s2 = sh.getContext('2d'); s2.drawImage(glass, 0, 0); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#000'; s2.fillRect(0, 0, W, H);
      u.filter = 'blur(5px)'; u.globalAlpha = .75; u.drawImage(sh, 10, 16); u.filter = 'none'; u.globalAlpha = 1;
      const [lx, ly, lw, lh] = P.rect, r = rng(7);
      /* clips: on the outer circuit, four spots spread round the sign */
      const outerPts = []; for (let i = 0; i < n; i += 7) if (cl[i] === 0 && dd[i] === 0) outerPts.push(i);
      const want = [[.18, .2], [.82, .2], [.2, .86], [.8, .86]], clips = [];
      want.forEach(([fx, fy]) => { let best = -1, bd = BIG; const tx = lx + fx * lw, ty = ly + fy * lh;
        outerPts.forEach(i => { const ex = i % W - tx, ey = ((i / W) | 0) - ty, v = ex * ex + ey * ey; if (v < bd) { bd = v; best = i; } });
        if (best >= 0) clips.push([best % W, (best / W) | 0]); });
      /* cable: from the bottom clip, down and off the canvas with a sag */
      const cb = clips[2] || [lx + lw * .3, ly + lh];
      u.lineCap = 'round'; u.strokeStyle = 'rgba(0,0,0,.45)'; u.lineWidth = 7;
      const cable = (dx, dy) => { u.beginPath(); u.moveTo(cb[0] + dx, cb[1] + 8 + dy); u.bezierCurveTo(cb[0] - 30 + dx, cb[1] + 120 + dy, cb[0] - 140 + dx, H - 60 + dy, cb[0] - 120 + dx, H + 20 + dy); u.stroke(); };
      if (o.cable !== false) {   /* sk-rotunda: o.cable false and o.clips false drop the hardware at small sizes */
      u.filter = 'blur(3px)'; cable(8, 12); u.filter = 'none';
      u.strokeStyle = '#17161a'; u.lineWidth = 5; cable(0, 0); u.strokeStyle = 'rgba(255,255,255,.09)'; u.lineWidth = 1.5; cable(-1.5, -1);
      }
      L = { lit, glowN, glowF, glass, under, nc, clips, rect: P.rect, cx: lx + lw / 2, cy: ly + lh / 2, R: Math.max(lw, lh) * .75,
        /* each circuit its own strike time, stutter and hum (never in lockstep) */
        circ: Array.from({ length: nc }, (_, c) => { const q = rng(31 + c * 17);
          const t0 = .22 + c * .42 + q() * .18, steps = []; let t = t0; const k = 4 + Math.floor(q() * 3);
          for (let s = 0; s < k; s++) { const on = s % 2 === 0; const dur = on ? .03 + q() * .07 : .04 + q() * .12; steps.push([t, t + dur, on ? .35 + q() * .65 : q() * .08]); t += dur; }
          return { t0, steps, on: t, hs: .9 + q() * 1.6, hf: 6 + q() * 7, hp: q() * 6.28, seed: 100 + c * 37, dipEvery: 5 + q() * 6 }; }) };
    }
    function level(c, e, hum, still) {
      const C = L.circ[c];
      if (e < C.t0) return 0;
      if (e < C.on) { for (const [a, b, v] of C.steps) if (e >= a && e < b) return v; return 0; }
      const warm = sstep(C.on, C.on + .35, e) * .12 + .82;   /* the gas warms up over a third of a second */
      if (still) return warm + .04;
      const h = (vn(hum * C.hs, C.seed) - .5) * .09 + Math.sin(hum * 6.283 * C.hf + C.hp) * .012;
      /* a rare short sag, at its own spacing per circuit */
      const ph = (hum + C.seed) % C.dipEvery, dip = ph < .09 ? .1 * Math.sin(ph / .09 * Math.PI) : 0;
      return clamp(warm + .04 + h - dip, 0, 1);
    }
    function frame(e, hum, still) {
      ctx.clearRect(0, 0, W, H); if (!L) return;
      const lv = L.lit.map((_, c) => level(c, e, hum, still)), avg = lv.reduce((a, b) => a + b, 0) / Math.max(1, lv.length);
      /* the light pool on the wall (part of the neon glow) */
      if (avg > 0 && o.pool !== false) { const g = ctx.createRadialGradient(L.cx, L.cy, 0, L.cx, L.cy, L.R);
        g.addColorStop(0, `rgba(${col},${.30 * avg})`); g.addColorStop(.45, `rgba(${col},${.12 * avg})`); g.addColorStop(1, `rgba(${col},0)`);
        ctx.fillStyle = g; ctx.fillRect(0, 0, W, H); }
      ctx.drawImage(L.under, 0, 0);
      ctx.drawImage(L.glass, 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      for (let c = 0; c < L.nc; c++) { const v = lv[c]; if (v <= 0) continue;
        ctx.globalAlpha = v * .55; ctx.drawImage(L.glowF[c], 0, 0); ctx.globalAlpha = v * .85; ctx.drawImage(L.glowN[c], 0, 0); }
      ctx.globalCompositeOperation = 'source-over';
      for (let c = 0; c < L.nc; c++) { const v = lv[c]; if (v <= 0) continue; ctx.globalAlpha = clamp(v * 1.08, 0, 1); ctx.drawImage(L.lit[c], 0, 0); }
      ctx.globalAlpha = 1;
      /* clips: small dark brackets that hold the tubes off the wall */
      if (o.clips !== false) L.clips.forEach(([x, y]) => { ctx.fillStyle = 'rgba(24,23,28,.92)'; ctx.fillRect(x - 5, y - 9, 10, 18); ctx.fillStyle = 'rgba(255,255,255,.16)'; ctx.fillRect(x - 5, y - 9, 10, 2); });
      return lv;
    }
    return { setLogo, frame, get circuits() { return L ? L.nc : 0; }, get layers() { return L; } };
  }

  /* ---------------------------------------------------------------- SHINE */
  function shine(canvas, o) {
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d');
    const light = hex(o.light || '#FFE9C8'); let L = null; const tmp = cv(W, H), tx = tmp.getContext('2d');
    function setLogo(img) {
      const P = placeLogo(img, W, H, o.box || [.12, .14, .76, .72]);
      if (o.face) { const k = P.c.getContext('2d'); k.globalCompositeOperation = 'source-in'; k.fillStyle = o.face; k.fillRect(0, 0, W, H); k.globalCompositeOperation = 'source-over'; }
      /* the slab: the logo cut from acrylic, its edge 7 px deep in a darker tone, a contact shadow on the table */
      const slab = cv(W, H), s = slab.getContext('2d');
      const dark = cv(W, H), dk = dark.getContext('2d'); dk.drawImage(P.c, 0, 0); dk.globalCompositeOperation = 'source-atop'; dk.fillStyle = o.edge || 'rgba(30,12,4,.62)'; dk.fillRect(0, 0, W, H);
      for (let k = 7; k >= 1; k--) s.drawImage(dark, 0, k);
      s.drawImage(P.c, 0, 0);
      /* a soft top bevel catch on the face so it reads as a solid */
      const bev = cv(W, H), b = bev.getContext('2d'); b.drawImage(P.c, 0, 0); b.globalCompositeOperation = 'destination-out'; b.drawImage(P.c, 0, 3);
      b.globalCompositeOperation = 'source-in'; b.fillStyle = o.bevel || 'rgba(255,240,220,.38)'; b.fillRect(0, 0, W, H); s.drawImage(bev, 0, 0);
      const shadow = cv(W, H), sh = shadow.getContext('2d'); sh.filter = 'blur(16px)'; sh.drawImage(P.c, 6, 26); sh.filter = 'blur(4px)'; sh.drawImage(P.c, 2, 9);
      sh.filter = 'none'; sh.globalCompositeOperation = 'source-in'; sh.fillStyle = '#000'; sh.fillRect(0, 0, W, H);
      const [x, y, w, h] = P.rect; L = { slab, mask: P.c, shadow, cx: x + w / 2, cy: y + h / 2, w, h, rect: P.rect };
    }
    /* timeline (s): logo lands .0 to .42, halo blooms .12 to .9 and settles, ring opens .2 to 1.25, ONE sweep .8 to 2.05 */
    function frame(e) {
      ctx.clearRect(0, 0, W, H); if (!L) return;
      const land = back(e / .42, 1.1), op = clamp(e / .16, 0, 1);
      /* halo: a soft bloom behind the logo that settles to a low rest */
      const hb = sstep(.12, .55, e), hs = sstep(.9, 1.9, e), halo = hb * (1 - hs * .72);
      if (halo > 0) { const r = L.w * (.55 + .2 * ease3((e - .12) / .9)); ctx.globalCompositeOperation = 'lighter';
        const g = ctx.createRadialGradient(L.cx, L.cy, r * .1, L.cx, L.cy, r);
        g.addColorStop(0, `rgba(${light},${.55 * halo})`); g.addColorStop(.45, `rgba(${light},${.22 * halo})`); g.addColorStop(1, `rgba(${light},0)`);
        ctx.save(); ctx.translate(L.cx, L.cy); ctx.scale(1, .62); ctx.translate(-L.cx, -L.cy); ctx.fillStyle = g; ctx.fillRect(0, -H, W, H / .62 + 2 * H); ctx.restore(); ctx.globalCompositeOperation = 'source-over'; }
      /* the ring: one thin halo ring opens and fades, once */
      const rp = (e - .2) / 1.05; if (rp > 0 && rp < 1) { const er = ease3(rp), r = L.w * (.3 + .42 * er);
        ctx.save(); ctx.translate(L.cx, L.cy); ctx.scale(1, .62); ctx.lineWidth = 3 + 6 * (1 - er); ctx.strokeStyle = `rgba(${light},${.55 * (1 - er) * (1 - er)})`;
        ctx.beginPath(); ctx.arc(0, 0, r, 0, 6.2832); ctx.stroke(); ctx.restore(); }
      ctx.save(); ctx.globalAlpha = op; const sc = .94 + .06 * land; ctx.translate(L.cx, L.cy + (1 - land) * -18); ctx.scale(sc, sc); ctx.translate(-L.cx, -L.cy);
      ctx.globalAlpha = op * .85; ctx.drawImage(L.shadow, 0, 0); ctx.globalAlpha = op; ctx.drawImage(L.slab, 0, 0);
      /* the sweep: once, a wide soft band with a hot core, on a 20 degree slant, eased in and out */
      const p = (e - .8) / 1.25;
      if (p > 0 && p < 1) { const q = p * p * (3 - 2 * p), k = Math.sin(Math.PI * p), x0 = L.rect[0] - L.w * .35 + (L.w * 1.7) * q;
        tx.clearRect(0, 0, W, H); tx.globalCompositeOperation = 'source-over'; tx.drawImage(L.mask, 0, 0); tx.globalCompositeOperation = 'source-in';
        tx.save(); tx.translate(x0, L.cy); tx.rotate(.35);
        const g = tx.createLinearGradient(-L.w * .2, 0, L.w * .2, 0);
        g.addColorStop(0, 'rgba(255,248,236,0)'); g.addColorStop(.3, `rgba(255,248,236,${.5 * k})`); g.addColorStop(.5, `rgba(255,255,255,${k})`);
        g.addColorStop(.7, `rgba(255,248,236,${.5 * k})`); g.addColorStop(1, 'rgba(255,248,236,0)');
        tx.fillStyle = g; tx.fillRect(-L.w * .2, -H, L.w * .4, H * 2); tx.restore();
        ctx.globalCompositeOperation = 'screen'; ctx.drawImage(tmp, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
      ctx.restore();
    }
    return { setLogo, frame };
  }

  /* ---------------------------------------------------------------- PIXEL */
  /* 5 x 7 digits for the era tag, drawn as pixels (art on the canvas, not UI type) */
  const DIG = { '0': ['01110', '10001', '10001', '10001', '10001', '10001', '01110'], '1': ['00100', '01100', '00100', '00100', '00100', '00100', '01110'],
    '2': ['01110', '10001', '00001', '00010', '00100', '01000', '11111'], '3': ['11110', '00001', '00001', '01110', '00001', '00001', '11110'],
    '4': ['00010', '00110', '01010', '10010', '11111', '00010', '00010'], '5': ['11111', '10000', '11110', '00001', '00001', '10001', '01110'],
    '6': ['00110', '01000', '10000', '11110', '10001', '10001', '01110'], '7': ['11111', '00001', '00010', '00100', '01000', '01000', '01000'],
    '8': ['01110', '10001', '10001', '01110', '10001', '10001', '01110'], '9': ['01110', '10001', '10001', '01111', '00001', '00010', '01100'] };
  function pixel(canvas, o) {
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d'), C = o.cell || 14;
    const pal = (o.palette || ['#FC4C02', '#0A2343', '#FFFFFF']).map(hex); let L = null;
    function setLogo(img) {
      const P = placeLogo(img, W, H, o.box || [.08, .04, .84, .7]), d = P.id.data, [rx, ry, rw, rh] = P.rect;
      const gx0 = Math.floor(rx / C), gy0 = Math.floor(ry / C), gw = Math.ceil((rx + rw) / C) - gx0, gh = Math.ceil((ry + rh) / C) - gy0;
      const px = [], r = rng(11);
      for (let gy = 0; gy < gh; gy++) for (let gx = 0; gx < gw; gx++) {
        let a = 0, cnt = 0; const votes = new Float32Array(pal.length);
        for (let y = 1; y < C; y += 2) for (let x = 1; x < C; x += 2) { const X = (gx0 + gx) * C + x, Y = (gy0 + gy) * C + y; if (X >= W || Y >= H) continue;
          const j = (Y * W + X) * 4, al = d[j + 3] / 255; a += al; cnt++; if (al < .5) continue;
          let bk = 0, bd = 1e9; pal.forEach((p, k) => { const v = (p[0] - d[j]) ** 2 * .3 + (p[1] - d[j + 1]) ** 2 * .59 + (p[2] - d[j + 2]) ** 2 * .11; if (v < bd) { bd = v; bk = k; } });
          votes[bk] += 1 + (bk === o.prefer ? .35 : 0); }
        if (!cnt || a / cnt < .5) continue;
        let best = 0; votes.forEach((v, k) => { if (v > votes[best]) best = k; });
        px.push({ x: (gx0 + gx) * C, y: (gy0 + gy) * C, k: best, t: .1 + (gy / gh) * 1.05 + r() * .32 });
      }
      /* era tag plate under the logo, right aligned to the logo: orange plate, navy digits, built after the logo */
      const tag = String(o.tag || ''), tw = tag.length * 6 + 3, th = 11, tcx = Math.floor((rx + rw) / C) - tw, tcy = Math.ceil((ry + rh) / C) + 2;
      for (let y = 0; y < th; y++) for (let x = 0; x < tw; x++) {
        let k = 0; const ix = x - 2, iy = y - 2, ch = Math.floor(ix / 6), cx = ix % 6;
        if (iy >= 0 && iy < 7 && ix >= 0 && ch < tag.length && cx < 5 && DIG[tag[ch]] && DIG[tag[ch]][iy][cx] === '1') k = 1;
        if (k === 0 && (y === th - 1 || x === tw - 1) ) k = 3;   /* a darker lip on the plate's bottom and right edge */
        px.push({ x: (tcx + x) * C, y: (tcy + y) * C, k, t: 1.4 + (x / tw) * .45 + r() * .14, tag: true });
      }
      L = { px, pal: pal.concat([[150, 38, 2]]).map(p => `rgb(${p})`) };
    }
    function frame(e) {
      ctx.clearRect(0, 0, W, H); if (!L) return; let n = 0;
      ctx.fillStyle = 'rgba(0,0,0,.6)';
      for (const p of L.px) if (e >= p.t) ctx.fillRect(p.x + C, p.y + C, C, C);   /* hard one cell shadow */
      for (const p of L.px) if (e >= p.t) { ctx.fillStyle = L.pal[p.k]; ctx.fillRect(p.x, p.y, C, C); n++; }
      return n;
    }
    return { setLogo, frame, get count() { return L ? L.px.length : 0; } };
  }

  /* ---------------------------------------------------------------- DITHER */
  const BAYER = (() => { let m = [[0]]; for (let s = 1; s < 8; s *= 2) { const n = []; for (let y = 0; y < s * 2; y++) { n.push([]); for (let x = 0; x < s * 2; x++) { const b = m[y % s][x % s] * 4; n[y].push(b + [[0, 2], [3, 1]][(y / s) | 0][(x / s) | 0]); } } m = n; } return m; })();
  function dither(canvas, o) {
    const W = canvas.width, H = canvas.height, ctx = canvas.getContext('2d'), C = o.cell || 3, ink = hex(o.ink || '#1d1a16');
    const gw = Math.ceil(W / C), gh = Math.ceil(H / C), low = cv(gw, gh), lx = low.getContext('2d'), lid = lx.createImageData(gw, gh);
    let inkMap = null, rank = null;
    function build() {
      inkMap = new Uint8Array(gw * gh); rank = new Float32Array(gw * gh).fill(2); const r = rng(5);
      for (const part of o.parts) {
        const [x, y, w, h] = part.rect, cw = Math.round(w / C), ch = Math.round(h / C), c = cv(cw, ch), cx = c.getContext('2d');
        cx.imageSmoothingQuality = 'high';
        if (part.crop) cx.drawImage(part.img, ...part.crop, 0, 0, cw, ch);
        else { const s = Math.min(cw / part.img.naturalWidth, ch / part.img.naturalHeight), iw = part.img.naturalWidth * s, ih = part.img.naturalHeight * s; cx.drawImage(part.img, (cw - iw) / 2, (ch - ih) / 2, iw, ih); }
        const d = cx.getImageData(0, 0, cw, ch).data, L = new Float32Array(cw * ch), A = new Float32Array(cw * ch);
        for (let i = 0; i < cw * ch; i++) { const a = d[i * 4 + 3] / 255; let l = (.2126 * d[i * 4] + .7152 * d[i * 4 + 1] + .0722 * d[i * 4 + 2]) / 255;
          l = Math.pow(clamp((l - .5) * (part.contrast || 1) + .5 + (part.lift || 0), 0, 1), part.gamma || 1);
          L[i] = l * a + (part.bg ?? 1) * (1 - a); A[i] = a; }
        const gx0 = Math.round(x / C), gy0 = Math.round(y / C);
        if (part.mode === 'atkinson') {
          for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { const i = yy * cw + xx, old = L[i], nw = old < .5 ? 0 : 1, er = (old - nw) / 8; L[i] = nw;
            [[1, 0], [2, 0], [-1, 1], [0, 1], [1, 1], [0, 2]].forEach(([dx, dy]) => { const X = xx + dx, Y = yy + dy; if (X >= 0 && X < cw && Y < ch) L[Y * cw + X] += er; }); }
        } else {
          for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { const i = yy * cw + xx; L[i] = L[i] < (BAYER[yy % 8][xx % 8] + .5) / 64 ? 0 : 1; }
        }
        for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { const X = gx0 + xx, Y = gy0 + yy; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue;
          const i = yy * cw + xx; if (L[i] < .5) { const g = Y * gw + X; inkMap[g] = 1;
            /* the print develops in screen order, part by part, with a little press noise */
            rank[g] = (part.delay || 0) + ((BAYER[Y % 8][X % 8] + .5) / 64) * .8 + r() * .2; } }
        if (part.frame) for (let yy = 0; yy < ch; yy++) for (let xx = 0; xx < cw; xx++) { if (xx > 0 && yy > 0 && xx < cw - 1 && yy < ch - 1) continue;
          const X = gx0 + xx, Y = gy0 + yy; if (X < 0 || Y < 0 || X >= gw || Y >= gh) continue; const g = Y * gw + X; inkMap[g] = 1; rank[g] = (part.delay || 0) * .6 + (xx + yy) / (cw + ch) * .3; }
      }
    }
    function frame(e) {
      ctx.clearRect(0, 0, W, H); if (!inkMap) return;
      const d = lid.data, p = e;
      for (let i = 0; i < gw * gh; i++) { const on = inkMap[i] && rank[i] <= p, j = i * 4; d[j] = ink[0]; d[j + 1] = ink[1]; d[j + 2] = ink[2]; d[j + 3] = on ? 232 : 0; }
      lx.putImageData(lid, 0, 0); ctx.imageSmoothingEnabled = false; ctx.drawImage(low, 0, 0, gw * C, gh * C);
    }
    return { build, frame };
  }

  root.Finish2 = { neon, shine, pixel, dither };
})(window);
