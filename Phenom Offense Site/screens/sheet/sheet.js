/* THE CALL SHEET, round 1 (2026-12-07): the play call sheet as a fold out pamphlet on the 3D cork board.
   WIRING (kept from scheme-database/gp-sheet-offense.js, rewritten small, nothing of its look kept):
     sections  SHEET.sections: formations (fixed per scheme), X-Factor (the player and the call that feeds him), seven
               play sections with their sizes (run 5, pass 5, the rest 3), constraint pairs (2)
     options   gpOptionsFor: a tag filter, an id list or every play (built into sheet-data.js)
     picker    per section, his line on top, pick up to the size, "PUT IT ON THE SHEET"
     play menu open the play, pin up to 2 of its tags, take it off
     explain   his line for the section (hover the section name 1 second)
     tools     use the recommended sheet, save, clear; one saved sheet per scheme (localStorage, as gpLoad/gpSave)
   Save to the member's app (Supabase saved_sheets) is the database's; on this board it saves on this device.
   LOOK: the 3D cork board (lib/grounds cork, grounds-r2 wallcork: painted frame, real pins) under three pamphlets:
     A  the map fold (pamphlet-r2's fold rig: nested hinged cells, a team cover, 8 panels)
     B  the accordion (ten folds in a zigzag, tabs, the calls you can add pinned along the bottom, stapled in)
     C  the gatefold (a program: two doors open from the middle, every call written in marker on printed lines) */
