/* parts/panel.js: Gameday parts round 3, PANEL (order 5). His pick: round 2's folded stat sheet (B) with the cut stock
   sheet's title (A) on top, made premium.
   One piece:
   1  a die cut name strip (lib/sticker.js, matte card stock) across the top edge of the sheet, half on it and half off,
      held down with two kraft tape corners (torn edges from a seed, KRLabel.torn)
   2  order: the strip lands (drops, settles with a small bounce, its shadow tightens), then the sheet unfolds under it
      top fold first (round 2's unfold), the tape is pressed on, then the numbers print one stat after another
   3  the sheet is the real paper (ground.paper from lib/grounds/gen/grounds-a.js); each crease has a lit side and a
      shaded side (lamp upper left), real paper edges and a contact shadow
   4  hover lifts the sheet a little; the sheen runs through KRShine (matte), never locked to the pointer
   Data: Jaxon Smith-Njigba, Seahawks WR, No. 11, Ohio State. nflverse player_stats_season 2024 REG: 17 GP, 100 REC,
   1,130 YDS, 6 TD, 137 targets (yards per catch and per game worked out from those). Same as round 2: the player stays
   for every team, only the team ink changes.
   GD.kit.panel(el, ctx, {first, last, line, season, stats:[{k,v}], width}) -> {el, replay, destroy} */
