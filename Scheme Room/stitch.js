/* stitch.js: tackle twill, satin stitch, embroidered logo patches and chenille, all drawn in code.
   KR UI building blocks round 1 (2026-12-04). No images except the team logo PNGs.

   API (every call returns an HTMLCanvasElement; the shadow is baked in, so place it as is):
     Stitch.twillNumber({text, height, font, twill, borders:[{color, width}], zig, scale, seed, shadow})
       text     digits or letters, any length ("80", "7", "M")
       height   on-screen height in CSS px of the whole patch, borders included (80 to 900 look right)
       font     block font family, loaded on the page first (default 'Graduate')
       twill    fabric colour
       borders  satin borders from the twill outwards, width as a fraction of height (0.03 to 0.05)
       zig      {color} zigzag tack stitch just inside the twill, or null
       scale    pixel density (2 for crisp boards and PNGs)
     Stitch.logoPatch(img, {size, shape:'round'|'diecut'|'none', backing, merrow, outline, scale, seed})
       img      a loaded team logo (PNG with alpha, any aspect ratio)
       size     the patch's longest side in CSS px
       shape    round merrowed patch, die cut patch with a merrowed edge, or the embroidery alone
       backing  twill colour behind the logo; merrow = border thread colour; outline = satin ring traced
                around the logo's own alpha edge (null for none)
     Stitch.chenille({text, height, pile, felt:[inner, outer], chain, font, scale, seed})
       looped pile letter on cut felt layers (letterman patch)
     Stitch.team(teamSpec, kind, opts) picks colours from a teams.json entry.
   Canvases carry .cssW and .cssH (CSS size to show them at) and .pad (shadow margin in CSS px). */
