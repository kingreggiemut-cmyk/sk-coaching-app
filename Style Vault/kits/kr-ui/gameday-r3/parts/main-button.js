/* Gameday round 3: MAIN BUTTON (order 2). His round 2 picks put together: the cut stock block that sinks into a dent
   (option A) wearing the Varsity card name bar (option C): team logo chip, kicker, big label, and a separate number box.
   - The bar and the number box are two thick pieces of cut card stock standing in one debossed well pressed into the
     sheet. Their cut edges show on the lower right (lamp upper left), plies and all.
   - Hover: both lift a few px and lean toward the pointer, shadow grows. Sheen comes from KRShine (its own spring and
     idle glints), never straight off the mouse.
   - Press: the bar sinks into the well and its shadow collapses; the number box follows 70 ms later.
   - Hold to confirm (1.2 s): ink rolls across the bar with a ragged wet leading edge and dry gaps. Let go early and it
     rolls back. Full ink ends on the SIMMED stamp. Esc cancels. Space or Enter hold works the same.
   The thickness is one registered property, --z (how far the face stands above the well floor): the face offset, the
   edge strips and the cast shadow all read it, so one transition moves the whole block.
   GD.kit.mainButton(el, ctx, {kicker, label, num, onConfirm, hold, disabled}) -> {el, replay, destroy} */