(function () {
  'use strict';
  const P = 'r3pn';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const DEF = {
    first: 'Jaxon', last: 'Smith-Njigba', line: 'Seahawks WR, No. 11, Ohio State', season: '2024 regular season',
    stats: [{ k: 'Receiving yards', v: '1,130' }, { k: 'Catches', v: '100' }, { k: 'TD', v: '6' },
      { k: 'Games', v: '17' }, { k: 'Targets', v: '137' }, { k: 'Yards per catch', v: '11.3' }, { k: 'Yards per game', v: '66.5' }],
  };
  const BH = 136;           // band height: the sheet is folded in three
  const TOP = 74;           // room above the sheet for the half of the strip that sits off it

  /* the paper, made once per size */
  const PAPER = new Map();
  function paperURL(w, h) {
    const k = w + 'x' + h;
    if (!PAPER.has(k)) {
      let u = '';
      try { if (window.ground && ground.paper) u = ground.paper({ w, h, tone: '#F4EDDE', seed: 23, grain: .95, edges: .32 }).toDataURL('image/jpeg', .9); } catch (e) { console.warn('panel paper', e); }
      PAPER.set(k, u);
    }
    return PAPER.get(k);
  }
  /* ink grain: printed type never sits at one flat density */
  const INK = `url("data:image/svg+xml;base64,${btoa(`<svg xmlns='http://www.w3.org/2000/svg' width='260' height='260'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' seed='9'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.75 1.42'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;
  const INK2 = `url("data:image/svg+xml;base64,${btoa(`<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.012 .03' numOctaves='2' seed='3'/><feColorMatrix values='0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -.9 1.5'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`)}")`;
  const FIBRE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.7 2.5' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .45  0 0 0 0 .4  0 0 0 0 .3  0 0 0 .5 -.12'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;

  function css() {
    if (document.getElementById(P + '-css')) return;
    const s = document.createElement('style'); s.id = P + '-css';
    s.textContent = `
.${P}{position:relative;flex:none;color:var(--kr-ink);--sht:70 52 30}
.${P} *{box-sizing:border-box}
.${P}-lift{position:absolute;left:0;top:${TOP}px;transition:transform 260ms var(--kr-ease-out)}
.${P}.is-hover .${P}-lift{transform:translate(-1px,-3px)}

/* shadows: a tight contact line where the sheet meets the board, and a soft one falling down right */
.${P}-sh{position:absolute;left:0;right:0;top:0;height:100%;pointer-events:none}
.${P}-sh i{position:absolute;inset:0}
.${P}-sh .s{background:rgb(var(--sht)/.34);filter:blur(14px);transform:translate(9px,13px);transition:transform 260ms var(--kr-ease-out),filter 260ms,opacity 260ms}
.${P}-sh .c{background:rgb(var(--sht)/.5);filter:blur(1.4px);transform:translate(1px,2px);transition:transform 260ms var(--kr-ease-out),opacity 260ms}
.${P}.is-hover .${P}-sh .s{transform:translate(13px,20px);filter:blur(20px);opacity:.9}
.${P}.is-hover .${P}-sh .c{transform:translate(2px,4px);opacity:.55}

.${P}-band{position:absolute;left:0;height:${BH}px;transform-style:preserve-3d}
.${P}-b1{top:0;transform-origin:50% 100%}.${P}-b2{top:${BH}px}.${P}-b3{top:${BH * 2}px;transform-origin:50% 0}
.${P}-f{position:absolute;inset:0;backface-visibility:hidden;-webkit-backface-visibility:hidden;overflow:hidden}
.${P}-bk{transform:rotateX(180deg)}
.${P}-bk::before{content:"";position:absolute;inset:0;background:rgb(120 96 60/.1)}
/* paper edges: the cut catches the lamp on the top and left, falls off on the bottom and right */
.${P}-b1 .${P}-fr{box-shadow:inset 0 1.5px 0 rgb(255 253 246/.85),inset 1.5px 0 0 rgb(255 253 246/.7),inset -1px 0 0 rgb(110 84 50/.28)}
.${P}-b2 .${P}-fr{box-shadow:inset 1.5px 0 0 rgb(255 253 246/.7),inset -1px 0 0 rgb(110 84 50/.28)}
.${P}-b3 .${P}-fr{box-shadow:inset 0 -1.5px 0 rgb(110 84 50/.34),inset 1.5px 0 0 rgb(255 253 246/.7),inset -1px 0 0 rgb(110 84 50/.28)}
.${P}-bk{box-shadow:inset 0 0 0 1px rgb(110 84 50/.2)}
/* the creases: both folds were made over the front, so each opens as a valley. Lamp upper left: the face just above
   a crease tips away from it (shade), the face just below tips toward it (lit), and the crushed fibre is a hairline */
.${P}-cr{position:absolute;left:0;right:0;pointer-events:none}
.${P}-cr.up{bottom:0;height:34px;background:linear-gradient(180deg,rgb(90 66 34/0),rgb(90 66 34/.07) 70%,rgb(90 66 34/.16));
  box-shadow:inset 0 -1px 0 rgb(80 58 30/.32)}
.${P}-cr.dn{top:0;height:30px;background:linear-gradient(180deg,rgb(255 252 242/.55),rgb(255 252 242/.18) 40%,rgb(255 252 242/0));
  box-shadow:inset 0 1px 0 rgb(255 255 250/.8)}
.${P}-cr.dn::after{content:"";position:absolute;left:0;right:0;top:1px;height:1px;background:rgb(80 58 30/.12)}
.${P}-lt{position:absolute;inset:0;pointer-events:none}
/* the sheen: KRShine moves the hot spot (matte: barely, on its own spring) */
.${P}-sheen{position:absolute;inset:0;pointer-events:none;mix-blend-mode:soft-light;
  background:radial-gradient(55% 150% at calc(var(--lx,.38) * 100%) calc(var(--ly,.25) * 300% - var(--bi) * 100%),rgb(255 252 240/calc(var(--shine,.2) * 1.6)),rgb(255 252 240/0) 70%)}

/* printed matter on the sheet */
.${P}-ink{color:var(--ink);mix-blend-mode:multiply;-webkit-mask-image:${INK},${INK2};mask-image:${INK},${INK2};-webkit-mask-composite:source-in;mask-composite:intersect;
  -webkit-mask-size:260px 260px,300px 300px;mask-size:260px 260px,300px 300px}
.${P}-lab{display:block;font:700 28px/1 var(--kr-font-label);letter-spacing:.08em;text-transform:uppercase;color:var(--kr-ink-soft);white-space:nowrap}
.${P}-num{display:block;font:800 60px/.9 var(--kr-font-num);font-variant-numeric:tabular-nums;white-space:nowrap}
.${P}-who{position:absolute;left:38px;right:340px;bottom:20px;font:500 30px/1 var(--kr-font-body);color:var(--kr-ink-soft);white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.${P}-mark{position:absolute;right:34px;top:14px;bottom:18px;display:flex;flex-direction:column;align-items:flex-end;justify-content:space-between}
.${P}-mark img{height:66px;width:auto;mix-blend-mode:multiply;opacity:.92}
.${P}-row2{position:absolute;inset:0 56px 0 38px;display:flex;align-items:center;justify-content:space-between}
.${P}-hero{display:flex;align-items:center;gap:16px}
.${P}-hero .${P}-num{font-size:118px;letter-spacing:-.01em}
.${P}-hero .${P}-lab{line-height:1.1}
.${P}-rule{flex:none;width:2px;height:96px;background:var(--ink);opacity:.22}
.${P}-st{display:flex;flex-direction:column;gap:6px}
.${P}-row2 .${P}-st .${P}-num{font-size:84px}
.${P}-row3{position:absolute;inset:0 30px 0 38px;display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));align-items:center;column-gap:24px}
.${P}-out{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;gap:18px}
.${P}-out img{height:64px;mix-blend-mode:multiply}
.${P}-out .${P}-lab{font-size:32px;color:var(--ink)}

/* the strip and the tape sit above the sheet, outside its 3D folds */
.${P}-strip{position:absolute;z-index:3;pointer-events:none}
.${P}-strip .st{left:50%;top:50%}
.${P}-tape{position:absolute;z-index:4;width:128px;height:44px;pointer-events:none;
  filter:drop-shadow(0 1px .6px rgb(70 52 30/.42)) drop-shadow(2px 4px 4px rgb(70 52 30/.2))}
.${P}-tape i{position:absolute;inset:0;background-color:#c9a77a;opacity:.94;
  background-image:linear-gradient(180deg,rgb(255 255 255/.24),rgb(255 255 255/0) 38%,rgb(0 0 0/0) 70%,rgb(80 50 20/.12)),${FIBRE}}
.${P}-tape i::after{content:"";position:absolute;left:58%;top:0;bottom:0;width:2px;background:linear-gradient(90deg,rgb(0 0 0/.06),rgb(255 255 255/.42));transform:skewX(-6deg)}
.${P}-narrow .${P}-mark .${P}-lab{display:none}
.${P}-t1{width:112px}
.${P}-pend .${P}-strip,.${P}-pend .${P}-tape{visibility:hidden}
`;
    document.head.appendChild(s);
  }

  /* the name strip artwork: matte card stock in the team's dark colour, the first name small, the last name big */
  async function stripArt(first, last, L, FS) {
    try { await Promise.all([document.fonts.load('400 86px Anton'), document.fonts.load('700 34px "Barlow Condensed"')]); } catch (e) {}
    const q = 2, fs = 34, H = Math.round(FS * 1.16), padL = 34, gap = 20, padR = 30;
    const c = document.createElement('canvas'), x = c.getContext('2d');
    const F1 = `700 ${fs * q}px "Barlow Condensed"`, F2 = `400 ${FS * q}px Anton`;
    const ls1 = Math.round(fs * .14 * q);
    x.font = F1; if ('letterSpacing' in x) x.letterSpacing = ls1 + 'px';
    const w1 = x.measureText(first.toUpperCase()).width;
    x.font = F2; if ('letterSpacing' in x) x.letterSpacing = Math.round(FS * .01 * q) + 'px';
    const m2 = x.measureText(last.toUpperCase()), w2 = m2.width, cap = (m2.actualBoundingBoxAscent || FS * q * .74);
    c.width = Math.ceil(padL * q + w1 + gap * q + w2 + padR * q); c.height = H * q;
    // card: team dark, a hair lighter toward the lamp, fine speckle
    const g = x.createLinearGradient(0, 0, c.width * .3, c.height);
    g.addColorStop(0, mix(L.dark, '#ffffff', .1)); g.addColorStop(1, mix(L.dark, '#000000', .1));
    x.fillStyle = g; x.fillRect(0, 0, c.width, c.height);
    let s = 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < c.width * c.height / 90; i++) { x.fillStyle = r() < .5 ? `rgba(255,255,255,${.03 + r() * .05})` : `rgba(0,0,0,${.04 + r() * .06})`; x.fillRect(r() * c.width, r() * c.height, 1.5, 1.5); }
    // a bar of the second colour down the left end
    x.fillStyle = L.accent; x.fillRect(0, 0, 12 * q, c.height);
    const base = Math.round((c.height + cap) / 2);
    x.fillStyle = L.accent2; x.font = F1; if ('letterSpacing' in x) x.letterSpacing = ls1 + 'px';
    x.textBaseline = 'alphabetic'; x.fillText(first.toUpperCase(), padL * q, base);
    x.fillStyle = '#F5EFE2'; x.font = F2; if ('letterSpacing' in x) x.letterSpacing = Math.round(FS * .01 * q) + 'px';
    x.fillText(last.toUpperCase(), padL * q + w1 + gap * q, base);
    return { url: c.toDataURL('image/png'), w: c.width / q, h: H };
  }
  const hx = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const mix = (a, b, t) => { const A = hx(a), B = hx(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };

  function build(el, ctx, o = {}) {
    css();
    const d = Object.assign({}, DEF, o), W = Math.round(d.width || 1100), H = BH * 3, t = ctx.team;
    const K = window.KRLabel, Lk = K.look(t);
    // strip colours: the card is the dark team colour; the bar and the first name take the bright colour when it reads
    const brightOK = K.lum(Lk.bright) < .8 && K.contrast(Lk.bright, Lk.dark) >= 2.4;
    const L = { dark: Lk.dark, accent: brightOK ? Lk.bright : '#F5EFE2', accent2: brightOK ? Lk.bright : 'rgba(245,239,226,.78)' };
    const still = () => ctx.STATIC || RM();
    // band 3 holds only as many stats as fit at this width (never shrinks type under the floor)
    const stats = d.stats || [], top = stats.slice(0, 3), rest = stats.slice(3, 3 + Math.max(1, Math.floor((W - 68) / 236)));

    const w = document.createElement('div');
    w.className = `${P} ${P}-pend`;
    w.style.cssText = `width:${W}px;height:${TOP + H + 14}px;--ink:${Lk.ink}`;
    if (W < 1000) w.classList.add(`${P}-narrow`);
    const pu = paperURL(W, H), bg = pu ? `background-image:url(${pu});background-size:${W}px ${H}px;` : 'background:#F3ECDD;';
    const face = (n, inner, cls = '') => `<div class="${P}-f ${P}-fr" style="${bg}background-position:0 ${-(n - 1) * BH}px;--bi:${n - 1}">${inner}<div class="${P}-lt"></div><div class="${P}-sheen"></div>${cls}</div>`;
    const back = (n, inner) => `<div class="${P}-f ${P}-bk" style="${bg}background-position:${-0}px ${-(3 - n) * BH}px;--bi:${3 - n}">${inner || ''}<div class="${P}-lt"></div></div>`;
    const st = (s, i) => `<div class="${P}-st"><span class="${P}-num ${P}-ink" data-i="${i}">${esc(s.v)}</span><span class="${P}-lab" data-l="${i}">${esc(s.k)}</span></div>`;
    const hero = top[0] ? `<div class="${P}-hero"><span class="${P}-num ${P}-ink" data-i="0">${esc(top[0].v)}</span><span class="${P}-lab" data-l="0">${esc(top[0].k).replace(' ', '<br>')}</span></div>` : '';
    const logo = t.logo ? `<img src="${esc(ctx.img + t.logo)}" alt="">` : '';
    w.innerHTML = `<div class="${P}-lift" style="width:${W}px;height:${H}px">
        <div class="${P}-sh"><i class="s"></i><i class="c"></i></div>
        <div class="${P}-sheet" role="group" aria-label="${esc(d.first + ' ' + d.last)}, ${esc(d.season)}">
          <div class="${P}-band ${P}-b2" style="width:${W}px">${face(2, `<div class="${P}-row2">${hero}${top.slice(1).map((s, i) => `<i class="${P}-rule"></i>${st(s, i + 1)}`).join('')}</div>`, `<i class="${P}-cr dn"></i><i class="${P}-cr up"></i>`)}</div>
          <div class="${P}-band ${P}-b3" style="width:${W}px">${face(3, `<div class="${P}-row3">${rest.map((s, i) => st(s, i + 3)).join('')}</div>`, `<i class="${P}-cr dn"></i>`)}${back(3)}</div>
          <div class="${P}-band ${P}-b1" style="width:${W}px">${face(1, `<div class="${P}-who">${esc(d.line)}</div><div class="${P}-mark">${logo}<span class="${P}-lab">${esc(d.season)}</span></div>`, `<i class="${P}-cr up"></i>`)}
            ${back(1, `<div class="${P}-out">${logo}<span class="${P}-lab">${esc(d.season)}</span></div>`)}</div>
        </div>
        <div class="${P}-strip"></div>
        <div class="${P}-tape ${P}-t1"><i style="clip-path:${K.torn(41)}"></i></div>
        <div class="${P}-tape ${P}-t2"><i style="clip-path:${K.torn(58)}"></i></div>
      </div>`;
    el.appendChild(w);

    const lift = w.querySelector(`.${P}-lift`), b1 = w.querySelector(`.${P}-b1`), b3 = w.querySelector(`.${P}-b3`), sh = w.querySelector(`.${P}-sh`);
    const strip = w.querySelector(`.${P}-strip`), t1 = w.querySelector(`.${P}-t1`), t2 = w.querySelector(`.${P}-t2`);
    const nums = [...w.querySelectorAll('[data-i]')].sort((a, b) => a.dataset.i - b.dataset.i), labs = [...w.querySelectorAll('[data-l]')];
    // ink never prints at one density: each number gets its own patch of the grain, and a hair of tilt off the press
    nums.forEach((n, i) => { const a = (i * 97) % 260, b = (i * 61 + 40) % 300; n.style.webkitMaskPosition = n.style.maskPosition = `${a}px ${b}px,${b}px ${a}px`;
      n.style.transform = `rotate(${((i * 37) % 7 - 3) * .1}deg)`; n.dataset.rot = n.style.transform; });
    const shines = [];
    if (window.KRShine) shines.push(KRShine.add(lift, { material: 'matte', seed: 23 }));

    /* the folds: the lamp is upper left, so a fold tipping its face up toward it brightens, one tipping away darkens */
    const lt = b => [...b.querySelectorAll(`.${P}-lt`)];
    function set(a1, a3) {
      b1.style.transform = `perspective(1600px) rotateX(${a1}deg)`; b3.style.transform = `perspective(1600px) rotateX(${a3}deg)`;
      const l1 = Math.sin(-a1 * Math.PI / 180), l3 = Math.sin(a3 * Math.PI / 180);
      lt(b1).forEach(x => x.style.background = `rgba(${l1 > 0 ? '255,250,238' : '60,40,15'},${Math.min(.5, Math.abs(l1) * .55).toFixed(3)})`);
      lt(b3).forEach(x => x.style.background = `rgba(60,40,15,${Math.min(.5, Math.abs(l3) * .6).toFixed(3)})`);
    }
    const REST = [-3, 4], FLEX = [-6, 7], SHUT = [-180, 180];
    let A = REST.slice(), raf = 0, dead = false, timers = [], hover = false, opened = false;
    function tween(to, D, delays) {
      cancelAnimationFrame(raf); const from = A.slice(), t0 = performance.now();
      const ez = q => q < .5 ? 4 * q * q * q : 1 - Math.pow(-2 * q + 2, 3) / 2;
      const f = now => { if (dead) return; let more = false;
        A = from.map((v, i) => { const q = Math.max(0, Math.min(1, (now - t0 - delays[i]) / D)); if (q < 1) more = true; return v + (to[i] - v) * ez(q); });
        set(A[0], A[1]); if (more) raf = requestAnimationFrame(f); };
      raf = requestAnimationFrame(f);
    }
    function shadow(rows, ms) {    // the shadow follows the paper as each fold opens
      sh.style.transition = ms ? `top ${ms}ms cubic-bezier(.4,0,.2,1),height ${ms}ms cubic-bezier(.4,0,.2,1)` : 'none';
      sh.style.top = (rows === 1 ? BH : 0) + 'px'; sh.style.height = rows * BH + 'px';
    }
    const at = (ms, f) => timers.push(setTimeout(() => { if (!dead) f(); }, ms));
    const anim = (e, k, op) => e.animate(k, Object.assign({ fill: 'backwards' }, op));

    // the strip: made async (fonts, die cut), placed half off the top edge, tape over two corners
    let geo = null;
    const ready = (async () => {
      if (!window.sticker) return;
      const art = await stripArt(d.first, d.last, L, W < 1000 ? 72 : 86); if (dead) return;
      const bd = 9, sc = sticker(art.url, { shape: 'die-cut', finish: 'matte', size: art.w, border: bd, wear: .12, tilt: -1.4 });
      await sc.ready; if (dead) return;
      strip.appendChild(sc);
      const sw = sc.offsetWidth, shh = sc.offsetHeight, pad = bd * 1.9 + 3;
      const left = W > 1000 ? -16 : 0;
      strip.style.cssText = `left:${left}px;top:${-shh / 2}px;width:${sw}px;height:${shh}px`;
      if (window.KRShine) shines.push(KRShine.add(strip, { material: 'matte', seed: 71 }));
      // kraft tape over two opposite corners: top left (runs off onto the board), bottom right (onto the sheet)
      const ex = pad - bd, ey = pad - bd;
      t1.style.cssText = `left:${left + ex - 56 + 14}px;top:${-shh / 2 + ey - 22 + 12}px;transform:rotate(-40deg)`;
      t2.style.cssText = `left:${left + sw - ex - 64 - 16}px;top:${-shh / 2 + shh - ey - 22 - 4}px;transform:rotate(-47deg)`;
      geo = { t1: t1.style.transform, t2: t2.style.transform };
    })().catch(e => console.warn('panel strip', e));

    function finalState() {
      A = REST.slice(); set(...A); shadow(3, 0); opened = true;
    }
    function enter() {
      w.getAnimations({ subtree: true }).forEach(a => a.cancel());
      timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); opened = false;
      if (still()) { finalState(); ready.then(() => { if (!dead) { w.classList.remove(`${P}-pend`); w.dataset.ready = '1'; } }); return; }
      // folded packet waits on the board, the strip is not down yet
      A = SHUT.slice(); set(...A); shadow(1, 0);
      w.classList.add(`${P}-pend`);
      anim(lift, [{ opacity: 0, transform: 'translate(18px,-26px) rotate(2.5deg)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.25,.9,.3,1)' });
      ready.then(() => {
        if (dead) return;
        w.classList.remove(`${P}-pend`); w.dataset.ready = '1';
        const T = 160;
        // 1 the strip drops, lands, a small bounce, the shadow tightens to the card
        anim(strip, [
          { opacity: 0, transform: 'translate(16px,-70px) rotate(-5deg) scale(1.1)', filter: 'drop-shadow(14px 30px 16px rgb(40 22 4/.38))' },
          { opacity: 1, transform: 'translate(0,2px) rotate(.2deg) scale(.992)', filter: 'drop-shadow(1px 2px 1px rgb(40 22 4/.08))', offset: .62 },
          { opacity: 1, transform: 'translate(0,-3px) rotate(-.1deg) scale(1.004)', filter: 'drop-shadow(3px 6px 4px rgb(40 22 4/.14))', offset: .8 },
          { opacity: 1, transform: 'none', filter: 'drop-shadow(0 0 0 rgb(40 22 4/0))' }], { duration: 560, delay: T, easing: 'cubic-bezier(.3,.6,.3,1)' });
        // 2 the sheet unfolds under it, top fold first
        const U = T + 600;
        at(U, () => { shadow(2, 460); tween(REST, 470, [0, 320]); });
        at(U + 320, () => shadow(3, 470));
        // the tape is pressed on once the top fold is down
        const tp = (e, rot, dl) => anim(e, [{ opacity: 0, transform: `translate(-6px,-14px) ${rot} scale(1.12)` }, { opacity: 1, transform: `${rot} scale(.98)`, offset: .75 }, { opacity: 1, transform: rot }],
          { duration: 230, delay: dl, easing: 'cubic-bezier(.3,.9,.4,1)' });
        if (geo) { tp(t1, geo.t1, U + 430); tp(t2, geo.t2, U + 520); }
        // 3 the numbers print, one stat after another: the plate comes down, the ink lands heavy, then settles
        const N = U + 880;
        nums.forEach((n, i) => {
          const r = n.dataset.rot || '';
          anim(n, [{ opacity: 0, transform: `${r} scale(1.045)`, filter: 'blur(1.2px)' },
            { opacity: .96, transform: `${r} scale(.988)`, filter: 'blur(0) brightness(.72)', offset: .38 },
            { opacity: 1, transform: `${r} scale(1)`, filter: 'brightness(1)' }], { duration: 300, delay: N + i * 125, easing: 'cubic-bezier(.4,0,.2,1)' });
        });
        labs.forEach(l => anim(l, [{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: N + (+l.dataset.l) * 125 + 140 }));
        at(N + nums.length * 125 + 300, () => { opened = true; if (hover) tween(FLEX, 260, [0, 0]); });
      });
    }

    lift.addEventListener('pointerenter', () => { hover = true; w.classList.add('is-hover'); if (opened && !still()) tween(FLEX, 280, [0, 40]); });
    lift.addEventListener('pointerleave', () => { hover = false; w.classList.remove('is-hover'); if (opened && !still()) tween(REST, 340, [0, 40]); });
    w.__fold = (a1, a3) => { cancelAnimationFrame(raf); A = [a1, a3]; set(a1, a3); };   // headless shots: hold a fold angle

    enter();
    return {
      el: w,
      replay() { enter(); },
      destroy() { dead = true; cancelAnimationFrame(raf); timers.forEach(clearTimeout); shines.forEach(s => s.remove()); w.remove(); },
    };
  }

  GD.kit.panel = (el, ctx, opts) => build(el, ctx, opts);

  GD.register('panel', {
    order: 5, tab: 'Panel', title: 'Panel',
    sub: 'The folded stat sheet with the die cut name strip taped across its top: Jaxon Smith-Njigba, 2024 regular season (nflverse).',
    options: [{
      name: 'Folded stat sheet, taped name strip',
      how: 'The name strip lands, the sheet unfolds under it top fold first, then each stat prints like a press. Lifts on hover.',
      mount(el, ctx) {
        const width = Math.min(1120, Math.max(760, (el.clientWidth || 1700) - 120));
        const h = build(el, ctx, { width });
        return { replay: h.replay, destroy: h.destroy };
      },
    }],
  });
})();
