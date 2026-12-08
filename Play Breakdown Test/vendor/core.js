/* Gameday round 7: INPUTS, the shared frame (2026-12-05).
   Every control here keeps the round 1 handle from lib/ui/controls.js, so an app can swap one in:
     R7.<control>(host, {look:'a'|'b', ...}) -> { el, get(), set(v, quiet), disable(on), error(msg|null) }, opts.onChange(v, h)
   Two looks for every control, both in the Gameday materials:
     A  card stock and pencil: cream stock with a thickness edge, pencil drawn lines, kraft tape labels, team ink print
     B  die cut vinyl: white vinyl borders with an edge and a contact shadow, team colour vinyl, gloss through KRShine
   The state sheet: each tab shows every state as a real working control. Hover, focus and pressed are held for the still
   with a class on the cell (s-hover, s-focus, s-press); the same rules run on real :hover, :focus-visible and :active.
   Hover help waits 1 second ([data-help="Title|Body"]), closes on leave. Shine only through lib/ui/shine.js.
   Textures only from lib/ui/paper.js (KRPaper.tex). */
(function () {
  'use strict';
  const RM = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const T = () => window.KRPaper.tex;
  let UID = 0; const uid = p => `r7${p}${++UID}`;
  const rnd = seed => { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  let R7_TEX = null;
  const TORN = 'polygon(0 6%,4% 0,8% 9%,12% 1%,88% 0,92% 9%,96% 2%,100% 8%,100% 92%,96% 100%,92% 91%,88% 99%,12% 100%,8% 92%,4% 99%,0 94%)';

  function css(id, text) {
    if (document.getElementById(id)) return;
    const s = document.createElement('style'); s.id = id; s.textContent = text; document.head.appendChild(s);
  }

  /* a pencil drawn box: two loose passes of graphite, overshoot at the corners. Stretches to its box (non scaling stroke) */
  function pencil(seed, cls = 'pb', w = 400, h = 64) {
    const r = rnd(seed), j = a => +((r() - .5) * 2 * a).toFixed(1);
    const side = (x1, y1, x2, y2, a) => `M${x1 + j(a)} ${y1 + j(a)} Q${(x1 + x2) / 2 + j(a)} ${(y1 + y2) / 2 + j(a)} ${x2 + j(a)} ${y2 + j(a)}`;
    const q = Math.min(1, Math.min(w, h) / 90);   // corner overshoot: full on fields, small on 50 px boxes (no specks)
    const pass = (o, a) => [side(-4 * q + o, 3 * q, w + 3 * q, 2 * q + o, a), side(w - 3 * q, -3 * q + o, w - 2 * q - o, h + 3 * q, a), side(w + 4 * q, h - 3 * q - o, -3 * q, h - 2 * q, a), side(3 * q + o, h + 3 * q, 2 * q, -4 * q + o, a)].join(' ');
    return `<svg class="${cls}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" aria-hidden="true">
      <path d="${pass(0, 1.8)}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".85"/>
      <path d="${pass(1.2, 2.4)}" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round" vector-effect="non-scaling-stroke" opacity=".45"/></svg>`;
  }
  /* a pencil circle, hand drawn, for A radios and the A error mark */
  function pencilRing(seed, cls = 'pr') {
    const r = rnd(seed), j = a => +((r() - .5) * 2 * a).toFixed(1);
    const ring = (rad, a) => { let d = ''; for (let k = 0; k <= 13; k++) { const t = k / 12 * Math.PI * 2 - .4, rr = rad + j(a);
      d += `${k ? 'L' : 'M'}${(24 + Math.cos(t) * rr).toFixed(1)} ${(24 + Math.sin(t) * rr).toFixed(1)} `; } return d; };
    return `<svg class="${cls}" viewBox="0 0 48 48" aria-hidden="true"><path d="${ring(19, 1)}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/>
      <path d="${ring(18.4, 1.4)}" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".45"/></svg>`;
  }
  const CARET_A = '<svg class="ca" viewBox="0 0 28 28" aria-hidden="true"><path d="M5.5 10.2 C8.5 13 11 16 13.8 18.6 C16.6 15.6 19.4 12.6 22.6 9.6" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';
  const CARET_B = '<svg class="ca" viewBox="0 0 28 28" aria-hidden="true"><path d="M6 10 L14 18 L22 10" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const TICK = '<svg class="tk" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12.5 L9.5 18 L20 6" fill="none" stroke="currentColor" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const MAG_A = '<svg class="mag" viewBox="0 0 26 26" aria-hidden="true"><path d="M11 3.6c4.4-.3 7.6 3 7.2 7.3-.3 4-3.6 6.9-7.5 6.5C6.7 17 4 13.8 4.3 10 4.6 6.4 7.4 3.8 11 3.6" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/><path d="M15.8 16.2 L22.6 22.8" stroke="currentColor" stroke-width="3.4" stroke-linecap="round"/></svg>';
  const MAG_B = '<svg class="mag" viewBox="0 0 24 24" aria-hidden="true"><circle cx="10" cy="10" r="6.2" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14.8 14.8 L20.5 20.5" stroke="currentColor" stroke-width="3.6" stroke-linecap="round"/></svg>';
  const X = '<svg viewBox="0 0 22 22" aria-hidden="true"><path d="M5 5l12 12M17 5L5 17" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/></svg>';

  /* team inks (the same picks as the round 5 overlays) */
  function inks(t) {
    const L = KRLabel.look(t);
    const ring = KRLabel.contrast(L.bright, '#f3ecdd') >= 3 ? L.bright : L.ink;
    const hl = KRLabel.lum(L.bright) > .85 ? '#ffe36b' : L.bright;
    const br = KRLabel.lum(L.bright) > .75 ? L.dark : L.bright;
    const brInk = br === L.bright ? L.brightInk : '#ffffff';
    return { dk: L.dark, br, brInk, ink: L.ink, ring, hl };
  }

  /* paper textures: KRPaper.tex tiles are SVG noise, which html-to-image exports as black. Each tile is drawn once to a
     PNG and handed to the CSS as --r7-grain / --r7-fibre / --r7-kraft / --r7-ink (the SVG stands in until then). */
  const TEX = ['GRAIN', 'FIBRE', 'KRAFT', 'INK'];
  TEX.forEach(k => document.documentElement.style.setProperty('--r7-' + k.toLowerCase(), T()[k]));
  R7_TEX = Promise.all(TEX.map(k => new Promise(done => {
    const m = /^url\("(.*)"\)$/.exec(T()[k]); if (!m) return done();
    const img = new Image();
    img.onload = () => { try { const c = document.createElement('canvas'); c.width = img.naturalWidth || 200; c.height = img.naturalHeight || 200;
      c.getContext('2d').drawImage(img, 0, 0); document.documentElement.style.setProperty('--r7-' + k.toLowerCase(), `url(${c.toDataURL()})`); } catch (e) {} done(); };
    img.onerror = () => done(); img.src = m[1];
  })));

  function base() {
    css('r7-css', `
.r7{position:relative;width:100%;height:100%;color:var(--kr-ink);font:500 28px/1.2 var(--kr-font-body);--sh:46 30 12;--err:#b3241a}
:where(.r7) *{box-sizing:border-box}
:where(.r7) button{appearance:none;border:0;background:none;font:inherit;color:inherit;padding:0;margin:0;cursor:pointer;-webkit-tap-highlight-color:transparent}
:where(.r7) input{font:inherit;color:inherit;margin:0}
:where(.r7) :focus{outline:none}
.r7-cell{position:relative;min-width:0}
.r7-st{display:flex;align-items:center;gap:10px;height:30px;margin-bottom:6px;font:700 28px/1 var(--kr-font-label);letter-spacing:.08em;text-transform:uppercase;color:var(--kr-ink-soft);white-space:nowrap}
.r7-st::before{content:"";flex:none;width:10px;height:10px;border-radius:50%;background:currentColor;opacity:.45}
.r7-cell.is-live>.r7-st{color:var(--ink-t)}.r7-cell.is-live>.r7-st::before{background:var(--br);opacity:1;box-shadow:0 0 0 3px rgb(255 255 255/.7)}
.r7-g2{display:grid;grid-template-columns:1fr 1fr;gap:14px 40px;align-content:start;height:100%}
.r7-g3{display:grid;grid-template-columns:repeat(3,1fr);gap:20px 28px;align-content:start;height:100%}
.r7-row{display:flex;gap:10px;align-items:flex-start}
.r7-msg{font:600 28px/1.1 var(--kr-font-body);color:var(--err)}
.r7-msg:empty{display:none}
.r7-sec{display:flex;align-items:baseline;gap:16px;margin:0 0 10px}
.r7-sec b{font:400 36px/1 var(--kr-font-head);text-transform:uppercase;letter-spacing:.01em;color:var(--ink-t)}
.r7-sec span{font:500 28px/1 var(--kr-font-body);color:var(--kr-ink-soft)}
.r7.go .r7-cell,.r7.go .r7-in{animation:r7-in .42s var(--kr-ease-paper) calc(var(--i,0) * 55ms) backwards}
@keyframes r7-in{from{opacity:0;transform:translate(-6px,-12px) rotate(-.5deg)}}
@keyframes r7-blink{50%{opacity:0}}
.r7.still *,.r7.still *::before,.r7.still *::after{transition:none!important;animation:none!important}
@media (prefers-reduced-motion: reduce){.r7 *,.r7 *::before,.r7 *::after{transition:none!important;animation:none!important}}
/* materials */
.r7-stock{background:var(--r7-grain),radial-gradient(130% 90% at 18% 10%,#fffaf0,var(--kr-stock) 60%,#ebe1cb);
  box-shadow:.6px 1.4px 0 #cdbf9f,1.2px 2.6px 0 #b3a281,3px 6px 9px rgb(var(--sh)/.26)}
.r7-kraft{background:var(--r7-kraft),linear-gradient(180deg,color-mix(in srgb,var(--kr-kraft),#fff 14%),var(--kr-kraft));clip-path:${TORN}}
.r7-gloss::after{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;mix-blend-mode:screen;
  background:linear-gradient(calc(110deg + (var(--lx,.4) - .5) * 60deg),rgb(255 255 255/0) 28%,rgb(255 255 255/.32) 44%,rgb(255 255 255/0) 58%)}
/* hover help: a kraft tape slip, after 1 second of rest */
.r7-help{position:absolute;z-index:90;max-width:540px;padding:13px 20px 12px;color:var(--kr-ink);font:500 28px/1.2 var(--kr-font-body);
  background:var(--r7-kraft),linear-gradient(180deg,color-mix(in srgb,var(--kr-kraft),#fff 22%),color-mix(in srgb,var(--kr-kraft),#fff 8%));
  clip-path:${TORN};filter:drop-shadow(2px 4px 0 rgb(70 52 30/.2));transform:rotate(-1deg);visibility:hidden;opacity:0;pointer-events:none}
.r7-help b{display:block;font:700 28px/1.05 var(--kr-font-label);letter-spacing:.06em;text-transform:uppercase;margin-bottom:3px}
.r7-help.on{visibility:visible;opacity:1;animation:r7-help .34s var(--kr-ease-paper)}
@keyframes r7-help{from{opacity:0;transform:translate(-4px,-10px) rotate(-3deg) scale(1.04)}}
`);
  }

  /* ---------- hover help: waits 1 second, closes on leave (also on keyboard focus after 1 second) ---------- */
  function help(stage) {
    if (!stage || stage.__r7help) return; stage.__r7help = true;
    const card = document.createElement('div'); card.className = 'r7-help'; card.setAttribute('role', 'tooltip'); stage.appendChild(card);
    let t = 0, cur = null;
    const hide = () => { clearTimeout(t); cur = null; card.classList.remove('on'); };
    const show = el => {
      const [a, b] = String(el.dataset.help).split('|');
      card.innerHTML = b ? `<b>${esc(a)}</b>${esc(b)}` : esc(a);
      const sr = stage.getBoundingClientRect(), s = sr.width / 1920, r = el.getBoundingClientRect();
      card.style.left = '0px'; card.style.top = '0px'; card.classList.add('on');
      const w = card.offsetWidth, h = card.offsetHeight;
      let x = (r.left - sr.left) / s, y = (r.bottom - sr.top) / s + 14;
      if (y + h > 1050) y = (r.top - sr.top) / s - h - 14;
      x = clamp(x, 30, 1890 - w);
      if (y < 222 && x + w > 1580) x = 1580 - w;   // the face cam box stays empty
      card.style.left = x + 'px'; card.style.top = y + 'px';
    };
    const arm = el => { clearTimeout(t); card.classList.remove('on'); cur = el; if (el) t = setTimeout(() => show(el), 1000); };
    stage.addEventListener('pointerover', e => { const el = e.target.closest('[data-help]'); if (el !== cur) arm(el); });
    // a rest, not an entry: while the pointer keeps moving over the same thing the 1 second starts again
    stage.addEventListener('pointermove', () => { if (cur && !card.classList.contains('on')) { clearTimeout(t); const el = cur; t = setTimeout(() => show(el), 1000); } }, { passive: true });
    stage.addEventListener('pointerleave', hide);
    stage.addEventListener('pointerdown', hide);
    stage.addEventListener('focusin', e => { const el = e.target.closest('[data-help]'); if (el && e.target.matches(':focus-visible')) arm(el); });
    stage.addEventListener('focusout', hide);
    stage.addEventListener('keydown', e => { if (e.key === 'Escape' && card.classList.contains('on')) hide(); });
  }

  /* state cells: [state, label, opts]. state is default | hover | focus | press | filled | error | disabled | live | any */
  function cells(list, start = 0) {
    return list.map(([s, label, cls], i) => `<div class="r7-cell s-${s}${cls ? ' ' + cls : ''}" data-s="${s}" style="--i:${start + i}"><div class="r7-st">${esc(label)}</div><div class="r7-c"></div></div>`).join('');
  }

  /* one option: the frame every control tab uses */
  function mount(el, ctx, look, build) {
    base();
    const t = ctx.team, I = inks(t), still = !!(ctx.STATIC || RM());
    const root = document.createElement('div');
    root.className = `r7 r7-${look}${still ? ' still' : ''}`;
    [['--dk', I.dk], ['--br', I.br], ['--br-ink', I.brInk], ['--ink-t', I.ink], ['--ring', I.ring], ['--hl', I.hl]].forEach(([k, v]) => root.style.setProperty(k, v));
    el.appendChild(root);
    help(ctx.stage);
    const timers = new Set(), offs = [], shines = [], kids = [];
    const env = { root, ctx, look, still, I, kids,
      later(f, ms) { const id = setTimeout(() => { timers.delete(id); f(); }, ms); timers.add(id); return id; },
      on(n, ev, f, o) { n.addEventListener(ev, f, o); offs.push(() => n.removeEventListener(ev, f, o)); },
      shine(n, material, seed) { if (n && window.KRShine) shines.push(KRShine.add(n, { material, seed })); },
      $(s) { return root.querySelector(s); }, $$(s) { return [...root.querySelectorAll(s)]; },
      cell(s) { return root.querySelector(`.r7-cell[data-s="${s}"] .r7-c`); },
    };
    const api = build(env) || {};
    const go = () => { if (still) return; root.classList.remove('go'); void root.offsetWidth; root.classList.add('go'); if (api.hero) env.later(api.hero, 650); };
    if (still) { if (api.final) api.final(); } else go();
    return {
      replay() { if (still) return; timers.forEach(clearTimeout); timers.clear(); if (api.reset) api.reset(); go(); },
      destroy() { timers.forEach(clearTimeout); timers.clear(); offs.forEach(f => f()); shines.forEach(s => s.remove()); kids.forEach(k => { try { k.destroy && k.destroy(); } catch (e) {} }); root.remove(); },
    };
  }

  const nudge = (node, frames, ms, easing) => { if (!RM() && node && node.animate && !node.closest('.still')) node.animate(frames, { duration: ms, easing: easing || 'cubic-bezier(.3,1.35,.5,1)' }); };
  const fire = (o, v, h) => { if (o.onChange) o.onChange(v, h); };

  window.R7 = { texReady: () => R7_TEX, css, esc, uid, rnd, clamp, pencil, pencilRing, inks, cells, mount, help, nudge, fire, TORN,
    icon: { CARET_A, CARET_B, TICK, MAG_A, MAG_B, X } };
})();
