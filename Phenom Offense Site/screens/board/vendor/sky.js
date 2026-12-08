/* sky.js: the Scheme Kings TV network's living night sky (Phenom Offense Site net.js, drawSky + drawStars), as a
   ground behind the board. Same base night, milky way drifting, aurora in the team colours, three searchlights,
   a shooting star now and then, twinkling stars. No camera roll here: the board's wall is the thing that moves.
   netSky(skyCanvas, starsCanvas, {c1, c3, still}) draws at 1920x1080 and keeps it alive (still: one frame). */
(function (root) {
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v, eOut = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
  const mk2 = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hash1 = n => { let v = Math.imul((n | 0) ^ 0x9e3779b9, 2654435761); v ^= v >>> 15; return ((v >>> 0) % 10000) / 10000; };

  function netSky(skyEl, starsEl, o = {}) {
    const SC1 = o.c1 || '#702e3e', SC2 = o.c3 || '#c2c5c8';
    skyEl.width = starsEl.width = 1920; skyEl.height = starsEl.height = 1080;
    const c = skyEl.getContext('2d'), s2 = starsEl.getContext('2d');
    const BASE = (() => { const cv = mk2(1920, 1080), x = cv.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1080);
      g.addColorStop(0, '#03061a'); g.addColorStop(.5, '#0a1636'); g.addColorStop(.84, '#17264c'); g.addColorStop(1, '#2c2a3c');
      x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
      const low = x.createRadialGradient(960, 1200, 60, 960, 1200, 820); low.addColorStop(0, `rgba(${rgbOf(SC1)},.30)`); low.addColorStop(1, `rgba(${rgbOf(SC1)},0)`);
      x.fillStyle = low; x.fillRect(0, 0, 1920, 1080); return cv; })();
    const NEB = (() => { const W = 2600, H = 900, cv = mk2(W, H), x = cv.getContext('2d'), r = rng(31);
      const cols = ['120,90,200', '70,140,210', '200,120,190', rgbOf(SC1), '230,200,150'];
      for (let i = 0; i < 420; i++) { const u = r(), px = u * W, py = H / 2 + (r() - .5) * H * .55 * (1 - Math.abs(u - .5)) + Math.sin(u * 7) * 60, rad = 40 + r() * 170;
        const g = x.createRadialGradient(px, py, 0, px, py, rad), cc = cols[Math.floor(r() * cols.length)];
        g.addColorStop(0, `rgba(${cc},${(.035 + r() * .05).toFixed(3)})`); g.addColorStop(1, `rgba(${cc},0)`); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
      x.globalCompositeOperation = 'destination-out';
      for (let i = 0; i < 70; i++) { const px = r() * W, py = H / 2 + (r() - .5) * 140, rad = 30 + r() * 90, g = x.createRadialGradient(px, py, 0, px, py, rad);
        g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
      x.globalCompositeOperation = 'source-over';
      for (let i = 0; i < 900; i++) { const u = r(), px = u * W, py = H / 2 + (r() - .5) * H * .5 * (1 - Math.abs(u - .5)); x.fillStyle = `rgba(235,240,255,${(.2 + r() * .5).toFixed(2)})`; x.fillRect(px, py, r() < .9 ? 1 : 2, 1); }
      return cv; })();
    function drawSky(h) {
      c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(BASE, 0, 0);
      c.save(); c.translate(960, 430); c.rotate(-17 * Math.PI / 180); c.globalAlpha = .9;
      const dx = -1300 + ((h * 7) % 400) - 200; c.drawImage(NEB, dx, -450); c.drawImage(NEB, dx - 2600, -450); c.restore(); c.globalAlpha = 1;
      c.globalCompositeOperation = 'lighter';
      [[SC1, .2, 0, 640], [SC2, .11, 2.1, 700], [SC1, .12, 4.2, 600]].forEach(([col, al, ph, base]) => {
        const rgb = rgbOf(col); c.beginPath(); c.moveTo(-20, 1080);
        for (let x = -20; x <= 1940; x += 24) { const y = base + 70 * Math.sin(x / 260 + h * .35 + ph) + 40 * Math.sin(x / 97 - h * .6 + ph * 2) + 26 * Math.sin(x / 41 + h * 1.1); c.lineTo(x, y); }
        c.lineTo(1940, 1080); c.closePath(); const g = c.createLinearGradient(0, base - 120, 0, 1080);
        g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.18, `rgba(${rgb},${al})`); g.addColorStop(.55, `rgba(${rgb},${(al * .35).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
        c.fillStyle = g; c.fill(); });
      [[260, .21, 0, 16], [1010, .15, 2.4, 11], [1700, .18, 4.4, 18]].forEach(([bx, sp, ph, sw]) => {
        const a = (-90 + sw * Math.sin(h * sp + ph) + (bx - 960) / 60) * Math.PI / 180, L = 1500, half = 3.4 * Math.PI / 180;
        const g = c.createLinearGradient(bx, 1120, bx + Math.cos(a) * L, 1120 + Math.sin(a) * L); g.addColorStop(0, 'rgba(255,246,220,.13)'); g.addColorStop(.6, 'rgba(255,246,220,.04)'); g.addColorStop(1, 'rgba(255,246,220,0)');
        c.fillStyle = g; c.beginPath(); c.moveTo(bx - 8, 1120); c.lineTo(bx + Math.cos(a - half) * L, 1120 + Math.sin(a - half) * L); c.lineTo(bx + Math.cos(a + half) * L, 1120 + Math.sin(a + half) * L); c.lineTo(bx + 8, 1120); c.fill(); });
      [[3.9, 0], [6.7, 1.9]].forEach(([per, off], slot) => {
        const u = (h + off) / per, n = Math.floor(u), f = (u - n) * per; if (f > .75) return;
        const sx = 200 + hash1(n * 7 + slot) * 1500, sy = 40 + hash1(n * 13 + slot + 5) * 380, ang = (150 + hash1(n * 3 + slot) * 30) * Math.PI / 180, len = 520;
        const k = eOut(f / .75), hx2 = sx + Math.cos(ang) * len * k, hy2 = sy + Math.sin(ang) * len * k, tail = 170 * Math.sin(Math.PI * k), al = Math.sin(Math.PI * k);
        const g = c.createLinearGradient(hx2, hy2, hx2 - Math.cos(ang) * tail, hy2 - Math.sin(ang) * tail); g.addColorStop(0, `rgba(255,252,240,${(.95 * al).toFixed(3)})`); g.addColorStop(1, 'rgba(255,252,240,0)');
        c.strokeStyle = g; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx2, hy2); c.lineTo(hx2 - Math.cos(ang) * tail, hy2 - Math.sin(ang) * tail); c.stroke(); });
      c.globalCompositeOperation = 'source-over';
    }
    const STARS = (() => { const r = rng(5), out = [];
      for (let i = 0; i < 700; i++) { const z = r() < .7 ? 0 : r() < .7 ? 1 : 2;
        out.push({ x: r() * 1920, y: r() * 1080, z, s: [.7, 1.1, 1.7][z] * (.7 + r() * .6), a: [.45, .7, .95][z] * (.6 + r() * .4), tw: r() * 6.28, sp: .4 + r() * 1.3, warm: r() < .12 }); }
      return out; })();
    function drawStars(now, still) {
      s2.clearRect(0, 0, 1920, 1080);
      let col = '';   // one colour per star kind, strength as globalAlpha (the speed check 2026-12-08)
      STARS.forEach(s => { let a = s.a; if (!still) a *= .72 + .28 * Math.sin(now / 1000 * s.sp + s.tw);
        const want = s.warm ? 'rgb(255,226,180)' : 'rgb(230,238,255)'; if (want !== col) { col = want; s2.fillStyle = col; }
        s2.globalAlpha = a; s2.beginPath(); s2.arc(s.x, s.y, s.s, 0, 7); s2.fill(); });
      s2.globalAlpha = 1;
    }
    if (o.still) { drawSky(2.2); drawStars(0, true); return; }
    let last = 0;
    const loop = now => { if (now - last > 33) { last = now; drawSky(now / 1000); drawStars(now, false); } requestAnimationFrame(loop); };
    requestAnimationFrame(loop);
  }
  root.netSky = netSky;
})(window);
