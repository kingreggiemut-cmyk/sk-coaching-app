/* corner.js: the corner pieces for the Scheme Kings screens (his asks 2026-12-08). One place, used by the Phenom Offense Site
   (the TV network) and the Scheme Room.
     the corner rail   the Kingmaker cream map rail (kits/kr-ui/map-rail-r3, lib/nav/tabsnap) cut down to its paper tiles, side by
                       side, small: a cream strip with a kraft tape, taped paper tiles, enamel pins with their own idle move
     the full screen   a small cream tab, always in the top right corner; the pin's corners breathe out, and turn in once full
   Both ride a layer the size of the page's 1920 x 1080 stage, laid over the stage (above any screen frames), so they sit in the
   same spot on every screen. Help waits 1 second on an item and closes when the pointer leaves (his rule).
   Use: const C = KRCorner.mount({ stage, side: 'left' | 'right', tiles: [{ id, word, href, help: 'Title|Line', icon }] });
        C.show(bool) shows or hides the rail (the full screen tab always stays). Icons: 'db', 'room'. Loads with lib/ui/paper.js
   if the page has it (fibre and kraft grain), plain paper colours if not. */
window.KRCorner = (function () {
  'use strict';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hx = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const ICON = {
    db: '<rect x="9" y="4.5" width="17" height="21" rx="2" opacity=".55"/><rect class="f-pin" x="5.5" y="7.5" width="17" height="21" rx="2"/><path class="f-ink" d="M9 12l2.6 2.6M11.6 12 9 14.6"/><path class="a-route" pathLength="1" d="M11 25v-6.5h7l-2.4-2.4"/>',
    room: '<path d="M16 1.5v3.4"/><g class="a-swing"><rect x="9.5" y="6.5" width="13" height="21" rx="1.6"/><path d="M9.5 10h13" stroke-dasharray="1.5 1.3"/><path class="f-acc" d="M16 13.6l1.4 2.9 3.1.4-2.3 2.2.6 3.1-2.8-1.5-2.8 1.5.6-3.1-2.3-2.2 3.1-.4Z"/></g>',
    full: '<g class="a-out"><path d="M5 12V5h7"/><path d="M27 12V5h-7"/><path d="M5 20v7h7"/><path d="M27 20v7h-7"/></g>',
    shrink: '<g class="a-in"><path d="M12 5v7H5"/><path d="M20 5v7h7"/><path d="M12 27v-7H5"/><path d="M20 27v-7h7"/></g>',
  };
  const pin = (k, en) => `<span class="krc-pin en-${en}" aria-hidden="true"><i class="glint"></i><svg viewBox="0 0 32 32">${ICON[k]}</svg></span>`;
  const CSS = `
.krc{position:fixed;left:0;top:0;width:1920px;height:1080px;transform-origin:0 0;z-index:70;pointer-events:none;font-family:'Barlow Condensed',sans-serif}
.krc a,.krc button{-webkit-tap-highlight-color:transparent}
.krc-rail{position:absolute;top:16px;display:flex;gap:8px;padding:14px 8px 8px;border-radius:4px;pointer-events:none;
  background:var(--krc-fibre,none),linear-gradient(180deg,#f8f1e1,#efe5cf);box-shadow:1px 2px 0 #cdbf9f,2px 4px 0 #b3a281,6px 12px 22px rgb(3 7 18/.5);
  opacity:0;transform:translateY(-22px) rotate(-1.5deg);transition:opacity .2s ease-out,transform .5s cubic-bezier(.3,1.35,.5,1)}
.krc-rail.l{left:18px}.krc-rail.r{right:96px}
.krc-rail.on{opacity:1;transform:none;pointer-events:auto}
.krc-rail::before{content:"";position:absolute;left:50%;top:-11px;width:70px;height:22px;margin-left:-35px;transform:rotate(-3deg);z-index:3;
  background:var(--krc-kraft,none),#c9a77a;opacity:.94;box-shadow:0 1px 2px rgb(0 0 0/.25);
  clip-path:polygon(0 8%,4% 0,9% 10%,14% 2%,20% 0,100% 0,97% 30%,100% 55%,96% 80%,100% 100%,0 100%,3% 70%,0 45%)}
.krc-t{position:relative;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;width:112px;height:76px;border-radius:3px;
  text-decoration:none;color:#0C1B3D;background:#fffdf7;box-shadow:0 1px 0 rgb(0 0 0/.12),1px 3px 5px rgb(3 7 18/.18);outline:none;
  transform:rotate(var(--r,0deg));transition:transform .32s cubic-bezier(.3,1.5,.5,1)}
.krc-t:nth-child(odd){--r:-1.2deg}.krc-t:nth-child(even){--r:1deg}
.krc-t::before{content:"";position:absolute;left:-6px;top:-5px;width:28px;height:12px;transform:rotate(-28deg);background:var(--krc-kraft,none),#c9a77a;opacity:.9}
.krc-t:nth-child(even)::before{left:auto;right:-6px;transform:rotate(26deg)}
.krc-rail.on .krc-t{animation:krc-in .55s cubic-bezier(.3,1.35,.5,1) backwards}
.krc-rail.on .krc-t:nth-child(2){animation-delay:.08s}
@keyframes krc-in{from{opacity:0;translate:0 -12px}}
.krc-t:hover,.krc-t:focus-visible{transform:rotate(var(--r)) translate(2px,-3px)}
.krc-t:focus-visible,.krc-full:focus-visible{box-shadow:0 0 0 3px #F3B222,1px 3px 5px rgb(3 7 18/.18)}
.krc-t:active,.krc-t.bite{transform:translateY(2px) scale(.96)}
.krc-t b{font:800 18px/1 'Barlow Condensed',sans-serif;letter-spacing:.05em;white-space:nowrap}
.krc-pin{position:relative;display:grid;place-items:center;width:38px;height:38px;border-radius:50%;flex:none;overflow:hidden;
  background:radial-gradient(circle at 34% 26%,rgba(255,255,255,.42),rgba(255,255,255,0) 44%),radial-gradient(circle at 50% 120%,rgba(0,0,0,.35),rgba(0,0,0,0) 62%),var(--en);
  box-shadow:inset 0 0 0 2.5px #C9A66A,inset 0 0 0 4px rgba(0,0,0,.18),0 2px 0 rgba(0,0,0,.25);transition:transform .32s cubic-bezier(.3,1.5,.5,1)}
.krc-pin.en-navy{--en:#14275a}.krc-pin.en-royal{--en:#1f4fa8}
.krc-pin svg{width:25px;height:25px;overflow:visible;fill:none;stroke:#F6EEDC;stroke-width:2.6;stroke-linecap:round;stroke-linejoin:round}
.krc-pin svg *{transform-box:fill-box;transform-origin:50% 50%}
.krc-pin .f-pin{fill:#14275a}.krc-pin .f-acc{fill:#F3B222;stroke:none}.krc-pin .f-ink{stroke:#F3B222;stroke-width:2.2}
.krc-t:hover .krc-pin,.krc-t:focus-visible .krc-pin,.krc-full:hover .krc-pin{transform:scale(1.14) rotate(-7deg)}
.krc-pin .glint{position:absolute;inset:-20%;z-index:2;pointer-events:none;background:linear-gradient(115deg,transparent 40%,rgba(255,255,255,.55) 50%,transparent 60%);
  transform:translateX(-120%);animation:krc-glint 7.6s ease-in-out 1.2s infinite}
.krc-t:nth-child(2) .glint{animation-duration:8.9s;animation-delay:4.4s}
.krc-full .glint{animation-duration:9.7s;animation-delay:2.6s}
@keyframes krc-glint{0%,82%{transform:translateX(-120%)}96%,100%{transform:translateX(120%)}}
.krc-pin .a-route{stroke:#F3B222;stroke-width:2.2;stroke-dasharray:1;animation:krc-draw 4.6s cubic-bezier(.65,0,.35,1) infinite}
.krc-pin .a-swing{transform-origin:50% 0!important;animation:krc-swing 3.3s ease-in-out infinite}
.krc-pin .a-out{animation:krc-out 3.8s cubic-bezier(.3,1.4,.5,1) infinite}
.krc-pin .a-in{animation:krc-inw 3.8s cubic-bezier(.3,1.4,.5,1) infinite}
@keyframes krc-draw{0%{stroke-dashoffset:1}45%,88%{stroke-dashoffset:0}100%{stroke-dashoffset:0;opacity:.3}}
@keyframes krc-swing{0%,100%{transform:rotate(0)}25%{transform:rotate(7deg)}75%{transform:rotate(-7deg)}}
@keyframes krc-out{0%,60%,100%{transform:scale(1)}72%{transform:scale(1.16)}84%{transform:scale(.97)}}
@keyframes krc-inw{0%,60%,100%{transform:scale(1)}72%{transform:scale(.84)}84%{transform:scale(1.03)}}
/* the full screen tab: a small paper tab, always top right */
.krc-full{all:unset;position:absolute;right:16px;top:16px;box-sizing:border-box;width:64px;height:64px;display:grid;place-items:center;border-radius:6px;cursor:pointer;pointer-events:auto;
  background:var(--krc-fibre,none),linear-gradient(180deg,#fbf6ea,#efe5cf);box-shadow:0 3px 0 #cdbf9f,4px 10px 16px rgb(0 0 0/.5);transition:transform .32s cubic-bezier(.3,1.5,.5,1)}
.krc-full::before{content:"";position:absolute;right:-6px;top:-6px;width:30px;height:12px;transform:rotate(30deg);background:var(--krc-kraft,none),#c9a77a;opacity:.9}
.krc-full:hover{transform:translateY(-2px)}
.krc-full:active,.krc-full.bite{transform:translateY(2px) scale(.95)}
.krc-full .krc-pin{width:44px;height:44px}.krc-full .krc-pin svg{width:26px;height:26px}
.krc-help{position:absolute;z-index:3;max-width:340px;padding:10px 14px;border-radius:6px;background:#0C1B3D;color:#F6EEDC;font:600 22px/1.25 'Barlow Condensed',sans-serif;
  letter-spacing:.02em;box-shadow:0 6px 16px rgba(0,0,0,.45);opacity:0;pointer-events:none;transition:opacity .14s}
.krc-help b{display:block;font:400 26px/1.1 Anton,sans-serif;letter-spacing:.03em;text-transform:uppercase;margin-bottom:2px}
.krc-help.on{opacity:1}
@media (prefers-reduced-motion:reduce){.krc *,.krc-rail{animation:none!important;transition:none!important}}
/* phones (lib/ui/phone.js, 2026-12-08): the rail becomes a bar along the bottom, in the thumb zone; the full screen tab rides in
   it where the phone allows full screen (not on iPhone) */
.phone .krc{left:0!important;top:0!important;width:100%;height:100%;transform:none!important}
.phone .krc-rail{left:0;right:0;top:auto;bottom:0;justify-content:center;gap:10px;padding:14px 12px calc(10px + env(safe-area-inset-bottom));border-radius:10px 10px 0 0;
  transform:translateY(40px)}
.phone .krc-rail.on{transform:none}
.phone .krc-t{flex:1;max-width:190px;height:60px;flex-direction:row;gap:10px}
.phone .krc-t b{font-size:19px}
.phone .krc-rail .krc-full{position:relative;right:auto;top:auto;flex:none;width:60px;height:60px;box-shadow:0 1px 0 rgb(0 0 0/.12),1px 3px 5px rgb(3 7 18/.18)}
.phone .krc>.krc-full,.phone .krc-help{display:none}`;

  function mount(o) {
    const stage = o.stage, side = o.side === 'right' ? 'r' : 'l';
    if (!document.getElementById('krc-css')) { const st = document.createElement('style'); st.id = 'krc-css'; st.textContent = CSS; document.head.appendChild(st); }
    if (window.KRPaper) { const s = document.documentElement.style; s.setProperty('--krc-fibre', KRPaper.tex.FIBRE); s.setProperty('--krc-kraft', KRPaper.tex.KRAFT); }
    const L = document.createElement('div'); L.className = 'krc';
    const tiles = o.tiles || [];
    L.innerHTML = (tiles.length ? `<nav class="krc-rail ${side}" aria-label="Scheme Kings">${tiles.map(t => `<a class="krc-t" href="${hx(t.href)}" data-help="${hx(t.help || t.word)}">${pin(t.icon, t.en || (t.icon === 'room' ? 'royal' : 'navy'))}<b>${hx(t.word)}</b></a>`).join('')}</nav>` : '')
      + `<button type="button" class="krc-full" aria-label="Full screen" data-help="Full screen|Fills the whole screen. Press it again (or Esc) to leave.">${pin('full', 'navy')}</button>`
      + '<div class="krc-help" role="tooltip"></div>';
    document.body.appendChild(L);
    const rail = L.querySelector('.krc-rail'), full = L.querySelector('.krc-full'), help = L.querySelector('.krc-help');
    const PH = window.KRPhone && KRPhone.is;
    if (PH && rail && document.fullscreenEnabled) rail.appendChild(full);   // phones: the tab rides in the bottom bar
    // the layer sits exactly over the stage, at the stage's scale
    function fit() { const r = stage.getBoundingClientRect(); L.style.left = r.left + 'px'; L.style.top = r.top + 'px'; L.style.transform = `scale(${r.width / 1920})`; }
    addEventListener('resize', () => { fit(); requestAnimationFrame(fit); }); fit(); requestAnimationFrame(fit);   // after the page's own fit
    // help: 1 second on the item, gone when it leaves
    let hT = null;
    const hideHelp = () => { clearTimeout(hT); help.classList.remove('on'); };
    function armHelp(el) {
      clearTimeout(hT); hT = setTimeout(() => {
        const [h, s] = el.dataset.help.split('|'); help.innerHTML = `<b>${hx(h)}</b>${hx(s || '')}`;
        const lr = L.getBoundingClientRect(), k = lr.width / 1920, r = el.getBoundingClientRect();
        const x = (r.left - lr.left) / k, y = (r.top - lr.top) / k, w = r.width / k, hh = r.height / k;
        if (el === full || side === 'r') { help.style.left = Math.max(16, x + w - help.offsetWidth) + 'px'; help.style.top = (y + hh + 12) + 'px'; }
        else { help.style.left = (rail.offsetLeft + rail.offsetWidth + 14) + 'px'; help.style.top = (y + hh / 2 - help.offsetHeight / 2) + 'px'; }
        help.classList.add('on'); }, 1000);
    }
    L.querySelectorAll('.krc-t,.krc-full').forEach(el => { el.addEventListener('pointerenter', () => armHelp(el)); el.addEventListener('pointerleave', hideHelp); });
    // a tile press bites, then the page goes
    L.querySelectorAll('.krc-t').forEach(a => a.addEventListener('click', e => {
      if (e.button || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); hideHelp();
      a.classList.add('bite'); setTimeout(() => { location.href = a.href; }, RM ? 0 : 200); }));
    addEventListener('pageshow', e => { if (e.persisted) L.querySelectorAll('.bite').forEach(a => a.classList.remove('bite')); });
    // full screen: the whole page (screen frames included); the pin turns its corners in while full
    const isFull = () => !!document.fullscreenElement;
    function paintFull() { full.querySelector('svg').innerHTML = ICON[isFull() ? 'shrink' : 'full']; full.setAttribute('aria-label', isFull() ? 'Leave full screen' : 'Full screen');
      full.dataset.help = isFull() ? 'Leave full screen|Back to the window (Esc works too).' : 'Full screen|Fills the whole screen. Press it again (or Esc) to leave.'; }
    full.addEventListener('click', () => { hideHelp(); full.classList.add('bite'); setTimeout(() => full.classList.remove('bite'), 160);
      if (isFull()) document.exitFullscreen().catch(() => {}); else document.documentElement.requestFullscreen().catch(() => {}); });
    document.addEventListener('fullscreenchange', () => { paintFull(); setTimeout(fit, 60); });
    let shown = !!o.show;
    function show(v) { v = !!v; if (v === shown) return; shown = v; if (rail) rail.classList.toggle('on', v); if (!v) hideHelp(); }
    if (rail && shown) rail.classList.add('on');
    return { show, el: L, fit, contains: el => L.contains(el) };
  }
  return { mount };
})();
