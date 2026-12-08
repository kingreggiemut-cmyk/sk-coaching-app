/* shine.js: light that never moves in lockstep (his rule, 2026-12-04: shimmer all at the same speed, all tied to the
   mouse the same way, is too uniform).
   KRShine.add(el, { material, seed }) -> { remove() }
     Sets --lx / --ly (0..1, where the lamp hits) and --shine (0..1 strength) on el. Anything inside that reads --lx/--ly
     (sticker.js gloss and holo, the Varsity card sheen, our own gradients) follows it.
     - each object trails the pointer on its own spring (stiffness and damping from the seed and the material)
     - each object has its own angle bias and rest spot, so a row of them never lines up
     - when the pointer rests, one glint at a time sweeps across one random object, at random gaps
     material: 'vinyl' (soft, broad, quick), 'matte' (barely), 'foil' (sharp, quick), 'holo' (slow, wide), 'gold' (slowest), 'card'
   KRShine.glint(el) sweeps one object now. KRShine.still(true) parks everything at rest (for still shots). */
(function (root) {
  const MAT = {
    vinyl: { k: [55, 80], d: [9, 12], span: .9, sweep: [850, 1100], str: .8 },
    matte: { k: [30, 45], d: [8, 10], span: .5, sweep: [1300, 1600], str: .35 },
    foil:  { k: [90, 130], d: [10, 14], span: 1.1, sweep: [520, 700], str: 1 },
    holo:  { k: [22, 34], d: [6.5, 8.5], span: 1.25, sweep: [1300, 1700], str: .9 },
    gold:  { k: [16, 24], d: [6, 7.5], span: .8, sweep: [1600, 2100], str: .85 },
    card:  { k: [35, 55], d: [7.5, 10], span: 1, sweep: [1000, 1300], str: .8 },
  };
  const items = new Set();
  let px = null, py = null, lastMove = 0, nextGlint = 0, glinting = null, raf = 0, last = 0, STILL = false;
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  const lerp = (a, b, t) => a + (b - a) * t;
  let auto = 1;

  function add(el, o = {}) {
    const m = MAT[o.material] || MAT.vinyl, r = rng(o.seed ?? (auto++ * 97 + 13));
    const it = { el, m, x: 0, y: 0, vx: 0, vy: 0,
      k: lerp(m.k[0], m.k[1], r()), d: lerp(m.d[0], m.d[1], r()),
      bx: (r() - .5) * .24, by: (r() - .5) * .2,          // angle bias: each one catches the lamp a little differently
      rx: .3 + r() * .2, ry: .22 + r() * .16,              // rest spot (lamp upper left)
      sweepMs: lerp(m.sweep[0], m.sweep[1], r()), g: null };
    it.x = it.rx; it.y = it.ry;
    el.style.setProperty('--lx', it.x.toFixed(3)); el.style.setProperty('--ly', it.y.toFixed(3));
    el.style.setProperty('--shine', (m.str * .55).toFixed(2));
    items.add(it); start();
    return { remove() { items.delete(it); if (glinting === it) glinting = null; } };
  }

  function target(it) {
    if (px == null || performance.now() - lastMove > 2500) return [it.rx, it.ry];
    const b = it.el.getBoundingClientRect(); if (!b.width) return [it.rx, it.ry];
    // pointer relative to this object, squashed so far pointers still nudge it but never pin it to an edge
    const nx = (px - b.left) / b.width - .5, ny = (py - b.top) / b.height - .5;
    const sq = v => Math.tanh(v * 1.1) * .5 * it.m.span;
    return [.5 + sq(nx) + it.bx, .5 + sq(ny) + it.by];
  }

  function tick(now) {
    raf = 0;
    const dt = Math.min(.05, (now - (last || now)) / 1000); last = now;
    if (STILL || RM()) { items.forEach(it => { it.el.style.setProperty('--lx', it.rx); it.el.style.setProperty('--ly', it.ry); }); return; }
    // one glint at a time, only while the pointer rests, at random gaps
    if (!glinting && now > nextGlint && now - lastMove > 1400 && items.size && !(window.__krGlint > now)) {
      const vis = [...items].filter(it => { const b = it.el.getBoundingClientRect(); return b.width && b.bottom > 0 && b.top < innerHeight; });
      if (vis.length) { glinting = vis[Math.floor(Math.random() * vis.length)]; glinting.g = now; window.__krGlint = now + glinting.sweepMs; }  // the lock is shared with tilt.js and logo-fx.js
      nextGlint = now + 2600 + Math.random() * 4200;
    }
    let busy = false;
    items.forEach(it => {
      if (!it.el.isConnected) { items.delete(it); if (glinting === it) glinting = null; return; }
      let [tx, ty] = target(it), s = it.m.str * .55;
      if (it.g != null) {   // the glint: the hot spot travels across, eased in and out, with a brief strength bump
        const p = (now - it.g) / it.sweepMs;
        if (p >= 1) { it.g = null; if (glinting === it) glinting = null; }
        else { const e = p * p * (3 - 2 * p); tx = -.25 + 1.5 * e; ty = it.ry + (e - .5) * .25; it.x = tx; it.y = ty; it.vx = it.vy = 0; s = it.m.str * (.55 + .45 * Math.sin(Math.PI * p)); }
      }
      if (it.g == null) {   // spring toward the target: each object at its own stiffness, so they arrive at different times
        it.vx += (it.k * (tx - it.x) - it.d * it.vx) * dt; it.vy += (it.k * (ty - it.y) - it.d * it.vy) * dt;
        it.x += it.vx * dt; it.y += it.vy * dt;
      }
      if (it.g != null || Math.abs(it.vx) + Math.abs(it.vy) > 2e-4 || Math.abs(tx - it.x) + Math.abs(ty - it.y) > 2e-3) busy = true;
      const lx = it.x.toFixed(3), ly = it.y.toFixed(3), sh = s.toFixed(2);   // write only what changed
      if (lx !== it._lx) { it._lx = lx; it.el.style.setProperty('--lx', lx); } if (ly !== it._ly) { it._ly = ly; it.el.style.setProperty('--ly', ly); }
      if (sh !== it._sh) { it._sh = sh; it.el.style.setProperty('--shine', sh); }
    });
    /* at rest the loop sleeps until the pointer moves or the next glint is due (the speed check 2026-12-08) */
    if (busy || glinting) start(); else { last = 0; clearTimeout(wakeT); const n = performance.now(), back = lastMove + 2510 > n ? lastMove + 2510 - n : 1e9;   // the light drifts home 2.5 s after the pointer stops
      wakeT = setTimeout(start, Math.max(60, Math.min(back, nextGlint - n + 1500))); }
  }
  let wakeT = 0;
  function start() { if (!raf && items.size) { clearTimeout(wakeT); raf = requestAnimationFrame(tick); } }
  addEventListener('pointermove', e => { px = e.clientX; py = e.clientY; lastMove = performance.now(); start(); }, { passive: true });

  root.KRShine = {
    add,
    glint(el) { items.forEach(it => { if (it.el === el) { it.g = performance.now(); glinting = it; } }); start(); },
    still(v) { STILL = !!v; last = 0; start(); },
  };
})(window);
