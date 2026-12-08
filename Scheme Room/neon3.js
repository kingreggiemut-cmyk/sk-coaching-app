/* neon3.js: the Scheme Kings neon sign, round 3 (sk-packs-r3, 2026-12-07, his notes on round 2: single thin tubes, a dim
   ring, clips that read as big black squares, it looked drawn, not built). Built to the Vault neon (logofx-r3/finish2.js
   NEON, approved): glass tubes a few px off the wall, a hot white core in a coloured tube, unlit glass under it, a cast
   shadow, small standoff clips, a power wire, a near and a far bloom per tube and the light pool on the wall. Each tube is
   its own circuit: it strikes on its own beat with its own stutter, then holds with a hum at its own speed (finish2's
   strike and hum code, unchanged). What is new here:
     - TWO TUBES PER SHAPE like the Michigan M: the outline and an inner edge (a level line inside the shape). Every shape
       is traced at 2x and scaled down, so the tubes are smooth, not stepped.
     - LETTERS: a single stroke tube font (Tilt Neon, made from real neon tube letters), one tube per word, so a full
       title reads at a glance at 1920 x 1080.
     - CLIPS: small gunmetal bands across the tube, turned to the tube, a couple per tube (not squares).
     - A BACKBOARD (option C): black acrylic cut to the sign's shape, standing off the wall on four chrome caps.
     - Drawn once: each tube is baked into its own small canvas (tube, near and far bloom); the strike and the hum are
       opacity keyframes (WAAPI), so the compositor runs them and the page's thread stays idle.
   const s = NeonSign3.create(host, { w, h, parts, board, pool, wire })
     parts: [{ group: 'logo'|'words', color, R, mask: (ctx) => draws the shape filled, box: [x, y, w, h], tubes: [c1, c2] | 'stroke' }]
   s.play(e0)  strike from e0 seconds, then hum      s.hold(e)  parked at e (the scrubber, shots)
   s.words(on) the lettering powers down (or strikes again) while the logo stays lit    s.lit, s.end, s.circuits */
