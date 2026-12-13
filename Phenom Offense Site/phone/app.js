/* phone/app.js: the Phenom Offense Site and the Scheme Room on a phone (2026-12-08, his ask after the sk-phone-r1 rounds:
   "wire all this phone stuff into the local host"). Built from the approved prototype (Style Vault/kits/kr-ui/sk-phone-r1).
   On a phone the wall (net.js phoneWall) opens this page in its screen frame instead of the 1920 x 1080 screens, and the
   Scheme Room sends phones here (#room). It reads the site's own files, no copies:
     Play Breakdown Test/data.js (the install), data/sheet-data.js, data/attack-data.js, screens/hp/hp-data.js,
     Scheme Room/packs.js and pick-data.js, and the play card engine (Play Breakdown Test/engine/sk-cards.js, geo.js).
   The call sheet is the desktop's own saved sheet (localStorage 'sk-sheet-r2-' + SHEET.key, screens/sheet/sheet.js), so a
   sheet built on a phone is the sheet on the computer.
   img/ holds pictures baked from the real screens (the packs, the cards, the sign, the grounds, the story desk).
   Routes: install, set-KEY (a section), step-N, play-ID, plays, sheet, attack, atk-ID, room, room-KEY, hp, story, drives, drv-ID; "wall" goes back to the network. */
