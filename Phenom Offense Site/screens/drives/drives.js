/* drives.js: Drives round 2 (his ask 2026-12-07): A Up the field, on the real field. Mississippi State (the Phenom
   Offense): the 18 plays and their art from Play Breakdown Test/data.js (copied to vendor/), the starter scripts from
   the Phenom call sheet and the game plan.
   His notes on round 1: up the field is the one; use the field we already have (the play breakdown field), fitted to
   the job; and the calls become stickers you place down (the Style Vault's sticker), so they animate down.
   The wiring is scheme-database/scheme.js, kept: the pockets (DRIVE_SLOTS and the coach's own), plan.drives as
   {id, title, slot, main:[{play, sit, left:[], right:[]}]}, the tree layout (the spine up the field, counters branch
   left, fallbacks right, each branch can branch again), the armed add, + Counter / + Fallback / Open / Remove, pan and
   zoom (drag, wheel, pinch), Fit, Save to the rack. New: drag a sticker off the sheet onto a spot on the field.
   ?open=<drive id>|new  ?menu=<key>  ?arm=<chain>  ?fresh  ?static  ?field=<url of the breakdown field> */
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const STATIC = Q.has('static');
const V = 'a';
const stage = $('#stage'); stage.classList.add('v-' + V);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toRGB = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const wait = ms => new Promise(r => setTimeout(r, ms));
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const RM = () => STATIC || matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ================= the team, the plays ================= */
const TEAM = { key: 'msstate', city: 'Mississippi State', name: 'Bulldogs', word: 'BULLDOGS', primary: '#702e3e', secondary: '#c2c5c8', logo: '../../img/lg-msstate.png' };
const INK = TEAM.primary;
stage.style.setProperty('--team', INK); stage.style.setProperty('--team2', TEAM.secondary);
document.documentElement.style.setProperty('--team', INK);
const HTEAM = { key: TEAM.key, city: TEAM.city, name: TEAM.name, logo: TEAM.logo, primary: TEAM.primary, secondary: TEAM.secondary };
const I = window.INSTALL, PLAYS = Object.fromEntries(I.plays.map(p => [p.id, p]));
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const SG = window.skGeo({ plays: I.plays }, GEO, I.FORMS);
const artOf = id => { const p = PLAYS[id]; if (!p || !p.geo) return ''; let g = p.geo; if (p.fix && p.fix.length) g = SG.adjustGeo(g, p.fix); return window.drawCard(g); };
const nm = id => (PLAYS[id] || {}).name || id;
const formOf = id => (PLAYS[id] || {}).formation || '';
/* the install's four sections are the filters (the database's pillars) */
const CATS = [['all', 'ALL'], ['Base', 'BASE'], ['Veer N Shoot', 'VEER N SHOOT'], ['Explosive Offense', 'EXPLOSIVE'], ['Scheme Kings', 'SCHEME KINGS']];
const KIND = id => { const p = PLAYS[id] || {}; return /RPO/.test(p.name) ? 'RPO' : p.type === 'Run' ? 'RUN' : /Screen/.test(p.name) ? 'SCREEN' : 'PASS'; };

/* ================= the wiring: pockets and scripts (scheme.js DRIVE_SLOTS, plan.drives) ================= */
const DRIVE_SLOTS = [
  { id: 'opening', label: 'Opening Drive', c: '#2e7d43' },
  { id: 'redZone', label: 'Red Zone', c: '#c2554e' },
  { id: 'thirdLong', label: '3rd & Long', c: '#7a5cc2' },
  { id: 'twoMinute', label: 'Two-Minute', c: '#1E54B7' },
  { id: 'shortField', label: 'Short Field', c: '#b98a1c' },
];
const POCKET_COLORS = ['#8a6b4a', '#1f8a8a', '#a8407a', '#4b6b2e', '#5c5c8a'];
const node = (play, left = [], right = []) => ({ play, sit: formOf(play), left, right });
/* the starter scripts: the Opening Script is scheme.js seedDrives run on the Phenom call sheet (run, pass, run, pass,
   the first pair's off call as the counter); Red Zone and Two-Minute from the game plan's answers and the sheet's pairs */
function seedPlan() {
  return { pockets: [], drives: [
    { id: 'dr-open', title: 'Opening Script', slot: 'opening', main: [node('rpo-alert-power'), node('pa-slot-cross'), node('rpo-glance-post'), node('empty-bubble-screen', [node('empty-fk-bubble-post')])] },
    { id: 'dr-rz', title: 'Red Zone Script', slot: 'redZone', main: [node('empty-bubble-screen', [node('empty-bubble-spot')]), node('duo'), node('rpo-alert-qb-draw')] },
    { id: 'dr-2min', title: 'Two-Minute Script', slot: 'twoMinute', main: [node('stick-z-comeback', [node('strong-flood')]), node('pa-choice-comebacks', [node('pa-choice-vert-comebacks')]), node('deep-choice', [], [node('empty-bubble-spot')])] },
  ] };
}
const KEY = Q.get('key') || 'phenom-drives';
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
let PLAN = null;
try { PLAN = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) {}
if (!PLAN || !Array.isArray(PLAN.drives) || Q.has('fresh')) PLAN = seedPlan();
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(PLAN)); } catch (e) {} };
const slots = () => DRIVE_SLOTS.concat((PLAN.pockets || []).map(q => ({ ...q, own: true })));
const slotOf = id => slots().find(s => s.id === id);
const clone = n => ({ play: n.play, sit: n.sit || '', left: (n.left || []).map(clone), right: (n.right || []).map(clone) });
const count = d => { let c = 0, l = 0, r = 0; const walk = (ch, side) => ch.forEach(n => { if (side === 'l') l++; else if (side === 'r') r++; else c++; walk(n.left || [], 'l'); walk(n.right || [], 'r'); }); walk(d.main, ''); return { c, l, r }; };

/* ================= help (1 second rest, CLAUDE.md) and the hint slip ================= */
const helpEl = $('#help'); let helpT = 0;
const K = () => stage.getBoundingClientRect().width / 1920;
function helpOn(el, title, text) {
  clearTimeout(helpT); helpT = setTimeout(() => {
    helpEl.innerHTML = `<b>${esc(title)}</b>${esc(text)}`; helpEl.hidden = false;
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = K();
    const x = clamp((r.left - sr.left) / k, 20, 1920 - 580), y = (r.top - sr.top) / k - 12;
    helpEl.style.left = x + 'px'; helpEl.style.top = '0px'; const h = helpEl.offsetHeight; helpEl.style.top = (y - h < 220 ? (r.bottom - sr.top) / k + 12 : y - h) + 'px';
  }, 1000);
}
const helpOff = () => { clearTimeout(helpT); helpEl.hidden = true; };
/* one delegated listener: anything with data-help gets the card after a 1 second rest */
stage.addEventListener('pointerover', e => { const el = e.target.closest('[data-help]'); if (!el || el.contains(e.relatedTarget)) return; const [t, x] = el.dataset.help.split('|'); helpOn(el, t, x || ''); });
stage.addEventListener('pointerout', e => { const el = e.target.closest('[data-help]'); if (!el || el.contains(e.relatedTarget)) return; helpOff(); });
function toast(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 2400); }

/* torn tape (the Attack It tape header, controls-r2) */
const RNDS = seed => () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296);
function tornEnds(seed, h, n = 8, amp = 7) { const r = RNDS(seed), L = [], R = [];
  for (let k = 0; k <= n; k++) { const j = () => (k && k < n ? (r() - .5) * 3 : 0); L.push([r() * amp, k * h / n + j()]); R.push([r() * amp, k * h / n + j()]); }
  return { L, R: R.reverse() }; }
function tapePoly(e, len, fib) { const f = fib ? 2.2 : 0, pts = [];
  e.L.forEach(([x, y], k) => pts.push(`${(x - f * (k % 2 ? 1.4 : .6)).toFixed(1)}px ${y.toFixed(1)}px`));
  e.R.forEach(([x, y], k) => pts.push(`${(len - x + f * (k % 2 ? 1.5 : .5)).toFixed(1)}px ${y.toFixed(1)}px`));
  return `polygon(${pts.join(',')})`; }
