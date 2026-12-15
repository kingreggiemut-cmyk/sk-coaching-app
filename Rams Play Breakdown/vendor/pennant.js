/* pennant.js : felt pennant generator. KR UI/UX building block, round 1 (2026-12-04).
 *
 *   pennant(team, {style, text, sub, size, pin, logo, guides, seed}) -> SVG string (1 unit = 1 px)
 *
 *   team   one entry of img/teams.json plus two fields the board fills in after loading the logo:
 *          logoSrc (url or data url) and logoAR (logo width / height). Fonts must be loaded first
 *          (document.fonts.load) because every line is measured with a canvas.
 *   style  'classic' : felt triangle, sewn felt sleeve at the wide end, logo, the team word on the taper
 *          'script'  : tie strip with cords, logo on a felt disc, a script word over a block word
 *          'big'     : one fat outlined word filling the pennant, small sub line in the tip
 *   text   main word (classic/script: team name, big: GAMEDAY). sub: script line or the small tip line.
 *   size   pennant length in px (height follows the style ratio).
 *   pin    'pins' | 'tie' | 'none'. logo: 'disc' | 'silhouette' | 'tone' | 'color' | 'none'.
 *   guides true draws the safe triangle and every fitted box. flat true skips the cloth filter (debug).
 *   tipPin false drops the classic tip pin. minSub (px) hides the big-word sub line when it would be smaller.
 *
 * THE FIT: A(x) is the free height at x (pennant height there minus a margin on both edges). Three fit modes:
 *   taper (Classic, Big word): cap heights follow ONE straight line that converges toward the tip. Each letter is
 *          cut into thin vertical strips and every strip is scaled to that line, so the top line and baseline are
 *          real straight converging lines inside every letter. The largest start height is found by bisection so
 *          the word clears both edges and ends before the tip; long words ease the taper so the last letter
 *          stays at least 62% of the first. A narrow I is never shorter than its neighbours.
 *   lean   (option, fit:'lean'): one uniform size, the whole word rotated to rise along the pennant; the rotated box's
 *          four corners are kept inside the triangle.
 *   level  (Script plus block): one uniform size per line inside its band (script on top, block below).
 * Logos fit a safe box by their own aspect ratio; on the Classic the logo is sized against the word (about 1.7x
 * its cap height) so the two fill the felt evenly. Stitches go on a whole line or none, never some letters.
 */
