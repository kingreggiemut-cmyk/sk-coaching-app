/* sticker.js: tactile stickers and pin-back buttons, made in code.
   sticker(content, opts) -> HTMLElement (el.ready is a Promise that resolves when the canvases are drawn)
     content  an image URL (a logo PNG with alpha) for die cut; for circle / rounded / button any HTML string (see sticker.badge, sticker.plate)
     opts.shape   'die-cut' | 'circle' | 'rounded' | 'button'
     opts.finish  'vinyl' | 'holo' | 'matte' | 'pin-button'
     opts.peel    false | true | {corner:'br'|'bl'|'tr'|'tl', depth:.3}
     opts.size    die cut: longest side of the logo in px; circle / button: diameter; rounded: width (opts.h for height)
     opts.border  white border in px (die cut default 7% of size)
     opts.wear    0..1 (default 0): fine scratches and scuffs on the vinyl, grime along the cut edge; above .6 one edge also lifts a little
     opts.tilt    degrees; opts.x / opts.y centre on the board
   sticker.attach(stage) turns on the moving light (gloss and holo follow the pointer).

   How the die cut works: the logo alpha is thresholded, then grown by the border with an exact Euclidean distance
   transform (Felzenszwalb and Huttenlocher), grown a little further and shrunk back (a morphological closing, so the
   cut line is smooth and skips small notches like a real plotter), and interior holes are filled. The distance field
   also gives an anti aliased cut edge. The peel folds the outline over a line: the part past the line is reflected
   across it (a 2D mirror transform on the canvas) and painted as the sticker's back. */
