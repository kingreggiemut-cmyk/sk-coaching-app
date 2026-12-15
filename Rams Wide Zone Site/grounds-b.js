/* grounds-b.js (WALLCORK COPY: exports root.groundB with woodFrame, so it can sit next to grounds-a.js): KR UI/UX style grounds, set B (2026-12-04): cork board, fabric (jersey mesh, felt), photo room.
   Pure generators: a team spec from img/teams.json in, a finished canvas out. All in code, no texture files.
   Every call is async and resolves to an HTMLCanvasElement of w x h (1 canvas px = 1 stage px).

   ground.cork(team, {w, h, seed, frame, frameW, frameColor, holes, tape, tone})
     frame      'wood' (painted in the team colour, grain shows through, worn edges) | 'oak' (bare wood) |
                'felt' (team colour felt band, sewn) | 'none'
     frameColor paint or felt colour (default team.primary). holes / tape: how many old pinned and taped items left
                their marks (default scales with the area, 0 turns them off). tone: cork colour (default warm tan).
     Needs cork.js loaded first (the saved cork he approved). The felt trim uses the same felt as the fabric ground.
   ground.fabric(team, {w, h, finish, color, pitch, sheen, seam, patches, seed})
     finish   'mesh' (athletic mesh knit: staggered holes, knit wales, dazzle sheen) | 'felt' (the pennant felt)
     color    fabric colour (default team.primary). pitch: mesh hole spacing in px (default 13).
     seam     null | {at: 0..1, dir: 'v'|'h', color, thread}: a sewn seam; past it the panel is `color` (default
              team.secondary). Mesh gets twin needle cover stitch, felt a lapped edge with a straight stitch.
     patches  [{canvas, x, y, r}]: stitch.js canvases (twill numbers, logo patches) sewn on, centred at x, y.
   ground.photo(team, img, {w, h, blur, wash, grain, seed, focus})
     img      a loaded HTMLImageElement or a URL (one of his own photos already in the project). null draws the
              template with a labelled placeholder slot.
     blur     px at 1920 wide (default 14). wash 0..1 how strong the team colour wash is (default .72).
     grain    0..1 film grain (default .5). focus [x, y] 0..1 where the lighter pool of light sits.
*/
(function (root) {
  'use strict';
  /* ---------- helpers ---------- */
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => { const A = rgb(a), B = rgb(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
  const lumOf = h => { const [r, g, b] = rgb(h); return (r * .299 + g * .587 + b * .114) / 255; };
  const css = (c, a) => { const [r, g, b] = Array.isArray(c) ? c : rgb(c); return `rgba(${r | 0},${g | 0},${b | 0},${a})`; };
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function vn(x, y, s) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
  const fbm = (x, y, s, o = 3) => { let t = 0, a = .5, f = 1, n = 0; for (let i = 0; i < o; i++) { t += vn(x * f, y * f, s + i * 13) * a; n += a; a *= .5; f *= 2.03; } return t / n; };
  function rng(seed) { let a = (seed * 2654435761) >>> 0 || 1; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const n2 = v => Math.round(v * 100) / 100;

  /* ======================= FELT (shared by the fabric ground and the cork felt trim) =======================
     The same recipe as pennant.js: random felt fibres in a repeating tile, then one cloth filter: a fine fibre
     height map lit from the upper left, soft folds and colour clouds. Rasterised from SVG to a canvas. */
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
  /* panels: [{x, y, w, h, color}] drawn inside the cloth filter (so a second panel is the same felt) */
  async function feltCanvas(W, H, panels, seed) {
    const rnd = rng(seed || 5), s1 = Math.floor(rnd() * 999), s2 = Math.floor(rnd() * 999), lowF = n2(1.7 / 900 * 1000) / 1000;
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}"><defs>${fibrePattern('fib', rnd, 170)}
<filter id="cl" filterUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}" color-interpolation-filters="sRGB">
<feTurbulence type="fractalNoise" baseFrequency="${lowF} ${n2(lowF * 1.6 * 1000) / 1000}" numOctaves="2" seed="${s2}" result="low"/>
<feTurbulence type="fractalNoise" baseFrequency=".7" numOctaves="3" seed="${s1 + 7}" result="hi"/>
<feDiffuseLighting in="hi" surfaceScale="1.3" diffuseConstant="1" lighting-color="#fff" result="light"><feDistantLight azimuth="235" elevation="62"/></feDiffuseLighting>
<feComposite in="SourceGraphic" in2="light" operator="arithmetic" k1="1.13" result="lit"/>
<feColorMatrix in="low" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="lowG"/>
<feComposite in="lit" in2="lowG" operator="arithmetic" k1=".5" k2=".78" result="fold"/>
<feTurbulence type="fractalNoise" baseFrequency=".045" numOctaves="3" seed="${s2 + 3}" result="mid"/>
<feColorMatrix in="mid" type="matrix" values="1 0 0 0 0  1 0 0 0 0  1 0 0 0 0  0 0 0 0 1" result="midA"/>
<feComposite in="fold" in2="midA" operator="arithmetic" k1=".2" k2=".91"/>
</filter></defs><g filter="url(#cl)">${panels.map(p => `<rect x="${p.x}" y="${p.y}" width="${p.w}" height="${p.h}" fill="${p.color}"/>`).join('')}
<rect width="${W}" height="${H}" fill="url(#fib)"/></g></svg>`;
    const img = await loadImg('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg));
    const c = mk(W, H); c.getContext('2d').drawImage(img, 0, 0); return c;
  }

  /* ======================= stitches and seams ======================= */
  function stitchRow(ctx, x1, y1, x2, y2, color, w, dash, gap) {
    ctx.save(); ctx.lineCap = 'round'; ctx.setLineDash([Math.max(.1, dash - w), gap + w]);
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = w * 1.15;               // the thread's own shadow
    ctx.beginPath(); ctx.moveTo(x1 + .5, y1 + 1); ctx.lineTo(x2 + .5, y2 + 1); ctx.stroke();
    ctx.strokeStyle = color; ctx.lineWidth = w;
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = w * .35;          // the twist catching light
    ctx.beginPath(); ctx.moveTo(x1 - .3, y1 - .4); ctx.lineTo(x2 - .3, y2 - .4); ctx.stroke();
    ctx.restore();
  }
  /* a seam drawn as if vertical at x = 0 running down L px; the caller rotates for horizontal seams */
  function seamV(ctx, L, finish, thread) {
    if (finish === 'mesh') {
      const g = ctx.createLinearGradient(-14, 0, 10, 0);                        // the folded allowance: ridge, valley, ridge
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.25, 'rgba(255,255,255,.10)'); g.addColorStop(.5, 'rgba(0,0,0,.18)');
      g.addColorStop(.58, 'rgba(0,0,0,.55)'); g.addColorStop(.66, 'rgba(255,255,255,.12)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-14, 0, 24, L);
      stitchRow(ctx, -5, 0, -5, L, thread, 1.6, 4.6, 2.6);                       // twin needle cover stitch
      stitchRow(ctx, -13, 2.2, -13, L, thread, 1.6, 4.6, 2.6);
    } else {
      // felt: the top piece laps over the panel past the seam; its cut edge casts a soft shadow
      const g = ctx.createLinearGradient(0, 0, 9, 0);
      g.addColorStop(0, 'rgba(0,0,0,.55)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 11, L);
      ctx.fillStyle = 'rgba(255,255,255,.10)'; ctx.fillRect(-1.5, 0, 1.5, L);       // the lit cut edge
      stitchRow(ctx, -9, 0, -9, L, thread, 2, 7, 4.5);
    }
  }
  function drawSeam(ctx, W, H, seam, finish, thread) {
    ctx.save();
    if (seam.dir === 'h') { ctx.translate(0, seam.at * H); ctx.rotate(-Math.PI / 2); ctx.scale(-1, 1); seamV(ctx, W, finish, thread); }
    else { ctx.translate(seam.at * W, 0); seamV(ctx, H, finish, thread); }
    ctx.restore();
  }
  /* stitch.js canvases carry cssW, cssH and their own baked shadow; the fabric dips a little under the patch */
  function sewPatches(ctx, patches) {
    for (const p of patches || []) {
      const cv = p.canvas, w = cv.cssW || cv.width, h = cv.cssH || cv.height, pad = cv.pad || 0;
      ctx.save(); ctx.translate(p.x, p.y); if (p.r) ctx.rotate(p.r * Math.PI / 180);
      const rx = (w - 2 * pad) / 2, ry = (h - 2 * pad) / 2;                       // pucker: a soft dark halo where the cloth pulls
      const g = ctx.createRadialGradient(0, 0, Math.min(rx, ry) * .8, 0, 0, Math.max(rx, ry) * 1.18);
      g.addColorStop(0, 'rgba(0,0,0,.16)'); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(-rx * 1.3, -ry * 1.3, rx * 2.6, ry * 2.6);
      ctx.drawImage(cv, -w / 2, -h / 2, w, h); ctx.restore();
    }
  }

  /* ======================= CORK ======================= */
  function pinHole(ctx, x, y, r) {
    const g = ctx.createRadialGradient(x, y, r * .6, x, y, r * 2.8);             // crushed cork around the hole
    g.addColorStop(0, 'rgba(60,30,8,.34)'); g.addColorStop(1, 'rgba(60,30,8,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r * 2.8, 0, 7); ctx.fill();
    ctx.fillStyle = 'rgba(22,11,3,.9)'; ctx.beginPath(); ctx.ellipse(x, y, r, r * .9, .4, 0, 7); ctx.fill();
    ctx.strokeStyle = 'rgba(255,228,180,.38)'; ctx.lineWidth = .8;              // the far wall catches the light
    ctx.beginPath(); ctx.arc(x + r * .15, y + r * .15, r * .72, -.2, 1.8); ctx.stroke();
  }
  function tapeMark(ctx, x, y, a, w, h, rnd) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    const p = new Path2D(); p.moveTo(-w / 2, -h / 2); p.lineTo(w / 2, -h / 2);
    for (let i = 1; i <= 5; i++) p.lineTo(w / 2 + (rnd() - .5) * 5, -h / 2 + h * i / 5);   // torn ends
    p.lineTo(-w / 2, h / 2);
    for (let i = 4; i >= 0; i--) p.lineTo(-w / 2 + (rnd() - .5) * 5, -h / 2 + h * i / 5);
    p.closePath();
    ctx.fillStyle = 'rgba(244,226,188,.16)'; ctx.fill(p);                         // adhesive residue holding pale dust
    ctx.strokeStyle = 'rgba(70,40,10,.10)'; ctx.lineWidth = 1; ctx.stroke(p);     // dirt line along the old tape edge
    ctx.clip(p);
    for (let i = 0; i < w * h / 70; i++) {                                         // paper fibres the tape left behind
      ctx.fillStyle = `rgba(250,242,222,${.25 + rnd() * .4})`;
      ctx.fillRect((rnd() - .5) * w, (rnd() - .5) * h, 1 + rnd() * 2.5, .8 + rnd());
    }
    ctx.restore();
  }
  /* old items that once hung here: each leaves pin holes or tape marks, some leave a faint shadow (the sun faded around them) */
  function wear(ctx, x0, y0, W, H, o, seed) {
    const rnd = rng(seed + 101), n = o.holes != null ? o.holes : Math.round(W * H / 52000), nt = o.tape != null ? o.tape : Math.round(W * H / 190000);
    for (let i = 0; i < n; i++) {
      const cx = x0 + 20 + rnd() * (W - 40), cy = y0 + 20 + rnd() * (H - 40), w = 110 + rnd() * 220, h = 90 + rnd() * 200, a = (rnd() - .5) * .25;
      const r = 1.3 + rnd() * .9, kind = rnd();
      if (rnd() < .3) { ctx.save(); ctx.translate(cx, cy); ctx.rotate(a); ctx.fillStyle = 'rgba(70,35,5,.045)'; ctx.fillRect(-w / 2, -h / 2, w, h); ctx.restore(); }
      const at = (u, v) => [cx + u * Math.cos(a) - v * Math.sin(a), cy + u * Math.sin(a) + v * Math.cos(a)];
      const pts = kind < .55 ? [at(0, -h / 2 + 8)] : [at(-w / 2 + 8, -h / 2 + 8), at(w / 2 - 8, -h / 2 + 8), at(-w / 2 + 8, h / 2 - 8), at(w / 2 - 8, h / 2 - 8)];
      for (const [px, py] of pts) {
        if (px < x0 + 6 || py < y0 + 6 || px > x0 + W - 6 || py > y0 + H - 6) continue;
        pinHole(ctx, px, py, r);
        if (rnd() < .3) pinHole(ctx, px + (rnd() - .5) * 14, py + (rnd() - .5) * 10, r * .9);   // pinned again, a little off
      }
    }
    for (let i = 0; i < nt; i++) {
      const cx = x0 + 60 + rnd() * (W - 120), cy = y0 + 40 + rnd() * (H - 80), w = 140 + rnd() * 160, h = 110 + rnd() * 120, a = (rnd() - .5) * .2;
      const corners = rnd() < .5 ? [[-1, -1], [1, -1]] : [[-1, -1], [1, -1], [-1, 1], [1, 1]];
      for (const [sx, sy] of corners) {
        const u = sx * w / 2, v = sy * h / 2, px = cx + u * Math.cos(a) - v * Math.sin(a), py = cy + u * Math.sin(a) + v * Math.cos(a);
        if (px < x0 + 30 || py < y0 + 20 || px > x0 + W - 30 || py > y0 + H - 20) continue;
        tapeMark(ctx, px, py, a + sx * sy * -.75 + (rnd() - .5) * .3, 62 + rnd() * 30, 20 + rnd() * 6, rnd);
      }
    }
  }
  /* the frame rails, per pixel: wood grain along each rail, a rounded outer edge, a flat face, a bevel down to the cork */
  function woodFrame(W, H, fw, paint, seed) {
    const c = mk(W, H), ctx = c.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    const P = paint ? rgb(paint) : null, OAK = [176, 128, 78], RAW = [196, 158, 110];
    const L = [-.55, -.62, .56], Ln = Math.hypot(...L); L[0] /= Ln; L[1] /= Ln; L[2] /= Ln;
    const rails = [ // bbox, along axis, outward normal
      { x: 0, y: 0, w: W, h: fw, ax: 'x', out: [0, -1], s: seed }, { x: 0, y: H - fw, w: W, h: fw, ax: 'x', out: [0, 1], s: seed + 5 },
      { x: 0, y: 0, w: fw, h: H, ax: 'y', out: [-1, 0], s: seed + 9 }, { x: W - fw, y: 0, w: fw, h: H, ax: 'y', out: [1, 0], s: seed + 13 }];
    for (const R of rails) for (let y = R.y; y < R.y + R.h; y++) for (let x = R.x; x < R.x + R.w; x++) {
      // which rail owns the pixel: the mitre at 45 degrees
      const dt = y, db = H - 1 - y, dl = x, dr = W - 1 - x, m = Math.min(dt, db, dl, dr);
      const own = R.out[1] === -1 ? dt === m : R.out[1] === 1 ? db === m && dt !== m : R.out[0] === -1 ? dl === m && dt !== m && db !== m : dr === m && dt !== m && db !== m && dl !== m;
      if (!own || m >= fw) continue;
      const u = R.ax === 'x' ? x : y, v = m / fw;                                  // v: 0 outer edge, 1 at the cork
      // grain: long rings bent by noise, fine pores
      const ring = (v * fw * .22 + fbm(u * .0035, v * 2.2, R.s, 3) * 7 + u * .0009) % 1;
      const late = sstep(.78, .97, ring) * (1 - sstep(.97, 1, ring));
      const pore = vn(u * .09, v * fw * .9, R.s + 3);
      let grain = 1 - .16 * late - .07 * sstep(.55, .9, pore) + .05 * (fbm(u * .01, v * 3, R.s + 7, 2) - .5);
      // profile: rounded outer edge (faces out), flat face, bevel (faces in)
      let slope = 0, dir = 0;
      if (v < .16) { slope = (1 - v / .16) * 1.3; dir = 1; } else if (v > .72) { slope = .75; dir = -1; }
      const nx = R.out[0] * slope * dir, ny = R.out[1] * slope * dir, nl = Math.hypot(nx, ny, 1);
      let lit = (nx * L[0] + ny * L[1] + L[2]) / nl; lit = .5 + lit * .62;
      // paint: grain only telegraphs through; wear shows raw wood on the outer roundover and at the corners
      let col;
      if (P) {
        const wearN = fbm(u * .03, v * 4, R.s + 21, 3), corner = Math.min(u, (R.ax === 'x' ? W : H) - u) < fw * 1.4 ? .12 : 0;
        const bare = v < .07 && wearN > .76 - corner ? sstep(.76 - corner, .8 - corner, wearN) * .85 : 0;
        const pg = 1 - (1 - grain) * .8;
        col = [0, 1, 2].map(i => (P[i] * pg) * (1 - bare) + RAW[i] * grain * bare);
        // satin paint: the lit roundover glows, the bevel falls into shade; an additive term so dark paint (navy) still shows the profile
        col = col.map(cv => cv * lit + (lit - .84) * 70 + (grain - 1) * 18);
      } else col = OAK.map(cv => cv * grain * lit);
      const i = (y * W + x) * 4; d[i] = col[0]; d[i + 1] = col[1]; d[i + 2] = col[2]; d[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // mitre joints: a thin dark line from each corner in
    ctx.strokeStyle = 'rgba(0,0,0,.45)'; ctx.lineWidth = 1;
    for (const [x, y, dx, dy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + dx * fw, y + dy * fw); ctx.stroke(); }
    ctx.strokeStyle = 'rgba(0,0,0,.5)'; ctx.lineWidth = 1.5; ctx.strokeRect(.75, .75, W - 1.5, H - 1.5);
    return c;
  }
  async function cork(team, o = {}) {
    const W = o.w || 1920, H = o.h || 1080, seed = o.seed || 7, frame = o.frame || 'wood';
    const fw = frame === 'none' ? 0 : Math.round(o.frameW || clamp(Math.min(W, H) * .05, 12, 58));
    const c = mk(W, H), ctx = c.getContext('2d');
    const inner = root.cork(mk(1, 1), { w: W - 2 * fw, h: H - 2 * fw, seed, tone: o.tone });
    ctx.drawImage(inner, fw, fw);
    wear(ctx, fw, fw, W - 2 * fw, H - 2 * fw, o, seed);
    if (!fw) return c;
    const color = o.frameColor || team.primary;
    if (frame === 'felt') {
      const felt = await feltCanvas(W, H, [{ x: 0, y: 0, w: W, h: H, color }], seed + 3);
      ctx.save(); ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.rect(fw, fw, W - 2 * fw, H - 2 * fw); ctx.clip('evenodd');
      ctx.drawImage(felt, 0, 0); ctx.restore();
    } else ctx.drawImage(woodFrame(W, H, fw, frame === 'oak' ? null : color, seed), 0, 0);
    // the frame throws a shadow onto the cork (light from the upper left: heavier along the top and left)
    ctx.save(); ctx.beginPath(); ctx.rect(fw, fw, W - 2 * fw, H - 2 * fw); ctx.clip();
    ctx.shadowColor = 'rgba(25,10,0,.62)'; ctx.shadowBlur = fw * .5; ctx.shadowOffsetX = fw * .14; ctx.shadowOffsetY = fw * .2;
    ctx.strokeStyle = '#000'; ctx.lineWidth = 40; ctx.strokeRect(fw - 20, fw - 20, W - 2 * fw + 40, H - 2 * fw + 40); ctx.restore();
    if (frame === 'felt') {
      const thread = o.thread || (lumOf(color) < .35 ? mix(team.secondary || '#ffffff', '#ffffff', .1) : mix(color, '#000000', .55));
      const s = fw * .42;
      ctx.save(); ctx.lineJoin = 'round';
      stitchRow(ctx, s, s, W - s, s, thread, 2, 7, 4.5); stitchRow(ctx, W - s, s, W - s, H - s, thread, 2, 7, 4.5);
      stitchRow(ctx, W - s, H - s, s, H - s, thread, 2, 7, 4.5); stitchRow(ctx, s, H - s, s, s, thread, 2, 7, 4.5);
      ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(fw - 1.5, fw, 1.5, H - 2 * fw); ctx.fillRect(fw, fw - 1.5, W - 2 * fw, 1.5);
      ctx.restore();
    }
    return c;
  }

  /* ======================= FABRIC: athletic mesh ======================= */
  function mesh(W, H, colA, colB, o, seed) {
    const p = o.pitch || 13, rowH = p * .866, hr = p * (o.hole || .3), wale = p / 3, course = p * .3;
    const lift = h => rgb(lumOf(h) < .16 ? mix(h, '#ffffff', .1) : h);                 // very dark cloth (navy) still shows its knit
    const A = lift(colA), B = lift(colB || colA), seam = o.seam;
    const Hf = new Float32Array(W * H), Lf = new Float32Array(W * H), Mf = new Float32Array(W * H), Sf = new Float32Array(W * H);
    const Ff = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const fold = fbm(x / 260 + vn(x / 900, y / 500, seed + 44) * 1.6, y / 760, seed + 40, 2); Ff[i] = fold;
      let wx = x + (vn(x / 8, y / 8, seed + 1) - .5) * 1.4 + (fold - .5) * 9, wy = y + (vn(x / 8, y / 8, seed + 2) - .5) * 1.4 + (fold - .5) * 6;
      let side = 0;
      if (seam) { const t = seam.dir === 'h' ? y / H : x / W; if (t > seam.at) { side = 1; wx += p * .37; wy += rowH * .41; } }   // the other panel is cut on its own grid
      const j0 = Math.round(wy / rowH); let best = 1e9, bx = 0, by = 0, rr = hr;
      for (let j = j0 - 1; j <= j0 + 1; j++) {
        const off = (j & 1) ? p / 2 : 0, ii = Math.round((wx - off) / p), cx = ii * p + off, cy = j * rowH;
        const dx = wx - cx, dy = (wy - cy) / 1.14, dd = dx * dx + dy * dy;
        if (dd < best) { best = dd; bx = dx; by = dy; rr = hr * (.9 + .2 * hash(ii, j, seed)); }
      }
      const dist = Math.sqrt(best), m = sstep(rr - .55, rr + .75, dist);
      const f = ((wx / wale) % 1 + 1) % 1, ch = ((wy / course + Math.abs(f - .5) * .95) % 1 + 1) % 1;
      const loop = Math.sin(Math.PI * f) * (.55 + .45 * Math.cos(2 * Math.PI * ch));
      const rim = Math.exp(-Math.pow((dist - rr - 1.3) / 1.7, 2));
      Hf[i] = m * (.5 + .28 * loop + .5 * rim); Lf[i] = loop; Mf[i] = m;
      Sf[i] = (side ? 1 : 0) + clamp(((bx + by) / rr) * .5 + .5, 0, 1) * .5;      // side flag + where inside the hole
    }
    const c = mk(W, H), ctx = c.getContext('2d'), img = ctx.createImageData(W, H), d = img.data;
    const L = [-.5, -.62, .6], ln = Math.hypot(...L); L[0] /= ln; L[1] /= ln; L[2] /= ln;
    const Hh = [L[0], L[1], L[2] + 1], hl = Math.hypot(...Hh); Hh[0] /= hl; Hh[1] /= hl; Hh[2] /= hl;
    const sheenK = o.sheen != null ? o.sheen : .6;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x, xl = x > 0 ? i - 1 : i, xr = x < W - 1 ? i + 1 : i, yu = y > 0 ? i - W : i, yd = y < H - 1 ? i + W : i;
      const hx = (Hf[xr] - Hf[xl]) * 1.6, hy = (Hf[yd] - Hf[yu]) * 1.6, nl = Math.hypot(hx, hy, 1);
      const diff = Math.max(0, (-hx * L[0] - hy * L[1] + L[2]) / nl);
      const fx = (Ff[xr] - Ff[xl]) * 260, fy = (Ff[yd] - Ff[yu]) * 260, fl = Math.hypot(fx, fy, 1);
      const fdot = Math.max(0, (-fx * Hh[0] - fy * Hh[1] + Hh[2]) / fl), fdiff = (-fx * L[0] - fy * L[1] + L[2]) / fl;
      const side = Sf[i] >= 1 ? 1 : 0, inH = Sf[i] - side, C = side ? B : A, m = Mf[i];
      const band = .12 + .88 * sstep(.86, .995, fdot);                                              // broad dazzle sheen on the folds
      const sh = sheenK * m * band * (.25 + .75 * Math.pow(Lf[i], 2.2));            // brightest on the yarn tops
      const tint = lumOf(hex(C)) < .3 ? .6 : .5;
      const shade = (.38 + .78 * diff) * (.86 + .22 * fdiff);
      const under = .2 + .26 * inH;                                                  // the layer under the mesh, in the hole's shadow
      for (let k = 0; k < 3; k++) {
        const fab = C[k] * shade + (C[k] * (1 - tint) + 255 * tint) * sh;
        const hol = C[k] * under;
        d[i * 4 + k] = hol + (fab - hol) * m;
      }
      d[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c;
  }
  async function fabric(team, o = {}) {
    const W = o.w || 1920, H = o.h || 1080, seed = o.seed || 3, finish = o.finish || 'mesh';
    const colA = o.color || team.primary, seam = o.seam ? Object.assign({ at: .72, dir: 'v' }, o.seam) : null;
    const colB = seam ? (seam.color || team.secondary || colA) : colA;
    let c;
    if (finish === 'felt') {
      const panels = [{ x: 0, y: 0, w: W, h: H, color: colA }];
      if (seam) panels.push(seam.dir === 'h' ? { x: 0, y: seam.at * H, w: W, h: H, color: colB } : { x: seam.at * W, y: 0, w: W, h: H, color: colB });
      c = await feltCanvas(W, H, panels, seed);
      // soft light over the whole piece of cloth
      const ctx = c.getContext('2d'), g = ctx.createRadialGradient(W * .38, H * .3, 60, W * .5, H * .5, Math.max(W, H) * .75);
      g.addColorStop(0, 'rgba(255,255,255,.06)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.28)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    } else {
      c = mesh(W, H, colA, colB, Object.assign({}, o, { seam }), seed);
      const ctx = c.getContext('2d'), g = ctx.createRadialGradient(W * .4, H * .32, 60, W * .5, H * .5, Math.max(W, H) * .75);
      g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(.65, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(0,0,0,.3)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    const ctx = c.getContext('2d');
    if (seam) drawSeam(ctx, W, H, seam, finish, seam.thread || (finish === 'mesh' ? mix(colA, '#ffffff', .18) : (lumOf(colB) > .5 ? mix(colA, '#000', .2) : mix(colB, '#ffffff', .65))));
    sewPatches(ctx, o.patches);
    return c;
  }

  /* ======================= PHOTO ROOM ======================= */
  async function photo(team, img, o = {}) {
    const W = o.w || 1920, H = o.h || 1080, k = W / 1920, seed = o.seed || 11;
    if (typeof img === 'string') img = await loadImg(img).catch(() => null);
    const c = mk(W, H), ctx = c.getContext('2d'), P = team.primary, dark = mix(P, '#05070d', .78);
    const [fx, fy] = o.focus || [.42, .36];
    if (img) {
      const blur = (o.blur != null ? o.blur : 12) * k, over = blur * 3;
      const s = Math.max((W + 2 * over) / img.naturalWidth, (H + 2 * over) / img.naturalHeight);
      const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
      ctx.filter = `blur(${blur}px) saturate(.75) brightness(.95) contrast(1.08)`;
      ctx.drawImage(img, (W - iw) / 2, (H - ih) / 2, iw, ih); ctx.filter = 'none';
    } else {
      // placeholder slot: a neutral room so the wash and grain still show, clearly labelled
      const g = ctx.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#6c6a66'); g.addColorStop(.62, '#3c3a37'); g.addColorStop(1, '#22211f');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    }
    const wash = o.wash != null ? o.wash : .72;
    // 1. the colour wash keeps the photo's light and dark but takes the team's hue
    ctx.globalCompositeOperation = 'color'; ctx.fillStyle = css(P, wash * .85); ctx.fillRect(0, 0, W, H);
    // 2. a team tinted grade, strong on the left, falling to deep shade on the right (the Kings Desk room recipe)
    ctx.globalCompositeOperation = 'multiply';
    let g = ctx.createLinearGradient(0, H * .2, W, H * .8);
    g.addColorStop(0, css(mix(P, '#ffffff', .25), wash)); g.addColorStop(.55, css(mix(P, '#ffffff', .55), wash * .5)); g.addColorStop(1, css(dark, .5));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 3. a pool of light where the eye lands, in a lifted team colour
    ctx.globalCompositeOperation = 'screen';
    g = ctx.createRadialGradient(W * fx, H * fy, 0, W * fx, H * fy, W * .55);
    g.addColorStop(0, css(mix(P, '#ffffff', .55), .28)); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    // 4. vignette and a darker floor so type and pieces sit on it
    ctx.globalCompositeOperation = 'multiply';
    g = ctx.createRadialGradient(W * .5, H * .45, Math.min(W, H) * .35, W * .5, H * .5, Math.hypot(W, H) * .58);
    g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, css(mix(dark, '#ffffff', .25), 1));
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    g = ctx.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(150,150,150,1)');
    ctx.fillStyle = g; ctx.fillRect(0, H * .55, W, H * .45);
    ctx.globalCompositeOperation = 'source-over';
    // 5. film grain: clumped mono noise at 1:1, overlaid
    const amt = o.grain != null ? o.grain : .5;
    if (amt > 0) {
      const t = mk(256, 256), tx = t.getContext('2d'), id = tx.createImageData(256, 256), dd = id.data, r = rng(seed);
      for (let i = 0; i < dd.length; i += 4) { const v = 128 + ((r() + r() + r()) / 3 - .5) * 255 * 1.6; dd[i] = dd[i + 1] = dd[i + 2] = v; dd[i + 3] = 255; }
      tx.putImageData(id, 0, 0);
      const t2 = mk(256, 256), t2x = t2.getContext('2d'); t2x.filter = 'blur(.45px)'; t2x.drawImage(t, 0, 0);
      ctx.save(); ctx.globalCompositeOperation = 'overlay'; ctx.globalAlpha = amt * .45;
      ctx.fillStyle = ctx.createPattern(t2, 'repeat'); ctx.fillRect(0, 0, W, H); ctx.restore();
    }
    if (!img) {
      ctx.save(); ctx.setLineDash([14 * k, 10 * k]); ctx.strokeStyle = 'rgba(255,255,255,.55)'; ctx.lineWidth = Math.max(1.5, 3 * k);
      ctx.strokeRect(W * .08, H * .1, W * .84, H * .8);
      ctx.fillStyle = 'rgba(255,255,255,.85)'; ctx.textAlign = 'center'; ctx.font = `700 ${Math.round(46 * k + 8)}px "Barlow Condensed", sans-serif`;
      ctx.fillText('PHOTO SLOT', W / 2, H / 2 - 6 * k);
      ctx.font = `600 ${Math.round(26 * k + 6)}px "Barlow Condensed", sans-serif`; ctx.fillStyle = 'rgba(255,255,255,.7)';
      ctx.fillText('his stadium or office photo goes here', W / 2, H / 2 + 36 * k); ctx.restore();
    }
    return c;
  }

  root.groundB = { cork, woodFrame, fabric, photo, felt: feltCanvas, util: { mix, lumOf } };
})(window);