import { GroundStage, attachPins } from '../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js';

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
const STATIC = Q.get('static') === '1';
const PT = Q.get('pt') != null ? +Q.get('pt') : null; /* shots only: the board still, the pamphlet posed at this second */
const stage = $('#stage'), SC = window.SHEET;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => { t = clamp(t, 0, 1); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const backOut = t => { t = clamp(t, 0, 1); const c = 1.6; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toRGB = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = toRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const contrast = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const onCream = c => { for (let k = 0; k < 14 && contrast(c, '#F4ECDA') < 3.2; k++) c = mix(c, '#1b1712', .14); return c; };
const lifted = h => lum(h) < .03 ? mix(h, '#5d7aa3', .28) : h;
const now = () => performance.now();

/* ================= the team (the same three as the other Install screens) ================= */
const LIB = '../../../Style Vault/kits/kr-ui/lib/img/', R7 = '../../../Play Breakdown Test/vendor/';
const TT = {
  msstate: { key: 'msstate', name: 'Bulldogs', logo: 'lg-msstate.png', primary: '#702e3e', secondary: '#c2c5c8', base: R7 },
  '49ers': { key: '49ers', name: '49ers', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', base: R7 },
  seahawks: { key: 'seahawks', name: 'Seahawks', logo: 'lg-seahawks.png', primary: '#002244', secondary: '#69BE28', base: LIB },
  michigan: { key: 'michigan', name: 'Wolverines', logo: 'lg-michigan.png', primary: '#00274C', secondary: '#FFCB05', base: LIB },
};
const ORDER = ['49ers', 'seahawks', 'michigan'];
const TK = TT[Q.get('team')] ? Q.get('team') : 'msstate', TEAM = TT[TK];
/* THE PHENOM SITE (2026-12-07): in the network (index.html) the screen runs with ?embed=1: no test bar, the whole window,
   and its doors set the network's route (GO) instead of a toast. Standalone it still works as the Vault board. */
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const GO = h => { if (NETW) { NETW.location.hash = h; return true; } return false; };

const V = ['a', 'a2', 'b', 'c'].includes(Q.get('v')) ? Q.get('v') : 'a2';
const A2 = V === 'a2'; /* round 2 of the map fold (his pick and notes 2026-12-07): no X-Factor, title on the board, colour coded calls */
const INK = lifted(TEAM.primary), ACC = TEAM.secondary, ACCD = onCream(ACC);
const LOGO = TEAM.base + TEAM.logo, TITLE = TEAM.name.toUpperCase() + ' PLAY CALL SHEET';
document.documentElement.style.setProperty('--ink', INK); document.documentElement.style.setProperty('--acc', ACC); document.documentElement.style.setProperty('--accd', ACCD);
/* the section inks: one print colour per section (the database sheet's own colour coding, taken to print inks),
   formations and the X-Factor in the team's colours */
const deep = c => { for (let k = 0; k < 20 && contrast(c, '#FBF6EA') < 4.7; k++) c = mix(c, '#1b1712', .1); return c; };
const SCOL = { formations: deep(INK), xfactor: deep(ACCD), run: '#3d7a46', pass: '#2f5f8f', beatMan: '#b23a2e', beatZone: '#25786f', bombs: deep('#a87508'), thirdLong: '#6b4c9a', redZone: '#a8322b', constraints: '#7a5a3a' };
const SHORT = { formations: 'FORM', xfactor: 'X', run: 'RUN', pass: 'PASS', beatMan: 'MAN', beatZone: 'ZONE', bombs: 'TD', thirdLong: '3RD', redZone: 'RZ', constraints: 'PAIR' };
const TAB = { formations: 'LOOKS', xfactor: 'X-FACTOR', run: 'RUN', pass: 'PASS', beatMan: 'BEAT MAN', beatZone: 'BEAT ZONE', bombs: 'TDs', thirdLong: '3RD & LONG', redZone: 'RED ZONE', constraints: 'PAIRS' };
if (A2) SC.sections = SC.sections.filter(s => s.id !== 'xfactor');
const SEC = Object.fromEntries(SC.sections.map(s => [s.id, s]));
const PL = id => SC.plays[id];
const TAGL = t => ({ 'run-play': 'RUN', 'money-play': 'MONEY', 'vs-all-zone': 'VS ZONE', 'vs-man': 'VS MAN', 'red-zone': 'RED ZONE', 'star-play': 'STAR' }[t] || t.replace(/-/g, ' ').toUpperCase());

/* ================= paper (the house stock, as the other Install screens) ================= */
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function stockURL(seed, col) { const c = cnv(512, 512), x = c.getContext('2d'); x.fillStyle = col; x.fillRect(0, 0, 512, 512); let s = seed;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < 512 * 512 / 300; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.32)' : 'rgba(120,96,62,.075)'; x.fillRect(r() * 512, r() * 512, 1 + r() * 3, 1); }
  return `url(${c.toDataURL()})`; }
function topoURL() { const c = cnv(360, 360), x = c.getContext('2d'); x.strokeStyle = '#ffffff'; x.lineWidth = 1.6;
  for (let k = 0; k < 9; k++) { x.beginPath(); for (let a = 0; a <= 64; a++) { const t = a / 64 * Math.PI * 2, r = 30 + k * 20 + 9 * Math.sin(t * 3 + k) + 6 * Math.cos(t * 5 - k * .7);
    const px = 180 + Math.cos(t) * r * 1.15, py = 180 + Math.sin(t) * r; a ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
  return `url(${c.toDataURL()})`; }
stage.style.setProperty('--stock', stockURL(7, '#F4ECDA')); stage.style.setProperty('--topo', topoURL());

/* ================= the sheet: state, load, save (gpBlankSheet, gpLoad, gpSave) ================= */
const STORE = 'sk-sheet-r2-' + SC.key; /* r2 (his note 12-07): every sheet opens empty, so the old r1 saves are left behind */
const blank = () => { const s = { formations: SC.recommended.formations.slice(), xFactor: null, constraints: [], stickyTags: {}, stickers: {} };
  SC.sections.forEach(x => { if (x.kind === 'plays') s[x.id] = []; }); return s; };
const reco = () => { const s = blank(), R = SC.recommended; s.xFactor = Object.assign({}, R.xFactor); s.constraints = (R.constraints || []).slice();
  SC.sections.forEach(x => { if (x.kind === 'plays') s[x.id] = (R[x.id] || []).slice(0, x.n); }); return s; };
function load() { const f = Q.get('fill'); if (f === 'blank') return blank(); if (f === 'reco' || STATIC) return reco();
  try { const raw = localStorage.getItem(STORE); if (raw) return Object.assign(blank(), JSON.parse(raw)); } catch (e) {} return blank(); }
let S = load();
const save = () => { try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) {} };
const count = id => { const s = SEC[id]; return s.kind === 'plays' ? S[id].length : id === 'formations' ? S.formations.length : id === 'xfactor' ? (S.xFactor ? 1 : 0) : S.constraints.length; };

/* ================= one section, printed (the same pieces in every idea; C writes them on lines) ================= */
const ARROW = '<svg viewBox="0 0 34 20"><path d="M2 10h28M22 3l8 7-8 7"/></svg>';
function stHTML(id, secId) { const p = PL(id); if (!p) return ''; const tg = (S.stickyTags[id] || []), star = !A2 && p.type === 'Star Play', sk = A2 ? (S.stickers[id] || []) : [];
  return `<button type="button" class="cs${star ? ' star' : ''}${sk.length ? ' has-stk' : ''}" data-play="${id}" data-sec="${secId}">${sk.length ? `<span class="stk">${sk.map((k, i) => `<img src="${STK_ART[k]}" alt="${STK[k].name}" data-stk="${k}" style="--r:${(i ? 9 : -7) + (id.length % 5) - 2}deg">`).join('')}</span>` : ''}<b>${star ? '<i class="crown">&#9819;</i>' : ''}${esc(p.name)}</b><span>${esc(p.formation)}</span>${tg.length ? `<span class="tg">${tg.map(t => `<i>${esc(TAGL(t))}</i>`).join('')}</span>` : ''}</button>`; }
function secHTML(id, o = {}) {
  const s = SEC[id], n = count(id), left = s.n - n;
  const head = `<button type="button" class="sh" data-help="${id}"><b>${esc(s.label)}</b>${s.kind === 'formations' || s.kind === 'xfactor' ? '' : `<i>${n} OF ${s.n}</i>`}</button>`;
  let body = '';
  if (s.kind === 'formations') body = `<div class="fchips">${S.formations.map(f => `<span>${esc(f)}</span>`).join('')}</div>`;
  else if (s.kind === 'xfactor') { const x = S.xFactor, img = x && /KAMARIO|TAYLOR/.test(x.player) ? 'img/kamario.webp' : '';
    body = x ? `<button type="button" class="xf" data-sec="xfactor"><span class="cut">${img ? `<img src="${img}" alt="">` : ''}</span><span class="who"><b>${esc(x.player)}</b><span>${esc((PL(x.play) || {}).name || '')}</span></span></button>` : `<button type="button" class="add" data-sec="xfactor">+ PICK HIM</button>`; }
  else if (s.kind === 'constraints') body = S.constraints.map(i => { const c = SC.pairs[i]; return c ? `<div class="pair">${stHTML(c.base, 'constraints')}${ARROW}${stHTML(c.off, 'constraints')}</div>` : ''; }).join('') + (left > 0 ? `<button type="button" class="add" data-sec="constraints">+ ${left} MORE</button>` : '');
  else body = S[id].map(pid => stHTML(pid, id)).join('') + (left > 0 ? `<button type="button" class="add" data-sec="${id}">+ ${left} MORE</button>` : '');
  return `<section class="sec" data-sec="${id}" style="--sc:${SCOL[id]}">${head}${body}</section>`;
}
/* C: the same section written in marker on printed lines (one line a slot) */
function linesHTML(id) {
  const s = SEC[id], n = count(id), head = `<button type="button" class="sh" data-help="${id}"><b>${esc(s.label)}</b>${s.kind === 'formations' ? '' : `<i>${n} OF ${s.n}</i>`}</button>`;
  const line = (txt, attrs, extra = '') => `<button type="button" class="ln" ${attrs}><span class="w">${txt}</span>${extra}</button>`;
  const empty = k => k === 0 ? line('+ ADD', `data-sec="${id}" data-empty="1"`).replace('class="ln"', 'class="ln empty"') : `<span class="ln empty" aria-hidden="true"></span>`;
  let rows = [];
  if (s.kind === 'constraints') { S.constraints.forEach(i => { const c = SC.pairs[i]; if (c) { rows.push(line(esc(PL(c.base).name), `data-pair="${i}" data-sec="constraints"`)); rows.push(line(`&rarr; ${esc(PL(c.off).name)}`, `data-pair="${i}" data-sec="constraints"`).replace('class="ln"', 'class="ln then"')); } });
    for (let k = 0; k < s.n - S.constraints.length; k++) rows.push(empty(k)); }
  else if (s.kind === 'plays') { S[id].forEach(pid => { const p = PL(pid), tg = S.stickyTags[pid] || [];
      rows.push(line(esc(p.name), `data-play="${pid}" data-sec="${id}"`, `${p.type === 'Star Play' ? '<i class="crown">&#9819;</i>' : ''}${tg.length ? `<span class="tgs">${tg.map(TAGL).join(' · ')}</span>` : `<span class="fm">${esc(p.formation)}</span>`}`)); });
    for (let k = 0; k < s.n - S[id].length; k++) rows.push(empty(k)); }
  return `<section class="sec" data-sec="${id}" style="--sc:${SCOL[id]}">${head}${rows.join('')}</section>`;
}

/* ================= A2: the stickers (his ask 2026-12-07: drop the gold and the crowns, give a few stickers the player
   can stick on a call). Four marks, each one thing. Art drawn here, cut with the Vault die cut (lib/sticker.js) on the
   kiss cut sheet (paper-r1 Kisscut); on a call they show as small die cut prints with the same white border. */
const STK = {
  goto: { name: 'GO TO', help: 'Your go-to call: the one you trust most.' },
  opener: { name: 'OPENER', help: 'On the opening script: call it on the first drive.' },
  hot: { name: 'HOT', help: 'Working today: keep calling it.' },
  twomin: { name: '2 MIN', help: 'Two minute drill: no huddle, get out of bounds.' },
};
function stkSVG(k, border) {
  const W = border ? 'stroke="#FBF8F1" stroke-width="22" stroke-linejoin="round" paint-order="stroke"' : '';
  const star = 'M100 14l24 52 57 6-43 38 13 56-51-30-51 30 13-56-43-38 57-6z';
  const flame = 'M104 12c8 34 46 52 46 100 0 38-24 70-54 70s-54-30-54-64c0-26 14-42 26-54 2 18 10 28 20 32-4-34 2-62 16-84z';
  const body = {
    goto: `<path d="${star}" fill="#E7B32B" ${W}/><path d="${star}" fill="none" stroke="#8a5e00" stroke-width="6" stroke-linejoin="round"/><path d="M100 40l14 30 32 4" fill="none" stroke="#fff3c4" stroke-width="7" stroke-linecap="round" opacity=".8"/>`,
    opener: `<circle cx="100" cy="100" r="82" fill="${INK}" ${W}/><circle cx="100" cy="100" r="68" fill="none" stroke="${ACC}" stroke-width="7"/><text x="100" y="126" text-anchor="middle" font-family="Anton" font-size="74" fill="#FBF6EA">1ST</text>`,
    hot: `<path d="${flame}" fill="#E4572E" ${W}/><path d="M104 74c4 22 26 34 26 62 0 22-14 36-30 36s-30-14-30-32c0-14 8-24 14-30 2 10 6 16 12 18-2-20 2-38 8-54z" fill="#F7B32B"/>`,
    twomin: `<circle cx="100" cy="108" r="74" fill="#FBF6EA" ${W}/><rect x="86" y="16" width="28" height="20" rx="4" fill="#2A2D31" ${W}/><rect x="86" y="16" width="28" height="20" rx="4" fill="#2A2D31"/><circle cx="100" cy="108" r="74" fill="#FBF6EA" stroke="#2A2D31" stroke-width="12"/><path d="M100 108V58" stroke="#d8262e" stroke-width="10" stroke-linecap="round"/><path d="M100 108 136 128" stroke="#2A2D31" stroke-width="9" stroke-linecap="round"/><circle cx="100" cy="108" r="9" fill="#2A2D31"/>`,
  }[k];
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-14 -14 228 228" width="228" height="228">${body}</svg>`);
}
const STK_ART = A2 ? Object.fromEntries(Object.keys(STK).map(k => [k, stkSVG(k, true)])) : {};
/* the art as a PNG with alpha, so the Vault die cut can trace its outline */
const stkPNG = k => new Promise(res => { const im = new Image(); im.onload = () => { const c = cnv(400, 400); c.getContext('2d').drawImage(im, 0, 0, 400, 400); res(c.toDataURL()); }; im.src = stkSVG(k, false).replace('width="228" height="228"', 'width="400" height="400"'); });
/* stick and unstick: the saved marks on a call (two a call, by play id) */
function stick(pid, k, quiet) { const a = S.stickers[pid] = S.stickers[pid] || [];
  if (a.includes(k)) { toast(`${PL(pid).name} already has ${STK[k].name}`); return false; }
  if (a.length >= 2) { toast('Two stickers a call: peel one off first'); return false; }
  a.push(k); save(); IDEA.renderAll(); if (!quiet) toast(`${STK[k].name} on ${PL(pid).name}`);
  if (!STATIC) document.querySelectorAll(`.cs[data-play="${pid}"] img[data-stk="${k}"]`).forEach(im => im.animate([{ transform: 'scale(1.35)', opacity: .6 }, { transform: 'scale(.94)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 260, easing: 'cubic-bezier(.3,1.5,.5,1)' }));
  return true; }
function unstick(pid, k, quiet) { S.stickers[pid] = (S.stickers[pid] || []).filter(x => x !== k); save(); IDEA.renderAll(); if (!quiet) toast(`${STK[k].name} peeled off ${PL(pid).name}`); }

/* ================= the sticker sheet along the top (his ask 2026-12-07, round 3): a kiss cut sheet you peel from.
   The peel is the Vault's Kisscut (paper-r1/kisscut.js), kept: pull a sticker by an edge and it folds back over itself
   along the line halfway between where you grabbed and your hand, the back of the vinyl shows with a bright bend and a
   dark crease, the flap throws a shadow that widens as it lifts; past half way it comes off in your hand, still curled
   at the corner you hold. Drop it on a call and it sticks (two a call); drop it anywhere else and it lays back on the
   sheet. The sheet never runs out: a fresh one is under it. A sticker on a call peels off the same way, to move it
   to another call or put it back. The stickers are baked flat with the Vault die cut (paper-r1 sticker.bake). */
const KS = { x: 1112, y: 24, w: 462, h: 178, r: -1.2 };
const KS_AT = [[62, 104], [178, 104], [292, 104], [404, 104]], KS_SIZE = 82;
const kmul = (A, B) => [A[0] * B[0] + A[2] * B[1], A[1] * B[0] + A[3] * B[1], A[0] * B[2] + A[2] * B[3], A[1] * B[2] + A[3] * B[3], A[0] * B[4] + A[2] * B[5] + A[4], A[1] * B[4] + A[3] * B[5] + A[5]];
const kmirror = (m, n) => { const a = 1 - 2 * n[0] * n[0], b = -2 * n[0] * n[1], d = 1 - 2 * n[1] * n[1], k = 2 * (m[0] * n[0] + m[1] * n[1]); return [a, b, b, d, k * n[0], k * n[1]]; };
const ksquash = (m, n, c) => { const k = 1 - c, a = 1 - k * n[0] * n[0], b = -k * n[0] * n[1], d = 1 - k * n[1] * n[1]; return [a, b, b, d, m[0] - (a * m[0] + b * m[1]), m[1] - (b * m[0] + d * m[1])]; };
const toStage = e => { const r = stage.getBoundingClientRect(), k = r.width / 1920; return [(e.clientX - r.left) / k, (e.clientY - r.top) / k]; };
const ksToStage = (x, y) => { const a = KS.r * Math.PI / 180, cx = KS.x + KS.w / 2, cy = KS.y + KS.h / 2, dx = x - KS.w / 2, dy = y - KS.h / 2;
  return [cx + dx * Math.cos(a) - dy * Math.sin(a), cy + dx * Math.sin(a) + dy * Math.cos(a)]; };
let ksLayer = null, ksCv = null, KBASE = {}, klist = [], KZ = 30, kdrag = null, kJust = 0;
async function stickerSheet() {
  if (!window.sticker || !sticker.bake || !window.PK) return;
  const host = document.createElement('div'); host.id = 'ksheet';
  host.style.cssText = `left:${KS.x}px;top:${KS.y}px;width:${KS.w}px;height:${KS.h}px;transform:rotate(${KS.r}deg)`;
  host.innerHTML = Object.keys(STK).map((k, i) => `<i class="khit" data-k="${k}" style="left:${KS_AT[i][0] - 44}px;top:${KS_AT[i][1] - 50}px"></i>`).join('');
  ksCv = PK.canvas(KS.w * 2, KS.h * 2); host.prepend(ksCv); $('#ui').appendChild(host);
  ksLayer = document.createElement('div'); ksLayer.id = 'kpeel'; $('#ui').appendChild(ksLayer);
  for (const k of Object.keys(STK)) { KBASE[k] = await sticker.bake(await stkPNG(k), { size: KS_SIZE }); STK_ART[k] = KBASE[k].face.toDataURL(); }
  drawLiner(); Object.keys(STK).forEach((k, i) => kmake(k, i, true));
  IDEA.renderAll();
  host.addEventListener('pointerdown', kdown);
  host.addEventListener('pointermove', e => { if (kdrag) return; host.style.cursor = ktop(toStage(e)) ? 'grab' : ''; });
  host.addEventListener('pointerover', e => { const h = e.target.closest('.khit'); if (h) helpOn(h, STK[h.dataset.k].name, STK[h.dataset.k].help + ' Peel it off by an edge and drop it on a call.'); });
  host.addEventListener('pointerout', e => { const h = e.target.closest('.khit'); if (h && !h.contains(e.relatedTarget)) helpOff(); });
  document.addEventListener('pointermove', kmove); document.addEventListener('pointerup', kup); document.addEventListener('pointercancel', kup);
  /* a sticker on a call: press it to peel it off and carry it */
  $('#ui').addEventListener('pointerdown', e => { const im = e.target.closest('.cs img[data-stk]'); if (!im || kdrag) return; e.preventDefault(); e.stopPropagation();
    const pid = im.closest('.cs').dataset.play, k = im.dataset.stk, r = im.getBoundingClientRect(), sr = stage.getBoundingClientRect(), kk = sr.width / 1920;
    const at = [(r.left + r.width / 2 - sr.left) / kk, (r.top + r.height / 2 - sr.top) / kk];
    unstick(pid, k, true); const s = kfree(k, at, 52 / KS_SIZE); kdrag = { s, G: kedge(s, [s.W * .9, s.H * .9]) }; ktakeOff(s, toStage(e)); toast(`${STK[k].name} peeled off ${PL(pid).name}`); }, true);
}
/* the liner: glossy release paper, the team band, the kiss cut outline of each sticker and its name printed under it */
function drawLiner() {
  const g = ksCv.getContext('2d'), W = KS.w * 2, H = KS.h * 2; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, W, H);
  g.save(); g.beginPath(); g.roundRect(0, 0, W, H, 22); g.clip();
  const pg = g.createLinearGradient(0, 0, 0, H); pg.addColorStop(0, '#FBFAF6'); pg.addColorStop(1, '#ECEAE3'); g.fillStyle = pg; g.fillRect(0, 0, W, H);
  const sh = g.createLinearGradient(0, 0, W, H); sh.addColorStop(0, 'rgba(255,255,255,.5)'); sh.addColorStop(.38, 'rgba(255,255,255,0)'); sh.addColorStop(.6, 'rgba(255,255,255,.3)'); sh.addColorStop(.68, 'rgba(255,255,255,0)');
  g.fillStyle = sh; g.fillRect(0, 0, W, H);
  g.fillStyle = INK; g.fillRect(0, 0, W, 76); g.fillStyle = ACC; g.fillRect(0, 76, W, 6);
  g.fillStyle = '#FBF6EA'; g.textBaseline = 'middle'; g.font = '400 60px Anton'; g.fillText('STICKERS', 28, 41);
  g.font = '800 60px "Barlow Condensed"'; g.textAlign = 'right'; g.fillText('2 A CALL', W - 28, 42); g.textAlign = 'center';
  Object.keys(STK).forEach((k, i) => { const b = KBASE[k], [x, y] = KS_AT[i];
    const o = PK.canvas(b.shape.width, b.shape.height), ox = o.getContext('2d'); ox.drawImage(b.shape, 0, 0); ox.globalCompositeOperation = 'destination-out';
    ox.drawImage(b.shape, 3, 3); ox.globalCompositeOperation = 'source-in'; ox.fillStyle = 'rgba(90,85,75,.6)'; ox.fillRect(0, 0, o.width, o.height);
    g.drawImage(o, (x - b.W / 2) * 2, (y - b.H / 2) * 2, b.W * 2, b.H * 2);
    g.fillStyle = '#2A2D31'; g.font = '800 56px "Barlow Condensed"'; g.fillText(STK[k].name, x * 2, (y + 58) * 2); });
  g.restore();
}
/* one sticker on its own canvas: Kisscut's make, place, draw */
function kmake(k, i, pop) {
  const b = KBASE[k], [x, y] = ksToStage(...KS_AT[i]), s = Object.assign({ k, i }, b);
  const m = Math.round(Math.max(s.W, s.H) * .8), cv = PK.canvas((s.W + 2 * m) * 2, (s.H + 2 * m) * 2);
  Object.assign(s, { m, cv, g: cv.getContext('2d'), x, y, r: KS.r * Math.PI / 180, sc: 1, state: 'sheet', fold: null, lift: 0, z: ++KZ, sil: PK.silhouette(s.shape), back: kback(s) });
  cv.style.cssText = `position:absolute;width:${s.W + 2 * m}px;height:${s.H + 2 * m}px;pointer-events:none`;
  ksLayer.appendChild(cv); kplace(s); kdraw(s); klist.push(s);
  if (pop && !STATIC && PT == null) cv.animate([{ transform: `rotate(${s.r}rad) scale(1.25)`, opacity: 0 }, { transform: `rotate(${s.r}rad) scale(1)`, opacity: 1 }], { duration: 300, delay: 900 + i * 80, easing: 'cubic-bezier(.2,1.5,.45,1)', fill: 'backwards' });
  return s;
}
function kfree(k, at, sc) { const s = kmake(k, Object.keys(STK).indexOf(k)); s.state = 'free'; klist = klist.filter(o => o !== s); s.x = at[0]; s.y = at[1]; s.sc = sc; s.r = 0; kplace(s); return s; }
function kback(s) { const c = PK.canvas(s.shape.width, s.shape.height), x = c.getContext('2d'); x.drawImage(s.shape, 0, 0); x.globalCompositeOperation = 'source-in'; x.fillStyle = '#e8e5de'; x.fillRect(0, 0, c.width, c.height); return c; }
function kplace(s) { s.cv.style.left = (s.x - s.W / 2 - s.m) + 'px'; s.cv.style.top = (s.y - s.H / 2 - s.m) + 'px'; s.cv.style.transform = `rotate(${s.r}rad) scale(${s.sc})`; s.cv.style.zIndex = s.z; }
const klocal = (s, P) => { const dx = (P[0] - s.x) / s.sc, dy = (P[1] - s.y) / s.sc, c = Math.cos(-s.r), n = Math.sin(-s.r); return [dx * c - dy * n + s.W / 2, dx * n + dy * c + s.H / 2]; };
const kalpha = (s, q) => { const x = Math.round(q[0] * 2), y = Math.round(q[1] * 2); if (x < 0 || y < 0 || x >= s.shape.width || y >= s.shape.height) return 0;
  if (!s.ad) s.ad = s.shape.getContext('2d').getImageData(0, 0, s.shape.width, s.shape.height).data; return s.ad[(y * s.shape.width + x) * 4 + 3]; };
function kedge(s, q) { const c = [s.W / 2, s.H / 2]; let dx = q[0] - c[0], dy = q[1] - c[1]; const L = Math.hypot(dx, dy) || 1; dx /= L; dy /= L;
  let last = q; for (let t = 0; t < Math.max(s.W, s.H); t += 1.5) { const pt = [c[0] + dx * t, c[1] + dy * t]; if (kalpha(s, pt) > 100) last = pt; } return last; }
function kdraw(s) {
  const g = s.g, m = s.m; g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, s.cv.width, s.cv.height); g.setTransform(2, 0, 0, 2, m * 2, m * 2);
  const W = s.W, H = s.H, so = (ox, oy) => { const c = Math.cos(-s.r), n = Math.sin(-s.r); return [(ox * c - oy * n) / s.sc, (ox * n + oy * c) / s.sc]; };
  const shadow = (c, ox, oy, blur, a, clipFn) => { const [x, y] = so(ox, oy); g.save(); if (clipFn) clipFn(); g.filter = `blur(${blur}px)`; g.globalAlpha = a; g.drawImage(c, x, y, W, H); g.restore(); };
  const f = s.fold, L = s.lift;
  if (!f) { shadow(s.sil, .6 + L * 22, 1.4 + L * 32, .8 + L * 12, .5 - L * .22); g.drawImage(s.face, 0, 0, W, H); return; }
  const n = f.n, mid = f.mid, M = kmul(ksquash(mid, n, .82), kmirror(mid, n)), lf = clamp(f.d / 60, 0, 1);
  shadow(s.sil, .6 + L * 22, 1.4 + L * 32, .8 + L * 12, .5 - L * .22, () => PK.halfClip(g, mid, n, 1));
  g.save(); PK.halfClip(g, mid, n, 1); g.drawImage(s.face, 0, 0, W, H);
  const gl = g.createLinearGradient(mid[0], mid[1], mid[0] + n[0] * 10, mid[1] + n[1] * 10); gl.addColorStop(0, `rgba(255,255,255,${.25 * lf})`); gl.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalCompositeOperation = 'source-atop'; g.fillStyle = gl; g.fillRect(-m, -m, W + 2 * m, H + 2 * m); g.restore();
  g.save(); const [sx, sy] = so(2 + lf * 7, 3 + lf * 10); g.translate(sx, sy); g.transform(...M); PK.halfClip(g, mid, n, -1); g.filter = `blur(${1.5 + lf * 5}px)`; g.globalAlpha = .42 - lf * .1; g.drawImage(s.sil, 0, 0, W, H); g.restore();
  g.save(); g.transform(...M); PK.halfClip(g, mid, n, -1); g.drawImage(s.back, 0, 0, W, H); g.restore();
  g.save(); g.transform(...M); PK.halfClip(g, mid, n, -1); g.globalCompositeOperation = 'source-atop';
  const away = [-n[0], -n[1]], gr = g.createLinearGradient(mid[0], mid[1], mid[0] + away[0] * Math.max(20, f.d), mid[1] + away[1] * Math.max(20, f.d));
  gr.addColorStop(0, 'rgba(70,60,45,.55)'); gr.addColorStop(.05, 'rgba(255,255,255,.85)'); gr.addColorStop(.16, 'rgba(255,255,255,.2)'); gr.addColorStop(.45, 'rgba(0,0,0,.06)'); gr.addColorStop(1, 'rgba(255,255,255,.25)');
  g.fillStyle = gr; g.fillRect(-m * 2, -m * 2, W + 4 * m, H + 4 * m); g.restore();
}
const ktop = P => { for (const s of [...klist].sort((a, b) => b.z - a.z)) if (s.state === 'sheet' && kalpha(s, klocal(s, P)) > 60) return s; return null; };
const ksetFold = (s, G, Mq) => { const d = Math.hypot(Mq[0] - G[0], Mq[1] - G[1]); if (d < 1.5) { s.fold = null; return; } s.fold = { n: [(Mq[0] - G[0]) / d, (Mq[1] - G[1]) / d], mid: [(G[0] + Mq[0]) / 2, (G[1] + Mq[1]) / 2], d }; };
function kdown(e) { const P = toStage(e), s = ktop(P); if (!s) return; e.preventDefault(); helpOff();
  s.z = ++KZ; kplace(s); kdrag = { s, G: kedge(s, klocal(s, P)), P0: P }; s.state = 'peel'; stage.classList.add('peeling'); }
function kmove(e) { if (!kdrag) return; const P = toStage(e), s = kdrag.s;
  if (s.state === 'peel') { ksetFold(s, kdrag.G, klocal(s, P)); if (s.fold && s.fold.d > Math.max(s.W, s.H) * .62) ktakeOff(s, P); kdraw(s); return; }
  if (s.state === 'carry') { s.x = P[0] - kdrag.off[0]; s.y = P[1] - kdrag.off[1]; const vx = P[0] - (kdrag.lx ?? P[0]); kdrag.lx = P[0];
    s.r += ((kdrag.r0 + clamp(vx * .004, -.12, .12)) - s.r) * .2; kplace(s);
    document.querySelectorAll('.cs.drop').forEach(c => c.classList.remove('drop')); const c = kcallAt(e); if (c) c.classList.add('drop'); } }
function ktakeOff(s, P) { /* it comes away in the hand, still curled at the corner held; a fresh one is under it */
  if (s.state === 'peel') { klist = klist.filter(o => o !== s); kmake(s.k, s.i, false); }
  s.state = 'carry'; s.lift = .55; s.sc = s.sc * 1.05; s.z = 900; const c = [s.W / 2, s.H / 2], G = kdrag.G, d = Math.min(s.W, s.H) * .2;
  const v = [G[0] - c[0], G[1] - c[1]], L = Math.hypot(...v) || 1, n = [-v[0] / L, -v[1] / L];
  s.hold = { G, n, d }; ksetFold(s, G, [G[0] + n[0] * d, G[1] + n[1] * d]); kdrag.off = [P[0] - s.x, P[1] - s.y]; kdrag.r0 = s.r; kplace(s); kdraw(s);
  stage.classList.add('peeling'); }
const kcallAt = e => { const el = document.elementFromPoint(e.clientX, e.clientY); return el && el.closest('.cs[data-play]'); };
function kup(e) { if (!kdrag) return; const s = kdrag.s; kdrag = null; stage.classList.remove('peeling'); document.querySelectorAll('.cs.drop').forEach(c => c.classList.remove('drop'));
  if (s.state === 'peel') { /* let go early: it lays back down */
    const f0 = s.fold; if (!f0) { s.state = 'sheet'; return; }
    const G = [f0.mid[0] - f0.n[0] * f0.d / 2, f0.mid[1] - f0.n[1] * f0.d / 2], d0 = f0.d;
    PK.anim(240, t => { const d = d0 * (1 - PK.ease.out(t)); ksetFold(s, G, [G[0] + f0.n[0] * d, G[1] + f0.n[1] * d]); kdraw(s); }, () => { s.fold = null; s.state = 'sheet'; kdraw(s); }); return; }
  if (s.state !== 'carry') return;
  kJust = now(); const call = kcallAt(e), h = s.hold, sc0 = s.sc, l0 = s.lift, x0 = s.x, y0 = s.y, r0 = s.r;
  const ok = call && stick(call.dataset.play, s.k, true);
  const im = ok && document.querySelector(`.cs[data-play="${call.dataset.play}"] img[data-stk="${s.k}"]`);
  let tx = x0, ty = y0, tsc = 52 / KS_SIZE;
  if (im) { const r = im.getBoundingClientRect(), sr = stage.getBoundingClientRect(), kk = sr.width / 1920; tx = (r.left + r.width / 2 - sr.left) / kk; ty = (r.top + r.height / 2 - sr.top) / kk; im.style.visibility = 'hidden'; toast(`${STK[s.k].name} on ${PL(call.dataset.play).name}`); }
  else { const [hx, hy] = ksToStage(...KS_AT[s.i]); tx = hx; ty = hy; tsc = 1; if (!call) toast('Drop it on a call to stick it on'); }
  s.state = 'settling';
  const fin = () => { s.cv.remove(); if (im) im.style.visibility = ''; };
  if (STATIC) { fin(); return; }
  PK.anim(im ? 300 : 380, t => { const e2 = PK.ease.out(t); s.sc = lerp(sc0, tsc, PK.ease.back ? PK.ease.back(t, 1.3) : e2); s.lift = l0 * (1 - e2); s.x = lerp(x0, tx, e2); s.y = lerp(y0, ty, e2); s.r = lerp(r0, im ? 0 : KS.r * Math.PI / 180, e2);
    const d = h.d * (1 - PK.ease.out(Math.min(1, t * 1.4))); ksetFold(s, h.G, [h.G[0] + h.n[0] * d, h.G[1] + h.n[1] * d]); kplace(s); kdraw(s); }, fin);
}

/* ================= the picker, the play menu, the help ================= */
const pick = $('#pick'), smenu = $('#smenu'), helpEl = $('#help');
let IDEA = null, pickSec = null, pickSel = null;
function openPicker(id) {
  const s = SEC[id]; if (!s || s.kind === 'formations') { toast('The four looks are set for this scheme'); return; }
  pickSec = id; closeMenu();
  pickSel = s.kind === 'plays' ? S[id].slice() : s.kind === 'constraints' ? S.constraints.slice() : Object.assign({}, S.xFactor || {});
  pick.style.setProperty('--sc', SCOL[id]); drawPicker();
  const at = IDEA.pickAt(id); pick.style.left = at[0] + 'px'; pick.style.top = at[1] + 'px';
  pick.hidden = false; pick.style.animation = 'none'; void pick.offsetWidth; pick.style.animation = '';
}
function drawPicker() {
  const s = SEC[pickSec]; let body = '';
  if (s.kind === 'plays') body = `<div class="ol">${s.options.map(pid => { const p = PL(pid); return `<button type="button" class="op${pickSel.includes(pid) ? ' on' : ''}" data-id="${pid}"><b>${!A2 && p.type === 'Star Play' ? '&#9819; ' : ''}${esc(p.name)}</b><span>${esc(p.formation)}</span></button>`; }).join('')}</div>`;
  else if (s.kind === 'constraints') body = `<div class="ol one">${SC.pairs.map((c, i) => `<button type="button" class="op${pickSel.includes(i) ? ' on' : ''}" data-id="${i}"><b>${esc(PL(c.base).name)} &rarr; ${esc(PL(c.off).name)}</b><span style="text-transform:none">${esc(c.note)}</span></button>`).join('')}</div>`;
  else body = `<div class="sub">THE PLAYER</div><div class="ol">${SC.roster.map(r => `<button type="button" class="op${pickSel.player === r.name ? ' on' : ''}" data-player="${esc(r.name)}"><b>&#9733; ${esc(r.name)}</b><span>${r.role === 'rb' ? 'Running back' : r.role === 'qb' ? 'Quarterback' : esc(r.role)}</span></button>`).join('')}</div>
    <div class="sub">THE CALL THAT FEEDS HIM</div><div class="ol" style="max-height:300px">${SC.order.map(pid => `<button type="button" class="op${pickSel.play === pid ? ' on' : ''}" data-play2="${pid}"><b>${esc(PL(pid).name)}</b><span>${esc(PL(pid).formation)}</span></button>`).join('')}</div>`;
  const n = s.kind === 'xfactor' ? (pickSel.player && pickSel.play ? 1 : 0) : pickSel.length;
  pick.innerHTML = `<h3>${esc(s.label)}</h3><p>${esc(s.info)}</p>${body}<div class="ft"><span>${n} OF ${s.n} PICKED</span><button type="button" class="x">CANCEL</button><button type="button" class="ok">PUT IT ON THE SHEET</button></div>`;
}
pick.addEventListener('click', e => {
  const s = SEC[pickSec], b = e.target.closest('button'); if (!b) return;
  if (b.classList.contains('x')) { pick.hidden = true; return; }
  if (b.classList.contains('ok')) { commit(pickSec, pickSel); pick.hidden = true; return; }
  if (b.dataset.player) pickSel.player = b.dataset.player; else if (b.dataset.play2) pickSel.play = b.dataset.play2;
  else if (b.dataset.id != null) { const v = s.kind === 'constraints' ? +b.dataset.id : b.dataset.id, i = pickSel.indexOf(v);
    if (i >= 0) pickSel.splice(i, 1); else if (pickSel.length < s.n) pickSel.push(v); else toast(`${s.label} holds ${s.n}: take one off first`); }
  drawPicker();
});
function commit(id, val, opts = {}) {
  const s = SEC[id], before = s.kind === 'plays' ? S[id].slice() : null;
  if (s.kind === 'plays') S[id] = val.slice(0, s.n); else if (s.kind === 'constraints') S.constraints = val.slice(0, s.n); else if (val.player && val.play) S.xFactor = { player: val.player, play: val.play };
  save(); IDEA.render(id, { added: before ? S[id].filter(p => !before.includes(p)) : [], from: opts.from }); syncRail();
}
function openMenu(btn) {
  const id = btn.dataset.play, sec = btn.dataset.sec, p = PL(id); if (!p) return;
  pick.hidden = true; smenu.style.setProperty('--sc', SCOL[sec] || INK);
  const draw = () => { const ch = S.stickyTags[id] || [];
    smenu.innerHTML = `<h4>${esc(p.name)}</h4><div class="cap">PIN UP TO 2 ON IT</div><div class="tl">${(p.tags || []).map(t => `<button type="button" data-t="${t}" class="${ch.includes(t) ? 'on' : ''}">${esc(TAGL(t))}</button>`).join('')}</div>
      ${A2 ? `<div class="cap">STICKERS, UP TO 2</div><div class="tl sk">${Object.keys(STK).map(k => `<button type="button" data-sk="${k}" class="${(S.stickers[id] || []).includes(k) ? 'on' : ''}"><img src="${STK_ART[k]}" alt="">${STK[k].name}</button>`).join('')}</div>` : ''}
      <div class="row"><button type="button" data-a="open">OPEN THE PLAY</button>${SEC[sec] && SEC[sec].kind === 'plays' ? '<button type="button" data-a="off" class="off">TAKE IT OFF</button>' : ''}</div>`; };
  draw();
  const r = btn.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920;
  let x = (r.left - sr.left) / k, y = (r.bottom - sr.top) / k + 8; x = clamp(x, 220, 1920 - 440); if (y > 1080 - 260) y = (r.top - sr.top) / k - 250;
  smenu.style.left = x + 'px'; smenu.style.top = y + 'px'; smenu.hidden = false;
  smenu.onclick = e => { const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.t) { const ch = S.stickyTags[id] = S.stickyTags[id] || [], i = ch.indexOf(b.dataset.t); if (i >= 0) ch.splice(i, 1); else if (ch.length < 2) ch.push(b.dataset.t); else toast('Two tags at most'); save(); draw(); IDEA.render(sec, {}); return; }
    if (b.dataset.sk) { const on = (S.stickers[id] || []).includes(b.dataset.sk); on ? unstick(id, b.dataset.sk) : stick(id, b.dataset.sk); draw(); return; }
    if (b.dataset.a === 'open') { if (GO('play/' + id)) return; toast(`Opens ${p.name} in the playbook`); closeMenu(); return; }
    if (b.dataset.a === 'off') { S[sec] = S[sec].filter(q => q !== id); save(); closeMenu(); IDEA.render(sec, {}); syncRail(); } };
}
const closeMenu = () => { smenu.hidden = true; };
document.addEventListener('pointerdown', e => { if (!smenu.hidden && !smenu.contains(e.target) && !e.target.closest('[data-play]')) closeMenu(); });
/* hover help: 1 second rest, closes when the pointer leaves (CLAUDE.md) */
let helpT = 0;
function helpOn(el, title, text) {
  clearTimeout(helpT); helpT = setTimeout(() => {
    helpEl.innerHTML = `<b>${esc(title)}</b>${esc(text)}`; helpEl.hidden = false;
    const r = el.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920;
    let x = (r.left - sr.left) / k, y = (r.top - sr.top) / k - 12; x = clamp(x, 220, 1920 - 540);
    helpEl.style.left = x + 'px'; helpEl.style.top = '0px'; const h = helpEl.offsetHeight; helpEl.style.top = (y - h < 220 ? (r.bottom - sr.top) / k + 12 : y - h) + 'px';
  }, 1000);
}
const helpOff = () => { clearTimeout(helpT); helpEl.hidden = true; };
function wire(root) {
  root.addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b || !root.contains(b)) return;
    if (b.classList.contains('sh')) return;
    if (A2 && b.dataset.play && (e.target.dataset.stk || now() - kJust < 400)) { e.stopPropagation(); return; }
    if (b.dataset.play) { e.stopPropagation(); openMenu(b); return; }
    if (b.dataset.pair != null) { openPicker('constraints'); return; }
    if (b.dataset.sec && (b.classList.contains('add') || b.classList.contains('xf') || b.dataset.empty)) openPicker(b.dataset.sec);
  });
  root.addEventListener('pointerover', e => { const h = e.target.closest('.sh'); if (h && root.contains(h)) { const s = SEC[h.dataset.help]; helpOn(h, s.label, s.info); } });
  root.addEventListener('pointerout', e => { const h = e.target.closest('.sh'); if (h && !h.contains(e.relatedTarget)) helpOff(); });
}
function toast(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 2000); }

/* ================= A2 cover (round 4, his ask 2026-12-07: make the cover a 10). The gameday poster's pieces
   (poster-r1): stitched twill lettering (an svg per word: face, a wide edge in the second colour, a dashed thread,
   felt grain) and tape labels; the team patch (felt with a stitched ring) on jersey sleeve stripes (jersey-r5).
   Shut, the cover is two faces: the top strip (the outside of the last column, the part the cover does not hide)
   and the cover proper under the fold, printed as one so they read as one sheet with a fold across it. */
const tcv = document.createElement('canvas').getContext('2d'); let tfid = 0;
function stitch(txt, o) {
  const font = o.font || 'Alfa Slab One', w = o.w || 400, size = o.size, ew = o.ew || Math.round(size * .045), cap = size * (o.cap || .74), pad = ew + 12;
  tcv.font = `${w} ${size}px "${font}"`; const W = Math.ceil(tcv.measureText(txt).width + pad * 2 + (o.ls || 0) * txt.length), H = Math.ceil(cap + pad * 2); const id = 'tw' + (++tfid);
  const T = a => `<text x="${pad}" y="${pad + cap}" font-family="${font}" font-weight="${w}" font-size="${size}" letter-spacing="${o.ls || 0}" ${a}>${esc(txt)}</text>`;
  return `<svg class="tw" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg"><defs><filter id="${id}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="${tfid}" result="n"/><feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0" result="g"/><feComposite in="g" in2="SourceGraphic" operator="in" result="t"/><feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="t"/></feMerge></filter></defs>
  <g filter="url(#${id})">${T(`fill="${o.edge}" stroke="${o.edge}" stroke-width="${ew * 2}" stroke-linejoin="round"`)}${T(`fill="${o.face}"`)}</g>
  ${T(`fill="none" stroke="${o.thread}" stroke-width="${Math.max(2, size / 120)}" stroke-dasharray="${Math.max(5, size / 40)} ${Math.max(4, size / 60)}" stroke-linecap="round" opacity=".85"`)}</svg>`;
}
const tape = (txt, col, size, r) => `<div class="tp" style="--r:${r}deg"><span style="color:${col};font-size:${size}px">${esc(txt)}</span></div>`;
/* the scheme name without the team's own words: '49ers Wide Zone Offense' -> 'WIDE ZONE OFFENSE' */
function schemeShort() { const words = [SC.team, TEAM.name, 'San Francisco', 'Chicago', 'Washington', 'New England', 'Seattle'].filter(Boolean); let n = SC.name; words.forEach(w => { n = n.replace(new RegExp('^' + w + ' +', 'i'), ''); }); return n.toUpperCase(); }
function coverA2() {
  const dark = mix(INK, '#000000', .38), thread = mix(INK, '#000000', .3), sch = schemeShort().toUpperCase();
  const strip = `<div class="cv2 top"><span class="sleeve"></span><span class="cpatch"><img src="${LOGO}" alt=""></span><span class="speck"></span></div>`;
  const main = `<div class="cv2 main"><span class="speck"></span>
    <div class="cvk">${tape(sch, dark, 28, -2)}</div>
    <div class="cvt">${stitch('PLAY CALL', { font: 'Barlow Condensed', w: 800, size: 96, cap: .7, face: '#F4F1EA', edge: ACC, thread, ew: 4 })}${stitch('SHEET', { font: 'Barlow Condensed', w: 800, size: 150, cap: .7, face: '#F4F1EA', edge: ACC, thread, ew: 6 })}</div>
    <ol class="cvl">${SC.checks.map((c, i) => `<li><b>${i + 1}</b><span>${esc(c)}</span></li>`).join('')}</ol></div>`;
  return { strip, main };
}

/* ================= A: THE MAP FOLD =================
   pamphlet-r2's rig, kept: nested cells (a row of four, the second row hinged under the first), each cell a hinge with
   a printed inside and an outside face. Shut, the second row is folded up over the first and the cover (the back of
   the first bottom panel) faces out. Opening: the bottom row swings down, then the columns open like a map. */
function ideaA() {
  /* A2: panels a little wider (the X-Factor is gone, the section names are bigger), the sheet sits under the board title */
  /* A2: the top row holds the five-call sections, the bottom row the three-call ones, so the rows differ in height */
  const CW = A2 ? 372 : 340, CH = A2 ? 484 : 430, CH2 = A2 ? 352 : CH, L = A2 ? 276 : 250, TOP = A2 ? 214 : 196, CL = A2 ? 834 : 780, CT = 350;
  const PANELS = A2 ? [['formations', 'constraints'], ['run'], ['pass'], ['redZone'], ['beatMan'], ['beatZone'], ['bombs'], ['thirdLong']]
    : [['formations', 'constraints'], ['run'], ['pass'], ['xfactor', 'redZone'], ['beatMan'], ['beatZone'], ['bombs'], ['thirdLong']];
  const scene = $('#scene'), shadow = document.createElement('div'); shadow.className = 'shadow'; scene.appendChild(shadow);
  const pam = document.createElement('div'); pam.id = 'pamA'; if (A2) pam.className = 'v2'; scene.appendChild(pam);
  const cells = { c: [], d: [] };
  const face = (cls, html, back) => { const f = document.createElement('div'); f.className = 'face ' + cls + (cls === 'in' ? ' stock' : ''); f.innerHTML = html + '<span class="crease"></span>'; if (back) f.style.transform = back; return f; };
  const cover = `<div class="cover"><span class="patch"><img src="${LOGO}" alt=""></span><h2><small>THE ${esc(SC.name.toUpperCase())}</small>PLAY CALL SHEET</h2>
    <ul>${SC.checks.map(c => `<li><i></i>${esc(c)}</li>`).join('')}</ul><span class="open">OPEN IT UP</span></div>`;
  const CV = A2 ? coverA2() : null;
  const outside = k => A2 && k === 3 ? CV.strip : `<span class="topo"></span>`;
  const inside = i => (i === 0 && !A2 ? `<div class="ptitle"><img src="${LOGO}" alt=""><b>PLAY CALL SHEET</b></div>` : '') + PANELS[i].map(id => secHTML(id)).join('<div style="height:14px"></div>');
  let parent = pam;
  for (let col = 0; col < 4; col++) { const el = document.createElement('div'); el.className = 'cell'; el.style.cssText = `width:${CW}px;height:${CH}px;left:${col ? CW : 0}px;top:0;transform-origin:0 50%`;
    el.front = face('in', inside(col)); el.back = face('out', outside(col), 'rotateY(180deg)'); el.append(el.front, el.back); parent.appendChild(el); cells.c.push(el); parent = el; }
  parent = cells.c[0];
  for (let col = 0; col < 4; col++) { const el = document.createElement('div'); el.className = 'cell'; el.style.cssText = `width:${CW}px;height:${CH2}px;left:${col ? CW : 0}px;top:${col ? 0 : CH}px;transform-origin:${col ? '0 50%' : '50% 0'}`;
    el.front = face('in', inside(4 + col)); el.back = face('out', col ? outside(4 + col) : A2 ? CV.main : cover, col ? 'rotateY(180deg)' : 'rotateX(180deg)'); el.append(el.front, el.back); parent.appendChild(el); cells.d.push(el); parent = el; }
  wire(pam);
  let U = { v: STATIC ? 1 : 0, target: 1, user: false };
  pam.addEventListener('click', e => { if (U.v < .5) { U.target = 1; U.user = true; } });
  pam.addEventListener('pointerover', e => { if (U.v < .2 && !e.target.closest('.sh')) helpOn(pam, 'THE CALL SHEET', 'Opens the sheet: every call you have put on it, by situation.'); });
  pam.addEventListener('pointerleave', helpOff);
  function pose(T, dt, scripted) {
    const drop = STATIC ? 1 : backOut((T - .25) / .55);
    if (scripted) U.v = clamp((T - 1.15) / 1.9, 0, 1);
    else if (U.v !== U.target) { const sp = dt / 1.9; U.v = U.v < U.target ? Math.min(U.target, U.v + sp) : Math.max(U.target, U.v - sp); }
    const u = U.v, p1 = ease(u / .42), p2 = ease((u - .36) / .64);
    /* shut: columns fold forward, then the bottom row swings up in front, so its back (the cover) is the top layer */
    cells.d[0].style.transform = `translateZ(${(30 * (1 - p1)).toFixed(1)}px) rotateX(${178 * (1 - p1)}deg)`;
    for (let j = 1; j < 4; j++) { const a = (j % 2 ? -1 : 1) * 178 * (1 - p2); cells.c[j].style.transform = `rotateY(${a}deg)`; cells.d[j].style.transform = `rotateY(${a}deg)`; }
    const x = lerp(CL, L, p2), y = lerp(CT, TOP, p1) - (1 - drop) * 90, z = (1 - drop) * 260;
    pam.style.transform = `translate3d(${x}px,${y}px,${z}px)`; pam.style.opacity = clamp(drop * 3, 0, 1);
    const w = CW * (1 + 3 * p2), h = CH + CH2 * p1;
    shadow.style.cssText = `left:${x + 16 + (1 - drop) * 30}px;top:${y + 22 + (1 - drop) * 40}px;width:${w}px;height:${h}px;opacity:${clamp(drop, 0, 1) * .85}`;
    $('#fold').textContent = U.target ? 'Fold it up' : 'Open it';
  }
  function render(id, o) { PANELS.forEach((ids, i) => { if (!ids.includes(id)) return; const el = i < 4 ? cells.c[i] : cells.d[i - 4];
      const f = el.front; f.innerHTML = inside(i) + '<span class="crease"></span>'; squeeze();
      (o.added || []).forEach(pid => { const b = f.querySelector(`.cs[data-play="${pid}"]`); if (b && !STATIC) b.animate([{ transform: 'translateY(-26px) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, easing: 'cubic-bezier(.3,1.5,.5,1)' }); }); }); }
  /* a pair name too long for its half is squeezed sideways, never smaller than the type floor */
  const squeeze = () => (pam.querySelectorAll('.cvl li span').forEach(sp => { sp.style.transform = ''; const aw = 300, nw = sp.scrollWidth; if (nw > aw) sp.style.transform = `scaleX(${(aw / nw).toFixed(3)})`; }), pam.querySelectorAll('.pair .cs b')).forEach(b => { b.style.transform = ''; const aw = b.parentElement.clientWidth - 24, nw = b.scrollWidth; if (nw > aw) b.style.transform = `scaleX(${(aw / nw).toFixed(3)})`; });
  document.fonts.ready.then(squeeze);
  function renderAll() { PANELS.forEach((ids, i) => { const el = i < 4 ? cells.c[i] : cells.d[i - 4]; el.front.innerHTML = inside(i) + '<span class="crease"></span>'; }); squeeze(); }
  function deal() { if (STATIC) return; pam.querySelectorAll('.cs').forEach((b, i) => b.animate([{ transform: 'translateY(-26px) rotate(-3deg)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 360, delay: i * 45, easing: 'cubic-bezier(.3,1.5,.5,1)', fill: 'backwards' })); }
  const colOf = id => PANELS.findIndex(p => p.includes(id)) % 4;
  return { pose, render, renderAll, deal, dur: 3.2,
    pickAt: id => [colOf(id) < 2 ? L + 2 * CW + 20 : L + 20, 240],
    focus: id => { U.target = 1; U.user = true; const el = pam.querySelector(`.sec[data-sec="${id}"]`); if (el && !STATIC) el.animate([{ background: 'rgba(252,207,0,.35)' }, { background: 'transparent' }], { duration: 1100 }); },
    fold: () => { U.target = U.target ? 0 : 1; U.user = true; },
    props: t => A2 ? [{ kind: 'sticker', src: LOGO, opts: { shape: 'die-cut', finish: 'vinyl', size: 220 }, at: [98, 962], size: 118, rot: -6, finish: 'vinyl', lift: .12, delay: .7 }] : [
      { kind: 'polaroid', opts: { content: polaroid.facePrint('img/kamario.webp', t.primary), caption: 'X-Factor', width: 300, seed: 5, hold: 'none' }, at: [1760, 470], size: 230, rot: 4, finish: 'paper', curl: .012, lift: .45, delay: .5, pins: [[0, -.43, '#f2c230']] },
      { kind: 'sticker', src: LOGO, opts: { shape: 'die-cut', finish: 'vinyl', size: 200 }, at: [1765, 820], size: 150, rot: -8, finish: 'vinyl', lift: .12, delay: .7 },
    ],
    built: A2 ? `Title: ${TITLE_BUILT[TK_T]}; the Trail Pamphlet (pamphlet-r2) fold rig; the cover: stitched twill title and tape label (poster-r1 gameday poster), team patch on sleeve stripes (jersey-r5); the 3D cork board (grounds-r2 wallcork: lib/grounds cork, painted frame, push pins, its own mouse parallax); die cut logo sticker (lib/sticker.js); the calls on colour coded slips, one tint per section (the database call sheet); a kiss cut sticker sheet along the top with four peelable stickers (GO TO, OPENER, HOT, 2 MIN): the peel, carry and drop of paper-r1 Kisscut (kisscut.js), baked with the Vault die cut (paper-r1 sticker.bake)`
      : 'The Trail Pamphlet (pamphlet-r2): its fold rig (nested hinged cells, map open: the bottom row first, then the columns), team cover with the stitched patch, topo print on the outside; the 3D cork board (grounds-r2 wallcork: lib/grounds cork, painted frame, push pins); X-Factor polaroid (lib/polaroid.js) and die cut sticker (lib/sticker.js); the plays as printed strips in one ink per section' };
}

/* ================= B: THE ACCORDION =================
   Ten folds stand in a zigzag; the open one lies flat to the front, the rest crease away either side. A tab on every
   fold. The calls you can add to the open fold are pinned along the bottom of the board; press one and it flies up
   and is stapled in. */
function ideaB() {
  const W = 520, H = 510, TOPB = 212, X0 = 330, X1 = 1600, P = 2600, OX = 960, OY = 560;
  const ids = SC.sections.map(s => s.id), scene = $('#scene');
  let sel = Math.max(0, ids.indexOf(Q.get('sec') || 'run'));
  const folds = ids.map(id => { const f = document.createElement('div'); f.className = 'fold stock'; f.style.cssText = `width:${W}px;height:${H}px;left:0;top:0`; f.dataset.sec = id; scene.appendChild(f); return f; });
  const tabs = ids.map((id, i) => { const t = document.createElement('button'); t.type = 'button'; t.className = 'tab'; t.style.setProperty('--sc', SCOL[id]); t.textContent = TAB[id]; t.onclick = () => go(i); scene.appendChild(t); return t; });
  const label = document.createElement('div'); label.className = 'tapelabel'; label.style.cssText = 'left:250px;top:40px'; label.innerHTML = `${esc(TITLE)}<small>${SC.sections.length} SECTIONS</small>`; scene.appendChild(label);
  const opts = document.createElement('div'); opts.className = 'opts'; opts.style.cssText = 'left:250px;top:750px'; scene.appendChild(opts);
  const pg = [document.createElement('button'), document.createElement('button')]; pg.forEach((b, k) => { b.type = 'button'; b.className = 'pager'; b.style.cssText = `left:1752px;top:${k ? 910 : 790}px`; b.setAttribute('aria-label', k ? 'More calls' : 'Back');
    b.innerHTML = `<svg viewBox="0 0 24 24"><path d="${k ? 'M9 5l7 7-7 7' : 'M15 5l-7 7 7 7'}"/></svg>`; b.onclick = () => { page += k ? 1 : -1; drawOpts(); }; scene.appendChild(b); });
  let page = 0;
  const cur = ids.map(() => 0);
  const shade = folds.map(f => { const s = document.createElement('span'); s.className = 'shade'; return s; });
  const fill = i => { folds[i].innerHTML = secHTML(ids[i]); folds[i].appendChild(shade[i]); };
  ids.forEach((_, i) => fill(i)); folds.forEach(wire);
  function drawOpts() {
    const id = ids[sel], s = SEC[id]; let cards = [];
    if (s.kind === 'plays') cards = s.options.map(pid => ({ pid, b: PL(pid).name, s: PL(pid).formation, used: S[id].includes(pid) }));
    else if (s.kind === 'formations') cards = SC.formations.map(f => ({ form: 1, b: f.name, s: 'SET FOR THIS SCHEME', used: true }));
    else cards = [{ open: id, b: id === 'xfactor' ? 'Pick the X-Factor' : 'Pick the pairs', s: id === 'xfactor' ? 'The player and his call' : `${SC.pairs.length} pairs to pick from` }];
    const per = 12, pages = Math.max(1, Math.ceil(cards.length / per)); page = clamp(page, 0, pages - 1);
    opts.style.setProperty('--sc', SCOL[id]);
    opts.innerHTML = cards.slice(page * per, page * per + per).map((c, k) => `<button type="button" class="oc${c.used ? ' used' : ''}" ${c.pid ? `data-pid="${c.pid}"` : c.open ? `data-open="${c.open}"` : 'data-form="1"'} style="--pin:${['#d8262e', '#f2c230', '#2f5f8f', '#e8e2d4'][k % 4]};rotate:${((k * 37) % 5 - 2) * .6}deg"><b>${esc(c.b)}</b><span>${esc(c.s)}</span></button>`).join('');
    pg.forEach((b, k) => { b.hidden = pages < 2 || (k ? page >= pages - 1 : page <= 0); });
    if (!STATIC) opts.querySelectorAll('.oc').forEach((b, k) => b.animate([{ transform: 'translateY(40px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 300, delay: k * 25, easing: 'cubic-bezier(.3,1.4,.5,1)', fill: 'backwards' }));
  }
  opts.addEventListener('click', e => { const b = e.target.closest('.oc'); if (!b) return; const id = ids[sel], s = SEC[id];
    if (b.dataset.open) { openPicker(b.dataset.open); return; }
    if (b.dataset.form) { toast('The four looks are set for this scheme'); return; }
    const pid = b.dataset.pid; if (S[id].includes(pid)) { toast(`${PL(pid).name} is already on ${s.label}`); return; }
    if (S[id].length >= s.n) { toast(`${s.label} holds ${s.n}: take one off first`); return; }
    /* the card flies up into the open fold, then it is stapled in */
    const r = b.getBoundingClientRect(), sr = stage.getBoundingClientRect(), k = sr.width / 1920, ghost = b.cloneNode(true);
    ghost.style.cssText = `position:absolute;left:${(r.left - sr.left) / k}px;top:${(r.top - sr.top) / k}px;margin:0;z-index:30;transition:transform .42s cubic-bezier(.5,0,.3,1),opacity .42s`;
    $('#ui').appendChild(ghost); b.classList.add('used');
    const fr = folds[sel].getBoundingClientRect(); requestAnimationFrame(() => { ghost.style.transform = `translate(${(fr.left - r.left) / k + 40}px,${(fr.top - r.top) / k + 120}px) rotate(-4deg) scale(.9)`; ghost.style.opacity = '.2'; });
    setTimeout(() => { ghost.remove(); commit(id, S[id].concat(pid)); }, STATIC ? 0 : 420);
  });
  function go(i) { sel = i; page = 0; tabs.forEach((t, k) => t.classList.toggle('on', k === sel)); drawOpts(); pick.hidden = true; closeMenu(); syncRailSel(); }
  tabs.forEach((t, k) => t.classList.toggle('on', k === sel));
  /* every fold creases back from the open one, so the zigzag sits between the open fold and the board, never toward the camera */
  const sgn = i => i === sel ? -1 : (i > sel ? ((i - sel) % 2 ? 1 : -1) : ((sel - i) % 2 ? -1 : 1));
  const target = i => i === sel ? 0 : sgn(i) * 80;
  function pose(T, dt, scripted) {
    const stand = STATIC ? 1 : eOut((T - .2) / .8), open = STATIC ? 1 : ease((T - 1.0) / .9);
    ids.forEach((_, i) => { const rest = sgn(i) * 80, t = scripted ? (i === sel ? lerp(lerp(-89, rest, stand), 0, open) : lerp(sgn(i) * 89, rest, stand)) : target(i);
      cur[i] = scripted ? t : lerp(cur[i], t, clamp(dt * 7, 0, 1)); });
    let x = 0, z = 0; const pos = ids.map((_, i) => { const p = [x, z], th = cur[i] * Math.PI / 180; x += W * Math.cos(th); z += -W * Math.sin(th); return p; });
    const z0 = pos[sel][1]; pos.forEach(p => { p[1] -= z0; });
    const left = X0 + (X1 - X0 - x) / 2, rise = STATIC ? 0 : (1 - stand) * 120;
    ids.forEach((_, i) => { const th = cur[i], [px, pz] = pos[i];
      folds[i].style.transform = `translate3d(${left + px}px,${TOPB + rise}px,${pz}px) rotateY(${th}deg)`; folds[i].style.opacity = clamp(stand * 2, 0, 1);
      shade[i].style.opacity = (Math.abs(Math.sin(th * Math.PI / 180)) * (th > 0 ? .42 : .16)).toFixed(3);
      const r = th * Math.PI / 180, cx = left + px + W / 2 * Math.cos(r), cz = pz - W / 2 * Math.sin(r), k = P / (P - cz);
      const sx = OX + (cx - OX) * k, sy = OY + (TOPB + rise - OY) * k, tw = 60;
      tabs[i].style.left = (sx - tw / 2) + 'px'; tabs[i].style.width = tw + 'px'; tabs[i].style.top = (sy - tabs[i].offsetHeight + 6) + 'px'; tabs[i].style.opacity = clamp(stand * 2 - .4, 0, 1); });
    const op = STATIC ? 1 : eOut((T - 1.7) / .6); opts.style.opacity = op; label.style.opacity = STATIC ? 1 : eOut((T - .1) / .4);
  }
  function render(id, o) { const i = ids.indexOf(id); fill(i);
    (o.added || []).forEach(pid => { const b = folds[i].querySelector(`.cs[data-play="${pid}"]`); if (b && !STATIC) b.animate([{ transform: 'scale(1.08) rotate(-2deg)', boxShadow: '0 18px 24px rgba(0,0,0,.35)' }, { transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.3,1.6,.5,1)' }); });
    if (i === sel) drawOpts(); }
  function renderAll() { ids.forEach((_, i) => fill(i)); drawOpts(); }
  drawOpts();
  return { pose, render, renderAll, deal: () => { if (!STATIC) folds[sel].querySelectorAll('.cs').forEach((b, k) => b.animate([{ transform: 'translateY(-20px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, delay: k * 60, fill: 'backwards' })); },
    dur: 2.4, pickAt: () => [640, 250], focus: id => go(ids.indexOf(id)), fold: () => {}, sel: () => ids[sel],
    props: t => [
      { kind: 'polaroid', opts: { content: polaroid.facePrint('img/kamario.webp', t.primary), caption: 'X-Factor', width: 300, seed: 5, hold: 'none' }, at: [1730, 470], size: 220, rot: 5, finish: 'paper', curl: .012, lift: .45, delay: .5, pins: [[0, -.43, '#f2c230']] },
    ],
    built: 'The Trail Pamphlet (pamphlet-r2) stock and creases, folded as an accordion (ten folds, a coloured index tab on each, the open one flat to the front); the 3D cork board (grounds-r2 wallcork: lib/grounds cork, painted frame, push pins); the calls you can add pinned along the bottom as index cards (cork pins), stapled into the fold; kraft tape label (gameday-r3); X-Factor polaroid (lib/polaroid.js)' };
}

/* ================= C: THE GATEFOLD =================
   A program: the centre spread and two doors that fold in to meet in the middle. Shut, the doors' backs are the cover.
   Open: run first on the left door, the situations in the middle, the shots and the pairs on the right door. Every
   call is written in marker on a printed line; Recommended writes the whole sheet in, line by line. */
function ideaC() {
  const DW = 380, CW = 760, H = 790, GL = 600, TOPC = 250;
  const scene = $('#scene'), shadow = document.createElement('div'); shadow.className = 'shadow'; scene.appendChild(shadow);
  const gate = document.createElement('div'); gate.id = 'gate'; gate.style.cssText = `width:${CW}px;height:${H}px`; scene.appendChild(gate);
  const centre = document.createElement('div'); centre.className = 'gcentre stock lines'; gate.appendChild(centre);
  const mk = side => { const d = document.createElement('div'); d.className = 'door'; d.style.cssText = `width:${DW}px;height:${H}px;left:${side < 0 ? -DW : CW}px;transform-origin:${side < 0 ? '100% 50%' : '0 50%'}`;
    d.front = document.createElement('div'); d.front.className = 'face in stock lines'; d.back = document.createElement('div'); d.back.className = 'face out'; d.back.style.transform = 'rotateY(180deg)';
    d.append(d.front, d.back); gate.appendChild(d); return d; };
  const DL = mk(-1), DR = mk(1);
  const coverHTML = `<div class="cover" style="position:absolute;left:0;top:0;width:${CW}px;height:${H}px;padding:90px 120px"><span class="topo" style="position:absolute;inset:0;opacity:.16;background:var(--topo) 0 0/360px 360px"></span>
    <span class="patch" style="width:220px;height:220px"><img src="${LOGO}" alt="" style="width:160px"></span><h2 style="font-size:96px;margin-top:40px"><small style="font-size:34px">THE ${esc(SC.name.toUpperCase())}</small>PLAY CALL SHEET</h2>
    <ul style="margin-top:34px">${SC.checks.map(c => `<li style="font-size:34px"><i></i>${esc(c)}</li>`).join('')}</ul><span class="open" style="font-size:32px">OPEN IT UP</span></div>`;
  /* the left door's back shows the cover's left half, the right door's back the right half (mirrored by the flip) */
  DL.back.innerHTML = `<div style="position:absolute;left:0;top:0;width:${CW}px;height:${H}px">${coverHTML}</div>`;
  DR.back.innerHTML = `<div style="position:absolute;left:${-DW}px;top:0;width:${CW}px;height:${H}px">${coverHTML}</div>`;
  DL.back.style.transform = 'rotateY(180deg)'; DR.back.style.transform = 'rotateY(180deg)';
  /* the flip mirrors left and right: the left door, folded over, sits on the centre's left half and shows its back */
  const pen = () => { try { return window.pennant(Object.assign({}, TEAM, { primary: INK }), { style: 'big', text: 'X-FACTOR', sub: '', size: 330, pin: 'pins' }); } catch (e) { return ''; } };
  const fillL = () => { DL.front.innerHTML = linesHTML('run') + linesHTML('pass'); };
  const fillC = () => { centre.innerHTML = `<div class="gtitle"><img src="${LOGO}" alt=""><b>${esc(TITLE)}</b></div><div class="gform">${S.formations.map(f => `<span>${esc(f)}</span>`).join('')}</div>
    <div class="grid">${['beatMan', 'beatZone', 'thirdLong', 'redZone'].map(linesHTML).join('')}</div>`; };
  const fillR = () => { DR.front.innerHTML = `${secHTML('xfactor')}<div style="height:10px"></div>${linesHTML('bombs')}${linesHTML('constraints')}`; };
  /* a call too long for its line is squeezed sideways (never under the type floor) */
  /* the formation sits at the end of the line when there is room; with no room it gives way to the call */
  const fitW = root => root.querySelectorAll('.ln .w').forEach(w => { w.style.transform = ''; w.style.width = ''; w.style.marginRight = ''; w.style.flex = '';
    const fm = w.parentElement.querySelector('.fm'); if (fm) fm.hidden = false;
    let aw = w.clientWidth, nw = w.scrollWidth; if (fm && nw > aw + 1) { fm.hidden = true; aw = w.clientWidth; nw = w.scrollWidth; }
    if (nw > aw + 1) { w.style.width = nw + 'px'; w.style.flex = 'none'; w.style.transformOrigin = '0 50%'; w.style.transform = `scaleX(${(aw / nw).toFixed(3)})`; w.style.marginRight = (aw - nw) + 'px'; } });
  const fitAll = () => [DL.front, centre, DR.front].forEach(fitW);
  fillL(); fillC(); fillR(); document.fonts.ready.then(fitAll);
  [DL.front, centre, DR.front].forEach(wire);
  let U = { v: STATIC ? 1 : 0, target: 1 };
  gate.addEventListener('click', () => { if (U.v < .5) U.target = 1; });
  let writeT0 = 2.25;
  function lines() { return [...gate.querySelectorAll('.ln:not(.empty) .w')]; }
  function pose(T, dt, scripted) {
    const drop = STATIC ? 1 : backOut((T - .25) / .5);
    if (scripted) U.v = clamp((T - 1.0) / 1.2, 0, 1);
    else if (U.v !== U.target) { const sp = dt / 1.2; U.v = U.v < U.target ? Math.min(U.target, U.v + sp) : Math.max(U.target, U.v - sp); }
    const u = U.v, aL = 178 * (1 - ease(u / .85)), aR = -178 * (1 - ease((u - .15) / .85));
    DL.style.transform = `rotateY(${aL}deg)`; DR.style.transform = `rotateY(${aR}deg)`;
    const y = TOPC - (1 - drop) * 80, z = (1 - drop) * 240;
    gate.style.transform = `translate3d(${GL}px,${y}px,${z}px)`; gate.style.opacity = clamp(drop * 3, 0, 1);
    const ow = ease(u / .85), w = CW + DW * 2 * ow, x0 = GL - DW * ow;
    shadow.style.cssText = `left:${x0 + 18}px;top:${y + 24}px;width:${w}px;height:${H}px;opacity:${clamp(drop, 0, 1) * .85}`;
    /* the marker writes each call in, line by line */
    const L = lines(); L.forEach((el, i) => { const k = STATIC ? 1 : scripted ? clamp((T - writeT0 - i * .07) / .32, 0, 1) : el._w != null ? el._w : 1; el.style.setProperty('--wipe', ((1 - k) * 100).toFixed(1) + '%'); });
    $('#fold').textContent = U.target ? 'Fold it up' : 'Open it';
  }
  function render(id, o) {
    if (['run', 'pass'].includes(id)) fillL(); else if (['bombs', 'constraints', 'xfactor'].includes(id)) fillR(); else fillC(); fitAll();
    (o.added || []).forEach(pid => { const w = gate.querySelector(`.ln[data-play="${pid}"][data-sec="${id}"] .w`); if (w && !STATIC) { w._w = 0; const t0 = now(); const step = () => { w._w = clamp((now() - t0) / 380, 0, 1); w.style.setProperty('--wipe', ((1 - w._w) * 100) + '%'); if (w._w < 1) requestAnimationFrame(step); }; step(); } });
  }
  function renderAll() { fillL(); fillC(); fillR(); fitAll(); }
  function deal() { if (STATIC) return; const t0 = now(); lines().forEach((w, i) => { w._w = 0; }); const step = () => { const t = (now() - t0) / 1000; let more = false;
      lines().forEach((w, i) => { w._w = clamp((t - i * .07) / .32, 0, 1); if (w._w < 1) more = true; w.style.setProperty('--wipe', ((1 - w._w) * 100) + '%'); }); if (more) requestAnimationFrame(step); }; step(); }
  const side = id => ['run', 'pass'].includes(id) ? -1 : ['bombs', 'constraints', 'xfactor'].includes(id) ? 1 : 0;
  return { pose, render, renderAll, deal, dur: 4.2,
    pickAt: id => [side(id) < 0 ? 1100 : 230, 240],
    focus: id => { U.target = 1; const el = gate.querySelector(`.sec[data-sec="${id}"]`); if (el && !STATIC) el.animate([{ background: 'rgba(252,207,0,.35)' }, { background: 'transparent' }], { duration: 1100 }); },
    fold: () => { U.target = U.target ? 0 : 1; },
    props: t => [{ kind: 'pennant', team: t, opts: { style: 'big', text: 'X-FACTOR', sub: '', pin: 'none' }, at: [1395, 168], size: 330, rot: -3, finish: 'felt', lift: .5, delay: .4, pins: [[-.44, -.2, '#f2c230'], [-.44, .2, '#f2c230']] }],
    built: 'The Trail Pamphlet (pamphlet-r2) stock, creases and team cover, folded as a gatefold program (two doors on hinges); the 3D cork board (grounds-r2 wallcork: lib/grounds cork, painted frame); the calls written in marker (Permanent Marker) on printed ruled lines; X-Factor felt pennant (lib/pennant.js big word)' };
}

/* ================= the rail: Network and Install, then the sheet's own sections and tools ================= */
let rail = null;
const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
function icons() { Object.assign(TabSnap.ICON, {
  ins: IC('ins', '<rect x="6" y="4" width="21" height="25" rx="2"/>', '<rect x="6" y="4" width="21" height="25" rx="2"/><path d="M11 4v25"/><path d="M3 9.5h5M3 16.5h5M3 23.5h5"/><path d="M15 11h8M15 16h8M15 21h5"/>'),
  sheet: IC('sheet', '<rect x="6" y="4" width="20" height="25" rx="2"/>', '<rect x="6" y="4" width="20" height="25" rx="2"/><path d="M10 10h12M10 15h12M10 20h6"/><path d="m17 22 3 3 6-7"/>'),
  reco: IC('reco', '<path d="M16 3.5l3.6 7.6 8.2 1-6 5.7 1.6 8.2L16 22l-7.4 4 1.6-8.2-6-5.7 8.2-1Z"/>', '<path d="M16 3.5l3.6 7.6 8.2 1-6 5.7 1.6 8.2L16 22l-7.4 4 1.6-8.2-6-5.7 8.2-1Z"/>'),
  clear: IC('clear', '<path d="M6 21l10-10 7 7-6 6H9Z"/>', '<path d="M6 21l10-10 7 7-6 6H9Z"/><path d="M13 14l7 7"/><path d="M4 28h24"/>'),
}); }
const RAIL_A2 = ['run', 'pass', 'beatMan', 'beatZone', 'bombs', 'thirdLong'];
const railRows = () => SC.sections.filter(s => !A2 || RAIL_A2.includes(s.id)).map(s => ({ id: s.id, kind: 'pos', code: SHORT[s.id], n: count(s.id), lead: { none: true, name: s.label, line: `${count(s.id)} of ${s.n}` } }));
function buildRail() {
  icons(); const host = $('#railhost'); host.innerHTML = '';
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  rail = TabSnap.create(host, { stage, still: STATIC,
    home: [{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of the Phenom Offense.' },
           { id: 'install', icon: 'ins', short: 'INSTALL', word: 'The Install', sub: 'Back to the install', help: 'The Install|The looks, then the four sections, play by play.' }],
    area: { name: 'THE CALL SHEET', slim: 'SHEET', icon: 'sheet', fact: '', sfact: '', rows: railRows(),
      tools: [{ id: 'reco', icon: 'reco', short: 'RECOMMENDED', word: 'Use the recommended sheet', sub: '', help: 'Recommended|The sheet starts empty. Click the star to put the recommended call on every section.' },
              { id: 'save', icon: 'save', short: 'SAVE', word: 'Save the sheet', sub: '', help: 'Save|Keeps this sheet for next time.' },
              { id: 'clear', icon: 'clear', short: 'CLEAR', word: 'Clear the sheet', sub: '', help: 'Clear|Takes every call off. The four looks stay.' }] },
    colour: '#2A2622', accent: mix(INK, '#F6EEDC', .62),
    onRow: id => { IDEA.focus(id); },
    onTool: id => { if (id === 'reco') { S = reco(); save(); const rb = document.querySelector('.k-reco'); if (rb) rb.classList.add('used'); IDEA.renderAll(); IDEA.deal(); syncRail(); toast('The recommended sheet is on'); }
      else if (id === 'save') { save(); toast('Saved on this device'); }
      else { S = blank(); save(); IDEA.renderAll(); syncRail(); toast('Sheet cleared'); } },
    onOut: k => GO(k === 'install' ? 'install' : '') || toast(k === 'install' ? 'Back to the Install' : 'Kings Network'), onOpen: () => {} });
  host.style.setProperty('--area', '#2A2622'); host.style.setProperty('--p2', mix(INK, '#F6EEDC', .62)); host.style.setProperty('--sel', INK);
}

/* ================= P: the install goes on the sheet one section at a time ================= */
const ISETS = (window.INSTALL && window.INSTALL.sets) || [];
const homes = id => { const R = SC.recommended, h = SC.sections.filter(x => x.kind === 'plays' && (R[x.id] || []).includes(id)).map(x => x.id);
  return h.length ? h : [SC.plays[id] && SC.plays[id].type === 'Run Game' ? 'run' : 'pass']; };
const setDone = set => (set.plays || []).every(id => homes(id).every(h => (S[h] || []).includes(id)));
function installNext() {
  const k = ISETS.findIndex(x => !setDone(x));
  if (k < 0) { toast('The whole install is on the sheet'); return; }
  const have = new Set(ISETS.slice(0, k + 1).flatMap(x => x.plays || [])), R = SC.recommended;
  SC.sections.forEach(x => { if (x.kind !== 'plays') return;
    const want = (R[x.id] || []).filter(id => have.has(id)), extra = (S[x.id] || []).filter(id => !want.includes(id));
    ISETS[k].plays.forEach(id => { if (!(R[x.id] || []).includes(id) && homes(id).includes(x.id) && !extra.includes(id)) extra.push(id); });
    S[x.id] = want.concat(extra).slice(0, x.n); });
  if (R.xFactor && have.has(R.xFactor.play) && !S.xFactor) S.xFactor = Object.assign({}, R.xFactor);
  const onS = id => SC.sections.some(x => x.kind === 'plays' && (S[x.id] || []).includes(id));
  (R.constraints || []).forEach(i => { const pr = SC.pairs[i]; if (pr && onS(pr.base) && onS(pr.off) && !S.constraints.includes(i)) S.constraints.push(i); });
  save(); IDEA.renderAll(); IDEA.deal(); syncRail(); toast(`${ISETS[k].name} is on the sheet`);
}
function syncRail() { if (rail) rail.setRows(railRows()); syncRailSel(); if (titleUpd) titleUpd(); }

/* A2: the board title, three Vault title pieces on a switch (?title=1|2|3), centred over the sheet:
   1 Die cut header (the approved Formations screen's title, gd-header: die cut card stock, team ink on cream, the accent
     offset under it) with its printed band
   2 Fold title (hp-type-r1 piece 6, "Scheme Kings playbook names"): one folded card tile per letter, a kicker tag on top
   3 Colour block title (hp-type-r1 piece 2, the default screen title): a block of team ink wipes in, the name on it,
     an accent kicker tag and a count plate */
const TK_T = ['1', '2', '3'].includes(Q.get('title')) ? Q.get('title') : '1';
const TITLE_KIND = { '1': 'Die cut', '2': 'Fold tiles', '3': 'Colour block' };
const TITLE_BUILT = { '1': 'die cut header and printed band (the Formations screen, gd-header)', '2': 'Fold title (hp-type-r1 piece 6)', '3': 'Colour block title (hp-type-r1 piece 2)' };
let titleUpd = null;
function boardTitle() {
  const host = document.createElement('div'); host.id = 'btitle'; host.className = 'bt' + TK_T; $('#ui').insertBefore(host, $('#ui').firstChild);
  const NAME = TEAM.name.toUpperCase() + ' CALL SHEET', SCH = schemeShort().toUpperCase();
  if (TK_T === '1') host.innerHTML = `<div class="dc"><span class="b">${esc(NAME)}</span><span class="f">${esc(NAME)}</span></div>
    <div class="band"><span>THE ${esc(SC.name.toUpperCase())}</span><i></i><span class="n"></span></div>`;
  else if (TK_T === '2') { const ch = [...NAME], tw = Math.min(64, Math.floor((800 - 5 * ch.length) / ch.length));
    host.innerHTML = `<span class="kick">${esc(SC.name.toUpperCase())}</span><div class="tiles" style="--tw:${tw}px;--tf:${Math.round(tw * 1.12)}px">${ch.map((c, k) => c === ' ' ? '<i class="sp"></i>' : `<b style="--k:${k}">${esc(c)}</b>`).join('')}</div><span class="cnt n"></span>`; }
  else host.innerHTML = `<div class="blk"><span class="kick">${esc(SCH)}</span><b>${esc(NAME)}</b></div><div class="plate"><b class="n"></b><span>CALLS ON<br>THE SHEET</span></div>`;
  return () => { const n = SC.sections.filter(x => x.kind === 'plays').reduce((a, x) => a + S[x.id].length, 0);
    host.querySelectorAll('.n').forEach(e => { e.textContent = TK_T === '3' ? n : n + ' CALLS ON IT'; }); };
}


function syncRailSel() { if (rail && IDEA && IDEA.sel) rail.select(IDEA.sel(), false); }

/* ================= the board bar ================= */
function bar() {
  const add = (g, items, on) => { const host = document.querySelector(`#bar .grp[data-g="${g}"]`); items.forEach(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.classList.toggle('on', v === on);
    b.onclick = () => { const q = new URLSearchParams(location.search); q.set(g === 'team' ? 'team' : g === 'v' ? 'v' : g === 'title' ? 'title' : 'fill', v); q.delete('t'); location.search = q; }; host.appendChild(b); }); };
  add('team', ORDER.map(k => [k, TT[k].name]), TK);
  add('v', [['a2', 'A2 Map fold r2'], ['a', 'A Map fold'], ['b', 'B Accordion'], ['c', 'C Gatefold']], V);
  add('fill', [['reco', 'Recommended'], ['blank', 'Empty']], Q.get('fill') || '');
  if (A2) add('title', Object.entries(TITLE_KIND).map(([k, n]) => [k, k + ' ' + n]), TK_T);
  $('#built').innerHTML = `<b>Built from:</b> ${esc(IDEA.built)}. Wiring: the database call sheet (gp-sheet-offense.js), data from the scheme file (src/build-data.py, any scheme).`;
}

/* ================= boot ================= */
(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', '500 40px Barlow', '400 40px "Alfa Slab One"', '400 40px "Permanent Marker"', '400 100px "Bowlby One"', '700 100px Oswald'].map(f => document.fonts.load(f).catch(() => {})));
  const file = await (await fetch(LIB + 'teams.json')).json();
  const raw = TK === 'msstate' ? { name: 'Bulldogs', city: 'Mississippi State', short: 'MSU', league: 'College', logo: 'lg-msstate.png', primary: '#702e3e', secondary: '#c2c5c8', accent: '#FFFFFF', pennantLogo: 'tone' } : TK === '49ers' ? { name: '49ers', city: 'San Francisco', short: 'SF', league: 'NFL', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', pennantLogo: 'tone' } : file[TK];
  const t = await ground.prep(raw, TEAM.base);
  IDEA = V === 'a' || A2 ? ideaA() : V === 'b' ? ideaB() : ideaC();
  /* P (his note 12-07, how it runs in the video): each press puts the next install section's plays on the sheet, in the
     sections the recommended sheet has them (Base Offense, then Veer N Shoot, Explosive Offense, Scheme Kings). */
  addEventListener('keydown', e => { if ((e.key !== 'p' && e.key !== 'P') || e.ctrlKey || e.metaKey || e.altKey) return;
    if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '')) return; e.preventDefault(); installNext(); });
  if (A2) { stickerSheet(); titleUpd = boardTitle(); titleUpd();
    /* the title sits on the left over the sheet; the name shrinks to keep it inside 800 px, clear of the sticker sheet; the small words never shrink */
    const bt = $('#btitle'), nm = bt.querySelector('.dc') || bt.querySelector('.blk b');
    if (nm) { let f = parseFloat(getComputedStyle(nm).fontSize); while (bt.offsetWidth > 800 && f > 56) { f -= 4; nm.style.fontSize = f + 'px'; } } }
  bar(); buildRail(); syncRailSel();
  const AT = Q.get('t') != null ? +Q.get('t') : null;
  const opts = { ground: 'cork', team: t, groundOpts: {}, static: STATIC || PT != null, at: AT, framing: 'menu', keyAz: -128, keyElev: 30, keyK: 2.1, spotK: 2.4,
    frames: { menu: { pitch: 82, target: [0, 0, 0], width: +Q.get('w') || 196 } }, props: IDEA.props(t) };
  const st = window.st = await GroundStage.create($('#gl'), opts); attachPins(st);
  if (STATIC || PT != null) { st.frame(); st.frame(); }
  /* the clock: the entrance runs on its own (scripted) until it ends; after that the folds follow the presses */
  let t0 = now(), at = AT, last = now(), D = IDEA.dur;
  const loop = () => { const n = now(), dt = Math.min(.05, (n - last) / 1000); last = n;
    const T = PT != null ? PT : STATIC ? 99 : at != null ? at : (n - t0) / 1000, scripted = PT != null || (!STATIC && (at != null || T < D));
    IDEA.pose(T, dt, scripted);
    if (!STATIC && at == null) { $('#t').value = Math.round(clamp(T / D, 0, 1) * 1000); $('#tv').textContent = T >= D ? 'done' : T.toFixed(1) + ' s'; }
    requestAnimationFrame(loop); };
  requestAnimationFrame(loop);
  $('#replay').onclick = () => { at = null; t0 = now(); st.o.at = null; st.replay && st.replay(); };
  $('#fold').onclick = () => { at = null; t0 = now() - D * 1000; IDEA.fold(); };
  $('#t').oninput = e => { at = +e.target.value / 1000 * D; st.o.at = at; st.dirty = true; $('#tv').textContent = at.toFixed(1) + ' s'; };
  $('#dl').onclick = async () => {
    const out = GroundStage.U.canvas(1920, 1080), x = out.getContext('2d'); x.drawImage(st.still(), 0, 0);
    const ui = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, filter: n => !(n.id === 'gl' || (n.classList && n.classList.contains('loadmsg'))) });
    x.drawImage(ui, 0, 0); const blob = await new Promise(r => out.toBlob(r, 'image/png')), NAME = `call-sheet-r1-${V}-${TK}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
  if (STATIC) stage.classList.add('static');
  stage.classList.remove('loading'); window.__ready = true; window.__sheet = { S, IDEA, openPicker, openMenu: id => openMenu(document.querySelector(`[data-play="${id}"]`)) };
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