(function (root) {
  const K = 2;  // canvas pixels per CSS pixel
  let grain = '';
  function tile(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); return c.toDataURL(); }
  function makeTiles() {
    let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    grain = tile(200, (x, n) => { const im = x.createImageData(n, n), d = im.data;
      for (let i = 0; i < d.length; i += 4) { const v = r() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } x.putImageData(im, 0, 0); });
  }
  const CSS = () => `
.st{position:absolute;transform:translate(-50%,-50%) rotate(var(--tilt,0deg))}
.st>*{position:absolute;left:0;top:0}
.st-body{width:100%;height:100%;
  filter:drop-shadow(0 .6px .4px rgba(40,20,0,.55)) drop-shadow(calc((.5 - var(--lx,.38))*8px + 1px) calc((.5 - var(--ly,.3))*8px + 4px) 5px rgba(40,18,0,.32))}
.st-body>*{position:absolute;left:0;top:0;width:100%;height:100%;-webkit-mask-size:100% 100%;mask-size:100% 100%}
.st-thick{background:linear-gradient(180deg,#d6d0c4,#a89f90);transform:translate(.5px,1.8px)}
.st-face canvas{width:100%;height:100%;display:block}
.st-white{position:absolute;inset:0;background:linear-gradient(160deg,#ffffff,#f3f1ec)}
.st-print{position:absolute;overflow:hidden}
.st-print>*{width:100%;height:100%}
.st-edges{pointer-events:none}
.st-gloss{mix-blend-mode:screen;opacity:.75;background:
  linear-gradient(calc(112deg + (var(--lx,.38) - .5)*70deg),rgba(255,255,255,0) calc(14% + var(--lx,.38)*36%),rgba(255,255,255,.55) calc(22% + var(--lx,.38)*36%),rgba(255,255,255,.08) calc(27% + var(--lx,.38)*36%),rgba(255,255,255,0) calc(34% + var(--lx,.38)*36%),rgba(255,255,255,.22) calc(37% + var(--lx,.38)*36%),rgba(255,255,255,0) calc(41% + var(--lx,.38)*36%)),
  radial-gradient(60% 50% at calc(var(--lx,.38)*100%) calc(var(--ly,.3)*80%),rgba(255,255,255,.22),rgba(255,255,255,0) 70%)}
.st-holo{mix-blend-mode:hard-light;opacity:.62;background:
  repeating-linear-gradient(calc(105deg + (var(--lx,.38) - .5)*90deg),#ff6fa0 0%,#ffb86b 5%,#fff27a 10%,#7dffb0 15%,#6fd0ff 20%,#a58bff 25%,#ff6fa0 30%);
  background-size:260% 260%;background-position:calc(var(--lx,.38)*100%) calc(var(--ly,.3)*100%)}
.st-holo2{mix-blend-mode:overlay;opacity:.5;background:
  repeating-linear-gradient(45deg,rgba(255,255,255,.0) 0 3px,rgba(255,255,255,.55) 3px 4px,rgba(0,0,0,.08) 4px 6px),
  radial-gradient(50% 45% at calc(var(--lx,.38)*100%) calc(var(--ly,.3)*100%),rgba(255,255,255,.9),rgba(255,255,255,0) 70%)}
.st-sparkle{mix-blend-mode:color-dodge;opacity:.35;background-size:200px 200px;filter:contrast(5) brightness(.65)}
.st-matte{mix-blend-mode:multiply;opacity:.16;background-size:200px 200px}
.st-mattewash{background:rgba(255,250,240,.07)}
.st-flap{pointer-events:none;filter:drop-shadow(2px 4px 3px rgba(30,14,0,.42)) drop-shadow(4px 10px 10px rgba(30,14,0,.22))}
/* pin-back button: a domed print rolled over a metal shell */
.shape-button .b-sh{inset:4% -2% -10% 2%;border-radius:50%;background:rgba(30,12,0,.55);filter:blur(calc(var(--d)*.045px));
  transform:translate(calc((.5 - var(--lx,.38))*var(--d)*.08px),calc((.5 - var(--ly,.3))*var(--d)*.08px + var(--d)*.03px))}
.shape-button .b-sh2{inset:1% 1% -3% 1%;border-radius:50%;background:rgba(20,8,0,.6);filter:blur(calc(var(--d)*.012px))}
.shape-button .b-side{width:100%;height:100%;border-radius:50%;transform:translateY(calc(var(--d)*.035px));
  background:linear-gradient(180deg,var(--rim,#222),color-mix(in srgb,var(--rim,#222),black 55%))}
.shape-button .b-dome{width:100%;height:100%;border-radius:50%;overflow:hidden;background:#fff}
.shape-button .b-dome>.p{position:absolute;inset:0}
.shape-button .b-dome>.p>*{width:100%;height:100%}
.shape-button .b-wrap{position:absolute;inset:0;border-radius:50%;
  background:radial-gradient(circle at 50% 50%,rgba(0,0,0,0) 86%,rgba(0,0,0,.16) 93%,rgba(0,0,0,.5) 100%)}
.shape-button .b-shade{position:absolute;inset:0;border-radius:50%;
  background:radial-gradient(circle at calc(var(--lx,.38)*60% + 18%) calc(var(--ly,.3)*60% + 14%),rgba(255,255,255,.18),rgba(255,255,255,0) 42%,rgba(0,0,0,.0) 60%,rgba(0,0,0,.28) 100%)}
.shape-button .b-spec{position:absolute;border-radius:50%;width:42%;height:24%;
  left:calc(var(--lx,.38)*40% + 4%);top:calc(var(--ly,.3)*30% + 5%);transform:rotate(-28deg);
  background:radial-gradient(closest-side,rgba(255,255,255,.85),rgba(255,255,255,.25) 55%,rgba(255,255,255,0));filter:blur(calc(var(--d)*.008px))}
.shape-button .b-win{position:absolute;inset:0;border-radius:50%;mix-blend-mode:screen;
  background:linear-gradient(calc(120deg + (var(--lx,.38) - .5)*60deg),rgba(255,255,255,0) 55%,rgba(255,255,255,.18) 62%,rgba(255,255,255,0) 70%)}
.shape-button .b-edge{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 calc(var(--d)*.01px) calc(var(--d)*.006px) rgba(255,255,255,.35),inset 0 0 0 1px rgba(0,0,0,.35)}
`;
  function injectCSS() { if (document.getElementById('st-css')) return; makeTiles(); const s = document.createElement('style'); s.id = 'st-css'; s.textContent = CSS(); document.head.appendChild(s); }

  /* ---------- exact Euclidean distance transform ---------- */
  const INF = 1e20;
  function edt1(f, n, d, v, z) {
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]);
      while (s <= z[k]) { k--; s = ((f[q] + q * q) - (f[v[k]] + v[k] * v[k])) / (2 * q - 2 * v[k]); }
      k++; v[k] = q; z[k] = s; z[k + 1] = INF;
    }
    k = 0;
    for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) * (q - v[k]) + f[v[k]]; }
  }
  /* returns distance (not squared) from each pixel to the nearest pixel where inside[i] is true */
  function edt(inside, w, h) {
    const g = new Float64Array(w * h); for (let i = 0; i < w * h; i++) g[i] = inside[i] ? 0 : INF;
    const n = Math.max(w, h), f = new Float64Array(n), d = new Float64Array(n), v = new Int32Array(n), z = new Float64Array(n + 1);
    for (let x = 0; x < w; x++) { for (let y = 0; y < h; y++) f[y] = g[y * w + x]; edt1(f, h, d, v, z); for (let y = 0; y < h; y++) g[y * w + x] = d[y]; }
    for (let y = 0; y < h; y++) { for (let x = 0; x < w; x++) f[x] = g[y * w + x]; edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); }
    return g;
  }
  function fillHoles(inside, w, h) {   // flood the outside from the canvas border; anything not reached is a hole
    const out = new Uint8Array(w * h), st = [];
    for (let x = 0; x < w; x++) { st.push(x, (h - 1) * w + x); } for (let y = 0; y < h; y++) { st.push(y * w, y * w + w - 1); }
    while (st.length) { const i = st.pop(); if (out[i] || inside[i]) continue; out[i] = 1; const x = i % w;
      if (x > 0) st.push(i - 1); if (x < w - 1) st.push(i + 1); if (i >= w) st.push(i - w); if (i < w * (h - 1)) st.push(i + w); }
    for (let i = 0; i < w * h; i++) if (!out[i]) inside[i] = 1;
  }

  const load = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });
  const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w * K); c.height = Math.round(h * K); return c; };

  /* die cut outline from the logo alpha */
  function dieCut(img, size, b) {
    const s = size / Math.max(img.width, img.height), lw = img.width * s, lh = img.height * s, c = b * .9, pad = b + c + 3;
    const W = lw + 2 * pad, H = lh + 2 * pad, cv = cnv(W, H), w = cv.width, h = cv.height, x = cv.getContext('2d');
    x.drawImage(img, pad * K, pad * K, lw * K, lh * K);
    const a = x.getImageData(0, 0, w, h).data, ins = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) ins[i] = a[i * 4 + 3] > 110 ? 1 : 0;
    const d1 = edt(ins, w, h), grown = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) grown[i] = d1[i] <= (b + c) * K ? 1 : 0;
    fillHoles(grown, w, h);
    const outside = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) outside[i] = grown[i] ? 0 : 1;
    const d2 = edt(outside, w, h);
    const shape = cnv(W, H), sx = shape.getContext('2d'), im = sx.createImageData(w, h);
    for (let i = 0; i < w * h; i++) { const al = Math.max(0, Math.min(1, d2[i] - c * K + .5)); im.data[i * 4 + 3] = al * 255; }
    sx.putImageData(im, 0, 0);
    return { W, H, shape, logo: { x: pad, y: pad, w: lw, h: lh } };
  }
  function geoShape(kind, W, H, rad) {
    const shape = cnv(W, H), x = shape.getContext('2d'); x.fillStyle = '#000'; x.beginPath();
    if (kind === 'circle') x.arc(W * K / 2, H * K / 2, (Math.min(W, H) / 2 - 1) * K, 0, Math.PI * 2);
    else x.roundRect(K, K, (W - 2) * K, (H - 2) * K, rad * K);
    x.fill(); return shape;
  }

  /* peel: the fold line, the front with the folded part removed, and the flap (the back of the sticker) */
  function peelIt(shape, opt) {
    const w = shape.width, h = shape.height;
    const ang = { br: 45, bl: 135, tr: -45, tl: -135 }[opt.corner || 'br'] + (opt.twist ?? 14);
    const n = [Math.cos(ang * Math.PI / 180), Math.sin(ang * Math.PI / 180)], t = [-n[1], n[0]];
    const a = shape.getContext('2d').getImageData(0, 0, w, h).data;
    let kmax = -INF; for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (a[(y * w + x) * 4 + 3] > 128) kmax = Math.max(kmax, n[0] * x + n[1] * y);
    const depth = (opt.depth || .3) * Math.min(w, h), k = kmax - depth, B = 4 * (w + h);
    const P0 = [n[0] * k, n[1] * k];
    const half = ctx => { ctx.beginPath(); ctx.moveTo(P0[0] + t[0] * B, P0[1] + t[1] * B); ctx.lineTo(P0[0] - t[0] * B, P0[1] - t[1] * B);
      ctx.lineTo(P0[0] - t[0] * B + n[0] * B, P0[1] - t[1] * B + n[1] * B); ctx.lineTo(P0[0] + t[0] * B + n[0] * B, P0[1] + t[1] * B + n[1] * B); ctx.closePath(); };
    const front = document.createElement('canvas'); front.width = w; front.height = h;
    const fx = front.getContext('2d'); fx.drawImage(shape, 0, 0); fx.globalCompositeOperation = 'destination-out'; half(fx); fx.fill();
    const flap = document.createElement('canvas'); flap.width = w; flap.height = h;
    const px = flap.getContext('2d');
    // fold over the line, then foreshorten (a curled flap stands up off the sticker, so it projects shorter than it is)
    const th = Math.atan2(n[1], n[0]), sc = opt.curl ?? .72;
    px.translate(P0[0], P0[1]); px.rotate(th); px.scale(-sc, 1); px.rotate(-th); px.translate(-P0[0], -P0[1]);
    half(px); px.clip(); px.drawImage(shape, 0, 0);
    px.setTransform(1, 0, 0, 1, 0, 0); px.globalCompositeOperation = 'source-in';
    // the back: a pale liner-less vinyl, darker where it bends at the fold, a bright line on the bend, lighter at the tip
    const g = px.createLinearGradient(P0[0], P0[1], P0[0] - n[0] * depth * sc, P0[1] - n[1] * depth * sc);
    g.addColorStop(0, '#a8a196'); g.addColorStop(.08, '#d9d4ca'); g.addColorStop(.22, '#fbfaf7'); g.addColorStop(.4, '#e9e5dd'); g.addColorStop(.8, '#dedad1'); g.addColorStop(.97, '#f4f2ec'); g.addColorStop(1, '#ffffff');
    px.fillStyle = g; px.fillRect(0, 0, w, h);
    // the faint sheen of adhesive across the back
    px.globalCompositeOperation = 'source-atop';
    const g2 = px.createLinearGradient(P0[0] + t[0] * depth, P0[1] + t[1] * depth, P0[0] - t[0] * depth, P0[1] - t[1] * depth);
    g2.addColorStop(0, 'rgba(255,255,255,0)'); g2.addColorStop(.5, 'rgba(255,255,255,.35)'); g2.addColorStop(1, 'rgba(255,255,255,0)');
    px.fillStyle = g2; px.fillRect(0, 0, w, h);
    return { front, flap };
  }

  /* lit rim on the top left of the cut edge, a darker rim bottom right */
  function edges(front) {
    const w = front.width, h = front.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    const rim = (dx, dy, col) => { const t = document.createElement('canvas'); t.width = w; t.height = h; const tx = t.getContext('2d');
      tx.drawImage(front, 0, 0); tx.globalCompositeOperation = 'destination-out'; tx.drawImage(front, dx, dy);
      tx.globalCompositeOperation = 'source-in'; tx.fillStyle = col; tx.fillRect(0, 0, w, h); x.drawImage(t, 0, 0); };
    rim(1.6 * K, 1.8 * K, 'rgba(255,255,255,.95)');
    rim(-1.1 * K, -1.3 * K, 'rgba(60,45,30,.28)');
    return c;
  }

  /* wear: drawn on a canvas the size of the sticker, then kept only inside the front outline */
  function wearCanvas(front, amt, seedIn) {
    const w = front.width, h = front.height, c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d');
    let s = (seedIn * 7919 + 13) >>> 0; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    // grime along the cut edge: the outline minus a blurred copy leaves a soft band just inside the edge, broken up by blotches
    const band = document.createElement('canvas'); band.width = w; band.height = h; const bx = band.getContext('2d');
    bx.drawImage(front, 0, 0); bx.globalCompositeOperation = 'destination-out'; bx.filter = `blur(${7 * K}px)`; bx.drawImage(front, 0, 0);
    bx.filter = 'none'; bx.globalCompositeOperation = 'source-in'; bx.fillStyle = `rgba(96,76,50,${Math.min(1, 1.05 * amt)})`; bx.fillRect(0, 0, w, h);
    bx.globalCompositeOperation = 'destination-in';
    for (let i = 0; i < 70; i++) { const cx = r() * w, cy = r() * h, rr = (16 + r() * 50) * K; const g = bx.createRadialGradient(cx, cy, 0, cx, cy, rr);
      g.addColorStop(0, 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)'); bx.fillStyle = g; bx.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); }
    x.drawImage(band, 0, 0);
    // scuffs: soft hazy patches where the gloss has been rubbed dull
    for (let i = 0; i < Math.round(3 + 5 * amt); i++) { const cx = r() * w, cy = r() * h, rr = (10 + r() * 26) * K;
      const g = x.createRadialGradient(cx, cy, 0, cx, cy, rr); g.addColorStop(0, `rgba(255,255,255,${.10 + .12 * amt})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.save(); x.translate(cx, cy); x.scale(1.8, .7); x.rotate(r()); x.translate(-cx, -cy); x.fillStyle = g; x.fillRect(cx - rr, cy - rr, rr * 2, rr * 2); x.restore(); }
    // fine scratches: hairlines that mostly run one way, light where they catch the light, a few dark
    const dir = r() * Math.PI;
    for (let i = 0; i < Math.round(120 * amt); i++) {
      const cx = r() * w, cy = r() * h, L = (6 + r() * 34) * K, a = dir + (r() - .5) * .7, bend = (r() - .5) * 6 * K;
      x.strokeStyle = r() < .82 ? `rgba(255,255,255,${.35 + r() * .45})` : `rgba(40,30,20,${.15 + r() * .2})`;
      x.lineWidth = (.35 + r() * .45) * K; x.lineCap = 'round'; x.beginPath(); x.moveTo(cx, cy);
      x.quadraticCurveTo(cx + Math.cos(a) * L / 2 - Math.sin(a) * bend, cy + Math.sin(a) * L / 2 + Math.cos(a) * bend, cx + Math.cos(a) * L, cy + Math.sin(a) * L); x.stroke();
    }
    x.globalCompositeOperation = 'destination-in'; x.drawImage(front, 0, 0);
    return c;
  }

  function sticker(content, o = {}) {
    injectCSS();
    const el = document.createElement('div');
    const shape = o.shape || 'die-cut', finish = o.finish || (shape === 'button' ? 'pin-button' : 'vinyl');
    el.className = 'st shape-' + shape + ' fin-' + finish;
    el.style.setProperty('--tilt', (o.tilt || 0) + 'deg');
    if (o.x != null) { el.style.left = o.x + 'px'; el.style.top = o.y + 'px'; }

    if (shape === 'button' || finish === 'pin-button') {
      const D = o.size || 160;
      el.style.width = el.style.height = D + 'px'; el.style.setProperty('--d', D); el.style.setProperty('--rim', o.rim || '#1b1b1f');
      el.innerHTML = `<div class="b-sh" style="width:100%;height:100%"></div><div class="b-sh2" style="width:100%;height:100%"></div><div class="b-side"></div>
        <div class="b-dome"><div class="p">${content}</div><div class="b-wrap"></div><div class="b-shade"></div><div class="b-win"></div><div class="b-spec"></div><div class="b-edge"></div></div>`;
      el.ready = Promise.resolve(el); return el;
    }

    el.ready = (async () => {
      let G, faceCanvas = null;
      if (shape === 'die-cut') {
        const img = await load(typeof content === 'string' ? content : content.img);
        const size = o.size || 240, b = o.border ?? Math.round(size * .07);
        G = dieCut(img, size, b); G.img = img;
        faceCanvas = cnv(G.W, G.H); const fx = faceCanvas.getContext('2d');
        fx.drawImage(G.shape, 0, 0); fx.globalCompositeOperation = 'source-in';
        fx.fillStyle = finish === 'holo' ? '#d7dde4' : '#fdfcf9'; fx.fillRect(0, 0, faceCanvas.width, faceCanvas.height);
        fx.globalCompositeOperation = 'source-over';
        fx.drawImage(img, G.logo.x * K, G.logo.y * K, G.logo.w * K, G.logo.h * K);
      } else {
        const W = o.size || 200, H = shape === 'circle' ? W : (o.h || Math.round(W * .62));
        const rad = shape === 'circle' ? W / 2 : (o.radius ?? Math.min(W, H) * .2);
        G = { W, H, rad, shape: geoShape(shape, W, H, rad) };
      }
      const { W, H } = G;
      el.style.width = W + 'px'; el.style.height = H + 'px';
      let front = G.shape, flap = null;
      const wear = o.wear || 0;
      // a worn sticker with no peel gets one edge lifted a little: a very small, barely curled fold
      const peelOpt = o.peel ? (o.peel === true ? {} : o.peel) : (wear > .6 ? { corner: o.liftCorner || 'tr', depth: .05, curl: .6, twist: 0 } : null);
      if (peelOpt) { const p = peelIt(G.shape, peelOpt); front = p.front; flap = p.flap; }
      if (faceCanvas && flap) { const fx = faceCanvas.getContext('2d'); fx.globalCompositeOperation = 'destination-in'; fx.drawImage(front, 0, 0); }
      const m = front.toDataURL(), mask = `-webkit-mask-image:url(${m});mask-image:url(${m})`;
      let face;
      if (faceCanvas) face = `<div class="st-face" style="${mask}"></div>`;
      else {
        const b = o.border ?? Math.round(Math.min(W, H) * .06);
        face = `<div class="st-face" style="${mask}"><div class="st-white" ${finish === 'holo' ? 'style="background:#d7dde4"' : ''}></div>
          <div class="st-print" style="left:${b}px;top:${b}px;width:${W - 2 * b}px;height:${H - 2 * b}px;border-radius:${Math.max(0, G.rad - b)}px">${content}</div></div>`;
      }
      // the bare film: the white (or silver) border with no ink on it. Holo shows strongest there, as on a real holo sticker
      let bareM = '';
      if (finish === 'holo') {
        const bare = document.createElement('canvas'); bare.width = front.width; bare.height = front.height; const bx = bare.getContext('2d');
        bx.drawImage(front, 0, 0); bx.globalCompositeOperation = 'destination-out';
        if (G.logo) bx.drawImage(G.img, G.logo.x * K, G.logo.y * K, G.logo.w * K, G.logo.h * K);
        else { const b = o.border ?? Math.round(Math.min(W, H) * .06); bx.beginPath(); bx.roundRect(b * K, b * K, (W - 2 * b) * K, (H - 2 * b) * K, Math.max(0, G.rad - b) * K); bx.fill(); }
        const bm = bare.toDataURL(); bareM = `-webkit-mask-image:url(${bm});mask-image:url(${bm})`;
      }
      let fin = '';
      if (finish === 'vinyl') fin = `<div class="st-gloss" style="${mask};opacity:${(.75 * (1 - .35 * wear)).toFixed(2)}"></div>`;
      if (finish === 'holo') fin = `<div class="st-holo" style="${bareM}"></div><div class="st-holo" style="${mask};opacity:.1"></div><div class="st-holo2" style="${bareM}"></div><div class="st-sparkle" style="${bareM};background-image:url(${grain})"></div><div class="st-gloss" style="${mask};opacity:.5"></div>`;
      if (finish === 'matte') fin = `<div class="st-matte" style="${mask};background-image:url(${grain})"></div><div class="st-mattewash" style="${mask}"></div>`;
      el.innerHTML = `<div class="st-body"><div class="st-thick" style="${mask}"></div>${face}${fin}</div>`;
      if (faceCanvas) el.querySelector('.st-face').appendChild(faceCanvas);
      if (wear > 0) { const wc = wearCanvas(front, wear, Math.round((o.x || 1) * 7 + (o.y || 1))); wc.className = 'st-wear'; wc.style.cssText = `width:${W}px;height:${H}px`; el.querySelector('.st-body').appendChild(wc); }
      const ed = edges(front); ed.className = 'st-edges'; ed.style.cssText = `width:${W}px;height:${H}px;opacity:${finish === 'matte' ? .55 : 1}`;
      el.querySelector('.st-body').appendChild(ed);
      if (flap) { flap.className = 'st-flap'; flap.style.cssText = `width:${W}px;height:${H}px`; el.appendChild(flap); }
      return el;
    })();
    return el;
  }

  /* ready made prints for circle / rounded / button */
  let ringN = 0;
  sticker.badge = (t, logo, ring, o = {}) => {
    const id = 'string' + (++ringN), g = o.ground || t.ground || t.primary, ink = o.ink || t.secondary, fg = o.ringInk || '#fff';
    return `<svg viewBox="0 0 200 200" style="display:block">
      <defs><radialGradient id="${id}g" cx="50%" cy="38%" r="70%"><stop offset="0" style="stop-color:color-mix(in srgb,${g},white 14%)"/><stop offset="1" style="stop-color:color-mix(in srgb,${g},black 30%)"/></radialGradient>
      <path id="${id}" d="M100 100 m-77 0 a77 77 0 1 1 154 0 a77 77 0 1 1 -154 0"/></defs>
      <rect width="200" height="200" fill="url(#${id}g)"/>
      <circle cx="100" cy="100" r="88" fill="none" stroke="${ink}" stroke-width="22"/>
      <circle cx="100" cy="100" r="99" fill="none" stroke="color-mix(in srgb,${g},black 20%)" stroke-width="2"/>
      <circle cx="100" cy="100" r="76" fill="none" stroke="${fg}" stroke-width="1.5" opacity=".8"/>
      <text font-family="Graduate, 'Barlow Condensed', sans-serif" font-size="15.5" letter-spacing="2.4" fill="${o.ringText || g}" text-anchor="middle">
        <textPath href="#${id}" startOffset="75%">${ring}</textPath></text>
      <image href="${logo}" x="44" y="50" width="112" height="100" preserveAspectRatio="xMidYMid meet"/>
    </svg>`;
  };
  sticker.plate = (t, logo, word, o = {}) => {
    const g = o.ground || t.ground || t.primary, ink = o.ink || t.secondary;
    return `<div style="position:relative;width:100%;height:100%;background:linear-gradient(170deg,color-mix(in srgb,${g},white 10%),color-mix(in srgb,${g},black 22%));display:flex;align-items:center;gap:6%;padding:0 8%">
      <img src="${logo}" style="height:66%;width:34%;object-fit:contain;filter:drop-shadow(0 2px 2px rgba(0,0,0,.3))">
      <div style="font:400 ${o.fs || 34}px/0.95 Graduate,serif;color:${ink};letter-spacing:.02em;text-shadow:0 2px 0 rgba(0,0,0,.25)">${word}</div>
      <div style="position:absolute;left:4%;right:4%;bottom:9%;height:4px;background:${ink};opacity:.9"></div></div>`;
  };

  /* paper-r1 addition (Kisscut): the sticker baked flat to canvases, so a page can peel it frame by frame.
     sticker.bake(src, {size, border}) die cut from a logo URL; sticker.bakeShape(kind, W, H, radius, draw) circle or
     rounded, draw(ctx, x, y, w, h) prints the inside. Both resolve to {W, H, K, shape, face}: shape is the alpha
     outline, face the printed sticker with its white border, a light gloss band and the lit cut edge. */
  function finishFace(face, shape, gloss) {
    const fx = face.getContext('2d'), w = face.width, h = face.height;
    if (gloss) { fx.save(); fx.globalCompositeOperation = 'source-atop';
      const g = fx.createLinearGradient(w * .1, 0, w * .75, h); g.addColorStop(0, 'rgba(255,255,255,0)'); g.addColorStop(.34, 'rgba(255,255,255,0)');
      g.addColorStop(.42, 'rgba(255,255,255,.28)'); g.addColorStop(.47, 'rgba(255,255,255,.06)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(.6, 'rgba(255,255,255,.12)'); g.addColorStop(.64, 'rgba(255,255,255,0)');
      fx.fillStyle = g; fx.fillRect(0, 0, w, h); fx.restore(); }
    fx.drawImage(edges(shape), 0, 0);
    return face;
  }
  sticker.bake = async (src, o = {}) => {
    const img = await load(src), size = o.size || 240, b = o.border ?? Math.round(size * .07);
    const G = dieCut(img, size, b), face = cnv(G.W, G.H), fx = face.getContext('2d');
    fx.drawImage(G.shape, 0, 0); fx.globalCompositeOperation = 'source-in'; fx.fillStyle = '#fdfcf9'; fx.fillRect(0, 0, face.width, face.height);
    fx.globalCompositeOperation = 'source-over'; fx.drawImage(img, G.logo.x * K, G.logo.y * K, G.logo.w * K, G.logo.h * K);
    fx.globalCompositeOperation = 'destination-in'; fx.drawImage(G.shape, 0, 0); fx.globalCompositeOperation = 'source-over';
    return { W: G.W, H: G.H, K, shape: G.shape, face: finishFace(face, G.shape, o.gloss !== false) };
  };
  sticker.bakeShape = (kind, W, H, rad, draw, o = {}) => {
    const shape = geoShape(kind, W, H, rad), face = cnv(W, H), fx = face.getContext('2d'), b = o.border ?? Math.round(Math.min(W, H) * .06);
    fx.drawImage(shape, 0, 0); fx.globalCompositeOperation = 'source-in'; fx.fillStyle = '#fdfcf9'; fx.fillRect(0, 0, face.width, face.height);
    fx.globalCompositeOperation = 'source-atop'; fx.save(); fx.scale(K, K); fx.beginPath();
    if (kind === 'circle') fx.arc(W / 2, H / 2, Math.min(W, H) / 2 - b, 0, Math.PI * 2); else fx.roundRect(b, b, W - 2 * b, H - 2 * b, Math.max(0, rad - b));
    fx.clip(); draw(fx, b, b, W - 2 * b, H - 2 * b); fx.restore();
    return { W, H, K, shape, face: finishFace(face, shape, o.gloss !== false) };
  };

  sticker.attach = stage => {
    stage.style.setProperty('--lx', .38); stage.style.setProperty('--ly', .3);
    stage.addEventListener('pointermove', e => { const r = stage.getBoundingClientRect();
      stage.style.setProperty('--lx', ((e.clientX - r.left) / r.width).toFixed(3)); stage.style.setProperty('--ly', ((e.clientY - r.top) / r.height).toFixed(3)); });
  };
  root.sticker = sticker;
})(window);