/* cut every .tape-h to its words with torn ends */
function tearTapes(root) { $$('.tape-h', root).forEach((th, i) => { const h = th.offsetHeight, w = th.querySelector('.tw'), len = Math.ceil(w.offsetWidth), e = tornEnds(hash(w.textContent) + i, h);
  th.style.width = len + 'px'; th.querySelector('.t-tape').style.clipPath = tapePoly(e, len); th.querySelector('.t-fib').style.clipPath = tapePoly(e, len, true); }); }
const tape = (words, cls = '', col = '') => `<span class="tape-h ${cls}"${col ? ` style="--tc:${col}"` : ''}><i class="t-fib"></i><i class="t-tape"></i><span class="tw">${esc(words)}</span></span>`;

/* the main buttons (gameday-r3, the real code) on the page, destroyed on every render */
let MB = [];
const ctx = { team: HTEAM, img: '', STATIC: true };
function mainBtn(host, label, num, seed, onClick) { const m = GD.kit.mainButton(host, ctx, { size: 'sm', hold: false, kicker: '', label, num, seed }); MB.push(m); host.addEventListener('click', onClick); return m; }

/* ================= the rack ================= */
const BACK = `<button type="button" id="back" data-help="BACK|Back to the Mississippi State network."><i class="tape"></i><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M19 7 10 16l9 9"/></svg>BACK</button>`;
function head() {
  const n = PLAN.drives.length;
  return `${BACK}<div id="title"><div class="tc-card"><p class="tc-q">Script the moment.</p><span class="tc-k">THE SCRIPT RACK<i>·</i>${n} SCRIPT${n !== 1 ? 'S' : ''}</span></div>${tape('DRIVES', 'big')}</div>
    <div id="newd" data-help="SCRIPT A DRIVE|Opens the builder on an empty script. Tag it to a pocket in the builder."></div>`;
}
/* the spine as words: the numbered calls, each counter and fallback under its call (scheme.js scriptRows) */
function spineRows(d, max = 99) {
  return d.main.slice(0, max).map((n, i) => `<li><b>${i + 1}</b><span><em>${esc(nm(n.play))}</em>${(n.left || []).map(x => `<i class="br l">COUNTER: ${esc(nm(x.play))}</i>`).join('')}${(n.right || []).map(x => `<i class="br r">FALLBACK: ${esc(nm(x.play))}</i>`).join('')}</span></li>`).join('')
    + (d.main.length > max ? `<li class="more">+ ${d.main.length - max} more</li>` : '');
}
/* the rack's little stickers: one per call, in order, its counters and fallbacks tucked under it */
function chipRows(d, max = 99) {
  const t = (s, i) => ((hash(s + i) % 5) - 2) * .6;
  return d.main.slice(0, max).map((n, i) => `<li class="chip" style="rotate:${t(n.play, i)}deg"><b>${i + 1}</b><em>${esc(nm(n.play))}</em></li>`
    + (n.left || []).map((x, j) => `<li class="chip l" style="rotate:${t(x.play, j + 9)}deg"><b>★</b><em>${esc(nm(x.play))}</em></li>`).join('')
    + (n.right || []).map((x, j) => `<li class="chip r" style="rotate:${t(x.play, j + 19)}deg"><b>↻</b><em>${esc(nm(x.play))}</em></li>`).join('')).join('')
    + (d.main.length > max ? `<li class="more">+ ${d.main.length - max} more</li>` : '');
}
const tally = d => { const t = count(d); return `${t.c} CALL${t.c !== 1 ? 'S' : ''}${t.l ? ` · ${t.l} COUNTER${t.l !== 1 ? 'S' : ''}` : ''}${t.r ? ` · ${t.r} FALLBACK${t.r !== 1 ? 'S' : ''}` : ''}`; };
/* the mini drive chart, a strip of turf with the spine as dots up the field and the branches as ticks */
function miniChart(d) {
  const N = d.main.length, W = 320, H = 70, step = Math.min(56, (W - 60) / Math.max(1, N));
  let s = `<svg class="mini" viewBox="0 0 ${W} ${H}" aria-hidden="true"><rect width="${W}" height="${H}" rx="3" fill="#2f6633"/>`;
  for (let x = 20; x < W; x += 30) s += `<path d="M${x} 6V${H - 6}" stroke="#e9e1c8" stroke-opacity=".35" stroke-width="2"/>`;
  let px = 26; s += `<circle cx="${px}" cy="${H / 2}" r="6" fill="#e9e1c8"/>`;
  d.main.forEach((n, i) => { const x = 26 + (i + 1) * step;
    if ((n.left || []).length) s += `<path d="M${x} ${H / 2}L${x + 12} 10" stroke="#4fbf72" stroke-width="5" stroke-linecap="round"/>`;
    if ((n.right || []).length) s += `<path d="M${x} ${H / 2}L${x + 12} ${H - 10}" stroke="#00CEFF" stroke-width="5" stroke-linecap="round"/>`;
    s += `<path d="M${px} ${H / 2}L${x} ${H / 2}" stroke="#FCCF00" stroke-width="6"/><circle cx="${x}" cy="${H / 2}" r="8" fill="#FCCF00" stroke="#1d1a16" stroke-width="2"/>`; px = x; });
  return s + `</svg>`;
}
function rackA() {
  /* every script folds: shut it shows the name and the count, open it shows every call as a sticker. The band's
     button opens or shuts the whole pocket, so a pocket can hold a stack of scripts */
  const pocket = s => { const mine = PLAN.drives.filter(d => d.slot === s.id), all = mine.length && mine.every(d => d.open);
    return `<section class="pk" style="--pc:${s.c}"><h3 class="band"><span>${esc(s.label.toUpperCase())}</span><em>${mine.length}</em>${mine.length ? `<button type="button" class="fold all" data-foldall="${s.id}" aria-label="${all ? 'Shut every script' : 'Open every script'}" data-help="${all ? 'SHUT THEM ALL|Fold every script in this pocket down to its name.' : 'OPEN THEM ALL|Show every call of every script in this pocket.'}">${all ? '−' : '+'}</button>` : ''}</h3><div class="pin">
      ${mine.map(d => `<article class="scard${d.open ? ' open' : ''}" data-drive="${d.id}" data-help="${esc(d.title)}|Opens this script in the builder."><header><h4>${esc(d.title)}</h4><button type="button" class="fold" data-fold="${d.id}" aria-label="${d.open ? 'Shut' : 'Open'}" data-help="${d.open ? 'SHUT|Fold it down to its name.' : 'OPEN|Show every call.'}">${d.open ? '−' : '+'}</button><button class="x" data-del="${d.id}" aria-label="Delete">×</button></header><p class="tl">${tally(d)}</p>${d.open ? `<ol class="chips">${chipRows(d)}</ol>` : ''}</article>`).join('')}
      <button class="ghost" data-new="${s.id}"><b>+ SCRIPT THIS</b></button></div></section>`; };
  return `<div class="rack">${slots().map(pocket).join('')}<section class="pk mk"><h3 class="band"><span>YOUR OWN</span></h3><div class="pin"><button class="ghost" data-newpocket="1"><b>+ NEW POCKET</b><span>Goal line, backed up, a shot drive: name it what you like.</span></button></div></section></div>`;
}
function renderRack() {
  MB.forEach(m => m.destroy && m.destroy()); MB = [];
  const ui = $('#ui');
  ui.innerHTML = head() + rackA();
  tearTapes(ui);
  mainBtn($('#newd'), '+ SCRIPT A DRIVE', '›', 41, () => openBuilder(null, null));
  $('#back').onclick = () => { if (NETW) NETW.location.hash = ''; else toast('Back to the Mississippi State network'); };
}
$('#ui').addEventListener('click', e => {
  const fd = e.target.closest('[data-fold]'); if (fd) { e.stopPropagation(); const d = PLAN.drives.find(x => x.id === fd.dataset.fold); d.open = !d.open; save(); renderRack(); return; }
  const fa = e.target.closest('[data-foldall]'); if (fa) { e.stopPropagation(); const M = PLAN.drives.filter(d => d.slot === fa.dataset.foldall), v = !M.every(d => d.open); M.forEach(d => d.open = v); save(); renderRack(); return; }
  const del = e.target.closest('[data-del]'); if (del) { e.stopPropagation(); PLAN.drives = PLAN.drives.filter(d => d.id !== del.dataset.del); save(); renderRack(); toast('Script deleted'); return; }
  const nw = e.target.closest('[data-new]'); if (nw) { openBuilder(null, nw.dataset.new); return; }
  if (e.target.closest('[data-newpocket]')) { PLAN.pockets = PLAN.pockets || []; const id = 'pk' + Date.now().toString(36);
    PLAN.pockets.push({ id, label: 'New pocket', c: POCKET_COLORS[PLAN.pockets.length % POCKET_COLORS.length] }); save(); renderRack(); toast('New pocket on the rack'); return; }
  const dr = e.target.closest('[data-drive]'); if (dr) openBuilder(PLAN.drives.find(d => d.id === dr.dataset.drive), null);
});

