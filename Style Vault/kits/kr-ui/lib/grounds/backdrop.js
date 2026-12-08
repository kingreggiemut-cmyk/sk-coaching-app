/* backdrop.js: any ground as a soft, slowly drifting background behind UI (the photo room's feel, for every ground).
   The ground is rendered once into a few depth layers (images); here they are blurred once, then only moved:
   CSS transforms on composited layers, no 3D, no per frame painting. Classic script: window.GroundBackdrop.

   const bd = GroundBackdrop.create(el, {
     layers   [{ src: canvas | ImageBitmap | Blob | img, depth: 0..1 }]   0 = far (moves least, blurs most), 1 = near
     blur     px of blur on the far layer at 1920 x 1080 (default 14); near layers get less (blurNear, default .55 of it)
     drift    0..1 how far it drifts on its own (default .6)       amp  px of drift at drift 1 for the near layer (default 26)
     pointer  0..1 how much the pointer adds (default .35)         loop seconds for one seamless drift loop (default 24)
     wash     colour laid over it so UI reads (default '#0b0907')  washAmount 0..1 (default .32)
     darken   0..1 a soft vignette that darkens the edges (default .35)
     grain    0..1 film grain over it (default .22)
     still    true = no motion (time fixed)                       time  start time in seconds
     w, h     stage size (default 1920 x 1080) })
   bd.set(opts) (blur re-bakes the layers, the rest is instant)  bd.seek(t)  bd.play()  bd.pause()  bd.destroy()
   bd.stats() -> { fps, layers }
   Cost: two to three composited layers moving by transform; the page's main thread does a few style writes a frame. */