(function () {
'use strict';
const I = window.INSTALL, S = window.SHEET, A = window.ATTACK.threats, HP = window.HP, PK = window.PACKS, PICK = window.PICK;
const $ = s => document.querySelector(s);
const hx = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const PLAY = Object.fromEntries(I.plays.map(p => [p.id, p]));
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const G = skGeo({ plays: I.plays }, GEO, I.FORMS);
const geoOf = p => G.adjustGeo(p.geo, [].concat(p.fix || [], p.adjustOps || []).filter(Boolean));
const ICON = {
  back: '<svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>', next: '<svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>',
  full: '<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
  db: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 16c2-1 3-5 5-6s3 0 3 0"/></svg>',
  room: '<svg viewBox="0 0 24 24"><path d="M12 2v3M7 5h10l-1 16H8z"/><path d="M9 10h6"/></svg>',
  play: '<svg viewBox="0 0 24 24"><path d="M7 4l13 8-13 8z"/></svg>',
  tv: '<svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="12" rx="2"/><path d="M10 10l4 2-4 2z"/></svg>',
  sheet: '<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="1"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
};
const store = { get(k, d) { try { const v = JSON.parse(localStorage.getItem(k) || 'null'); return v == null ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} } };

/* ---------------- the install: each section's lead in and its plays (22 steps; the formations page is gone on phones, his call 12-08) ---------------- */
const STEPS = [];
I.sets.forEach((s, si) => { STEPS.push({ k: 'sec', s, si }); s.plays.forEach((id, pi) => STEPS.push({ k: 'play', id, s, si, pi })); });

/* ---------------- shell pieces ---------------- */
const app = $('#app'), scr = $('#scr'), tb = $('#tb'), bb = $('#bb'), ground = $('#ground');
let from = 'wall', ctx = null, tabPending = null, curPlay = null;
/* back to the network: inside the wall's screen frame the wall takes it back (its hash cleared, the screen shrinks into the
   TV); opened on its own (the Scheme Room on a phone) it goes to the wall page */
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const EMBED = !!NETW;
function toNetwork() { if (EMBED) NETW.location.hash = ''; else location.href = '../index.html'; }
const DB = '../../scheme-database/index.html?view=books';
function toast(t, ms = 2200) { const el = $('#toast'); el.textContent = t; el.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => el.classList.remove('on'), ms); }
const FS_OK = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
function goFull() { const d = document; try { if (d.fullscreenElement) d.exitFullscreen(); else (d.documentElement.requestFullscreen || d.documentElement.webkitRequestFullscreen).call(d.documentElement).catch(() => toast('Full screen is blocked in this preview')); } catch (e) { toast('Full screen is blocked in this preview'); } }
const fsBtn = () => FS_OK ? `<button class="fs" data-act="full" aria-label="Full screen"><i>${ICON.full}</i></button>` : '';
function top(back, label, right) { tb.hidden = false; tb.innerHTML = (back ? `<button class="bk" data-go="${back}">${ICON.back}${hx(label)}</button>` : '') + `<span class="sp"></span>${right || fsBtn()}`; }
function counter(n) { return `<div class="cnt"><button data-go="${n > 1 ? 'step-' + (n - 1) : ''}" ${n > 1 ? '' : 'disabled'} aria-label="Back a step">${ICON.back}</button><span><b>${n}</b>OF ${STEPS.length}</span><button data-go="${n < STEPS.length ? 'step-' + (n + 1) : ''}" ${n < STEPS.length ? '' : 'disabled'} aria-label="Next step">${ICON.next}</button></div>`; }
function bottom(html) { bb.innerHTML = html || ''; }
function sheet(html) { const s = $('#sheet'); s.innerHTML = `<div class="bd" data-act="close"></div><div class="pn">${html}</div>`; s.classList.add('on'); }
function closeSheet() { $('#sheet').classList.remove('on'); }

/* ---------------- the play card: sk-cards.js drawCard, the read's players ringed, the rest dimmed ---------------- */
function fieldHTML(p, cls = '') { return `<div class="fld ${cls}" data-pid="${p.id}"></div>`; }
function paintField(el, p, o = {}) {
  const g = geoOf(p); el.innerHTML = drawCard(g) + (o.run ? `<button class="run" data-act="run">${ICON.play}RUN IT</button>` : '');
  const svg = el.querySelector('svg'); if (!svg) return;
  const ring = (o.ring || []).filter(k => typeof k === 'string'), idx = ring.map(k => g.men.findIndex(m => m._k === k)).filter(i => i >= 0);
  if (idx.length && o.dim) svg.querySelectorAll('.rte').forEach(r => { if (!idx.includes(+r.dataset.i)) { r.classList.add('dim'); const a = r.nextElementSibling; if (a && a.classList.contains('rar')) a.classList.add('dim'); } });
  let add = '';
  idx.forEach((i, n) => { const m = g.men[i], X = px(m.x), Y = py(m.y); add += `<circle class="ring p" cx="${X}" cy="${Y}" r="14"/>`;
    if (n === 0 && o.word) add += `<text class="word" x="${X + (m.x > 8 ? -18 : 18)}" y="${Y - 20}" text-anchor="${m.x > 8 ? 'end' : 'start'}">${hx(o.word)}</text>`; });
  (o.words || []).forEach(w => { const m = g.men.find(q => q._k === w.man); if (!m) return; const X = px(m.x), Y = py(m.y), r = m.x > 8;
    add += `<text class="word" x="${X + (r ? -14 : 14)}" y="${Y - 16}" text-anchor="${r ? 'end' : 'start'}">${hx(w.word)}</text>`; });
  svg.insertAdjacentHTML('beforeend', add);
}
function paintAll(root = scr) { root.querySelectorAll('.fld[data-pid]:empty').forEach(el => paintField(el, PLAY[el.dataset.pid])); }

/* the ticket: ADMIT ONE, the next step's name, START */
function ticket(stub, sub, name, go) { return `<button class="tix" data-go="${go}"><div class="st">${stub}</div><div class="mn"><div class="a">ADMIT ONE</div><div class="s">${hx(sub)}</div><div class="n">${hx(name)}</div><div class="go">START<i>${ICON.next}</i></div></div></button>`; }

/* ---------------- a section's lead in: his line, the "you know it is in when" checks, its plays, START ---------------- */
function vSection(n, st) {
  ground.className = ''; top('wall', 'NETWORK', counter(n));
  const s = st.s, first = PLAY[s.plays[0]];
  scr.innerHTML = `<h1 class="plate">${hx(s.name)}</h1><div class="strip">SECTION ${st.si + 1} OF ${I.sets.length} · ${s.plays.length} PLAYS</div>
    <div class="card" style="margin-top:16px"><div class="hd">${hx(s.eyebrow)}</div><div class="rd">${hx(s.line)}</div>
      <div class="kick" style="margin-top:14px">You know it is in when</div><ol class="checks">${s.game.checks.map(c => `<li>${hx(c)}</li>`).join('')}</ol></div>
    <div class="sec"><b>THE ${s.plays.length} PLAYS</b><i></i></div>
    <div class="strip2">${s.plays.map((id, i) => { const p = PLAY[id]; return `<button class="mini" data-go="step-${n + 1 + i}"><div class="k"><span>PLAY ${i + 1}</span><span>${hx((p.subtype === 'RPO' ? 'RPO' : p.type).toUpperCase())}</span></div>${fieldHTML(p)}<b>${hx(p.name)}</b><em>${hx(p.formation.toUpperCase())}</em></button>`; }).join('')}</div>
    ${ticket(`SECTION ${st.si + 1}<br>${hx(s.name.toUpperCase())}`, `PLAY 1 OF ${s.plays.length}`, first.name, 'step-' + (n + 1))}`;
  paintAll();
  bottom(`${n > 1 ? `<button class="btn lt" data-go="step-${n - 1}" aria-label="Back">${ICON.back}</button>` : ''}<button class="btn" data-go="step-${n + 1}">PLAY 1: ${hx(first.name.toUpperCase())}${ICON.next}</button>`);
}

/* ---------------- the play breakdown: the card on top, THE CALL / SETUP / READS as tabs under it, swipe between ---------------- */
function vPlay(p, n) {
  ground.className = ''; curPlay = p;
  const inInstall = !!n, tabs = [['call', 'CALL'], ['setup', 'SETUP']].concat(p.reads.map((r, i) => ['r' + i, '', i + 1])), tname = k => k === 'call' ? 'THE CALL' : k === 'setup' ? 'SETUP' : 'READ ' + (+k.slice(1) + 1);
  if (inInstall) top('step-' + (STEPS[n - 1].si != null ? STEPS.findIndex(x => x.k === 'sec' && x.si === STEPS[n - 1].si) + 1 : 1), 'SECTION', counter(n));
  else top(from, { plays: 'ALL PLAYS', attack: 'ATTACK IT', atk: 'ATTACK IT', hp: 'HISTORY', sheet: 'CALL SHEET', drives: 'DRIVES', drv: 'DRIVES', wall: 'NETWORK' }[from.split('-')[0]] || 'BACK');
  scr.innerHTML = `<div class="pp"><div class="lg"></div><div class="t"><div class="k">THE PHENOM OFFENSE</div><h1>${hx(p.name)}</h1><span class="f">${hx((p.libFamily + ' ' + p.formation).toUpperCase())}</span></div><button class="wb" data-act="film" aria-label="Watch the full breakdown"><i>${ICON.tv}</i><b>WATCH</b><small>BREAKDOWN</small></button></div>
    ${fieldHTML(p)}<div class="tabs" id="tabs">${tabs.slice(0, 2).map(([k, l]) => `<button data-tab="${k}">${l}</button>`).join('')}<div class="rg"><small>READS</small><div>${tabs.slice(2).map(([k, l, b]) => `<button class="n" data-tab="${k}" aria-label="Read ${b}">${b}</button>`).join('')}</div></div></div><div class="panel" id="panel"></div>`;
  const fld = scr.querySelector('.fld'), panel = $('#panel');
  let cur = tabPending || 'call'; tabPending = null;
  function show(k, dir) {
    cur = k; $('#tabs').querySelectorAll('button').forEach(b => b.classList.toggle('on', b.dataset.tab === k));
    let html = '', o = { run: 1 };
    if (k === 'call') { o.words = ((p.screen || {}).turf || {}).call || [];
      html = `<div class="kick">The call</div><div class="hd">When to call it</div><div class="rd">${hx(p.whenToUse)}</div>` + (p.screen && p.screen.pair ? `<div class="pair"><span>PAIR</span>${hx(p.screen.pair)}</div>` : '') +
        `<div class="acts"><button class="btn lt" data-act="addsheet" data-pid="${p.id}">${ICON.sheet}ADD TO CALL SHEET</button></div>`; }
    else if (k === 'setup') { const sh = (p.screen && p.screen.short) || [];
      o.ring = (sh[0] && sh[0].lit) || []; o.dim = 1;
      html = `<div class="kick">Set it up</div><div class="hd">The setup</div>` + (sh.length ? `<ol class="steps">${sh.map((x, i) => `<li><button class="${i ? '' : 'on'}" data-act="lit" data-i="${i}"><i>${i + 1}</i><span>${hx(x.t)}</span></button></li>`).join('')}</ol>` : `<div class="rd">Run it as it comes in the book, no changes.</div>`); }
    else { const i = +k.slice(1), r = p.reads[i], tag = ((p.screen || {}).tags || {})['r' + (i + 1)];
      o.ring = r.at; o.dim = 1; o.word = tag && tag.word;
      html = `<div class="rdk"><b>${i + 1}</b><div><div class="kick">Read ${i + 1} of ${p.reads.length}</div><div class="hd" style="margin:2px 0 0">${hx(r.label)}</div></div></div><div class="rd" style="margin-top:10px">${hx(r.text)}</div>`; }
    paintField(fld, p, o);
    const ks = tabs.map(t => t[0]), at = ks.indexOf(k), pv = ks[at - 1], nx = ks[at + 1];
    panel.innerHTML = `<div class="card" style="--dx:${dir < 0 ? -14 : 14}px">${html}<div class="tnav">${pv ? `<button data-tab="${pv}">${ICON.back}${tname(pv)}</button>` : '<span></span>'}${nx ? `<button data-tab="${nx}">${tname(nx)}${ICON.next}</button>` : '<span></span>'}</div></div>`;
    panel.querySelectorAll('.tnav button').forEach(b => b.onclick = () => show(b.dataset.tab, ks.indexOf(b.dataset.tab) - at));
    panel.querySelectorAll('[data-act="lit"]').forEach(b => b.onclick = () => { panel.querySelectorAll('[data-act="lit"]').forEach(x => x.classList.toggle('on', x === b)); paintField(fld, p, { run: 1, ring: p.screen.short[+b.dataset.i].lit || [], dim: 1 }); });
  }
  $('#tabs').onclick = e => { const b = e.target.closest('button'); if (!b) return; const ks = tabs.map(t => t[0]); show(b.dataset.tab, ks.indexOf(b.dataset.tab) - ks.indexOf(cur)); };
  swipe(panel, d => { const ks = tabs.map(t => t[0]), i = ks.indexOf(cur) + d; if (i >= 0 && i < ks.length) show(ks[i], d); });
  show(cur, 1);
  if (inInstall) { const nx = STEPS[n], lbl = !nx ? 'BACK TO THE NETWORK' : nx.k === 'sec' ? `NEXT SECTION: ${nx.s.name.toUpperCase()}` : `NEXT: ${PLAY[nx.id].name.toUpperCase()}`;
    bottom(`<button class="btn lt" data-go="step-${n - 1}" aria-label="Back">${ICON.back}</button><button class="btn" data-go="${nx ? 'step-' + (n + 1) : 'wall'}">${hx(lbl)}${ICON.next}</button>`); }
  else { const list = ctx && ctx.list || I.plays.map(x => x.id), j = list.indexOf(p.id), nx = list[(j + 1) % list.length];
    bottom(`<button class="btn" data-go="play-${nx}">NEXT PLAY: ${hx(PLAY[nx].name.toUpperCase())}${ICON.next}</button>`); }
}
function swipe(el, fn) { let x0 = 0, y0 = 0, on = false;
  el.addEventListener('pointerdown', e => { x0 = e.clientX; y0 = e.clientY; on = true; });
  el.addEventListener('pointerup', e => { if (!on) return; on = false; const dx = e.clientX - x0, dy = e.clientY - y0; if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.4) fn(dx < 0 ? 1 : -1); });
  el.addEventListener('pointercancel', () => on = false); }