/* ================= the builder: the real field, the calls as stickers ================= */
/* The field is the play breakdown field itself (Play Breakdown Test/index.html ?drive: the paper stadium, the printed
   Bulldogs field, no players), in a frame under the builder. The builder sets its shot (__field.view, a box on the field
   in yards) and puts every call through the same camera (__field.P), so the stickers lie on the turf in its perspective.
   The tree is scheme.js's layout, read in yards: the spine runs up the field one call every 7.5 yards from our 45,
   counters branch left, fallbacks right. */
const FIELD_URL = (Q.get('field') || '../../../Play Breakdown Test/index.html') +
  '?bare&drive&embed=1&settled&parallax=0&pitch=46&px0=70&px1=1440&near=800&far=200';
const DBX = { drive: null, armed: null, menuKey: null, fresh: null, from: null, dirty: false, was: false, cat: 'all', box: null, lay: null, drag: null };
const DB_ROW = 170, DB_HALFW = 120, DB_GAP = 9;   // a branch sits 11 yards off the spine, inside the numbers
const YD = DB_ROW / 7.5;          // layout units per yard: one call every 7.5 yards
const Y0 = -20;                   // the ball: our 45 (the field's y 0 is their 35)
const SW = 9.4, SH = 5.33;        // a call sticker on the turf, in yards (smaller in round 2b: more room to build)
const EW = 360, EH = 204;         // its element, in px (SW:SH)
const chainOf = (d, path) => { let ch = d.main; for (let k = 0; k < path.length; k += 2) ch = ch[path[k]][path[k + 1]]; return ch; };
const nodeAt = (d, p) => chainOf(d, p.slice(0, -1))[p[p.length - 1]];
const keyOf = p => p.join('.'), ckeyOf = p => 'c:' + p.join('.');
const parse = k => k.replace(/^c:/, '').split('.').filter(s => s !== '').map(s => /^\d+$/.test(s) ? +s : s);
function layout(chain, chainPath, side, connectBase) {
  const res = { nodes: [], strands: [], addSlots: [] };
  let spanMin = -DB_HALFW, spanMax = DB_HALFW, prevY = 0;
  const trunk = side === '';
  chain.forEach((n, idx) => {
    const y = prevY - DB_ROW, path = [...chainPath, idx];
    const first = idx === 0 && !trunk;
    res.nodes.push({ x: 0, y, path, play: n.play, side, first, num: idx + 1, hasL: !!(n.left && n.left.length), hasR: !!(n.right && n.right.length) });
    if (idx > 0 || connectBase) res.strands.push({ kind: 'L', x1: 0, y1: prevY, x2: 0, y2: y, cls: side, to: keyOf(path) });
    ['left', 'right'].forEach(s => {
      const br = n[s]; if (!br || !br.length) return;
      const bc = s === 'left' ? 'l' : 'r';
      const sub = layout(br, [...path, s], bc, false);
      const off = s === 'left' ? spanMin - DB_GAP - sub.spanMax : spanMax + DB_GAP - sub.spanMin;
      sub.nodes.forEach(m => res.nodes.push({ ...m, x: m.x + off, y: m.y + y }));
      sub.strands.forEach(t => res.strands.push(shift(t, off, y)));
      sub.addSlots.forEach(a => res.addSlots.push({ ...a, x: a.x + off, y: a.y + y }));
      res.strands.push({ kind: 'C', cls: bc, x1: 0, y1: y, c1x: off * .45, c1y: y, c2x: off, c2y: y - DB_ROW * .5, x2: off, y2: y - DB_ROW, to: keyOf([...path, s, 0]) });
      spanMin = Math.min(spanMin, off + sub.spanMin); spanMax = Math.max(spanMax, off + sub.spanMax);
    });
    prevY = y;
  });
  const tipY = prevY - DB_ROW;
  res.addSlots.push({ x: 0, y: tipY, chainPath, side });
  res.strands.push({ kind: 'L', x1: 0, y1: prevY, x2: 0, y2: tipY, cls: side, stub: true });
  res.spanMin = spanMin; res.spanMax = spanMax; return res;
}
const shift = (s, dx, dy) => s.kind === 'L' ? { ...s, x1: s.x1 + dx, y1: s.y1 + dy, x2: s.x2 + dx, y2: s.y2 + dy }
  : { ...s, x1: s.x1 + dx, y1: s.y1 + dy, c1x: s.c1x + dx, c1y: s.c1y + dy, c2x: s.c2x + dx, c2y: s.c2y + dy, x2: s.x2 + dx, y2: s.y2 + dy };

/* ---------- the field and its camera ---------- */
let FW = null, F = null, fieldReady = null;
const yx = (x, y) => [F.FX + x / YD, Y0 - y / YD];                 // layout units to the field, in yards
const pr = (X, Y) => F.P(X, Y);                                    // the field's own projection: [x, y, px per yard]
function fieldIn() {
  const fr = document.createElement('iframe'); fr.id = 'fld'; fr.title = 'The field'; fr.src = FIELD_URL; fr.setAttribute('tabindex', '-1');
  BX.prepend(fr); FW = fr;
  fieldReady = new Promise(res => { const t0 = performance.now(); (function poll() {
    try { const f = fr.contentWindow.__field; if (f && fr.contentWindow.__ready) { F = f; res(true); return; } } catch (e) {}
    if (performance.now() - t0 > 60000) { res(false); return; } setTimeout(poll, 150); })(); });
  fieldReady.then(ok => { BX.classList.toggle('field-on', ok); if (ok) { DBX.box = null; renderWeb(true); loop(); } });
}
/* the shot: a box on the field in yards; the field's camera fits it into the open part of the screen */
function view(b, snap) { DBX.box = b; if (F) F.view(b, snap); }
/* The working shot reads: the calls' names stay 28 px or more, so it holds about three rows (VW x VH yards) and frames
   the top of the drive, where the next sticker goes. FIT pulls back to the whole drive (an overview, the names smaller).
   focus: the shot glides to a call that was just stuck down off screen. */
const VW = 50, VH = 28;
function fitBox(all, focusY) {
  const c = DBX.lay; let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
  const pts = c.nodes.map(n => yx(n.x, n.y)).concat(c.addSlots.map(a => yx(a.x, a.y)), [[F.FX, Y0]]);
  pts.forEach(([X, Y]) => { x0 = Math.min(x0, X); x1 = Math.max(x1, X); y0 = Math.min(y0, Y); y1 = Math.max(y1, Y); });
  x0 -= SW / 2 + 1.5; x1 += SW / 2 + 1.5; y0 -= 2.5; y1 += SH / 2 + 1.5;
  const cx = (x0 + x1) / 2;
  if (all) { const w = Math.max(30, x1 - x0); return { x0: cx - w / 2, x1: cx + w / 2, y0, y1: Math.max(y1, y0 + 26) }; }
  const w = clamp(x1 - x0, VW, 62), top = focusY != null ? Math.min(y1, focusY + VH * .6) : y1, b0 = Math.max(y0, top - VH);
  return { x0: cx - w / 2, x1: cx + w / 2, y0: b0, y1: b0 + VH };
}
/* the script's name on the stadium's video board */
const board = () => { if (F && F.boardText) F.boardText(DBX.drive.title.trim() || 'NEW SCRIPT'); };
/* every frame: if the field's camera moved, lay everything back on the turf */
let lastSig = '';
function loop() {
  if (!BX.hidden && F) { const e = F.camera.matrixWorld.elements, sig = e.map(v => v.toFixed(3)).join() + F.camera.projectionMatrix.elements[8].toFixed(4);
    if (sig !== lastSig) { lastSig = sig; place(); } }
  requestAnimationFrame(loop);
}

