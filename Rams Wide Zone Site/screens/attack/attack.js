/* Rams Wide Zone Site: Attack It. Copied forward from the Vault's sk-attack-r2 (version C, signed off 2026-12-07) and
   tied to the Rams: the questions (data/attack-data.js, his staged Rams reads), the Rams breakdown field
   in its bare window mode, the Rams on the team table. ?embed=1 in the network: no test bar, Back goes to the wall. */
/* attack.js: Attack It round 2, the film room (his ask 2026-12-07: lay it out like the database, the field in a window,
   not the whole stadium; his picks: the Scheme Kings TV, the questions in their own column, the team table).
   ?team=49ers|seahawks|michigan, ?q=<question>, ?a=<answer>, ?static.
   Wiring: the database's own Attack It (scheme-database/attack-it.js): window.ATTACK = SC.attack from niners.json, 13
   questions in three groups, each answer { call, read, kind, front, name, label, why, do }; each answer plays THE LOOK
   (that read before the snap) then THE SNAP (the read at its moment), stepping on after 3.6 s like the database.
   The field is sk-play-r7 copied forward into field/ (bare mode), its camera aimed into the TV glass (pitch 50, the play
   framed to the glass), and the frame clipped to the glass so the players keep their full size. */
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const STATIC = Q.has('static');
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const GO = h => { if (NETW) { NETW.location.hash = h; return true; } return false; };
const PBT = '../../../Rams Play Breakdown/index.html';
const stage = $('#stage');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toRGB = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = toRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const lifted = h => lum(h) < .03 ? mix(h, '#5d7aa3', .28) : h;
const wait = ms => new Promise(r => setTimeout(r, ms));

