/* cork.js: a cork board ground drawn in code (no texture files).
   cork(canvas, {w, h, seed, tone}) paints agglomerated cork as a small height field:
   - granules: cellular noise on domain warped coordinates (so no straight polygon edges), two sizes packed together,
     each granule a rounded dome that falls off smoothly into a darker gap between granules
   - tone: every granule has its own shade, a few much lighter or darker, plus a soft large scale mottle
   - relief: the height field is lit from the upper left, gently, and the result is softened with a 0.7 px blur
   - fine speckle and a few deep pits, then a soft studio light falloff.
   tone: base colour of the cork, default a warm tan. */
(function (root) {
  function hash(x, y, s) { let h = (x * 374761393 + y * 668265263 + s * 1442695041) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.slice(0, 2), 16), parseInt(c.slice(2, 4), 16), parseInt(c.slice(4, 6), 16)]; }
  const sstep = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  function vnoise(x, y, s) {   // smooth value noise
    const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = hash(xi, yi, s), b = hash(xi + 1, yi, s), c = hash(xi, yi + 1, s), d = hash(xi + 1, yi + 1, s);
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }

  function cork(canvas, o = {}) {
    const W = o.w || 1920, H = o.h || 1080, seed = o.seed || 7, base = hex(o.tone || '#cba674');
    canvas.width = W; canvas.height = H;
    const ctx = canvas.getContext('2d');
    // granule layers: cell size in px, jitter seed
    const layers = [{ c: 8.5, s: seed }, { c: 3.8, s: seed + 17 }].map(L => {
      const gw = Math.ceil(W / L.c) + 4, gh = Math.ceil(H / L.c) + 4, n = gw * gh;
      const px = new Float32Array(n), py = new Float32Array(n), tv = new Float32Array(n), sz = new Float32Array(n);
      for (let j = 0; j < gh; j++) for (let i = 0; i < gw; i++) {
        const k = j * gw + i;
        px[k] = (i - 2 + .1 + hash(i, j, L.s) * .8) * L.c; py[k] = (j - 2 + .1 + hash(i, j, L.s + 3) * .8) * L.c;
        const r = hash(i, j, L.s + 5);
        tv[k] = r < .05 ? -1.1 : r < .14 ? -.5 : r > .985 ? .6 : r > .93 ? .3 : (r - .5) * .6;   // a few dark and light granules
        sz[k] = .75 + hash(i, j, L.s + 7) * .5;                                                   // granule size varies
      }
      return { ...L, gw, gh, px, py, tv, sz };
    });
    const Hf = new Float32Array(W * H), Tf = new Float32Array(W * H);
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      // domain warp: bends cell borders into irregular rounded outlines
      const wx = x + (vnoise(x / 5.5, y / 5.5, seed + 31) - .5) * 5.2, wy = y + (vnoise(x / 5.5, y / 5.5, seed + 37) - .5) * 5.2;
      let hBest = 0, tBest = 0;
      for (let li = 0; li < 2; li++) {
        const L = layers[li], ci = Math.floor(wx / L.c) + 2, cj = Math.floor(wy / L.c) + 2;
        let f1 = 1e9, f2 = 1e9, t = 0, s1 = 1;
        for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) {
          const k = (cj + dj) * L.gw + (ci + di); const dx = L.px[k] - wx, dy = L.py[k] - wy, dd = (dx * dx + dy * dy) / (L.sz[k] * L.sz[k]);
          if (dd < f1) { f2 = f1; f1 = dd; t = L.tv[k]; s1 = L.sz[k]; } else if (dd < f2) f2 = dd;
        }
        const e = Math.sqrt(f2) - Math.sqrt(f1);                    // distance to the gap
        const body = sstep(0, .36 * L.c, e);                          // rounded fall off, no hard edge
        const dome = body * (1 - .35 * Math.min(1, Math.sqrt(f1) / L.c));
        const h = li === 0 ? dome : dome * .82;                        // small granules sit a little lower, filling the gaps
        if (h > hBest) { hBest = h; tBest = t; }
      }
      const i = y * W + x; Hf[i] = hBest; Tf[i] = tBest;
    }
    const img = ctx.createImageData(W, H), d = img.data;
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const hx = Hf[i + (x < W - 1 ? 1 : 0)] - Hf[i - (x > 0 ? 1 : 0)], hy = Hf[i + (y < H - 1 ? W : 0)] - Hf[i - (y > 0 ? W : 0)];
      const lit = 1 + (-hx * .7 - hy * .7) * .13;                     // light from the upper left
      const mott = .93 + vnoise(x / 140, y / 140, seed + 51) * .1 + vnoise(x / 38, y / 38, seed + 53) * .05;
      const spk = hash(x, y, seed + 99);
      const h = Hf[i], t = Tf[i];
      let lum = (.86 + .15 * h) * lit * mott * (1 + t * .11 * h) + (spk - .5) * .04;
      if (spk > .993 && h < .35) lum *= .55;                          // deep pits sit in the gaps
      const gap = 1 - h;                                             // gaps go a warmer, redder brown
      const o4 = i * 4;
      d[o4] = Math.max(0, Math.min(255, base[0] * lum + gap * 2));
      d[o4 + 1] = Math.max(0, Math.min(255, base[1] * lum - gap * 3));
      d[o4 + 2] = Math.max(0, Math.min(255, base[2] * lum - gap * 6 - t * 2));
      d[o4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    // a slight blur takes the crisp edge off the granules (cork photographs soft, it should sit back behind the pieces)
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H; tmp.getContext('2d').drawImage(canvas, 0, 0);
    ctx.filter = 'blur(0.7px)'; ctx.drawImage(tmp, 0, 0); ctx.filter = 'none';
    // soft studio light: brighter upper left, falloff to the corners
    const g = ctx.createRadialGradient(W * .42, H * .34, 80, W * .5, H * .5, W * .78);
    g.addColorStop(0, 'rgba(255,236,200,.10)'); g.addColorStop(.6, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,18,0,.34)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
    return canvas;
  }
  root.cork = cork;
})(window);