/* a 2D homography, CSS matrix3d: the element's corners (0,0) (w,0) (w,h) (0,h) onto four screen points */
function quad(w, h, p) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = p;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3, den = dx1 * dy2 - dx2 * dy1;
  const g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}
/* the four corners of a sticker lying on the turf at (X, Y), far edge first (it reads up the field) */
const onTurf = (X, Y, w = SW, h = SH) => [pr(X - w / 2, Y + h / 2), pr(X + w / 2, Y + h / 2), pr(X + w / 2, Y - h / 2), pr(X - w / 2, Y - h / 2)].map(q => [q[0], q[1]]);

/* ---------- the stickers (Style Vault: The sticker, lib/sticker.js) ---------- */
const SIDEC = { '': INK, l: '#2c8a47', r: '#1b7fa6' };
const SIDEWORD = { l: 'COUNTER', r: 'FALLBACK' };
function callPrint(play, side) {
  return `<div class="sp" style="--sc:${SIDEC[side || '']}"><b>${esc(nm(play))}</b><span class="fm">${esc(formOf(play).toUpperCase())}</span></div>`;
}
/* the light: every sticker on its own spring, angle and rest spot, with a glint now and then (lib/ui/shine.js),
   never one light for the whole board */
const shine = (el, k) => {
  const h = hash(k), r = i => ((Math.imul(h ^ (i * 0x9e3779b9), 2654435761) >>> 0) % 10000) / 10000;
  /* its own band: angle, where it sits, how wide and bright, how much (and which way) it swings with the lamp,
     a slow drift at its own pace; a sticker that curls the other way throws its light the other way */
  const k2 = (.35 + r(2) * 1.05) * (r(3) < .3 ? -1 : 1);
  /* five kinds of gloss, so they are not all one shape: a band, a soft bloom, a lit edge, a wide satin wash, twin lines */
  el.classList.add('g-' + ['band', 'soft', 'edge', 'satin', 'twin'][Math.floor(r(11) * 5)]);
  const v = { '--ga': ((r(1) - .5) * 80).toFixed(1) + 'deg', '--gk': k2.toFixed(2), '--gp': ((r(4) - .5) * 30).toFixed(1) + '%',
    '--gw': (.6 + r(5) * .9).toFixed(2), '--gs': (.32 + r(6) * .35).toFixed(2), '--g2': (.08 + r(7) * .22).toFixed(2),
    '--gt': (5 + r(8) * 9).toFixed(1) + 's', '--gdl': (-r(9) * 14).toFixed(1) + 's', '--gy': (r(10) * .6 - .1).toFixed(2), '--go': (.2 + r(12) * .16).toFixed(2) };
  for (const p in v) el.style.setProperty(p, v[p]);
  if (window.KRShine) KRShine.add(el, { material: 'vinyl', seed: h });
};
const STK = new Map();     // key -> { sig, el }
/* the whole name always shows: the type steps down until it fits its two lines (never cut with dots) */
function fitName(el) { const b = el.querySelector('.sp b'); if (!b || b.dataset.fit) return; let f = 60;
  b.style.fontSize = f + 'px'; while (f > 32 && (b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1)) b.style.fontSize = (f -= 2) + 'px'; b.dataset.fit = f;
  const m = el.querySelector('.sp .fm'); if (m) { let g = 40; while (g > 26 && m.scrollWidth > m.clientWidth + 1) m.style.fontSize = (g -= 2) + 'px'; } }
function callSticker(n, key) {
  const sig = [n.play, n.side, n.num, n.first].join('|'), had = STK.get(key);
  if (had && had.sig === sig) return had.el;
  const el = document.createElement('div'); el.className = `tn s-${n.side || 'm'}`; el.dataset.key = key;
  el.style.width = EW + 'px'; el.style.height = EH + 'px';
  const tilt = ((hash(key + n.play) % 7) - 3) * .7;
  const body = sticker(callPrint(n.play, n.side), { shape: 'rounded', finish: 'vinyl', size: EW, h: EH, radius: 26, border: 11, tilt, x: EW / 2, y: EH / 2 });
  body.classList.add('call');
  const nb = sticker(`<div class="nbp" style="--sc:${SIDEC[n.side || '']}">${n.side && n.first ? (n.side === 'l' ? '★' : '↻') : n.num}</div>`, { shape: 'circle', finish: 'vinyl', size: 86, border: 6, tilt: -tilt * 2, x: 18, y: 16 });
  nb.classList.add('num');
  el.append(body, nb);
  shine(body, key + 'b'); shine(nb, key + 'n');
  if (n.side && n.first) { const lb = sticker(`<div class="lbp" style="--sc:${SIDEC[n.side]}">${SIDEWORD[n.side]}</div>`, { shape: 'rounded', finish: 'vinyl', size: 196, h: 66, radius: 14, border: 6, tilt: n.side === 'l' ? -5 : 5, x: EW - 104, y: -40 });
    lb.classList.add('lbl'); el.append(lb); shine(lb, key + 'l'); }
  if (had) had.el.remove();
  STK.set(key, { sig, el });
  return el;
}