(function (root) {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  function rng(seed) { let s = (seed >>> 0) || 1; return () => { s += 0x6D2B79F5; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hash(i) { i = Math.imul(i ^ 61 ^ (i >>> 16), 9); i ^= i >>> 4; i = Math.imul(i, 0x27d4eb2d); i ^= i >>> 15; return (i >>> 0) / 4294967296; }
  function vn(x, seed) { const i = Math.floor(x), f = x - i, u = f * f * (3 - 2 * f); return hash(i * 7919 + seed) * (1 - u) + hash((i + 1) * 7919 + seed) * u; }
  const hex = h => { h = h.replace('#', ''); return [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]; };
  const cv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; };
  /* squared distance to the nearest seed (finish2's two pass transform) */
  function edt(W, H, seed) {
    const n = W * H, sx = new Int32Array(n).fill(-1), sy = new Int32Array(n), dd = new Float32Array(n).fill(1e9);
    for (let i = 0; i < n; i++) if (seed[i]) { sx[i] = i % W; sy[i] = (i / W) | 0; dd[i] = 0; }
    const pass = (nb, fwd) => { const y0 = fwd ? 0 : H - 1, y1 = fwd ? H : -1, s = fwd ? 1 : -1;
      for (let y = y0; y !== y1; y += s) for (let x = fwd ? 0 : W - 1; fwd ? x < W : x >= 0; x += s) { const i = y * W + x;
        for (let k = 0; k < 4; k++) { const qx = x + nb[k][0], qy = y + nb[k][1]; if (qx < 0 || qy < 0 || qx >= W || qy >= H) continue; const q = qy * W + qx; if (sx[q] < 0) continue;
          const ex = x - sx[q], ey = y - sy[q], v = ex * ex + ey * ey; if (v < dd[i]) { dd[i] = v; sx[i] = sx[q]; sy[i] = sy[q]; } } } };
    const F = [[-1, -1], [0, -1], [1, -1], [-1, 0]], B = [[1, 1], [0, 1], [-1, 1], [1, 0]];
    pass(F, true); pass(B, false); pass(F, true); pass(B, false);
    return dd;
  }
  const SS = 2;   // traced at 2x, drawn at 1x

  /* one part -> its tubes. Each tube: lit and glass pictures (1x, its own box) and its centre line points (sign px). */
  function trace(part) {
    const R = part.R, pad = Math.ceil(R + 3), [bx, by, bw, bh] = part.box, X0 = Math.floor(bx - pad), Y0 = Math.floor(by - pad);
    const W = Math.ceil((bw + pad * 2) * SS), H = Math.ceil((bh + pad * 2) * SS), n = W * H;
    const mc = cv(W, H), m = mc.getContext('2d'); m.setTransform(SS, 0, 0, SS, -X0 * SS, -Y0 * SS); m.fillStyle = '#fff'; part.mask(m);
    const a = m.getImageData(0, 0, W, H).data, IN = new Uint8Array(n), OUT = new Uint8Array(n);
    for (let i = 0; i < n; i++) { IN[i] = a[i * 4 + 3] >= 128; OUT[i] = !IN[i]; }
    const dIn = edt(W, H, OUT); for (let i = 0; i < n; i++) dIn[i] = Math.sqrt(dIn[i]) / SS;   // sign px to the outside
    const col = hex(part.color), off = col.map(v => v * .3 + 36), tubes = [];
    const levels = part.tubes === 'stroke' ? null : part.tubes;
    const runs = levels ? levels.map(c => { if (c === 'spine') { const v = []; for (let i = 0; i < n; i += 3) if (IN[i]) v.push(dIn[i]); v.sort((p, q) => p - q); c = Math.max(R + 1, v[Math.floor(v.length * .97)] - .9); } return c; }) : [null];
    runs.forEach((c, ri) => {
      let dist, gap = null; const gapAt = [];   // sign px from the tube's centre line
      const line = [];
      if (c == null) {   // a stroke letter: the tube is the stroke itself, the hot core along its middle
        if (!part.strokeR) { const v = []; for (let i = 0; i < n; i++) if (IN[i] && dIn[i] > .5) v.push(dIn[i]); v.sort((p, q) => p - q); part.strokeR = v[Math.floor(v.length * (part.gaps ? .9 : .96))] || R; }
        const r = part.strokeR; dist = new Float32Array(n); for (let i = 0; i < n; i++) dist[i] = IN[i] ? Math.max(0, r - dIn[i]) : r + 2;
        /* round 4, bent glass: where two strokes of a letter meet (the stroke is fatter there), the tube stops short, a dark
           break like a real tube bent behind the sign. Found as the fat spots; a disc around each is blacked out. */
        if (part.gaps) { const J = new Uint8Array(n), lim = r * 1.13; for (let i = 0; i < n; i++) J[i] = IN[i] && dIn[i] > lim;
          const st = [], seen = new Uint8Array(n);
          for (let i = 0; i < n; i++) if (J[i] && !seen[i]) { let sx = 0, sy = 0, c = 0; st.push(i); seen[i] = 1;
            while (st.length) { const q = st.pop(), qx = q % W, qy = (q / W) | 0; sx += qx; sy += qy; c++;
              for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const nx = qx + dx, ny = qy + dy, k = ny * W + nx; if (nx >= 0 && ny >= 0 && nx < W && ny < H && J[k] && !seen[k]) { seen[k] = 1; st.push(k); } } }
            if (c >= 3) gapAt.push([sx / c, sy / c]); }
          /* at each fat spot, count the strokes leaving it (a ring around it): a corner has two and keeps its bend; a join
             (T, H, E, R) has three or more: the two that run straight through stay one tube, the others stop short */
          gap = new Uint8Array(n); const N = 96, rin = r * .85 * SS, rout = r * (1 + part.gaps) * SS, ring = r * 2.4 * SS;
          for (const [gx, gy] of gapAt) {
            const f = []; for (let k = 0; k < N; k++) { const an = k / N * Math.PI * 2, x = Math.round(gx + Math.cos(an) * ring), y = Math.round(gy + Math.sin(an) * ring); f.push(x >= 0 && y >= 0 && x < W && y < H && IN[y * W + x] ? 1 : 0); }
            const k0 = f.indexOf(0); if (k0 < 0) continue; const arcs = [];
            for (let k = 1; k <= N; k++) { const i = (k0 + k) % N; if (f[i] && !f[(i + N - 1) % N]) arcs.push({ a: i, b: i }); else if (f[i] && arcs.length) arcs[arcs.length - 1].b = i; }
            if (arcs.length < 3) continue;
            arcs.forEach(A => { const len = (A.b - A.a + N) % N + 1; A.mid = (A.a + (len - 1) / 2) / N * Math.PI * 2; A.half = len / N * Math.PI + .18; });
            let best = null, bd = 9; for (let i = 0; i < arcs.length; i++) for (let j = i + 1; j < arcs.length; j++) { let dd = Math.abs(arcs[i].mid - arcs[j].mid) % (Math.PI * 2); dd = Math.abs(Math.PI - Math.min(dd, Math.PI * 2 - dd)); if (dd < bd) { bd = dd; best = [i, j]; } }
            if (bd > .4) continue;   // no stroke runs straight through: a sharp bend (the peaks of M), it keeps its bend
            const ax = arcs[best[0]].mid, off = A => { let d = Math.abs(A.mid - ax) % Math.PI; return Math.min(d, Math.PI - d); };
            const cut = arcs.filter((A, i) => !best.includes(i) && off(A) > .7);   // a branch leaving across the through stroke (not a narrow V)
            if (!cut.length) continue;
            for (let y = Math.max(0, Math.floor(gy - rout)); y <= Math.min(H - 1, Math.ceil(gy + rout)); y++) for (let x = Math.max(0, Math.floor(gx - rout)); x <= Math.min(W - 1, Math.ceil(gx + rout)); x++) {
              const dx = x - gx, dy = y - gy, dd = Math.hypot(dx, dy); if (dd < rin || dd > rout) continue; const an = Math.atan2(dy, dx);
              for (const A of cut) { let da = Math.abs(an - A.mid) % (Math.PI * 2); da = Math.min(da, Math.PI * 2 - da); if (da <= A.half) { gap[y * W + x] = 1; break; } } } } }
        for (let i = 0; i < n; i += 2) if (IN[i] && dIn[i] >= r - .6) line.push([(i % W) / SS + X0, ((i / W) | 0) / SS + Y0]);
      } else {
        const seed = new Uint8Array(n);
        for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) { const i = y * W + x; if (dIn[i] < c) continue;
          if (dIn[i + 1] < c || dIn[i - 1] < c || dIn[i + W] < c || dIn[i - W] < c) { seed[i] = 1; line.push([x / SS + X0, y / SS + Y0]); } }
        if (!line.length) return;
        dist = edt(W, H, seed); for (let i = 0; i < n; i++) dist[i] = Math.sqrt(dist[i]) / SS;
      }
      const lit = new ImageData(W, H), gl = new ImageData(W, H), L = lit.data, G = gl.data, Rr = (part.strokeR || R) * (c == null ? part.tubeK || 1 : 1), core = part.core ?? .9;
      let x0 = W, y0 = H, x1 = 0, y1 = 0;
      for (let i = 0; i < n; i++) { const dv = dist[i]; if (dv > Rr + 1) continue;
        const al = sstep(Rr + .7, Rr - .7, dv), hot = Math.pow(clamp(1 - dv / Rr, 0, 1), 1.5), j = i * 4;
        if (gap && gap[i]) { G[j] = 16; G[j + 1] = 18; G[j + 2] = 24; G[j + 3] = 255 * al * .7; continue; }   // the blacked out bend: painted glass, unlit
        L[j] = col[0] + (255 - col[0]) * hot * core; L[j + 1] = col[1] + (255 - col[1]) * hot * core; L[j + 2] = col[2] + (255 - col[2]) * hot * core * .95; L[j + 3] = 255 * al;
        const rim = .42 + sstep(Rr * .5, Rr, dv) * .22, spec = (dv < Rr * .55 ? Math.exp(-Math.pow((dv - Rr * .2) / 1.1, 2)) : 0) * .35;
        G[j] = off[0] + 100 * spec; G[j + 1] = off[1] + 100 * spec; G[j + 2] = off[2] + 100 * spec; G[j + 3] = 255 * al * (rim + spec);
        if (al > 0) { const x = i % W, y = (i / W) | 0; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } }
      if (x1 < x0) return;
      const big = cv(W, H); big.getContext('2d').putImageData(lit, 0, 0); const bigG = cv(W, H); bigG.getContext('2d').putImageData(gl, 0, 0);
      const ox = Math.floor(x0 / SS), oy = Math.floor(y0 / SS), w = Math.ceil(x1 / SS) - ox + 2, h = Math.ceil(y1 / SS) - oy + 2;
      const small = (src) => { const k = cv(w, h), x = k.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, -ox, -oy, W / SS, H / SS); return k; };
      tubes.push({ x: X0 + ox, y: Y0 + oy, w, h, lit: small(big), glass: small(bigG), line, color: col, R: Rr, group: part.group || 'logo', clips: part.clips ?? null, glowK: part.glowK ?? 1, order: part.order == null ? null : part.order + ri });
    });
    return tubes;
  }

  /* spread k points along a tube's centre line (farthest point), each with its direction */
  function clipPoints(line, k, avoid) {
    if (!line.length || k <= 0) return [];
    /* only where the tube runs straight (a clip on a bend reads as a stray mark), turned across the tube */
    const dirAt = ([x, y]) => { let sxx = 0, syy = 0, sxy = 0, c = 0;
      for (const q of line) { const dx = q[0] - x, dy = q[1] - y; if (dx * dx + dy * dy > 64) continue; sxx += dx * dx; syy += dy * dy; sxy += dx * dy; c++; }
      const tr = sxx + syy, det = sxx * syy - sxy * sxy, l1 = tr / 2 + Math.sqrt(Math.max(0, tr * tr / 4 - det)), l2 = tr - l1;
      return { ang: .5 * Math.atan2(2 * sxy, sxx - syy), straight: l2 < l1 * .06 && c > 6 }; };
    const cand = []; for (let i = 0; i < line.length; i += 4) { const d = dirAt(line[i]); if (d.straight) cand.push({ x: line[i][0], y: line[i][1], ang: d.ang }); }
    if (!cand.length) return [];
    const pts = [], taken = (avoid || []).slice();
    let start = cand[0]; for (const q of cand) if (q.y > start.y + .5) start = q;   // the lowest straight run first (where the wire comes in)
    pts.push(start); taken.push([start.x, start.y]);
    while (pts.length < k) { let best = null, bd = -1; for (const q of cand) { let d = 1e9; for (const r of taken) d = Math.min(d, (q.x - r[0]) ** 2 + (q.y - r[1]) ** 2); if (d > bd) { bd = d; best = q; } }
      if (!best || bd < 900) break; pts.push(best); taken.push([best.x, best.y]); }
    return pts;
  }

  function create(host, o) {
    const W = o.w, H = o.h;
    const tubes = []; o.parts.forEach((p, k) => trace(p).forEach(t => { t.part = k; tubes.push(t); }));
    tubes.forEach((t, i) => { if (t.order == null) t.order = i; });
    const nc = tubes.length, M = 46;
    /* ---- per group: a base (shadow, wire, glass) and a top (clips); per tube one baked canvas (far bloom, near bloom, tube) ---- */
    const groups = {}; const G = g => groups[g] || (groups[g] = { base: cv(W, H), top: cv(W, H), els: [], div: null });
    const shadowOf = (g) => { const sh = cv(W, H), s2 = sh.getContext('2d'); tubes.filter(t => t.group === g).forEach(t => s2.drawImage(t.glass, t.x, t.y)); s2.globalCompositeOperation = 'source-in'; s2.fillStyle = '#000'; s2.fillRect(0, 0, W, H); return sh; };
    /* the backboard (option C): black acrylic cut to the sign's shape, its shadow on the wall, a lit edge, four chrome caps */
    let board = null;
    if (o.board) {
      board = cv(W, H); const b = board.getContext('2d'), path = o.board.path;
      b.save(); b.filter = 'blur(10px)'; b.globalAlpha = .62; b.translate(7, 13); b.fillStyle = '#000'; path(b); b.fill(); b.restore();
      b.save(); b.filter = 'blur(2px)'; b.globalAlpha = .5; b.translate(2, 4); b.fillStyle = '#000'; path(b); b.fill(); b.restore();
      b.save(); path(b); b.clip();
      const gr = b.createLinearGradient(0, o.board.y0 || 0, 0, o.board.y1 || H); gr.addColorStop(0, '#1c1f27'); gr.addColorStop(.5, '#0f1117'); gr.addColorStop(1, '#090a0e');
      b.fillStyle = gr; b.fillRect(0, 0, W, H);
      const sh = b.createLinearGradient(0, 0, W * .6, H); sh.addColorStop(0, 'rgba(255,255,255,.07)'); sh.addColorStop(.35, 'rgba(255,255,255,.015)'); sh.addColorStop(.36, 'rgba(255,255,255,0)'); b.fillStyle = sh; b.fillRect(0, 0, W, H);
      b.restore();
      b.save(); path(b); b.lineWidth = 2; b.strokeStyle = 'rgba(255,255,255,.16)'; b.stroke(); b.restore();
      b.save(); b.translate(0, 1.5); path(b); b.lineWidth = 1.2; b.strokeStyle = 'rgba(0,0,0,.6)'; b.stroke(); b.restore();
      (o.board.caps || []).forEach(([x, y]) => { const g = b.createRadialGradient(x - 2, y - 2, 1, x, y, 7);
        g.addColorStop(0, '#f4f6fa'); g.addColorStop(.45, '#9aa1ad'); g.addColorStop(1, '#3b3f47');
        b.fillStyle = 'rgba(0,0,0,.5)'; b.beginPath(); b.arc(x + 1.5, y + 2.5, 7, 0, 7); b.fill(); b.fillStyle = g; b.beginPath(); b.arc(x, y, 6.5, 0, 7); b.fill(); });
    }
    /* clips: a couple per tube, small gunmetal bands turned across it */
    const clipsAll = [];
    tubes.forEach(t => { const len = t.line.length / SS, k = t.clips != null ? t.clips : clamp(Math.round(len / 300), len > 90 ? 1 : 0, 3);
      clipPoints(t.line, k, clipsAll.map(c => [c.x, c.y])).forEach(c => clipsAll.push(Object.assign(c, { t }))); });
    for (const g of Object.keys(tubes.reduce((s, t) => (s[t.group] = 1, s), {}))) {
      const grp = G(g), u = grp.base.getContext('2d'), top = grp.top.getContext('2d');
      u.filter = 'blur(3px)'; u.globalAlpha = o.board ? .7 : .55; u.drawImage(shadowOf(g), 4, 8); u.filter = 'none'; u.globalAlpha = 1;
      if (o.wire && o.wire.group === g) {   // the power wire: from the sign, down and off to the left with a sag
        const [sx, sy] = o.wire.from, [ex, ey] = o.wire.to, cable = (dx, dy) => { u.beginPath(); u.moveTo(sx + dx, sy + dy); u.bezierCurveTo(sx - 6 + dx, sy + 40 + dy, ex + 80 + dx, ey + 20 + dy, ex + dx, ey + dy); u.stroke(); };
        u.lineCap = 'round'; u.strokeStyle = 'rgba(0,0,0,.4)'; u.lineWidth = 5; u.filter = 'blur(2px)'; cable(4, 7); u.filter = 'none';
        u.strokeStyle = '#17161a'; u.lineWidth = 3.4; cable(0, 0); u.strokeStyle = 'rgba(255,255,255,.12)'; u.lineWidth = 1; cable(-1, -.8);
        u.fillStyle = '#22242a'; u.beginPath(); u.arc(sx, sy, 3.6, 0, 7); u.fill(); }
      tubes.filter(t => t.group === g).forEach(t => u.drawImage(t.glass, t.x, t.y));
      clipsAll.filter(c => c.t.group === g).forEach(({ x, y, ang, t }) => { const L = t.R * 2 + 3.5, T = 3.2;
        top.save(); top.translate(x, y); top.rotate(ang + Math.PI / 2);
        top.fillStyle = 'rgba(0,0,0,.35)'; top.fillRect(-L / 2 + 1.5, -T / 2 + 2.5, L, T);
        const gr = top.createLinearGradient(-L / 2, 0, L / 2, 0); gr.addColorStop(0, '#24262b'); gr.addColorStop(.5, '#55595f'); gr.addColorStop(1, '#202227');
        top.fillStyle = gr; top.beginPath(); top.roundRect(-L / 2, -T / 2, L, T, 1.6); top.fill();
        top.fillStyle = 'rgba(255,255,255,.16)'; top.fillRect(-L / 2 + 1, -T / 2, L - 2, .8); top.restore(); });
    }
    const baked = tubes.map(t => { const k = cv(t.w + M * 2, t.h + M * 2), x = k.getContext('2d'), s = Math.max(.75, t.R / 4);
      const lit = cv(t.w + M * 2, t.h + M * 2); lit.getContext('2d').drawImage(t.lit, M, M);
      x.globalCompositeOperation = 'lighter';
      x.filter = `blur(${24 * s * t.glowK}px)`; x.globalAlpha = .5 * t.glowK; x.drawImage(lit, 0, 0); x.drawImage(lit, 0, 0);
      x.filter = `blur(${6 * s * Math.sqrt(t.glowK)}px)`; x.globalAlpha = .8; x.drawImage(lit, 0, 0); x.filter = `blur(${2.2 * s}px)`; x.globalAlpha = .7; x.drawImage(lit, 0, 0);
      x.filter = 'none'; x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.drawImage(lit, 0, 0);
      return k; });
    /* each tube its own strike time, stutter and hum (finish2, unchanged; the beats spread in o.parts order) */
    const C = tubes.map((t, c) => { const q = rng(31 + c * 17 + (o.seed || 0));
      const t0 = .2 + t.order * (o.beat || .26) + q() * .14, steps = []; let tt = t0; const k = 4 + Math.floor(q() * 3);
      for (let s = 0; s < k; s++) { const on = s % 2 === 0; const dur = on ? .03 + q() * .07 : .04 + q() * .12; steps.push([tt, tt + dur, on ? .35 + q() * .65 : q() * .08]); tt += dur; }
      return { t0, steps, on: tt, hs: .9 + q() * 1.6, hf: 6 + q() * 7, hp: q() * 6.28, seed: 100 + c * 37, dipEvery: 5 + q() * 6 }; });
    function level(c, e, hum, still) {
      const K = C[c];
      if (e < K.t0) return 0;
      if (e < K.on) { for (const [a, b, v] of K.steps) if (e >= a && e < b) return v; return 0; }
      const warm = sstep(K.on, K.on + .35, e) * .12 + .82;
      if (still) return warm + .04;
      const h = (vn(hum * K.hs, K.seed) - .5) * .09 + Math.sin(hum * 6.283 * K.hf + K.hp) * .012;
      const ph = (hum + K.seed) % K.dipEvery, dip = ph < .09 ? .1 * Math.sin(ph / .09 * Math.PI) : 0;
      return clamp(warm + .04 + h - dip, 0, 1);
    }
    /* ---- the DOM: pool, board, then per group (base, tubes in screen blend, clips) ---- */
    host.innerHTML = ''; host.style.width = W + 'px'; host.style.height = H + 'px';
    const abs = (el, cls) => { if (cls) el.className = cls; el.style.position = 'absolute'; el.style.left = '0'; el.style.top = '0'; el.style.pointerEvents = 'none'; return el; };
    const pool = abs(document.createElement('div'), 'world'); const P = o.pool;
    pool.style.cssText += `;width:${W}px;height:${H}px;opacity:0;background:radial-gradient(ellipse ${P.rx}px ${P.ry}px at ${P.x}px ${P.y}px,rgba(${hex(P.color)},.34),rgba(${hex(P.color)},.13) 48%,rgba(${hex(P.color)},0))`;
    host.appendChild(pool);
    if (board) { board.style.width = W + 'px'; board.style.height = H + 'px'; host.appendChild(abs(board)); }
    const els = new Array(nc);
    Object.entries(groups).forEach(([g, grp]) => { const d = abs(document.createElement('div')); d.style.width = W + 'px'; d.style.height = H + 'px'; d.dataset.group = g;
      grp.base.style.width = W + 'px'; d.appendChild(abs(grp.base));
      tubes.forEach((t, c) => { if (t.group !== g) return; const k = abs(baked[c], 'world'); k.style.left = (t.x - M) + 'px'; k.style.top = (t.y - M) + 'px'; k.style.mixBlendMode = 'screen'; k.style.opacity = '0'; d.appendChild(k); els[c] = k; });
      d.appendChild(abs(grp.top)); host.appendChild(d); grp.div = d; });
    let anims = [], lit_ = false;
    const strikeEnd = Math.max(...C.map(K => K.on)) + .4, STEP = 1 / 30;
    const avgAt = e => els.reduce((s, _, c) => s + level(c, e, 0, true), 0) / Math.max(1, nc);
    function strikeFrames(c, e0) { const f = []; for (let e = e0; e <= strikeEnd + 1e-6; e += STEP) f.push({ opacity: level(c, e, 0, true).toFixed(3) }); return f.length > 1 ? f : [f[0] || { opacity: 1 }, f[0] || { opacity: 1 }]; }
    function humFrames(c, Pd) { const f = [], N = Math.round(Pd * 20);
      for (let i = 0; i <= N; i++) { const h = i / 20; let v = level(c, 99, h);
        if (h > Pd - 1) v = v + (level(c, 99, h - Pd) - v) * sstep(Pd - 1, Pd, h);   // the last second blends into the first: a seamless loop
        f.push({ opacity: v.toFixed(3) }); }
      return f; }
    function cancel() { anims.forEach(a => a.cancel()); anims = []; }
    function hold(e) { cancel(); els.forEach((el, c) => el.style.opacity = level(c, e, 0, true).toFixed(3)); pool.style.opacity = avgAt(e).toFixed(3); lit_ = e >= strikeEnd; }
    function play(e0 = 0) {
      cancel(); hold(e0);
      const dur = Math.max(.05, strikeEnd - e0);
      els.forEach((el, c) => {
        if (e0 < strikeEnd) anims.push(el.animate(strikeFrames(c, e0), { duration: dur * 1000, fill: 'forwards', easing: 'linear' }));
        const Pd = 7 + (c % 5) * 1.7 + c * .31;   // each tube its own loop length, so the hums never line up
        anims.push(el.animate(humFrames(c, Pd), { duration: Pd * 1000, iterations: Infinity, delay: Math.max(0, dur) * 1000, easing: 'linear' }));
      });
      const pf = []; for (let e = e0; e <= strikeEnd + 1e-6; e += STEP) pf.push({ opacity: avgAt(e).toFixed(3) });
      if (pf.length > 1) anims.push(pool.animate(pf, { duration: dur * 1000, fill: 'forwards', easing: 'linear' })); else pool.style.opacity = .86;
      setTimeout(() => { lit_ = true; }, dur * 1000);
    }
    /* the lettering powers down when a pack is open (the type title takes the spot) and strikes again on the way back */
    let wordsOn = true, wa = null;
    function words(on, instant) {
      const d = groups.words && groups.words.div; if (!d || on === wordsOn) return; wordsOn = on; if (wa) wa.cancel();
      if (instant) { d.style.opacity = on ? '1' : '0'; return; }
      d.style.opacity = on ? '1' : '0';
      wa = d.animate(on ? [{ opacity: 0 }, { opacity: .7, offset: .12 }, { opacity: .05, offset: .22 }, { opacity: .9, offset: .4 }, { opacity: .3, offset: .5 }, { opacity: 1 }]
        : [{ opacity: 1 }, { opacity: .25, offset: .3 }, { opacity: .7, offset: .45 }, { opacity: 0 }], { duration: on ? 520 : 300, easing: 'linear' });
    }
    return { play, hold, words, get lit() { return lit_; }, circuits: nc, end: strikeEnd, tubes };
  }
  root.NeonSign3 = { create };
})(window);