(function (root) {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  async function toDrawable(src) {
    if (src instanceof Blob) return createImageBitmap(src);
    if (src && src.decode && !src.complete) await src.decode();
    return src;
  }
  let grainURL = null;
  function grainTile() {
    if (grainURL) return grainURL;
    const c = mk(192, 192), x = c.getContext('2d'), im = x.createImageData(192, 192), d = im.data;
    let s = 1234567; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < d.length; i += 4) { const v = 128 + (r() + r() - 1) * 120; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; }
    x.putImageData(im, 0, 0); grainURL = c.toDataURL(); return grainURL;
  }

  function create(el, o = {}) {
    const W = o.w || 1920, H = o.h || 1080;
    const opt = Object.assign({ blur: 14, blurNear: .55, drift: .6, amp: 26, pointer: .35, loop: 24, wash: '#0b0907', washAmount: .32, darken: .35, grain: .22, over: 1.08 }, o);
    const st = { t: o.time || 0, playing: !o.still, last: 0, raf: 0, ptr: [0, 0], ptrS: [0, 0], frames: 0, fpsT: performance.now(), fps: 0 };
    const box = document.createElement('div'); box.className = 'gb-backdrop';
    Object.assign(box.style, { position: 'absolute', left: 0, top: 0, width: W + 'px', height: H + 'px', overflow: 'hidden', background: '#050403', contain: 'strict' });
    el.appendChild(box);
    const layers = [];
    const wash = document.createElement('div'), dark = document.createElement('div'), grain = document.createElement('div');
    Object.assign(wash.style, { position: 'absolute', inset: 0, pointerEvents: 'none' });
    Object.assign(dark.style, { position: 'absolute', inset: 0, pointerEvents: 'none' });
    Object.assign(grain.style, { position: 'absolute', left: '-96px', top: '-96px', width: (W + 192) + 'px', height: (H + 192) + 'px', pointerEvents: 'none', mixBlendMode: 'overlay', willChange: 'transform' });

    // each layer is drawn once, blurred, a little bigger than the stage so drift never shows an edge
    async function bake() {
      for (const L of layers) L.cv.remove(); layers.length = 0;
      const src = await Promise.all((opt.layers || []).map(async l => ({ img: await toDrawable(l.src), depth: l.depth || 0 })));
      for (const l of src) {
        const iw = l.img.width || l.img.naturalWidth, ih = l.img.height || l.img.naturalHeight, k = iw / W;   // layer px per stage px
        const b = opt.blur * (l.depth > .5 ? opt.blurNear : 1) * (1 + (1 - l.depth) * .25), pad = Math.ceil(b * 2.2 * k);
        const cv = mk(iw + pad * 2, ih + pad * 2), x = cv.getContext('2d');
        // edge pixels stretched into the pad, so the blur never pulls in black at the frame edge (opaque layers only)
        if (l.depth < .5) { x.drawImage(l.img, 0, 0, iw, 1, 0, 0, cv.width, pad); x.drawImage(l.img, 0, ih - 1, iw, 1, 0, pad + ih, cv.width, pad);
          x.drawImage(l.img, 0, 0, 1, ih, 0, 0, pad, cv.height); x.drawImage(l.img, iw - 1, 0, 1, ih, pad + iw, 0, pad, cv.height);
          const sm = mk(cv.width, cv.height), sx = sm.getContext('2d'); sx.filter = `blur(${(b * k).toFixed(2)}px)`; sx.drawImage(cv, 0, 0); sx.filter = 'none'; sx.drawImage(sm, 0, 0); }
        x.filter = b > 0 ? `blur(${(b * k).toFixed(2)}px)` : 'none'; x.drawImage(l.img, pad, pad); x.filter = 'none';
        const s = 1 / k;
        Object.assign(cv.style, { position: 'absolute', left: (-pad * s) + 'px', top: (-pad * s) + 'px', width: (cv.width * s) + 'px', height: (cv.height * s) + 'px',
          transformOrigin: `${pad * s + W / 2}px ${pad * s + H / 2}px`, willChange: 'transform', pointerEvents: 'none' });
        box.insertBefore(cv, wash);
        layers.push({ cv, depth: l.depth });
      }
    }
    function style() {
      wash.style.background = opt.wash; wash.style.opacity = opt.washAmount;
      dark.style.background = `radial-gradient(ellipse 75% 70% at 50% 46%, rgba(0,0,0,0) 30%, rgba(0,0,0,${(.85 * opt.darken).toFixed(3)}) 100%)`;
      grain.style.backgroundImage = `url(${grainTile()})`; grain.style.opacity = opt.grain; grain.style.display = opt.grain > 0 ? '' : 'none';
    }
    box.append(wash, dark, grain); style();

    // a seamless loop (periods divide the loop), the same shape as the photo room's camera
    function cam(t) {
      const w = Math.PI * 2 / opt.loop;
      return [(.7 * Math.sin(w * t) + .22 * Math.sin(w * 3 * t + 1.3)) * opt.drift + st.ptrS[0] * opt.pointer,
        (.34 * Math.sin(w * 2 * t + .6) + .1 * Math.sin(w * 4 * t)) * opt.drift + st.ptrS[1] * opt.pointer,
        .5 - .5 * Math.cos(w * t)];
    }
    function render(t) {
      st.t = t;
      const [cx, cy, z] = cam(t);
      for (const L of layers) {
        const k = .35 + .65 * L.depth, s = opt.over + .02 * z * opt.drift * (.5 + L.depth);
        L.cv.style.transform = `translate3d(${(cx * opt.amp * k).toFixed(2)}px,${(cy * opt.amp * k).toFixed(2)}px,0) scale(${s.toFixed(4)})`;
      }
      const g = Math.floor(t * 12) % 16;   // grain jumps at 12 fps (a film gate, not a shimmer)
      grain.style.transform = `translate3d(${(g * 37) % 96}px,${(g * 53) % 96}px,0)`;
    }
    function tick(now) {
      st.raf = requestAnimationFrame(tick);
      if (st.last && now - st.last < 28) return;   // 30 fps at most: the drift is a few px a second, so a faster screen only burns CPU (speed check 2026-12-08)
      const dt = st.last ? Math.min(.1, (now - st.last) / 1000) : 0; st.last = now;
      st.ptrS[0] += (st.ptr[0] - st.ptrS[0]) * Math.min(1, dt * 2.2); st.ptrS[1] += (st.ptr[1] - st.ptrS[1]) * Math.min(1, dt * 2.2);
      if (st.playing) st.t += dt;
      render(st.t);
      st.frames++; if (now - st.fpsT > 1000) { st.fps = Math.round(st.frames * 1000 / (now - st.fpsT)); st.frames = 0; st.fpsT = now; }
    }
    const onMove = e => { const r = box.getBoundingClientRect(); st.ptr = [((e.clientX - r.left) / r.width - .5) * -2, ((e.clientY - r.top) / r.height - .5) * -2]; };
    const onLeave = () => { st.ptr = [0, 0]; };
    (o.pointerEl || el).addEventListener('pointermove', onMove); (o.pointerEl || el).addEventListener('pointerleave', onLeave);
    const ready = bake().then(() => { render(st.t); if (!o.still) st.raf = requestAnimationFrame(tick); });
    return {
      el: box, ready,
      get time() { return st.t; }, get playing() { return st.playing; },
      async set(n) { const rebake = ('blur' in n && n.blur !== opt.blur) || ('blurNear' in n) || ('layers' in n); Object.assign(opt, n); style(); if (rebake) await bake(); render(st.t); },
      seek(t) { render(t); }, play() { st.playing = true; if (!st.raf) st.raf = requestAnimationFrame(tick); }, pause() { st.playing = false; },
      stats() { return { fps: st.fps, layers: layers.length }; },
      destroy() { cancelAnimationFrame(st.raf); st.raf = 0; (o.pointerEl || el).removeEventListener('pointermove', onMove); (o.pointerEl || el).removeEventListener('pointerleave', onLeave); box.remove(); },
    };
  }

  /* split a frame into a far layer (the whole frame) and a near layer (the frame where mask is white), at `scale` */
  function layersFrom(frame, mask, scale = .5, maskSoft = 1.5) {
    const w = Math.round(frame.width * scale), h = Math.round(frame.height * scale);
    const far = mk(w, h); far.getContext('2d').drawImage(frame, 0, 0, w, h);
    const out = [{ src: far, depth: 0 }];
    if (mask) {
      const near = mk(w, h), x = near.getContext('2d');
      x.filter = `blur(${maskSoft}px)`; x.drawImage(mask, 0, 0, w, h); x.filter = 'none';
      // the mask's brightness becomes alpha, then the frame is kept only there
      const im = x.getImageData(0, 0, w, h), d = im.data;
      for (let i = 0; i < d.length; i += 4) { d[i + 3] = d[i]; d[i] = d[i + 1] = d[i + 2] = 255; }
      x.putImageData(im, 0, 0);
      x.globalCompositeOperation = 'source-in'; x.drawImage(frame, 0, 0, w, h); x.globalCompositeOperation = 'source-over';
      out.push({ src: near, depth: 1 });
    }
    return out;
  }
  /* layers <-> blobs for the cache */
  async function pack(layers) { return Promise.all(layers.map(l => new Promise(r => l.src.toBlob(b => r({ blob: b, depth: l.depth }), 'image/webp', .92)))); }
  function unpack(rec) { return rec.map(l => ({ src: l.blob, depth: l.depth })); }

  root.GroundBackdrop = { create, layersFrom, pack, unpack };
})(window);
