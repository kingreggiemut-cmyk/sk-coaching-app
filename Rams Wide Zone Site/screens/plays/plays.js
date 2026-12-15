/* ALL PLAYS, round 1 (2026-12-07): every play in the scheme, three ideas, no big play opened on top.
   WIRING (kept from scheme-database/scheme.js, small): the plays and their order by formation (fronts), the type
   filter (typeOk / isRunPlay: run is the coach's Run Game type, the rest is pass), the call sheet marks (the sheet's
   own store: the saved sheet on this device, else the recommended sheet, and its stickers), the breakdown video, and
   Add from the book (the play-index.json library: here a tool on the rail, wired in the database).
   The art is the database's own: drawCard (engine/sk-cards.js) on each play's geo with his route fixes (adjustGeo).
   A pick takes over the screen and becomes the play screen (sk-play-r7, the paper stadium on the site's engine).
   LOOK: A the clothesline on the painted team wall, B dealt on the team table, C the filmstrip in the stadium. */
import { GroundStage } from '../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const STATIC = Q.get('static') === '1';
const stage = $('#stage');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const backOut = (t, c = 1.5) => { t = clamp(t, 0, 1); return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toRGB = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = toRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const lifted = h => lum(h) < .03 ? mix(h, '#5d7aa3', .28) : h;
const now = () => performance.now();
const wrap = (d, n) => ((d % n) + n * 1.5) % n - n / 2;          /* a signed distance on a loop of n, in [-n/2, n/2) */
const rnd = s => { let a = s * 9301 + 49297; return () => ((a = (a * 9301 + 49297) % 233280) / 233280); };

/* ================= the team (the same three as the other Install screens) ================= */
const LIB = '../../../Style Vault/kits/kr-ui/lib/img/', R7 = '../../../Rams Play Breakdown/vendor/';
const TT = {
  rams: { key: 'rams', name: 'Rams', short: 'LAR', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accName: 'Gold', base: R7 },
  '49ers': { key: '49ers', name: '49ers', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', base: R7 },
  seahawks: { key: 'seahawks', name: 'Seahawks', logo: 'lg-seahawks.png', primary: '#002244', secondary: '#69BE28', base: LIB },
  michigan: { key: 'michigan', name: 'Wolverines', logo: 'lg-michigan.png', primary: '#00274C', secondary: '#FFCB05', base: LIB },
};
const ORDER = ['49ers', 'seahawks', 'michigan'];
const TK = TT[Q.get('team')] ? Q.get('team') : 'rams', TEAM = TT[TK];
/* THE RAMS WIDE ZONE SITE (from the Phenom site, 2026-12-13): in the network (index.html) the screen runs with ?embed=1: no test bar, the whole window,
   and its doors set the network's route (GO) instead of a toast. Standalone it still works as the Vault board. */
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const GO = h => { if (NETW) { NETW.location.hash = h; return true; } return false; };

const V = ['a', 'b', 'c'].includes(Q.get('v')) ? Q.get('v') : 'c';   /* C, the filmstrip, is the one (his pick 2026-12-07); A and B stay for the record */
const INK = lifted(TEAM.primary), ACC = TEAM.secondary;
const LOGO = TEAM.base + TEAM.logo;
document.documentElement.style.setProperty('--ink', INK); document.documentElement.style.setProperty('--acc', ACC);
document.documentElement.style.setProperty('--inkd', mix(INK, '#000000', .35));

/* ================= the plays (the database's own, from niners.json through sk-play-r7/data.js) ================= */
const I = window.INSTALL;
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const SG = window.skGeo({ plays: I.plays }, GEO, I.FORMS);
const artOf = p => { let g = p.geo; if (!g) return ''; if (p.fix && p.fix.length) g = SG.adjustGeo(g, p.fix); return window.drawCard(g); };
const EXCL = new Set(((I.sets || []).find(x => x.key === 'Kings') || { plays: [] }).plays);   /* the database's Scheme Kings set: the exclusives */
const FORMS = [...new Set(I.plays.map(p => p.formation).filter(Boolean))];
const ALL = FORMS.flatMap(f => I.plays.filter(p => p.formation === f)).map(p => ({ id: p.id, name: p.name, formation: p.formation, run: p.type === 'Run Game', video: !!p.videoUrl, ex: EXCL.has(p.id), art: artOf(p) }));
const SCHEME = I.name.replace(/^(49ers|San Francisco)\s+/i, '').toUpperCase();
/* the call sheet marks: the sheet saved on this device (the call sheet board), else the recommended sheet */
const SH = window.SHEET; let saved = null; try { saved = JSON.parse(localStorage.getItem('sk-sheet-r2-' + SH.key) || 'null'); } catch (e) { saved = null; }
const ON = new Set(); Object.entries(saved || {}).forEach(([k, v]) => { if (Array.isArray(v) && !['formations', 'constraints'].includes(k)) v.forEach(id => typeof id === 'string' && ON.add(id)); });
const STKS = (saved && saved.stickers) || {};
const STK = { goto: 'GO TO', opener: 'OPENER', hot: 'HOT', twomin: '2 MIN' };
function stkSVG(k) { /* the call sheet's four stickers (sk-sheet-r1), white die cut border */
  const W = 'stroke="#FBF8F1" stroke-width="22" stroke-linejoin="round" paint-order="stroke"';
  const star = 'M100 14l24 52 57 6-43 38 13 56-51-30-51 30 13-56-43-38 57-6z', flame = 'M104 12c8 34 46 52 46 100 0 38-24 70-54 70s-54-30-54-64c0-26 14-42 26-54 2 18 10 28 20 32-4-34 2-62 16-84z';
  const body = { goto: `<path d="${star}" fill="#E7B32B" ${W}/><path d="${star}" fill="none" stroke="#8a5e00" stroke-width="6" stroke-linejoin="round"/>`,
    opener: `<circle cx="100" cy="100" r="82" fill="${INK}" ${W}/><circle cx="100" cy="100" r="68" fill="none" stroke="${ACC}" stroke-width="7"/><text x="100" y="126" text-anchor="middle" font-family="Anton" font-size="74" fill="#FBF6EA">1ST</text>`,
    hot: `<path d="${flame}" fill="#E4572E" ${W}/><path d="M104 74c4 22 26 34 26 62 0 22-14 36-30 36s-30-14-30-32c0-14 8-24 14-30 2 10 6 16 12 18-2-20 2-38 8-54z" fill="#F7B32B"/>`,
    twomin: `<circle cx="100" cy="108" r="74" fill="#FBF6EA" ${W}/><circle cx="100" cy="108" r="74" fill="#FBF6EA" stroke="#2A2D31" stroke-width="12"/><rect x="86" y="16" width="28" height="20" rx="4" fill="#2A2D31"/><path d="M100 108V58" stroke="#d8262e" stroke-width="10" stroke-linecap="round"/><path d="M100 108 136 128" stroke="#2A2D31" stroke-width="9" stroke-linecap="round"/>` }[k];
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 228 228">${body}</svg>`);
}
const marks = p => (STKS[p.id] || []).map(k => `<img class="mk" src="${stkSVG(k)}" alt="${STK[k]}">`).join('');
/* the type filter, as the database's All Plays tabs */
let TYPE = 'all';
const typeOk = p => TYPE === 'all' || (TYPE === 'run' ? p.run : !p.run);
const list = () => ALL.filter(typeOk);
const chips = (p, form) => `${form ? `<span class="tpl">${esc(p.formation.toUpperCase())}</span>` : ''}<span class="tpl">${p.run ? 'RUN' : 'PASS'}</span>${ON.has(p.id) ? '<span class="tpl on">ON THE SHEET</span>' : ''}${marks(p)}`;

/* ================= help (1 second rest, CLAUDE.md), the hint slip ================= */
const helpEl = $('#help'); let helpT = 0;
function helpOn(el, title, text) {
  clearTimeout(helpT); helpT = setTimeout(() => {
    helpEl.innerHTML = `<b>${esc(title)}</b>${esc(text)}`; helpEl.hidden = false;
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920;
    let x = clamp((r.left - sr.left) / k, 220, 1920 - 560), y = (r.top - sr.top) / k - 12;
    helpEl.style.left = x + 'px'; helpEl.style.top = '0px'; const h = helpEl.offsetHeight; helpEl.style.top = (y - h < 220 ? (r.bottom - sr.top) / k + 12 : y - h) + 'px';
  }, 1000);
}
const helpOff = () => { clearTimeout(helpT); helpEl.hidden = true; };
function toast(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 2200); }
const toStage = e => { const r = stage.getBoundingClientRect(), k = r.width / 1920; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
const rectOf = el => { const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920; return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; };
const book = () => toast(`The ${I.book} book: every play out of these five formations. Add one and it joins your plays.`);

/* ================= the title (the die cut header from the Formations screen, gd-header) ================= */
/* C gets a film slate in its place (his note on C r1: "make it feel more like film"): the clapper sticks on a hinge,
   the chalk board under them. The board is the title (ALL PLAYS, the book, how many plays) and it keeps the take:
   ROLL is the formation on the screen, SCENE the play. A new roll claps the sticks. */
let slateSet = () => {};
function slate() {
  const t = document.createElement('div'); t.id = 'ptitle'; t.className = 'slate';
  const sticks = '<div class="stk top"><i></i></div><div class="stk bot"><i></i></div><b class="pin"></b>';
  t.innerHTML = `<div class="clap">${sticks}</div><div class="brd">
      <div class="nm"><span class="t">ALL PLAYS</span><span class="n">${ALL.length} PLAYS</span></div>
      <div class="cells"><div class="c pr"><u>PROD.</u><span>THE ${esc(I.name.toUpperCase())}</span></div>
        <div class="c ro"><u>ROLL</u><span class="v"></span></div><div class="c sc"><u>SCENE</u><span class="v"></span></div></div>
      <div class="smudge"></div></div>`;
  $('#ui').insertBefore(t, $('#ui').firstChild);
  const top = t.querySelector('.stk.top'), ro = t.querySelector('.ro .v'), sc = t.querySelector('.sc .v'); let roll = null;
  const clap = () => { if (STATIC) return; top.animate([{ rotate: '0deg' }, { rotate: '-17deg', offset: .45 }, { rotate: '-17deg', offset: .62 }, { rotate: '0deg', offset: .86 }, { rotate: '1.2deg', offset: .93 }, { rotate: '0deg' }], { duration: 620, easing: 'cubic-bezier(.4,0,.2,1)' }); };
  slateSet = (form, i, n) => { sc.textContent = `${String(i + 1).padStart(2, '0')} OF ${n}`;
    if (form !== roll) { roll = form; ro.textContent = form.toUpperCase(); if (ro.animate && !STATIC) ro.animate([{ opacity: 0, translate: '0 6px' }, { opacity: 1, translate: '0 0' }], { duration: 260, easing: 'ease-out' }); clap(); } };
  return t;
}
function title() {
  if (V === 'c') return slate();
  const t = document.createElement('div'); t.id = 'ptitle';
  t.innerHTML = `<div class="dc"><span class="b">ALL PLAYS</span><span class="f">ALL PLAYS</span></div><div class="band"><span>THE ${esc(I.name.toUpperCase())}</span><i></i><span class="n">${ALL.length} PLAYS</span></div>`;
  $('#ui').insertBefore(t, $('#ui').firstChild); return t;
}

/* ================= the takeover: the pick fills the screen and becomes the play screen ================= */
const take = $('#take');
const PLAYURL = p => `../../../Rams Play Breakdown/index.html?embed=1&in=plays&play=${encodeURIComponent(p.id)}`;   /* the Rams breakdown, nested: Next stays in here */
function openPlay(p, fromEl, kind) {
  if (!take.hidden || !p) return; helpOff();
  const r = rectOf(fromEl);
  take.hidden = false; take.className = 'k-' + (kind || 'card');
  take.innerHTML = `<div class="tk-flood"></div><div class="tk-ghost" style="left:${r.x}px;top:${r.y}px;width:${r.w}px;height:${r.h}px"><div class="tk-art">${p.art}</div><div class="tk-name">${esc(p.name)}</div><div class="tk-flick"></div></div>
    <div class="tk-frame"><iframe title="${esc(p.name)}" src="${PLAYURL(p)}" loading="eager"></iframe></div>
    <button class="tk-back" type="button"><svg viewBox="0 0 32 32"><path d="M19 7 10 16l9 9"/></svg>ALL PLAYS</button>`;
  const g = take.querySelector('.tk-ghost'), fr = take.querySelector('.tk-frame'), fl = take.querySelector('.tk-flood');
  const D = STATIC ? 1 : 560;
  if (kind === 'proj') { /* the projector: the screen flickers up to full light, then the light floods out from it */
    const fk = take.querySelector('.tk-flick'); if (!STATIC) fk.animate([{ opacity: 0 }, { opacity: .55, offset: .15 }, { opacity: .12, offset: .3 }, { opacity: .8, offset: .5 }, { opacity: .3, offset: .62 }, { opacity: .9, offset: .8 }, { opacity: 0 }], { duration: 640, easing: 'linear', fill: 'both' });
    fl.animate([{ clipPath: `circle(0px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px)`, opacity: 1 }, { clipPath: `circle(2300px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px)`, opacity: 1 }], { duration: D * 1.3, delay: STATIC ? 0 : 380, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' }); }
  if (kind === 'flood') fl.animate([{ clipPath: `circle(0px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px)` }, { clipPath: `circle(2300px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px)` }], { duration: D * 1.2, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' });
  g.animate([{ left: r.x + 'px', top: r.y + 'px', width: r.w + 'px', height: r.h + 'px', transform: 'rotate(0deg)' }, { left: '0px', top: '0px', width: '1920px', height: '1080px', transform: 'rotate(0deg)' }], { duration: D, easing: 'cubic-bezier(.5,0,.15,1)', fill: 'both', delay: kind === 'flood' ? D * .5 : kind === 'proj' ? 380 + D * .5 : 0 });
  const ifr = take.querySelector('iframe'); let shown = false;
  const fit = () => { /* the back button sits just past the play's title plate, however long the name runs */
    try { const h = ifr.contentDocument.querySelector('.slot.h'); if (!h) return; let x = 0;
      h.querySelectorAll('*').forEach(e => { if (e.children.length) return; const b = e.getBoundingClientRect(); if (b.width && b.top < 200) x = Math.max(x, b.right); });
      if (x) take.querySelector('.tk-back').style.left = Math.min(1340, Math.round(x + 28)) + 'px'; } catch (e) {} };
  const show = () => { if (shown) return; shown = true; fit(); fr.classList.add('on'); setTimeout(() => g.classList.add('off'), 450); };
  ifr.addEventListener('load', () => setTimeout(show, STATIC ? 0 : 900));
  setTimeout(show, 9000);
  take.querySelector('.tk-back').onclick = closePlay;
  take.querySelector('.tk-back').addEventListener('pointerover', e => helpOn(e.currentTarget, 'ALL PLAYS', 'Back to every play, right where you were.'));
  take.querySelector('.tk-back').addEventListener('pointerleave', helpOff);
}
function closePlay() { if (take.hidden) return; helpOff(); const a = take.animate([{ opacity: 1 }, { opacity: 0 }], { duration: STATIC ? 1 : 260, easing: 'ease-out' }); a.onfinish = () => { take.hidden = true; take.innerHTML = ''; if (IDEA && IDEA.back) IDEA.back(); }; }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !take.hidden) closePlay(); });

/* ================= A: THE CLOTHESLINE =================
   The Lanyard Rail (hp-deal-r1 piece 5, U-DEAL-LANYARD) made endless: a line strung across the painted team wall,
   every play a polaroid (lib/polaroid.js, its own clip hold) printed with the play art, the name in marker on the chin.
   Drag, wheel or the arrows move the line; it never ends (after the last play the first comes round again). The
   polaroids swing on their clips as the line moves (the Swing move, hp-story-r1). The centre one is the current play,
   bigger and lit, its tags printed under it. A jump bar of kraft tape stubs (gameday-r3 tabs) runs the line to a
   formation. At the end of every lap a stack of blank polaroids is the way into the book. */
function ideaA() {
  const SP = 440, CX = 1062, host = document.createElement('div'); host.id = 'clA'; $('#scene').appendChild(host);
  const ropeY = x => 248 + 64 * (1 - Math.pow((x - CX) / 1150, 2));
  host.innerHTML = `<svg id="rope" width="1920" height="1080" viewBox="0 0 1920 1080"><defs><pattern id="twist" width="14" height="14" patternUnits="userSpaceOnUse" patternTransform="rotate(55)"><rect width="14" height="14" fill="#e6dcc4"/><rect width="5" height="14" fill="#b9ab8c"/></pattern></defs>
    <path class="rs" d=""/><path class="rp" d="" stroke="url(#twist)"/></svg><div id="line"></div>
    <div id="nowA"><div class="cnt"></div><div class="chips"></div><button class="open" type="button"><span>OPEN THE PLAY</span></button></div>
    <div id="jumpA"></div>`;
  let d = ''; for (let x = -60; x <= 1980; x += 30) d += (x === -60 ? 'M' : 'L') + x + ' ' + ropeY(x).toFixed(1);
  host.querySelectorAll('#rope path').forEach(p => p.setAttribute('d', d));
  const line = host.querySelector('#line'), now_ = host.querySelector('#nowA'), jump = host.querySelector('#jumpA');
  let L = [], items = [], N = 1, pos = 0, target = 0, vel = 0, lastPos = 0, drag = null, cur = -1, t0 = now();
  const BOOK = { book: true, name: 'FROM THE BOOK' };
  function build(drop) {
    line.innerHTML = ''; L = list().concat([BOOK]); N = L.length;
    items = L.map((p, i) => {
      const it = document.createElement('div'); it.className = 'cl' + (p.book ? ' bk' : ''); it.dataset.i = i;
      const pl = window.polaroid({ content: p.book ? `<div class="pa blank"><span>+</span></div>` : `<div class="pa">${p.art}</div>`, caption: p.book ? 'From the book' : esc(p.name), hold: 'clip', width: 364, seed: 11 + i * 7, tone: 'colour' });
      pl.classList.add('wide'); it.appendChild(pl);
      if (p.book) { for (let k = 1; k <= 2; k++) { const b = document.createElement('i'); b.className = 'bkcard k' + k; it.insertBefore(b, pl); } }
      line.appendChild(it); return { el: it, p, a: 0, av: 0, drop: drop && !STATIC ? 1 : 0, dd: i * .07 };
    });
    t0 = now(); cur = -1;
    jump.innerHTML = FORMS.map(f => { const n = L.filter(p => p.formation === f).length; return `<button type="button" class="jt" data-f="${esc(f)}"${n ? '' : ' disabled'}><b>${esc(f.toUpperCase())}</b><i>${n}</i></button>`; }).join('');
  }
  function setCur(c) {
    if (c === cur) return; cur = c; const p = L[c];
    items.forEach((o, i) => o.el.classList.toggle('cur', i === c));
    const n = L.length - 1;
    now_.querySelector('.cnt').textContent = p.book ? `THE ${I.book.toUpperCase()} BOOK` : `PLAY ${c + 1} OF ${n}`;
    now_.querySelector('.chips').innerHTML = p.book ? '<span class="tpl">ADD A PLAY TO YOUR PLAYS</span>' : chips(p, true);
    now_.querySelector('.open span').textContent = p.book ? 'OPEN THE BOOK' : 'OPEN THE PLAY';
    jump.querySelectorAll('.jt').forEach(b => b.classList.toggle('on', !p.book && b.dataset.f === p.formation));
  }
  const openCur = () => { const p = L[cur]; if (!p) return; if (p.book) return book(); openPlay(p, items[cur].el.querySelector('.pl-print'), 'card'); };
  function frame(dt) {
    if (!drag) pos += (target - pos) * (STATIC ? 1 : 1 - Math.pow(1 - .16, dt * 60));
    vel = (pos - lastPos) / Math.max(dt, 1 / 120) / 60; lastPos = pos;
    const T = (now() - t0) / 1000;
    items.forEach((o, i) => {
      const off = wrap(i - pos, N), x = CX + off * SP, y = ropeY(x), slope = Math.atan2(-128 * (x - CX) / (1150 * 1150), 1) * 180 / Math.PI;
      const vis = Math.abs(off) < 2.9; o.el.style.visibility = vis ? '' : 'hidden'; if (!vis) return;
      const near = Math.max(0, 1 - Math.abs(off)), sc = .88 + .2 * near;
      const tg = clamp(-vel * 520, -16, 16) + Math.sin(T * 1.3 + i) * .6;
      o.av += (tg - o.a) * .07; o.av *= .88; o.a += o.av; if (STATIC) o.a = 0;
      let dy = 0; if (o.drop) { const u = (T - .5 - o.dd) / .7; dy = -520 * (1 - backOut(u, 1.2)); if (u >= 1) o.drop = 0; if (u < .2) o.a = 9; }
      o.el.style.transform = `translate(${x.toFixed(1)}px,${(y + dy).toFixed(1)}px) rotate(${(o.a + slope).toFixed(2)}deg) scale(${sc.toFixed(3)})`;
      o.el.style.zIndex = 100 - Math.round(Math.abs(off) * 10); o.el.style.setProperty('--dim', (.42 * (1 - near)).toFixed(3));
    });
    setCur(((Math.round(pos) % N) + N) % N);
  }
  /* moving the line */
  host.addEventListener('pointerdown', e => { if (e.target.closest('button')) return; const P = toStage(e); if (P[1] < 200 || P[1] > 900) return;
    drag = { x: P[0], p: pos, moved: 0, t: now(), el: e.target.closest('.cl') }; host.setPointerCapture(e.pointerId); helpOff(); });
  host.addEventListener('pointermove', e => { if (!drag) return; const P = toStage(e); drag.moved = Math.max(drag.moved, Math.abs(P[0] - drag.x)); pos = drag.p - (P[0] - drag.x) / SP; target = pos; });
  host.addEventListener('pointerup', e => { if (!drag) return; const d = drag; drag = null;
    if (d.moved < 6 && d.el) { const i = +d.el.dataset.i, off = wrap(i - pos, N); if (Math.abs(off) < .5) openCur(); else target = Math.round(pos + off); return; }
    target = Math.round(pos + clamp(vel * 9, -3, 3)); });
  host.addEventListener('wheel', e => { e.preventDefault(); const s = Math.sign(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY); if (!s) return;
    if (now() - (host._w || 0) < 120) return; host._w = now(); target = Math.round(target) + s; }, { passive: false });
  now_.querySelector('.open').onclick = openCur;
  jump.addEventListener('click', e => { const b = e.target.closest('.jt'); if (!b) return; const k = L.findIndex(p => p.formation === b.dataset.f); if (k < 0) return; target = Math.round(pos + wrap(k - pos, N)); });
  host.addEventListener('pointerover', e => { const it = e.target.closest('.cl'); if (it && !drag) { const p = L[+it.dataset.i]; helpOn(it.querySelector('.pl-print'), p.book ? 'FROM THE BOOK' : p.name, p.book ? 'Every play in the Rams book out of these five formations. Add one and it is pegged on the line.' : `${p.formation}, ${p.run ? 'a run' : 'a pass'}. Press to bring it to the middle, press again to open the play.`); }
    const tb = e.target.closest('.jt'); if (tb) helpOn(tb, tb.dataset.f.toUpperCase(), 'Runs the line to the first play out of this formation.'); });
  host.addEventListener('pointerout', e => { if (!e.relatedTarget || !host.contains(e.relatedTarget) || e.target.closest('.cl, .jt') !== e.relatedTarget.closest('.cl, .jt')) helpOff(); });
  document.addEventListener('keydown', e => { if (!take.hidden || e.target.closest('input')) return;
    if (e.key === 'ArrowRight') target = Math.round(target) + 1; else if (e.key === 'ArrowLeft') target = Math.round(target) - 1; else if (e.key === 'Enter') openCur(); });
  const PICK = Q.get('pick') != null ? +Q.get('pick') : 0; build(true); pos = target = lastPos = PICK;
  return { frame, refilter: () => { build(true); pos = target = lastPos = 0; }, replay: () => { build(true); pos = target = lastPos = 0; },
    built: 'Ground: painted team wall (grounds-r2 wallcork ?g=wall, lib/grounds wall). Hero: the Lanyard Rail (hp-deal-r1 piece 5) made endless as a line; polaroids (lib/polaroid.js, clip hold, the wide print) with the play art (the database drawCard); swing on the clips (hp-story-r1 Swing); jump bar of kraft tape stubs (gameday-r3 tabs); title: die cut header (gd-header); main button (gd-mainbtn); rail: Tab Snap (nav-r6)' };
}

/* ================= B: DEALT ON THE TABLE =================
   The team table (grounds-r2 stage). One formation at a time is dealt from the deck onto the table as big play cards
   (hp-deal-r1 Spread into Onto the Board): four or five plays, never a wall. The formation tabs (kraft tape stubs) sweep
   the cards off and deal the next formation. A card lifts when you point at it (hp-spot-r1 Lift out); press it and it
   fills the screen and becomes the play. The deck by the rail is the book. */
function ideaB() {
  const host = document.createElement('div'); host.id = 'tbB'; $('#scene').appendChild(host);
  host.innerHTML = `<div id="tabsB"></div><div id="deckB"><i></i><i></i><i></i><span class="lab">THE BOOK</span></div><div id="feltB"></div>`;
  const tabs = host.querySelector('#tabsB'), felt = host.querySelector('#feltB'), deck = host.querySelector('#deckB');
  let F = Q.get('f') && FORMS.includes(Q.get('f')) ? Q.get('f') : FORMS[0], cards = [], busy = false;
  const DECK = [100, 930];
  const slots = n => { const W = 516, rows = n <= 3 ? [n] : n === 4 ? [2, 2] : [3, n - 3];
    const out = []; rows.forEach((c, r) => { for (let k = 0; k < c; k++) out.push([1062 + (k - (c - 1) / 2) * W, rows.length === 1 ? 640 : 455 + r * 400]); }); return out; };
  function drawTabs() {
    tabs.innerHTML = FORMS.map(f => { const n = list().filter(p => p.formation === f).length; return `<button type="button" class="jt${f === F ? ' on' : ''}" data-f="${esc(f)}"${n ? '' : ' disabled'}><b>${esc(f.toUpperCase())}</b><i>${n}</i></button>`; }).join('');
  }
  function deal(anim) {
    const L = list().filter(p => p.formation === F), S = slots(L.length), R = rnd(F.length * 13 + TYPE.length);
    cards = L.map((p, i) => {
      const c = document.createElement('button'); c.type = 'button'; c.className = 'pcard'; c.dataset.id = p.id;
      c.innerHTML = `<div class="ph"><b>${esc(p.name)}</b></div><div class="art">${p.art}</div><div class="pf">${chips(p, false)}<span class="vid"><svg viewBox="0 0 32 32"><path d="M11 8v16l13-8z"/></svg>BREAKDOWN</span></div>`;
      const [x, y] = S[i], r = (R() - .5) * 4;
      c.style.left = x + 'px'; c.style.top = y + 'px'; c.style.setProperty('--r', r.toFixed(2) + 'deg');
      felt.appendChild(c);
      if (anim && !STATIC) { const dx = DECK[0] - x, dy = DECK[1] - y;
        c.animate([{ transform: `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${-24 + R() * 10}deg) scale(.35)`, opacity: 0 },
          { transform: `translate(-50%,-50%) translate(${dx * .45}px,${dy * .45 - 160}px) rotate(${-8}deg) scale(.8)`, opacity: 1, offset: .55 },
          { transform: `translate(-50%,-50%) rotate(${r.toFixed(2)}deg) scale(1)`, opacity: 1 }], { duration: 620, delay: 120 + i * 110, easing: 'cubic-bezier(.3,.7,.3,1)', fill: 'backwards' }); }
      return c;
    });
    drawTabs();
  }
  function redeal(f) {
    if (busy) return; F = f; const old = cards; busy = true;
    if (STATIC || !old.length) { old.forEach(c => c.remove()); deal(true); busy = false; return; }
    old.forEach((c, i) => { const a = c.animate([{ opacity: 1 }, { transform: `translate(-50%,-50%) translate(${1100 - parseFloat(c.style.left) + i * 30}px,${-80 + i * 20}px) rotate(${14 + i * 4}deg) scale(.9)`, opacity: 0 }], { duration: 380, delay: i * 50, easing: 'cubic-bezier(.5,0,.8,.4)', fill: 'forwards' }); a.onfinish = () => c.remove(); });
    setTimeout(() => { deal(true); busy = false; }, 380 + old.length * 50);
  }
  tabs.addEventListener('click', e => { const b = e.target.closest('.jt'); if (b && b.dataset.f !== F) redeal(b.dataset.f); });
  felt.addEventListener('click', e => { const c = e.target.closest('.pcard'); if (c) openPlay(ALL.find(p => p.id === c.dataset.id), c, 'card'); });
  deck.addEventListener('click', book);
  host.addEventListener('pointerover', e => { const c = e.target.closest('.pcard'); if (c) { const p = ALL.find(q => q.id === c.dataset.id); helpOn(c, p.name, `${p.formation}, ${p.run ? 'a run' : 'a pass'}${ON.has(p.id) ? ', on your call sheet' : ''}. Press to open the play.`); }
    const tb = e.target.closest('.jt'); if (tb) helpOn(tb, tb.dataset.f.toUpperCase(), 'Sweeps the table and deals the plays out of this formation.');
    if (e.target.closest('#deckB')) helpOn(deck, 'THE BOOK', `Every play in the ${I.book} book out of these five formations. Add one and it is dealt onto the table.`); });
  host.addEventListener('pointerout', e => { const a = e.target.closest('.pcard, .jt, #deckB'); if (a && !a.contains(e.relatedTarget)) helpOff(); });
  document.addEventListener('keydown', e => { if (!take.hidden) return; const k = FORMS.indexOf(F);
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { let j = k; for (let n = 0; n < FORMS.length; n++) { j = (j + (e.key === 'ArrowRight' ? 1 : -1) + FORMS.length) % FORMS.length; if (list().some(p => p.formation === FORMS[j])) break; } if (j !== k) redeal(FORMS[j]); } });
  return { frame: () => {}, refilter: () => { if (!list().some(p => p.formation === F)) F = FORMS.find(f => list().some(p => p.formation === f)) || F; redeal(F); }, replay: () => { felt.innerHTML = ''; cards = []; deal(true); },
    start: () => deal(true),
    built: 'Ground: team table (grounds-r2 stage, lib/grounds table). Hero: the Spread deal into Onto the Board (hp-deal-r1 pieces 1 and 6), one formation at a time; the play cards: card stock with a die cut name header (gd-header) and the play art (the database drawCard); Lift out on hover (hp-spot-r1 piece 1); formation tabs: kraft tape stubs (gameday-r3 tabs); the book as a face down deck (draft-r1 Clutch); title: die cut header (gd-header); rail: Tab Snap (nav-r6)' };
}

/* ================= C: THE FILMSTRIP =================
   The photo room (grounds-r2 photo, the stadium photo, as a soft drifting backdrop). The Filmstrip (hp-story-r1
   piece 1) runs across the bottom and loops forever: each formation starts with a leader frame (the formation drawn
   in grease pencil, its name and count), then one frame per play. The centre frame is on the big screen, where the
   play draws itself on and holds. Scheme Kings exclusives carry the Scheme Kings sticker (paper-r1 sticker.js, die
   cut vinyl): the logo on the frame, the full SCHEME KINGS EXCLUSIVE sticker on the big screen. Press the big screen
   and the projector flickers up and the light floods out into the play. */
const SKLOGO = 'img/sk-logo.png';
function exclusiveArt() { /* the logo and a SCHEME KINGS / EXCLUSIVE plate, one image for the die cut to follow */
  return new Promise(res => { const im = new Image(); im.onload = () => {
    const c = document.createElement('canvas'), W = 600, H = 210; c.width = W; c.height = H; const x = c.getContext('2d');
    x.fillStyle = '#14161b'; x.beginPath(); x.roundRect(150, 44, W - 156, 122, 24); x.fill();
    x.fillStyle = '#F6F2EA'; x.font = '400 56px Anton'; x.textBaseline = 'alphabetic'; x.fillText('SCHEME KINGS', 218, 104);
    x.fillStyle = '#F3B222'; x.font = '800 50px "Barlow Condensed"'; if ('letterSpacing' in x) x.letterSpacing = '6px'; x.fillText('EXCLUSIVE', 220, 152);
    x.drawImage(im, 0, 0, 210, 210); res(c.toDataURL()); }; im.src = SKLOGO; }); }
let EXART = null;
async function skSticker(full, tilt) {
  if (!window.sticker) return document.createElement('div');
  if (full && !EXART) EXART = await exclusiveArt();
  const el = window.sticker(full ? EXART : SKLOGO, { shape: 'die-cut', finish: 'vinyl', size: full ? 360 : 72, border: full ? 10 : 6, tilt: tilt || 0, wear: .15 });
  await el.ready; return el; }
function ideaC() {
  const P = 384, FW = 344, CX = 1040, host = document.createElement('div'); host.id = 'fmC'; $('#scene').appendChild(host);
  host.innerHTML = `<div id="beamC"></div><div id="screenC"><div class="bez"><div class="scr"><div class="art"></div><div class="lab"><b></b><span class="chips"></span></div><div class="glass"></div><div class="flick"></div></div></div><div class="exs"></div></div>
    <div id="stripC"><div class="perf t"></div><div class="perf b"></div><div class="frames"></div></div>`;
  const frames = host.querySelector('.frames'), scr = host.querySelector('.scr'), strip = host.querySelector('#stripC'), exs = host.querySelector('.exs');
  let L = [], items = [], els = [], N = 1, pos = 0, target = 0, drag = null, cur = -1, drawT = 0, perfX = 0, lastPos = 0, dir = 1;
  let bigEx = null; skSticker(true, -5).then(e => { bigEx = e; exs.appendChild(e); exs.classList.toggle('on', !!(L[cur] && L[cur].ex)); });
  function build() { frame.rest = false;
    frames.innerHTML = ''; L = list(); items = [];
    FORMS.forEach((f, k) => { const ps = L.filter(p => p.formation === f); if (!ps.length) return; items.push({ lead: f, k, n: ps.length }); ps.forEach(p => items.push({ p, i: L.indexOf(p) })); });
    N = items.length;
    els = items.map((it, n) => { const f = document.createElement('div'); f.dataset.n = n;
      if (it.lead) { f.className = 'fr lead'; f.innerHTML = `<div class="ld"><span class="cue"></span>${TabSnap.ICON['f' + it.k] || ''}<b>${esc(it.lead.toUpperCase())}</b><i>${it.n} PLAYS</i></div><span class="edge">${esc(it.lead.toUpperCase())}</span>`; }
      else { f.className = 'fr'; f.innerHTML = `<div class="art">${it.p.art}</div><span class="edge">${esc(it.p.name.toUpperCase())}</span>`;
        if (it.p.ex) skSticker(false, 8).then(e => f.appendChild(e)); }
      frames.appendChild(f); return f; });
    cur = -1;
  }
  const playAt = n => items[((n % N) + N) % N];
  /* the routes draw themselves on once, then hold: every route (class rte, and its glow) grows from the snap, the arrow heads land last */
  function onScreen(n) {
    const it = playAt(n), p = it.p; scr.querySelector('.art').innerHTML = p.art; scr.querySelector('.lab b').textContent = p.name;
    scr.querySelector('.chips').innerHTML = chips(p, true);
    slateSet(p.formation, it.i, L.length); railForm(p.formation);
    els.forEach((f, k) => f.classList.toggle('cur', k === ((n % N) + N) % N));
    exs.classList.toggle('on', !!p.ex);
    /* the yard numbers under the play's name step aside */
    const lr = scr.querySelector('.lab').getBoundingClientRect();
    scr.querySelectorAll('.art text').forEach(t => { const r = t.getBoundingClientRect(); if (r.right > lr.left - 8 && r.left < lr.right + 8 && r.bottom > lr.top - 8 && r.top < lr.bottom + 8) t.style.opacity = 0; });
    const paths = [...scr.querySelectorAll('.art path.rte, .art path[filter]')];
    paths.forEach(q => { const len = q.getTotalLength(); q.style.strokeDasharray = len + ' ' + len; q.dataset.n = len; });
    scr._heads = [...scr.querySelectorAll('.art path')].filter(q => { const f = q.getAttribute('fill'); return f && f !== 'none' && !q.getAttribute('stroke'); });
    scr._paths = paths; drawT = now();
  }
  function frame(dt) {
    if (!drag) pos += (target - pos) * (STATIC ? 1 : 1 - Math.pow(1 - .14, dt * 60));
    const v = pos - lastPos; lastPos = pos; if (Math.abs(v) > .002) dir = Math.sign(v);
    /* a leader is never the stop: the strip runs on to the next play in the way it was going */
    if (!drag && playAt(Math.round(target)).lead) target = Math.round(target) + dir;
    /* at rest nothing is written (the speed check 2026-12-08): the strip only moves while it slides */
    const still = !drag && Math.abs(target - pos) < .0004 && Math.abs(v) < .0004;
    if (still && frame.rest && (!scr._paths || frame.drawn === scr._paths)) return;
    frame.rest = still;
    els.forEach((f, i) => { const off = wrap(i - pos, N), x = CX + off * P; const vis = Math.abs(off) < 3.4; f.style.visibility = vis ? '' : 'hidden'; if (vis) f.style.transform = `translate(${(x - FW / 2).toFixed(1)}px,0)`; });
    perfX = (perfX - v * P) % 36; strip.style.setProperty('--px', perfX.toFixed(1) + 'px');
    const c = ((Math.round(pos) % N) + N) % N; if (c !== cur && !items[c].lead && (STATIC || Math.abs(pos - Math.round(pos)) < .3)) { cur = c; onScreen(c); }
    if (scr._paths) { const k = STATIC ? 1 : clamp(((now() - drawT) / 1000 - .35) / 1.6, 0, 1);
      scr._paths.forEach(q => { q.style.strokeDashoffset = (+q.dataset.n * (1 - eOut(k))).toFixed(1); }); (scr._heads || []).forEach(q => { q.style.opacity = clamp((k - .85) / .15, 0, 1); });
      frame.drawn = k >= 1 ? scr._paths : null; }
  }
  const openCur = () => { const it = items[cur]; if (it && it.p) openPlay(it.p, scr, 'proj'); };
  const step = s => { target = Math.round(target) + s; dir = s; };
  strip.addEventListener('pointerdown', e => { drag = { x: toStage(e)[0], p: pos, moved: 0, el: e.target.closest('.fr') }; strip.setPointerCapture(e.pointerId); helpOff(); });
  strip.addEventListener('pointermove', e => { if (!drag) return; const X = toStage(e)[0]; drag.moved = Math.max(drag.moved, Math.abs(X - drag.x)); pos = drag.p - (X - drag.x) / P; target = pos; });
  strip.addEventListener('pointerup', () => { if (!drag) return; const d = drag; drag = null;
    if (d.moved < 6 && d.el) { const off = wrap(+d.el.dataset.n - pos, N); if (Math.abs(off) < .5) openCur(); else { dir = Math.sign(off) || 1; target = Math.round(pos + off); } return; }
    target = Math.round(pos); });
  host.addEventListener('wheel', e => { e.preventDefault(); const s = Math.sign(Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY); if (!s || now() - (host._w || 0) < 120) return; host._w = now(); step(s); }, { passive: false });
  host.querySelector('#screenC').addEventListener('click', openCur);
  jumpTo = f => { const k = items.findIndex(it => it.p && it.p.formation === f); if (k >= 0) { const off = wrap(k - pos, N); dir = Math.sign(off) || 1; target = Math.round(pos + off); } };
  host.addEventListener('pointerover', e => { const f = e.target.closest('.fr'); if (f && !drag) { const it = items[+f.dataset.n];
      if (it.lead) helpOn(f, it.lead.toUpperCase(), `${it.n} plays out of this formation start here.`);
      else helpOn(f, it.p.name, `${it.p.formation}, ${it.p.run ? 'a run' : 'a pass'}${it.p.ex ? ', a Scheme Kings exclusive' : ''}. Press to put it on the big screen.`); }
    if (e.target.closest('#screenC')) helpOn(host.querySelector('#screenC'), items[cur] ? items[cur].p.name : 'THE PLAY', 'Press the big screen to open the play.'); });
  host.addEventListener('pointerout', e => { const a = e.target.closest('.fr, #screenC'); if (a && !a.contains(e.relatedTarget)) helpOff(); });
  document.addEventListener('keydown', e => { if (!take.hidden) return; if (e.key === 'ArrowRight') step(1); else if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'Enter') openCur(); });
  build(); pos = target = lastPos = Q.get('pick') != null ? +Q.get('pick') : 1;
  return { frame, refilter: () => { build(); pos = target = lastPos = 1; },
    replay: () => { build(); pos = target = lastPos = 1; host.classList.remove('in'); void host.offsetWidth; host.classList.add('in'); },
    back: () => { const f = els[cur]; if (f && f.animate && !STATIC) f.animate([{ boxShadow: '0 0 0 0 rgb(255 227 166/0)' }, { boxShadow: '0 0 0 14px rgb(255 227 166/.55)' }, { boxShadow: '0 0 30px rgb(255 220 150/.55)' }], { duration: 700, easing: 'ease-out' }); },
    built: 'Ground: photo room (grounds-r2 photo, lib/grounds photo-room.js backdrop, the stadium photo). Hero: the Filmstrip (hp-story-r1 piece 1) made endless, a leader frame where each formation starts; the big screen with the routes drawing on; Scheme Kings exclusive stickers (paper-r1 sticker.js, die cut vinyl, the Scheme Kings logo); the open: Colour Flood (hp-reveal-r1 piece 5) as projector light; title: a film slate (new object: chalk board and clapper, Anton and Permanent Marker as on the other screens); formations: rows on the rail with the formation drawn from the play data (Tab Snap, nav-r6), the run and pass filter as a rail tool' };
}

/* ================= the rail (Tab Snap, the one rail for every area) ================= */
let rail = null, IDEA = null, jumpTo = () => {};
let railForm = () => {};
const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
function buildRail() {
  Object.assign(TabSnap.ICON, {
    ins: IC('ins', '<rect x="6" y="4" width="21" height="25" rx="2"/>', '<rect x="6" y="4" width="21" height="25" rx="2"/><path d="M11 4v25"/><path d="M3 9.5h5M3 16.5h5M3 23.5h5"/><path d="M15 11h8M15 16h8M15 21h5"/>'),
    plays: IC('plays', '<rect x="4" y="6" width="24" height="20" rx="2"/>', '<rect x="4" y="6" width="24" height="20" rx="2"/><circle cx="10" cy="21" r="2.2"/><path d="M10 18.5V12h9"/><path d="m17 9.5 3 2.5-3 2.5"/>'),
    book: IC('book', '<path d="M6 6h9v21H6Z"/>', '<path d="M16 8c-3-2-7-2-10-1v19c3-1 7-1 10 1 3-2 7-2 10-1V7c-3-1-7-1-10 1Z"/><path d="M16 8v19"/>'),
  });
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  const rows = () => [['all', 'ALL', 'EVERY PLAY'], ['run', 'RUN', 'THE RUNS'], ['pass', 'PASS', 'THE PASSES']].map(([id, code, name]) => { const n = ALL.filter(p => id === 'all' || (id === 'run' ? p.run : !p.run)).length; return { id, kind: 'pos', code, n, lead: { none: true, name, line: n + ' plays' } }; });
  /* C: the rows are the four formations (the selected row follows the play on the screen, a press runs the strip to
     it); each icon is that formation drawn from the play data: the line, the backs, the receivers at the snap. */
  const FC = V === 'c';
  if (FC) FORMS.forEach((f, k) => { const p = I.plays.find(q => q.formation === f && q.geo); if (!p) return;
    const men = p.geo.men, X = x => (40 + clamp(x, -15, 15) * 2.45).toFixed(1), Y = y => (9 - clamp(y, -8, 1) * 2.1).toFixed(1);
    const dots = men.map(m => m.b && Math.abs(m.x) < 4 && m.y > -1.5 ? `<rect x="${(+X(m.x) - 2.1).toFixed(1)}" y="${(+Y(m.y) - 2.1).toFixed(1)}" width="4.2" height="4.2"/>` : `<circle cx="${X(m.x)}" cy="${Y(m.y)}" r="${m.qb ? 2.8 : 2.6}"/>`).join('');
    TabSnap.ICON['f' + k] = `<svg class="ic fic" viewBox="0 0 80 28" aria-hidden="true"><path class="los" d="M2 6.5h76"/><g class="dots">${dots}</g></svg>`; });
  const fRows = () => FORMS.map((f, k) => { const ps = list().filter(p => p.formation === f), nm = ps.map(p => p.name), h = Math.ceil(nm.length / 2);
    return { id: 'f' + k, icon: 'f' + k, short: f.toUpperCase(), word: f, sub: ps.length + ' plays', n: ps.length,
      pv: { tag: 'FORMATION', name: f, l1: nm.slice(0, h).join(', '), l2: nm.slice(h).join(', '), big: ps.length, bigl: 'PLAYS' } }; });
  const TYPES = [['all', 'ALL ' + ALL.length], ['run', 'RUNS ' + ALL.filter(p => p.run).length], ['pass', 'PASSES ' + ALL.filter(p => !p.run).length]];
  if (FC) railForm = f => { const k = FORMS.indexOf(f); if (k >= 0 && rail && rail.sel !== 'f' + k) rail.select('f' + k); };
  rail = TabSnap.create($('#railhost'), { stage, still: STATIC,
    home: [{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of Rams Wide Zone.' },
           { id: 'install', icon: 'ins', short: 'INSTALL', word: 'The Install', sub: 'Back to the install', help: 'The Install|The looks, then the four sections, play by play.' }],
    area: { name: 'ALL PLAYS', slim: FC ? 'ROLLS' : 'PLAYS', icon: 'plays', fact: '', sfact: '', rows: FC ? fRows() : rows(),
      tools: [...(FC ? [{ id: 'type', icon: 'plays', short: TYPES[0][1], word: 'Runs or passes', sub: '', help: 'Runs or passes|A press shows only the runs, then only the passes, then every play again.' }] : []), { id: 'book', icon: 'book', short: 'THE BOOK', word: 'Add from the book', sub: '', help: 'The book|Every play in the Rams book out of these five formations. Add one and it joins your plays.' }] },
    colour: '#2A2622', accent: mix(INK, '#F6EEDC', .62),
    onRow: id => { if (FC) { jumpTo(FORMS[+id.slice(1)]); return; } TYPE = id; IDEA.refilter(); $('#ptitle .n').textContent = list().length + ' PLAYS'; },
    onTool: id => { if (id !== 'type') return book();
      const k = (TYPES.findIndex(t => t[0] === TYPE) + 1) % 3; TYPE = TYPES[k][0]; rail.setTool('type', { icon: 'plays', short: TYPES[k][1] });
      IDEA.refilter(); const fr = fRows(); rail.setRows(fr); fr.forEach(r => { const bd = rail.el.querySelector(`.rows .row[data-id="${r.id}"] .badge`); if (bd) bd.textContent = r.n; }); $('#ptitle .n').textContent = list().length + ' PLAYS'; },
    onOut: k => GO(k === 'install' ? 'install' : '') || toast(k === 'install' ? 'Back to the Install' : 'Kings Network'), onOpen: () => {} });
  rail.select(FC ? 'f0' : 'all', false);
  $('#railhost').style.setProperty('--area', '#2A2622'); $('#railhost').style.setProperty('--p2', mix(INK, '#F6EEDC', .62)); $('#railhost').style.setProperty('--sel', INK);
}

/* ================= the board bar ================= */
function bar() {
  const add = (g, items, on) => { const host = document.querySelector(`#bar .grp[data-g="${g}"]`); items.forEach(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.classList.toggle('on', v === on);
    b.onclick = () => { const q = new URLSearchParams(location.search); q.set(g, v); q.delete('pick'); q.delete('f'); location.search = q; }; host.appendChild(b); }); };
  add('v', [['a', 'A Clothesline'], ['b', 'B Dealt on the table'], ['c', 'C Filmstrip']], V);
  add('team', ORDER.map(k => [k, TT[k].name]), TK);
  $('#built').innerHTML = `<b>Built from:</b> ${esc(IDEA.built)}. Wiring: the database All Plays (scheme.js playsPage, listOf, typeOk, bookStage), the plays and art from niners.json.`;
}

/* ================= boot ================= */
(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '500 40px Barlow', '400 40px "Permanent Marker"', '400 40px "Alfa Slab One"'].map(f => document.fonts.load(f).catch(() => {})));
  const file = await (await fetch(LIB + 'teams.json')).json();
  const raw = TK === 'rams' ? { name: 'Rams', city: 'Los Angeles', short: 'LAR', league: 'NFL', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', pennantLogo: 'tone' } : TK === '49ers' ? { name: '49ers', city: 'San Francisco', short: 'SF', league: 'NFL', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', pennantLogo: 'tone' } : file[TK];
  title();
  buildRail();
  IDEA = V === 'a' ? ideaA() : V === 'b' ? ideaB() : ideaC();
  stage.classList.add('v-' + V);
  bar();
  let st = null;
  if (V === 'c') {
    const t = Object.assign({}, raw, { logoSrc: LOGO });
    try { window.room = await window.photoRoom.backdrop($('#bd'), { img: 'img/photo-stadium.webp', preset: 'stadium', team: t, grain: .5, pointerEl: stage }); } catch (e) { console.warn(e); }
  } else {
    const t = await window.ground.prep(raw, TEAM.base);
    const opts = { ground: V === 'a' ? 'wall' : 'table', team: t, groundOpts: {}, static: STATIC, framing: 'menu', keyAz: -128, keyElev: 30, keyK: 2.1, spotK: 2.4,
      frames: { menu: { pitch: V === 'a' ? 84 : 70, target: [0, 0, 0], width: 196 } }, props: [] };
    st = window.st = await GroundStage.create($('#gl'), opts);
    if (STATIC) { st.frame(); st.frame(); }
  }
  if (IDEA.start) IDEA.start();
  let last = now();
  const loop = () => { const n = now(), dt = Math.min(.05, (n - last) / 1000); last = n; IDEA.frame(dt); requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  $('#replay').onclick = () => { IDEA.replay(); st && st.replay && st.replay(); };
  $('#dl').onclick = async () => {
    const out = document.createElement('canvas'); out.width = 1920; out.height = 1080; const x = out.getContext('2d');
    if (st) x.drawImage(st.still(), 0, 0);
    const ui = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, filter: n => !(n.id === 'gl' || (n.classList && n.classList.contains('loadmsg'))) });
    x.drawImage(ui, 0, 0); const blob = await new Promise(r => out.toBlob(r, 'image/png')), NAME = `all-plays-r1-${V}-${TK}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
  if (STATIC) stage.classList.add('static');
  stage.classList.remove('loading'); window.__ready = true;
  window.__plays = { IDEA, openPlay: id => openPlay(ALL.find(p => p.id === id), document.querySelector('#ui'), 'card'), closePlay, ALL };
  if (Q.get('open')) setTimeout(() => window.__plays.openPlay(Q.get('open')), 300);
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