(function () {
  'use strict';
  const P = 'gmb';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const noise = (bf, m, n = 3) => KRPaper.noise(bf, m, n, 240);   // shared helper: lib/ui/paper.js
  const GRAIN = noise('1.1', '0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .18  0 0 0 .6 -.1');
  const FIBRE = noise('.6 2.8', '0 0 0 0 .42  0 0 0 0 .36  0 0 0 0 .26  0 0 0 .55 -.12', 2);
  const DRY = noise('.05 .75', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -12 9.3', 3);      // ink coverage: mostly solid, dry streaks along the roll
  const STAMPM = noise('.85', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 6 -1.9', 2);       // stamp ink with dry gaps
  const LOCK = '<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11 V8.2 a4 4 0 0 1 8 0 V11" fill="none" stroke="currentColor" stroke-width="2.6"/><rect x="5.5" y="10.5" width="13" height="10" rx="2" fill="currentColor"/></svg>';

  function css() {
    if (document.getElementById(P + '-css')) return;
    const s = document.createElement('style'); s.id = P + '-css';
    s.textContent = `
@property --z{syntax:'<length>';inherits:true;initial-value:12px}
.${P}-board{position:relative;width:100%;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:54px;color:var(--kr-ink)}
.${P}-row{display:flex;gap:22px;justify-content:center;align-items:flex-end}
.${P}-row figure{position:relative;margin:0;display:flex;flex-direction:column;align-items:center;gap:16px}
.${P}-row figcaption{font:700 28px/1 var(--kr-font-label);letter-spacing:.1em;text-transform:uppercase;color:var(--kr-ink-soft)}

/* ---------- the well: a dent pressed into the sheet, the pieces stand in it ---------- */
.${P}{--zr:12px;--zh:18px;--zp:2px;--zd:5px;--pad:12px;--gap:12px;position:relative;display:inline-block;padding:var(--pad);
  --cut:#cfc1a2;--cut2:#b5a585;--cream:#f6eedb}
.${P} *{box-sizing:border-box}
.${P}::before{content:"";position:absolute;inset:0;border-radius:12px;pointer-events:none;
  background:linear-gradient(135deg,rgb(70 52 30/.2),rgb(70 52 30/.09) 45%,rgb(70 52 30/.04)),${FIBRE};background-size:auto,240px;
  box-shadow:inset 4px 6px 10px rgb(70 52 30/.5),inset 1px 2px 2px rgb(70 52 30/.45),inset -2px -2px 0 rgb(255 252 242/.7),inset -4px -5px 8px rgb(255 252 242/.25),
    -1px -1px 0 rgb(70 52 30/.18),1.5px 1.5px 0 rgb(255 252 242/.85)}
.${P} .pcs{position:relative;display:flex;gap:var(--gap);--rx:0deg;--ry:0deg;transform:perspective(1500px) rotateX(var(--rx)) rotateY(var(--ry));
  transition:transform .22s var(--kr-ease-out)}
.${P} button.pcs{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;text-align:left;
  user-select:none;-webkit-user-select:none;touch-action:none;outline:none}
.${P} .pcs:focus-visible .main .face{outline:3px solid var(--ring);outline-offset:5px}

/* ---------- one piece of cut stock. --z = height of the face above the well floor ---------- */
.${P} .pc{position:relative;--z:var(--zr);--zx:calc(var(--z) * .5);transition:--z .3s var(--kr-ease-paper)}
.${P} .sh{position:absolute;inset:0;border-radius:4px;pointer-events:none;
  box-shadow:calc(var(--z) * .35) calc(var(--z) * .75) calc(var(--z) * 1.15) rgb(40 28 14/.34),calc(var(--z) * .12) calc(var(--z) * .22) calc(var(--z) * .3) rgb(40 28 14/.3)}
.${P} .lift{position:relative;display:block;height:100%;transform:translate(calc(var(--zx) * -1),calc(var(--z) * -1))}
.${P} .edge{position:absolute;left:0;top:0;width:calc(100% + var(--zx));height:calc(100% + var(--z));pointer-events:none}
.${P} .edge::before,.${P} .edge::after{content:"";position:absolute}
/* right side: the cut, plies running down it, the printed skin on the face side */
.${P} .edge::before{top:0;bottom:0;right:0;width:var(--zx);clip-path:polygon(0 0,100% var(--z),100% 100%,0 calc(100% - var(--z)));
  background:linear-gradient(90deg,var(--skin) 0 1.5px,transparent 1.5px),repeating-linear-gradient(90deg,rgb(255 250 236/.3) 0 1px,transparent 1px 3px),${FIBRE},var(--cut)}
/* bottom side: in the lamp's shade, darker */
.${P} .edge::after{left:0;right:0;bottom:0;height:var(--z);clip-path:polygon(0 0,calc(100% - var(--zx)) 0,100% 100%,var(--zx) 100%);
  background:linear-gradient(180deg,var(--skin) 0 2px,transparent 2px),repeating-linear-gradient(180deg,rgb(255 250 236/.22) 0 1px,transparent 1px 3px),
    linear-gradient(180deg,rgb(0 0 0/0),rgb(40 28 14/.16)),${FIBRE},var(--cut2)}
.${P} .face{position:absolute;display:block;inset:0;border-radius:3px;overflow:hidden}
/* the card lamp: KRShine drives --lx/--ly/--shine on the face */
.${P} .gl{position:absolute;inset:0;pointer-events:none;z-index:6;mix-blend-mode:screen;
  background:linear-gradient(112deg,rgb(255 255 255/0) calc(var(--lx,.4) * 100% - 22%),rgb(255 248 230/calc(var(--shine,.4) * .2)) calc(var(--lx,.4) * 100%),rgb(255 255 255/0) calc(var(--lx,.4) * 100% + 22%)),
    radial-gradient(70% 140% at calc(var(--lx,.4) * 100%) calc(var(--ly,.3) * 100%),rgb(255 250 236/calc(var(--shine,.4) * .16)),rgb(255 255 255/0) 70%)}

/* main bar: team dark plate, ring rules like the Varsity name bar, cut lip lit from the upper left */
.${P} .main{--skin:color-mix(in srgb,var(--dk),#000 25%)}
.${P} .main .face{background:linear-gradient(180deg,color-mix(in srgb,var(--dk),#fff 7%),color-mix(in srgb,var(--dk) 82%,#000));color:var(--cream);
  box-shadow:inset 0 0 0 3px var(--ring),inset 0 0 0 6px var(--dk),inset 0 0 0 7px rgb(255 255 255/.22)}
.${P} .main .face::before{content:"";position:absolute;inset:0;z-index:5;pointer-events:none;border-radius:3px;
  box-shadow:inset 1.5px 1.5px 0 rgb(255 255 255/.32),inset -1.5px -1.5px 0 rgb(0 0 0/.25)}
.${P} .main .face::after{content:"";position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.5;background:${GRAIN}}
.${P} .row{position:relative;display:flex;align-items:center;height:100%;padding:0 var(--px) 0 var(--px0)}
.${P} .chip{position:relative;z-index:4;flex:none;width:var(--chip);height:var(--chip);border-radius:50%;display:grid;place-items:center;
  background:radial-gradient(circle at 34% 30%,#fffaf0,var(--cream) 60%,#e6dbc3);
  box-shadow:0 0 0 3px #fffdf6,1px 2px 0 3px rgb(40 28 14/.35),3px 6px 8px 2px rgb(10 8 6/.35)}
.${P} .chip img{width:72%;height:72%;object-fit:contain}
.${P} .rule{flex:none;width:2px;align-self:stretch;margin:var(--rulem) var(--rulex);background:linear-gradient(180deg,transparent,var(--ring) 22%,var(--ring) 78%,transparent);opacity:.55}
.${P} .tx{display:flex;flex-direction:column;gap:var(--txg);white-space:nowrap}
.${P} .tx small{font:700 var(--kick)/1 var(--kr-font-label);letter-spacing:.16em;text-transform:uppercase;color:var(--ring)}
.${P} .tx b{font:400 var(--lab)/.92 var(--kr-font-head);letter-spacing:.015em;text-transform:uppercase;color:var(--cream);font-weight:400}
/* the ink: rolled over the plate, its own copy of the type printed dark on it */
.${P} .ink,.${P} .bead{position:absolute;inset:var(--ii);border-radius:2px;z-index:3;pointer-events:none;clip-path:inset(0 100% 0 0)}
.${P} .ink{background:repeating-linear-gradient(0deg,rgb(0 0 0/.05) 0 1px,transparent 1px 4px),linear-gradient(180deg,rgb(255 255 255/.14),rgb(0 0 0/.08)),var(--wet);
  -webkit-mask-image:${DRY};mask-image:${DRY};-webkit-mask-size:240px 120px;mask-size:240px 120px}
.${P} .ink .row{padding-left:calc(var(--px0) + var(--chip) + var(--rulex) * 2 + 2px - var(--ii));padding-right:0}
.${P} .ink .tx small{color:var(--wet-ink);opacity:.8}
.${P} .ink .tx b{color:var(--wet-ink)}
.${P} .bead{background:linear-gradient(90deg,color-mix(in srgb,var(--wet),#000 10%),color-mix(in srgb,var(--wet),#000 28%) 70%,color-mix(in srgb,var(--wet),#fff 25%));opacity:.9}

/* number box: its own cream piece */
.${P} .end{--skin:#e4d8bf}
.${P} .end .face{display:grid;place-items:center;background:radial-gradient(120% 90% at 30% 20%,#fffaf0,var(--cream) 55%,#eadfc8);color:var(--ink);
  font:400 var(--num)/1 var(--kr-font-head);box-shadow:inset 0 0 0 3px var(--dk),inset 0 0 0 6px var(--cream),inset 0 0 0 7px var(--ring)}
.${P} .end .face::before{content:"";position:absolute;inset:0;pointer-events:none;border-radius:3px;box-shadow:inset 1.5px 1.5px 0 rgb(255 255 255/.8),inset -1.5px -1.5px 0 rgb(40 28 14/.18)}
.${P} .end .face::after{content:"";position:absolute;inset:0;pointer-events:none;mix-blend-mode:multiply;opacity:.35;background:${FIBRE}}
.${P} .end .n{position:relative;z-index:2;padding-top:.06em}
.${P} .end .ic{position:relative;z-index:2;width:.62em;height:.62em;opacity:.7}

/* the stamp: lands across the bar on full ink */
.${P} .stamp{position:absolute;left:var(--stx);top:50%;z-index:7;pointer-events:none;opacity:0;padding:.12em .36em .04em;border:var(--stb) solid var(--ink);border-radius:.12em;
  font:400 var(--st)/1 var(--kr-font-head);letter-spacing:.06em;text-transform:uppercase;color:var(--ink);transform:translate(-50%,-50%) rotate(-7deg) scale(1.7);
  -webkit-mask-image:${STAMPM};mask-image:${STAMPM};-webkit-mask-size:240px;mask-size:240px}
.${P}.is-done .ink .tx{opacity:.22;transition:opacity .15s}
.${P}.is-done .stamp{opacity:.93;transform:translate(-50%,-50%) rotate(-7deg) scale(1)}
.${P}.is-done.go-stamp .stamp{animation:${P}-stamp .24s cubic-bezier(.55,0,.8,.2) both}
@keyframes ${P}-stamp{from{opacity:0;transform:translate(-50%,-50%) rotate(-3deg) scale(1.7)}}

/* ---------- states (real ones set by JS, forced copies get the same classes) ---------- */
.${P}.is-hover .pc{--z:var(--zh);transition:--z .26s var(--kr-ease-paper)}
.${P}.is-press .pc{--z:var(--zp);transition:--z .07s cubic-bezier(.3,0,.6,1)}
.${P}.is-press .end{transition-delay:.07s}
.${P}.is-done .pc{--z:var(--zd)}
.${P}.is-press .pcs{--rx:0deg!important;--ry:0deg!important}
.${P}.is-off .pcs{cursor:not-allowed;filter:saturate(.12) brightness(1.06) contrast(.86)}
.${P}.is-off .pc{--z:4px}
.${P}.is-off .tx b{opacity:.62}
.${P}.is-off .chip img{opacity:.6}
.${P}.f-hover .pcs{--rx:2deg;--ry:-2.5deg}

/* entrance: the block drops into its well, bounces once on the floor, the number box a beat behind */
.${P}.go-in .pc{animation:${P}-drop .62s cubic-bezier(.3,.6,.4,1) backwards}
.${P}.go-in .end{animation-delay:.09s}
.${P}.go-in::before{animation:${P}-well .3s ease-out backwards}
@keyframes ${P}-drop{0%{--z:110px;opacity:0}30%{opacity:1}62%{--z:1px}80%{--z:15px}100%{--z:var(--zr)}}
@keyframes ${P}-well{from{opacity:0}}

/* sizes */
.${P}.lg{--zr:15px;--zh:23px;--zp:2px;--pad:16px;--gap:16px;--px0:26px;--px:54px;--chip:138px;--rulex:30px;--rulem:28px;--kick:36px;--lab:120px;--txg:8px;--num:138px;--endw:190px;--h:192px;--st:88px;--stb:7px;--stx:56%;--ii:7px}
.${P}.sm{--zr:7px;--zh:11px;--zp:1px;--zd:3px;--pad:8px;--gap:6px;--px0:9px;--px:14px;--chip:42px;--rulex:8px;--rulem:12px;--lab:28px;--txg:0px;--num:42px;--endw:58px;--h:72px;--st:34px;--stb:4px;--stx:58%;--ii:5px}
.${P}.sm .tx small{display:none}
.${P}.sm .main .face{box-shadow:inset 0 0 0 2px var(--ring),inset 0 0 0 4px var(--dk),inset 0 0 0 5px rgb(255 255 255/.22)}
.${P}.sm .end .face{box-shadow:inset 0 0 0 2px var(--dk),inset 0 0 0 4px var(--cream),inset 0 0 0 5px var(--ring)}
.${P}.sm::before{border-radius:9px}
.${P} .main{height:var(--h)}
.${P} .main .lift{width:auto}
.${P} .main .face{position:relative;height:100%}
.${P} .end{width:var(--endw);height:var(--h)}

/* still: shots and reduced motion */
.${P}.still,.${P}.still *,.${P}.still *::before,.${P}.still *::after,.${P}.still::before{transition:none!important;animation:none!important}
@media (prefers-reduced-motion: reduce){.${P},.${P} *,.${P} *::before,.${P} *::after,.${P}::before{transition:none!important;animation:none!important}}

/* hover help (disabled reason): white tape, opens after the pointer rests 1 second */
.${P}-help{position:absolute;left:50%;bottom:calc(100% + 10px);z-index:20;transform:translateX(-50%) rotate(-1.4deg);pointer-events:none;opacity:0;
  transition:opacity var(--kr-fast);white-space:nowrap;filter:drop-shadow(1px 3px 3px rgb(70 52 30/.35))}
.${P}-help span{display:block;padding:11px 22px 10px;background:var(--kr-tape);font:700 28px/1 var(--kr-font-label);letter-spacing:.04em;color:var(--kr-ink)}
.${P}-help.on{opacity:1}
`;
    document.head.appendChild(s);
  }

  /* seeded random */
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }

  /* team inks: plate = dark, rings and kicker = bright, wet ink = bright (or the dark if the bright is white) */
  function inks(t) {
    const L = KRLabel.look(t), lumB = KRLabel.lum(L.bright);
    const wet = lumB > .85 ? '#f3ead4' : L.bright;
    const wetInk = KRLabel.contrast(wet, L.dark) >= 4 ? L.dark : '#ffffff';
    return { dk: L.dark, ring: lumB > .85 ? '#f3ead4' : L.bright, ink: L.ink, wet, wetInk };
  }

  const isSea = t => /seahawks/i.test(t.key || t.name || '');

  /* one main button. o: {size:'lg'|'sm', kicker, label, num, hold, onConfirm, disabled (reason string), force, seed} */
  function make(host, ctx, o) {
    css();
    const t = ctx.team, I = inks(t), size = o.size || 'lg', still = !!(ctx.STATIC || RM() || o.force);
    const label = o.label || 'Sim to week 9', kicker = o.kicker != null ? o.kicker : (isSea(t) ? 'Next: vs Rams' : '2024 season');
    const num = o.num != null ? String(o.num) : '9', off = !!o.disabled || o.force === 'disabled';
    const w = document.createElement('div');
    w.className = `${P} ${size}${still ? ' still' : ''}${off ? ' is-off' : ''}`;
    [['--dk', I.dk], ['--ring', I.ring], ['--ink', I.ink], ['--wet', I.wet], ['--wet-ink', I.wetInk]].forEach(([k, v]) => w.style.setProperty(k, v));
    const tx = `<span class="tx"><small>${esc(kicker)}</small><b>${esc(label)}</b></span>`;
    const tag = o.force ? 'span' : 'button';
    const aria = o.force ? 'aria-hidden="true"' : `type="button" aria-label="${esc(label)}${o.hold !== false ? ', hold 1.2 seconds' : ''}"${off ? ' aria-disabled="true"' : ''}`;
    w.innerHTML = `<${tag} class="pcs" ${aria}>
      <span class="pc main"><span class="sh"></span><span class="lift"><span class="edge"></span><span class="face">
        <span class="row"><span class="chip"><img src="${esc(ctx.img + t.logo)}" alt=""></span><span class="rule"></span>${tx}</span>
        <span class="ink"><span class="row">${tx}</span></span><span class="bead"></span><span class="gl"></span>
        <span class="stamp">Simmed</span></span></span></span>
      <span class="pc end"><span class="sh"></span><span class="lift"><span class="edge"></span><span class="face">${off ? LOCK : `<span class="n">${esc(num)}</span>`}<span class="gl"></span></span></span></span>
    </${tag}>`;
    host.appendChild(w);
    const pcs = w.querySelector('.pcs'), mainF = w.querySelector('.main .face'), endF = w.querySelector('.end .face');
    const inkEl = w.querySelector('.ink'), bead = w.querySelector('.bead');
    const seed = o.seed || 11;
    const shines = [KRShine.add(mainF, { material: 'card', seed }), KRShine.add(endF, { material: 'card', seed: seed * 3 + 5 })];
    const offs = [];
    const on = (el, n, f, opt) => { el.addEventListener(n, f, opt); offs.push(() => el.removeEventListener(n, f, opt)); };

    /* ---- the ink roll: a ragged wet edge drawn as a polygon each frame ---- */
    const r = rng(seed * 7 + 1), N = 40, jag = [], ph = [r() * 6, r() * 6, r() * 6];
    for (let i = 0; i <= N; i++) { const u = i / N; jag.push(.5 * Math.sin(u * 7.1 + ph[0]) + .3 * Math.sin(u * 17.3 + ph[1]) + .14 * Math.sin(u * 41 + ph[2]) + .12 * (r() * 2 - 1)); }
    let p = 0, dir = 0, raf = 0, last = 0, done = false, resetT = 0;
    function draw(now) {
      if (p <= 0) { inkEl.style.clipPath = bead.style.clipPath = 'inset(0 100% 0 0)'; return; }
      if (p >= 1) { inkEl.style.clipPath = 'none'; bead.style.clipPath = 'inset(0 100% 0 0)'; return; }
      const W = inkEl.offsetWidth, H = inkEl.offsetHeight, amp = H * .065, bw = Math.max(3, H * .035);
      const x0 = -amp * 2.4 + p * (W + amp * 4.8), live = dir !== 0 ? 1 : 0;
      const pts = [];
      for (let i = 0; i <= N; i++) {
        const y = i / N * H, wob = live * .16 * Math.sin(now / 90 + i * .7);
        pts.push([x0 + amp * (jag[i] + wob) + (i / N - .5) * amp * .7, y]);
      }
      const f = n => n.toFixed(1) + 'px';
      inkEl.style.clipPath = `polygon(-2px -2px,${pts.map(([x, y]) => f(x) + ' ' + f(y)).join(',')},-2px ${f(H + 2)})`;
      bead.style.clipPath = `polygon(${pts.map(([x, y]) => f(x - bw) + ' ' + f(y)).join(',')},${pts.slice().reverse().map(([x, y]) => f(x + 1) + ' ' + f(y)).join(',')})`;
    }
    function tick(now) {
      const dt = Math.min(64, now - last); last = now;
      p = Math.max(0, Math.min(1, p + (dir > 0 ? dt / 1200 : dir < 0 ? -dt / 380 : 0)));
      draw(now);
      if (p >= 1 && dir > 0) { raf = 0; land(); return; }
      if (p <= 0 && dir < 0) { raf = 0; dir = 0; draw(now); return; }
      raf = requestAnimationFrame(tick);
    }
    const run = () => { if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); } };
    function land() {
      dir = 0; done = true; draw(0);
      w.classList.add('is-done', 'go-stamp');
      if (o.onConfirm) try { o.onConfirm(); } catch (e) { console.error(e); }
      resetT = setTimeout(() => { w.classList.remove('is-done', 'go-stamp'); done = false; dir = -1; run(); }, 2200);
    }

    /* forced copies for the states row */
    if (o.force) {
      const f = o.force;
      if (f === 'hover') w.classList.add('is-hover', 'f-hover');
      if (f === 'press') w.classList.add('is-press');
      if (f === 'done') { p = 1; w.classList.add('is-done'); }
      requestAnimationFrame(() => draw(0)); draw(0);
    } else if (!off) {
      /* hover: lift, and lean a couple of degrees toward the pointer */
      on(pcs, 'pointerenter', () => w.classList.add('is-hover'));
      on(pcs, 'pointerleave', () => { w.classList.remove('is-hover'); pcs.style.removeProperty('--rx'); pcs.style.removeProperty('--ry'); });
      on(pcs, 'pointermove', e => {
        if (still) return;
        const b = w.getBoundingClientRect(), x = (e.clientX - b.left) / b.width - .5, y = (e.clientY - b.top) / b.height - .5;
        pcs.style.setProperty('--ry', (x * 4.5).toFixed(2) + 'deg'); pcs.style.setProperty('--rx', (-y * 5).toFixed(2) + 'deg');
      });
      const hold = o.hold !== false;
      let cancelled = false, down = false;
      const press = () => { if (done) return; down = true; cancelled = false; w.classList.add('is-press'); if (hold) { dir = 1; run(); } };
      const release = () => { if (!down) return; down = false; w.classList.remove('is-press'); if (hold && !done && p > 0) { dir = -1; run(); } };
      on(pcs, 'pointerdown', e => { if (e.button) return; try { pcs.setPointerCapture(e.pointerId); } catch (_) {} press(); });
      ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => on(pcs, n, release));
      on(pcs, 'blur', release);
      const key = e => e.key === ' ' || e.key === 'Enter';
      on(pcs, 'keydown', e => { if (!key(e)) return; if (hold) e.preventDefault(); if (!e.repeat) press(); });
      on(pcs, 'keyup', e => { if (!key(e)) return; if (hold) e.preventDefault(); release(); });
      on(document, 'keydown', e => { if (e.key === 'Escape' && down && !done) { cancelled = true; down = false; w.classList.remove('is-press'); dir = -1; run(); } });
      if (!hold) on(pcs, 'click', () => { if (o.onConfirm) o.onConfirm(); });
    }

    /* hover help for the disabled reason: waits 1 second of rest */
    if (off && o.disabled) {
      const h = document.createElement('div'); h.className = P + '-help'; h.setAttribute('role', 'tooltip');
      h.innerHTML = `<span>${esc(o.disabled)}</span>`; w.appendChild(h);
      let ht = 0;
      const arm = () => { clearTimeout(ht); ht = setTimeout(() => h.classList.add('on'), 1000); };
      const hide = () => { clearTimeout(ht); h.classList.remove('on'); };
      pcs.style.pointerEvents = 'auto';
      on(pcs, 'pointerenter', arm); on(pcs, 'pointermove', arm); on(pcs, 'pointerleave', hide); on(pcs, 'pointerdown', hide);
      offs.push(() => clearTimeout(ht));
    }

    const replay = () => {
      if (still) return;
      w.classList.remove('go-in'); void w.offsetWidth; w.classList.add('go-in');
    };
    replay();
    return {
      el: w, replay,
      destroy() { cancelAnimationFrame(raf); clearTimeout(resetT); offs.forEach(f => f()); shines.forEach(s => s.remove()); w.remove(); },
    };
  }

  GD.kit.mainButton = (el, ctx, opts = {}) => make(el, ctx, Object.assign({ size: 'lg', hold: true }, opts));

  function mount(el, ctx) {
    const b = document.createElement('div'); b.className = P + '-board';
    const hero = document.createElement('div'), row = document.createElement('div'); row.className = P + '-row';
    b.append(hero, row); el.appendChild(b);
    const live = [make(hero, ctx, { size: 'lg', hold: true, seed: 11 })];
    const reason = 'Two starting spots on the depth chart are empty';
    [['Rest', 'rest'], ['Hover', 'hover'], ['Pressed', 'press'], ['Disabled', 'disabled'], ['Done', 'done']].forEach(([cap, f], i) => {
      const fig = document.createElement('figure'); row.appendChild(fig);
      live.push(make(fig, ctx, { size: 'sm', force: f, seed: 23 + i * 7, disabled: f === 'disabled' ? reason : '' }));
      const c = document.createElement('figcaption'); c.textContent = cap; fig.appendChild(c);
    });
    return { replay() { live.forEach(h => h.replay()); }, destroy() { live.forEach(h => h.destroy()); b.remove(); } };
  }

  GD.register('main-button', {
    order: 2, tab: 'Main button', title: 'Main button',
    sub: 'A thick cut stock name bar standing in a dent in the sheet: lift, lean, sink, and ink rolled on to confirm.',
    options: [{
      name: 'Name bar block',
      how: 'Drops into its dent. Hover lifts it and leans it to the pointer. Press sinks the bar, then the number box a beat later. Hold 1.2 s (mouse, Space or Enter) and ink rolls across; let go or press Esc and it rolls back.',
      mount,
    }],
  });
})();