/* ---------------- All Plays: formation chips, then the film in two columns ---------------- */
let playsF = 'ALL';
function vPlays() {
  ground.className = 'film'; top('wall', 'NETWORK');
  const forms = I.formations.map(f => f.name), list = I.plays.filter(p => playsF === 'ALL' || p.formation === playsF);
  scr.innerHTML = `<div class="clap"><h1>ALL PLAYS</h1><p>${I.plays.length} plays · the Phenom Offense</p></div>
    <div class="fchips">${['ALL'].concat(forms).map(f => `<button class="${f === playsF ? 'on' : ''}" data-f="${hx(f)}">${f === 'ALL' ? 'ALL' : hx(f.toUpperCase())}<i>${f === 'ALL' ? I.plays.length : I.plays.filter(p => p.formation === f).length}</i></button>`).join('')}</div>
    <div class="grid2">${list.map(p => `<button class="film" data-go="play-${p.id}">${fieldHTML(p)}<b>${hx(p.name)}</b><em>${hx(p.formation.toUpperCase())} · ${hx((p.subtype === 'RPO' ? 'RPO' : p.type).toUpperCase())}</em></button>`).join('')}</div>`;
  paintAll(); ctx = { list: list.map(p => p.id) };
  scr.querySelector('.fchips').onclick = e => { const b = e.target.closest('button'); if (b) { playsF = b.dataset.f; vPlays(); } };
  bottom('');
}

/* ---------------- the call sheet: one column of categories, a picker slides up from the bottom ---------------- */
const SCOL = { formations: '#5e2634', xfactor: '#5e2634', run: '#3d7a46', pass: '#2f5f8f', beatMan: '#b23a2e', beatZone: '#25786f', bombs: '#8a6106', thirdLong: '#6b4c9a', redZone: '#a8322b', constraints: '#7a5a3a' };
const STK = { goto: ['GO TO', '#d9a514', '★'], opener: ['OPENER', '#702e3e', '1ST'], hot: ['HOT', '#e2572b', 'HOT'], twomin: ['2 MIN', '#2a2d31', '2:00'] };   /* the desktop sheet's keys (sheet.js STK) */
const SKEY = 'sk-sheet-r2-' + S.key;
function sheetState() { const D = store.get(SKEY, {}) || {}, cat = {};
  S.sections.forEach(x => { if (x.kind === 'plays') cat[x.id] = (D[x.id] || []).slice(); });
  return { forms: D.formations || S.recommended.formations.slice(), x: D.xFactor && D.xFactor.play || null, cat, pairs: (D.constraints || []).slice(), stk: D.stickers || {}, tags: D.stickyTags || {} }; }
function saveSheet(st) { const D = { formations: st.forms, xFactor: st.x ? { player: S.recommended.xFactor.player, play: st.x } : null, constraints: st.pairs, stickyTags: st.tags || {}, stickers: st.stk };
  S.sections.forEach(x => { if (x.kind === 'plays') D[x.id] = st.cat[x.id] || []; }); store.set(SKEY, D); }
