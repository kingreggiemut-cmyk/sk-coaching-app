/* hp.js: History & Personnel for the Rams Wide Zone (Los Angeles Rams, Sean McVay), copied from the Phenom Offense screen
   (round 1, his ask 2026-12-07) and pointed at the Rams data 2026-12-13. The 49ers desk's
   three pages (scheme-database/history-desk.js: what the offense is, the positions, the facts) with the same real
   content (hp-data.js), built three ways from the Style Vault:
     A The Desk         the team table, cream stock sheets, position stickers, the gameday-r3 folded stat sheet
     B The Poster Wall  the painted team wall, felt pennants, the gameday-r6 torn split poster, white tape rows
     C The Scout Board  the cork board, polaroids pinned up, ruled index cards, a string timeline
   Shared frame: the Attack It / Drives frame (taped BACK tab, the title on team tape), gameday-r3 kraft tape tabs for
   the three pages, help after a 1 second rest, Download PNG. ?v=a|b|c ?p=0|1|2 ?who=0..5 ?static */
const $ = s => document.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search);
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const STATIC = Q.has('static');
const V = /^[abc]$/.test(Q.get('v')) ? Q.get('v') : 'a';
/* in the Rams Wide Zone Site it runs with ?embed=1: no board bar, Back goes to the wall (the Drives pattern) */
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const stage = $('#stage'); stage.classList.add('v-' + V);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const wait = ms => new Promise(r => setTimeout(r, ms));
const hash = s => [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7);
const RM = () => STATIC || matchMedia('(prefers-reduced-motion: reduce)').matches;
const H = window.HP;