/* ---------- the builder shell ---------- */
function builderShell() {
  const bx = $('#bx');
  bx.innerHTML = `<div class="shade"></div>
    <div id="wstage"><svg class="strands" viewBox="0 0 1920 1080"></svg><div class="turf"></div><div class="scr"></div></div>
    <div id="bhead"><span class="eye"></span><label class="tname tape-h"><i class="t-fib"></i><i class="t-tape"></i><input class="tw" maxlength="40" placeholder="NAME THIS SCRIPT" aria-label="Script name"></label></div>
    <div id="bacts"><span id="bsave" data-help="SAVE TO THE RACK|Puts this script on the rack, in its pocket."></span><button type="button" id="bclose" data-help="CLOSE|Back to the rack. Unsaved changes ask first.">CLOSE</button></div>
    <div id="ctl"><button type="button" id="bfit" data-help="FIT|Frames the whole drive on the field.">FIT</button><span class="cap"></span></div>
    <div id="sheet"><div class="cats"></div><button type="button" class="sarr prev" aria-label="Back along the sheet">‹</button><div class="list"></div><button type="button" class="sarr next" aria-label="More stickers">›</button></div>
    <div id="side"><i class="tape"></i><h3>THE SCRIPT</h3><div class="slots"></div><p class="k sum-k"></p><ol class="sum"></ol>
      <div class="key"><span><i class="sp"></i>THE SPINE</span><span><i class="cl"></i>COUNTERS</span><span><i class="fr"></i>FALLBACKS</span></div></div>
    <div class="fieldmsg">Rolling out the field</div>`;
  tearTapes(bx);
  return bx;
}
let BX = null, BMB = [];
function openBuilder(drive, slot) {
  if (!BX) { BX = builderShell(); wireBuilder(); fieldIn(); }
  DBX.drive = drive ? { id: drive.id, title: drive.title || '', slot: drive.slot || null, main: drive.main.map(clone) } : { id: 'dr' + Date.now().toString(36), title: '', slot: slot || null, main: [] };
  DBX.armed = drive ? null : { chainPath: [] }; DBX.menuKey = null; DBX.dirty = false; DBX.fresh = null; DBX.box = null;
  STK.forEach(s => s.el.remove()); STK.clear();
  BX.hidden = false; stage.classList.add('bopen');
  BMB.forEach(m => m.destroy && m.destroy()); BMB = [];
  BMB.push(GD.kit.mainButton($('#bsave'), ctx, { size: 'sm', hold: false, kicker: '', label: 'SAVE TO THE RACK', num: '›', seed: 63 }));
  renderSide(); renderSheet(); renderWeb(true);
  if (!RM()) BX.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: 'ease-out' });
}
function closeBuilder(silent) {
  if (!silent && DBX.dirty && !confirm('Close without saving this script?')) return;
  BX.hidden = true; stage.classList.remove('bopen'); helpOff();
}
function saveDrive() {
  const d = DBX.drive;
  if (!d.main.length) { toast('Stick a play down first'); return; }
  if (!d.title.trim()) d.title = nm(d.main[0].play) + ' Script';
  const rec = { id: d.id, title: d.title.trim(), slot: d.slot, main: d.main.map(clone) };
  const i = PLAN.drives.findIndex(x => x.id === d.id); if (i >= 0) PLAN.drives[i] = rec; else PLAN.drives.push(rec);
  save(); DBX.dirty = false; closeBuilder(true); renderRack();
  const sl = slotOf(d.slot); toast(sl ? `On the rack, in ${sl.label}` : 'On the rack');
}
function wireBuilder() {
  const E = BX, st = $('#wstage'), inp = E.querySelector('.tname input');
  inp.addEventListener('input', () => { DBX.drive.title = inp.value; DBX.dirty = true; sizeName(); board(); });
  $('#bsave').addEventListener('click', saveDrive);
  $('#bclose').addEventListener('click', () => closeBuilder(false));
  $('#bfit').addEventListener('click', () => { if (F) view(fitBox(true)); });
  E.querySelector('#side .slots').addEventListener('click', e => { const b = e.target.closest('[data-slot]'); if (!b) return; DBX.drive.slot = DBX.drive.slot === b.dataset.slot ? null : b.dataset.slot; DBX.dirty = true; renderSide(); });
  E.querySelector('#sheet .cats').addEventListener('click', e => { const b = e.target.closest('[data-cat]'); if (b) { DBX.cat = b.dataset.cat; renderSheet(); } });
  E.querySelector('#sheet .list').addEventListener('wheel', e => { e.preventDefault(); e.currentTarget.scrollLeft += e.deltaY + e.deltaX; }, { passive: false });
  sheetDrag(E.querySelector('#sheet .list'));
  E.querySelector('#side .sum').addEventListener('scroll', sumFade, { passive: true });
  /* the arrows: a page of stickers at a time; each one fades out at its end of the sheet */
  const L = E.querySelector('#sheet .list'), arr = () => { const sh = E.querySelector('#sheet');
    sh.classList.toggle('at-start', L.scrollLeft < 4); sh.classList.toggle('at-end', L.scrollLeft > L.scrollWidth - L.clientWidth - 4); };
  E.querySelectorAll('#sheet .sarr').forEach(b => b.addEventListener('click', () => L.scrollBy({ left: (b.classList.contains('next') ? 1 : -1) * L.clientWidth * .85, behavior: 'smooth' })));
  L.addEventListener('scroll', arr, { passive: true }); new ResizeObserver(arr).observe(L); new MutationObserver(arr).observe(L, { childList: true });
  /* the turf: a click on a sticker opens its menu, a click on a spot arms it, the menu's buttons do the rest */
  st.addEventListener('click', e => {
    if (DBX.was) return;
    const ta = e.target.closest('.tact'); if (ta) { e.stopPropagation(); tact(ta.dataset.act, parse(ta.dataset.key)); return; }
    const sp = e.target.closest('.spot'); if (sp) { const cp = parse(sp.dataset.chain); DBX.armed = (DBX.armed && ckeyOf(DBX.armed.chainPath) === ckeyOf(cp)) ? null : { chainPath: cp }; DBX.menuKey = null; renderWeb(); return; }
    const tn = e.target.closest('.tn'); if (tn) { const k = tn.dataset.key; DBX.menuKey = DBX.menuKey === k ? null : k; DBX.armed = null; renderWeb(); return; }
    DBX.menuKey = null; DBX.armed = null; renderWeb();
  });
  /* pan and zoom (scheme.js): drag or one finger moves the camera along the field, the wheel or a pinch pulls it in */
  let sp = null; const ptrs = new Map(); let pinch = null;
  const zoom = k => { if (!F || !DBX.box) return; const b = DBX.box, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, w = clamp((b.x1 - b.x0) * k, 16, 90), h = (b.y1 - b.y0) * w / (b.x1 - b.x0);
    view({ x0: cx - w / 2, x1: cx + w / 2, y0: cy - h / 2, y1: cy + h / 2 }); };
  st.addEventListener('pointerdown', e => { if (e.target.closest('.tn,.spot,.tact') || !F || !DBX.box) return;
    ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); st.setPointerCapture(e.pointerId);
    if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; pinch = { d: Math.hypot(a.x - b.x, a.y - b.y) || 1 }; sp = null; DBX.was = true; return; }
    const b = DBX.box, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, c = pr(cx, cy);
    sp = { x: e.clientX, y: e.clientY, b: { ...b }, hx: pr(cx + 1, cy)[0] - c[0], hy: c[1] - pr(cx, cy + 1)[1], moved: false }; DBX.was = false; });
  st.addEventListener('pointermove', e => { if (!ptrs.has(e.pointerId)) return; ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pinch && ptrs.size === 2) { const [a, b] = [...ptrs.values()], d = Math.hypot(a.x - b.x, a.y - b.y) || 1; zoom(pinch.d / d); pinch.d = d; return; }
    if (!sp) return; const k = K(), dx = (e.clientX - sp.x) / k, dy = (e.clientY - sp.y) / k;
    if (Math.abs(dx) + Math.abs(dy) > 4) { sp.moved = true; DBX.was = true; }
    if (!sp.moved) return;
    let ox = -dx / sp.hx, oy = dy / sp.hy; const b = sp.b, cx = (b.x0 + b.x1) / 2 + ox, cy = (b.y0 + b.y1) / 2 + oy;
    ox += clamp(cx, F.FX - 30, F.FX + 30) - cx; oy += clamp(cy, -24, 44) - cy;
    view({ x0: b.x0 + ox, x1: b.x1 + ox, y0: b.y0 + oy, y1: b.y1 + oy }, true); });
  const up = e => { ptrs.delete(e.pointerId); if (ptrs.size < 2) pinch = null; sp = null; setTimeout(() => { DBX.was = false; }, 0); };
  st.addEventListener('pointerup', up); st.addEventListener('pointercancel', up);
  st.addEventListener('wheel', e => { e.preventDefault(); zoom(e.deltaY < 0 ? .9 : 1.1); }, { passive: false });
  addEventListener('keydown', e => { if (BX.hidden) return; if (e.key === 'Escape') { if (DBX.armed || DBX.menuKey) { DBX.armed = null; DBX.menuKey = null; renderWeb(); } else closeBuilder(false); } });
}
function tact(act, p) {
  const d = DBX.drive;
  if (act === 'left' || act === 'right') { DBX.armed = { chainPath: [...p, act] }; DBX.menuKey = null; renderWeb(); }
  else if (act === 'open') { const nd = nodeAt(d, p); DBX.menuKey = null; renderWeb(); if (nd) toast(`Opens the ${nm(nd.play)} breakdown`); }
  else if (act === 'rm') { chainOf(d, p.slice(0, -1)).splice(p[p.length - 1], 1); DBX.menuKey = null; DBX.armed = null; DBX.dirty = true; renderWeb(); renderSide(); }
}
function sizeName() { const l = BX.querySelector('.tname'), inp = l.querySelector('input'); const mc = document.createElement('canvas').getContext('2d'); mc.font = '400 64px Anton';
  const len = Math.ceil(Math.max(mc.measureText((inp.value || inp.placeholder).toUpperCase()).width, 300) + 100); inp.style.width = len + 'px';
  const e = tornEnds(91, l.offsetHeight); l.style.width = len + 'px'; l.querySelector('.t-tape').style.clipPath = tapePoly(e, len); l.querySelector('.t-fib').style.clipPath = tapePoly(e, len, true); }