function vSheet() {
  ground.className = 'cork'; top('wall', 'NETWORK');
  const st = sheetState(), cnt = k => (st.cat[k] || []).length, total = Object.values(st.cat).reduce((a, l) => a + l.length, 0) + (st.x ? 1 : 0) + st.pairs.length;
  const T = [['RUN', 'run'], ['PASS', 'pass'], ['MAN', 'beatMan'], ['ZONE', 'beatZone'], ['TD', 'bombs'], ['3RD', 'thirdLong'], ['RZ', 'redZone']];
  const row = (id, k) => { const p = PLAY[id], sk = (st.stk[id] || []); return `<div class="crow"><button class="cn" data-act="callmenu" data-pid="${id}"><b>${hx(p.name)}</b><em>${hx(p.formation.toUpperCase())}</em></button><span class="stk">${sk.map(s => `<i style="background:${STK[s][1]}">${STK[s][2]}</i>`).join('')}</span><button class="x" data-act="rm" data-k="${k}" data-pid="${id}" aria-label="Take ${hx(p.name)} off">&times;</button></div>`; };
  const cats = S.sections.map(s => { const c = SCOL[s.id];
    if (s.kind === 'formations') return `<div class="card plain cat" style="--c:${c}"><div class="ch"><b>FORMATIONS</b><em>${st.forms.length} OF ${I.formations.length}</em></div><div class="info">${hx(s.info)}</div><div class="fpick">${I.formations.map(f => `<button class="${st.forms.includes(f.name) ? 'on' : ''}" data-act="form" data-f="${hx(f.name)}">${hx(f.name)}</button>`).join('')}</div></div>`;
    if (s.kind === 'xfactor') { const x = S.recommended.xFactor; return `<div class="card plain cat" style="--c:${c}"><div class="ch"><b>X-FACTOR</b><em>${st.x ? 1 : 0} OF 1</em></div><div class="xf"><div class="pol"><img src="../img/kamario-sm.webp" alt="Kamario Taylor"></div><div><div class="kick">${hx(x.player)}</div><div class="info">${hx(s.info)}</div></div></div>${st.x ? row(st.x, 'x') : `<button class="more" data-act="pick" data-k="xfactor">+ PICK HIS CALL</button>`}</div>`; }
    if (s.kind === 'constraints') return `<div class="card plain cat" style="--c:${c}"><div class="ch"><b>CONSTRAINTS</b><em>${st.pairs.length} OF ${s.n}</em></div><div class="info">${hx(s.info)}</div>${st.pairs.map(i => { const q = S.pairs[i]; return `<div class="crow"><div class="cn"><b>${hx(PLAY[q.base].name)} &rarr; ${hx(PLAY[q.off].name)}</b><em>THE BASE CALL, THEN THE ONE OFF IT</em></div><button class="x" data-act="rmpair" data-i="${i}" aria-label="Take the pair off">&times;</button></div>`; }).join('')}${st.pairs.length < s.n ? `<button class="more" data-act="pickpair">+ ${s.n - st.pairs.length} MORE</button>` : ''}</div>`;
    const l = st.cat[s.id] || []; return `<div class="card plain cat" style="--c:${c}"><div class="ch"><b>${hx(s.label)}</b><em>${l.length} OF ${s.n}</em></div><div class="info">${hx(s.info)}</div>${l.map(id => row(id, s.id)).join('')}${l.length < s.n ? `<button class="more" data-act="pick" data-k="${s.id}">+ ${s.n - l.length} MORE</button>` : ''}</div>`; }).join('');
  scr.innerHTML = `<div class="sh-h"><h1>BULLDOGS CALL SHEET</h1><p>THE MISSISSIPPI STATE PHENOM OFFENSE · ${total} ${total === 1 ? "CALL" : "CALLS"} ON IT</p></div>
    <div class="tally">${T.map(([l, k]) => `<span>${l}<b>${cnt(k)}</b></span>`).join('')}</div>
    <div class="shbtns"><button class="btn" data-act="rec">★ RECOMMENDED</button><button class="btn lt" data-act="clear">CLEAR</button></div>${cats}`;
  bottom('');
}
function sheetDo(act, d) {
  const st = sheetState(), save = () => { saveSheet(st); const y = scr.scrollTop; vSheet(); scr.scrollTop = y; };
  if (act === 'form') { const f = d.f; st.forms = st.forms.includes(f) ? st.forms.filter(x => x !== f) : st.forms.concat(f); save(); }
  else if (act === 'rm') { if (d.k === 'x') st.x = null; else st.cat[d.k] = (st.cat[d.k] || []).filter(x => x !== d.pid); save(); }
  else if (act === 'rmpair') { st.pairs = st.pairs.filter(i => i !== +d.i); save(); }
  else if (act === 'rec') { const R = S.recommended; st.forms = R.formations.slice(); st.x = R.xFactor.play; st.pairs = R.constraints.slice();
    S.sections.filter(s => s.kind === 'plays').forEach(s => st.cat[s.id] = (R[s.id] || []).slice(0, s.n)); save(); toast('His recommended sheet is on'); }
  else if (act === 'clear') { saveSheet({ forms: S.recommended.formations.slice(), x: null, cat: {}, pairs: [], stk: {} }); vSheet(); }
  else if (act === 'pick') { const k = d.k, sec = S.sections.find(s => s.id === k), rec = k === 'xfactor' ? [S.recommended.xFactor.play] : (S.recommended[k] || []), have = k === 'xfactor' ? [st.x] : (st.cat[k] || []);
    const ids = rec.concat((sec.options || I.plays.map(p => p.id)).filter(id => !rec.includes(id)));   // the section's own list (sheet.js options)
    sheet(`<div class="sub">${hx(sec.label)}</div><h3>Pick a call</h3>` + ids.map(id => `<button class="opt ${rec.includes(id) ? 'rec' : ''} ${have.includes(id) ? 'used' : ''}" data-act="add" data-k="${k}" data-pid="${id}"><b>${hx(PLAY[id].name)}</b><em>${hx(PLAY[id].formation.toUpperCase())}</em><span class="st">+</span></button>`).join('')); }
  else if (act === 'add') { const k = d.k; if (k === 'xfactor') st.x = d.pid; else { const l = st.cat[k] || [], sec = S.sections.find(s => s.id === k); if (!l.includes(d.pid) && l.length < sec.n) l.push(d.pid); st.cat[k] = l; } closeSheet(); save(); }
  else if (act === 'pickpair') sheet(`<div class="sub">CONSTRAINTS</div><h3>Pick a pair</h3>` + S.pairs.map((q, i) => `<button class="opt ${st.pairs.includes(i) ? 'used' : ''}" data-act="addpair" data-i="${i}"><b>${hx(PLAY[q.base].name)} &rarr; ${hx(PLAY[q.off].name)}</b><span class="st">+</span></button>`).join(''));
  else if (act === 'addpair') { if (!st.pairs.includes(+d.i)) st.pairs.push(+d.i); closeSheet(); save(); }
  else if (act === 'callmenu') { const id = d.pid, sk = st.stk[id] || [];
    sheet(`<div class="sub">${hx(PLAY[id].formation.toUpperCase())}</div><h3>${hx(PLAY[id].name)}</h3><div class="kick" style="margin-top:10px">Stickers, 2 a call</div><div class="stkbar">${Object.entries(STK).map(([k, s]) => `<button class="${sk.includes(k) ? 'on' : ''}" data-act="stk" data-s="${k}" data-pid="${id}"><i style="background:${s[1]}">${s[2]}</i>${s[0]}</button>`).join('')}</div>
      <div class="acts"><button class="btn" data-act="openplay" data-pid="${id}">OPEN THE PLAY${ICON.next}</button></div>`); }
  else if (act === 'stk') { const l = st.stk[d.pid] || []; st.stk[d.pid] = l.includes(d.s) ? l.filter(x => x !== d.s) : l.concat(d.s).slice(-2); saveSheet(st); sheetDo('callmenu', d); const y = scr.scrollTop; vSheet(); scr.scrollTop = y; }
}
function addToSheet(id) { const st = sheetState(), p = PLAY[id];
  const k = p.type === 'Run Game' ? 'run' : 'pass', sec = S.sections.find(s => s.id === k), l = st.cat[k] || [];
  if (l.includes(id)) return toast(`${p.name} is already on the call sheet`);
  if (l.length >= sec.n) return toast(`${sec.label} is full: ${sec.n} calls`);
  l.push(id); st.cat[k] = l; saveSheet(st); toast(`On the call sheet: ${sec.label}`); }

