/* sk-hp-r1 copy of gameday-r6/parts/vs-c.js (his approved torn split poster), content hooks only: D.cols, D.meta2,
   D.stampWord, so the two halves can be With Taylor and Without. The poster code is unchanged.
   parts/vs-c.js: Gameday parts round 6, Matchup VS, direction C "Torn split poster".
   One printed poster torn on a diagonal into the two teams' ink. Away sheet top left, home sheet bottom right.
   Each sheet is three canvas layers: paper core and team ink; the ghost score; the team word printed huge (screen
   print: a misregistered second pass, light wear), grain, fold creases and the torn rim. The tear follows one shared
   bend, the ink tore back 6 to 22 px so a wide white fibrous core band shows, and one stretch of the top sheet's edge
   has lifted and folded back over itself, with its own shadow. Each logo is a die cut vinyl sticker (lib/sticker.js,
   white border, so Texas reads on Texas orange) riding on its sheet.
   HERO: the two sheets slide together along the seam's normal, bump 4 percent past and settle; the VS sticker (a
   scalloped gold seal, die cut white vinyl, gold KRShine) slaps into the tear 90 ms after they meet (17 percent
   overshoot). Then the slim info strip drops in under the poster (paper, 4 percent), its kraft tape trailing.
   FINAL: after the hold each team's score prints huge into its own half as a tone on tone ghost (winner first), then
   a rubber stamp lands over the strip's score column; the losing half and its row dim a touch.
   Motion: sk-cinematic motion rules. ctx.STATIC or reduced motion: the final, settled state. Lamp upper left,
   every shadow falls down right. Data: VS_DATA.pick(ctx.team) only (parts/vs-data.js). */