(function (global) {
'use strict';

let UID = 0;
const STYLES = {
  classic: { ratio: 0.36, header: 'sleeve', headerW: 0.125, logo: 'auto', pin: 'pins',
             font: { family: 'Oswald', weight: 700 }, fit: 'taper', taper: 0.6, lean: 0.55, stretch: 0.9, track: 0.02 },
  script:  { ratio: 0.36, header: 'tie', headerW: 0.042, logo: 'disc', pin: 'tie',
             font: { family: 'Graduate', weight: 400 }, scriptFont: { family: 'Yellowtail', weight: 400 },
             fit: 'level' },
  big:     { ratio: 0.42, header: 'stripes', headerW: 0.07, logo: 'none', pin: 'pins',
             font: { family: 'Bowlby One', weight: 400 }, fit: 'taper', taper: 0.75, track: 0.01,
             stretch: 1, trim: 0.07 }
};

/* ---------- colour ---------- */
const hex2rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join('');
  return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
const rgb2hex = a => '#' + a.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = hex2rgb(a), B = hex2rgb(b); return rgb2hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = hex2rgb(h).map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
const INK = '#f3eee2', CREAM = '#ece4d2';
function trimColour(team, ink) {
  const c = [team.secondary, team.accent].concat(team.stripe || []).filter(Boolean);
  for (const k of c) if (contrast(k, ink) >= 1.25 && contrast(k, team.primary) >= 1.4) return k;
  return mix(team.primary, '#000000', 0.45);
}

/* ---------- seeded random ---------- */
function hash(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/* ---------- text metrics (canvas, 100 px reference) ---------- */
let CTX = null;
function ctx() { if (!CTX) CTX = document.createElement('canvas').getContext('2d'); return CTX; }
function fontCss(f, px) { return `${f.style || 'normal'} ${f.weight || 400} ${px}px "${f.family}"`; }
function measure(str, f) { const c = ctx(); c.font = fontCss(f, 100); const m = c.measureText(str);
  return { adv: m.width, asc: m.actualBoundingBoxAscent, desc: m.actualBoundingBoxDescent,
           l: m.actualBoundingBoxLeft, r: m.actualBoundingBoxRight }; }
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const n2 = v => (Math.round(v * 100) / 100);

/* ---------- geometry + fit ---------- */
function geo(L, H, m) { return { L, H, m, A: x => Math.max(0, H * (1 - x / L) - 2 * m) }; }
const bandY = (g, x, u) => { const a = g.A(x); return -a / 2 + u * a; };

/* largest font size so a box (wk*fs by hk*fs) starting at x fits its band */
function fitBox(g, x, wk, hk, band, o) {
  const b = band.u1 - band.u0;
  const allowed = fs => {
    const xr = x + wk * fs;
    let real;
    if (o.tilt) real = b * g.A(xr);
    else real = Math.min(bandY(g, x, band.u1), bandY(g, xr, band.u1)) - Math.max(bandY(g, x, band.u0), bandY(g, xr, band.u0));
    const virt = b * (o.Av0 - o.taper * (o.Av0 - g.A(xr)));
    return Math.min(o.k * virt, real);
  };
  let lo = 0, hi = (b * g.A(x)) / hk + 1;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (hk * mid <= allowed(mid)) lo = mid; else hi = mid; }
  const fs = lo, xr = x + wk * fs, xm = x + wk * fs / 2;
  let yc, slope = 0;
  if (o.tilt) { const uc = (band.u0 + band.u1) / 2; yc = g.A(xm) * (uc - 0.5); slope = -(g.H / g.L) * (uc - 0.5); }
  else { const top = Math.max(bandY(g, x, band.u0), bandY(g, xr, band.u0));
         const bot = Math.min(bandY(g, x, band.u1), bandY(g, xr, band.u1)); yc = (top + bot) / 2; }
  const xr2 = x + wk * fs, b2 = band.u1 - band.u0;
  const capped = o.k * b2 * (o.Av0 - o.taper * (o.Av0 - g.A(xr2))) > hk * fs * 1.002 + 0.01;
  return { fs, xm, yc, slope, w: wk * fs, h: hk * fs, capped };
}

/* lay a run of items (glyphs, or one word) from x0, ending before xMax */
function layoutRun(g, items, x0, xMax, band, o) {
  const run = (k, xs) => {
    let x = xs; const out = []; const Av0 = g.A(xs); let capped = false;
    for (const it of items) {
      const b = fitBox(g, x, it.wk, it.hk, band, { tilt: o.tilt, taper: o.taper, k, Av0 });
      if (b.capped && !it.space) capped = true;
      out.push(Object.assign({}, it, b, { x }));
      x += (it.step != null ? it.step : it.wk) * b.fs;
    }
    const last = out[out.length - 1];
    return { out, end: last ? last.x + last.w : xs, capped };
  };
  const ok = r => r.end <= xMax && !r.capped;   // fits the length AND the triangle never had to squeeze a letter
  let r = run(o.kMax, x0);
  if (ok(r)) {
    const slack = xMax - r.end;
    if (slack > 0 && o.shift) r = run(o.kMax, x0 + slack * o.shift);
    return r.out;
  }
  let lo = 0.02, hi = o.kMax;
  for (let i = 0; i < 30; i++) { const mid = (lo + hi) / 2; if (ok(run(mid, x0))) lo = mid; else hi = mid; }
  return run(lo, x0).out;
}

/* LEAN: the whole word at ONE size, rotated by lean * (angle of the long edge) so it rises along the pennant
   like the Spartans ref. Largest size whose rotated box (all four corners) sits inside the triangle margin,
   starting at x0 and ending before xMax. bias puts it in the free vertical room (0 high, 1 low). */
function fitLean(g, item, x0, xMax, lean, bias) {
  const a = -lean * Math.atan(g.H / (2 * g.L)), ca = Math.cos(a), sa = Math.sin(a);
  const place = s => {
    const w = item.wk * s, h = item.hk * s;
    const ex = Math.abs(w / 2 * ca) + Math.abs(h / 2 * sa);
    const cx = x0 + ex;
    if (cx + ex > xMax) return null;
    let lo = -Infinity, hi = Infinity;
    for (const [u, v] of [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]]) {
      const px = cx + u * ca - v * sa, py = u * sa + v * ca, half = g.A(px) / 2;
      lo = Math.max(lo, -half - py); hi = Math.min(hi, half - py);
    }
    return lo <= hi ? { cx, cy: lo + (hi - lo) * bias, w, h } : null;
  };
  let lo = 0, hi = g.A(x0) / item.hk;
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (place(mid)) lo = mid; else hi = mid; }
  const p = place(lo) || { cx: x0, cy: 0, w: 0, h: 0 };
  return [Object.assign({}, item, { fs: lo, xm: p.cx, yc: p.cy, w: p.w, h: p.h, slope: 0, rot: a * 180 / Math.PI, x: x0 })];
}

/* TAPER: cap heights follow ONE straight line, h(x) = h0 * (xa - x) / (xa - x0), so every letter sits on a common
   centre line with top and bottom lines converging toward the tip. Never letter by letter: a narrow I is exactly
   as tall as the line says at its centre. taper 1 converges at the real tip, smaller values converge beyond it.
   h0 is the largest that keeps every letter box inside the triangle and the word before xMax. */
function fitTaper(g, items, x0, xMax, taper, minEnd) {
  const xa = x0 + (g.L - x0) / Math.max(taper, 0.001);
  const run = h0 => {
    const hAt = x => h0 * (xa - x) / (xa - x0);
    let x = x0, ok = true; const out = [];
    for (const it of items) {
      let s = hAt(x) / it.hk;
      for (let k = 0; k < 6; k++) s = hAt(x + it.wk * s / 2) / it.hk;
      const w = it.wk * s, h = it.hk * s;
      // warped letters follow the taper line exactly, so the box must clear the edges at both of its ends
      if (!it.space && (hAt(x) > g.A(x) + 0.01 || hAt(x + w) > g.A(x + w) + 0.01)) ok = false;
      out.push(Object.assign({}, it, { fs: s, xm: x + w / 2, yc: 0, w, h, slope: 0, x, hAt }));
      x += (it.step != null ? it.step : it.wk) * s;
    }
    const last = out[out.length - 1];
    if (last && last.x + last.w > xMax) ok = false;
    return { out, ok };
  };
  let lo = 0, hi = g.A(x0);
  for (let i = 0; i < 40; i++) { const mid = (lo + hi) / 2; if (run(mid).ok) lo = mid; else hi = mid; }
  const out = run(lo).out, vis = out.filter(it => !it.space);
  // long words: never let the last letter fall below minEnd of the first, so the tail stays readable
  if (vis.length > 1 && taper > 0.05 && vis[vis.length - 1].h / vis[0].h < (minEnd || 0.62)) return fitTaper(g, items, x0, xMax, taper - 0.05, minEnd);
  return out;
}