(function (root) {
  'use strict';
  const PI = Math.PI, INF = 1e20;
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const col = c => Array.isArray(c) ? c : rgb(c);
  const css = (c, a) => a == null ? `rgb(${c[0] | 0},${c[1] | 0},${c[2] | 0})` : `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${a})`;
  const mul = (c, k) => [clamp(c[0] * k, 0, 255), clamp(c[1] * k, 0, 255), clamp(c[2] * k, 0, 255)];
  const lift = (c, k) => [c[0] + (255 - c[0]) * k, c[1] + (255 - c[1]) * k, c[2] + (255 - c[2]) * k];
  const lum = c => (c[0] * .299 + c[1] * .587 + c[2] * .114) / 255;
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 982451653) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return (h >>> 0) / 4294967296; }
  function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y); let fx = x - xi, fy = y - yi; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * fx + (c - a) * fy + (a - b - c + d) * fx * fy; }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

  /* light: from the upper left, fairly low so satin threads shimmer by direction */
  const LL = [-0.6, -0.8], EL = 30 * PI / 180;
  const L3 = [Math.cos(EL) * LL[0], Math.cos(EL) * LL[1], Math.sin(EL)];
  const HV = (() => { const h = [L3[0], L3[1], L3[2] + 1], l = Math.hypot(...h); return h.map(v => v / l); })();

  /* ---------- distance fields ---------- */
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  function edt(g, w, h) {
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { const o = y * w; for (let x = 0; x < w; x++) f[x] = g[o + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[o + x] = d[x]; }
    return g;
  }
  /* signed distance in px from a coverage array (0..1): negative inside */
  function sdf(cov, w, h) {
    const N = w * h, o = new Float64Array(N), i = new Float64Array(N), F = new Float32Array(N);
    for (let k = 0; k < N; k++) { if (cov[k] >= .5) { o[k] = 0; i[k] = INF; } else { o[k] = INF; i[k] = 0; } }
    edt(o, w, h); edt(i, w, h);
    for (let k = 0; k < N; k++) F[k] = cov[k] >= .5 ? -(Math.sqrt(i[k]) - .5) : Math.sqrt(o[k]) - .5;
    for (let k = 0; k < N; k++) { const c = cov[k]; if (c > 0 && c < 1 && Math.abs(F[k]) < 1.5) F[k] = .5 - c; }
    return blur3(F, w, h);
  }
  function blur3(F, w, h) {
    const T = new Float32Array(F.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; T[k] = x > 0 && x < w - 1 ? (F[k - 1] + 2 * F[k] + F[k + 1]) / 4 : F[k]; }
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const k = y * w + x; F[k] = y > 0 && y < h - 1 ? (T[k - w] + 2 * T[k] + T[k + w]) / 4 : T[k]; }
    return F;
  }
  function samp(F, w, h, x, y) {
    x = clamp(x, 0, w - 1.001); y = clamp(y, 0, h - 1.001);
    const xi = x | 0, yi = y | 0, fx = x - xi, fy = y - yi, k = yi * w + xi;
    return F[k] * (1 - fx) * (1 - fy) + F[k + 1] * fx * (1 - fy) + F[k + w] * (1 - fx) * fy + F[k + w + 1] * fx * fy;
  }
  function grad(F, w, h, x, y, e) {
    e = e || 1.2; const gx = samp(F, w, h, x + e, y) - samp(F, w, h, x - e, y), gy = samp(F, w, h, x, y + e) - samp(F, w, h, x, y - e);
    const l = Math.hypot(gx, gy) || 1; return [gx / l, gy / l];
  }

  /* ---------- iso contours (marching squares), closed polylines in pixel space ---------- */
  function isolines(F, w, h, lv) {
    const P = new Map(), link = new Map();
    const pt = k => { if (P.has(k)) return; const idx = k >> 1, x = idx % w, y = (idx / w) | 0;
      if (k & 1) { const a = F[idx], b = F[idx + w]; P.set(k, [x, y + (lv - a) / (b - a)]); }
      else { const a = F[idx], b = F[idx + 1]; P.set(k, [x + (lv - a) / (b - a), y]); } };
    const add = (a, b) => { pt(a); pt(b); (link.get(a) || (link.set(a, []), link.get(a))).push(b); (link.get(b) || (link.set(b, []), link.get(b))).push(a); };
    for (let y = 0; y < h - 1; y++) for (let x = 0; x < w - 1; x++) {
      const i = y * w + x, tl = F[i] < lv, tr = F[i + 1] < lv, br = F[i + w + 1] < lv, bl = F[i + w] < lv;
      const c = (tl ? 8 : 0) | (tr ? 4 : 0) | (br ? 2 : 0) | (bl ? 1 : 0);
      if (c === 0 || c === 15) continue;
      const T = i << 1, R = ((i + 1) << 1) | 1, B = (i + w) << 1, L = (i << 1) | 1;
      const mid = (F[i] + F[i + 1] + F[i + w] + F[i + w + 1]) / 4 < lv;
      switch (c) {
        case 1: add(L, B); break; case 2: add(B, R); break; case 3: add(L, R); break; case 4: add(T, R); break;
        case 5: if (mid) { add(T, L); add(B, R); } else { add(T, R); add(L, B); } break;
        case 6: add(T, B); break; case 7: add(T, L); break; case 8: add(T, L); break; case 9: add(T, B); break;
        case 10: if (mid) { add(T, R); add(L, B); } else { add(T, L); add(B, R); } break;
        case 11: add(T, R); break; case 12: add(L, R); break; case 13: add(B, R); break; case 14: add(L, B); break;
      }
    }
    const seen = new Set(), out = [];
    for (const start of link.keys()) {
      if (seen.has(start)) continue;
      const poly = []; let k = start, prev = -1;
      while (k != null && !seen.has(k)) { seen.add(k); poly.push(P.get(k)); const nb = link.get(k); const nx = nb.find(n => n !== prev && !seen.has(n)); prev = k; k = nx; }
      if (poly.length > 4) out.push(poly);
    }
    return out;
  }
  function resample(poly, step, off) {
    const out = []; let acc = off || 0;
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i], b = poly[(i + 1) % poly.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]);
      if (L > 50) continue;
      let t = acc; while (t < L) { out.push([a[0] + (b[0] - a[0]) * t / L, a[1] + (b[1] - a[1]) * t / L]); t += step; }
      acc = t - L;
    }
    return out;
  }

  /* ---------- masks and shadows ---------- */
  function maskCanvas(F, w, h, fn) {
    const c = mk(w, h), x = c.getContext('2d'), im = x.createImageData(w, h), d = im.data;
    for (let k = 0; k < F.length; k++) { const a = fn(F[k], k); if (a > 0) { d[k * 4 + 3] = clamp(a, 0, 1) * 255; } }
    x.putImageData(im, 0, 0); return c;
  }
  const band = (a, b) => f => clamp(b - f + .5, 0, 1) * clamp(f - a + .5, 0, 1);
  const inside = e => f => clamp(e - f + .5, 0, 1);
  function shadowOnto(ctx, src, blur, dx, dy, a, color) {
    const OFF = src.width + 200;
    ctx.save(); ctx.globalCompositeOperation = 'source-atop';
    ctx.shadowColor = css(color || [28, 16, 6], a); ctx.shadowBlur = blur; ctx.shadowOffsetX = dx + OFF; ctx.shadowOffsetY = dy;
    ctx.drawImage(src, -OFF, 0); ctx.restore();
  }
  function shadowUnder(ctx, src, x, y, blur, dx, dy, a) {
    const OFF = src.width + x + 400;
    ctx.save(); ctx.shadowColor = `rgba(40,24,8,${a})`; ctx.shadowBlur = blur; ctx.shadowOffsetX = dx + OFF; ctx.shadowOffsetY = dy;
    ctx.drawImage(src, x - OFF, y); ctx.restore();
  }

  /* ---------- one thread: a shaded cylinder from A to B (Kajiya-Kay sheen by direction) ---------- */
  function thread(c, ax, ay, bx, by, wd, C, R, o) {
    const dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, tx = dx / L, ty = dy / L;
    const th = tx * HV[0] + ty * HV[1], sp = Math.pow(Math.max(0, 1 - th * th), o.specExp || 10) * (o.spec == null ? .5 : o.spec);
    const tl = tx * L3[0] + ty * L3[1], kd = Math.sqrt(Math.max(0, 1 - tl * tl));
    const k = .5 + .42 * kd + (R() - .5) * (o.jit || .12);
    const lk = clamp(.22 + lum(C) * 1.1, .22, 1); /* dark thread keeps its colour: cap the sheen */
    const base = mul(C, k), hi = lift(base, sp * .75 * lk), dark = mul(C, .3 * k);
    const g = c.createLinearGradient(ax, ay, bx, by), e = o.ends || .14;
    g.addColorStop(0, css(dark)); g.addColorStop(e, css(base)); g.addColorStop(.5, css(hi)); g.addColorStop(1 - e, css(base)); g.addColorStop(1, css(dark));
    c.strokeStyle = g; c.lineWidth = wd; c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
    /* the glint along the lit side of the thread */
    const px = -ty, py = tx, side = (px * LL[0] + py * LL[1]) > 0 ? 1 : -1, of = wd * .2 * side;
    const h2 = lift(base, (.18 + sp * .9) * lk), g2 = c.createLinearGradient(ax, ay, bx, by);
    g2.addColorStop(0, css(h2, 0)); g2.addColorStop(.28, css(h2, .55)); g2.addColorStop(.72, css(h2, .55)); g2.addColorStop(1, css(h2, 0));
    c.strokeStyle = g2; c.lineWidth = Math.max(.5, wd * .34); c.beginPath(); c.moveTo(ax + px * of, ay + py * of); c.lineTo(bx + px * of, by + py * of); c.stroke();
  }

  /* ---------- satin band: parallel stitches laid across a border from F=a to F=b ---------- */
  function satin(ctx, F, w, h, a, b, o) {
    const C = col(o.color), R = rng(o.seed || 7), s = o.spacing, sl = (o.slant || 0) * PI / 180;
    const t = mk(w, h), c = t.getContext('2d');
    const m = maskCanvas(F, w, h, band(a - .3, b + .2));
    c.drawImage(m, 0, 0); c.globalCompositeOperation = 'source-in'; c.fillStyle = css(mul(C, .28)); c.fillRect(0, 0, w, h);
    c.globalCompositeOperation = 'source-over'; c.lineCap = o.cap || 'round';
    c.save(); c.translate(.5, .5);
    const W = b - a, cs = Math.cos(sl), sn = Math.sin(sl), wd = s * cs * (o.fill || .95);
    for (const poly of isolines(F, w, h, b - s * .1)) {
      const pts = resample(poly, s, R() * s);
      for (const p of pts) {
        const n = grad(F, w, h, p[0], p[1], 1);
        const dx = -(n[0] * cs - n[1] * sn), dy = -(n[0] * sn + n[1] * cs);
        const j = (R() - .3) * .5, ax = p[0] + n[0] * j, ay = p[1] + n[1] * j;
        /* walk inwards until the inner edge, or until the field turns (a mitre seam at a corner) */
        const max = (W + .6) / cs + (R() - .5) * s * .5; let len = 0;
        for (; len < max; len += .75) {
          const x = ax + dx * len, y = ay + dy * len;
          if (len > s && samp(F, w, h, x, y) < a - .4) break;
          if (len > 1.5) { const g = grad(F, w, h, x, y, .8); if (g[0] * n[0] + g[1] * n[1] < .8) break; }
        }
        if (len < .6) continue;
        thread(c, ax, ay, ax + dx * len, ay + dy * len, wd, C, R, o);
      }
    }
    /* narrow places (a tight counter, two edges close together) never reach the outer edge:
       seed those from the inner edge and walk out until the stitches meet in the middle */
    for (const poly of isolines(F, w, h, a + s * .1)) {
      const pts = resample(poly, s, R() * s);
      for (const p of pts) {
        const n = grad(F, w, h, p[0], p[1], 1);
        const dx = n[0] * cs - n[1] * sn, dy = n[0] * sn + n[1] * cs;
        let len = 0, full = false;
        for (; len < (W + 1) / cs; len += .75) {
          const x = p[0] + dx * len, y = p[1] + dy * len;
          if (samp(F, w, h, x, y) > b - s * .5) { full = true; break; }
          if (len > 1.5) { const g = grad(F, w, h, x, y, .8); if (g[0] * n[0] + g[1] * n[1] < .8) break; }
        }
        if (full || len < .6) continue;
        thread(c, p[0], p[1], p[0] + dx * (len + .5), p[1] + dy * (len + .5), wd, C, R, o);
      }
    }
    c.restore();
    c.globalCompositeOperation = 'destination-in'; c.drawImage(maskCanvas(F, w, h, band(a - .5, b + .5)), 0, 0);
    ctx.drawImage(t, 0, 0);
    return m;
  }

  /* running stitch / zigzag along a contour */
  function zigzag(ctx, F, w, h, at, amp, step, o) {
    const C = col(o.color), R = rng(o.seed || 11);
    ctx.save(); ctx.translate(.5, .5); ctx.lineCap = 'round';
    for (const poly of isolines(F, w, h, at)) {
      const pts = resample(poly, step, 0); let prev = null;
      pts.forEach((p, i) => {
        const n = grad(F, w, h, p[0], p[1], 2), sg = i % 2 ? 1 : -1;
        const q = [p[0] + n[0] * amp * sg, p[1] + n[1] * amp * sg];
        if (prev && Math.hypot(q[0] - prev[0], q[1] - prev[1]) < step * 4) {
          ctx.strokeStyle = 'rgba(20,10,0,.35)'; ctx.lineWidth = o.width * 1.5; ctx.beginPath(); ctx.moveTo(prev[0] + .5, prev[1] + .8); ctx.lineTo(q[0] + .5, q[1] + .8); ctx.stroke();
          thread(ctx, prev[0], prev[1], q[0], q[1], o.width, C, R, { spec: .45, ends: .22, jit: .1 });
        }
        prev = q;
      });
    }
    ctx.restore();
  }

  /* ---------- tackle twill fabric: a 3/1 twill weave drawn yarn by yarn ---------- */
  function twill(F, w, h, edge, C, o) {
    C = col(C); const cv = mk(w, h), x2 = cv.getContext('2d'), im = x2.createImageData(w, h), d = im.data;
    const cw = o.cell, ch = cw * (o.rib || 1.05), an = (o.angle == null ? -14 : o.angle) * PI / 180, ca = Math.cos(an), sa = Math.sin(an), sd = o.seed || 3, puff = o.puff || 6;
    const dk = lum(C) < .2 ? 1.45 : 1;
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const k = y * w + x, f = F[k], cov = clamp(edge - f + .5, 0, 1); if (cov <= 0) continue;
      const u = (x * ca + y * sa) / cw, v = (-x * sa + y * ca) / ch + (vn(x * .03, y * .03, sd) - .5) * .5;
      const iu = Math.floor(u), iv = Math.floor(v), fu = u - iu, fv = v - iv, kk = (((iv - iu) % 4) + 4) % 4;
      let hA, hL, tx, ty, yv;
      if (kk !== 3) { const pos = (kk + fv) / 3; hA = Math.sqrt(Math.max(0, 1 - (2 * fu - 1) ** 2)); hL = Math.pow(Math.sin(PI * pos), 1.1); tx = -sa; ty = ca; yv = hash(iu, 1, sd); }
      else { hA = Math.sqrt(Math.max(0, 1 - (2 * fv - 1) ** 2)); hL = Math.pow(Math.sin(PI * fu), 1.1); tx = ca; ty = sa; yv = hash(iv, 2, sd); hA *= .55; }
      const hh = hA * hL, th = tx * HV[0] + ty * HV[1], sp = Math.pow(Math.max(0, 1 - th * th), 6) * (dk > 1 ? .2 : .26) * hh * hh;
      const ins = edge - f, gx = (F[k + 1] - F[k - 1]) || 0, gy = (F[k + w] - F[k - w]) || 0, gl = Math.hypot(gx, gy) || 1;
      const light = 1 + .32 * ((gx * LL[0] + gy * LL[1]) / gl) * Math.exp(-ins / puff) - .22 * Math.exp(-ins / (cw * 2.2));
      const K = (lum(C) > .6 ? .9 + .24 * hh : lum(C) > .2 ? .8 + .4 * hh : .36 + .7 * hh) * (.94 + yv * .12) * (.95 + hash(x, y, 9) * .1) * (.93 + vn(x / 45, y / 45, sd + 4) * .14) * light * dk;
      const p = k * 4;
      d[p] = clamp(C[0] * K + 255 * sp, 0, 255); d[p + 1] = clamp(C[1] * K + 255 * sp, 0, 255); d[p + 2] = clamp(C[2] * K + 255 * sp, 0, 255); d[p + 3] = cov * 255;
    }
    x2.putImageData(im, 0, 0); return cv;
  }

  /* ---------- felt: matted fibres, mottled, cut edge with a little burr ---------- */
  function felt(F, w, h, edge, C, o) {
    C = col(C); const cv = mk(w, h), c = cv.getContext('2d'), im = c.createImageData(w, h), d = im.data, sd = o.seed || 5;
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x, f = F[k] + (vn(x / 7, y / 7, sd) - .5) * 1.6 + (hash(x, y, sd) - .5) * .7, cov = clamp(edge - f + .5, 0, 1); if (cov <= 0) continue;
      const gx = F[k + 1] - F[k - 1], gy = F[k + w] - F[k - w], gl = Math.hypot(gx, gy) || 1, ins = edge - f;
      const K = (.9 + vn(x / 26, y / 26, sd + 1) * .14 + (vn(x / 3, y / 3, sd + 2) - .5) * .1 + (hash(x, y, sd + 3) - .5) * .12) * (1 + .4 * ((gx * LL[0] + gy * LL[1]) / gl) * Math.exp(-ins / 2.2));
      const p = k * 4; d[p] = clamp(C[0] * K, 0, 255); d[p + 1] = clamp(C[1] * K, 0, 255); d[p + 2] = clamp(C[2] * K, 0, 255); d[p + 3] = cov * 255;
    }
    c.putImageData(im, 0, 0);
    /* loose fibres lying on the surface */
    const R = rng(sd), area = w * h, n = area / 18;
    c.globalCompositeOperation = 'source-atop'; c.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const x = R() * w, y = R() * h, a = R() * PI * 2, l = 1.5 + R() * 4.5, lt = R() < .5;
      c.strokeStyle = css(lt ? lift(C, .25) : mul(C, .7), .22); c.lineWidth = .6;
      c.beginPath(); c.moveTo(x, y); c.quadraticCurveTo(x + Math.cos(a + .6) * l * .6, y + Math.sin(a + .6) * l * .6, x + Math.cos(a) * l, y + Math.sin(a) * l); c.stroke();
    }
    return cv;
  }

  /* ---------- block numerals: our own path set on a 100 tall grid, chamfered corners ---------- */
  const r3 = (x, y, w, h, c) => [[x + c, y], [x + w - c, y], [x + w, y + c], [x + w, y + h - c], [x + w - c, y + h], [x + c, y + h], [x, y + h - c], [x, y + c]];
  const flip = P => P.map(([x, y]) => [62 - x, 100 - y]);
  const SIX = [[0, 14], [14, 0], [48, 0], [62, 14], [62, 30], [43, 30], [43, 19], [19, 19], [19, 37], [48, 37], [62, 51], [62, 86], [48, 100], [14, 100], [0, 86]];
  const BLOCK = {
    0: { w: 62, p: [r3(0, 0, 62, 100, 14), r3(19, 19, 24, 62, 3)] },
    1: { w: 38, p: [[[0, 12], [16, 0], [38, 0], [38, 100], [19, 100], [19, 24], [0, 24]]] },
    2: { w: 62, p: [[[0, 14], [14, 0], [48, 0], [62, 14], [62, 50], [51, 60], [19, 60], [19, 81], [62, 81], [62, 100], [0, 100], [0, 51], [11, 41], [43, 41], [43, 19], [19, 19], [19, 30], [0, 30]]] },
    3: { w: 62, p: [[[0, 14], [14, 0], [48, 0], [62, 14], [62, 42], [56, 50], [62, 58], [62, 86], [48, 100], [14, 100], [0, 86], [0, 70], [19, 70], [19, 81], [43, 81], [43, 60], [16, 60], [16, 40], [43, 40], [43, 19], [19, 19], [19, 30], [0, 30]]] },
    4: { w: 62, p: [[[0, 0], [19, 0], [19, 54], [43, 54], [43, 0], [62, 0], [62, 100], [43, 100], [43, 74], [10, 74], [0, 64]]] },
    5: { w: 62, p: [[[0, 0], [62, 0], [62, 19], [19, 19], [19, 39], [48, 39], [62, 53], [62, 86], [48, 100], [14, 100], [0, 86], [0, 70], [19, 70], [19, 81], [43, 81], [43, 58], [0, 58]]] },
    6: { w: 62, p: [SIX, r3(19, 58, 24, 23, 3)] },
    7: { w: 62, p: [[[0, 0], [62, 0], [62, 22], [41, 100], [20, 100], [41, 19], [0, 19]]] },
    8: { w: 62, p: [[[0, 14], [14, 0], [48, 0], [62, 14], [62, 42], [56, 50], [62, 58], [62, 86], [48, 100], [14, 100], [0, 86], [0, 58], [6, 50], [0, 42]], r3(19, 18, 24, 22, 3), r3(19, 60, 24, 22, 3)] },
    9: { w: 62, p: [flip(SIX), flip(r3(19, 58, 24, 23, 3))] },
  };

  /* ---------- glyph mask: block numerals, or any font for letters ---------- */
  function glyphCov(text, font, glyphH, pad, track) {
    if (font === 'block' && /^[0-9]+$/.test(text)) {
      const k = glyphH / 100, ds = [...text].map(c => BLOCK[c]);
      const W = Math.ceil(ds.reduce((a, d) => a + d.w * k, 0) + track * (ds.length - 1) + pad * 2), H = Math.ceil(glyphH + pad * 2);
      const cv = mk(W, H), c = cv.getContext('2d'); c.fillStyle = '#fff'; let x = pad;
      for (const d of ds) { const p = new Path2D(); for (const ring of d.p) ring.forEach(([u, v], i) => p[i ? 'lineTo' : 'moveTo'](x + u * k, pad + v * k)); c.fill(p, 'evenodd'); x += d.w * k + track; }
      const id = c.getImageData(0, 0, W, H).data, cov = new Float32Array(W * H);
      for (let i = 0; i < cov.length; i++) cov[i] = id[i * 4 + 3] / 255;
      return { cov, w: W, h: H };
    }
    if (font === 'block') font = 'Graduate';
    const t = mk(10, 10).getContext('2d'); const fs0 = 200; t.font = `${fs0}px ${font}`;
    const ch = [...text], ms = ch.map(c => t.measureText(c));
    const asc = Math.max(...ms.map(m => m.actualBoundingBoxAscent)), dsc = Math.max(...ms.map(m => m.actualBoundingBoxDescent));
    const k = glyphH / (asc + dsc), fs = fs0 * k;
    const inkW = ms.map(m => (m.actualBoundingBoxLeft + m.actualBoundingBoxRight) * k);
    const W = Math.ceil(inkW.reduce((a, b) => a + b, 0) + track * (ch.length - 1) + pad * 2), H = Math.ceil(glyphH + pad * 2);
    const cv = mk(W, H), c = cv.getContext('2d'); c.font = `${fs}px ${font}`; c.fillStyle = '#fff';
    let x = pad; ch.forEach((s, i) => { c.fillText(s, x + ms[i].actualBoundingBoxLeft * k, pad + asc * k); x += inkW[i] + track; });
    const d = c.getImageData(0, 0, W, H).data, cov = new Float32Array(W * H);
    for (let i = 0; i < cov.length; i++) cov[i] = d[i * 4 + 3] / 255;
    return { cov, w: W, h: H };
  }
  function finish(piece, q, pad, H, shadow) {
    const out = mk(piece.width, piece.height), c = out.getContext('2d');
    if (shadow !== false) {
      shadowUnder(c, piece, 0, 0, H * .035, H * .006, H * .022, .30);
      shadowUnder(c, piece, 0, 0, Math.max(1.5, H * .004), H * .0015, H * .004, .42);
    }
    c.drawImage(piece, 0, 0);
    out.cssW = out.width / q; out.cssH = out.height / q; out.pad = pad / q; return out;
  }

  /* ================= TWILL NUMBER ================= */
  function twillNumber(o) {
    const q = o.scale || 1, H = Math.round(o.height * q), font = o.font || 'block';
    const bs = (o.borders || []).map(b => ({ color: b.color, w: Math.max(1.6 * q, b.width * H) }));
    const tot = bs.reduce((a, b) => a + b.w, 0), sp = clamp(H / 230, 1.05, 3.4);
    const pad = Math.ceil(tot + H * .07 + 6), glyphH = H - 2 * tot;
    const track = o.track != null ? o.track * H : tot * 2 + H * .025;
    const G = glyphCov(o.text, font, glyphH, pad, track), w = G.w, h = G.h, F = sdf(G.cov, w, h);
    const piece = mk(w, h), c = piece.getContext('2d');
    const twEdge = bs.length ? Math.min(bs[0].w * .4, 2 * q) : 0;
    c.drawImage(twill(F, w, h, twEdge, o.twill, { cell: clamp(o.height / 120, 2.1, 2.7) * q, seed: o.seed || 3, puff: H * .03 }), 0, 0);
    if (o.zig) zigzag(c, F, w, h, -Math.max(2.5 * q, (bs[0] ? bs[0].w : H * .03) * .55), Math.max(.8, H * .0055), Math.max(1.6, H * .011), { color: o.zig.color, width: Math.max(.7, sp * .55), seed: 5 });
    /* outer borders first, inner ones on top, each throwing a soft shadow down onto what is under it */
    let r = [-bs.length && bs[0].w * .18]; bs.forEach((b, i) => r.push((i ? r[i] : 0) + b.w));
    for (let i = bs.length - 1; i >= 0; i--) {
      const a = r[i], b = r[i + 1];
      shadowOnto(c, maskCanvas(F, w, h, band(a, b)), sp * 2.2, sp * .7, sp * 1.1, .5);
      satin(c, F, w, h, a, b, { color: bs[i].color, spacing: sp, slant: o.slant != null ? o.slant : 12, seed: 20 + i, spec: .55 });
    }
    return finish(piece, q, pad, H, o.shadow);
  }

  /* ================= EMBROIDERED LOGO ================= */
  function quantize(d, n) {
    const hist = new Map();
    for (let i = 0; i < n; i++) { if (d[i * 4 + 3] < 220) continue; const key = (d[i * 4] >> 3) << 10 | (d[i * 4 + 1] >> 3) << 5 | (d[i * 4 + 2] >> 3); hist.set(key, (hist.get(key) || 0) + 1); }
    const tot = [...hist.values()].reduce((a, b) => a + b, 0), list = [...hist.entries()].sort((a, b) => b[1] - a[1]);
    const cen = [];
    for (const [key, cnt] of list) {
      if (cnt < tot * .0025 || cen.length >= 6) break;
      const c = [((key >> 10) & 31) * 8 + 4, ((key >> 5) & 31) * 8 + 4, (key & 31) * 8 + 4];
      if (cen.every(e => Math.hypot(e[0] - c[0], e[1] - c[1], e[2] - c[2]) > 70)) cen.push(c);
    }
    const lab = new Int8Array(n).fill(-1);
    for (let it = 0; it < 4; it++) {
      const acc = cen.map(() => [0, 0, 0, 0]);
      for (let i = 0; i < n; i++) {
        if (d[i * 4 + 3] < 128) { lab[i] = -1; continue; }
        const a = d[i * 4 + 3] / 255, r = d[i * 4] / a, g = d[i * 4 + 1] / a, b = d[i * 4 + 2] / a; let bi = 0, bd = 1e9;
        cen.forEach((e, j) => { const dd = (e[0] - r) ** 2 + (e[1] - g) ** 2 + (e[2] - b) ** 2; if (dd < bd) { bd = dd; bi = j; } });
        lab[i] = bi; if (d[i * 4 + 3] > 240) { acc[bi][0] += r; acc[bi][1] += g; acc[bi][2] += b; acc[bi][3]++; }
      }
      acc.forEach((s, j) => { if (s[3]) cen[j] = [s[0] / s[3], s[1] / s[3], s[2] / s[3]]; });
    }
    return { lab, cen };
  }
  function modeFilter(lab, w, h, K, r) {
    r = r || 1; const out = new Int8Array(lab), cnt = new Int32Array(K + 1);
    for (let y = r; y < h - r; y++) for (let x = r; x < w - r; x++) {
      const k = y * w + x; if (lab[k] < 0) continue; cnt.fill(0);
      for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const l = lab[k + j * w + i]; if (l >= 0) cnt[l]++; }
      let b = lab[k], bc = cnt[b]; for (let l = 0; l < K; l++) if (cnt[l] > bc) { b = l; bc = cnt[l]; } out[k] = b;
    }
    return out;
  }
  /* small patches: every colour island under minA px joins the neighbour it touches most */
  function mergeSmall(lab, w, h, K, minA) {
    const seen = new Uint8Array(lab.length), st = [];
    for (let s0 = 0; s0 < lab.length; s0++) {
      if (seen[s0] || lab[s0] < 0) continue;
      const l = lab[s0], comp = [], nb = new Int32Array(K); st.push(s0); seen[s0] = 1;
      while (st.length) { const k = st.pop(); comp.push(k); const x = k % w;
        for (const j of [x > 0 ? k - 1 : -1, x < w - 1 ? k + 1 : -1, k - w, k + w]) {
          if (j < 0 || j >= lab.length) continue; const m = lab[j];
          if (m === l) { if (!seen[j]) { seen[j] = 1; st.push(j); } } else if (m >= 0) nb[m]++; } }
      if (comp.length < minA) { let b = -1, bc = 0; for (let m = 0; m < K; m++) if (nb[m] > bc) { bc = nb[m]; b = m; } if (b >= 0) for (const k of comp) lab[k] = b; }
    }
    return lab;
  }
  function maxFilter(A, w, h, r) {
    const T = new Float32Array(A.length), O = new Float32Array(A.length);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { let m = 0; for (let i = Math.max(0, x - r); i <= Math.min(w - 1, x + r); i++) { const v = A[y * w + i]; if (v > m) m = v; } T[y * w + x] = m; }
    for (let x = 0; x < w; x++) for (let y = 0; y < h; y++) { let m = 0; for (let j = Math.max(0, y - r); j <= Math.min(h - 1, y + r); j++) { const v = T[j * w + x]; if (v > m) m = v; } O[y * w + x] = m; }
    return O;
  }
  /* fills every colour region: tatami rows on wide areas (one angle per region), satin across thin columns
     (thread direction from the distance field gradient, texture by line integral convolution of noise) */
  function embroider(lab, cen, w, h, o) {
    const N = w * h, K = cen.length, s = o.spacing, DT = new Float32Array(N), MX = new Float32Array(N);
    for (let r = 0; r < K; r++) {
      const g = new Float64Array(N); for (let k = 0; k < N; k++) g[k] = lab[k] === r ? INF : 0; edt(g, w, h);
      const D = new Float32Array(N); for (let k = 0; k < N; k++) if (lab[k] === r) { D[k] = Math.sqrt(g[k]); DT[k] = D[k]; }
      const M = maxFilter(D, w, h, Math.ceil(o.thin / 2) + 1); for (let k = 0; k < N; k++) if (lab[k] === r) MX[k] = M[k];
    }
    /* flow: doubled angle so the direction is axial, then smoothed */
    const ANG = [38, -52, 68, -22, 8, -76], cx = new Float32Array(N), cy = new Float32Array(N), thin = new Uint8Array(N);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x, l = lab[k]; if (l < 0) continue;
      let a;
      if (MX[k] < o.thin / 2) { thin[k] = 1; const gx = (lab[k + 1] === l ? DT[k + 1] : 0) - (lab[k - 1] === l ? DT[k - 1] : 0), gy = (lab[k + w] === l ? DT[k + w] : 0) - (lab[k - w] === l ? DT[k - w] : 0); a = Math.atan2(gy, gx); }
      else a = ANG[l % ANG.length] * PI / 180 + (o.turn || 0);
      cx[k] = Math.cos(2 * a); cy[k] = Math.sin(2 * a);
    }
    for (let pass = 0; pass < 3; pass++) for (const A of [cx, cy]) {
      const T = new Float32Array(A);
      for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) { const k = y * w + x; if (!thin[k]) continue; let sum = 0, n = 0;
        for (const j of [k - 1, k + 1, k - w, k + w, k]) if (lab[j] === lab[k]) { sum += T[j]; n++; } A[k] = sum / n; }
    }
    const fx = new Float32Array(N), fy = new Float32Array(N);
    for (let k = 0; k < N; k++) { const a = Math.atan2(cy[k], cx[k]) / 2; fx[k] = Math.cos(a); fy[k] = Math.sin(a); }
    const NZ = new Float32Array(N); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) NZ[y * w + x] = .7 * hash(x, y, 31) + .3 * vn(x / 1.6, y / 1.6, 32);
    const cv = mk(w, h), c = cv.getContext('2d'), im = c.createImageData(w, h), d = im.data, Ls = Math.ceil(s * 6);
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
      const k = y * w + x, l = lab[k]; if (l < 0) continue;
      const C = cen[l], tx = fx[k], ty = fy[k]; let hA, dome;
      if (thin[k]) {
        let sum = NZ[k], n = 1;
        for (const sg of [1, -1]) { let px = x + .5, py = y + .5, dx = tx * sg, dy = ty * sg;
          for (let i = 0; i < Ls; i++) { px += dx * .8; py += dy * .8; const j = (py | 0) * w + (px | 0); if (lab[j] !== l) break; sum += NZ[j]; n++; let nx = fx[j], ny = fy[j]; if (nx * dx + ny * dy < 0) { nx = -nx; ny = -ny; } dx = nx; dy = ny; } }
        hA = clamp((sum / n - .5) * 4.5 + .55, 0, 1);
        const half = Math.max(1, MX[k]); dome = Math.pow(Math.sin(PI * clamp(DT[k] / (2 * half), 0, .5)), .6);
      } else {
        const ph = (-x * ty + y * tx) / s, row = Math.floor(ph), fr = ph - row;
        hA = Math.pow(Math.max(0, Math.sin(PI * fr)), .8);
        const L = s * (o.stitchLen || 6), al = (x * tx + y * ty) / L + row * .382 + hash(row, l, 7) * .08, ft = al - Math.floor(al);
        hA *= .35 + .65 * sstep(0, .07, ft) * sstep(1, .93, ft);
        dome = .85 + .15 * sstep(0, s * 2, DT[k]);
      }
      const th = tx * HV[0] + ty * HV[1], sp = Math.pow(Math.max(0, 1 - th * th), 12) * .42 * hA * dome;
      const tl = tx * L3[0] + ty * L3[1], kd = Math.sqrt(Math.max(0, 1 - tl * tl));
      const edge = .45 + .55 * sstep(.2, 1.8, DT[k]);
      const dk = lum(C) < .15 ? 1.35 : 1;
      const Kk = (.52 + .42 * hA + .14 * kd) * (.8 + .2 * dome) * edge * dk * (.96 + hash(x, y, 3) * .08);
      const p = k * 4, sl = 255 * sp * clamp(.22 + lum(C) * 1.1, .22, 1);
      d[p] = clamp(C[0] * Kk + sl, 0, 255); d[p + 1] = clamp(C[1] * Kk + sl, 0, 255); d[p + 2] = clamp(C[2] * Kk + sl, 0, 255); d[p + 3] = 255;
    }
    c.putImageData(im, 0, 0); return cv;
  }
  function logoPatch(img, o) {
    const q = o.scale || 1, S = Math.round(o.size * q), shape = o.shape || 'round';
    /* small mode (the patch under 320 px on screen): fewer, bigger stitch areas and coarser thread that reads as thread */
    const small = o.small != null ? o.small : o.size < 320;
    const mw = shape === 'none' ? 0 : S * .045, ow = o.outline ? (small ? Math.max(2.6 * q, S * .026) : Math.max(2 * q, S * .016)) : 0, mg = shape === 'none' ? 0 : S * .045;
    const pad = Math.ceil(S * .07 + 6), ar = img.naturalWidth / img.naturalHeight;
    let lw, lh, w, h;
    if (shape === 'round') { const D = S - 2 * mw; const fr = small && ar > 1.6 ? .84 : .76; lw = ar >= 1 ? D * fr : D * fr * ar; lh = lw / ar; if (lh > D * .6) { lh = D * .6; lw = lh * ar; } w = h = S + 2 * pad; }
    else { const box = S - 2 * (mw + mg + ow); if (ar >= 1) { lw = box; lh = box / ar; } else { lh = box; lw = box * ar; } w = Math.ceil(lw + 2 * (mw + mg + ow + pad)); h = Math.ceil(lh + 2 * (mw + mg + ow + pad)); }
    const lx = (w - lw) / 2, ly = (h - lh) / 2;
    const L = mk(w, h), lc = L.getContext('2d'); lc.drawImage(img, lx, ly, lw, lh);
    const id = lc.getImageData(0, 0, w, h).data, N = w * h, cov = new Float32Array(N);
    for (let k = 0; k < N; k++) cov[k] = id[k * 4 + 3] / 255;
    const FL = sdf(cov, w, h);
    const sp = clamp(S / 170, 1.1, 3.2), ts = small ? q * (2.2 + Math.max(0, o.size - 120) / 400) : Math.max(1.2, sp * 1.15);
    let { lab, cen } = quantize(id, N); lab = modeFilter(modeFilter(lab, w, h, cen.length), w, h, cen.length);
    if (small) {
      const rr = Math.max(1, Math.round(ts * .45));
      lab = modeFilter(modeFilter(lab, w, h, cen.length, rr), w, h, cen.length);
      lab = mergeSmall(lab, w, h, cen.length, (o.size * .045 * q) ** 2);
    }
    const piece = mk(w, h), c = piece.getContext('2d');
    let FP = null;
    if (shape === 'round') { FP = new Float32Array(N); const r = S / 2; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) FP[y * w + x] = Math.hypot(x + .5 - w / 2, y + .5 - h / 2) - r; }
    else if (shape === 'diecut') {
      /* closing: grow past the cut line, then shrink back, so the cut skips the small notches of the logo */
      const Rc = S * .07, cv2 = new Float32Array(N); for (let k = 0; k < N; k++) cv2[k] = clamp(Rc + ow + mg + mw - FL[k] + .5, 0, 1);
      const FC = sdf(cv2, w, h); FP = new Float32Array(N); for (let k = 0; k < N; k++) FP[k] = FC[k] + Rc;
    }
    if (FP) {
      c.drawImage(twill(FP, w, h, -mw * .6, o.backing || '#f1ece0', { cell: clamp(o.size / 110, 2, 3) * q, seed: (o.seed || 1) + 40, puff: S * .03 }), 0, 0);
    }
    /* the embroidery sits proud of the twill: shadow first */
    const em = embroider(lab, cen, w, h, small ? { spacing: ts, thin: Math.max(ts * 4.5, S * .06), stitchLen: 4.2 } : { spacing: ts, thin: Math.max(6, S * .045) });
    if (FP) { const m = maskCanvas(FL, w, h, inside(ow + .5)); shadowOnto(c, m, sp * 2.4, sp * .8, sp * 1.4, .55); }
    c.drawImage(em, 0, 0);
    if (small) {
      /* a satin edge round each main colour region, so every area reads as its own stitched block */
      const bw = ts * 1.6, minMain = (o.size * .09 * q) ** 2;
      cen.forEach((C, r) => {
        const cv = new Float32Array(N); let n = 0; for (let k = 0; k < N; k++) if (lab[k] === r) { cv[k] = 1; n++; }
        if (n < minMain) return;
        const FR = sdf(cv, w, h);
        satin(c, FR, w, h, -bw, .3, { color: C, spacing: ts * .9, slant: 8, seed: 50 + r, spec: .5 });
      });
    }
    if (o.outline) satin(c, FL, w, h, -sp * .9, ow, { color: o.outline, spacing: small ? ts * .9 : Math.max(1, sp * .8), slant: 10, seed: 3, spec: .5 });
    if (FP && mw) {
      shadowOnto(c, maskCanvas(FP, w, h, band(-mw, 0)), sp * 2, sp * .6, sp, .45);
      satin(c, FP, w, h, -mw, 0, { color: o.merrow || '#222', spacing: Math.max(1.1, sp * 1.05), slant: 48, seed: 9, spec: .5, ends: .26, fill: 1.05 });
    }
    return finish(piece, q, pad, S, o.shadow);
  }

  /* ================= CHENILLE LETTER ================= */
  function chenille(o) {
    const q = o.scale || 1, H = Math.round(o.height * q), font = o.font || 'Graduate';
    const f1 = H * (o.f1 || .028), f2 = H * (o.f2 || .07), ch = H * .012, tot = f1 + f2 + ch;
    const pad = Math.ceil(tot + H * .07 + 6);
    const G = glyphCov(o.text, font, H - 2 * tot, pad, tot * 2), w = G.w, h = G.h, F = sdf(G.cov, w, h);
    const piece = mk(w, h), c = piece.getContext('2d'), sp = clamp(H / 240, 1.05, 3);
    const felts = o.felt || ['#ffffff', '#00274C'];
    /* outer felt, inner felt on top of it, then the pile */
    c.drawImage(felt(F, w, h, f1 + f2 + ch, felts[1], { seed: 3 }), 0, 0);
    shadowOnto(c, maskCanvas(F, w, h, band(-1, f1 + ch)), sp * 2.5, sp * .8, sp * 1.4, .5);
    c.drawImage(felt(F, w, h, f1 + ch, felts[0], { seed: 8 }), 0, 0);
    const P = mk(w, h), pc = P.getContext('2d'), C = col(o.pile), R = rng(o.seed || 13);
    const r = Math.max(1.3, H / 190), mask = maskCanvas(F, w, h, inside(r * .2));
    pc.drawImage(mask, 0, 0); pc.globalCompositeOperation = 'source-in'; pc.fillStyle = css(mul(C, .62)); pc.fillRect(0, 0, w, h); pc.globalCompositeOperation = 'source-over';
    let area = 0; for (let k = 0; k < F.length; k++) if (F[k] < 0) area++;
    const az = Math.atan2(LL[1], LL[0]), pick = () => { for (;;) { const x = R() * w, y = R() * h; if (samp(F, w, h, x, y) < r * .5) return [x, y]; } };
    pc.lineCap = 'round';
    /* under fuzz: short curly fibres so no bare ground shows between loops */
    for (let i = 0, n = area / (r * r) * 2.2; i < n; i++) {
      const [x, y] = pick(), a = R() * PI * 2, l = r * (.8 + R() * 1.2), t = .7 + R() * .25;
      pc.strokeStyle = css(mul(C, t), .8); pc.lineWidth = r * .35;
      pc.beginPath(); pc.moveTo(x, y); pc.quadraticCurveTo(x + Math.cos(a + 1) * l, y + Math.sin(a + 1) * l, x + Math.cos(a) * l, y + Math.sin(a) * l); pc.stroke();
    }
    /* the loops: open yarn loops standing up, each lit from the upper left with a shadow in its throat */
    for (let i = 0, n = area / (r * r) * 2.4; i < n; i++) {
      const [x, y] = pick();
      const rr = r * (.6 + R() * .55), asp = .55 + R() * .45, rot = R() * PI, tone = .9 + R() * .2, a0 = R() * PI * 2, ext = PI * (1.1 + R() * .8);
      pc.save(); pc.translate(x, y);
      pc.strokeStyle = css(mul(C, .3), .45); pc.lineWidth = rr * .5; pc.beginPath(); pc.ellipse(rr * .25, rr * .4, rr, rr * asp, rot, a0, a0 + ext); pc.stroke();
      pc.strokeStyle = css(mul(C, tone)); pc.lineWidth = rr * .46; pc.beginPath(); pc.ellipse(0, 0, rr, rr * asp, rot, a0, a0 + ext); pc.stroke();
      pc.strokeStyle = css(lift(mul(C, tone), .32), .7); pc.lineWidth = rr * .16; pc.beginPath(); pc.ellipse(-rr * .05, -rr * .05, rr, rr * asp, rot, az - rot - .7, az - rot + .7); pc.stroke();
      pc.restore();
    }
    /* stray fibre tips catching light */
    for (let i = 0, n = area / (r * r) * .5; i < n; i++) {
      const [x, y] = pick(), a = R() * PI * 2, l = r * (.4 + R() * .8);
      pc.strokeStyle = css(lift(C, .45), .35); pc.lineWidth = .7; pc.beginPath(); pc.moveTo(x, y); pc.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l); pc.stroke();
    }
    /* the pile is puffy: darker where it tucks into the stitching */
    const sh = maskCanvas(F, w, h, f => f < r ? clamp(.55 * Math.exp(-(-f) / (r * 3.2)), 0, .55) : 0);
    pc.globalCompositeOperation = 'source-atop'; pc.filter = 'brightness(0)'; pc.drawImage(sh, 0, 0); pc.filter = 'none';
    pc.globalCompositeOperation = 'destination-in'; pc.drawImage(maskCanvas(F, w, h, inside(r * .55)), 0, 0);
    shadowOnto(c, maskCanvas(F, w, h, band(-r * 2, ch)), sp * 2.5, sp * .8, sp * 1.4, .55);
    c.drawImage(P, 0, 0);
    if (o.chain) satin(c, F, w, h, -ch * .6, ch, { color: o.chain, spacing: Math.max(1, sp * .8), slant: 30, seed: 4, spec: .45 });
    return finish(piece, q, pad, H, o.shadow);
  }

  /* convenience: team spec in, canvas out */
  function team(t, kind, opts) {
    opts = opts || {};
    const light = c => lum(rgb(c)) > .75;
    if (kind === 'twill') return twillNumber(Object.assign({ twill: t.primary, borders: [{ color: t.secondary, width: .035 }, { color: light(t.secondary) ? t.primary : '#ffffff', width: .03 }], zig: { color: t.secondary } }, opts));
    if (kind === 'chenille') return chenille(Object.assign({ text: t.short[0], pile: light(t.primary) ? t.secondary : t.primary }, opts));
    return logoPatch(opts.img, Object.assign({ backing: t.primary, merrow: t.secondary }, opts));
  }

  const api = { twillNumber, logoPatch, chenille, team, _: { sdf, isolines, twill, felt, satin, embroider, quantize } };
  root.Stitch = api;
})(window);