/* ---------------- Attack It: the questions first, then the answer cards with the call drawn above ---------------- */
function vAttack() {
  ground.className = ''; top('wall', 'NETWORK');
  const groups = [...new Set(A.map(t => t.group))]; let n = 0;
  scr.innerHTML = `<h1 class="plate">Attack it</h1><div class="strip">PICK WHAT THE DEFENSE IS DOING</div>` + groups.map(g => { const T = A.filter(t => t.group === g);
    return `<div class="card plain qg" style="padding:0"><div class="gh">${hx(g.toUpperCase())}<b>${T.length}</b></div>${T.map(t => `<a href="#atk-${t.id}"><i>${String(++n).padStart(2, '0')}</i><span>${hx(t.name)}</span>${ICON.next}</a>`).join('')}</div>`; }).join('');
  bottom('');
}
function vAtk(t) {
  ground.className = ''; top('attack', 'ATTACK IT');
  const i = A.indexOf(t), nx = A[(i + 1) % A.length];
  scr.innerHTML = `<h1 class="plate sm">${hx(t.name)}</h1><div class="qline">${hx(t.q)}<span>ATTACK IT · ${hx(t.group.toUpperCase())} · ${i + 1} OF ${A.length}</span></div>
    <div class="fld" id="afld" style="margin-top:14px"></div>
    ${t.answers.length > 1 ? `<div class="anav"><button data-act="ansgo" data-d="-1" aria-label="Last answer">${ICON.back}</button><div class="ddots" id="adots">${t.answers.map((a, j) => `<i class="${j ? '' : 'on'}"></i>`).join('')}</div><button data-act="ansgo" data-d="1" aria-label="Next answer">${ICON.next}</button></div>` : ''}
    <div class="ans" id="ans">${t.answers.map((a, j) => `<div class="card"><div class="ak"><small>ANSWER ${j + 1} OF ${t.answers.length}</small><b>${hx(a.label)}</b></div>
      <div class="nm">${hx(a.name)}</div><div class="chips" style="margin:8px 0 10px"><span class="chip ${a.kind === 'Pass' ? 'k1' : ''}">${hx(a.kind.toUpperCase())}</span><span class="chip">${hx(a.front.toUpperCase())}</span></div>
      <div class="rd">${hx(a.why)}</div><div class="setup"><span>SET IT UP</span><span class="rd" style="background:none;padding:0;font:16px/1.45 Barlow;letter-spacing:0">${hx(a.do)}</span></div>
      <div class="acts"><button class="btn" data-act="opencall" data-pid="${a.call}" data-read="${a.read}">OPEN THE CALL${ICON.next}</button></div></div>`).join('')}</div>
    ${t.avoid ? `<div class="avoid">${hx(t.avoid)}</div>` : ''}`;
  const ans = $('#ans'), fld = $('#afld'); let k = -1;
  const paint = j => { if (j === k) return; k = j; const a = t.answers[j], p = PLAY[a.call], r = p.reads[a.read - 1] || {};
    paintField(fld, p, { run: 1, ring: r.at, dim: 1, word: r.label }); const d = $('#adots'); if (d) d.querySelectorAll('i').forEach((x, q) => x.classList.toggle('on', q === j));
    scr.querySelectorAll('[data-act="ansgo"]').forEach(b => b.disabled = (+b.dataset.d < 0 ? j === 0 : j === t.answers.length - 1)); };
  scr.querySelectorAll('[data-act="ansgo"]').forEach(b => b.onclick = () => ans.scrollTo({ left: Math.max(0, k + +b.dataset.d) * (ans.firstElementChild.offsetWidth + 12), behavior: 'smooth' }));
  ans.addEventListener('scroll', () => paint(Math.round(ans.scrollLeft / (ans.firstElementChild.offsetWidth + 12))), { passive: true }); paint(0);
  bottom(`<button class="btn lt" data-go="atk-${A[(i - 1 + A.length) % A.length].id}" aria-label="Last question">${ICON.back}</button><button class="btn" data-go="atk-${nx.id}">NEXT: ${hx(nx.name.toUpperCase())}${ICON.next}</button>`);
}