/* LEVEL: one word at one size, level, inside a band (the Sabres look) */
function fitLevel(g, item, x0, xMax, band) {
  return layoutRun(g, [item], x0, xMax, band, { tilt: false, taper: 0, kMax: 1, shift: 0 });
}

function glyphItems(str, f, o) {
  const line = measure(str, f), ok = o.trim || 0, sx = o.stretch || 1;
  const hk = (line.asc + line.desc) / 100 + 2 * ok;
  return [...str].map(ch => { const m = measure(ch, f);
    const wk = (m.adv / 100) * sx + 2 * ok;
    return { ch, f, asc: line.asc, desc: line.desc, wk, hk, ok, sx, mode: 'glyph', space: ch === ' ',
             step: wk + (o.track || 0) - ok * 1.1 }; });
}
function wordItem(str, f, o) {
  const m = measure(str, f), ok = o.trim || 0, sx = o.stretch || 1;
  return [{ ch: str, f, asc: m.asc, desc: m.desc, l: m.l, inkW: m.l + m.r, wk: ((m.l + m.r) / 100) * sx + 2 * ok,
            hk: (m.asc + m.desc) / 100 + 2 * ok, ok, sx, mode: 'word' }];
}

/* one <text> per item, transform carries position, skew and stretch */
function textEl(it, paint) {
  const fs = it.fs, ow = it.ok * fs, deg = Math.atan(it.slope) * 180 / Math.PI;
  const by = -it.h / 2 + ow + it.asc * fs / 100;
  let x = 0, anchor = 'middle';
  if (it.mode === 'word') { anchor = 'start'; x = (-it.w / 2 + ow) / it.sx + it.l * fs / 100; }
  return `<text transform="translate(${n2(it.xm)} ${n2(it.yc)}) rotate(${n2(it.rot || 0)}) skewY(${n2(deg)}) scale(${it.sx} 1)" x="${n2(x)}" y="${n2(by)}" ` +
    `font-family="${it.f.family}" font-weight="${it.f.weight || 400}" font-size="${n2(fs)}" text-anchor="${anchor}" ${paint(it)}>${esc(it.ch)}</text>`;
}

/* felt applique letters: optional felt trim, the letter, an inset straight stitch.
   Returns the trim pass (T) and the letter pass (F) separately, so trims always sit behind every letter. */
function letterPasses(id, vis, sewnAll, ink, trim) {
  const sewn = sewnAll ? vis : [];
  const si = it => Math.min(5.5, Math.max(1.5, it.fs * 0.032));
  const st = it => Math.min(1.7, Math.max(0.75, it.fs * 0.011));
  const dash = it => `stroke-dasharray="${n2(st(it) * 2.8)} ${n2(st(it) * 1.7)}"`;
  const all = p => vis.map(it => textEl(it, p)).join('');
  const allS = p => sewn.map(it => textEl(it, p)).join('');
  let T = '', F = '';
  if (trim) {
    T += all(it => `fill="${trim}" stroke="${trim}" stroke-width="${n2(it.ok * it.fs * 2)}" stroke-linejoin="round"`);
    if (sewn.length) {   // the trim is its own felt layer: a stitch runs through it halfway out (masked so only the outer ring shows)
      const ring = it => it.ok * it.fs * 0.55;
      T += `<mask id="${id}-m" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000"><rect x="-5000" y="-5000" width="10000" height="10000" fill="#fff"/>` +
        all(it => `fill="#000" stroke="#000" stroke-width="${n2(2 * Math.max(0, ring(it) - st(it) / 2))}" stroke-linejoin="round"`) + `</mask>`;
      T += `<g mask="url(#${id}-m)"><g transform="translate(.45 .7)">` +
        allS(it => `fill="none" stroke="#000" stroke-opacity=".4" stroke-width="${n2(2 * (ring(it) + st(it) / 2))}" stroke-linejoin="round" ${dash(it)}`) + `</g>` +
        allS(it => `fill="none" stroke="${mix(trim, '#ffffff', 0.3)}" stroke-width="${n2(2 * (ring(it) + st(it) / 2))}" stroke-linejoin="round" ${dash(it)}`) + `</g>`;
    }
  }
  F += all(() => `fill="${ink}"`);
  if (sewn.length) {
    F += `<mask id="${id}" maskUnits="userSpaceOnUse" x="-5000" y="-5000" width="10000" height="10000">${all(() => 'fill="#fff"')}</mask><g mask="url(#${id})">`;
    F += `<g transform="translate(.5 .8)">` + allS(it => `fill="none" stroke="#000" stroke-opacity=".38" stroke-width="${n2(2 * (si(it) + st(it)))}" stroke-linejoin="round" ${dash(it)}`) + `</g>`;
    F += allS(it => `fill="none" stroke="${mix(ink, '#6d6253', 0.3)}" stroke-width="${n2(2 * (si(it) + st(it)))}" stroke-linejoin="round" ${dash(it)}`);
    F += allS(it => `fill="none" stroke="${ink}" stroke-width="${n2(2 * si(it))}" stroke-linejoin="round"`);
    F += `</g>`;
  }
  return { T, F };
}