/* ================= the team, the data ================= */
const TT = {
  rams: { key: 'rams', city: 'Los Angeles', name: 'Rams', word: 'RAMS', primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', wordInk: '#FFD100', logo: '../../img/lg-rams.png' },
  '49ers': { key: '49ers', city: 'San Francisco', name: '49ers', word: '49ERS', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', wordInk: '#F3E9D2', logo: 'field/vendor/lg-49ers.png' },
  seahawks: { key: 'seahawks', city: 'Seattle', name: 'Seahawks', word: 'SEAHAWKS', primary: '#002244', secondary: '#69BE28', accent: '#A5ACAF', wordInk: '#F3F1EA', logo: 'field/vendor/lg-seahawks.png' },
  michigan: { key: 'michigan', city: 'Michigan', name: 'Wolverines', word: 'MICHIGAN', primary: '#00274C', secondary: '#FFCB05', accent: '#FFFFFF', wordInk: '#FFCB05', logo: 'field/vendor/lg-michigan.png' },
};
const ORDER = ['rams'];
const V = 'c';   /* his pick 2026-12-07: C (the tape header and the player file) */
stage.classList.add('v-' + V);
const TK = TT[Q.get('team')] ? Q.get('team') : 'rams', TEAM = TT[TK], INK = lifted(TEAM.primary);
stage.style.setProperty('--team', INK); stage.style.setProperty('--team2', TEAM.secondary); stage.style.setProperty('--ink', INK);
document.documentElement.style.setProperty('--team', INK);

const A = window.ATTACK, TH = A.threats, GROUPS = [...new Set(TH.map(t => t.group))];
const I = window.INSTALL, PLAYS = Object.fromEntries(I.plays.map(p => [p.id, p]));
/* the database's kind colours (attack-it.js KC) */
const KC = { Shot: '#7E93FF', 'Man beater': '#FF6B5E', Pass: '#E8E874', RPO: '#74DCDC', Run: '#69BE28', 'QB run': '#f5c542', Screen: '#D3B0EC', Jet: '#8FD0F0' };
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const SG = window.skGeo({ plays: I.plays }, GEO, I.FORMS);
const artOf = id => { const p = PLAYS[id]; if (!p || !p.geo) return ''; let g = p.geo; if (p.fix && p.fix.length) g = SG.adjustGeo(g, p.fix); return window.drawCard(g); };

let qi = clamp(+(Q.get('q') || 0), 0, TH.length - 1), ai = 0;
/* the TV glass on the stage, and the window camera aimed into it */
const GL = { x: 398, y: 202, w: 1040, h: 604 };   /* round 4: wider and a little shorter, the answers went long and skinny */
const CAMW = { pitch: 50, pad: 34, foot: 34, top: 40 };
stage.style.setProperty('--gx', GL.x + 'px'); stage.style.setProperty('--gy', GL.y + 'px'); stage.style.setProperty('--gw', GL.w + 'px'); stage.style.setProperty('--gh', GL.h + 'px');
const T = () => TH[qi], ANS = () => T().answers[ai];

/* ================= help (1 second rest, CLAUDE.md) and the hint slip ================= */
const helpEl = $('#help'); let helpT = 0;
function helpOn(el, title, text) {
  clearTimeout(helpT); helpT = setTimeout(() => {
    helpEl.innerHTML = `<b>${esc(title)}</b>${esc(text)}`; helpEl.hidden = false;
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920;
    const x = clamp((r.left - sr.left) / k, 220, 1920 - 560), y = (r.top - sr.top) / k - 12;
    helpEl.style.left = x + 'px'; helpEl.style.top = '0px'; const h = helpEl.offsetHeight; helpEl.style.top = (y - h < 220 ? (r.bottom - sr.top) / k + 12 : y - h) + 'px';
  }, 1000);
}
const helpOff = () => { clearTimeout(helpT); helpEl.hidden = true; };
function hoverHelp(el, title, text) { el.addEventListener('pointerenter', () => helpOn(el, typeof title === 'function' ? title() : title, typeof text === 'function' ? text() : text)); el.addEventListener('pointerleave', helpOff); }
function toast(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 2400); }
const toStage = e => { const r = stage.getBoundingClientRect(), k = r.width / 1920; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
const rectOf = el => { const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920; return { x: (r.left - sr.left) / k, y: (r.top - sr.top) / k, w: r.width / k, h: r.height / k }; };

/* ================= the field: the play screen, bare, in a frame; THE LOOK then THE SNAP ================= */
const FIELD = (() => {
  const host = $('#fields'); let cur = null, key = '', first = true, phase = 0, auto = 0, opts = {}, token = 0;
  const listeners = [];
  /* the TV's field holds still: no slow drift (his pick 2026-12-08, the speed pass) */
  const url = (a, o) => `${PBT}?bare&play=${encodeURIComponent(a.call)}&look=${a.read}&px0=${GL.x + CAMW.pad}&px1=${GL.x + GL.w - CAMW.pad}&near=${GL.y + GL.h - CAMW.foot}&far=${GL.y + CAMW.top}` +
    (a.goal ? `&goal=${a.goal}` : '') + (o.board ? `&board=${encodeURIComponent(o.board)}` : '') + (o.boardx != null ? `&boardx=${o.boardx}` : '') + (o.near ? `&near=${o.near}` : '') +
    '&parallax=0' + (first && !o.settled ? '' : '&settled') + (STATIC ? '&static' : '');
  const fw = f => f && f.contentWindow && f.contentWindow.__field;
  function emit() { listeners.forEach(fn => fn(phase)); }
  function setPhase(p) {
    clearTimeout(auto); phase = p; const F = fw(cur); if (!F) return;
    F.goKey(p === 0 ? 'look' : 'r' + ANSNOW.read); emit();
    if (p === 0 && !STATIC) auto = setTimeout(() => setPhase(1), 3600);
  }
  let ANSNOW = null;
  async function show(a, o = {}) {
    opts = o; const k = url(a, o).replace('&settled', ''); ANSNOW = a;
    if (k === key && cur) { setPhase(0); return; }
    key = k; const my = ++token;
    const f = document.createElement('iframe'); f.className = 'fd'; f.setAttribute('aria-label', 'The field'); f.setAttribute('tabindex', '-1'); f.src = url(a, o); host.appendChild(f);
    first = false;
    for (let i = 0; i < 200 && !(f.contentWindow && f.contentWindow.__ready); i++) await wait(60);
    if (my !== token) { f.remove(); return; }
    const old = cur; cur = f; setPhase(0);
    await wait(STATIC ? 0 : 120); f.classList.add('on');
    if (old) setTimeout(() => old.remove(), STATIC ? 0 : 520);
    if (o.onReady) o.onReady(f);
  }
  return { show, step: p => setPhase(p), get phase() { return phase; }, on: fn => listeners.push(fn), frame: () => cur, api: () => fw(cur),
    replay: () => setPhase(0) };
})();

/* the play screen on top (Open the call): the full sk-play-r7 screen at this read, Back returns */
function openCall(a, fromEl) {
  const take = $('#take'); if (!take.hidden) return; helpOff(); clearTimeout(0);
  const r = fromEl ? rectOf(fromEl) : { x: 760, y: 400, w: 400, h: 200 };
  take.hidden = false;
  take.innerHTML = `<div class="tk-flood" style="--cx:${r.x + r.w / 2}px;--cy:${r.y + r.h / 2}px"></div><div class="tk-frame"><iframe title="${esc(a.name)}" src="${PBT}?embed=1&in=plays&play=${encodeURIComponent(a.call)}&step=r${a.read}${a.goal ? '&goal=' + a.goal : ''}&settled"></iframe></div>
    <button class="tk-back" type="button"><svg viewBox="0 0 32 32"><path d="M19 7 10 16l9 9"/></svg>ATTACK IT</button>`;
  const fl = take.querySelector('.tk-flood'), fr = take.querySelector('.tk-frame'), ifr = take.querySelector('iframe');
  if (!STATIC) fl.animate([{ clipPath: `circle(0px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px)` }, { clipPath: `circle(2300px at ${r.x + r.w / 2}px ${r.y + r.h / 2}px)` }], { duration: 700, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'both' });
  ifr.addEventListener('load', () => setTimeout(() => {
    fr.classList.add('on');
    try { const h = ifr.contentDocument.querySelector('.slot.h'); let x = 0; h && h.querySelectorAll('*').forEach(e => { if (e.children.length) return; const b = e.getBoundingClientRect(); if (b.width && b.top < 200) x = Math.max(x, b.right); });
      if (x) take.querySelector('.tk-back').style.left = Math.min(1340, Math.round(x + 28)) + 'px'; } catch (e) {}
  }, STATIC ? 0 : 900));
  take.querySelector('.tk-back').onclick = closeCall;
  hoverHelp(take.querySelector('.tk-back'), 'ATTACK IT', 'Back to the question, right where you were.');
}
function closeCall() { const take = $('#take'); if (take.hidden) return; helpOff(); const a = take.animate([{ opacity: 1 }, { opacity: 0 }], { duration: STATIC ? 1 : 260, easing: 'ease-out' }); a.onfinish = () => { take.hidden = true; take.innerHTML = ''; }; }

/* ================= shared pieces: icons, the coverage drawing, the kind sticker ================= */
const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
const ICONS = {
  atk: IC('atk', '<circle cx="16" cy="16" r="9"/>', '<circle cx="16" cy="16" r="11"/><circle cx="16" cy="16" r="5.5"/><path d="M16 2v6M16 24v6M2 16h6M24 16h6"/>'),
  look: IC('look', '<ellipse cx="16" cy="16" rx="11" ry="6.5"/>', '<path d="M3 16c4-6.5 8.5-9 13-9s9 2.5 13 9c-4 6.5-8.5 9-13 9s-9-2.5-13-9Z"/><circle cx="16" cy="16" r="4.2"/>'),
  snap: IC('snap', '<ellipse cx="16" cy="16" rx="11" ry="7" transform="rotate(-35 16 16)"/>', '<ellipse cx="16" cy="16" rx="12" ry="7.5" transform="rotate(-35 16 16)"/><path d="m12 20 8-8M13.5 15.5l3 3M16.5 12.5l3 3"/>'),
  qs: IC('qs', '<rect x="5" y="5" width="22" height="22" rx="2"/>', '<rect x="5" y="5" width="22" height="22" rx="2"/><path d="M12 12.5a4 4 0 1 1 5.6 3.7c-1 .5-1.6 1.2-1.6 2.3v.8"/><circle cx="16" cy="23" r=".6"/>'),
  cov: IC('cov', '<path d="M4 9h24v6H4Z"/>', '<path d="M3 8h26M3 24h26"/><ellipse cx="9" cy="12" rx="5" ry="3"/><ellipse cx="23" cy="12" rx="5" ry="3"/><circle cx="16" cy="22" r="1.6"/>'),
  how: IC('how', '<path d="M6 26 26 6"/>', '<path d="M6 26 24 8"/><path d="M15 7h10v10"/><circle cx="7" cy="25" r="2.4"/>'),
  sit: IC('sit', '<rect x="4" y="9" width="24" height="14" rx="2"/>', '<rect x="4" y="9" width="24" height="14" rx="2"/><path d="M10 9v14M22 9v14"/><path d="M14 16h4"/>'),
};
const GIC = { Coverages: 'cov', 'How to': 'how', 'Game situations': 'sit' };
/* the coverage shell, drawn: deep zones in a row, the underneath zones, the man marks (his cover codes c0 c1 c2 c3) */
function covSVG(cov, ink = 'currentColor') {
  const deep = { c3: 3, c2: 2, c1: 1, c0: 0, c4: 4 }[cov];
  if (deep == null) return '';
  let s = `<svg class="cov" viewBox="0 0 120 64" aria-hidden="true"><path d="M4 50h112" stroke="${ink}" stroke-width="2" stroke-dasharray="4 4" opacity=".7"/>`;
  for (let i = 0; i < deep; i++) { const w = 112 / deep, cx = 4 + w * (i + .5); s += `<ellipse cx="${cx}" cy="14" rx="${w / 2 - 3}" ry="9" fill="${ink}" fill-opacity=".22" stroke="${ink}" stroke-width="2"/>`; }
  if (cov === 'c1' || cov === 'c0') for (let i = 0; i < 5; i++) { const x = 16 + i * 22; s += `<path d="M${x} 46 L${x} 30" stroke="${ink}" stroke-width="2.4"/><path d="M${x - 5} 34l5-6 5 6" fill="none" stroke="${ink}" stroke-width="2.4"/>`; }
  else for (let i = 0; i < 4; i++) { const x = 18 + i * 28; s += `<ellipse cx="${x}" cy="36" rx="12" ry="6" fill="${ink}" fill-opacity=".12" stroke="${ink}" stroke-width="1.6"/>`; }
  return s + '</svg>';
}
const kindChip = k => `<span class="kd" style="--kc:${KC[k] || '#EDEAE2'}">${esc(k.toUpperCase())}</span>`;

/* the look and the snap as two printed buttons (used by every idea) */
function phaseBtns(cls = '') {
  return `<div class="seg ${cls}"><button type="button" data-ph="0">${ICONS.look}LOOK</button><button type="button" data-ph="1">${ICONS.snap}SNAP</button></div>`;
}
function wirePhase(root) {
  root.addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) FIELD.step(+b.dataset.ph); });
  const sync = p => root.querySelectorAll('[data-ph]').forEach(b => b.classList.toggle('on', +b.dataset.ph === p));
  FIELD.on(sync); sync(FIELD.phase);
}