/* the card fades at an edge only when there is more list past it */
function sumFade() { const s = BX.querySelector('.sum'); if (!s) return; s.classList.toggle('up', s.scrollTop > 4); s.classList.toggle('down', s.scrollTop < s.scrollHeight - s.clientHeight - 4); }
function renderSide() {
  const d = DBX.drive, sl = slotOf(d.slot), inp = BX.querySelector('.tname input');
  if (inp.value !== d.title) inp.value = d.title; sizeName();
  BX.querySelector('.eye').innerHTML = `THE BUILDER${sl ? ` <i>·</i> ${esc(sl.label.toUpperCase())}` : ''}`;
  BX.querySelector('#side .slots').innerHTML = slots().map(s => `<button type="button" class="slot${d.slot === s.id ? ' on' : ''}" style="--pc:${s.c}" data-slot="${s.id}">${esc(s.label.toUpperCase())}</button>`).join('');
  const t = count(d);
  BX.querySelector('.sum-k').textContent = `${t.c} CALL${t.c !== 1 ? 'S' : ''} ON THE SPINE`;
  const sum = BX.querySelector('.sum');
  sum.innerHTML = d.main.length ? spineRows(d) : `<li class="empty">Empty script. Peel a play off the sheet and stick it on the field.</li>`;
  requestAnimationFrame(() => { sum.scrollTop = sum.scrollHeight; sumFade(); });
}

/* ---------- the sticker sheet: every play, die cut on a backing sheet, ready to peel ---------- */
const SHEET = new Map();   // play id -> sticker element (made once)
function sheetPrint(id) { return `<div class="ss"><span class="art">${artOf(id)}</span><b>${esc(nm(id))}</b></div>`; }
function renderSheet() {
  const cats = BX.querySelector('#sheet .cats'), list = BX.querySelector('#sheet .list');
  cats.innerHTML = CATS.map(([k, l]) => `<button type="button" class="cat${DBX.cat === k ? ' on' : ''}" data-cat="${k}">${l}</button>`).join('');
  const P = I.plays.filter(p => DBX.cat === 'all' || p.pillar === DBX.cat);
  [...list.children].forEach(c => c.remove());
  P.forEach(p => {
    const b = document.createElement('button'); b.type = 'button'; b.className = 'peel'; b.dataset.add = p.id;
    b.dataset.help = `${p.name}|${p.formation}. Drag it onto the field, or click and it sticks on ${DBX.armed ? 'the spot that is waiting' : 'the next spot up the spine'}.`;
    if (!SHEET.has(p.id)) { const s = sticker(sheetPrint(p.id), { shape: 'rounded', finish: 'vinyl', size: 236, h: 168, radius: 18, border: 8, peel: { corner: 'tr', depth: .16, twist: 4 }, x: 128, y: 92 }); SHEET.set(p.id, s); shine(s, 'sheet' + p.id); }
    b.appendChild(SHEET.get(p.id)); list.appendChild(b);
  });
  list.classList.toggle('armed', !!DBX.armed);
}
/* peel one off: a drag lifts a copy off the sheet that follows the pointer; the open spots show on the turf and the
   nearest one lights; let go over it and the sticker goes down there. A click with no drag sticks it on the armed spot
   or the next spot up the spine. */
