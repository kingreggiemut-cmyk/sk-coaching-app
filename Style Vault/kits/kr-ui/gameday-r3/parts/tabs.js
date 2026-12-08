/* Gameday round 3: TABS (order 4). His round 2 pick: kraft tape stubs, made premium.
   Every stub is its own strip of kraft tape: its own torn ends from a seed (no two match), a little see-through so the
   paper fibres under it show, a fibre fringe on the tear. The current tab is a strip of team colour tape. On a change it
   curls up off the paper (rotateX, its shadow growing as it lifts), travels over and lands on the new stub with a small
   overshoot. The stubs are stuck across the top edge of the player file, half on the file, half on the sheet.
   Keyboard: arrows move the focus, Enter or Space picks, Home and End jump. Hover lifts a stub a little; the help card
   opens only after the pointer rests on a stub for 1 second and closes when it leaves.
   Player file data: Jaxon Smith-Njigba, nflverse (roster_2024: WR No. 11, Ohio State; draft_picks: 2023 round 1 pick 20;
   player_stats_season REG: 2023 17 GP, 63 REC, 93 TGT, 628 YDS, 4 TD; 2024 17 GP, 100 REC, 137 TGT, 1,130 YDS, 6 TD).
   GD.kit.tabs(el, ctx, { items:[{k, n, tip?}] or ['Name', ...], current, onChange(k) }) -> { el, set(k), replay, destroy } */
