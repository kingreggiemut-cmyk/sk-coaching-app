/* Gameday round 3: HEADER (order 1). His round 2 pick: the die cut title on a printed band, made premium.
   Two sizes of the same matte card stock: the kicker (team logo, city and name) and the title are sticker.js die cuts,
   each with real paper thickness and its own lamp shadow (tight and dark where it touches, soft and wide where it lifts;
   lamp upper left, shadows fall down right). The band is screen printed into the sheet: it multiplies over the paper,
   the ink density is uneven, the edge bleeds and misses, and the band word is knocked out so the paper shows through.
   The band is a button: it folds the fact line away and back (click, Enter, Space).
   Sheen goes through KRShine.add (matte, own seed per piece), never sticker.attach.
   GD.kit.header(el, ctx, { kicker, title, band, fact }) builds the same piece with other words. */
(function () {
  'use strict';
  const P = 'gh3';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const RND = seed => { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const CHEV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9.5 L12 15.5 L18 9.5"/></svg>';
  try { CSS.registerProperty({ name: '--gh3-lift', syntax: '<number>', inherits: true, initialValue: '0' }); } catch (e) {}

  /* value noise, for the uneven ink */
  function vnoise(seed) {
    const r = RND(seed), N = 256, g = new Float32Array(N * N); for (let i = 0; i < g.length; i++) g[i] = r();
    return (x, y) => {
      const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, X0 = xi & 255, X1 = (xi + 1) & 255, Y0 = (yi & 255) * N, Y1 = ((yi + 1) & 255) * N;
      const a = g[Y0 + X0], b = g[Y0 + X1], c = g[Y1 + X0], d = g[Y1 + X1], u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
      return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
    };
  }

  function css() {
    if (document.getElementById(P + '-css')) return;
    const s = document.createElement('style'); s.id = P + '-css';
    s.textContent = `
.${P}{position:relative;width:100%;align-self:stretch;padding:var(--gh3-pt,18px) 6px 0 4px;color:var(--kr-ink);--ink:#13294b}
.${P} *{box-sizing:border-box}
.${P} button{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;text-align:left}
.${P}-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;font-size:28px}

/* a die cut piece: shadows, the sticker, a matte sheen. --gh3-lift 0 = flat on the sheet, 1 = held up in the air */
.${P}-slot{position:relative}
.${P}-pc{position:absolute;left:0;top:0;transform:rotate(var(--rot,0deg));transform-origin:30% 60%;z-index:2}
.${P}-pc>.st{left:50%;top:50%;transform:translate(-50%,-50%) perspective(1100px) rotateY(var(--curl,-2.4deg));transform-origin:0 50%}
.${P}-pc .st-body{filter:none}
.${P}-pc .st-thick{transform:translate(calc(var(--th,2.6px)*.35),var(--th,2.6px));background:linear-gradient(180deg,#d8ceb9,#9f927b)}
.${P}-pc .st-thick.mid{transform:translate(calc(var(--th,2.6px)*.18),calc(var(--th,2.6px)*.5));background:#c9bea7}
.${P}-pc .st-matte{opacity:.2}
.${P}-sh{position:absolute;inset:0;pointer-events:none}
.${P}-sh>i{position:absolute;inset:0;background:rgb(38 22 6);-webkit-mask-size:100% 100%;mask-size:100% 100%}
/* contact: tight and dark, strongest along the left where the card is flat on the sheet */
.${P}-sh.c{filter:blur(calc(.7px + var(--gh3-lift)*7px));opacity:calc(.62 - var(--gh3-lift)*.42);
  transform:translate(calc(1px + var(--gh3-lift)*10px),calc(var(--th,2.6px) + .4px + var(--gh3-lift)*18px));
  -webkit-mask-image:linear-gradient(90deg,#000 45%,rgb(0 0 0/.55));mask-image:linear-gradient(90deg,#000 45%,rgb(0 0 0/.55))}
/* soft: wider and lighter, strongest where the right end lifts a hair off the sheet */
.${P}-sh.s{filter:blur(calc(var(--sb,7px) + var(--gh3-lift)*18px));opacity:calc(.26 + var(--gh3-lift)*.04);
  transform:translate(calc(var(--so,5px) + var(--gh3-lift)*22px),calc(var(--so,5px)*1.5 + var(--gh3-lift)*34px)) scale(calc(1 + var(--gh3-lift)*.03));
  -webkit-mask-image:linear-gradient(90deg,rgb(0 0 0/.35),#000 80%);mask-image:linear-gradient(90deg,rgb(0 0 0/.35),#000 80%)}
.${P}-sheen{position:absolute;inset:0;pointer-events:none;-webkit-mask-size:100% 100%;mask-size:100% 100%;mix-blend-mode:soft-light;
  opacity:calc(var(--shine,.2)*.9);background:radial-gradient(48% 70% at calc(var(--lx,.38)*100%) calc(var(--ly,.3)*100%),rgb(255 255 255/.75),rgb(255 255 255/0) 70%),
  linear-gradient(calc(120deg + (var(--lx,.38) - .5)*30deg),rgb(255 255 255/.18),rgb(0 0 0/.06))}

/* the printed band */
.${P}-band{position:relative;display:block;width:calc(100% + 10px);margin:0 0 0 -5px}
.${P}-ink{display:block;mix-blend-mode:multiply;transition:filter var(--kr-fast)}
.${P}-band .chev{position:absolute;top:50%;width:var(--cv,40px);height:var(--cv,40px);margin-top:calc(var(--cv,40px)/-2);right:calc(var(--bp,28px) - 2px);
  transition:transform var(--kr-mid) var(--kr-ease-paper)}
.${P}-band .chev path{fill:none;stroke:#efe6d2;stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;opacity:.94}
.${P}-band:hover .${P}-ink,.${P}-band:focus-visible .${P}-ink{filter:brightness(1.16) saturate(1.12)}
.${P}-band:hover .chev{transform:translateY(3px)}
.${P}-band:active .${P}-ink{filter:brightness(.9)}
.${P}-band:focus-visible{outline:3px solid var(--ink);outline-offset:6px}
.${P}.is-folded .${P}-band .chev{transform:rotate(-90deg)}
.${P}-sq{position:absolute;top:-7px;bottom:-7px;left:0;width:12px;border-radius:3px;pointer-events:none;opacity:0;
  background:linear-gradient(90deg,#5d5d63,#2c2c31 45%,#77777d);box-shadow:4px 6px 10px rgb(40 20 0/.35)}

.${P}-fact{margin:var(--fg,16px) 0 0 2px;font:500 var(--ff,30px)/1.25 var(--kr-font-body);color:var(--kr-ink);overflow:hidden;white-space:nowrap;max-height:80px;
  transition:max-height var(--kr-mid) var(--kr-ease-out),opacity var(--kr-fast),margin var(--kr-mid)}
.${P}-fact b{display:inline-block;width:26px;height:4px;margin:0 14px 0 0;vertical-align:.3em;background:var(--ink)}
.${P}.is-folded .${P}-fact{max-height:0;opacity:0;margin-top:0}

/* entrance: kicker first, the title drops and settles with a paper bounce (its shadow tightens as it lands), then the band prints */
.${P}-pre .${P}-pc,.${P}-pre .${P}-ink,.${P}-pre .chev,.${P}-pre .${P}-fact{opacity:0}
.${P}-go .${P}-pc.k{animation:${P}-drop .5s cubic-bezier(.3,.7,.3,1) both}
.${P}-go .${P}-pc.t{animation:${P}-drop .78s cubic-bezier(.3,.7,.3,1) .24s both}
.${P}-go .${P}-ink{animation:${P}-print .5s cubic-bezier(.55,0,.25,1) 1.02s both}
.${P}-go .${P}-sq{animation:${P}-sq .5s cubic-bezier(.55,0,.25,1) 1.02s both}
.${P}-go .chev{animation:${P}-fade .2s ease-out 1.44s both}
.${P}-go .${P}-fact{animation:${P}-up .36s var(--kr-ease-out) 1.5s both}
@keyframes ${P}-drop{
  0%{opacity:0;--gh3-lift:1;transform:translate(-16px,-64px) rotate(calc(var(--rot) - 5deg)) scale(1.08)}
  12%{opacity:1}
  58%{--gh3-lift:0;transform:translate(0,0) rotate(var(--rot)) scale(1)}
  70%{--gh3-lift:.16;transform:translate(0,-6px) rotate(calc(var(--rot) - .4deg)) scale(1.006)}
  82%{--gh3-lift:0;transform:translate(0,0) rotate(var(--rot)) scale(1)}
  91%{--gh3-lift:.04;transform:translate(0,-1.5px) rotate(var(--rot))}
  100%{opacity:1;--gh3-lift:0;transform:rotate(var(--rot))}}
@keyframes ${P}-print{from{clip-path:inset(-8px 100% -8px 0)}to{clip-path:inset(-8px 0 -8px 0)}}
@keyframes ${P}-sq{0%{left:-6px;opacity:0}8%{opacity:1}90%{opacity:1}100%{left:calc(100% - 6px);opacity:0}}
@keyframes ${P}-fade{from{opacity:0}}
@keyframes ${P}-up{from{opacity:0;transform:translateY(10px)}}
@media (prefers-reduced-motion: reduce){.${P} *{animation:none!important;transition:none!important}}
`;
    document.head.appendChild(s);
  }

  const loadImg = src => new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; });

  /* the title art: Anton in team ink with a light offset print speckle (a card is printed evenly, not screen printed) */
  function titleArt(word, fs, ink, seed) {
    const q = 2, c = document.createElement('canvas'), x = c.getContext('2d'), f = `400 ${fs * q}px Anton`;
    x.font = f; x.letterSpacing = (fs * .012 * q).toFixed(1) + 'px';
    const tw = Math.ceil(x.measureText(word).width);
    c.width = tw + 8 * q; c.height = Math.ceil(fs * 1.18 * q);
    x.font = f; x.letterSpacing = (fs * .012 * q).toFixed(1) + 'px'; x.fillStyle = ink; x.textBaseline = 'alphabetic';
    x.fillText(word, 4 * q, Math.round(fs * 1.04 * q));
    const r = RND(seed); x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < c.width * c.height / 900; i++) { x.globalAlpha = .05 + r() * .16; x.beginPath(); x.arc(r() * c.width, r() * c.height, .6 + r() * 1.6, 0, 7); x.fill(); }
    return { url: c.toDataURL('image/png'), w: c.width / q };
  }
  /* the kicker art: logo, then city and name in Barlow Condensed */
  function kickArt(logo, text, h, ink) {
    const q = 2, fs = Math.round(h * .62), f = `800 ${fs * q}px "Barlow Condensed"`, c = document.createElement('canvas'), x = c.getContext('2d');
    const lh = h, lw = logo ? logo.width / logo.height * lh : 0, gap = logo ? Math.round(h * .28) : 0;
    x.font = f; x.letterSpacing = (fs * .14 * q).toFixed(1) + 'px';
    const tw = Math.ceil(x.measureText(text).width);
    c.width = Math.ceil((lw + gap) * q + tw + 4 * q); c.height = Math.ceil(lh * q);
    if (logo) x.drawImage(logo, 0, 0, lw * q, lh * q);
    x.font = f; x.letterSpacing = (fs * .14 * q).toFixed(1) + 'px'; x.fillStyle = ink; x.textBaseline = 'middle';
    x.fillText(text, (lw + gap) * q, lh * q * .53);
    return { url: c.toDataURL('image/png'), w: c.width / q };
  }

  /* one die cut piece in a slot: two shadows, thickness, the sticker, a sheen that reads KRShine's --lx/--ly */
  async function piece(slot, art, o) {
    const st = sticker(art.url, { shape: 'die-cut', finish: 'matte', size: Math.round(art.w), border: o.border, wear: o.wear || 0 });
    await st.ready;
    const W = parseFloat(st.style.width), H = parseFloat(st.style.height);
    const thick = st.querySelector('.st-thick');
    const mask = thick.style.getPropertyValue('mask-image') || thick.style.getPropertyValue('-webkit-mask-image');
    const mid = thick.cloneNode(); mid.classList.add('mid'); thick.after(mid);
    const pc = document.createElement('div');
    pc.className = `${P}-pc ${o.cls}`;
    pc.style.cssText = `width:${W}px;height:${H}px;left:${o.x || 0}px;top:${o.y || 0}px;--rot:${o.rot}deg;--th:${o.th}px;--sb:${o.sb}px;--so:${o.so}px;--curl:${o.curl}deg`;
    const m = `-webkit-mask-image:${mask};mask-image:${mask}`.replace(/"/g, "'");   // the value comes back as url("..."): double quotes would end the style attribute below
    pc.innerHTML = `<div class="${P}-sh s"><i style="${m}"></i></div><div class="${P}-sh c"><i style="${m}"></i></div>`;
    pc.appendChild(st);
    const sh = document.createElement('div'); sh.className = `${P}-sheen`; sh.style.cssText = m; st.appendChild(sh);
    slot.appendChild(pc);
    const shine = window.KRShine ? KRShine.add(st, { material: 'matte', seed: o.seed }) : null;
    return { pc, W, H, shine };
  }

  /* the band, screen printed: rough bleeding edge, uneven density, squeegee streaks, misses, the word knocked out */
  function drawBand(cv, w, h, ink, word, fs, pad, seed) {
    const q = 2, W = Math.round(w * q), H = Math.round(h * q);
    cv.width = W; cv.height = H; cv.style.width = w + 'px'; cv.style.height = h + 'px';
    const x = cv.getContext('2d'), n1 = vnoise(seed), n2 = vnoise(seed + 17), n3 = vnoise(seed + 41), r = RND(seed + 5);
    const path = () => {
      x.beginPath();
      for (let X = 0; X <= w; X += 5) x.lineTo(X * q, (3 + n1(X * .05, 1) * 4 + n2(X * .6, 3) * 1.1) * q);
      for (let Y = 0; Y <= h; Y += 4) x.lineTo((w - 2 - n1(9, Y * .09) * 3.5 - n2(5, Y * .7)) * q, Y * q);
      for (let X = w; X >= 0; X -= 5) x.lineTo(X * q, (h - 3 - n1(X * .05, 6) * 4 - n2(X * .6, 8) * 1.1) * q);
      for (let Y = h; Y >= 0; Y -= 4) x.lineTo((2 + n1(3, Y * .09) * 3.5 + n2(1, Y * .7)) * q, Y * q);
      x.closePath();
    };
    x.fillStyle = ink;
    x.filter = `blur(${1.5 * q}px)`; x.globalAlpha = .42; path(); x.fill();          // bleed into the paper
    x.filter = 'none'; x.globalAlpha = 1; path(); x.fill();
    const im = x.getImageData(0, 0, W, H), d = im.data;
    for (let py = 0; py < H; py++) {
      const Y = py / q;
      for (let px = 0; px < W; px++) {
        const i = (py * W + px) * 4 + 3; if (!d[i]) continue;
        const X = px / q;
        let k = .72 + .28 * (n1(X / 70, Y / 26) * .65 + n2(X / 23, Y / 11) * .35);      // ink density, blotchy like a pull
        k *= .93 + .07 * n3(X / 300, Y / 2.4);                                            // squeegee streaks along the pull
        k += (r() - .5) * .08;
        d[i] = Math.max(0, Math.min(255, d[i] * Math.min(1, k)));
      }
    }
    x.putImageData(im, 0, 0);
    // misses: a few pinholes where the screen skipped, in small clusters, and the odd bite out of the edge
    x.globalCompositeOperation = 'destination-out';
    for (let c = 0, nc = Math.round(w / 260); c < nc; c++) {
      const cx = r() * w, cy = 8 + r() * (h - 16);
      for (let i = 0, ni = 3 + Math.floor(r() * 6); i < ni; i++) {
        x.globalAlpha = .35 + r() * .5; x.beginPath(); x.arc((cx + (r() - .5) * 40) * q, (cy + (r() - .5) * 18) * q, (.5 + r() * 1.1) * q, 0, 7); x.fill();
      }
    }
    for (let i = 0, ni = Math.round(w / 180); i < ni; i++) {
      const ex = r() * w, top = r() < .5; x.globalAlpha = .5 + r() * .4; x.beginPath();
      x.ellipse(ex * q, (top ? 3 + r() * 2 : h - 3 - r() * 2) * q, (2 + r() * 5) * q, (1 + r() * 1.6) * q, 0, 0, 7); x.fill();
    }
    x.globalAlpha = 1;
    // the word knocked out of the ink: the paper shows through
    x.globalCompositeOperation = 'destination-out';
    x.font = `400 ${fs * q}px Anton`; x.letterSpacing = (fs * .04 * q).toFixed(1) + 'px'; x.textBaseline = 'middle';
    x.fillText(word.toUpperCase(), pad * q, H / 2 + fs * .04 * q);
    x.globalCompositeOperation = 'source-over';
  }

  function build(el, ctx, o) {
    css();
    const t = ctx.team, L = KRLabel.look(t), still = () => ctx.STATIC || RM();
    const words = Object.assign({
      kicker: t.city + ' ' + t.name, title: 'Depth chart', band: '2024 season',
      fact: t.key === 'seahawks' ? 'Seahawks, 10 and 7, second in the NFC West' : `${t.name}, 2024 season`,
    }, o || {});
    const w = document.createElement('div');
    w.className = `${P} ${P}-pre`;
    w.style.setProperty('--ink', L.ink);
    w.innerHTML = `<div class="${P}-slot k" aria-label="${esc(words.kicker)}"></div>
      <div class="${P}-slot t" role="heading" aria-level="2" aria-label="${esc(words.title)}"></div>
      <button class="${P}-band" type="button" aria-expanded="true"><canvas class="${P}-ink" aria-hidden="true"></canvas>${CHEV.replace('<svg', '<svg class="chev"')}<i class="${P}-sq" aria-hidden="true"></i><span class="${P}-sr">${esc(words.band)}</span></button>
      <p class="${P}-fact"><b aria-hidden="true"></b>${esc(words.fact)}</p>`;
    el.appendChild(w);
    const band = w.querySelector(`.${P}-band`), cv = w.querySelector(`.${P}-ink`), kSlot = w.querySelector(`.${P}-slot.k`), tSlot = w.querySelector(`.${P}-slot.t`);
    band.addEventListener('click', () => { const f = w.classList.toggle('is-folded'); band.setAttribute('aria-expanded', String(!f)); });

    let dead = false, shines = [], dims = null, ro = null, raf = 0;
    const seed = [...String(words.title + t.key)].reduce((a, c) => a + c.charCodeAt(0), 0);

    function sizes() {
      const W = Math.max(600, w.clientWidth || el.clientWidth || 1100);
      const fs = Math.round(Math.max(92, Math.min(150, W * .085)));
      return { W, fs, kh: Math.round(Math.max(40, Math.min(54, fs * .36))), bh: Math.round(Math.max(70, fs * .58)), bfs: Math.round(Math.max(44, fs * .4)) };
    }
    function paintBand() {
      if (!dims) return;
      const bw = Math.round(band.clientWidth || dims.W), pad = Math.round(dims.bh * .36);
      band.style.setProperty('--bp', pad + 'px'); band.style.setProperty('--cv', Math.round(dims.bh * .5) + 'px');
      drawBand(cv, bw, dims.bh, L.ink, words.band, dims.bfs, pad, seed);
    }

    const ready = (async () => {
      try { await Promise.all([document.fonts.load('400 96px Anton'), document.fonts.load('800 34px "Barlow Condensed"'), document.fonts.load('500 30px Barlow')]); } catch (e) {}
      if (dead) return;
      dims = sizes();
      const { fs, kh } = dims;
      w.style.setProperty('--ff', (fs >= 120 ? 32 : 30) + 'px');
      const logo = await loadImg(ctx.img + t.logo).catch(() => null);
      if (dead) return;
      const kb = Math.round(kh * .17), tb = Math.round(fs * .085);
      const kArt = kickArt(logo, words.kicker.toUpperCase(), kh, L.ink), tArt = titleArt(words.title.toUpperCase(), fs, L.ink, seed);
      const [K, T] = await Promise.all([
        piece(kSlot, kArt, { cls: 'k', border: kb, rot: -1.1, th: 1.6, sb: 3, so: 2.5, curl: -1.5, seed: seed + 3 }),
        piece(tSlot, tArt, { cls: 't', border: tb, rot: -1.5, th: 2.8, sb: 8, so: 5, curl: -2.6, seed: seed + 11 }),
      ]);
      if (dead) { [K, T].forEach(p => p.shine && p.shine.remove()); return; }
      shines = [K.shine, T.shine];
      // the sticker canvas has a margin around the cut (about .9 of the border); pull the pieces back so the cut lines up with the text column
      const kIn = kb * .9 + 3, tIn = tb * .9 + 3;
      K.pc.style.left = (-kIn) + 'px'; K.pc.style.top = (-kIn) + 'px';
      kSlot.style.height = (K.H - 2 * kIn) + 'px';
      T.pc.style.left = (-tIn - 4) + 'px'; T.pc.style.top = (-tIn) + 'px';
      tSlot.style.height = (T.H - 2 * tIn) + 'px'; tSlot.style.marginTop = Math.round(fs * .1) + 'px';
      band.style.marginTop = Math.round(fs * .1) + 'px';    // the title's bottom edge sits a hair over the band's top edge
      w.style.setProperty('--fg', Math.round(fs * .12) + 'px');
      paintBand();
      if (window.ResizeObserver) {
        let lastW = band.clientWidth;
        ro = new ResizeObserver(() => { if (band.clientWidth === lastW) return; lastW = band.clientWidth; cancelAnimationFrame(raf); raf = requestAnimationFrame(paintBand); });
        ro.observe(band);
      }
    })().catch(e => console.warn('header', e));

    function go() {
      w.classList.remove(P + '-go');
      if (still()) { w.classList.remove(P + '-pre'); return; }
      w.classList.add(P + '-pre'); void w.offsetWidth;
      w.classList.add(P + '-go'); w.classList.remove(P + '-pre');
    }
    ready.then(() => { if (!dead) go(); });
    return {
      el: w, ready,
      replay() { w.classList.remove('is-folded'); band.setAttribute('aria-expanded', 'true'); ready.then(() => { if (!dead) go(); }); },
      destroy() { dead = true; cancelAnimationFrame(raf); if (ro) ro.disconnect(); shines.forEach(s => s && s.remove()); w.remove(); },
    };
  }

  GD.kit.header = (el, ctx, opts) => build(el, ctx, opts);
  GD.register('header', {
    order: 1, tab: 'Header', title: 'Header',
    sub: 'Two die cuts of the same card stock over a band printed into the sheet. The band folds the fact line away.',
    options: [{
      name: 'Die cut title on a printed band',
      how: 'The kicker drops, the title drops and settles with a small bounce, then the band prints across under it.',
      mount(el, ctx) { const h = build(el, ctx); return { replay: h.replay, destroy: h.destroy }; },
    }],
  });
})();
