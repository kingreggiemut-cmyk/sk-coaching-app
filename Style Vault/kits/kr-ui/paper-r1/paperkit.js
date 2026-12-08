/* paperkit.js: shared helpers for the Paper Set board (King Reggie UI/UX style, paper-r1, 2026-12-04).
   Small, plain functions the four pieces share: seeded random, easing, canvases, paper stock (grounds-a paper),
   the hand inked line, the push pin, SVG to canvas with our web fonts inlined, and a reflection helper for folds.
   Needs grounds-a.js loaded first and saved as window.GA. */
(function (root) {
  'use strict';
  const PK = {};
  PK.clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  PK.lerp = (a, b, t) => a + (b - a) * t;
  PK.sstep = (a, b, x) => { const t = PK.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  PK.rng = seed => { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
  PK.ease = {
    out: t => 1 - Math.pow(1 - t, 3), in: t => t * t * t, inOut: t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
    /* overshoot by s (paper 3 to 5 percent: s ~ .9 to 1.2) */
    back: (t, s = 1.0) => 1 + (s + 1) * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2),
  };
  PK.canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.ceil(w); c.height = Math.ceil(h); return c; };
  PK.hexRgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  PK.mix = (a, b, t) => { const A = PK.hexRgb(a), B = PK.hexRgb(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  PK.rgba = (h, a) => { const [r, g, b] = PK.hexRgb(h); return `rgba(${r},${g},${b},${a})`; };
  PK.lum = h => { const [r, g, b] = PK.hexRgb(h); return (r * .2126 + g * .7152 + b * .0722) / 255; };
  PK.load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  /* paper stock from the saved grounds-a paper generator, cached by key */
  const paperCache = {};
  PK.paper = (w, h, o = {}) => { const k = [w, h, o.tone, o.seed, o.grain, o.edges].join('|');
    if (!paperCache[k]) paperCache[k] = GA.paper({ w, h, tone: o.tone || '#F2EAD8', seed: o.seed || 41, grain: o.grain ?? 1, edges: o.edges || 0 });
    return paperCache[k]; };

  /* hand inked line (papercraft paper-ui inkPath, retuned for a felt marker): jittered corners, a small bulge per
     segment, a soft bleed pass under a solid pass. pts in px. */
  PK.ink = (g, pts, w, rng, col, o = {}) => {
    const P = pts.map(([x, y]) => [x + (rng() - .5) * (o.jit ?? 2.2), y + (rng() - .5) * (o.jit ?? 2.2)]);
    const path = new Path2D(); path.moveTo(P[0][0], P[0][1]);
    for (let i = 1; i < P.length; i++) { const [ax, ay] = P[i - 1], [bx, by] = P[i], b = (rng() - .5) * (o.bulge ?? .12);
      path.quadraticCurveTo((ax + bx) / 2 - (by - ay) * b, (ay + by) / 2 + (bx - ax) * b, bx, by); }
    g.save(); g.strokeStyle = col; g.lineCap = g.lineJoin = 'round';
    for (const [a, k] of (o.passes || [[.16, 2.1], [.9, 1]])) { g.globalAlpha = a * (o.alpha ?? 1); g.lineWidth = w * k; g.stroke(path); }
    g.restore(); return P;
  };
  /* rounded polyline as an SVG path string (the game art bends breaks this way) */
  PK.roundPath = (pts, rad = 10) => { if (pts.length < 3) return 'M' + pts.map(p => p.join(' ')).join('L');
    let d = `M${pts[0][0]} ${pts[0][1]}`;
    for (let i = 1; i < pts.length - 1; i++) { const [ax, ay] = pts[i - 1], [cx, cy] = pts[i], [ex, ey] = pts[i + 1], l1 = Math.hypot(cx - ax, cy - ay) || 1, l2 = Math.hypot(ex - cx, ey - cy) || 1, r = Math.min(rad, l1 / 2, l2 / 2);
      d += `L${(cx - (cx - ax) / l1 * r).toFixed(1)} ${(cy - (cy - ay) / l1 * r).toFixed(1)}Q${cx} ${cy} ${(cx + (ex - cx) / l2 * r).toFixed(1)} ${(cy + (ey - cy) / l2 * r).toFixed(1)}`; }
    return d + `L${pts[pts.length - 1][0]} ${pts[pts.length - 1][1]}`; };

  /* push pin, seen from above and a little to the side: a domed plastic head in the team colour, a short steel shank */
  let pinN = 0;
  PK.pin = (col, size = 46) => { const id = 'pkpin' + (++pinN), d = PK.mix(col, '#000000', .45), l = PK.mix(col, '#ffffff', .5);
    return `<svg viewBox="0 0 60 60" width="${size}" height="${size}" style="overflow:visible;display:block">
      <defs><radialGradient id="${id}" cx="38%" cy="32%" r="70%"><stop offset="0" stop-color="${l}"/><stop offset=".45" stop-color="${col}"/><stop offset="1" stop-color="${d}"/></radialGradient></defs>
      <ellipse cx="34" cy="38" rx="17" ry="10" fill="rgba(25,10,0,.38)" style="filter:blur(3px)"/>
      <path d="M30 32 L33 44" stroke="#8d9296" stroke-width="2.6" stroke-linecap="round"/>
      <circle cx="28" cy="26" r="15" fill="url(#${id})"/>
      <circle cx="28" cy="26" r="15" fill="none" stroke="${d}" stroke-width="1.2" opacity=".6"/>
      <ellipse cx="23" cy="20" rx="5.5" ry="3.6" fill="rgba(255,255,255,.75)" transform="rotate(-30 23 20)"/></svg>`; };

  /* reflect point p across the line through m with unit normal n */
  PK.reflect = (p, m, n) => { const s = (p[0] - m[0]) * n[0] + (p[1] - m[1]) * n[1]; return [p[0] - 2 * s * n[0], p[1] - 2 * s * n[1]]; };
  /* canvas transform that mirrors across the line through m with unit normal n: x' = x - 2((x-m).n)n */
  PK.mirror = (g, m, n) => { const a = 1 - 2 * n[0] * n[0], b = -2 * n[0] * n[1], d = 1 - 2 * n[1] * n[1], k = 2 * (m[0] * n[0] + m[1] * n[1]);
    g.transform(a, b, b, d, k * n[0], k * n[1]); };
  /* half plane clip: keep the side where (p - m).n >= 0 (side=1) or <= 0 (side=-1) */
  PK.halfClip = (g, m, n, side, B = 6000) => { const t = [-n[1], n[0]], s = side;
    g.beginPath(); g.moveTo(m[0] + t[0] * B, m[1] + t[1] * B); g.lineTo(m[0] - t[0] * B, m[1] - t[1] * B);
    g.lineTo(m[0] - t[0] * B + s * n[0] * B, m[1] - t[1] * B + s * n[1] * B); g.lineTo(m[0] + t[0] * B + s * n[0] * B, m[1] + t[1] * B + s * n[1] * B); g.closePath(); g.clip(); };

  /* our web fonts inlined (latin subsets) so SVG drawn into a canvas, and the PNG export, keep the real faces */
  let fontCSSp = null;
  PK.fontCSS = () => fontCSSp || (fontCSSp = (async () => {
    const link = document.querySelector('link[href*="fonts.googleapis.com/css2"]'); if (!link) return '';
    const css = await (await fetch(link.href)).text();
    const blocks = css.split('/* ').filter(b => b.startsWith('latin */')).map(b => b.slice(9));
    const out = await Promise.all(blocks.map(async b => { const m = b.match(/url\((https:[^)]+)\)/); if (!m) return b;
      const blob = await (await fetch(m[1])).blob();
      const du = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
      return b.replace(m[1], du); }));
    return out.join('\n');
  })());
  /* an SVG string (with web fonts) into an image */
  PK.svgImage = async (svg, w, h) => {
    const css = await PK.fontCSS();
    let s = svg.replace(/^<svg([^>]*)>/, (m, a) => `<svg${/xmlns=/.test(a) ? '' : ' xmlns="http://www.w3.org/2000/svg"'}${/ width=/.test(a) ? '' : ` width="${w}"`}${/ height=/.test(a) ? '' : ` height="${h}"`}${a}><style>${css}</style>`);
    return PK.load('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s));
  };

  /* drop shadow drawn by hand: the shape's alpha, offset, blurred, tinted warm (never grey) */
  PK.shadow = (g, img, x, y, off, blur, alpha, col = '30,14,2') => { if (alpha <= 0) return;
    g.save(); g.filter = `blur(${blur.toFixed(1)}px)`; g.globalAlpha = alpha;
    const t = PK.canvas(img.width, img.height), tx = t.getContext('2d'); tx.drawImage(img, 0, 0); tx.globalCompositeOperation = 'source-in';
    tx.fillStyle = `rgb(${col})`; tx.fillRect(0, 0, t.width, t.height);
    g.drawImage(t, x + off[0], y + off[1]); g.restore(); };
  /* the same, cached tinted silhouette for per frame use */
  PK.silhouette = (img, col = '30,14,2') => { const t = PK.canvas(img.width, img.height), tx = t.getContext('2d'); tx.drawImage(img, 0, 0);
    tx.globalCompositeOperation = 'source-in'; tx.fillStyle = `rgb(${col})`; tx.fillRect(0, 0, t.width, t.height); return t; };

  /* the clock: pieces animate with rAF; ?static=1 jumps to the end */
  PK.anim = (dur, step, done) => { const t0 = performance.now(); let stop = false;
    (function f(now) { if (stop) return; const t = PK.clamp((now - t0) / dur, 0, 1); step(t); if (t < 1) requestAnimationFrame(f); else done && done(); })(t0);
    return () => { stop = true; }; };

  root.PK = PK;
})(window);