function letters(id, items, ink, trim, raise) {
  const vis = items.filter(it => !it.space && it.fs > 0.5);
  if (!vis.length) return '';
  // stitched as a whole line or not at all: a stitch on some letters and not others reads as mixed case
  const sewn = Math.min(...vis.map(it => it.fs)) >= 30;
  const warp = vis[0].hAt;
  if (!warp) { const p = letterPasses(id, vis, sewn, ink, trim); return `<g filter="url(#${raise})">${p.T}${p.F}</g>`; }

  /* TAPER WARP: each letter is cut into thin vertical strips and every strip is scaled to the height the taper
     line gives at that x. Top line and baseline run straight and converge for real, inside every letter, so a
     wide M and a narrow E share one smooth taper instead of stepping (the "ransom note" look). */
  const N = 10;
  let defs = '', T = '', F = '';
  const edges = vis.map(it => [it.x - it.ok * it.fs, it.x + it.w + it.ok * it.fs]);
  vis.forEach((it, k) => {
    const p = letterPasses(`${id}-${k}`, [it], sewn, ink, trim);
    defs += `<g id="${id}-T${k}">${p.T}</g><g id="${id}-F${k}">${p.F}</g>`;
    const a = k ? (edges[k - 1][1] + edges[k][0]) / 2 : edges[k][0] - 40;
    const b = k < vis.length - 1 ? (edges[k][1] + edges[k + 1][0]) / 2 : edges[k][1] + 40;
    const hm = it.hAt(it.xm);
    for (let j = 0; j < N; j++) {
      const x0 = a + (b - a) * j / N, x1 = a + (b - a) * (j + 1) / N, xc = Math.min(Math.max((x0 + x1) / 2, it.x), it.x + it.w);
      const f = it.hAt(xc) / hm, cid = `${id}-c${k}-${j}`;
      defs += `<clipPath id="${cid}"><rect x="${n2(x0 - 0.35)}" y="-5000" width="${n2(x1 - x0 + 0.7)}" height="10000"/></clipPath>`;
      const tr = `matrix(1 0 0 ${f.toFixed(4)} 0 ${n2(it.yc * (1 - f))})`;
      if (p.T) T += `<use href="#${id}-T${k}" clip-path="url(#${cid})" transform="${tr}"/>`;
      F += `<use href="#${id}-F${k}" clip-path="url(#${cid})" transform="${tr}"/>`;
    }
  });
  return `<defs>${defs}</defs><g filter="url(#${raise})">${T}${F}</g>`;
}