/* ================= the team, the plays ================= */
const TEAM = { key: 'rams', name: 'Rams', city: 'Los Angeles', short: 'LAR', league: 'NFL', logo: 'lg-rams.png',
  primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', pennantLogo: 'tone' };
const INK = TEAM.primary;
stage.style.setProperty('--team', INK); document.documentElement.style.setProperty('--team', INK);
const ctx = { team: TEAM, img: '../../img/', STATIC: true };
const I = window.INSTALL, PLAYS = Object.fromEntries(I.plays.map(p => [p.id, p]));
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const SG = window.skGeo({ plays: I.plays }, GEO, I.FORMS);
const artOf = id => { const p = PLAYS[id]; if (!p || !p.geo) return ''; let g = p.geo; if (p.fix && p.fix.length) g = SG.adjustGeo(g, p.fix); return window.drawCard(g); };
const nm = id => (PLAYS[id] || {}).name || id;
const formOf = id => (PLAYS[id] || {}).formation || '';
const LOGO = '../../img/lg-rams.png';
const GROUND_STAGE = '../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js', GROUND_PIC = 'ground-a.jpg';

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
function tearTapes(root) { $$('.tape-h', root).forEach((th, i) => { const h = th.offsetHeight, w = th.querySelector('.tw'), len = Math.ceil(th.dataset.len ? +th.dataset.len : w.offsetWidth), e = tornEnds(hash(w.textContent) + i, h);
  th.style.width = len + 'px'; th.querySelector('.t-tape').style.clipPath = tapePoly(e, len); th.querySelector('.t-fib').style.clipPath = tapePoly(e, len, true); }); }
const tape = (words, cls = '', col = '', len = 0) => `<span class="tape-h ${cls}"${col ? ` style="--tc:${col}"` : ''}${len ? ` data-len="${len}"` : ''}><i class="t-fib"></i><i class="t-tape"></i><span class="tw">${esc(words)}</span></span>`;

/* the light: every sticker its own spring, angle, place and drift (the Drives fix: never one light for the board) */
const shine = (el, k, mat = 'vinyl') => {
  const h = hash(k), r = i => ((Math.imul(h ^ (i * 0x9e3779b9), 2654435761) >>> 0) % 10000) / 10000;
  el.classList.add('g-' + ['band', 'soft', 'edge', 'satin', 'twin'][Math.floor(r(11) * 5)]);
  const k2 = (.35 + r(2) * 1.05) * (r(3) < .3 ? -1 : 1);
  const v = { '--ga': ((r(1) - .5) * 80).toFixed(1) + 'deg', '--gk': k2.toFixed(2), '--gp': ((r(4) - .5) * 30).toFixed(1) + '%', '--gw': (.6 + r(5) * .9).toFixed(2),
    '--gs': (.32 + r(6) * .35).toFixed(2), '--g2': (.08 + r(7) * .22).toFixed(2), '--gt': (5 + r(8) * 9).toFixed(1) + 's', '--gdl': (-r(9) * 14).toFixed(1) + 's', '--gy': (r(10) * .6 - .1).toFixed(2), '--go': (.2 + r(12) * .16).toFixed(2) };
  for (const p in v) el.style.setProperty(p, v[p]);
  if (window.KRShine) KRShine.add(el, { material: mat, seed: h });
};

/* ================= the frame: BACK, the title, the page tabs ================= */
const BACK = `<button type="button" id="back" data-help="BACK|Back to the Rams Wide Zone network."><i class="tape"></i><svg viewBox="0 0 32 32" aria-hidden="true"><path d="M19 7 10 16l9 9"/></svg>BACK</button>`;
const PAGES = ['offense', 'positions', 'facts'];
let PART = clamp(+(Q.get('part') || 0), 0, 2), PG = clamp(+(Q.get('p') || 0), 0, 2), WHO = clamp(+(Q.get('who') || 0), 0, 5), TABS = null, PANEL = null;
function frame() {
  return `${BACK}<div id="title"><div class="tc-card"><p class="tc-q">The Rams Wide Zone.</p><span class="tc-k">LOS ANGELES RAMS<i>·</i>SEAN MCVAY<i>·</i>MATTHEW STAFFORD</span></div>${tape('HISTORY & PERSONNEL', 'big')}</div>
    <div id="tabs"></div><div id="pg"></div>`;
}

/* ================= shared bits ================= */
const card = (id, cls = '') => `<div class="pcard ${cls}"><span class="art">${artOf(id)}</span><b>${esc(nm(id).toUpperCase())}</b><i>${esc(formOf(id).toUpperCase())}</i></div>`;
const calls = ids => `<div class="calls">${ids.map(id => `<span class="call" data-help="${esc(nm(id))}|${esc(formOf(id))}. In the install.">${esc(nm(id).toUpperCase())}</span>`).join('')}</div>`;
const posPick = () => $$('[data-who]').forEach(b => b.addEventListener('click', () => { if (+b.dataset.who === WHO) return; WHO = +b.dataset.who; page(true); }));
/* polaroid chins: a long play name shrinks to fit the chin (the marker line never runs off the photo) */
const capFit = root => $$('.pl-cap', root).forEach(c => { const pl = c.closest('.pl'), max = pl.offsetWidth * .86; let em = 10.5; c.style.fontSize = ''; while (c.scrollWidth > max && em > 5.5) { em -= .5; c.style.fontSize = em + 'em'; } });
const enter = (els, base = 0, step = 110, cls = 'in') => { if (RM()) return; els.forEach((el, i) => { el.style.animationDelay = (base + i * step) + 'ms'; el.classList.add(cls); }); };

/* ================= A: THE DESK ================= */
const A = {
  offense() {
    const O = H.offense, p = O.parts[PART];
    return `<div class="a-off"><div class="a-list">${O.parts.map((x, i) => `<button type="button" class="a-pk a-pt${i === PART ? ' on' : ''}" data-part="${i}" data-help="${esc(x.name.toUpperCase())}|${esc(x.why)}"><span class="hold"></span></button>`).join('')}</div>
      <section class="sheet a-say"><h4>${esc(O.head)}</h4><b>${esc(O.line)}</b><blockquote>"${esc(O.say)}"</blockquote></section>
      <section class="sheet a-main"><div class="txt"><h3>${esc(p.name.toUpperCase())}</h3><p class="why">${esc(p.why)}</p>
        <blockquote>"${esc(p.quote)}"</blockquote><p class="see"><b>WATCH FOR IT ON ${esc(nm(p.play).toUpperCase())}</b>${esc(p.see)}</p></div>
        <div class="ply">${card(p.play)}<h4>MORE CALLS THAT RUN IT</h4>${calls(p.calls.slice(1))}</div></section></div>`;
  },
  positions() {
    const L = H.positions.list, p = L[WHO];
    return `<div class="a-pos"><div class="a-list">${L.map((x, i) => `<button type="button" class="a-pk${i === WHO ? ' on' : ''}" data-who="${i}" data-help="${esc(x.pos.toUpperCase())}|${esc(x.name)}. ${esc(x.what)}"><span class="hold"></span></button>`).join('')}</div>
      <div class="a-panel" id="apanel"></div>
      <section class="sheet a-job"><h4>THE JOB IN THIS OFFENSE</h4><p class="what">${esc(p.what)}</p><ol>${p.job.map(([t, s]) => `<li><b>${esc(t)}.</b>${esc(s)}</li>`).join('')}</ol></section>
      <section class="sheet a-see"><h4>LIT UP ON</h4>${card(p.play)}<p class="see">${esc(p.on)}</p><h4>MORE CALLS TO WATCH</h4>${calls(p.calls.filter(c => c !== p.play))}</section></div>`;
  },
  facts() {
    const F = H.facts, S = F.split, max = Math.max(S.with.pts, S.without.pts);
    const bar = (s, col, i) => `<div class="a-bar"><div class="lab"><b>${esc(s.label.toUpperCase())}</b><span>${esc(s.rec)}</span><i>RECORD</i></div>
      <div class="len" style="width:${(s.pts / max * 900).toFixed(0)}px">${tape(s.ppg + ' A GAME', 'bt', col, Math.round(s.pts / max * 900))}</div><em>${s.pts} points in ${s.games} games</em></div>`;
    return `<div class="a-facts"><section class="sheet a-split"><h3>${esc(S.head.toUpperCase())}</h3>${bar(S.with, INK, 0)}${bar(S.without, '#c98400', 1)}<p class="note">${esc(S.note)}</p>
        <div class="nums">${F.nums.map(([n, l]) => `<p><b>${esc(n)}</b>${esc(l)}</p>`).join('')}</div></section>
      <section class="a-path">${F.path.map(([y, t, s], i) => `<article class="stub" style="rotate:${[-.8, .5, -.3, .7, -.5, .4][i]}deg"><b>${esc(y)}</b><div><h4>${esc(t.toUpperCase())}</h4><p>${esc(s)}</p></div></article>`).join('')}</section></div>`;
  },
  after(pg) {
    const P = $('#pg');
    if (pg === 0) {
      $$('.a-pt', P).forEach((b, i) => { const x = H.offense.parts[i];
        const st = sticker(`<div class="psk"><b>${i + 1}</b><span>${esc(x.short)}</span></div>`, { shape: 'rounded', finish: 'vinyl', size: 310, h: 96, radius: 16, border: 7, tilt: [-1.5, 1, -.6][i], x: 155, y: 48 });
        b.querySelector('.hold').appendChild(st); shine(st, 'apt' + i);
        b.addEventListener('click', () => { if (PART === i) return; PART = i; page(); }); });
      enter([$('.a-main', P)], 60, 0);
    }
    if (pg === 1) {
      $$('.a-pk', P).forEach((b, i) => { const x = H.positions.list[i];
        const s = sticker(`<div class="psk"><b>${esc(x.ab)}</b><span>${esc(x.name.toUpperCase())}</span></div>`, { shape: 'rounded', finish: 'vinyl', size: 310, h: 96, radius: 16, border: 7, tilt: [-1.5, 1, -.6, 1.4, -1, .8][i], x: 155, y: 48 });
        b.querySelector('.hold').appendChild(s); shine(s, 'apk' + i); });
      const p = H.positions.list[WHO], [first, ...rest] = p.name.split(' ');
      if (PANEL) PANEL.destroy && PANEL.destroy();
      PANEL = GD.kit.panel($('#apanel'), Object.assign({}, ctx, { STATIC: RM() }), { first: p.pos === 'The line' ? 'The' : first, last: p.pos === 'The line' ? 'Line' : rest.join(' '),
        line: `${p.pos}${p.yr ? ', ' + p.yr : ''}`, season: p.src, stats: p.facts.map(([v, k]) => ({ k, v })), width: 1000 });
      enter([$('.a-job', P), $('.a-see', P)], 520, 120);
    }
    if (pg === 2) { tearTapes(P); enter($$('.a-bar', P), 200, 260, 'grow'); enter($$('.stub', P), 120, 90); }
  },
};

/* ================= B: THE POSTER WALL ================= */
const B = {
  offense() {
    const P = H.offense.parts, p = P[PART];
    return `<div class="b-off"><div class="b-pens">${P.map((x, i) => `<button type="button" class="b-pen${i === PART ? ' on' : ''}" data-part="${i}" data-help="${esc(x.name.toUpperCase())}|${esc(x.why)}"></button>`).join('')}</div>
      <section class="b-poster"><div><h3>${esc(p.name.toUpperCase())}</h3><p class="why">${esc(p.why)}</p><blockquote>"${esc(p.quote)}"</blockquote><p class="see"><b>WATCH FOR IT ON ${esc(nm(p.play).toUpperCase())}</b>${esc(p.see)}</p></div>
        <div>${card(p.play)}${calls(p.calls.slice(1))}</div></section></div>`;
  },
  positions() {
    const L = H.positions.list, p = L[WHO];
    return `<div class="b-pos"><div class="b-row">${L.map((x, i) => `<button type="button" class="b-pk${i === WHO ? ' on' : ''}" data-who="${i}" data-help="${esc(x.pos.toUpperCase())}|${esc(x.name)}."><span class="hold"></span></button>`).join('')}</div>
      <section class="b-card"><div class="nm">${tape(p.name.toUpperCase(), 'bn')}</div><p class="sub">${esc(p.pos.toUpperCase())}${p.yr ? ' · ' + esc(p.yr.toUpperCase()) : ''} · ${esc(p.src.toUpperCase())}</p>
        <div class="nums">${p.facts.map(([n, l]) => `<p><b>${esc(n)}</b>${esc(l)}</p>`).join('')}</div>
        <p class="what">${esc(p.what)}</p>
        <ol>${p.job.map(([t, s], i) => `<li style="rotate:${[-.5, .4, -.3][i]}deg"><b>${esc(t.toUpperCase())}</b> ${esc(s)}</li>`).join('')}</ol></section>
      <section class="b-see"><h4>ON ${esc(nm(p.play).toUpperCase())}</h4>${card(p.play)}<p class="see">${esc(p.on)}</p>${calls(p.calls)}</section></div>`;
  },
  facts() {
    const F = H.facts;
    return `<div class="b-facts"><div class="vs" id="bvs"></div><p class="b-note">${esc(F.split.note)}</p>
      <section class="b-path">${F.path.map(([y, t, s], i) => `<article style="rotate:${[-.5, .4, -.3, .6, -.4, .3][i]}deg"><b>${esc(y)}</b><div><h4>${esc(t.toUpperCase())}</h4><p>${esc(s)}</p></div></article>`).join('')}</section></div>`;
  },
  after(pg) {
    const P = $('#pg');
    if (pg === 0) {
      $$('.b-pen', P).forEach((h, i) => { const p = H.offense.parts[i];
        h.innerHTML = pennant(Object.assign({}, TEAM, PEN), { style: 'big', text: p.short, sub: `0${i + 1}`, size: 440, pin: 'pins', seed: 11 + i * 7 });
        h.addEventListener('click', () => { if (PART === i) return; PART = i; page(); }); });
      if (!B.seen) { enter($$('.b-pen', P), 60, 160, 'swing'); B.seen = 1; } enter([$('.b-poster', P)], 260, 0);
    }
    if (pg === 1) {
      $$('.b-pk', P).forEach((b, i) => { const x = H.positions.list[i], on = i === WHO;
        const s = sticker(`<div class="bsk"><b>${esc(x.ab)}</b></div>`, { shape: 'circle', finish: 'vinyl', size: 170, border: 9, tilt: [-6, 4, -3, 5, -4, 3][i], x: 85, y: 85 });
        b.querySelector('.hold').appendChild(s); shine(s, 'bpk' + i); if (on && !RM()) s.classList.add('slap'); });
      tearTapes(P); enter([$('.b-card', P), $('.b-see', P)], 200, 140);
    }
    if (pg === 2) {
      const S = H.facts.split, D = { league: 'The Rams', week: `${S.with.label} and ${S.without.label}`, day: 'regular seasons', date: 'points a game', meta2: `${S.with.ppg} in ${S.with.label}, ${S.without.ppg} in ${S.without.label}`,
        away: 'with', home: 'without', side: { with: { record: S.with.rec, pts: String(S.with.pts) }, without: { record: S.without.rec, pts: String(S.without.pts) } },
        cols: [['Record', s => s.record], ['Points', s => s.pts]], line: { fav: 'with', spread: '' }, final: { with: S.with.ppg, without: S.without.ppg }, stampWord: 'PPG' };
      window.VS_DATA = { pick: () => D };
      const teams = { with: Object.assign({}, TEAM, { key: 'with', name: S.with.label, short: S.with.label }), without: Object.assign({}, TEAM, { key: 'without', name: S.without.label, short: S.without.label, primary: '#FFA300', secondary: '#003594' }) };
      GD.vsOpts.find(o => o.letter === 'C').mount($('#bvs'), Object.assign({}, ctx, { teams, STATIC: RM() }));
      enter($$('.b-path article', P), 900, 90);
    }
  },
};
const PEN = { logoSrc: LOGO, logoAR: 1 };

/* ================= C: THE SCOUT BOARD ================= */
const C = {
  offense() {
    return `<div class="c-off">${H.offense.parts.map((p, i) => `<section class="c-part"><div class="ph" data-i="${i}"></div>
        <div class="idx" style="rotate:${[.8, -.6, .5][i]}deg"><h3>${esc(p.name.toUpperCase())}</h3><p>${esc(p.why)}</p><blockquote>"${esc(p.quote)}"</blockquote><p class="see">${esc(p.see)}</p>${calls(p.calls.slice(1))}</div></section>`).join('')}</div>`;
  },
  positions() {
    const L = H.positions.list, p = L[WHO];
    return `<div class="c-pos"><div class="c-row">${L.map((x, i) => `<button type="button" class="c-pk${i === WHO ? ' on' : ''}" data-who="${i}" data-help="${esc(x.pos.toUpperCase())}|${esc(x.name)}."></button>`).join('')}</div>
      <section class="idx c-job" style="rotate:-.5deg"><h3>${esc(p.name.toUpperCase())}</h3><p class="sub">${esc(p.pos.toUpperCase())} · ${esc(p.src.toUpperCase())}</p>
        <div class="nums">${p.facts.map(([n, l]) => `<p><b>${esc(n)}</b>${esc(l)}</p>`).join('')}</div>
        <p class="what">${esc(p.what)}</p><ol>${p.job.map(([t, s]) => `<li><b>${esc(t)}.</b> ${esc(s)}</li>`).join('')}<li class="on"><b>On ${esc(nm(p.play))}:</b> ${esc(p.on)}</li></ol></section>
      <section class="idx c-calls" style="rotate:1.2deg"><h4>THE CALLS TO WATCH</h4>${calls(p.calls)}</section><div class="c-play" id="cplay"></div></div>`;
  },
  facts() {
    const F = H.facts, S = F.split;
    const side = (s, cls) => `<section class="idx c-sp ${cls}"><h4>${esc(s.label.toUpperCase())}</h4><b class="big">${esc(s.ppg)}</b><p>POINTS A GAME</p><span class="stamp">${esc(s.rec)}</span></section>`;
    return `<div class="c-facts"><div class="c-split"><h3 class="hand">${esc(S.head)}</h3>${side(S.with, 'w')}${side(S.without, 'o')}<p class="note">${esc(S.note)}</p></div>
      <svg class="c-string" viewBox="0 0 1100 760" aria-hidden="true"></svg>
      <section class="c-path">${F.path.map(([y, t, s], i) => `<article class="idx" style="left:${[0, 372, 744, 0, 372, 744][i]}px;top:${[0, 24, 6, 380, 404, 372][i]}px;rotate:${[-1.5, 1.2, -.8, 1, -1.2, .9][i]}deg"><i class="pin"></i><b>${esc(y)}</b><h4>${esc(t.toUpperCase())}</h4><p>${esc(s)}</p></article>`).join('')}</section></div>`;
  },
  after(pg) {
    const P = $('#pg');
    if (pg === 0) {
      $$('.c-part .ph', P).forEach((h, i) => { const p = H.offense.parts[i];
        const el = polaroid({ content: `<div class="cart">${artOf(p.play)}</div>`, caption: nm(p.play), tilt: [-3, 2, -1.5][i], hold: 'pin', width: 206, seed: 30 + i });
        h.appendChild(el); });
      polaroid.attach(stage); capFit(P); enter($$('.c-part', P), 80, 150);
    }
    if (pg === 1) {
      $$('.c-pk', P).forEach((b, i) => { const x = H.positions.list[i];
        b.appendChild(polaroid({ content: `<div class="cpos"><img src="${LOGO}" alt=""><b>${esc(x.ab)}</b></div>`, caption: x.name, tilt: [-4, 3, -2, 4, -3, 2][i], hold: i === WHO ? 'tape' : 'pin', width: 200, seed: 50 + i })); });
      const p = H.positions.list[WHO];
      $('#cplay').appendChild(polaroid({ content: `<div class="cart">${artOf(p.play)}</div>`, caption: nm(p.play), tilt: 2.5, hold: 'clip', width: 440, seed: 70 + WHO }));
      polaroid.attach(stage); capFit(P); enter([$('.c-job', P), $('#cplay', P)], 260, 140);
    }
    if (pg === 2) {
      /* the string: pin to pin, in order, a little slack in every run */
      const pins = $$('.c-path article', P).map(a => [a.offsetLeft + 170, a.offsetTop + 18]);
      $('.c-string', P).innerHTML = pins.slice(1).map((q, i) => { const p = pins[i], mx = (p[0] + q[0]) / 2, my = Math.max(p[1], q[1]) + 40;
        return `<path d="M${p[0]} ${p[1]} Q${mx} ${my} ${q[0]} ${q[1]}"/>`; }).join('');
      enter($$('.c-path article', P), 100, 120); enter($$('.c-sp', P), 700, 200, 'stampin');
    }
  },
};

/* ================= the page ================= */
const OPT = { a: A, b: B, c: C }[V];
function page(keepTabs) {
  helpOff();
  const P = $('#pg'); P.className = `pg pg-${V} p${PG}`;
  P.innerHTML = OPT[PAGES[PG]]();
  OPT.after(PG); posPick();
}
function render() {
  const ui = $('#ui'); ui.innerHTML = frame(); tearTapes(ui);
  TABS = GD.kit.tabs($('#tabs'), Object.assign({}, ctx, { STATIC: RM() }), { label: 'History and Personnel pages', current: PAGES[PG],
    items: [{ k: 'offense', n: H.offense.tab, tip: 'What the offense is: the three ideas and the calls that run them.' }, { k: 'positions', n: H.positions.tab, tip: 'Every position the plays use, who plays it and the job.' }, { k: 'facts', n: H.facts.tab, tip: 'The numbers, and where the offense comes from.' }],
    onChange: k => { PG = PAGES.indexOf(k); page(); } });
  $('#back').onclick = () => { if (NETW) NETW.location.hash = ''; else toast('Back to the Rams Wide Zone network'); };
  page();
}

/* ================= the ground (lib/grounds, ground-stage) ================= */
async function groundIn() {
  const host = $('#ground');
  /* the same ground baked to a picture under the live one: the published board has no ground engine (the Pack Rack lesson) */
  host.style.background = `#1b130e url(${GROUND_PIC}) center/cover no-repeat`;
  try {
    const { GroundStage } = await import(GROUND_STAGE);
    const t = await window.ground.prep(Object.assign({}, TEAM), '../../img/');
    const g = { a: 'table', b: 'wall', c: 'cork' }[V];
    await Promise.race([GroundStage.create(host, { ground: g, team: t, mode: 'backdrop', framing: 'menu', groundOpts: {},
      backdrop: { blur: V === 'c' ? 1.5 : 4, drift: .5, washAmount: .2, darken: V === 'c' ? .18 : .38, grain: .18, still: STATIC, pointerEl: stage } }), wait(9000)]);
  } catch (e) { console.error('ground', e && (e.stack || e.message)); }
}

/* ================= the PNG export (the gameday-r2 shell fix) =================
   html-to-image draws SVG noise backgrounds (the kraft tape, paper tooth) as solid black. For the export only, every
   noise tile in the page's <style> tags and inline styles is swapped for the same tile drawn to a PNG, then swapped back. */
const NOISE = /url\("data:image\/svg\+xml;utf8,<svg[^"]*?feTurbulence[^"]*?<\/svg>"\)/g, PNGS = new Map();
function rasterTile(u) {
  if (PNGS.has(u)) return PNGS.get(u);
  const p = new Promise(res => {
    const src = u.slice(5, -2), svg = src.slice(src.indexOf(',') + 1).replace(/%23/g, '#');
    const w = +(/width='(\d+)'/.exec(svg) || [0, 200])[1], h = +(/height='(\d+)'/.exec(svg) || [0, 200])[1];
    const img = new Image();
    img.onload = () => { try { const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(img, 0, 0); res(`url(${c.toDataURL()})`); } catch (e) { res(u); } };
    img.onerror = () => res(u);
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  });
  PNGS.set(u, p); return p;
}
async function swapNoise() {
  const undo = [], nodes = [...document.querySelectorAll('style')].map(n => [n, 'text'])
    .concat([...stage.querySelectorAll('[style*="feTurbulence"]')].map(n => [n, 'attr']));
  for (const [n, kind] of nodes) {
    const was = kind === 'text' ? n.textContent : n.getAttribute('style');
    if (!was) continue;
    const hits = [...new Set(was.match(NOISE) || [])]; if (!hits.length) continue;
    let now = was; for (const u of hits) now = now.split(u).join(await rasterTile(u));
    if (kind === 'text') n.textContent = now; else n.setAttribute('style', now);
    undo.push(() => kind === 'text' ? (n.textContent = was) : n.setAttribute('style', was));
  }
  return () => undo.forEach(f => f());
}

/* ================= the board bar ================= */
const BUILT = {
  a: 'A The Desk. Ground: the team table (grounds-r2 table, blurred). Pages: gameday-r3 kraft tape tabs. Offense: three numbered die cut vinyl stickers (lib/sticker.js) pick the idea, the same picker as the positions page; the idea fills one cream stock sheet with the play card large (sk-cards.js) and the calls as rack stickers. Positions: six die cut vinyl name stickers (lib/sticker.js) as the picker, the gameday-r3 folded stat sheet (panel.js) as the hero that unfolds and prints the numbers, the job on a stock sheet and the player lit on our call. Facts: the 2018 and 2025 split as torn team tape bars at true length (527 against 518 points), the history as ticket stubs',
  b: 'B The Poster Wall. Ground: the painted team wall (grounds-r2 wall). Pages: gameday-r3 kraft tape tabs. Offense: three felt pennants (lib/pennant.js, big word) pinned up as the picker, the picked one swings forward and its idea fills one big poster with the play card large. Positions: six round die cut vinyl stickers (lib/sticker.js), the picked one slaps in bigger; the name on torn team tape, the job on rows. Facts: the gameday-r6 torn split poster (vs-c.js, his approved VS, content hooks only) as the hero: 2018 against 2025, the points a game printed huge, the PPG stamp; the history on white tape strips',
  c: 'C The Scout Board. Ground: the cork board (grounds-r2 cork, lib/cork.js). Pages: gameday-r3 kraft tape tabs. Offense: three polaroids (lib/polaroid.js) of the play cards pinned over ruled index cards. Positions: six polaroids with the position on team ink, the picked one taped and lifted while the rest dim (hp-spot Lift), an index card with the job, the play as a clipped polaroid. Facts: two index cards rubber stamped with the records, the history as six pinned index cards joined by red string',
}[V];
function bar() {
  $('#built').innerHTML = `<b>Built from:</b> ${esc(BUILT)}. Shared: the Attack It and Drives frame (taped BACK tab, title on team tape), help after 1 second, the 49ers desk's three pages (history-desk.js), Rams plays and art (Rams Play Breakdown data.js, sk-cards.js), every number from the Rams research sheet and the sources in hp-data.js.`;
  $$('#bar [data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === V); b.onclick = () => { const q = new URLSearchParams(location.search); q.set('v', b.dataset.v); location.search = q; }; });
  $('#replay').onclick = () => render();
  $('#dl').onclick = async () => {
    /* the Google fonts go in by hand (html-to-image cannot read a cross site sheet), the gameday-r2 export fix */
    if (bar.fonts == null) { try { const { GroundStage } = await import(GROUND_STAGE); bar.fonts = await GroundStage.U.fontCSS(); } catch (e) { bar.fonts = ''; } }
    stage.classList.add('snapping'); const unswap = await swapNoise();
    const top = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, fontEmbedCSS: bar.fonts || undefined,
      filter: n => !(n.classList && n.classList.contains('loadmsg')) }).finally(() => { unswap(); stage.classList.remove('snapping'); });
    const blob = await new Promise(r => top.toBlob(r, 'image/png')), NAME = `history-personnel-r1-${V}-${PAGES[PG]}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
}

/* ================= boot ================= */
(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '500 40px Barlow', '600 40px Barlow', '400 40px "Permanent Marker"', '400 100px "Bowlby One"'].map(f => document.fonts.load(f).catch(() => {})));
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  if (STATIC && window.KRShine) KRShine.still(true);
  const gp = groundIn();
  bar(); render();
  if (STATIC) stage.classList.add('static');
  await gp;
  stage.classList.remove('loading');
  window.__hp = { render, page, set p(v) { PG = v; render(); }, set who(v) { WHO = v; page(); } };
  window.__ready = true;
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