(function () {
  'use strict';
  const P = 'gt3';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const RND = seed => { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
  const FIBRE = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='240' height='240'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.55 3.2' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .36  0 0 0 0 .27  0 0 0 0 .15  0 0 0 .9 -.3'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
  const FLECK = `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='160' height='160'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='1.6' numOctaves='1' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 -7 2.6'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
  try { CSS.registerProperty({ name: '--gt3-lift', syntax: '<number>', inherits: true, initialValue: '0' }); } catch (e) {}

  /* the one current thing: the team's bright colour, unless it is near white, then the dark one */
  function cur(t) {
    const K = window.KRLabel, L = K.look(t), fill = K.lum(L.bright) > .8 ? L.dark : L.bright;
    return { fill, ink: K.contrast(fill, '#ffffff') >= K.contrast(fill, '#241d17') ? '#ffffff' : '#241d17', teamInk: L.ink };
  }

  /* torn ends in px from a seed (so the tear never stretches); the right end is written as calc(100% - x) so a strip can
     change length in flight and keep its tear. The fringe (fib) sits a little proud of the tape, in a paler kraft. */
  function tear(seed, h) {
    const r = RND(seed), n = 6 + Math.floor(r() * 5), amp = 5 + r() * 5, L = [], R = [];
    for (let k = 0; k <= n; k++) {
      const y = k * h / n + (k && k < n ? (r() - .5) * h / n * .6 : 0);
      L.push([r() * amp + (r() < .2 ? amp * .5 : 0), y]); R.push([r() * amp + (r() < .2 ? amp * .5 : 0), y]);
    }
    return { L, R: R.reverse(), skew: (r() - .5) * 4 };
  }
  function poly(e, fib) {
    const f = fib ? 2.4 : 0, pts = [];
    e.L.forEach(([x, y], k) => pts.push(`${(x - f * (k % 2 ? 1.5 : .5)).toFixed(1)}px ${y.toFixed(1)}px`));
    e.R.forEach(([x, y], k) => pts.push(`calc(100% - ${(x - f * (k % 2 ? 1.4 : .6)).toFixed(1)}px) ${y.toFixed(1)}px`));
    return `polygon(${pts.join(',')})`;
  }

  function css() {
    if (document.getElementById(P + '-css')) return;
    const s = document.createElement('style'); s.id = P + '-css';
    s.textContent = `
.${P}-row{position:relative;width:100%;height:var(--th,74px);--kr-shadow-tint:70 52 30;color:var(--kr-ink)}
.${P}-row *{box-sizing:border-box}
.${P}-tab{appearance:none;border:0;background:none;padding:0;margin:0;font:inherit;color:inherit;cursor:pointer;position:absolute;top:0;height:var(--th,74px);transform:rotate(var(--r,0deg))}
.${P}-tab:focus{outline:none}
.${P}-tab:focus-visible::after{content:"";position:absolute;inset:-5px -3px;border:3px solid var(--gt3-ring);border-radius:6px;pointer-events:none}
.${P}-lf{position:absolute;inset:0;transition:transform var(--kr-fast) var(--kr-ease-out)}
/* shadows: own elements under the tape (a filter on the tape would hide the paper showing through it) */
.${P}-sh{position:absolute;left:0;right:0;top:var(--ty,8px);height:var(--tb,58px);pointer-events:none;transition:filter var(--kr-fast),transform var(--kr-fast),opacity var(--kr-fast)}
.${P}-sh>i{position:absolute;inset:0;background:rgb(var(--kr-shadow-tint))}
.${P}-sh.c{filter:blur(.8px);opacity:.34;transform:translate(.8px,1.6px)}
.${P}-sh.s{filter:blur(4px);opacity:.16;transform:translate(3px,5px)}
.${P}-tp{position:absolute;left:0;right:0;top:var(--ty,8px);height:var(--tb,58px)}
.${P}-tp>i{position:absolute;inset:0}
.${P}-tp .fib{background:rgb(236 222 192/.9)}
/* the tape: kraft at 80 percent, so the sheet's fibres show through, with its own fibres and a sheen down the middle */
.${P}-tp .tape{background:
  linear-gradient(180deg,rgb(255 255 255/.24),rgb(255 255 255/0) 34%,rgb(255 255 255/0) 72%,rgb(70 40 10/.1)),
  linear-gradient(var(--ca,100deg),rgb(255 255 255/0) var(--cx,40%),rgb(255 255 255/.28) calc(var(--cx,40%) + .6%),rgb(90 60 20/.12) calc(var(--cx,40%) + 1.6%),rgb(255 255 255/0) calc(var(--cx,40%) + 3%)),
  ${FIBRE},${FLECK},rgb(196 160 112/.74);background-size:auto,auto,240px 240px,160px 160px,auto;background-position:0 0,0 0,var(--fx,0) var(--fy,0),var(--fy,0) var(--fx,0),0 0}
.${P}-nm{position:absolute;left:0;right:0;top:0;line-height:var(--th,74px);text-align:center;font:800 var(--tf,32px)/var(--th,74px) var(--kr-font-label);
  letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;color:rgb(42 30 18/.88)}
.${P}-tab:hover .${P}-lf{transform:translateY(-3px)}
.${P}-tab:hover .${P}-sh.c{opacity:.22;transform:translate(1.6px,4px);filter:blur(1.6px)}
.${P}-tab:hover .${P}-sh.s{opacity:.22;transform:translate(5px,10px);filter:blur(7px)}
.${P}-tab:active .${P}-lf{transform:translateY(1px)}

/* the team tape */
.${P}-cur{position:absolute;left:0;top:0;height:var(--th,74px);pointer-events:none;z-index:3;transition:--gt3-lift var(--kr-fast) var(--kr-ease-out)}
.${P}-cur .${P}-tp .tape{background:
  linear-gradient(180deg,rgb(255 255 255/.26),rgb(255 255 255/0) 36%,rgb(255 255 255/0) 70%,rgb(0 0 0/.14)),
  linear-gradient(var(--ca,100deg),rgb(255 255 255/0) 46%,rgb(255 255 255/.22) 46.6%,rgb(0 0 0/.1) 47.6%,rgb(255 255 255/0) 49%),
  ${FIBRE},color-mix(in srgb,var(--gt3-cur) 90%,transparent);background-size:auto,auto,240px 240px,auto;background-blend-mode:normal,normal,soft-light,normal}
.${P}-cur .${P}-tp .fib{background:color-mix(in srgb,var(--gt3-cur) 50%,#f4ead6)}
.${P}-cur .${P}-nm{color:var(--gt3-cur-ink)}
.${P}-cur .${P}-sh.c{opacity:calc(.4 - var(--gt3-lift)*.4);filter:blur(calc(.8px + var(--gt3-lift)*3px));transform:translate(calc(.8px + var(--gt3-lift)*4px),calc(1.6px + var(--gt3-lift)*8px))}
.${P}-cur .${P}-sh.s{opacity:calc(.16 + var(--gt3-lift)*.16);filter:blur(calc(4px + var(--gt3-lift)*12px));
  transform:translate(calc(3px + var(--gt3-lift)*14px),calc(5px + var(--gt3-lift)*26px)) scale(calc(1 + var(--gt3-lift)*.04))}
.${P}-cur .${P}-lf{transform-origin:50% 0;transform:perspective(700px) translateY(calc(var(--gt3-lift)*-14px)) rotateX(calc(var(--gt3-lift)*-34deg)) scale(calc(1 + var(--gt3-lift)*.05))}
.${P}-cur .${P}-nm{transition:opacity 90ms}
.${P}-cur.hov{--gt3-lift:.14}
.${P}-cur.hov .${P}-lf{transition:transform var(--kr-fast) var(--kr-ease-out)}

/* hover help: a small card that waits 1 second */
.${P}-tip{position:absolute;top:calc(var(--th,74px) + 14px);z-index:6;max-width:440px;padding:12px 18px 13px;background:#fbf7ee;color:var(--kr-ink);
  font:500 28px/1.2 var(--kr-font-body);box-shadow:1px 2px 0 rgb(70 52 30/.22),6px 12px 22px rgb(70 52 30/.26);transform:rotate(-.6deg);pointer-events:none;
  opacity:0;translate:0 6px;transition:opacity 140ms,translate 160ms var(--kr-ease-out)}
.${P}-tip.on{opacity:1;translate:0 0}
.${P}-tip::before{content:"";position:absolute;left:var(--ax,40px);top:-9px;width:18px;height:18px;background:#fbf7ee;transform:rotate(45deg)}

/* the player file the tabs are stuck to */
.${P}{position:relative;width:100%;height:100%;min-height:440px;align-self:stretch;--kr-shadow-tint:70 52 30;color:var(--kr-ink)}
.${P}-file{position:absolute;left:10px;right:16px;top:calc(var(--th,74px) / 2);bottom:14px;background-size:100% 100%;transform:rotate(-.25deg);
  box-shadow:0 1px 0 rgb(70 52 30/.2),2px 4px 0 rgb(70 52 30/.12),6px 14px 22px rgb(70 52 30/.22);overflow:hidden}
.${P} > .${P}-row{position:absolute;left:28px;right:28px;top:0;z-index:2}
.${P}-pg{position:absolute;left:62px;right:56px;top:70px;bottom:24px;display:flex;align-items:center;gap:48px}
.${P}-who{flex:1;min-width:0}
.${P}-kick{font:700 30px/1 var(--kr-font-label);letter-spacing:.1em;text-transform:uppercase;color:var(--kr-ink-soft)}
.${P}-big{font:400 104px/1 var(--kr-font-head);text-transform:uppercase;color:var(--gt3-ink);margin-top:16px;white-space:nowrap;letter-spacing:.005em}
.${P}-line{font:500 32px/1.2 var(--kr-font-body);color:var(--kr-ink);margin-top:16px}
.${P}-stats{display:flex;gap:36px;flex:none}
.${P}-st{min-width:170px;padding:16px 0 0;border-top:5px solid var(--gt3-ink)}
.${P}-st b{display:block;font:800 76px/1 var(--kr-font-num);font-variant-numeric:tabular-nums;color:var(--kr-ink);white-space:nowrap}
.${P}-st i{display:block;font:700 28px/1.1 var(--kr-font-label);font-style:normal;letter-spacing:.06em;text-transform:uppercase;color:var(--kr-ink-soft);margin-top:10px}
.${P}.narrow .${P}-big{font-size:76px}.${P}.narrow .${P}-st{min-width:120px}.${P}.narrow .${P}-st b{font-size:58px}.${P}.narrow .${P}-pg{gap:30px;left:44px;right:36px}
@media (prefers-reduced-motion: reduce){.${P}-row *,.${P} *{transition:none!important}}
`;
    document.head.appendChild(s);
  }

  const norm = items => items.map((x, i) => typeof x === 'string' ? { k: x.toLowerCase().replace(/\W+/g, '-'), n: x } : Object.assign({ k: 'tab' + i }, x));

  /* ================= the tab strip (the kit piece) ================= */
  function strip(el, ctx, o) {
    css();
    const items = norm(o.items || []), still = () => ctx.STATIC || RM(), c = cur(ctx.team);
    let k = o.current && items.some(x => x.k === o.current) ? o.current : items[0].k, alive = true, timers = [], G = [], tipT = 0, tipFor = null, flight = null;
    const row = document.createElement('div');
    row.className = `${P}-row`; row.setAttribute('role', 'tablist'); row.setAttribute('aria-label', o.label || 'Player file');
    row.style.cssText = `--gt3-cur:${c.fill};--gt3-cur-ink:${c.ink};--gt3-ink:${c.teamInk};--gt3-ring:${c.teamInk}`;
    const tape = () => `<span class="${P}-sh s"><i></i></span><span class="${P}-sh c"><i></i></span><span class="${P}-lf"><span class="${P}-tp"><i class="fib"></i><i class="tape"></i></span><span class="${P}-nm"></span></span>`;
    row.innerHTML = items.map(x => `<button class="${P}-tab" role="tab" type="button" data-k="${esc(x.k)}" aria-selected="false" tabindex="-1">${tape()}</button>`).join('') +
      `<div class="${P}-cur" aria-hidden="true">${tape()}</div><div class="${P}-tip" role="tooltip"></div>`;
    items.forEach((x, i) => { row.children[i].querySelector(`.${P}-nm`).textContent = x.n; row.children[i].id = `${P}-${hash(x.k + i)}`; });
    el.appendChild(row);
    const tabs = [...row.querySelectorAll(`.${P}-tab`)], curEl = row.querySelector(`.${P}-cur`), curNm = curEl.querySelector(`.${P}-nm`), tip = row.querySelector(`.${P}-tip`);

    function dress(node, e, sd) {
      const r = RND(sd);
      node.querySelector('.tape').style.clipPath = poly(e); node.querySelector('.fib').style.clipPath = poly(e, true);
      node.querySelectorAll(`.${P}-sh>i`).forEach(i => i.style.clipPath = poly(e));
      const tp = node.querySelector(`.${P}-tp`);
      tp.style.setProperty('--cx', (18 + r() * 60).toFixed(0) + '%'); tp.style.setProperty('--ca', (88 + r() * 24).toFixed(0) + 'deg');
      tp.style.setProperty('--fx', Math.round(r() * 240) + 'px'); tp.style.setProperty('--fy', Math.round(r() * 240) + 'px');
    }
    function layout() {
      const W = row.clientWidth || 1100, n = items.length;
      let tf = 36, pad = 60, gap = 18;
      const measure = () => { row.style.setProperty('--tf', tf + 'px'); return tabs.map(b => { const s = b.querySelector(`.${P}-nm`); s.style.position = 'static'; s.style.display = 'inline-block'; const wd = s.offsetWidth; s.style.cssText = ''; return wd; }); };
      let nat = measure();
      const total = () => nat.reduce((a, b) => a + b, 0) + pad * n + gap * (n - 1);
      while (total() > W - 12 && pad > 26) { pad -= 2; if (gap > 8) gap -= 1; }
      while (total() > W - 12 && tf > 28) { tf--; nat = measure(); }
      const th = Math.round(tf * 2.3), tb = Math.round(tf * 1.8), ty = Math.round((th - tb) / 2);
      row.style.setProperty('--th', th + 'px'); row.style.setProperty('--tb', tb + 'px'); row.style.setProperty('--ty', ty + 'px');
      let x = 0;
      G = tabs.map((b, i) => {
        const sd = hash(items[i].k) + i * 977, e = tear(sd, tb), r = RND(sd + 3), len = Math.round(nat[i] + pad + (r() - .5) * 10);
        const rot = +(((i % 2 ? 1 : -1) * (.6 + r() * 1.3)).toFixed(2)), dy = Math.round((r() - .5) * 6);
        b.style.left = x + 'px'; b.style.width = len + 'px'; b.style.top = dy + 'px'; b.style.setProperty('--r', rot + 'deg');
        dress(b, e, sd);
        const g = { x, len, rot, dy }; x += len + gap; return g;
      });
      const cs = hash(ctx.team.key || 'team') + 51; dress(curEl, tear(cs, tb), cs);
    }
    const at = i => `translate(${G[i].x}px,${G[i].dy}px) rotate(${G[i].rot}deg)`;
    function placeCur(i) { const g = G[i]; curEl.style.width = g.len + 'px'; curEl.style.transform = at(i); curNm.textContent = items[i].n; }
    function rove(focus) {
      tabs.forEach(b => { const on = b.dataset.k === k; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; });
      if (focus) { const b = tabs.find(b => b.dataset.k === k); b && b.focus({ preventScroll: true }); }
    }
    function fly(a, b) {
      const A = G[a], B = G[b], dir = Math.sign(B.x - A.x) || 1, over = 10 * dir;
      if (flight) flight.forEach(x => x.cancel());
      curEl.classList.remove('hov');
      const ease = 'cubic-bezier(.35,.1,.25,1)';
      curEl.style.width = B.len + 'px'; curEl.style.transform = at(b);
      const dur = 640 + Math.min(260, Math.abs(B.x - A.x) * .25);
      flight = [
        curEl.animate([
          { transform: at(a), width: A.len + 'px', '--gt3-lift': 0 },
          { transform: `translate(${A.x}px,${A.dy}px) rotate(${A.rot - 2 * dir}deg)`, width: A.len + 'px', '--gt3-lift': 1, offset: .24 },
          { transform: `translate(${B.x + over}px,${B.dy}px) rotate(${B.rot + 2 * dir}deg)`, width: B.len + 'px', '--gt3-lift': .9, offset: .7 },
          { transform: `translate(${B.x + over * .3}px,${B.dy}px) rotate(${B.rot}deg)`, width: B.len + 'px', '--gt3-lift': -.06, offset: .86 },
          { transform: `translate(${B.x - over * .08}px,${B.dy}px) rotate(${B.rot}deg)`, width: B.len + 'px', '--gt3-lift': .03, offset: .94 },
          { transform: at(b), width: B.len + 'px', '--gt3-lift': 0 }], { duration: dur, easing: ease }),
        curNm.animate([{ opacity: 1 }, { opacity: 0, offset: .2 }, { opacity: 0, offset: .55 }, { opacity: 1, offset: .82 }, { opacity: 1 }], { duration: dur }),
      ];
      timers.push(setTimeout(() => { if (alive) curNm.textContent = items[b].n; }, dur * .38));
    }
    function set(to, focus, quiet) {
      const b = items.findIndex(x => x.k === to); if (b < 0) return;
      const a = items.findIndex(x => x.k === k);
      k = to; rove(focus);
      if (a === b) return;
      if (still() || !G.length) { if (G.length) placeCur(b); }
      else fly(a, b);
      if (!quiet && o.onChange) o.onChange(to);
    }
    /* help card: waits for a 1 second rest on a stub, closes on leave */
    function hideTip() { clearTimeout(tipT); tipFor = null; tip.classList.remove('on'); }
    function armTip(b) {
      clearTimeout(tipT);
      const it = items[tabs.indexOf(b)]; if (!it || !it.tip) return;
      tipT = setTimeout(() => {
        if (!alive || tipFor !== b) return;
        tip.textContent = it.tip;
        const g = G[tabs.indexOf(b)], left = Math.max(0, Math.min(row.clientWidth - 440, g.x + 6));
        tip.style.left = left + 'px'; tip.style.setProperty('--ax', Math.max(16, Math.min(400, g.x + g.len / 2 - left - 9)) + 'px');
        tip.classList.add('on');
      }, 1000);
    }
    let lp = null;
    row.addEventListener('pointerover', e => {
      const b = e.target.closest(`.${P}-tab`); if (!b || b === tipFor) return;
      hideTip(); tipFor = b; lp = [e.clientX, e.clientY]; armTip(b);
      curEl.classList.toggle('hov', b.dataset.k === k && !(flight && flight[0].playState === 'running'));
    });
    row.addEventListener('pointermove', e => {
      if (!tipFor || tip.classList.contains('on') || !lp) return;
      if (Math.hypot(e.clientX - lp[0], e.clientY - lp[1]) > 4) { lp = [e.clientX, e.clientY]; armTip(tipFor); }   // only a rest counts
    });
    row.addEventListener('pointerout', e => {
      const b = e.target.closest(`.${P}-tab`); if (!b || b.contains(e.relatedTarget)) return;
      hideTip(); curEl.classList.remove('hov');
    });
    row.addEventListener('click', e => { const b = e.target.closest(`.${P}-tab`); if (b) { hideTip(); set(b.dataset.k); } });
    row.addEventListener('keydown', e => {
      const b = e.target.closest(`.${P}-tab`); if (!b) return;
      const i = tabs.indexOf(b), n = tabs.length; let j = null;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i + n - 1) % n;
      if (e.key === 'Home') j = 0; if (e.key === 'End') j = n - 1;
      if (j != null) { e.preventDefault(); hideTip(); tabs.forEach((t, x) => t.tabIndex = x === j ? 0 : -1); tabs[j].focus({ preventScroll: true }); }
    });
    row.addEventListener('focusout', e => { if (!row.contains(e.relatedTarget)) rove(false); });

    function enter() {
      if (still()) return;
      tabs.forEach((b, i) => b.animate([
        { opacity: 0, transform: `translateY(-30px) rotate(${G[i].rot - 6}deg) scale(1.12)` },
        { opacity: 1, transform: `translateY(2px) rotate(${G[i].rot}deg) scale(.99)`, offset: .75 },
        { opacity: 1, transform: `rotate(${G[i].rot}deg)` }], { duration: 300, delay: 120 + i * 70, easing: 'cubic-bezier(.3,.8,.4,1)', fill: 'backwards' }));
      const i = items.findIndex(x => x.k === k), d = 160 + items.length * 70 + 180;
      curEl.animate([
        { opacity: 0, transform: `translate(${G[i].x - 10}px,${G[i].dy - 26}px) rotate(${G[i].rot - 5}deg)`, '--gt3-lift': 1 },
        { opacity: 1, offset: .3 },
        { transform: at(i), '--gt3-lift': -.05, offset: .78 },
        { opacity: 1, transform: at(i), '--gt3-lift': 0 }], { duration: 420, delay: d, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' });
    }
    const fonts = Promise.all([document.fonts.load('800 32px "Barlow Condensed"')]).catch(() => {});
    const ready = fonts.then(() => { if (!alive) return; layout(); placeCur(items.findIndex(x => x.k === k)); rove(false); });
    let ro = null, lastW = 0;
    ready.then(() => {
      if (!alive || !window.ResizeObserver) return; lastW = row.clientWidth;
      ro = new ResizeObserver(() => { if (row.clientWidth === lastW) return; lastW = row.clientWidth; layout(); placeCur(items.findIndex(x => x.k === k)); });
      ro.observe(row);
    });
    return {
      el: row, ready, enter: () => ready.then(() => alive && enter()),
      get current() { return k; },
      set(to) { set(to, false, true); },
      replay() { ready.then(() => { if (!alive) return; row.getAnimations({ subtree: true }).forEach(a => a.cancel()); hideTip(); k = o.current && items.some(x => x.k === o.current) ? o.current : items[0].k; placeCur(items.findIndex(x => x.k === k)); rove(false); enter(); }); },
      destroy() { alive = false; timers.forEach(clearTimeout); clearTimeout(tipT); if (ro) ro.disconnect(); row.remove(); },
    };
  }

  /* ================= the board option: tabs stuck across the top of a player file ================= */
  const ITEMS = [
    { k: 'overview', n: 'Overview', tip: 'Number, college and draft year' },
    { k: 'ratings', n: 'Ratings', tip: 'How sure his hands were in 2024' },
    { k: 'season', n: 'Season', tip: 'His 2024 regular season' },
    { k: 'career', n: 'Career', tip: 'His first two seasons added up' },
    { k: 'contract', n: 'Contract', tip: 'Where his rookie deal comes from' },
  ];
  const PAGE = {
    overview: { kick: 'Wide receiver', big: 'J. Smith-Njigba', line: 'Seattle, first round in 2023', st: [['11', 'Number'], ['Ohio State', 'College'], ['2023', 'Drafted']] },
    ratings: { kick: 'Rate stats, 2024', big: '73% caught', line: '100 of the 137 balls thrown his way', st: [['73%', 'Catch rate'], ['11.3', 'Yards a catch'], ['137', 'Targets']] },
    season: { kick: '2024 season', big: '1,130 yards', line: 'Every game played, 17 of 17', st: [['100', 'Catches'], ['6', 'Touchdowns'], ['17', 'Games']] },
    career: { kick: 'Career, 2023 and 2024', big: '1,758 yards', line: '628 as a rookie, 1,130 in year two', st: [['163', 'Catches'], ['10', 'Touchdowns'], ['34', 'Games']] },
    contract: { kick: 'Contract', big: 'Rookie deal', line: 'Seattle took him in the 2023 draft', st: [['2023', 'Draft'], ['1', 'Round'], ['20', 'Pick']] },
  };
  const pageHTML = key => { const p = PAGE[key]; return `<div class="${P}-who"><div class="${P}-kick">${esc(p.kick)}</div><div class="${P}-big">${esc(p.big)}</div><div class="${P}-line">${esc(p.line)}</div></div>
    <div class="${P}-stats">${p.st.map(([v, l]) => `<div class="${P}-st"><b>${esc(v)}</b><i>${esc(l)}</i></div>`).join('')}</div>`; };
  const PAPER = {};
  function paper(w, h, seed) {
    const key = [w, h, seed].join('|');
    if (!PAPER[key]) PAPER[key] = window.ground && ground.paper ? ground.paper({ w, h, tone: '#F4EEE0', seed, grain: .9, edges: .18 }).toDataURL('image/jpeg', .9) : '';
    return PAPER[key] ? `url(${PAPER[key]})` : 'none';
  }

  function mountFile(el, ctx) {
    css();
    const c = cur(ctx.team), still = () => ctx.STATIC || RM();
    const w = document.createElement('div');
    w.className = P; w.style.cssText = `--gt3-ink:${c.teamInk}`;
    w.innerHTML = `<div class="${P}-file"><div class="${P}-pg" role="tabpanel">${pageHTML('overview')}</div></div>`;
    el.appendChild(w);
    const file = w.querySelector(`.${P}-file`);
    const fw = Math.max(800, Math.round(w.clientWidth - 26)), fh = Math.max(300, Math.round(w.clientHeight - 62));
    file.style.backgroundImage = paper(Math.min(1760, fw), Math.min(480, fh), 23);
    w.classList.toggle('narrow', w.clientWidth < 1400);
    let timers = [], alive = true;
    function swap(to) {
      const old = file.querySelector(`.${P}-pg`), nu = document.createElement('div');
      nu.className = `${P}-pg`; nu.setAttribute('role', 'tabpanel'); nu.innerHTML = pageHTML(to); file.appendChild(nu);
      if (still()) { old.remove(); return; }
      old.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateX(-24px)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' }).onfinish = () => old.remove();
      nu.querySelector(`.${P}-who`).animate([{ opacity: 0, transform: 'translateX(28px)' }, { opacity: 1, transform: 'none' }], { duration: 280, delay: 260, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' });
      nu.querySelectorAll(`.${P}-st`).forEach((s, i) => s.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: 340 + i * 60, easing: 'cubic-bezier(.2,.8,.2,1)', fill: 'backwards' }));
    }
    const S = strip(w, ctx, { items: ITEMS, current: 'overview', label: 'Player file', onChange: swap });
    function enter() {
      if (still()) return;
      file.animate([{ opacity: 0, transform: 'translateY(40px) rotate(-1.6deg)' }, { opacity: 1, transform: 'rotate(-.25deg)' }], { duration: 400, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' });
      file.querySelector(`.${P}-pg`).animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 260, fill: 'backwards' });
      S.enter();
    }
    S.ready.then(() => { if (!alive) return; w.style.setProperty('--th', S.el.style.getPropertyValue('--th')); enter(); });
    return {
      replay() {
        w.getAnimations({ subtree: true }).forEach(a => a.cancel());
        file.querySelectorAll(`.${P}-pg`).forEach((p, i, all) => { if (i < all.length - 1) p.remove(); });
        const pg = file.querySelector(`.${P}-pg`); pg.innerHTML = pageHTML('overview');
        S.set('overview'); S.replay(); file.animate([{ opacity: 0, transform: 'translateY(40px) rotate(-1.6deg)' }, { opacity: 1, transform: 'rotate(-.25deg)' }], { duration: 400, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' });
      },
      destroy() { alive = false; timers.forEach(clearTimeout); S.destroy(); w.remove(); },
    };
  }

  GD.kit.tabs = (el, ctx, opts) => strip(el, ctx, opts || {});
  GD.register('tabs', {
    order: 4, tab: 'Tabs', title: 'Tabs',
    sub: 'A player file with five kraft tape stubs. The team tape curls up and moves to the tab you pick.',
    options: [{
      name: 'Kraft tape stubs',
      how: 'Each stub tears its own way. The team tape lifts, travels and lands on the new tab. Arrows move, Enter picks.',
      mount: mountFile,
    }],
  });
})();