(function () {
  'use strict';
  const P = 'vsc';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const noise = KRPaper.noise;   // shared helper: lib/ui/paper.js
  const GRAIN = noise('1.1', '0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .18  0 0 0 .5 -.12');
  const FIBRE = noise('.6 2.8', '0 0 0 0 .42  0 0 0 0 .36  0 0 0 0 .26  0 0 0 .45 -.12', 2);
  const KRAFTN = noise('.9 .18', '0 0 0 0 .32  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 -.08', 3, 160);
  const INKN = noise('.75', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 2.6 -1.25', 3, 180);   // stamp ink wear (mask)
  const SH = '70 52 30';
  const SEAM = [.64, .36];   // seam: left edge at 64 percent of the poster height, right edge at 36 percent
  const K = 2;               // canvas pixels per CSS pixel
  const VS_K = .31;          // the VS sticker's size, as a share of the poster's short side

  function css() {
    if (document.getElementById(P + '-css')) return;
    const s = document.createElement('style'); s.id = P + '-css';
    s.textContent = `
.${P}{position:relative;width:100%;height:100%;box-sizing:border-box;padding:10px 12px 8px 6px;display:flex;flex-direction:column;color:var(--kr-ink);overflow:hidden}
.${P}.still *,.${P}.still *::before,.${P}.still *::after{transition:none!important;animation:none!important}
.${P}-stock{background:${GRAIN},${FIBRE},linear-gradient(160deg,#fbf6ea,#f1e8d5);background-size:200px 200px,200px 200px,100% 100%}
.${P}-edge{box-shadow:inset 1px 1px 0 rgb(255 255 255/.85),inset -1px -1px 0 rgb(${SH}/.16),1px 2px 1px rgb(${SH}/.26),4px 8px 12px rgb(${SH}/.18)}
.${P}-post{position:relative;flex:1 1 auto;min-height:0}
.${P}-sh{position:absolute;inset:0;filter:drop-shadow(1px 2px 1px rgb(${SH}/.34)) drop-shadow(4px 8px 7px rgb(${SH}/.2))}
.${P}-sh.away{z-index:2}.${P}-sh.home{z-index:1}
.${P}-dim{position:absolute;inset:0;transition:filter 620ms cubic-bezier(.4,0,.2,1)}
.${P}-dim canvas{position:absolute;left:0;top:0;width:100%;height:100%;display:block}
.${P}-score{opacity:0;transform-origin:50% 50%}.${P}.final .${P}-score{opacity:1}
.${P}.lost-away .${P}-sh.away .${P}-dim,.${P}.lost-home .${P}-sh.home .${P}-dim{filter:brightness(.86) saturate(.8)}
.${P}-pin{position:absolute;width:0;height:0;z-index:4;pointer-events:none}
.${P}-pin .st{left:0!important;top:0!important}
.${P}-vs{z-index:6}
.${P}-strip{position:relative;flex:0 0 auto;margin:8px 4px 0 2px;padding:9px 14px 4px;box-sizing:border-box;transform:rotate(-.35deg);z-index:3}
.${P}-strip::before{content:"";position:absolute;left:0;right:0;top:0;height:7px;background:linear-gradient(90deg,var(--away) 0 50%,var(--home) 50% 100%);opacity:.92}
.${P}-meta{display:flex;justify-content:center;gap:12px;font:700 28px/1 var(--kr-font-label);letter-spacing:.04em;text-transform:uppercase;color:var(--kr-ink-soft);white-space:nowrap;margin-top:3px}
.${P}-meta b{color:var(--kr-ink);font-weight:800}
.${P}-meta i{font-style:normal;opacity:.55}
.${P}-tbl{position:relative;display:grid;grid-template-columns:var(--cols);grid-auto-rows:30px 36px 36px;align-items:center;column-gap:8px;margin-top:5px;border-top:2px solid rgb(36 29 23/.22);padding-top:4px}
.${P}-tbl .h{font:700 28px/1 var(--kr-font-label);letter-spacing:.06em;text-transform:uppercase;color:var(--kr-ink-soft);text-align:center}
.${P}-tbl .h.l{text-align:left}
.${P}-tbl .v{font:800 34px/1 var(--kr-font-num);font-variant-numeric:tabular-nums;color:var(--kr-ink);text-align:center;transition:opacity 620ms}
.${P}-tbl .ab{display:flex;align-items:center;gap:8px;font:400 34px/1 var(--kr-font-head);letter-spacing:.01em;transition:opacity 620ms}
.${P}-tbl .ab i{width:10px;height:30px;background:var(--c);box-shadow:inset 0 0 0 1px rgb(0 0 0/.12)}
.${P}.lost-away .${P}-tbl .r-away,.${P}.lost-home .${P}-tbl .r-home{opacity:.55}
.${P}-stamp{position:absolute;right:-4px;top:-2px;width:100px;bottom:-4px;box-sizing:border-box;border:4px double var(--sk);border-radius:6px;color:var(--sk);
  display:grid;grid-template-rows:30px 36px 36px;align-items:center;justify-items:center;transform:rotate(-4deg);opacity:0;
  -webkit-mask:${INKN} 0 0/180px 180px,linear-gradient(#000,#000);-webkit-mask-composite:source-out;mask:${INKN} 0 0/180px 180px exclude,linear-gradient(#000,#000)}
.${P}.final .${P}-stamp{opacity:.9}
.${P}-stamp .f{font:800 28px/1 var(--kr-font-label);letter-spacing:.16em;text-transform:uppercase;padding-left:.16em}
.${P}-stamp .n{font:400 36px/1 var(--kr-font-head);letter-spacing:.01em}
.${P}-stamp .n.lo{opacity:.62}
.${P}-tp{position:absolute;width:64px;height:24px;z-index:5;background:${KRAFTN},linear-gradient(180deg,rgb(255 255 255/.25),rgb(0 0 0/.06)),var(--kr-kraft);
  clip-path:polygon(0 8%,6% 0,12% 10%,18% 2%,26% 6%,100% 0,95% 30%,100% 55%,94% 80%,100% 100%,0 100%,5% 70%,0 40%);filter:drop-shadow(1px 1px 1px rgb(${SH}/.3))}
`;
    document.head.appendChild(s);
  }

  /* timers, animations, listeners, shines: clear() before a replay, kill() on destroy */
  function life(still) {
    const T = [], A = [], sh = [];
    return {
      still,
      at(ms, f) { if (still) { f(); return; } T.push(setTimeout(f, ms)); },
      anim(e, k, o) { if (still || !e) return null; const a = e.animate(k, o); A.push(a); return a; },
      shine(e, o) { if (window.KRShine) sh.push(KRShine.add(e, o)); },
      clear() { T.forEach(clearTimeout); T.length = 0; A.forEach(a => { try { a.cancel(); } catch (e) {} }); A.length = 0; },
      kill() { this.clear(); sh.forEach(s => s.remove()); },
    };
  }
  const div = (cls, html) => { const d = document.createElement('div'); d.className = cls; if (html != null) d.innerHTML = html; return d; };
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const hex = h => { h = String(h).replace('#', ''); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, k) => { const A = hex(a), B = hex(b); return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * k).toString(16).padStart(2, '0')).join(''); };

  /* the sheet inks: paper = team primary; the word = the other team colour, or white / near black by contrast */
  function sheetInk(t) {
    const C = KRLabel.contrast, paper = t.primary;
    let word = t.secondary || '#ffffff';
    if (C(paper, word) < 2.6) word = C(paper, '#ffffff') >= C(paper, '#241d17') ? '#ffffff' : '#241d17';
    return { paper, word, mis: mix(word, paper, .55), dark: mix(paper, '#000000', .38) };
  }

  /* one smooth irregular line: low waves plus fine jitter (the fibres of a real tear) */
  function wave(r, amp) {
    const w = [0, 1, 2, 3].map(i => ({ f: [1.3, 3.7, 9.1, 23][i] * (.8 + r() * .5), p: r() * 6.283, a: amp * [.5, .3, .16, .08][i] }));
    return t => w.reduce((s, q) => s + q.a * Math.sin(q.f * 6.283 * t + q.p), 0);
  }

  /* the bend the whole tear follows (the same for both sheets, so they still fit together) */
  const bend = u => 6.5 * Math.sin(6.283 * (1.15 * u + .18)) + 3.6 * Math.sin(6.283 * (2.6 * u + .61)) + 1.6 * Math.sin(6.283 * (6.3 * u + .3));

  /* draws one sheet (side 'away' above the seam, 'home' below) in three layers, each W x H CSS px:
     cv.base  paper core, fibres, team ink, lamp      cv.score  the ghost score (shown at the final)
     cv.top   the team word, grain, creases, the torn ink rim and, on the top sheet, the curl */
  function drawSheet(cv, W, H, side, t, seed, score) {
    const ctxOf = c => { c.width = Math.round(W * K); c.height = Math.round(H * K); const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); return q; };
    const x = ctxOf(cv.base), xs = ctxOf(cv.score), xt = ctxOf(cv.top);
    const I = sheetInk(t), r = rng(seed);
    const y0 = SEAM[0] * H, y1 = SEAM[1] * H, dx = W, dy = y1 - y0, L = Math.hypot(dx, dy);
    const nx = dy / L, ny = -dx / L;                 // unit normal toward the away (upper) side
    const sg = side === 'away' ? 1 : -1;            // +1: this sheet lies on the normal's side
    const N = Math.round(W / 1.3);
    const coreW = wave(r, 4.2), inkW = wave(r, 7), bite = wave(r, 1);
    const core = [], ink = [];
    for (let i = 0; i <= N; i++) {
      const u = i / N, sx = u * dx, sy = y0 + u * dy, j = (r() - .5) * 1.6;
      const c = bend(u) + sg * (-1 + coreW(u) + j * .7);                            // core edge: on the seam, wandering
      const b = Math.max(0, bite(u)) ** 3 * 9;                                       // here and there the ink tore back deep
      const k = c + sg * (6 + Math.abs(inkW(u)) * 1.3 + b + r() * 2.2);              // ink edge: 6 to 22 px back from the core edge
      core.push([sx + nx * c, sy + ny * c]); ink.push([sx + nx * k, sy + ny * k]);
    }
    const region = (q, pts) => { q.beginPath(); q.moveTo(pts[0][0] - 20, pts[0][1]); pts.forEach(p => q.lineTo(p[0], p[1]));
      q.lineTo(W + 20, pts[pts.length - 1][1]); if (side === 'away') { q.lineTo(W + 20, -20); q.lineTo(-20, -20); } else { q.lineTo(W + 20, H + 20); q.lineTo(-20, H + 20); } q.closePath(); };
    const line = (q, pts) => { q.beginPath(); pts.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); };
    const out = Math.atan2(-ny * sg, -nx * sg);    // pointing from this sheet across the tear
    [x, xs, xt].forEach(q => { q.save(); q.beginPath(); q.rect(0, 0, W, H); q.clip(); });
    // 1. the white paper core, with its own fibre texture
    region(x, core); x.fillStyle = '#f6f0e2'; x.fill();
    x.save(); region(x, core); x.clip();
    for (let i = 0; i < 2600; i++) { const p = core[Math.floor(r() * core.length)], d = r() * 24 * sg, a = out + Math.PI + (r() - .5) * 2.4, l = 1 + r() * 4;
      const px = p[0] + nx * d, py = p[1] + ny * d; x.strokeStyle = r() < .55 ? 'rgba(150,124,84,.16)' : 'rgba(255,255,255,.75)'; x.lineWidth = .3 + r() * .4;
      x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }
    x.restore();
    // fibres: hairs past the core edge
    for (let i = 0; i < N * 2.6; i++) {
      const p = core[Math.floor(r() * core.length)], a = out + (r() - .5) * 1.9, l = 1.4 + r() * r() * 9;
      x.strokeStyle = `rgba(248,243,232,${(.5 + r() * .45).toFixed(2)})`; x.lineWidth = .3 + r() * .6;
      x.beginPath(); x.moveTo(p[0], p[1]); x.quadraticCurveTo(p[0] + Math.cos(a + .5) * l * .5, p[1] + Math.sin(a + .5) * l * .5, p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l); x.stroke();
    }
    line(x, core); x.strokeStyle = 'rgba(255,255,255,.85)'; x.lineWidth = .8; x.stroke();
    // 2. the ink layer, and the thin shadow its thickness throws onto the core
    x.save(); line(x, ink); x.strokeStyle = 'rgba(70,52,30,.28)'; x.lineWidth = 2.2; x.translate(-nx * sg * .9 + .6, -ny * sg * .9 + .8); x.stroke(); x.restore();
    region(x, ink); x.save(); x.clip();
    x.fillStyle = I.paper; x.fillRect(0, 0, W, H);
    const g = x.createLinearGradient(0, 0, W, H); g.addColorStop(0, 'rgba(255,255,255,.12)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.16)');
    x.fillStyle = g; x.fillRect(0, 0, W, H);
    x.restore();
    // 3. the ghost score, tone on tone, huge in this half
    // 4. the top layer: the word, grain, creases
    xt.save(); region(xt, ink); xt.clip();
    const wb = printWord(xt, W, H, side, t.name.toUpperCase(), I, r, y0, y1);
    xs.save(); region(xs, ink); xs.clip(); printScore(xs, W, H, side, String(score), I, rng(seed + 5), y0, y1, wb); xs.restore();
    for (let i = 0; i < W * H / 30; i++) { xt.fillStyle = r() < .55 ? 'rgba(0,0,0,.07)' : 'rgba(255,255,255,.06)'; const s = .6 + r() * .9; xt.fillRect(r() * W, r() * H, s, s); }
    for (let i = 0; i < 60; i++) { xt.strokeStyle = `rgba(255,255,255,${(.03 + r() * .04).toFixed(3)})`; xt.lineWidth = .5; const px = r() * W, py = r() * H; xt.beginPath(); xt.moveTo(px, py); xt.lineTo(px + 6 + r() * 14, py + (r() - .5) * 3); xt.stroke(); }
    [[W * .5, 0, W * .5, H], [0, H * .5, W, H * .5]].forEach(([a, b, c, d]) => {
      xt.strokeStyle = 'rgba(0,0,0,.16)'; xt.lineWidth = 1.2; xt.beginPath(); xt.moveTo(a + .8, b + .8); xt.lineTo(c + .8, d + .8); xt.stroke();
      xt.strokeStyle = 'rgba(255,255,255,.2)'; xt.lineWidth = .8; xt.beginPath(); xt.moveTo(a, b); xt.lineTo(c, d); xt.stroke(); });
    xt.restore();
    // the ink lifts at the tear: a lighter broken rim, ink fibres reaching into the core
    line(xt, ink); xt.strokeStyle = mix(I.paper, '#ffffff', .4); xt.globalAlpha = .6; xt.lineWidth = 1.2; xt.stroke(); xt.globalAlpha = 1;
    for (let i = 0; i < N * 1.2; i++) {
      const p = ink[Math.floor(r() * ink.length)], a = out + (r() - .5) * 1.5, l = .8 + r() * 4;
      xt.strokeStyle = I.paper; xt.globalAlpha = .4 + r() * .45; xt.lineWidth = .4 + r() * .6;
      xt.beginPath(); xt.moveTo(p[0], p[1]); xt.lineTo(p[0] + Math.cos(a) * l, p[1] + Math.sin(a) * l); xt.stroke();
    }
    xt.globalAlpha = 1;
    // 5. the curl: on the top sheet one stretch of the torn edge has lifted and folded back over itself
    if (side === 'away') {
      const a0 = Math.round(N * .64), a1 = Math.round(N * .79), D = 12;
      const fold = [], flap = [], back = [];
      for (let i = a0; i <= a1; i++) {
        const u = (i - a0) / (a1 - a0), d = D * Math.sin(Math.PI * u ** .55) ** 1.3, p = core[i];
        const f = [p[0] + nx * d, p[1] + ny * d]; fold.push(f); flap.push(p); back.push([2 * f[0] - p[0] + nx * d * .15, 2 * f[1] - p[1] + ny * d * .15]);
      }
      const lens = (q, A2, B2) => { q.beginPath(); A2.forEach((p, i) => i ? q.lineTo(p[0], p[1]) : q.moveTo(p[0], p[1])); B2.slice().reverse().forEach(p => q.lineTo(p[0], p[1])); q.closePath(); };
      // the lifted stretch leaves the sheet: erase it from every layer, the home sheet shows under it
      [x, xs, xt].forEach(q => { q.save(); q.globalCompositeOperation = 'destination-out'; lens(q, flap, fold); q.fill(); q.restore(); });
      // its shadow on the sheet below, down right, soft
      xt.save(); xt.filter = 'blur(3px)'; xt.fillStyle = 'rgba(30,20,10,.3)'; xt.translate(2.5, 4); lens(xt, flap, fold); xt.fill(); xt.restore();
      // the folded back: the paper's white reverse, lit near the fold, with its own small shadow on the ink
      xt.save(); xt.shadowColor = 'rgba(30,20,10,.45)'; xt.shadowBlur = 5 * K; xt.shadowOffsetX = 2 * K; xt.shadowOffsetY = 3 * K;
      const m0 = fold[0], m1 = fold[fold.length - 1], mid = back[Math.floor(back.length / 2)];
      const bg = xt.createLinearGradient((m0[0] + m1[0]) / 2, (m0[1] + m1[1]) / 2, mid[0], mid[1]);
      bg.addColorStop(0, '#fffdf6'); bg.addColorStop(.7, '#f4ecdc'); bg.addColorStop(1, '#e8dcc4');
      xt.fillStyle = bg; lens(xt, fold, back); xt.fill(); xt.restore();
      xt.save(); lens(xt, fold, back); xt.clip();
      for (let i = 0; i < 260; i++) { xt.fillStyle = r() < .5 ? 'rgba(120,96,60,.12)' : 'rgba(255,255,255,.6)'; const p = back[Math.floor(r() * back.length)], q2 = fold[Math.floor(r() * fold.length)], k2 = r();
        xt.fillRect(p[0] + (q2[0] - p[0]) * k2, p[1] + (q2[1] - p[1]) * k2, .8, .8); }
      xt.restore();
      line(xt, fold); xt.strokeStyle = 'rgba(255,255,255,.9)'; xt.lineWidth = .9; xt.stroke();
      line(xt, back); xt.strokeStyle = 'rgba(150,124,84,.4)'; xt.lineWidth = .6; xt.stroke();
    }
    [x, xs, xt].forEach(q => q.restore());
    return { seamY: X => y0 + (y1 - y0) * X / W };
  }

  /* the ghost score: the half's own ink a few steps lighter or darker, screen printed as big as the open pocket of
     the half allows (away: tucked under the lower part of its word, left of the VS; home: under the upper part of its word,
     right of the VS). The word prints on top of it. */
  function printScore(x, W, H, side, num, I, r, y0, y1, wb) {
    const tone = KRLabel.lum(I.paper) < .08 ? mix(I.paper, '#ffffff', .22) : mix(I.paper, '#000000', .24);
    const seamY = X => y0 + (y1 - y0) * X / W, vsR = Math.min(W, H) * VS_K / 2 + 8, m = 16;
    let f = 400, w = 0, cap = 0, bx = 0, by = 0;
    for (; f > 40; f -= 2) {
      x.font = `400 ${f}px Anton, Oswald, sans-serif`; const mt = x.measureText(num); w = mt.width; cap = mt.actualBoundingBoxAscent;
      if (side === 'away') { bx = m + 4; by = seamY(bx + w) - 12; if (bx + w <= W / 2 - vsR && by - cap >= wb.top + (wb.bot - wb.top) * .42) break; }
      else { bx = W - m - 4 - w; by = wb.bot - (wb.bot - wb.top) * .42; if (bx >= W / 2 + vsR && by - cap >= seamY(bx) + 12) break; }
    }
    x.fillStyle = tone; x.fillText(num, bx, by);
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < w * cap / 34; i++) { x.globalAlpha = .2 + r() * .5; const s = .5 + r() * 1.1; x.fillRect(bx + r() * w, by - cap + r() * cap, s, s); }
    for (let i = 0; i < 6; i++) { x.globalAlpha = .08 + r() * .12; x.fillRect(bx, by - cap + r() * cap, w, .6 + r()); }
    x.globalAlpha = 1; x.globalCompositeOperation = 'source-over';
  }

  /* the team word: fit to its half (clear of the logo corner and the VS), a misregistered second pass, worn ink */
  function printWord(x, W, H, side, word, I, r, y0, y1) {
    const seamY = X => y0 + (y1 - y0) * X / W, vsR = Math.min(W, H) * VS_K / 2 + 10, m = 16, logoZone = W * .24;
    const maxW = W - m - logoZone;
    let f = 180, w = 0, cap = 0;
    for (; f > 30; f -= 2) {
      x.font = `400 ${f}px Anton, Oswald, sans-serif`;
      const mt = x.measureText(word); w = mt.width; cap = mt.actualBoundingBoxAscent;
      if (w > maxW) continue;
      if (side === 'away') { const bot = m + cap; if (bot <= H / 2 - vsR && bot <= seamY(m + w) - 12) break; }
      else { const top = H - m - cap; if (top >= H / 2 + vsR && top >= seamY(W - m - w) + 12) break; }
    }
    const bx = side === 'away' ? m : W - m - w, by = side === 'away' ? m + cap : H - m;
    // the word on its own layer so the wear only bites the ink
    const c = document.createElement('canvas'); c.width = Math.round(W * K); c.height = Math.round(H * K);
    const q = c.getContext('2d'); q.setTransform(K, 0, 0, K, 0, 0); q.font = x.font; q.textBaseline = 'alphabetic';
    q.fillStyle = I.word; q.fillText(word, bx, by);
    q.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < w * cap / 42; i++) { q.globalAlpha = .3 + r() * .55; const s = .4 + r() * .9; q.fillRect(bx + r() * w, by - cap + r() * cap, s, s); }
    for (let i = 0; i < 10; i++) { q.globalAlpha = .06 + r() * .14; q.fillRect(bx, by - cap + r() * cap, w, .6 + r() * 1.2); }   // screen drag lines
    q.globalAlpha = 1; q.globalCompositeOperation = 'source-over';
    // misregistered pass: the same screen, a second ink, 3 px down right, under the main pass
    const c2 = document.createElement('canvas'); c2.width = c.width; c2.height = c.height; const q2 = c2.getContext('2d');
    q2.drawImage(c, 0, 0); q2.globalCompositeOperation = 'source-in'; q2.fillStyle = I.mis; q2.fillRect(0, 0, c2.width, c2.height);
    x.save(); x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = .7; x.drawImage(c2, 2.6 * K, 2.2 * K); x.globalAlpha = .96; x.drawImage(c, 0, 0); x.restore();
    return { top: by - cap, bot: by, l: bx, r: bx + w };
  }

  /* the VS art for sticker.js: a scalloped gold seal (team neutral), a printed ink ring, VS in near black Anton.
     sticker.js cuts the white vinyl border round it and adds the thickness, the contact shadow and the gloss */
  function vsArt() {
    const N = 320, c = document.createElement('canvas'); c.width = c.height = N; const x = c.getContext('2d'), C = N / 2;
    const scal = (R, a, n) => { x.beginPath(); for (let i = 0; i <= 720; i++) { const t = i / 720 * 6.283, rr = R + a * Math.cos(n * t); x.lineTo(C + rr * Math.cos(t), C + rr * Math.sin(t)); } x.closePath(); };
    scal(C * .93, C * .06, 18);
    const g = x.createRadialGradient(N * .36, N * .3, 0, C, C, C);
    g.addColorStop(0, '#ffe39a'); g.addColorStop(.45, '#f0bd4f'); g.addColorStop(1, '#c48a26'); x.fillStyle = g; x.fill();
    scal(C * .76, C * .035, 18); x.strokeStyle = 'rgba(36,29,23,.85)'; x.lineWidth = N * .016; x.stroke();
    x.beginPath(); x.arc(C, C, C * .66, 0, 6.283); x.strokeStyle = 'rgba(36,29,23,.5)'; x.lineWidth = N * .007; x.stroke();
    x.fillStyle = '#241d17'; x.textAlign = 'center'; x.font = `400 ${Math.round(N * .4)}px Anton, Oswald, sans-serif`;
    x.save(); x.translate(C, C); x.transform(1, 0, -.12, 1, 0, 0); x.rotate(-.05); x.fillText('VS', 5, N * .14); x.restore();
    return c.toDataURL();
  }

  function mount(el, ctx) {
    css();
    const still = !!(ctx.STATIC || RM());
    const D = window.VS_DATA.pick(ctx.team), nfl = D.league === 'NFL';
    const T = k => Object.assign({ key: k }, ctx.teams[k]);
    const away = T(D.away), home = T(D.home);
    const loser = D.final[D.away] < D.final[D.home] ? 'away' : 'home';
    const winT = loser === 'away' ? home : away;
    const root = div(`${P} kr-on-paper${still ? ' still' : ''}`);
    const look = t => KRLabel.look(t);
    root.style.setProperty('--away', away.primary); root.style.setProperty('--home', home.primary);
    root.style.setProperty('--sk', look(winT).ink);
    el.appendChild(root);
    const L = life(still);

    // ---- the poster: two sheets ----
    const post = div(`${P}-post`);
    const mk = side => { const sh = div(`${P}-sh ${side}`), dm = div(`${P}-dim`), cv = {};
      ['base', 'score', 'top'].forEach(k => { cv[k] = document.createElement('canvas'); cv[k].className = `${P}-${k}`; dm.appendChild(cv[k]); });
      sh.appendChild(dm); post.appendChild(sh); return { sh, dm, cv }; };
    const A = mk('away'), H = mk('home');
    const vsPin = div(`${P}-pin ${P}-vs`); post.appendChild(vsPin);
    root.appendChild(post);

    // ---- the info strip ----
    const fav = ctx.teams[D.line.fav];
    const cols = D.cols || (nfl ? [['Rec', s => s.record], ['PPG', s => s.ppg], ['Allowed', s => s.papg]] : [['AP rank', s => 'No. ' + s.rank], ['2024 rec', s => s.record]]);
    const row = (t, side) => `<div class="ab r-${side}" style="--c:${t.primary}"><i></i>${esc(t.short)}</div>` +
      cols.map(([, f]) => `<div class="v r-${side}">${esc(f(D.side[t.key]))}</div>`).join('') + '<div></div>';
    const strip = div(`${P}-strip ${P}-stock ${P}-edge`, `
      <div class="${P}-meta"><span>${esc(D.week)}</span><i>·</i><span>${esc(D.day)}</span><i>·</i><span>${esc(D.date)}</span></div>
      ${D.meta2 != null ? `<div class="${P}-meta"><b>${esc(D.meta2)}</b></div>` : `<div class="${P}-meta"><span>${esc(D.venue)}</span><i>·</i><b>${esc(fav.short)} ${esc(D.line.spread)}</b>${D.line.total ? `<i>·</i><span>O/U ${esc(D.line.total)}</span>` : ''}</div>`}
      <div class="${P}-tbl" style="--cols:${nfl ? '78px 1fr 1fr 1.3fr 112px' : '92px 1fr 1fr 112px'}">
        <div class="h l">${nfl ? '2024' : ''}</div>${cols.map(([h]) => `<div class="h">${h}</div>`).join('')}<div></div>
        ${row(away, 'away')}${row(home, 'home')}
        <div class="${P}-stamp" aria-label="Final: ${esc(away.short)} ${D.final[away.key]}, ${esc(home.short)} ${D.final[home.key]}">
          <span class="f">${esc(D.stampWord || 'Final')}</span><span class="n${loser === 'away' ? ' lo' : ''}">${D.final[away.key]}</span><span class="n${loser === 'home' ? ' lo' : ''}">${D.final[home.key]}</span></div>
      </div>
      <span class="${P}-tp" style="left:-18px;top:-12px;transform:rotate(-34deg)"></span><span class="${P}-tp" style="right:-18px;top:-12px;transform:rotate(32deg)"></span>`);
    strip.setAttribute('aria-label', `${D.week}, ${D.day} ${D.date}, ${D.venue}. ${away.name} at ${home.name}. Line: ${fav.short} ${D.line.spread}.`);
    root.appendChild(strip);
    const stamp = strip.querySelector(`.${P}-stamp`), tapes = strip.querySelectorAll(`.${P}-tp`);

    // ---- draw the sheets (after layout; again once Anton is in) and place the stickers ----
    let geo = null, stA = null, stH = null, stV = null;
    const pinA = div(`${P}-pin`), pinH = div(`${P}-pin`);
    A.sh.appendChild(pinA); H.sh.appendChild(pinH);
    const draw = () => {
      const W = post.clientWidth, Hh = post.clientHeight; if (!W || !Hh) return;
      geo = drawSheet(A.cv, W, Hh, 'away', away, 11, D.final[away.key]); drawSheet(H.cv, W, Hh, 'home', home, 29, D.final[home.key]);
      geo.W = W; geo.H = Hh;
      const cx = W * .115, s = geo.seamY;
      pinA.style.left = (W - cx) + 'px'; pinA.style.top = (s(W - cx) / 2) + 'px';
      pinH.style.left = cx + 'px'; pinH.style.top = (Hh - (Hh - s(cx)) / 2) + 'px';
      vsPin.style.left = (W / 2) + 'px'; vsPin.style.top = (Hh / 2) + 'px';
    };
    draw();
    const fontsIn = document.fonts ? document.fonts.load('400 100px Anton').catch(() => {}) : Promise.resolve();
    fontsIn.then(() => { if (root.isConnected) draw(); });
    const logoSize = () => geo ? Math.round(Math.min(geo.W * .17, geo.H * .3)) : 84;
    if (window.sticker) {
      const big = logoSize();
      stA = window.sticker(ctx.img + away.logo, { shape: 'die-cut', finish: 'vinyl', size: big, border: 6, tilt: 6, x: 0, y: 0 });
      stH = window.sticker(ctx.img + home.logo, { shape: 'die-cut', finish: 'vinyl', size: big, border: 6, tilt: -7, x: 0, y: 0 });
      pinA.appendChild(stA); pinH.appendChild(stH);
      L.shine(stA, { material: 'vinyl', seed: 31 }); L.shine(stH, { material: 'vinyl', seed: 47 });
      fontsIn.then(() => {
        if (!root.isConnected) return;
        stV = window.sticker(vsArt(), { shape: 'die-cut', finish: 'vinyl', size: Math.round(Math.min(geo ? geo.W : 500, geo ? geo.H : 300) * VS_K), border: 8, tilt: -11, wear: .12, x: 0, y: 0 });
        vsPin.appendChild(stV); L.shine(stV, { material: 'gold', seed: 63 });
      });
    }

    // ---- motion ----
    const winSide = () => loser === 'away' ? 'home' : 'away';
    const setFinal = on => { root.classList.toggle('final', on); root.classList.toggle('lost-' + loser, on); };
    function play() {
      setFinal(false);
      if (still) { setFinal(true); return; }
      const W = geo ? geo.W : 540, Hh = geo ? geo.H : 290;
      const y0 = SEAM[0] * Hh, y1 = SEAM[1] * Hh, Ln = Math.hypot(W, y1 - y0), nx = (y1 - y0) / Ln, ny = -W / Ln;
      const dist = Hh * .62;
      // HERO: both sheets travel in along the seam's normal on a slight arc, meet, bump 4 percent past, settle
      const slide = (e, sg, d) => L.anim(e, [
        { transform: `translate(${(nx * dist + 12 * sg) * sg}px,${ny * dist * sg}px) rotate(${-2.2 * sg}deg)`, opacity: 0, easing: 'cubic-bezier(.16,.6,.3,1)' },
        { transform: `translate(${(nx * dist * .35 + 6 * sg) * sg}px,${ny * dist * .35 * sg}px) rotate(${-.8 * sg}deg)`, opacity: 1, offset: .42, easing: 'cubic-bezier(.3,.5,.45,1)' },
        { transform: `translate(${-nx * dist * .04 * sg}px,${-ny * dist * .04 * sg}px) rotate(${.2 * sg}deg)`, opacity: 1, offset: .8, easing: 'cubic-bezier(.4,0,.4,1)' },
        { transform: 'none', opacity: 1 }], { duration: 640, delay: d, fill: 'backwards' });
      slide(A.sh, 1, 0); slide(H.sh, -1, 30);
      // the poster takes the hit as they meet: a 1.5 px jolt
      L.anim(post, [{ transform: 'none' }, { transform: 'none', offset: .5 }, { transform: 'translate(1.5px,1px)', offset: .62 }, { transform: 'none' }], { duration: 760, easing: 'ease-out' });
      // VS slaps into the tear 90 ms after contact (sticker: 17 percent squash, springs back)
      L.anim(vsPin, [
        { opacity: 0, transform: 'translate(-12px,-20px) rotate(-24deg) scale(1.5)', filter: `drop-shadow(10px 18px 10px rgb(${SH}/.35))`, easing: 'cubic-bezier(.5,0,.9,.6)' },
        { opacity: 1, transform: 'rotate(3deg) scale(.83)', filter: `drop-shadow(0 0 0 rgb(${SH}/0))`, offset: .45, easing: 'cubic-bezier(.2,.7,.3,1)' },
        { opacity: 1, transform: 'rotate(-1deg) scale(1.06)', offset: .72, easing: 'cubic-bezier(.4,0,.4,1)' },
        { opacity: 1, transform: 'none' }], { duration: 460, delay: 600, fill: 'backwards' });
      // the info strip drops in under it (paper, 4 percent), its tape trails by 110 ms
      L.anim(strip, [
        { opacity: 0, transform: 'translate(10px,40px) rotate(1.6deg)', easing: 'cubic-bezier(.2,.6,.35,1)' },
        { opacity: 1, transform: 'translate(2px,-4px) rotate(-.6deg)', offset: .6, easing: 'cubic-bezier(.4,0,.5,1)' },
        { opacity: 1, transform: 'rotate(-.35deg)' }], { duration: 440, delay: 1060, fill: 'backwards' });
      tapes.forEach((t, n) => L.anim(t, [{ opacity: 0, transform: t.style.transform + ' translate(-6px,-10px) scale(1.25)' }, { opacity: 1, transform: t.style.transform }],
        { duration: 220, delay: 1240 + n * 80, easing: 'cubic-bezier(.3,.7,.4,1)', fill: 'backwards' }));
      // FINAL after the hold: the rubber stamp comes down hard, a tiny overshoot, the loser dims
      L.at(3000, () => {
        setFinal(true);
        [[winSide(), 0], [loser, 110]].forEach(([sd, d]) => L.anim((sd === 'away' ? A : H).cv.score, [
          { opacity: 0, transform: 'scale(1.05)', easing: 'cubic-bezier(.2,.7,.3,1)' }, { opacity: 1, transform: 'scale(.99)', offset: .7 }, { opacity: 1, transform: 'none' }],
          { duration: 520, delay: d, fill: 'backwards' }));
        L.anim(stamp, [
          { opacity: 0, transform: 'translate(-4px,-14px) rotate(-9deg) scale(1.3)', easing: 'cubic-bezier(.55,0,.9,.5)' },
          { opacity: .95, transform: 'rotate(-3.5deg) scale(.96)', offset: .5, easing: 'cubic-bezier(.2,.7,.3,1)' },
          { opacity: .9, transform: 'rotate(-4deg) scale(1.02)', offset: .75 },
          { opacity: .9, transform: 'rotate(-4deg)' }], { duration: 300, delay: 380, fill: 'backwards' });
      });
    }
    play();
    return {
      replay() { L.clear(); play(); },
      destroy() { L.kill(); root.remove(); },
    };
  }

  GD.vsOpts.push({
    letter: 'C', name: 'Torn split poster',
    how: 'Two team sheets meet on a torn seam, VS in the tear, then the final stamps in.',
    mount,
  });
})();