/* ---------------- the Scheme Room: one big pack at a time on the rail, tear it, the cards as a swipe deck ---------------- */
let rackAt = PK.packs.findIndex(p => p.key === 'phenom');
const cardsOf = p => p.cards === 'PICK' ? PICK.schemes.map((c, i) => ({ name: c.school, sub: c.last, state: c.state, img: `img/card-phenom${i}.webp`, key: c.key })) : p.cards.map((c, i) => ({ name: c.name, state: c.state, img: `img/card-${p.key}${i}.webp`, key: c.key }));
function roomTop(back) { tb.hidden = false; tb.innerHTML = (back ? `<button class="bk" data-go="room">${ICON.back}THE RACK</button>` : '') + `<span class="sp"></span><button class="dbt" data-act="db"><i>${ICON.db}</i>DATABASE</button>${fsBtn()}`; }
function vRoom() {
  ground.className = 'room'; roomTop(false); scr.classList.add('flush');
  scr.innerHTML = `<img class="rm-sign" src="img/sign.webp" alt="College Football 27, The Scheme Room" style="width:100%;margin:0" width="1520" height="240">
    <div class="rack"><div class="rail"></div><div class="packs" id="packs">${PK.packs.map((p, i) => { const cs = cardsOf(p), n = cs.length, rd = cs.filter(c => c.state === 'ready').length;
      const st = rd === n ? (n === 1 ? 'INSTALL READY' : 'ALL INSTALL READY') : `${rd} READY, ${n - rd} COMING SOON`;
      return `<div class="sl"><div class="hook"></div><button class="pkb" data-pack="${i}" aria-label="Open ${hx(p.title)}"><img src="img/pack${i}.webp" alt="${hx(p.title)} pack"></button>
        <div class="ptag" style="--pc:${p.body};--pb:${p.band}"><div class="top"><b>${n}</b><span>${n === 1 ? 'SCHEME' : 'SCHEMES'}</span></div><div class="bot"><span class="pips">${cs.map(c => `<i class="${c.state === 'ready' ? 'r' : 's'}"></i>`).join('')}</span><em>${st}</em></div></div></div>`; }).join('')}</div></div>
    <div class="rdots" id="rdots">${PK.packs.map((p, i) => `<i class="${i === rackAt ? 'on' : ''}"></i>`).join('')}</div><div class="rmhint">SWIPE THE RACK · TAP A PACK TO TEAR IT</div>`;
  const packs = $('#packs'); requestAnimationFrame(() => { packs.scrollLeft = rackAt * packs.clientWidth; });
  packs.addEventListener('scroll', () => { rackAt = Math.round(packs.scrollLeft / packs.clientWidth); $('#rdots').querySelectorAll('i').forEach((d, i) => d.classList.toggle('on', i === rackAt)); }, { passive: true });
  packs.onclick = e => { const b = e.target.closest('.pkb'); if (!b) return; const i = +b.dataset.pack;
    if (i !== rackAt) { packs.scrollTo({ left: i * packs.clientWidth, behavior: 'smooth' }); return; }
    b.classList.add('tear'); setTimeout(() => { location.hash = 'room-' + PK.packs[i].key; }, 600); };
  bottom('');
}
function vRoomOpen(p) {
  ground.className = 'room'; roomTop(true); scr.classList.remove('flush');
  const cs = cardsOf(p), ph = p.cards === 'PICK', hero = Math.max(0, cs.findIndex(c => c.state === 'ready' && ph) >= 0 ? cs.findIndex(c => c.state === 'ready') : Math.floor((cs.length - 1) / 2));
  scr.innerHTML = `<div class="pick-h" style="margin-top:4px"><small>${hx(ph ? PICK.kicker : p.book)}</small><b>${hx(ph ? PICK.title : p.title)}</b>${ph ? `<p>${hx(PICK.line)}</p>` : ''}</div>
    <div class="cards" id="cards">${cs.map((c, i) => `<button class="cd ${c.state === 'ready' ? 'ready' : ''}" data-card="${i}"><img src="${c.img}" alt="${hx(c.name)}"><b>${hx(c.name)}</b><em>${c.state === 'ready' ? 'INSTALL READY' : 'COMING SOON'}</em></button>`).join('')}</div>
    ${cs.length > 1 ? `<div class="rdots" id="cdots">${cs.map((c, i) => `<i class="${i === hero ? 'on' : ''}"></i>`).join('')}</div>` : ''}<div class="rmhint">${cs.length > 1 ? 'SWIPE THE CARDS · ' : ''}TAP ONE TO OPEN ITS INSTALL</div>`;
  const row = $('#cards'), step = () => row.firstElementChild.offsetWidth + 6;
  requestAnimationFrame(() => { row.scrollLeft = hero * step(); });
  row.addEventListener('scroll', () => { const k = Math.round(row.scrollLeft / step()), d = $('#cdots'); if (d) d.querySelectorAll('i').forEach((x, i) => x.classList.toggle('on', i === k)); }, { passive: true });
  row.onclick = e => { const b = e.target.closest('.cd'); if (!b) return; const c = cs[+b.dataset.card];
    if (c.state !== 'ready') { b.classList.remove('shake'); void b.offsetWidth; b.classList.add('shake'); return; }
    b.classList.add('go'); setTimeout(() => { b.classList.remove('go'); if (c.key === 'msstate') toNetwork(); else if (!ph) (NETW || window).location.href = new URL(`../../scheme-database/scheme.html?key=${encodeURIComponent(c.key)}`, location.href).href; }, 340); };
  bottom('');
}

/* ---------------- Drives: the saved scripts, read only (his call 2026-12-08: a phone opens the saved drives; building one
   is on the computer, BUILD A DRIVE says so). The scripts are the Drives screen's own save (localStorage 'phenom-drives',
   screens/drives/drives.js), else its starter scripts (seedPlan there, the same three below). Each call keeps its counters
   (left) and fallbacks (right), branches inside branches flattened in order. ---------------- */
const DRIVE_SLOTS = { opening: ['Opening Drive', '#2e7d43'], redZone: ['Red Zone', '#c2554e'], thirdLong: ['3rd & Long', '#7a5cc2'], twoMinute: ['Two-Minute', '#1E54B7'], shortField: ['Short Field', '#b98a1c'] };
const dn = (play, left = [], right = []) => ({ play, left, right });
function drivePlan() {
  const P = store.get('phenom-drives', null);
  if (P && Array.isArray(P.drives) && P.drives.some(d => d.main && d.main.length)) return P;
  return { pockets: [], drives: [
    { id: 'dr-open', title: 'Opening Script', slot: 'opening', main: [dn('rpo-alert-power'), dn('pa-slot-cross'), dn('rpo-glance-post'), dn('empty-bubble-screen', [dn('empty-fk-bubble-post')])] },
    { id: 'dr-rz', title: 'Red Zone Script', slot: 'redZone', main: [dn('empty-bubble-screen', [dn('empty-bubble-spot')]), dn('duo'), dn('rpo-alert-qb-draw')] },
    { id: 'dr-2min', title: 'Two-Minute Script', slot: 'twoMinute', main: [dn('stick-z-comeback', [dn('strong-flood')]), dn('pa-choice-comebacks', [dn('pa-choice-vert-comebacks')]), dn('deep-choice', [], [dn('empty-bubble-spot')])] } ] };
}
const drivesOf = () => { const P = drivePlan(); return P.drives.filter(d => d.main && d.main.some(n => PLAY[n.play])).map(d => ({ ...d, main: d.main.filter(n => PLAY[n.play]) })); };
function slotOf(P, id) { if (DRIVE_SLOTS[id]) return DRIVE_SLOTS[id]; const q = (P.pockets || []).find(x => x.id === id); return q ? [q.label, q.c] : null; }
function branches(n) { const out = []; const walk = (k, kind) => { if (PLAY[k.play]) out.push({ kind, id: k.play }); (k.left || []).forEach(x => walk(x, 'COUNTER')); (k.right || []).forEach(x => walk(x, 'FALLBACK')); };
  (n.left || []).forEach(x => walk(x, 'COUNTER')); (n.right || []).forEach(x => walk(x, 'FALLBACK')); return out; }