/* ================= the rail (Tab Snap), shared start ================= */
let rail = null;
const HOME = [{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of Rams Wide Zone.' },
  { id: 'install', icon: 'ins', short: 'INSTALL', word: 'The Install', sub: 'Back to the install', help: 'The Install|The looks, then the four sections, play by play.' }];
function makeRail(area, onRow, onTool) {
  Object.assign(TabSnap.ICON, ICONS, {
    ins: IC('ins', '<rect x="6" y="4" width="21" height="25" rx="2"/>', '<rect x="6" y="4" width="21" height="25" rx="2"/><path d="M11 4v25"/><path d="M3 9.5h5M3 16.5h5M3 23.5h5"/><path d="M15 11h8M15 16h8M15 21h5"/>') });
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  rail = TabSnap.create($('#railhost'), { stage, still: STATIC, home: HOME, area, colour: '#2A2622', accent: mix(INK, '#F6EEDC', .62),
    onRow, onTool, onOut: k => toast(k === 'install' ? 'Back to the Install' : 'Kings Network'), onOpen: () => {} });
  const h = $('#railhost'); h.style.setProperty('--area', '#2A2622'); h.style.setProperty('--p2', mix(INK, '#F6EEDC', .62)); h.style.setProperty('--sel', INK);
  return rail;
}

/* ================= the title: the sticker title (sk-play-r7 title.js kind c) carrying the question ================= */
let logoAR = 1.4;
function stickerTitle(host, t, kicker) {
  host.innerHTML = '';
  KRTitle.build(host, { kind: 'c', team: Object.assign({}, TEAM, { primary: TEAM.primary }), ink: INK, ink2: mix(INK, '#000', .45), logo: TEAM.logo, logoAR,
    scheme: kicker || 'ATTACK IT', play: t.q.toUpperCase(), set: t.group.toUpperCase(), num: qi + 1, of: TH.length, formation: '', still: STATIC });
  const a3 = host.querySelector('.ac.a3'); if (a3) a3.textContent = `QUESTION ${qi + 1} OF ${TH.length}`;
}


/* ================= the film room, round 3 (his notes 2026-12-07: no side rail, a taped Back, a new title, the
   questions on the far left, the answers on the right and designed, a bigger screen) ================= */
/* the Attack It emblem from the Scheme Kings TV network (sk-rotunda-r3 EMB, round 7): two plates */
const EMBLEM = `<svg viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)"><circle cx="8.5" cy="25" r="2.6"/></g><g class="p1"><path d="M8 7.5l4.5 4.5M12.5 7.5L8 12M21.5 13.5l4.5 4.5M26 13.5l-4.5 4.5"/><circle cx="8.5" cy="25" r="2.6"/><g class="e-strike"><path d="M10.8 23c3.5-3.5 5.6-9 6.7-17"/><path d="M14.3 8.4l3.3-3 2.4 3.8"/></g></g></svg>`;
const REPLAY_IC = `<svg viewBox="0 0 32 32" aria-hidden="true"><path d="M7 12a10 10 0 1 1-1 7" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"/><path d="M5 5v8h8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const two = n => String(n).padStart(2, '0');

function buildRoom() {
  const ui = $('#scene');
  ui.insertAdjacentHTML('beforeend', `
    <button type="button" id="back"><i class="tape"></i><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M19 7 10 16l9 9"/></svg>BACK</button>
    <div id="title" class="t-${V}" role="heading" aria-level="1"></div>
    <nav id="qsheet" aria-label="Questions"><i class="tape"></i>${GROUPS.map(g => `<h4 class="gh"><span>${esc(g === 'Game situations' ? 'GAME SITUATIONS' : g.toUpperCase())}</span><em>${TH.filter(t => t.group === g).length}</em></h4>` +
      TH.map((t, i) => t.group === g ? `<button type="button" class="qr" data-q="${i}"><b>${two(i + 1)}</b><span>${esc(t.name.toUpperCase())}</span></button>` : '').join('')).join('')}</nav>
    <div id="tv"><div class="rim"></div><div class="bez"></div>
      <div class="glass"><div class="static"></div><div class="sheen"></div><div class="glare ambient"></div><i class="glint ambient"></i></div>
      <div class="nbar"><div class="nb-in"><i class="trace ambient"></i><span class="em">${EMBLEM}</span>
        <span class="seg"><button type="button" data-ph="0">LOOK</button><button type="button" data-ph="1">SNAP</button></span>
        <span class="rl"></span><button type="button" class="rp" aria-label="Replay">${REPLAY_IC}</button></div></div>
    </div>
    <div id="under"><div id="setup"><p></p></div><div id="careful" hidden><p></p></div></div>
    <section id="ans" class="a-${V}" aria-live="polite"></section>`);
  $('#fields').classList.add('in-tv');
  const back = $('#back'); back.onclick = () => GO('') || toast('Back to the network'); hoverHelp(back, 'BACK', 'Back to the Rams Wide Zone network.');
  $('#qsheet').addEventListener('click', e => { const b = e.target.closest('.qr'); if (b) pickQuestion(+b.dataset.q); });
  $$('.qr').forEach(b => { const t = TH[+b.dataset.q]; hoverHelp(b, t.q, t.answers.map((a, j) => `${j + 1}. ${a.name}`).join('   ')); });
  $('#ans').addEventListener('click', e => {
    const o = e.target.closest('[data-open]'); if (o) return openCall(ANS(), o);
    const c = e.target.closest('[data-a]'); if (c && +c.dataset.a !== ai) pickAnswer(+c.dataset.a);
  });
  /* the look and the snap live on the TV's name bar, with replay at its end */
  const nb = $('#tv .nb-in');
  nb.addEventListener('click', e => { const b = e.target.closest('[data-ph]'); if (b) FIELD.step(+b.dataset.ph); if (e.target.closest('.rp')) FIELD.replay(); });
  hoverHelp(nb.querySelector('[data-ph="0"]'), 'THE LOOK', 'The defense as it lines up, before the snap.');
  hoverHelp(nb.querySelector('[data-ph="1"]'), 'THE SNAP', 'The play at the moment the read is made.');
  hoverHelp(nb.querySelector('.rp'), 'REPLAY', 'Play the look and the snap again.');
  FIELD.on(() => barText());
  document.addEventListener('keydown', e => { if (!$('#take').hidden) { if (e.key === 'Escape') closeCall(); return; }
    if (e.key === 'ArrowDown') { e.preventDefault(); pickQuestion((qi + 1) % TH.length); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); pickQuestion((qi - 1 + TH.length) % TH.length); }
    else if (e.key === 'ArrowRight') pickAnswer(ai + 1); else if (e.key === 'ArrowLeft') pickAnswer(ai - 1);
    else if (e.key === ' ') { e.preventDefault(); FIELD.step(FIELD.phase ? 0 : 1); }
    else if (e.key === 'Enter') openCall(ANS(), $('#ans [data-open]')); });
}
function barText() {
  $$('#tv [data-ph]').forEach(b => b.classList.toggle('on', +b.dataset.ph === FIELD.phase));
  $('#tv .rl').textContent = ANS().label.toUpperCase();
}

/* ================= the title, three ways (round 4, his note: the steel plate does not fit) =================
   A  the Gameday header (gameday-r3 parts/header.js, approved 12-05): the coverage as a die cut card title, the
      question knocked out of a band screen printed into the sheet. The real code, run through GD.kit.header.
   B  the Fold title (Hero moves, hp-type-r1 Fold): one card tile per letter, the top half hinges open on the crease,
      the kicker on team tape above.
   C  the tape header (Controls, controls-r2 tape header): kraft tape torn at both ends, cut to the words, on a cream
      card with the question and where it sits. */
const HTEAM = { key: TK, city: TEAM.city, name: TEAM.name, logo: TEAM.logo, primary: TEAM.primary, secondary: TEAM.secondary };
let HEAD = null;
const kickLine = t => `ATTACK IT<i>·</i>${esc(t.group.toUpperCase())}<i>·</i>${qi + 1} OF ${TH.length}`;
const RNDS = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
function tornEnds(seed, h, n = 8, amp = 7) { const r = RNDS(seed), L = [], R = [];
  for (let k = 0; k <= n; k++) { const j = () => (k && k < n ? (r() - .5) * 3 : 0); L.push([r() * amp, k * h / n + j()]); R.push([r() * amp, k * h / n + j()]); }
  return { L, R: R.reverse() }; }
function tapePoly(e, len, fib) {
  const f = fib ? 2.2 : 0, pts = [];
  e.L.forEach(([x, y], k) => pts.push(`${(x - f * (k % 2 ? 1.4 : .6)).toFixed(1)}px ${y.toFixed(1)}px`));
  e.R.forEach(([x, y], k) => pts.push(`${(len - x + f * (k % 2 ? 1.5 : .5)).toFixed(1)}px ${y.toFixed(1)}px`));
  return `polygon(${pts.join(',')})`;
}
const MCV = document.createElement('canvas').getContext('2d');
const textW = (s, font) => { MCV.font = font; return MCV.measureText(s).width; };

function titleOut(strike) {
  const t = T(), host = $('#title'), anim = strike && !STATIC;
  host.setAttribute('aria-label', t.q);
  if (V === 'a') {
    if (HEAD) HEAD.destroy();
    HEAD = GD.kit.header(host, { team: HTEAM, img: '', STATIC: !anim }, { kicker: 'ATTACK IT', title: t.name, band: t.q, fact: '' });
    HEAD.el.classList.add('is-folded');
    return;
  }
  if (V === 'b') {
    const TH_ = 124, F = '400 92px Anton', words = t.name.toUpperCase().split(' ');
    let W = 0; const parts = [];
    words.forEach((w, wi) => { if (wi) { parts.push({ gap: 30 }); W += 30; } [...w].forEach(ch => { const tw = Math.ceil(textW(ch, F)) + 22; parts.push({ ch, tw }); W += tw + 8; }); });
    const k = Math.min(1, 1330 / W);
    host.innerHTML = `<div class="fk"><span>${kickLine(t)}</span></div><div class="fw" style="--k:${k.toFixed(3)}">${parts.map(p => p.gap ? `<i class="sp" style="width:${p.gap}px"></i>` :
      `<div class="ft" style="width:${p.tw}px;height:${TH_}px" aria-hidden="true"><div class="ft-shadow"></div>
        <div class="ft-half bot"><i data-t="${esc(p.ch)}"></i><div class="ft-sh"></div></div>
        <div class="ft-flap"><div class="ft-half front"><i data-t="${esc(p.ch)}"></i><div class="ft-sh"></div></div><div class="ft-half back"></div></div>
        <div class="ft-crease"></div></div>`).join('')}</div>`;
    if (!anim) return;
    host.querySelector('.fk').animate([{ opacity: 0, transform: 'translateY(-16px) rotate(-4deg)' }, { opacity: 1, transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' });
    $$('.ft', host).forEach((n, i) => {
      const d = 60 + i * 55;
      n.animate([{ transform: 'rotateX(84deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: d, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'backwards' });
      n.querySelector('.ft-flap').animate([{ transform: 'rotateX(-178deg)' }, { transform: 'rotateX(8deg)', offset: .78 }, { transform: 'rotateX(-2deg)', offset: .9 }, { transform: 'none' }],
        { duration: 560, delay: d + 200, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'backwards' });
      n.querySelector('.front .ft-sh').animate([{ opacity: .75 }, { opacity: 0 }], { duration: 560, delay: d + 200, easing: 'ease-in', fill: 'backwards' });
    });
    return;
  }
  /* C: the tape header */
  host.innerHTML = `<div class="tc-card"><p class="tc-q">${esc(t.q)}</p><span class="tc-k">${kickLine(t)}</span></div>
    <div class="tape-h"><i class="t-fib"></i><i class="t-tape"></i><h2>${esc(t.name.toUpperCase())}</h2></div>`;
  const th = host.querySelector('.tape-h'), h = th.offsetHeight, len = Math.ceil(th.querySelector('h2').offsetWidth), e = tornEnds(7 + qi * 13, h);
  th.style.width = len + 'px'; th.querySelector('.t-tape').style.clipPath = tapePoly(e, len); th.querySelector('.t-fib').style.clipPath = tapePoly(e, len, true);
  if (!anim) return;
  host.querySelector('.tc-card').animate([{ opacity: 0, transform: 'translateY(12px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out', fill: 'backwards' });
  th.animate([{ clipPath: 'inset(-10px 100% -10px -10px)', transform: 'rotate(-2.4deg) translateY(-6px)' }, { clipPath: 'inset(-10px -10px -10px -10px)', transform: 'rotate(-1.6deg)' }],
    { duration: 420, delay: 140, easing: 'cubic-bezier(.6,0,.25,1)', fill: 'backwards' });
}

/* ================= our answers, three ways, in one long skinny column (round 4) =================
   A  tape and index cards (gameday-r5 rows C, approved 12-05): each answer its own torn strip of white tape, the pick
      is team tape laid on top; the answer on a ruled index card under clear tape.
   B  the tear ticket (Paper Set, paper-r1 Tear Ticket, and the Install section's ADMIT ONE ticket): the answers as
      stubs, the pick printed on a tall ticket, and Open the call is the stub you tear off.
   C  the card folder (Paper Set, paper-r1 Card Folder): the answers are the folder's number tabs, the answer is the
      sheet inside, Open the call is the label on the front. */
const kc = y => KC[y.kind] || '#EDEAE2';
let MB = [];   /* the C file's main buttons, made again on every render */
function renderAnswers(deal) {
  const t = T(), a = ANS(), host = $('#ans'), n = t.answers.length, long = a.why.length > 280;
  host.style.setProperty('--kc', kc(a));
  const chips = `<div class="mt"><span class="kd">${esc(a.kind.toUpperCase())}</span><span class="fm">${esc(a.front.toUpperCase())}</span></div>`;
  const why = `<p class="why"><strong>${esc(a.label)}.</strong> ${esc(a.why)}</p>`;
  const open = (cls, words) => `<button type="button" class="${cls}" data-open="1">${words}<svg viewBox="0 0 32 32" class="arr"><path d="M12 7l9 9-9 9"/></svg></button>`;
  if (V === 'a') {
    host.innerHTML = `<div class="trows">${t.answers.map((y, j) => `<button type="button" class="tr${j === ai ? ' on' : ''}" data-a="${j}" style="--kc:${kc(y)};--rot:${[-.5, .4, -.2][j]}deg">
        <span class="tp" style="clip-path:${KRLabel.torn(31 + qi * 7 + j * 3)}"></span><b>${j + 1}</b><span class="nm">${esc(y.name.toUpperCase())}</span></button>`).join('')}</div>
      <article class="icard"><i class="ctape"></i>${chips}<h3>${esc(a.name)}</h3>${why}${open('pb', 'OPEN THE CALL')}</article>`;
  } else if (V === 'b') {
    host.innerHTML = `<div class="stubs">${t.answers.map((y, j) => `<button type="button" class="sb${j === ai ? ' on' : ''}" data-a="${j}" style="--kc:${kc(y)}"><b>${j + 1}</b><span>${esc(y.kind.toUpperCase())}</span></button>`).join('')}</div>
      <article class="tkt${long ? ' long' : ''}"><div class="tk-top"><b>ADMIT ONE</b><span>ANSWER ${ai + 1} OF ${n}</span></div>
        <div class="art">${artOf(a.call)}</div><div class="tk-body">${chips}<h3>${esc(a.name)}</h3>${why}</div>
        ${open('tk-stub', 'OPEN THE CALL')}</article>`;
  } else {
    /* C round 5 (his pick 2026-12-07): the Kingmaker CFB player file. The answers are the file's number tabs (gameday-r3
       main button, small: the number box first, the name bar slides out on hover and stays open on the pick), the
       answer sits in the file's cream sheet framed in the team dark and the ring (pfile-r6 #folder), Open the call is
       the main button itself. */
    MB.forEach(m => m.destroy()); MB = [];
    host.innerHTML = `<div class="ptabs" role="tablist"></div>
      <article class="pfile${long ? ' long' : ''}"><div class="hd"><b>ANSWER ${ai + 1} OF ${n}</b><span>${esc(a.label)}</span></div>
        <div class="art box">${artOf(a.call)}</div>
        <div class="big">${a.name.split(' ').map(w => `<span>${esc(w)}</span>`).join(' ')}</div>
        <div class="chips"><span class="vy br">${esc(a.kind.toUpperCase())}</span><span class="vy">${esc(a.front.toUpperCase())}</span></div>
        <p class="txt">${esc(a.why)}</p>
        <div class="go" data-open="1"></div></article>`;
    const ctx = { team: HTEAM, img: '', STATIC: true }, tabs = host.querySelector('.ptabs');
    t.answers.forEach((y, j) => {
      const w = document.createElement('div'); w.className = 'tw' + (j === ai ? ' sel' : ''); w.dataset.a = j; tabs.appendChild(w);
      const m = GD.kit.mainButton(w, ctx, { size: 'sm', hold: false, kicker: '', label: y.kind.toUpperCase(), num: j + 1, seed: 31 + j * 7 });
      m.el.classList.toggle('sel', j === ai); m.el.querySelector('.pcs').setAttribute('role', 'tab'); m.el.querySelector('.pcs').setAttribute('aria-selected', j === ai);
      MB.push(m);
    });
    MB.push(GD.kit.mainButton(host.querySelector('.go'), ctx, { size: 'sm', hold: false, kicker: '', label: 'OPEN THE CALL', num: '›', seed: 77 }));
    /* his note 2026-12-07: a tab opens its name bar only after half a second of rest, and the tabs after it slide over
       (nothing covers another number). One bar open at a time: the pick's, or the one he is resting on. */
    const tws = $$('.tw', tabs), BASE = 74;
    const widthOf = w => { const had = w.classList.contains('open'); w.classList.add('open'); const W = Math.ceil(w.querySelector('.gmb').offsetWidth); if (!had) w.classList.remove('open'); return W; };
    const showTab = (w0, anim) => tws.forEach(w => {
      const on = w === w0; if (!anim) w.style.transition = 'none';
      w.style.width = (on ? widthOf(w) : BASE) + 'px'; w.classList.toggle('open', on);
      if (!anim) { void w.offsetWidth; w.style.transition = ''; } });
    showTab(tws[ai], false);
    let tabT = 0;
    tws.forEach(w => w.addEventListener('pointerenter', () => { clearTimeout(tabT); tabT = setTimeout(() => showTab(w, !STATIC), 500); }));
    tabs.addEventListener('pointerleave', () => { clearTimeout(tabT); showTab(tws[ai], !STATIC); });
  }
  $$('[data-a]', host).forEach(b => { const y = t.answers[+b.dataset.a]; hoverHelp(b, y.name, `${y.kind}, ${y.front}. ${y.label}.`); });
  $('#setup p').innerHTML = `<span class="kt">SET IT UP</span>${esc(a.do)}`; $('#setup').hidden = !a.do;
  if (STATIC) return;
  const pick = host.querySelectorAll('.tr, .sb, .tw'), body = host.querySelector('.icard, .tkt, .pfile');
  if (deal) pick.forEach((c, j) => c.animate([{ transform: 'translate(60px, 0) rotate(4deg)', opacity: 0 }, { transform: 'translate(-4px, 0)', opacity: 1, offset: .7 }, { transform: 'none', opacity: 1 }],
    { duration: 440, delay: 100 + j * 90, easing: 'cubic-bezier(.3,1.1,.5,1)', fill: 'backwards' }));
  else { const on = host.querySelector('.on'); if (on) on.animate([{ transform: 'translateY(-10px) rotate(-2deg)' }, { transform: 'none' }], { duration: 320, easing: 'cubic-bezier(.3,1.4,.5,1)' }); }
  body.animate([{ opacity: 0, transform: 'translateY(14px) rotate(.6deg)' }, { opacity: 1, transform: 'none' }], { duration: 300, delay: deal ? 320 : 40, easing: 'cubic-bezier(.3,1.2,.5,1)', fill: 'backwards' });
  $('#setup').animate([{ opacity: 0, transform: 'translateY(10px)' }, { opacity: 1, transform: 'none' }], { duration: 260, delay: deal ? 420 : 80, easing: 'ease-out', fill: 'backwards' });
}

/* the TV changes channel: a short burst of static over the glass */
function flick() {
  if (STATIC) return; const s = $('#tv .static');
  s.animate([{ opacity: 0 }, { opacity: .9, offset: .25 }, { opacity: .7, offset: .6 }, { opacity: 0 }], { duration: 420, easing: 'ease-out' });
}

function pickQuestion(i, n = 0) {
  const changed = i !== qi || !$('#ans .at');
  qi = clamp(i, 0, TH.length - 1); ai = clamp(n, 0, T().answers.length - 1); helpOff();
  $$('.qr').forEach(b => b.classList.toggle('on', +b.dataset.q === qi));
  titleOut(changed);
  const cf = $('#careful'); cf.hidden = !T().avoid; $('#under').classList.toggle('two', !!T().avoid); if (T().avoid) { cf.querySelector('p').innerHTML = `<span class="kt">CAREFUL</span>${esc(T().avoid)}`; if (changed && !STATIC) cf.animate([{ transform: 'translateY(30px) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, delay: 300, easing: 'cubic-bezier(.3,1.3,.5,1)', fill: 'backwards' }); }
  if (changed) flick();
  renderAnswers(changed); FIELD.show(ANS()); barText();
}
let pickAnswer = j => { ai = (j + T().answers.length) % T().answers.length; helpOff(); renderAnswers(false); FIELD.show(ANS()); barText(); };

/* the ground: the team table (grounds-r2), through lib/grounds, as a backdrop */
let BD = null;
async function groundIn() {
  const host = $('#ground');
  try {
    const { GroundStage } = await import('../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js');
        const raw = { name: 'Rams', city: 'Los Angeles', short: 'LAR', league: 'NFL', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', pennantLogo: 'tone' };
    const t = await window.ground.prep(raw, '../../img/');
    BD = await Promise.race([GroundStage.create(host, { ground: 'table', team: t, mode: 'backdrop', framing: 'menu',
      backdrop: { blur: 5, drift: .5, washAmount: .22, darken: .42, grain: .18, still: STATIC, pointerEl: stage } }), wait(9000)]);
  } catch (e) { console.warn('ground', e); }
  if (!host.querySelector('canvas,img')) {
    try { const c = ground.table(TEAM, { w: 960, h: 540, layout: 'center' }); c.style.cssText = 'width:1920px;height:1080px;filter:blur(5px) brightness(.62)'; host.appendChild(c); } catch (e) {}
  }
}

/* ================= the board bar ================= */
const BUILT_ALL = 'The Rams: the questions are the standing Attack It groups, every answer one of his staged reads from the Rams breakdowns, in the question\'s coverage (his words where he tied the call to the question, Rams Transcript 1 and 2). Ground: the team table (grounds-r2). Back: a cream tab taped down (nav-r6 home tab). The window: the Scheme Kings TV (sk-rotunda-r3 panelTV), wider (1040 by 620), the paper stadium inside (sk-play-r7, camera aimed into the glass). Questions: the cream call sheet (round 3). Set it up and Careful: cream slips under the TV';
const BUILT = {
  a: 'Title: the Gameday header (gameday-r3 parts/header.js, the real code): the coverage as a die cut card title, the question knocked out of a screen printed team band. Answers: tape and index cards (gameday-r5 rows C): torn white tape rows, the pick in team tape, the answer on a ruled index card under clear tape',
  b: 'Title: the Fold title (Hero moves, hp-type-r1 Fold): a card tile per letter, the top half hinges open, the kicker on team tape. Answers: the tear ticket (paper-r1 Tear Ticket, the Install section ADMIT ONE ticket): answer stubs, the pick printed on a tall ticket with the real play art, Open the call is the stub',
  c: 'Title: the tape header (Controls, controls-r2 tape header) in team colour tape with cream words, torn at both ends, on a cream card with the question. Answers: the Kingmaker CFB player file (kings/kr/pfile-r6): the number tabs are gameday-r3 main buttons (small, the name bar opens on hover and on the pick), the cream file framed in the team dark and ring, the head plate, the play art in a number box tile, vinyl chips (gameday-r7), Open the call is a main button',
}[V] + '. ' + BUILT_ALL;
function bar() {
  const host = document.querySelector('#bar .grp[data-g="team"]');
  ORDER.forEach(k => { const b = document.createElement('button'); b.type = 'button'; b.textContent = TT[k].name; b.classList.toggle('on', k === TK);
    b.onclick = () => { const q = new URLSearchParams(location.search); q.set('team', k); q.set('q', qi); location.search = q; }; host.appendChild(b); });
  $('#built').innerHTML = `<b>Built from:</b> ${esc(BUILT)}. Wiring: data/attack-data.js (src/build-attack.py).`;
}

/* ================= boot ================= */
(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '500 40px Barlow', '700 40px Barlow'].map(f => document.fonts.load(f).catch(() => {})));
  logoAR = await new Promise(r => { const im = new Image(); im.onload = () => r(im.naturalWidth / im.naturalHeight || 1.4); im.onerror = () => r(1.4); im.src = TEAM.logo; });
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  const gp = groundIn();
  buildRoom(); bar();
  $('#replay').onclick = () => FIELD.replay();
  $('#dl').onclick = async () => {
    const out = document.createElement('canvas'); out.width = 1920; out.height = 1080; const x = out.getContext('2d');
    const F = FIELD.api();
    const ui = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, filter: n => !(n.id === 'fields' || (n.classList && n.classList.contains('loadmsg'))) });
    x.drawImage(ui, 0, 0);
    if (F) x.drawImage(F.snap(), GL.x, GL.y, GL.w, GL.h, GL.x, GL.y, GL.w, GL.h);
    const blob = await new Promise(r => out.toBlob(r, 'image/png')), NAME = `rams-attack-it-q${qi + 1}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
  if (STATIC) stage.classList.add('static');
  await gp;
  stage.classList.remove('loading');
  pickQuestion(qi, +(Q.get('a') || 0));
  window.__atk = { FIELD, pickQuestion, pickAnswer: j => pickAnswer(j) };
  window.__ready = true;
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