/* random felt fibres in one tile, wrapped at the edges so the tile repeats cleanly */
function fibrePattern(id, rnd, size) {
  let p = '';
  for (let i = 0; i < 560; i++) {
    const x = rnd() * size, y = rnd() * size, a = rnd() * Math.PI * 2, len = 2.5 + rnd() * 10, bend = (rnd() - 0.5) * len * 1.1;
    const dx = Math.cos(a) * len, dy = Math.sin(a) * len;
    const light = rnd() < 0.55, op = n2(0.08 + rnd() * 0.2), w = n2(0.35 + rnd() * 0.55);
    const d = ox => `M${n2(x + ox[0])} ${n2(y + ox[1])}q${n2(dx / 2 - dy / len * bend)} ${n2(dy / 2 + dx / len * bend)} ${n2(dx)} ${n2(dy)}`;
    const offs = [[0, 0]];
    if (x < 10) offs.push([size, 0]); if (x > size - 10) offs.push([-size, 0]);
    if (y < 10) offs.push([0, size]); if (y > size - 10) offs.push([0, -size]);
    p += `<path d="${offs.map(d).join('')}" stroke="${light ? '#fff' : '#000'}" stroke-opacity="${op}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  }
  return `<pattern id="${id}" patternUnits="userSpaceOnUse" width="${size}" height="${size}">${p}</pattern>`;
}

function pinSVG(id, x, y, r, kind, i) {
  return `<g transform="translate(${n2(x)} ${n2(y)})"><g class="pn-pin" style="--i:${i}">` +
    `<ellipse cx="${n2(r * 0.55)}" cy="${n2(r * 0.95)}" rx="${n2(r * 1.05)}" ry="${n2(r * 0.85)}" fill="rgba(25,14,4,.5)" filter="url(#${id}-pb)"/>` +
    `<circle r="${n2(r)}" fill="url(#${id}-${kind})"/>` +
    `<circle r="${n2(r - 0.4)}" fill="none" stroke="rgba(0,0,0,.28)" stroke-width=".8"/>` +
    `<ellipse cx="${n2(-r * 0.3)}" cy="${n2(-r * 0.36)}" rx="${n2(r * 0.36)}" ry="${n2(r * 0.24)}" fill="#fff" opacity=".8" filter="url(#${id}-ps)"/></g></g>`;
}

/* ---------- main ---------- */
function layout(team, opts) {
  opts = opts || {};
  const style = STYLES[opts.style] ? opts.style : 'classic';
  const S = Object.assign({}, STYLES[style], opts);
  const L = opts.size || 600, H = L * S.ratio, m = Math.max(5, H * 0.075);
  const g = geo(L, H, m);
  const ink = opts.ink || INK, trim = trimColour(team, ink);
  const hw = S.headerW * L;
  const ar = team.logoAR || 1.5;
  let logoMode = S.logo === 'auto' ? (team.pennantLogo || 'disc') : S.logo;
  if (!team.logoSrc && !team.logo) logoMode = 'none';
  let logo = null, x = hw + L * 0.028;

  if (logoMode === 'disc') {
    const f = 0.86; let lo = 0, hi = H;
    for (let i = 0; i < 40; i++) { const d = (lo + hi) / 2; if (d <= f * g.A(x + d)) lo = d; else hi = d; }
    const d = lo, r = d / 2, inner = r * 0.74;               // logo fits the circle by its own aspect ratio
    const lw = 2 * inner * ar / Math.sqrt(1 + ar * ar), lh = lw / ar;
    logo = { mode: 'disc', cx: x + r, cy: 0, r, w: lw, h: lh };
    x += d;
  } else if (logoMode !== 'none') {
    const x1 = x;
    const logoAt = f => { const wMax = L * 0.24; let lo = 0, hi = H;
      for (let i = 0; i < 40; i++) { const h = (lo + hi) / 2; if (h <= f * g.A(x1 + ar * h) && ar * h <= wMax) lo = h; else hi = h; }
      return { mode: logoMode, x: x1, y: -lo / 2, w: ar * lo, h: lo }; };
    let f = 0.72;
    if (style === 'classic') {
      // balance logo and word: grow the logo until it stands about 1.5x the word's cap height, so the two fill the felt evenly
      const word = (opts.text || team.name || '').toUpperCase(), wi = wordItem(word, S.font, S)[0], gi = glyphItems(word, S.font, S);
      const capOf = lg => { const x0 = lg.x + lg.w + L * 0.03;
        const r = S.fit === 'taper' ? fitTaper(g, gi, x0, L * 0.95, S.taper)[0] : fitLean(g, wi, x0, L * 0.95, S.fit === 'lean' ? S.lean : 0, 0.5)[0];
        return r.fs * (wi.asc / 100); };
      let best = 1e9;
      for (let k = 0.4; k <= 0.86; k += 0.02) { const lg = logoAt(k), d = Math.abs(lg.h - 1.7 * capOf(lg)); if (d < best) { best = d; f = k; } }
    }
    logo = logoAt(f);
    x += logo.w;
  }

  const lines = [];
  const tipX = L * 0.95;
  if (style === 'classic') {
    const word = (opts.text || team.name || '').toUpperCase();
    if (S.fit === 'taper') lines.push(fitTaper(g, glyphItems(word, S.font, S), x + L * 0.03, tipX, S.taper || 0.6));
    else lines.push(fitLean(g, wordItem(word, S.font, S)[0], x + L * 0.03, tipX, S.fit === 'lean' ? S.lean : 0, 0.5));
  } else if (style === 'script') {
    const word = (opts.text || team.name || '').toUpperCase(), script = opts.sub != null ? opts.sub : (team.city || '');
    const x0 = x + L * 0.032;
    const blk = fitLevel(g, wordItem(word, S.font, S)[0], x0, tipX, { u0: script ? 0.43 : 0, u1: 1 });
    lines.push(blk);
    if (script) {
      const b = blk[0], sx = x0 + L * 0.015;
      lines.push(fitLevel(g, wordItem(script, S.scriptFont, {})[0], sx, Math.max(sx + 10, b.x + b.w * 0.85), { u0: 0.0, u1: 0.38 }));
    }
  } else {
    const word = (opts.text || 'GAMEDAY').toUpperCase(), sub = opts.sub != null ? opts.sub : (team.name || '').toUpperCase();
    const x0 = x + L * 0.02;
    let big = fitTaper(g, glyphItems(word, S.font, S), x0, sub ? L * 0.68 : tipX, S.taper);
    lines.push(big);
    if (sub) {
      const last = big[big.length - 1], sx = (last ? last.x + last.w : L * 0.68) + L * 0.022;
      const sl = fitLevel(g, wordItem(sub, { family: 'Oswald', weight: 700 }, {})[0], sx, tipX, { u0: 0.06, u1: 0.94 });
      if (sl.length && sl[0].h >= (opts.minSub || 13)) lines.push(sl);
      else lines[0] = fitTaper(g, glyphItems(word, S.font, S), x0, tipX, S.taper);   // too small to read: the word takes the whole pennant
    }
  }
  return { style, S, L, H, m, g, ink, trim, hw, logo, lines };
}

function pennant(team, opts) {
  opts = opts || {};
  const P = layout(team, opts);
  const { style, S, L, H, g, ink, trim, hw, logo, lines } = P;
  const id = 'pn' + (++UID);
  const rnd = rng(opts.seed != null ? opts.seed : hash(team.name + style + L));
  const body = team.primary;
  const header = S.header === 'sleeve' ? CREAM : trim;
  const pin = opts.pin || S.pin;
  const pad = H * 0.3 + 24, padL = pad + (pin === 'tie' ? L * 0.06 : 0);
  const vx = -padL, vy = -H / 2 - pad, vw = L + padL + pad, vh = H + 2 * pad;
  const wave = opts.wave != null ? opts.wave : L * 0.011;
  const tri = `M0 ${n2(-H / 2)}L${n2(L - 3)} ${n2(-1.2)}Q${n2(L)} 0 ${n2(L - 3)} ${n2(1.2)}L0 ${n2(H / 2)}Z`;
  const thread = c => mix(c, '#3e362c', 0.5), threadSh = c => mix(c, '#000000', 0.6);
  const stitchLine = (x1, y1, x2, y2, c, w) =>
    `<line x1="${n2(x1 + 0.4)}" y1="${n2(y1 + 0.7)}" x2="${n2(x2 + 0.4)}" y2="${n2(y2 + 0.7)}" stroke="${threadSh(c)}" stroke-opacity=".55" stroke-width="${n2(w)}" stroke-dasharray="${n2(w * 3)} ${n2(w * 1.8)}" stroke-linecap="round"/>` +
    `<line x1="${n2(x1)}" y1="${n2(y1)}" x2="${n2(x2)}" y2="${n2(y2)}" stroke="${thread(c)}" stroke-width="${n2(w)}" stroke-dasharray="${n2(w * 3)} ${n2(w * 1.8)}" stroke-linecap="round"/>`;
  const sw = Math.max(1, Math.min(2.2, L * 0.0024));
  const edgeY = x => H / 2 * (1 - x / L);

  let defs = `<clipPath id="${id}-cp"><path d="${tri}"/></clipPath>` + fibrePattern(`${id}-fib`, rnd, 170);
  // cloth filter: fuzzy cut edge, fibre relief + soft folds (one height map, one light), colour clouds, gentle wave, thickness, shadow
  const fx = vx, fy = vy, s1 = Math.floor(rnd() * 999), s2 = Math.floor(rnd() * 999);
  const lowF = n2(1.7 / L * 1000) / 1000;
  defs += `<filter id="${id}-cloth" filterUnits="userSpaceOnUse" x="${n2(fx)}" y="${n2(fy)}" width="${n2(vw)}" height="${n2(vh)}" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${s1}" result="fz"/>
<feDisplacementMap in="SourceGraphic" in2="fz" scale="${n2(Math.max(1.2, Math.min(2.6, L * 0.0045)))}" xChannelSelector="R" yChannelSelector="G" result="fz1"/>
<feMerge result="fuzzed"><feMergeNode in="fz1"/><feMergeNode in="SourceGraphic"/></feMerge>
<feTurbulence type="fractalNoise" baseFrequency="${lowF} ${n2(lowF * 1.6 * 1000) / 1000}" numOctaves="2" seed="${s2}" result="low"/>
<feColorMatrix in="low" type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 0 1" result="lowA"/>
<feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="${s1 + 7}" result="hi"/>
<feDiffuseLighting in="hi" surfaceScale="1.3" diffuseConstant="1" lighting-color="#fff" result="light"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting>
<feComposite in="fuzzed" in2="light" operator="arithmetic" k1="1.13" result="lit"/>
<feColorMatrix in="low" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="lowG"/>
<feComposite in="lit" in2="lowG" operator="arithmetic" k1=".7" k2=".66" result="fold"/>
<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="${s2 + 3}" result="mid"/>
<feColorMatrix in="mid" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="midA"/>
<feComposite in="fold" in2="midA" operator="arithmetic" k1=".2" k2=".91" result="cloud"/>
<feDisplacementMap in="cloud" in2="lowA" scale="${n2(wave)}" xChannelSelector="B" yChannelSelector="G" result="waved"/>
<feColorMatrix in="waved" type="matrix" values=".45 0 0 0 0  0 .45 0 0 0  0 0 .45 0 0  0 0 0 1 0" result="dark"/>
<feOffset in="dark" dx=".5" dy="${n2(Math.max(1.2, L * 0.0026))}" result="thick"/>
<feGaussianBlur in="SourceAlpha" stdDeviation="${n2(Math.max(3, L * 0.008))}" result="sb"/>
<feOffset in="sb" dx="${n2(L * 0.006)}" dy="${n2(L * 0.011)}" result="sbo"/>
<feDisplacementMap in="sbo" in2="lowA" scale="${n2(wave)}" xChannelSelector="B" yChannelSelector="G" result="sbw"/>
<feComponentTransfer in="sbw" result="shadow"><feFuncA type="linear" slope=".5"/></feComponentTransfer>
<feGaussianBlur in="thick" stdDeviation=".9" result="contact0"/>
<feComponentTransfer in="contact0" result="contact"><feFuncA type="linear" slope=".9"/></feComponentTransfer>
<feMerge><feMergeNode in="shadow"/><feMergeNode in="contact"/><feMergeNode in="thick"/><feMergeNode in="waved"/></feMerge>
</filter>`;
  defs += `<filter id="${id}-raise" x="-10%" y="-10%" width="120%" height="120%"><feDropShadow dx=".6" dy="1.4" stdDeviation=".9" flood-color="#000" flood-opacity=".55"/></filter>`;
  defs += `<filter id="${id}-pb" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="1.6"/></filter>`;
  defs += `<filter id="${id}-ps" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation=".7"/></filter>`;
  defs += `<radialGradient id="${id}-metal" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="#f3f0e8"/><stop offset=".45" stop-color="#b8b09f"/><stop offset=".85" stop-color="#6c6455"/><stop offset="1" stop-color="#4a443a"/></radialGradient>`;
  defs += `<radialGradient id="${id}-plastic" cx=".4" cy=".35" r=".75"><stop offset="0" stop-color="${mix(trim, '#ffffff', 0.45)}"/><stop offset=".5" stop-color="${trim}"/><stop offset="1" stop-color="${mix(trim, '#000000', 0.5)}"/></radialGradient>`;
  defs += `<linearGradient id="${id}-hs" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".32"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`;
  defs += `<linearGradient id="${id}-fold" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".10"/><stop offset=".42" stop-color="#fff" stop-opacity=".16"/><stop offset=".55" stop-color="#000" stop-opacity=".14"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`;

  /* --- cloth group: everything that is felt --- */
  let c = `<g clip-path="url(#${id}-cp)"><rect x="0" y="${n2(-H / 2)}" width="${n2(L)}" height="${n2(H)}" fill="${body}"/>`;
  // header piece
  c += `<rect x="-1" y="${n2(-H / 2 - 1)}" width="${n2(hw + 1)}" height="${n2(H + 2)}" fill="${header}"/>`;
  c += `<rect x="${n2(hw)}" y="${n2(-H / 2)}" width="${n2(Math.max(5, L * 0.012))}" height="${n2(H)}" fill="url(#${id}-hs)"/>`;
  if (S.header === 'sleeve') c += `<rect x="0" y="${n2(-H / 2)}" width="${n2(hw)}" height="${n2(H)}" fill="url(#${id}-fold)"/>`;
  if (S.header === 'stripes') {
    const a = hw * 0.5, b = hw * 0.16;
    c += `<rect x="${n2(a)}" y="${n2(-H / 2)}" width="${n2(b)}" height="${n2(H)}" fill="${ink}"/>`;
    c += stitchLine(a + b * 0.5, -edgeY(a), a + b * 0.5, edgeY(a), ink, sw * 0.8);
  }
  c += `<rect x="0" y="${n2(-H / 2)}" width="${n2(L)}" height="${n2(H)}" fill="url(#${id}-fib)"/></g>`;
  // seam stitch along the header edge (both sides of the sleeve fold for the classic)
  const seamX = hw - Math.max(3, L * 0.007);
  c += stitchLine(seamX, -edgeY(seamX) + 2.5, seamX, edgeY(seamX) - 2.5, header, sw);
  if (S.header === 'sleeve') { const sx2 = Math.max(4, L * 0.009); c += stitchLine(sx2, -edgeY(sx2) + 2.5, sx2, edgeY(sx2) - 2.5, header, sw); }
  // stray fibres on the cut edges
  let hairs = '';
  for (const side of [-1, 1]) for (let x = 2; x < L - 6; x += 3.2) {
    if (rnd() > 0.42) continue;
    const y = side * edgeY(x), len = 1.2 + rnd() * 4.2, a = (rnd() - 0.5) * 1.6;
    const nx = side * (H / 2 / L), ny = side;               // outward normal (unnormalised)
    const k = 1 / Math.hypot(nx, ny), ox = nx * k, oy = ny * k;
    const dx = (ox * Math.cos(a) - oy * Math.sin(a)) * len, dy = (ox * Math.sin(a) + oy * Math.cos(a)) * len;
    const col = x < hw ? header : mix(body, '#ffffff', 0.08 + rnd() * 0.12);
    hairs += `<path d="M${n2(x - ox * 1.2)} ${n2(y - oy * 1.2)}q${n2(dx * 0.5 + (rnd() - 0.5))} ${n2(dy * 0.5 + (rnd() - 0.5))} ${n2(dx)} ${n2(dy)}" stroke="${col}" stroke-width="${n2(0.4 + rnd() * 0.4)}" fill="none" stroke-linecap="round" opacity=".85"/>`;
  }
  c += hairs;

  // logo
  if (logo) {
    const src = esc(team.logoSrc || ('img/' + team.logo));
    if (logo.mode === 'disc') {
      const ring = Math.max(2.5, logo.r * 0.09), discInk = mix(CREAM, '#ffffff', 0.35);
      c += `<g filter="url(#${id}-raise)"><circle cx="${n2(logo.cx)}" cy="0" r="${n2(logo.r)}" fill="${trim}"/>` +
        `<circle cx="${n2(logo.cx)}" cy="0" r="${n2(logo.r - ring)}" fill="${discInk}"/></g>`;
      c += `<circle cx="${n2(logo.cx + 0.4)}" cy=".7" r="${n2(logo.r - ring * 1.9)}" fill="none" stroke="#000" stroke-opacity=".3" stroke-width="${n2(sw)}" stroke-dasharray="${n2(sw * 3)} ${n2(sw * 1.8)}"/>`;
      c += `<circle cx="${n2(logo.cx)}" cy="0" r="${n2(logo.r - ring * 1.9)}" fill="none" stroke="${mix(discInk, '#fff', 0.5)}" stroke-width="${n2(sw)}" stroke-dasharray="${n2(sw * 3)} ${n2(sw * 1.8)}"/>`;
      c += `<circle cx="${n2(logo.cx + 0.4)}" cy=".7" r="${n2(logo.r - ring * 0.5)}" fill="none" stroke="#000" stroke-opacity=".35" stroke-width="${n2(sw)}" stroke-dasharray="${n2(sw * 3)} ${n2(sw * 1.8)}"/>`;
      c += `<circle cx="${n2(logo.cx)}" cy="0" r="${n2(logo.r - ring * 0.5)}" fill="none" stroke="${thread(trim)}" stroke-width="${n2(sw)}" stroke-dasharray="${n2(sw * 3)} ${n2(sw * 1.8)}"/>`;
      c += `<image href="${src}" x="${n2(logo.cx - logo.w / 2)}" y="${n2(-logo.h / 2)}" width="${n2(logo.w)}" height="${n2(logo.h)}" preserveAspectRatio="xMidYMid meet"/>`;
    } else {
      const lf = `${id}-lf`;
      if (logo.mode === 'silhouette')
        defs += `<filter id="${lf}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feFlood flood-color="${ink}"/><feComposite in2="SourceAlpha" operator="in"/><feDropShadow dx=".5" dy="1.1" stdDeviation=".7" flood-opacity=".5"/></filter>`;
      else if (logo.mode === 'tone')   // light parts of the logo become flocked ink, dark parts let the felt show
        defs += `<filter id="${lf}" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  .3 .6 .1 0 0" result="l"/><feComponentTransfer in="l" result="t"><feFuncA type="discrete" tableValues="0 0 0 0 0 1 1 1 1 1"/></feComponentTransfer><feComposite in="t" in2="SourceAlpha" operator="in" result="tm"/><feFlood flood-color="${ink}"/><feComposite in2="tm" operator="in"/><feDropShadow dx=".5" dy="1.1" stdDeviation=".7" flood-opacity=".5"/></filter>`;
      else defs += `<filter id="${lf}" x="-5%" y="-5%" width="110%" height="110%"><feDropShadow dx=".5" dy="1.1" stdDeviation=".7" flood-opacity=".5"/></filter>`;
      c += `<image href="${src}" x="${n2(logo.x)}" y="${n2(logo.y)}" width="${n2(logo.w)}" height="${n2(logo.h)}" preserveAspectRatio="xMidYMid meet" filter="url(#${lf})"/>`;
    }
  }
  // letters
  lines.forEach((items, i) => { c += letters(`${id}-t${i}`, items, ink, (S.trim && i === 0) ? trim : null, `${id}-raise`); });
  c += `<g clip-path="url(#${id}-cp)" opacity=".55"><rect x="0" y="${n2(-H / 2)}" width="${n2(L)}" height="${n2(H)}" fill="url(#${id}-fib)" transform="translate(57 31)"/></g>`;

  /* --- holding: pins or tie --- */
  let hold = '';
  const pr = Math.max(6, Math.min(13, H * 0.075));
  if (pin === 'pins') {
    const px = hw * 0.5;
    hold += pinSVG(id, px, -edgeY(px) + pr * 1.5, pr, 'metal', 0) + pinSVG(id, px, edgeY(px) - pr * 1.5, pr, 'metal', 1);
    if (opts.tipPin !== false && style === 'classic') hold += pinSVG(id, L * 0.94, 0, pr * 0.95, 'metal', 2);
  } else if (pin === 'tie') {
    const cordC = mix(trim, '#000000', 0.15), cw = Math.max(2.2, H * 0.018);
    for (const side of [-1, 1]) {
      const sx = hw * 0.5, sy = side * (edgeY(sx) - cw * 1.6), ex = -L * 0.045, ey = side * (H / 2 + L * 0.012);
      const d = `M${n2(sx)} ${n2(sy)}C${n2(sx - L * 0.02)} ${n2(sy + side * L * 0.03)} ${n2(ex + L * 0.01)} ${n2(ey + side * L * 0.02)} ${n2(ex)} ${n2(ey)}`;
      hold += `<path d="${d}" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="${n2(cw * 1.3)}" transform="translate(1.5 2.5)" filter="url(#${id}-ps)"/>`;
      hold += `<path d="${d}" fill="none" stroke="${cordC}" stroke-width="${n2(cw)}" stroke-linecap="round"/>`;
      hold += `<path d="${d}" fill="none" stroke="${mix(cordC, '#ffffff', 0.45)}" stroke-width="${n2(cw * 0.5)}" stroke-dasharray="${n2(cw * 0.6)} ${n2(cw * 0.9)}"/>`;
      hold += `<circle cx="${n2(sx)}" cy="${n2(sy)}" r="${n2(cw * 0.9)}" fill="${mix(cordC, '#000', 0.3)}"/>`;
    }
    hold += pinSVG(id, -L * 0.045, -(H / 2 + L * 0.012), pr, 'plastic', 0) + pinSVG(id, -L * 0.045, H / 2 + L * 0.012, pr, 'plastic', 1);
  }

  /* --- fit guides (debug) --- */
  let guides = '';
  if (opts.guides) {
    guides += `<path d="M0 ${n2(-g.A(0) / 2)}L${n2(L - 2 * P.m * L / H)} 0L0 ${n2(g.A(0) / 2)}" fill="none" stroke="#39ff7a" stroke-width="1" stroke-dasharray="4 3"/>`;
    lines.forEach(items => items.forEach(it => { if (it.space) return; const deg = Math.atan(it.slope) * 180 / Math.PI;
      guides += `<rect transform="translate(${n2(it.xm)} ${n2(it.yc)}) skewY(${n2(deg)})" x="${n2(-it.w / 2)}" y="${n2(-it.h / 2)}" width="${n2(it.w)}" height="${n2(it.h)}" fill="none" stroke="#ff3df0" stroke-width=".8"/>`; }));
    if (logo) guides += logo.mode === 'disc' ? `<circle cx="${n2(logo.cx)}" cy="0" r="${n2(logo.r)}" fill="none" stroke="#3dd5ff"/>`
      : `<rect x="${n2(logo.x)}" y="${n2(logo.y)}" width="${n2(logo.w)}" height="${n2(logo.h)}" fill="none" stroke="#3dd5ff"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" class="pennant pn-${style}" width="${n2(vw)}" height="${n2(vh)}" viewBox="${n2(vx)} ${n2(vy)} ${n2(vw)} ${n2(vh)}" ` +
    `data-origin="${n2(-vx)} ${n2(-vy)}" overflow="visible"><defs>${defs}</defs>` +
    `<g ${opts.flat ? '' : `filter="url(#${id}-cloth)"`}>${c}</g>${hold}${guides}</svg>`;
}

const api = { pennant, layout, STYLES, trimColour, measure, mix };
global.Pennant = api;
global.pennant = pennant;
})(typeof window !== 'undefined' ? window : this);