const buildBtn = '<button class="btn lt" data-act="buildpc">BUILD A DRIVE</button>';
function vDrives() {
  ground.className = ''; top('wall', 'NETWORK');
  const P = drivePlan(), D = drivesOf();
  scr.innerHTML = `<h1 class="plate">Drives</h1><div class="strip">${D.length} ${D.length === 1 ? 'SCRIPT' : 'SCRIPTS'}</div>` + D.map(d => { const sl = slotOf(P, d.slot);
    return `<div class="card plain qg" style="padding:0"><a class="gh" href="#drv-${encodeURIComponent(d.id)}" style="text-transform:uppercase">${hx(d.title)}<b>${d.main.length}</b></a>${sl ? `<div class="dslot"><span class="chip" style="background:${sl[1]};color:#fff">${hx(sl[0].toUpperCase())}</span></div>` : ''}`
      + d.main.map((n, i) => { const br = branches(n); return `<a href="#drv-${encodeURIComponent(d.id)}"><i>${i + 1}</i><span>${hx(PLAY[n.play].name)}${br.length ? `<small class="dbr">${br.map(b => `${b.kind === 'COUNTER' ? 'Counter' : 'Fallback'}: ${hx(PLAY[b.id].name)}`).join(' · ')}</small>` : ''}</span>${ICON.next}</a>`; }).join('') + '</div>'; }).join('');
  bottom(buildBtn);
}
function vDrive(d) {
  ground.className = ''; top('drives', 'DRIVES');
  const P = drivePlan(), D = drivesOf(), i = D.findIndex(x => x.id === d.id), sl = slotOf(P, d.slot), nx = D[(i + 1) % D.length];
  scr.innerHTML = `<h1 class="plate sm">${hx(d.title)}</h1><div class="qline">${d.main.length} CALLS IN ORDER<span>DRIVES${sl ? ' · ' + hx(sl[0].toUpperCase()) : ''} · ${i + 1} OF ${D.length}</span></div>`
    + d.main.map((n, k) => { const p = PLAY[n.play], br = branches(n);
      return `<div class="card dcall"><div class="rdk"><b>${k + 1}</b><div><div class="kick">${hx(p.formation)}</div><div class="hd" style="margin:2px 0 0">${hx(p.name)}</div></div></div>${fieldHTML(p)}`
        + (br.length ? `<div class="chips" style="margin:10px 0 0">${br.map(b => `<button class="chip dbc" data-act="openplay" data-pid="${b.id}">${b.kind}: ${hx(PLAY[b.id].name.toUpperCase())}</button>`).join('')}</div>` : '')
        + `<div class="acts"><button class="btn" data-act="openplay" data-pid="${p.id}">OPEN THE CALL${ICON.next}</button></div></div>`; }).join('');
  paintAll();
  bottom(buildBtn + (D.length > 1 ? `<button class="btn" data-go="drv-${encodeURIComponent(nx.id)}">NEXT: ${hx(nx.title.toUpperCase())}${ICON.next}</button>` : ''));
}

/* ---------------- History & Personnel: the Desk pages, one column, three taped tabs ---------------- */
let hpTab = 'offense';
function vHP() {
  ground.className = ''; top('wall', 'NETWORK');
  const O = HP.offense, P = HP.positions, F = HP.facts;
  const play = id => PLAY[id] ? `<div class="hpfld">${fieldHTML(PLAY[id])}<div class="cap"><b>${hx(PLAY[id].name)}</b><em>${hx(PLAY[id].formation.toUpperCase())}</em></div></div>` : '';
  const chips = ids => `<div class="pchips">${ids.filter(id => PLAY[id]).map(id => `<a href="#play-${id}">${hx(PLAY[id].name)}</a>`).join('')}</div>`;
  let body = '';
  if (hpTab === 'offense') body = `<div class="card plain hpcard"><div class="kick">The Phenom Offense</div><div class="hd" style="color:var(--team)">${hx(O.line)}</div><div class="quote">"${hx(O.say)}"</div></div>` +
    O.parts.map((x, i) => `<div class="card hpcard"><div class="nb"><i>${i + 1}</i><b>${hx(x.name)}</b></div><div class="rd">${hx(x.why)}</div>${x.quote ? `<div class="quote">"${hx(x.quote)}"</div>` : ''}
      <div class="watch"><div class="kick">Watch for it on ${hx((PLAY[x.play] || {}).name || '')}</div><div class="rd">${hx(x.see)}</div></div>${play(x.play)}<div class="kick" style="margin-top:12px">More calls that run it</div>${chips((x.calls || []).filter(c => c !== x.play))}</div>`).join('');
  else if (hpTab === 'positions') body = P.list.map(x => `<div class="card hpcard pos"><div class="nb"><span class="ab">${hx(x.ab)}</span><div class="who"><b>${hx(x.pos)}</b><em>${hx(x.name)}${x.yr ? ' · ' + hx(x.yr.toUpperCase()) : ''}</em></div></div><div class="rd">${hx(x.what)}</div>
      ${x.job ? `<ul class="jobs">${x.job.map(j => `<li><b>${hx(j[0])}</b>${hx(j[1])}</li>`).join('')}</ul>` : ''}
      ${x.facts && x.facts.length ? `<div class="nums">${x.facts.map(f => `<div><b>${hx(f[0])}</b><span>${hx(f[1])}</span></div>`).join('')}</div>${x.src ? `<div class="src">${hx(x.src)}</div>` : ''}` : ''}
      ${x.play ? `<div class="watch"><div class="kick">See him on ${hx((PLAY[x.play] || {}).name || '')}</div><div class="rd">${hx(x.on || '')}</div></div>${play(x.play)}` : ''}${x.calls ? chips(x.calls.filter(c => c !== x.play)) : ''}</div>`).join('');
  else { const sp = F.split, mx = Math.max(sp.with.pts, sp.without.pts);
    body = `<div class="card hpcard"><div class="kick">${hx(sp.head)}</div><div class="bars"><div class="br"><span>${hx(sp.with.label.toUpperCase())}<b>${hx(sp.with.rec)}</b></span><i style="width:${(sp.with.pts / mx * 100).toFixed(0)}%">${hx(sp.with.ppg)} A GAME</i></div>
      <div class="br lo"><span>${hx(sp.without.label.toUpperCase())}<b>${hx(sp.without.rec)}</b></span><i style="width:${Math.max(32, sp.without.pts / mx * 100).toFixed(0)}%">${hx(sp.without.ppg)} A GAME</i></div></div><div class="rd" style="margin-top:12px">${hx(sp.note)}</div></div>
      <div class="card hpcard"><div class="kick">The 2026 offense</div><div class="nums two">${F.nums.map(f => `<div><b>${hx(f[0])}</b><span>${hx(f[1])}</span></div>`).join('')}</div>${F.src ? `<div class="src">${hx(F.src)}</div>` : ''}</div>
      <div class="card hpcard"><div class="kick">Where it comes from</div><ol class="path">${F.path.map(x => `<li><b>${hx(x[0])}</b><em>${hx(x[1])}</em><p>${hx(x[2])}</p></li>`).join('')}</ol></div>`; }
  scr.innerHTML = `<h1 class="plate sm">History &amp; Personnel</h1><div class="qline">The Phenom Offense.<span>${hx(HP.team.toUpperCase())} · ${hx(HP.coach.toUpperCase())} · ${hx(HP.qb.toUpperCase())}</span></div>
    <div class="ttabs">${[['offense', O.tab], ['positions', P.tab], ['facts', F.tab]].map(([k, l]) => `<button class="${k === hpTab ? 'on' : ''}" data-hp="${k}">${hx(l.toUpperCase())}</button>`).join('')}</div>${body}`;
  paintAll(); ctx = { list: I.plays.map(p => p.id) };
  scr.querySelector('.ttabs').onclick = e => { const b = e.target.closest('button'); if (b) { hpTab = b.dataset.hp; vHP(); scr.scrollTop = 0; } };
  bottom('');
}

