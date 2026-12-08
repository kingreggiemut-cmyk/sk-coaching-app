/* polaroid.js: a tactile instant photo, made in code.
   polaroid({content, caption, signature, tone, tilt, hold, width, signColor, holdColor, seed}) -> HTMLElement
     content   any HTML string or element (a logo on a team ground, a face, a stat). Use polaroid.teamPrint / facePrint for ready grounds.
     caption   hand written marker line on the chin
     signature a name signed across the chin (signature hand + a pen flourish); signNo adds a number after it
     tone      'colour' | 'bw' | 'faded'
     tilt      degrees on the board
     hold      'pin' | 'tape' | 'clip' | 'none'
     width     frame width in px (everything scales off it: 1em = width / 100)
   polaroid.attach(stage) turns on the pointer tilt and the moving light for every .pl inside stage.
   Layers, back to front: the cast shadow, the paper thickness edge, the frame paper (grain, fibre, curl, lit edge),
   the recessed print (content, tone, vignette, grain, sheen), the chin ink, the pin / tape / clip. */
(function (root) {
  const NS = 'pl';
  /* paper textures drawn once on a canvas (exact control, no grey wash):
     tooth = sparse warm specks and pits, fibre = short pale and dark fibres laid mostly one way */
  function tile(n, draw) { const c = document.createElement('canvas'); c.width = c.height = n; draw(c.getContext('2d'), n); return `url(${c.toDataURL()})`; }
  let grainDark = '', fibre = '';
  function makeTiles() {
    let s = 9; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    grainDark = tile(256, (x, n) => {
      const im = x.createImageData(n, n), d = im.data;
      for (let i = 0; i < d.length; i += 4) { const v = r(); d[i] = 92; d[i + 1] = 74; d[i + 2] = 50; d[i + 3] = v > .992 ? 46 : v > .95 ? 16 : v > .6 ? 7 : 0; }
      x.putImageData(im, 0, 0);
    });
    fibre = tile(512, (x, n) => {
      x.lineCap = 'round';
      for (let i = 0; i < 520; i++) {
        const px = r() * n, py = r() * n, L = 6 + r() * 26, a = -.25 + r() * .5 + (r() < .2 ? 1.2 : 0);
        x.strokeStyle = r() < .5 ? `rgba(255,255,255,${.25 + r() * .35})` : `rgba(120,95,60,${.05 + r() * .09})`;
        x.lineWidth = .5 + r() * .9; x.beginPath(); x.moveTo(px, py);
        x.quadraticCurveTo(px + Math.cos(a) * L / 2 + r() * 3, py + Math.sin(a) * L / 2 + r() * 3, px + Math.cos(a) * L, py + Math.sin(a) * L); x.stroke();
      }
      const g = x.createRadialGradient(n * .3, n * .6, 10, n * .3, n * .6, n * .5); g.addColorStop(0, 'rgba(140,110,70,.05)'); g.addColorStop(1, 'rgba(140,110,70,0)');
      x.fillStyle = g; x.fillRect(0, 0, n, n);
    });
  }
  const printGrain = `url("data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='200' height='200'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='1.2' numOctaves='2' seed='5' stitchTiles='stitch'/><feColorMatrix type='saturate' values='0'/></filter><rect width='200' height='200' filter='url(%23g)'/></svg>`)}")`;

  const CSS = () => `
.pl{position:absolute;width:calc(var(--w)*1px);height:calc(var(--w)*1.216px);font-size:calc(var(--w)*.01px);
  transform:rotate(var(--tilt,0deg))}
.pl *{box-sizing:border-box}
.pl-cast{position:absolute;inset:0;pointer-events:none}
.pl-cast i{position:absolute;display:block;border-radius:2em}
/* three shadows: a tight contact line, a soft body shadow that slides with the light, and two corner lifts (the curl) */
.pl-cast .c1{inset:.6em .3em -.6em .3em;background:rgba(30,14,2,.55);filter:blur(1.2em)}
.pl-cast .c2{inset:3em -1em -4em -1em;background:rgba(36,16,0,.42);filter:blur(4.5em);
  transform:translate(calc((.5 - var(--lx,.38))*14em + var(--ry,0)*-.4em),calc((.5 - var(--ly,.3))*14em + 2em + var(--rx,0)*.4em))}
.pl-cast .c3{width:30em;height:16em;right:-3em;bottom:-4em;background:rgba(30,12,0,.36);filter:blur(3.4em)}
.pl-cast .c4{width:26em;height:14em;left:-2em;bottom:-3.5em;background:rgba(30,12,0,.28);filter:blur(3.2em)}
.pl-body{position:absolute;inset:0;transition:transform .5s cubic-bezier(.2,.8,.3,1);
  transform:perspective(calc(var(--w)*4px)) rotateX(calc(var(--rx,0)*1deg)) rotateY(calc(var(--ry,0)*1deg))}
.pl.live .pl-body{transition:transform .08s linear}
/* paper thickness: the frame is a card about 1 mm thick, so a sliver of edge shows below and to the right */
.pl-edge{position:absolute;inset:0;border-radius:.6em;transform:translate(.22em,.5em);
  background:linear-gradient(180deg,#d9d2c2,#b9b09c 70%,#a39985)}
.pl-paper{position:absolute;inset:0;border-radius:.6em;overflow:hidden;
  background:
    radial-gradient(120% 80% at calc(var(--lx,.38)*100%) calc(var(--ly,.3)*100%),rgba(255,255,255,.38),rgba(255,255,255,0) 60%),
    linear-gradient(172deg,var(--paper1,#fcfaf4) 0%,var(--paper2,#f3efe5) 100%)}
.pl-paper .tooth,.pl-paper .fib,.pl-paper .curl,.pl-paper .lit{position:absolute;inset:0;pointer-events:none}
.pl-paper .tooth{background-image:${grainDark};background-size:256px 256px;opacity:1}
.pl-paper .fib{background-image:${fibre};background-size:512px 512px;opacity:1}
/* the curl: the corners lift, so they catch a little less light and the middle bows */
.pl-paper .curl{background:
  radial-gradient(28em 22em at 100% 100%,rgba(110,85,50,.10),rgba(90,70,40,0) 70%),
  radial-gradient(24em 20em at 0% 100%,rgba(110,85,50,.07),rgba(90,70,40,0) 70%),
  radial-gradient(22em 18em at 100% 0%,rgba(110,85,50,.04),rgba(90,70,40,0) 70%),
  linear-gradient(90deg,rgba(0,0,0,.03),rgba(255,255,255,.05) 45%,rgba(0,0,0,.035))}
/* lit edge: a hairline of light on the edges that face the light, a darker cut on the others */
.pl-paper .lit{border-radius:.6em;padding:.28em;
  background:linear-gradient(calc(135deg + (var(--lx,.38) - .5)*80deg),rgba(255,255,255,1),rgba(255,255,255,.3) 45%,rgba(150,130,100,.28) 100%);
  -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude}
.pl-paper .rim{position:absolute;inset:0;border-radius:.6em;box-shadow:inset 0 0 0 .1em rgba(110,90,60,.16)}
/* the print sits a hair below the frame lip: inner shadow on top and left, a lip highlight on the bottom */
.pl-print{position:absolute;left:5.1em;top:6.6em;width:89.8em;height:89.8em;overflow:hidden;background:#111;border-radius:.25em}
.pl-print .img{position:absolute;inset:0;overflow:hidden}
.pl-print .img>*{width:100%;height:100%}
.pl[data-tone=colour] .pl-print .img{filter:saturate(1.08) contrast(1.05)}
.pl[data-tone=bw] .pl-print .img{filter:grayscale(1) sepia(.12) contrast(1.22) brightness(1.02)}
.pl[data-tone=faded] .pl-print .img{filter:sepia(.32) saturate(.78) contrast(.86) brightness(1.07) hue-rotate(-6deg)}
.pl-print .cast{position:absolute;inset:0;pointer-events:none}
.pl[data-tone=faded] .pl-print .cast{background:linear-gradient(160deg,rgba(255,214,150,.20),rgba(120,170,190,.16));mix-blend-mode:soft-light}
.pl[data-tone=faded] .pl-print .lift{position:absolute;inset:0;background:rgba(70,80,90,.16);mix-blend-mode:lighten}
.pl[data-tone=bw] .pl-print .cast{background:rgba(255,240,220,.06)}
.pl-print .vig{position:absolute;inset:0;background:radial-gradient(75% 75% at 50% 48%,rgba(0,0,0,0) 55%,rgba(0,0,0,.42) 100%)}
.pl-print .grn{position:absolute;inset:-2em;background-image:${printGrain};background-size:22em 22em;opacity:.28;mix-blend-mode:overlay}
.pl-print .sheen{position:absolute;inset:0;mix-blend-mode:screen;
  background:linear-gradient(calc(118deg + (var(--lx,.38) - .5)*70deg + var(--ry,0)*2deg),
    rgba(255,255,255,0) calc(20% + var(--lx,.38)*30%),rgba(255,255,255,.13) calc(32% + var(--lx,.38)*30%),rgba(255,255,255,0) calc(48% + var(--lx,.38)*30%)),
    linear-gradient(180deg,rgba(255,255,255,.045),rgba(255,255,255,0) 40%)}
.pl-print .lip{position:absolute;inset:0;border-radius:.25em;
  box-shadow:inset .5em .7em .9em rgba(0,0,0,.32),inset 0 0 0 .14em rgba(0,0,0,.35),inset -.12em -.18em 0 rgba(255,255,255,.08)}
.pl-chin{position:absolute;left:5em;right:5em;top:96.4em;bottom:0;display:flex;align-items:center;justify-content:center}
.pl-cap{font:400 10.5em/1 'Permanent Marker',cursive;color:var(--ink,#1a1a22);letter-spacing:.02em;white-space:nowrap;
  transform:rotate(var(--cr,-1.5deg));opacity:.9;text-shadow:0 0 .02em rgba(0,0,0,.4)}
.pl-sig{position:absolute;left:4em;right:4em;top:-3em;bottom:-2em;overflow:visible}
.pl-sig svg{width:100%;height:100%;overflow:visible}
/* holds */
.pl-pin{position:absolute;left:calc(50% - 3.6em);top:1.2em;width:7.2em;height:7.2em;transform:translateZ(4px)}
.pl-pin .sh{position:absolute;left:2.2em;top:3em;width:8em;height:6em;border-radius:50%;background:rgba(30,10,0,.55);filter:blur(1em)}
.pl-pin .head{position:absolute;inset:0;border-radius:50%;
  background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.95) 0 6%,rgba(255,255,255,0) 22%),
    radial-gradient(circle at 40% 36%,var(--pc,#e2262e) 0,color-mix(in srgb,var(--pc,#e2262e),black 25%) 55%,color-mix(in srgb,var(--pc,#e2262e),black 62%) 100%);
  box-shadow:inset -.4em -.6em .8em rgba(0,0,0,.35),0 .1em .15em rgba(0,0,0,.4)}
.pl-tape{position:absolute;left:50%;top:-3.6em;width:38em;height:11em;margin-left:-19em;transform:rotate(var(--tr,-4deg)) translateZ(3px);
  filter:drop-shadow(0 .25em .35em rgba(40,25,0,.28))}
.pl-tape i{position:absolute;inset:0;background:linear-gradient(180deg,rgba(244,232,196,.9),rgba(232,216,172,.86));
  clip-path:var(--tclip)}
.pl-tape i::after{content:'';position:absolute;inset:0;background-image:${grainDark};background-size:256px 256px;opacity:1}
.pl-tape i::before{content:'';position:absolute;inset:0;background:linear-gradient(100deg,rgba(255,255,255,0) 30%,rgba(255,255,255,.35) 48%,rgba(255,255,255,0) 60%)}
.pl-clip{position:absolute;left:50%;top:-8.5em;width:26em;margin-left:-13em;transform:translateZ(5px);filter:drop-shadow(.3em .7em .5em rgba(30,10,0,.45))}
.pl-clip svg{width:100%;display:block}
`;
  function injectCSS() { if (document.getElementById('pl-css')) return; const s = document.createElement('style'); s.id = 'pl-css'; makeTiles(); s.textContent = CSS(); document.head.appendChild(s); }

  function rng(seed) { let s = (seed * 9301 + 49297) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  /* a torn tape strip: ragged ends from the seed */
  function tapeClip(r) {
    const L = [], R = [];
    for (let i = 0; i <= 8; i++) { const y = i * 12.5; L.push(`${(r() * 4).toFixed(1)}% ${y}%`); R.push(`${(96 + r() * 4).toFixed(1)}% ${100 - y}%`); }
    return `polygon(${L.concat(R).join(',')})`;
  }

  /* the signature: a signature hand set as SVG text, a second thinner pass for marker bleed, and a code drawn flourish */
  /* the signature: a signature hand set as SVG text, thickened and roughened like a felt marker
     (feMorphology swells the stroke, feTurbulence + feDisplacementMap make the hand wobble and the ink bleed),
     plus a code drawn flourish under it */
  let sigN = 0;
  function signatureSVG(name, no, color, r) {
    const id = 'plsig' + (++sigN);
    const fl = `M ${8 + r() * 6} ${80 + r() * 4} C ${40} ${94}, ${120} ${72 + r() * 8}, ${190 + r() * 20} ${82 + r() * 6} S ${280} ${70}, ${300 + r() * 20} ${62 + r() * 8}`;
    return `<svg viewBox="0 0 330 100" preserveAspectRatio="xMidYMid meet">
      <defs><filter id="${id}" x="-5%" y="-20%" width="110%" height="140%">
        <feMorphology operator="dilate" radius=".3" in="SourceGraphic" result="fat"/>
        <feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="${Math.round(r() * 90)}" result="t"/>
        <feDisplacementMap in="fat" in2="t" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="ink"/>
        <feComponentTransfer in="t" result="tt"><feFuncA type="linear" slope="0" intercept="1"/></feComponentTransfer>
        <feGaussianBlur in="ink" stdDeviation=".25"/></filter></defs>
      <g fill="${color}" stroke="${color}" filter="url(#${id})" transform="rotate(${(-4 + r() * 3).toFixed(1)} 160 50)">
        <text x="160" y="68" text-anchor="middle" font-family="'Mrs Saint Delafield',cursive" font-size="70" stroke-width=".8" stroke-linejoin="round">${name}${no ? `<tspan dx="8" dy="-16" font-family="'Permanent Marker',cursive" font-size="24" stroke-width=".3">${no}</tspan>` : ''}</text>
        <path d="${fl}" fill="none" stroke-width="2.8" stroke-linecap="round"/>
      </g></svg>`;
  }

  function clipSVG() {
    return `<svg viewBox="0 0 200 130"><defs>
      <linearGradient id="cm" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d42"/><stop offset=".45" stop-color="#15171a"/><stop offset="1" stop-color="#2b2e33"/></linearGradient>
      <linearGradient id="cw" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#8d939a"/><stop offset=".3" stop-color="#f4f6f8"/><stop offset=".6" stop-color="#9aa1a8"/><stop offset="1" stop-color="#dfe3e7"/></linearGradient></defs>
      <path d="M62 4 L52 42 M138 4 L148 42" stroke="url(#cw)" stroke-width="7" fill="none" stroke-linecap="round"/>
      <path d="M62 4 Q100 -6 138 4" stroke="url(#cw)" stroke-width="7" fill="none"/>
      <path d="M36 40 L164 40 L178 118 Q100 128 22 118 Z" fill="url(#cm)"/>
      <path d="M38 42 L162 42" stroke="rgba(255,255,255,.35)" stroke-width="2"/>
      <path d="M26 112 Q100 121 174 112" stroke="rgba(255,255,255,.18)" stroke-width="2" fill="none"/>
      <ellipse cx="52" cy="44" rx="9" ry="5" fill="#0b0c0e"/><ellipse cx="148" cy="44" rx="9" ry="5" fill="#0b0c0e"/></svg>`;
  }

  function polaroid(o = {}) {
    injectCSS();
    const w = o.width || 300, r = rng(o.seed || Math.round(Math.random() * 1e6));
    const el = document.createElement('div');
    el.className = NS; el.dataset.tone = o.tone || 'colour';
    el.style.setProperty('--w', w); el.style.setProperty('--tilt', (o.tilt || 0) + 'deg');
    el.style.setProperty('--cr', (-3 + r() * 4).toFixed(1) + 'deg');
    if (o.tone === 'bw') { el.style.setProperty('--paper1', '#fbfaf6'); el.style.setProperty('--paper2', '#f0eee8'); }
    if (o.tone === 'faded') { el.style.setProperty('--paper1', '#f7f0e0'); el.style.setProperty('--paper2', '#ebe1cb'); }
    let hold = '';
    if (o.hold === 'pin') hold = `<div class="pl-pin" style="--pc:${o.holdColor || '#e2262e'}"><div class="sh"></div><div class="head"></div></div>`;
    if (o.hold === 'tape') hold = `<div class="pl-tape" style="--tr:${(-7 + r() * 14).toFixed(1)}deg;--tclip:${tapeClip(r)}"><i></i></div>`;
    if (o.hold === 'clip') hold = `<div class="pl-clip">${clipSVG()}</div>`;
    const chin = o.signature
      ? `<div class="pl-sig">${signatureSVG(o.signature, o.signNo, o.signColor || '#131318', r)}</div>`
      : (o.caption ? `<div class="pl-cap">${o.caption}</div>` : '');
    el.innerHTML = `
      <div class="pl-cast"><i class="c2"></i><i class="c3"></i><i class="c4"></i><i class="c1"></i></div>
      <div class="pl-body">
        <div class="pl-edge"></div>
        <div class="pl-paper"><div class="fib"></div><div class="tooth"></div><div class="curl"></div><div class="rim"></div><div class="lit"></div></div>
        <div class="pl-print"><div class="img"></div><div class="cast"></div><div class="lift"></div><div class="vig"></div><div class="grn"></div><div class="sheen"></div><div class="lip"></div></div>
        <div class="pl-chin">${chin}</div>
        ${hold}
      </div>`;
    const slot = el.querySelector('.pl-print .img');
    if (typeof o.content === 'string') slot.innerHTML = o.content; else if (o.content) slot.appendChild(o.content);
    return el;
  }

  /* ready made prints */
  polaroid.teamPrint = (t, logoSrc, ground) => { const g = ground || t.ground || t.primary; return `
    <div style="position:relative;width:100%;height:100%;overflow:hidden;
      background:radial-gradient(90% 70% at 50% 36%,color-mix(in srgb,${g},white 16%) 0%,${g} 52%,color-mix(in srgb,${g},black 48%) 100%)">
      <div style="position:absolute;inset:0;background:repeating-linear-gradient(115deg,rgba(255,255,255,.035) 0 2em,rgba(255,255,255,0) 2em 5em)"></div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:20%;background:linear-gradient(180deg,rgba(0,0,0,0),rgba(0,0,0,.28))"></div>
      <img src="${logoSrc}" style="position:absolute;left:14%;top:14%;width:72%;height:66%;object-fit:contain;
        filter:drop-shadow(0 .9em 1.1em rgba(0,0,0,.45)) drop-shadow(0 0 .25em rgba(0,0,0,.25))">
    </div>`; };
  polaroid.facePrint = (src, ground) => `
    <div style="position:relative;width:100%;height:100%;overflow:hidden;
      background:radial-gradient(80% 70% at 50% 30%,color-mix(in srgb,${ground},white 22%),${ground} 60%,color-mix(in srgb,${ground},black 45%))">
      <img src="${src}" style="position:absolute;left:-12%;top:6%;width:124%;height:auto;filter:drop-shadow(0 1em 2em rgba(0,0,0,.35))">
    </div>`;

  /* pick a print ground the logo reads on: the primary, unless the logo is mostly that colour (Texas burnt orange on burnt orange),
     then the darkest or lightest brand colour that contrasts. Measured from the logo pixels. */
  const hexRGB = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.substr(i, 2), 16)); };
  const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);
  polaroid.pickGround = (t, src) => new Promise(res => {
    const im = new Image(); im.onload = () => {
      const c = document.createElement('canvas'), w = c.width = 64, h = c.height = Math.max(8, Math.round(64 * im.height / im.width));
      const x = c.getContext('2d'); x.drawImage(im, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data;
      const P = hexRGB(t.primary); let near = 0, all = 0;
      for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 128) { all++; if (dist([d[i], d[i + 1], d[i + 2]], P) < 70) near++; }
      if (near / Math.max(1, all) < .35) return res(t.primary);
      const lum = c => .3 * c[0] + .59 * c[1] + .11 * c[2];
      const cands = [t.secondary, t.accent].filter(Boolean).map(hexRGB).filter(c => lum(c) < 225 && dist(c, P) > 150);
      const pick = cands[0] || hexRGB('#f1ece2');   // secondary first, then accent, then cream
      res('#' + pick.map(v => v.toString(16).padStart(2, '0')).join(''));
    }; im.onerror = () => res(t.primary); im.src = src;
  });

  /* pointer tilt + moving light */
  polaroid.attach = (stage, scaleOf) => {
    stage.style.setProperty('--lx', .38); stage.style.setProperty('--ly', .3);
    stage.addEventListener('pointermove', e => {
      const sr = stage.getBoundingClientRect();
      stage.style.setProperty('--lx', ((e.clientX - sr.left) / sr.width).toFixed(3));
      stage.style.setProperty('--ly', ((e.clientY - sr.top) / sr.height).toFixed(3));
    });
    stage.querySelectorAll('.pl').forEach(pl => {
      const body = pl.querySelector('.pl-body');
      pl.addEventListener('pointermove', e => {
        const r = body.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        pl.classList.add('live');
        pl.style.setProperty('--ry', (x * 22).toFixed(2)); pl.style.setProperty('--rx', (-y * 22).toFixed(2));
      });
      pl.addEventListener('pointerleave', () => { pl.classList.remove('live'); pl.style.setProperty('--ry', 0); pl.style.setProperty('--rx', 0); });
    });
  };
  root.polaroid = polaroid;
})(window);