function sheetDrag(list) {
  let g = null;
  list.addEventListener('pointerdown', e => { const b = e.target.closest('.peel'); if (!b || e.button) return; g = { b, id: b.dataset.add, x: e.clientX, y: e.clientY, on: false }; try { list.setPointerCapture(e.pointerId); } catch (er) {} });
  list.addEventListener('pointermove', e => { if (!g) return;
    if (!g.on && Math.hypot(e.clientX - g.x, e.clientY - g.y) > 8) { g.on = true; helpOff(); g.fly = flyFrom(g.b); DBX.drag = { id: g.id, hot: null }; renderWeb(); }
    if (!g.on) return;
    const [sx, sy] = stageXY(e); g.fly.style.left = sx + 'px'; g.fly.style.top = sy + 'px';
    let best = null, bd = 150; (DBX.spots || []).forEach(s => { const d = Math.hypot(s.sx - sx, s.sy - sy); if (d < bd) { bd = d; best = s; } });
    const hot = best ? ckeyOf(best.chainPath) : null; if (hot !== DBX.drag.hot) { DBX.drag.hot = hot; $$('.spot', BX).forEach(s => s.classList.toggle('hot', s.dataset.chain === hot)); } });
  const end = e => { if (!g) return; const G = g; g = null;
    if (!G.on) { addPlay(G.id, G.b, DBX.armed ? DBX.armed.chainPath : []); return; }
    const [sx, sy] = stageXY(e), hot = DBX.drag.hot; DBX.drag = null;
    if (hot) addPlay(G.id, G.fly, parse(hot));
    else if (sy < 840 && sx < 1500) addPlay(G.id, G.fly, DBX.armed ? DBX.armed.chainPath : []);
    else { G.fly.animate([{ opacity: 1 }, { opacity: 0, transform: 'translate(-50%,-50%) scale(.8)' }], { duration: 200 }).onfinish = () => G.fly.remove(); renderWeb(); return; }
    G.fly.remove(); };
  list.addEventListener('pointerup', end); list.addEventListener('pointercancel', end);
  /* the keyboard: Enter or Space on a sticker sticks it on the armed spot or the next spot up the spine */
  list.addEventListener('click', e => { if (e.detail !== 0) return; const b = e.target.closest('.peel'); if (b) addPlay(b.dataset.add, b, DBX.armed ? DBX.armed.chainPath : []); });
}
const stageXY = e => { const r = stage.getBoundingClientRect(), k = K(); return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
/* a lifted copy of a sheet sticker, in stage space (canvases copied over: cloneNode leaves them blank) */
function flyFrom(btn) {
  const src = btn.querySelector('.st'), fly = src.cloneNode(true), a = src.querySelectorAll('canvas'), b = fly.querySelectorAll('canvas');
  b.forEach((c, i) => c.getContext('2d').drawImage(a[i], 0, 0));
  fly.querySelectorAll('.st-flap').forEach(f => f.remove());
  const r = src.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = K();
  fly.classList.add('fly'); fly.style.left = ((r.left + r.width / 2 - sr.left) / k) + 'px'; fly.style.top = ((r.top + r.height / 2 - sr.top) / k) + 'px';
  BX.appendChild(fly); return fly;
}

/* ---------- the drive on the field ---------- */
function spotsOf(c) {
  /* the open spots: the tip of every chain, and while a sticker is held, a counter and a fallback spot by every call */
  const S = c.addSlots.map(a => ({ chainPath: a.chainPath, x: a.x, y: a.y, side: a.side, tip: true }));
  const want = DBX.drag || (DBX.armed && /left|right/.test(DBX.armed.chainPath[DBX.armed.chainPath.length - 1]));
  if (want) c.nodes.forEach(n => {
    const stepX = 2 * DB_HALFW + DB_GAP;
    /* one branch out each side at most while dragging: two out would sit on the yard numbers (click a branch to go further) */
    if (!n.hasL && (!DBX.drag || n.x - stepX >= -stepX * 1.5)) S.push({ chainPath: [...n.path, 'left'], x: n.x - stepX, y: n.y - DB_ROW, side: 'l' });
    if (!n.hasR && (!DBX.drag || n.x + stepX <= stepX * 1.5)) S.push({ chainPath: [...n.path, 'right'], x: n.x + stepX, y: n.y - DB_ROW, side: 'r' });
  });
  /* a spot that would sit on a call or on another spot is left out (the tips win) */
  const took = c.nodes.map(n => [n.x, n.y]);
  return S.filter(s => DBX.drag || s.tip || (DBX.armed && ckeyOf(DBX.armed.chainPath) === ckeyOf(s.chainPath)))
    .filter(s => { const hit = took.some(([x, y]) => Math.abs(x - s.x) < 2 * DB_HALFW && Math.abs(y - s.y) < DB_ROW * .8); if (!hit) took.push([s.x, s.y]); return !hit; });
}
function renderWeb(refit) {
  if (!BX || !DBX.drive) return;
  const d = DBX.drive, main = d.main, st = $('#wstage');
  const c = DBX.lay = layout(main, [], '', true);
  const turf = st.querySelector('.turf'), keep = new Set();
  c.nodes.forEach(n => { const k = keyOf(n.path); keep.add(k); const el = callSticker(n, k); el.classList.toggle('menu-open', DBX.menuKey === k); if (el.parentNode !== turf) { turf.appendChild(el); fitName(el); } });
  STK.forEach((s, k) => { if (!keep.has(k)) { s.el.remove(); STK.delete(k); } });
  /* the open spots, as dashed outlines on the turf */
  $$('.spot', turf).forEach(s => s.remove());
  DBX.spotList = spotsOf(c);
  DBX.spotList.forEach((s, i) => { const ck = ckeyOf(s.chainPath), armed = DBX.armed && ckeyOf(DBX.armed.chainPath) === ck;
    const word = !s.chainPath.length && !main.length ? 'FIRST CALL' : s.side === 'l' && !s.tip ? 'COUNTER' : s.side === 'r' && !s.tip ? 'FALLBACK' : 'NEXT CALL';
    turf.insertAdjacentHTML('afterbegin', `<button type="button" class="spot s-${s.side || 'm'}${armed ? ' armed' : ''}" data-i="${i}" data-chain="${ck}" style="width:${EW}px;height:${EH}px" data-help="${word}|Arms this spot: the next sticker you pick goes down here."><span>+ ${word}</span></button>`); });
  const a = DBX.armed, last = a && a.chainPath.length ? a.chainPath[a.chainPath.length - 1] : '';
  BX.querySelector('.cap').textContent = DBX.drag ? 'Let go over a spot to stick it down'
    : a ? (last === 'left' ? 'Adding a counter (if they bite): pick a sticker' : last === 'right' ? 'Adding a fallback (it stalled): pick a sticker' : 'Adding the next call: pick a sticker')
    : main.length ? 'Click a call to branch it. Drag the field to move, scroll to zoom.' : 'Peel a play off the sheet and stick it on the field.';
  BX.classList.toggle('armed', !!a); BX.classList.toggle('dragging', !!DBX.drag);
  if (F && (refit || !DBX.box)) { view(fitBox(), !DBX.box); board(); }
  place();
  if (DBX.fresh && F) { const k = DBX.fresh; DBX.fresh = null;
    /* off screen: the shot glides up to it first, then it comes down */
    const n = c.nodes.find(m => keyOf(m.path) === k), [X, Y] = yx(n.x, n.y), q = pr(X, Y);
    if (q[0] < 120 || q[0] > 1420 || q[1] < 260 || q[1] > 760) { view(fitBox(false, Y)); setTimeout(() => hero(k), 560); } else hero(k); }
}
/* lay every sticker, spot, line and menu onto the turf through the field's camera */
function place() {
  if (!F || !DBX.lay || !BX || BX.hidden) return;
  const c = DBX.lay, st = $('#wstage');
  c.nodes.forEach(n => { const s = STK.get(keyOf(n.path)); if (!s) return; const [X, Y] = yx(n.x, n.y); s.el.style.transform = quad(EW, EH, onTurf(X, Y)); });
  DBX.spots = [];
  $$('.spot', st).forEach(el => { const s = DBX.spotList[+el.dataset.i]; if (!s) return; const [X, Y] = yx(s.x, s.y);
    el.style.transform = quad(EW, EH, onTurf(X, Y)); const q = pr(X, Y); DBX.spots.push({ chainPath: s.chainPath, sx: q[0], sy: q[1] }); });
  /* the lines: painted on the turf, half a yard wide, the spine yellow, counters green, fallbacks blue */
  const seg = s => { const pts = []; const N = s.kind === 'L' ? 1 : 18;
    for (let i = 0; i <= N; i++) { const t = i / N, u = 1 - t;
      const x = s.kind === 'L' ? s.x1 + (s.x2 - s.x1) * t : u * u * u * s.x1 + 3 * u * u * t * s.c1x + 3 * u * t * t * s.c2x + t * t * t * s.x2;
      const y = s.kind === 'L' ? s.y1 + (s.y2 - s.y1) * t : u * u * u * s.y1 + 3 * u * u * t * s.c1y + 3 * u * t * t * s.c2y + t * t * t * s.y2;
      const [X, Y] = yx(x, y), q = pr(X, Y); pts.push(q); }
    return pts; };
  const svg = st.querySelector('.strands');
  let html = '';
  c.strands.forEach(s => { const pts = seg(s), mid = pts[Math.floor(pts.length / 2)], w = Math.max(5, .55 * mid[2]);
    const d_ = 'M' + pts.map(q => q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' L');
    html += `<path class="ts s-${s.cls || 'm'}${s.stub ? ' stub' : ''}" d="${d_}" stroke-width="${w.toFixed(1)}" data-to="${s.to || ''}"${s.stub ? ` stroke-dasharray="${(w * 1.4).toFixed(0)} ${(w * 1.8).toFixed(0)}"` : ''}/>`; });
  /* the ball on our 45, where the drive starts */
  const b = pr(F.FX, Y0), bw = 1.1 * b[2], bh = bw * .62 * .7;
  html += `<g class="ball" transform="translate(${b[0].toFixed(1)} ${b[1].toFixed(1)})"><ellipse rx="${bw.toFixed(1)}" ry="${bh.toFixed(1)}" fill="#7a4a26" stroke="#3a2012" stroke-width="2"/><path d="M${(-bw * .4).toFixed(1)} 0H${(bw * .4).toFixed(1)}" stroke="#f3ead2" stroke-width="3"/></g>`;
  svg.innerHTML = html;
  /* the open sticker's menu, flat on the screen under it so it always reads */
  const scr = st.querySelector('.scr'); scr.innerHTML = '';
  if (DBX.menuKey) { const n = c.nodes.find(m => keyOf(m.path) === DBX.menuKey);
    if (n) { const [X, Y] = yx(n.x, n.y), q = pr(X, Y - SH / 2 - .4), key = DBX.menuKey;
      scr.innerHTML = `<div class="tacts" style="left:${clamp(q[0], 330, 1170).toFixed(0)}px;top:${Math.min(q[1] + 8, 740).toFixed(0)}px"><button type="button" class="tact pos" data-act="left" data-key="${key}" data-help="+ COUNTER|If they bite: a call that branches off to the left.">+ COUNTER</button><button type="button" class="tact neg" data-act="right" data-key="${key}" data-help="+ FALLBACK|If it stalls: a call that branches off to the right.">+ FALLBACK</button><button type="button" class="tact" data-act="open" data-key="${key}">OPEN</button><button type="button" class="tact rm" data-act="rm" data-key="${key}">REMOVE</button></div>`; } }
}
function addPlay(id, fromEl, path) {
  const d = DBX.drive, ch = chainOf(d, path) || (() => { const p = path.slice(0, -1), side = path[path.length - 1]; const nd = nodeAt(d, p); nd[side] = nd[side] || []; return nd[side]; })();
  ch.push(node(id)); DBX.fresh = keyOf([...path, ch.length - 1]); DBX.from = fromEl ? fromEl.getBoundingClientRect() : null;
  DBX.armed = null; DBX.dirty = true; DBX.drag = null;
  renderWeb(); renderSide(); renderSheet();
}

/* ================= the hero moment: the sticker comes off the sheet and slaps down on the turf ================= */
function hero(key) {
  const s = STK.get(key); if (!s || RM()) return;
  const el = s.el, body = el.querySelector('.st.call'), f = DBX.from, n = DBX.lay.nodes.find(m => keyOf(m.path) === key);
  const [X, Y] = yx(n.x, n.y), q = pr(X, Y), k = K(), sr = stage.getBoundingClientRect();
  const line = BX.querySelector(`.strands path[data-to="${key}"]`);
  let delay = 0;
  if (f) {
    /* the flight: a flat copy leaves the sheet, arcs over the field and shrinks to the sticker's size on the turf */
    const tmp = document.createElement('div'); tmp.className = 'flycard'; tmp.innerHTML = callPrint(n.play, n.side);
    const x0 = (f.left + f.width / 2 - sr.left) / k, y0 = (f.top + f.height / 2 - sr.top) / k, sc = (SW * q[2]) / EW;
    tmp.style.left = x0 + 'px'; tmp.style.top = y0 + 'px'; BX.appendChild(tmp);
    tmp.animate([{ transform: 'translate(-50%,-50%) rotate(-6deg) scale(.72)', offset: 0 },
      { transform: `translate(calc(-50% + ${(q[0] - x0) * .5}px),calc(-50% + ${(q[1] - y0) * .5 - 140}px)) rotate(4deg) scale(${(.9 + sc) / 2 * 1.25})`, offset: .55 },
      { transform: `translate(calc(-50% + ${(q[0] - x0) * .96}px),calc(-50% + ${(q[1] - y0) * .96}px)) rotate(0deg) scale(${sc * 1.32})`, opacity: 1, offset: .88 },
      { transform: `translate(calc(-50% + ${q[0] - x0}px),calc(-50% + ${q[1] - y0}px)) rotate(0deg) scale(${sc * 1.3})`, opacity: 0, offset: 1 }],
      { duration: 460, easing: 'cubic-bezier(.4,0,.3,1)', fill: 'forwards' }).onfinish = () => tmp.remove();
    delay = 420;
  }
  /* the slap (the Vault sticker's own entrance): in big and turned, lands a touch small, settles; the shadow tightens */
  body.animate([{ transform: 'translate(-50%,-50%) rotate(calc(var(--tilt) - 8deg)) scale(1.35)', opacity: 0 },
    { transform: 'translate(-50%,-50%) rotate(var(--tilt)) scale(.97)', opacity: 1, offset: .6 },
    { transform: 'translate(-50%,-50%) rotate(var(--tilt)) scale(1)', opacity: 1 }], { duration: 420, delay, easing: 'cubic-bezier(.2,.9,.3,1.25)', fill: 'backwards' });
  $$('.st.num,.st.lbl', el).forEach((m, i) => m.animate([{ transform: 'translate(-50%,-50%) rotate(var(--tilt)) scale(1.6)', opacity: 0 }, { transform: 'translate(-50%,-50%) rotate(var(--tilt)) scale(1)', opacity: 1 }],
    { duration: 300, delay: delay + 300 + i * 90, easing: 'cubic-bezier(.2,.9,.3,1.3)', fill: 'backwards' }));
  const ring = document.createElement('i'); ring.className = 'dust'; el.appendChild(ring);
  ring.animate([{ transform: 'translate(-50%,-50%) scale(.7)', opacity: .8 }, { transform: 'translate(-50%,-50%) scale(1.35)', opacity: 0 }], { duration: 500, delay: delay + 200, easing: 'ease-out', fill: 'backwards' }).onfinish = () => ring.remove();
  if (line) { const L = line.getTotalLength(); line.style.strokeDasharray = L; line.animate([{ strokeDashoffset: L }, { strokeDashoffset: 0 }], { duration: 380, delay: Math.max(0, delay - 200), easing: 'cubic-bezier(.5,0,.2,1)', fill: 'backwards' }); }
}

/* ================= the ground (the rack) ================= */
async function groundIn() {
  const host = $('#ground');
  try {
    const { GroundStage } = await import('../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js');
    const raw = { name: 'Bulldogs', city: 'Mississippi State', short: 'MSU', league: 'College', logo: 'lg-msstate.png', primary: TEAM.primary, secondary: TEAM.secondary, accent: '#FFFFFF', pennantLogo: 'tone' };
    const t = await window.ground.prep(raw, '../../img/');
    await Promise.race([GroundStage.create(host, { ground: 'table', team: t, mode: 'backdrop', framing: 'menu', groundOpts: {},
      backdrop: { blur: 4, drift: .5, washAmount: .2, darken: .38, grain: .18, still: STATIC, pointerEl: stage } }), wait(9000)]);
  } catch (e) { console.error('ground', e && (e.stack || e.message)); }
}

/* ================= the board bar ================= */
const BUILT = 'A Up the field, round 2. Rack: the team table (grounds-r2), printed pocket bands (gameday-r3 header band) over script cards with a mini drive chart. Builder: the play breakdown field itself (Play Breakdown Test, the paper stadium and the printed Bulldogs field, its ?drive mode: no players, the builder moves its camera and lays the calls through the same projection), every call a vinyl sticker (Style Vault: The sticker, lib/sticker.js, rounded with the play art, a round number sticker, COUNTER and FALLBACK label stickers), the plays a sticker sheet with peel corners (paper-r1 Kisscut idea, the Vault stickers). Hero: a sticker leaves the sheet, arcs over the field and slaps down on the turf (the Vault sticker entrance), the painted line runs to it';
function bar() {
  $('#built').innerHTML = `<b>Built from:</b> ${esc(BUILT)}. The Attack It frame (taped BACK tab, the title on team tape, help after 1 second), Save to the rack and Script a drive as gameday-r3 main buttons, Mississippi State plays and art (Play Breakdown Test data.js, sk-cards.js), the wiring of scheme-database/scheme.js (pockets, scripts, the tree layout, the armed add, pan and zoom, Save).`;
  $('#openb').onclick = () => openBuilder(PLAN.drives.find(d => d.slot === 'twoMinute') || PLAN.drives[0], null);
  $('#reset').onclick = () => { PLAN = seedPlan(); save(); if (BX) closeBuilder(true); renderRack(); toast('Starter scripts back on the rack'); };
  $('#dl').onclick = async () => {
    const open = BX && !BX.hidden && F, out = document.createElement('canvas'); out.width = 1920; out.height = 1080; const g = out.getContext('2d');
    if (open) { const fc = F.snap(); if (fc) g.drawImage(fc, 0, 0, 1920, 1080); }
    /* the paper fibre texture does not survive the capture (it came out black): plain cream for the PNG. With the builder
       open the rack under it stays out, the field is drawn first from its own canvas */
    stage.classList.add('snapping');
    const top = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none', background: open ? 'transparent' : '' },
      filter: n => !(n.classList && (n.classList.contains('loadmsg') || n.classList.contains('fieldmsg'))) && n.tagName !== 'IFRAME' && !(open && (n.id === 'ui' || n.id === 'ground')) }).finally(() => stage.classList.remove('snapping'));
    g.drawImage(top, 0, 0);
    const blob = await new Promise(r => out.toBlob(r, 'image/png')), NAME = `drives-r2${open ? '-builder' : '-rack'}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
}

/* ================= boot ================= */
(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '500 40px Barlow', '600 40px Barlow', '400 40px "Permanent Marker"'].map(f => document.fonts.load(f).catch(() => {})));
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  const gp = groundIn();
  bar(); renderRack();
  if (STATIC) stage.classList.add('static');
  await gp;
  stage.classList.remove('loading');
  /* the builder and its field load behind the rack, so the first open is quick */
  if (!BX) { BX = builderShell(); wireBuilder(); fieldIn(); BX.hidden = true; }
  const o = Q.get('open'); if (o) openBuilder(o === 'new' ? null : PLAN.drives.find(d => d.id === o) || PLAN.drives[0], o === 'new' ? 'thirdLong' : null);
  if (Q.has('menu') && !BX.hidden) { DBX.menuKey = Q.get('menu'); renderWeb(); }
  if (Q.has('arm') && !BX.hidden) { DBX.armed = { chainPath: parse(Q.get('arm')) }; renderWeb(); renderSheet(); }
  window.__drv = { openBuilder, addPlay, DBX, renderWeb, place, view, get F() { return F; }, fieldReady: () => fieldReady };
  window.__ready = true;
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