/* ---------------- the Story: the Desk, the video on a stock sheet ---------------- */
function vStory() {
  ground.className = 'desk'; top('wall', 'NETWORK');
  scr.innerHTML = `<h1 class="plate">The story</h1><div class="strip">THE PHENOM OFFENSE · 2:40</div>
    <div class="desk"><span class="tape" style="left:-12px;top:-8px;transform:rotate(-30deg)"></span><span class="tape" style="right:-12px;top:-8px;transform:rotate(30deg)"></span>
      <div class="poster"><a class="play" href="https://youtu.be/ut3el7ZR0AI" target="_blank" rel="noopener">PLAY</a></div>
      <div class="cap"><div><b>MSU Phenom deep dive</b><i>BY KING REGGIE</i></div><span class="stamp">2:40</span></div></div>
    <div class="pols"><figure><img src="img/lebby.webp" alt="Jeff Lebby"><figcaption>Jeff Lebby</figcaption></figure><figure><img src="img/kt.webp" alt="Kamario Taylor"><figcaption>Kamario Taylor</figcaption></figure></div>`;
  bottom(`<button class="btn" data-go="install">START THE INSTALL${ICON.next}</button>`);
}

/* ---------------- the router ---------------- */
function route() {
  const h = decodeURIComponent(location.hash.slice(1)) || 'install'; if (h === 'wall') return toNetwork(); closeSheet(); if (window.skStopCard) skStopCard();
  scr.classList.remove('flush'); bb.className = ''; tb.hidden = false;
  let m;
  if (h === 'install') vSection(1, STEPS[0]);
  else if ((m = h.match(/^step-(\d+)$/))) { const n = Math.min(STEPS.length, Math.max(1, +m[1])), st = STEPS[n - 1]; if (st.k === 'sec') vSection(n, st); else vPlay(PLAY[st.id], n); }
  else if ((m = h.match(/^play-(.+)$/)) && PLAY[m[1]]) vPlay(PLAY[m[1]], 0);
  else if ((m = h.match(/^set-(.+)$/)) && STEPS.some(x => x.k === 'sec' && (x.s.key === m[1] || x.si + 1 === +m[1]))) { const n = STEPS.findIndex(x => x.k === 'sec' && (x.s.key === m[1] || x.si + 1 === +m[1])) + 1; vSection(n, STEPS[n - 1]); }   /* the wall's install/N, or a section's key */
  else if (h === 'plays') { from = 'plays'; vPlays(); }
  else if (h === 'sheet') { from = 'sheet'; vSheet(); }
  else if (h === 'attack') { from = 'attack'; vAttack(); }
  else if ((m = h.match(/^atk-(.+)$/)) && A.find(t => t.id === m[1])) { from = h; vAtk(A.find(t => t.id === m[1])); }
  else if (h === 'room') vRoom();
  else if ((m = h.match(/^room-(.+)$/)) && PK.packs.find(p => p.key === m[1])) vRoomOpen(PK.packs.find(p => p.key === m[1]));
  else if (h === 'hp') { from = 'hp'; vHP(); }
  else if (h === 'story') vStory();
  else if (h === 'drives') { from = 'drives'; vDrives(); }
  else if ((m = h.match(/^drv-(.+)$/)) && drivesOf().find(d => d.id === decodeURIComponent(m[1]))) { from = h; vDrive(drivesOf().find(d => d.id === decodeURIComponent(m[1]))); }
  else vSection(1, STEPS[0]);
  scr.scrollTop = 0;
  window.__ready = true;
}
addEventListener('hashchange', route);

/* ---------------- one click handler for the whole app ---------------- */
document.addEventListener('click', e => {
  const g = e.target.closest('[data-go]'); if (g) { const to = g.dataset.go; if (to) { e.preventDefault(); if (('#' + to) === location.hash) route(); else location.hash = to; } return; }
  const a = e.target.closest('[data-act]'); if (!a) return; const act = a.dataset.act, d = a.dataset;
  if (act === 'full') goFull();
  else if (act === 'db') (NETW || window).location.href = new URL(DB, location.href).href;
  else if (act === 'close') closeSheet();
  else if (act === 'run') { const svg = a.parentElement.querySelector('svg'); if (svg) skRunCard(svg); }
  else if (act === 'film') { if (curPlay && curPlay.videoUrl) open(curPlay.videoUrl, '_blank', 'noopener'); else toast('The full breakdown video goes here when it is out'); }
  else if (act === 'addsheet') addToSheet(d.pid);
  else if (act === 'buildpc') toast('Build new drives on a computer: open this site there and pick Drives', 3600);
  else if (act === 'opencall') { from = location.hash.slice(1); tabPending = 'r' + (+d.read - 1); location.hash = 'play-' + d.pid; }
  else if (act === 'openplay') { closeSheet(); from = location.hash.slice(1) || 'wall'; location.hash = 'play-' + d.pid; }
  else if (['form', 'rm', 'rmpair', 'rec', 'clear', 'pick', 'add', 'pickpair', 'addpair', 'callmenu', 'stk'].includes(act)) sheetDo(act, d);
});
route();
document.body.dataset.ready = 1;
})();
