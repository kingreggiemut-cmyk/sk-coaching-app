/* board.js: Board round 1, the pinboard three ways. One engine (the old board's job from scheme.js boardStage /
   boardWire: tags round the scheme, plays pinned under a tag, the string, the tray, pan and zoom) and three skins from
   the Vault. The board keeps its own save (localStorage phenom-board, the old plan.board shape: names, cases, pins). */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), STATIC = Q.get('static') === '1', EMPTY = Q.get('empty') === '1';
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');   // in the Phenom Offense Site
const V = /^[abc]$/.test(Q.get('v')) ? Q.get('v') : 'a';
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const stage = $('#stage'), wall = $('#wall'), cv = $('#cv'), items = $('#items'), web = $('#web');
const PLAYS = window.PLAYS, PL = Object.fromEntries(PLAYS.map(p => [p.id, p]));
const ART = id => `vendor/cards/${id}.svg`;

/* the old board's starting tags and inks (scheme.js ANSWER_COLS), and the colours a new tag takes */
const TAGS0 = [{ id: 'man', label: 'Vs Man', c: '#c2554e' }, { id: 'zone', label: 'Vs Zone', c: '#1b8a80' },
  { id: 'blitz', label: 'Vs the Blitz', c: '#7a5cc2' }, { id: 'money', label: 'Money Downs', c: '#b98a1c' }];
const MORE_C = ['#2e7d43', '#1E54B7', '#b3541e', '#a0342e'];
/* the seed: his Attack It answers from the Phenom game plan (Man; Cover 3; Zero man and blitz; third and short, third and long) */
const SEED = { man: ['empty-fk-bubble-post', 'strong-flood', 'flood-swap'], zone: ['empty-bubble-spot', 'pa-choice-comebacks'],
  blitz: ['empty-bubble-screen', 'pa-slot-cross'], money: ['stick-z-comeback', 'pa-deep-choice'] };

/* ================= the model ================= */
const KEY = 'phenom-board';
let B = null;
function fresh() { return { tags: TAGS0.map(t => Object.assign({}, t)), pins: EMPTY ? [] : Object.entries(SEED).flatMap(([t, ids]) => ids.map((pk, k) => ({ id: `p-${t}-${k}`, tag: t, pk }))), pos: {} }; }
function load() { if (STATIC || EMPTY) return fresh(); try { const s = JSON.parse(localStorage.getItem(KEY) || 'null'); if (s && s.tags && s.pins) return Object.assign({ pos: {} }, s); } catch (e) {} return fresh(); }
function save() { if (STATIC || EMPTY) return; try { localStorage.setItem(KEY, JSON.stringify(B)); } catch (e) {} }
B = load();

/* where things sit: the tags on an ellipse round the hub (upper left, upper right, lower right, lower left first),
   each tag's pins in a row out past it. A dragged item keeps its own spot (B.pos). */
const W2 = 1060, H2 = 660;
function tagSpot(i, n) {
  const base = [210, 330, 30, 150], a = (n <= 4 ? base[i] : 210 + i * 360 / n) * Math.PI / 180;
  return { x: Math.round(Math.cos(a) * 520), y: Math.round(Math.sin(a) * 230) };
}
function layout() {
  const P = {}; P.hub = { x: 0, y: 0 };
  B.tags.forEach((t, i) => { P['t:' + t.id] = B.pos['t:' + t.id] || tagSpot(i, B.tags.length); });
  B.tags.forEach(t => { const tp = P['t:' + t.id], mine = B.pins.filter(p => p.tag === t.id), up = tp.y < 0 ? -1 : 1, out = tp.x < 0 ? -1 : 1;
    mine.forEach((p, k) => { P[p.id] = B.pos[p.id] || { x: Math.round(tp.x + out * (k * 370 - (mine.length > 2 ? 230 : 120))), y: tp.y + up * 290 }; }); });
  return P;
}

/* ================= the skins: hub, tag, pin, string ================= */
const SKIN = {
  a: {
    hub() { const d = document.createElement('div'); d.className = 'hubw'; d.style.cssText = 'display:flex;flex-direction:column;align-items:center';
      const box = document.createElement('div'); box.style.cssText = 'position:relative;width:280px;height:250px'; d.appendChild(box);
      box.appendChild(sticker('vendor/lg-msstate.png', { shape: 'die-cut', finish: 'vinyl', size: 250, tilt: -4, x: 140, y: 125 }));
      d.insertAdjacentHTML('beforeend', '<div class="hubtape">PHENOM OFFENSE</div>'); return d; },
    tag(t) { return `<div class="tg" style="--tc:${t.c};rotate:${(hash(t.id) % 5 - 2) * .9}deg">${esc(t.label.toUpperCase())}</div>`; },
    pin(p) { const w = document.createElement('div'); w.style.position = 'relative';
      const pl = polaroid({ content: `<div class="cart"><img src="${ART(p.pk)}" alt="" draggable="false"></div>`, caption: '', tilt: (hash(p.id) % 7 - 3) * 1.1, hold: 'pin', width: 300, seed: hash(p.id) % 997 });
      pl.style.position = 'relative'; w.appendChild(pl); w.insertAdjacentHTML('beforeend', `<div class="nm">${esc(PL[p.pk].name.toUpperCase())}</div>`); return w; },
    str(a, b, c) { const mx = (a.x + b.x) / 2, my = Math.max(a.y, b.y) + 26 + Math.abs(a.x - b.x) * .04, d = `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
      return `<path d="${d}" stroke="rgb(0 0 0/.35)" stroke-width="5" fill="none" transform="translate(4 6)"/><path d="${d}" stroke="#b3262e" stroke-width="4.5" fill="none"/><path d="${d}" stroke="#e8565c" stroke-width="1.4" fill="none" stroke-dasharray="3 7"/>`; },
    async surface() {   // the fixed board: cork under the camera, the frame rail over it (the items slide under the rail)
      netSky($('#sky'), $('#stars'), { c1: '#702e3e', c3: '#c2c5c8', still: STATIC || RM });
      const bd = await ground.cork({ primary: '#702e3e', secondary: '#c2c5c8' }, { w: 1380, h: 796, frame: 'wood', frameW: 34, seed: 7 });
      const c1 = $('#corkbd'), c2 = $('#frame'); c1.width = c2.width = 1380; c1.height = c2.height = 796;
      c1.getContext('2d').drawImage(bd, 0, 0); const x = c2.getContext('2d'); x.drawImage(bd, 0, 0); x.clearRect(34, 34, 1380 - 68, 796 - 68); },
  },
  b: {
    hub() { const d = document.createElement('div'); d.innerHTML = `<div class="card"><img src="vendor/lg-msstate.png" alt="Mississippi State" draggable="false"><b>PHENOM OFFENSE</b></div>`; return d.firstElementChild; },
    tag(t) { return `<div class="tg" style="--tc:${t.c};rotate:${(hash(t.id) % 5 - 2) * .8}deg"><span>${esc(t.label.toUpperCase())}</span></div>`; },
    pin(p) { const pl = PL[p.pk]; return `<div class="sheet" style="rotate:${(hash(p.id) % 7 - 3) * .9}deg"><i class="tape"></i><img src="${ART(p.pk)}" alt="" draggable="false"><b>${esc(pl.name.toUpperCase())}</b><i>${esc(pl.formation.toUpperCase())}</i></div>`; },
    str(a, b) { const mx = (a.x + b.x) / 2 + (b.y - a.y) * .08, my = (a.y + b.y) / 2 + 30, d = `M${a.x} ${a.y} Q${mx} ${my} ${b.x} ${b.y}`;
      return `<path d="${d}" stroke="rgb(0 0 0/.3)" stroke-width="6" fill="none" transform="translate(3 5)"/><path d="${d}" stroke="#b8925c" stroke-width="5.5" fill="none"/><path d="${d}" stroke="#e2c48e" stroke-width="2" fill="none" stroke-dasharray="6 6"/>`; },
    surface() {},
  },
  c: {
    hub() { const d = document.createElement('div'); d.className = 'hubw'; const box = document.createElement('div'); box.style.cssText = 'position:relative;width:300px;height:260px'; d.appendChild(box);
      box.appendChild(sticker('vendor/lg-msstate.png', { shape: 'die-cut', finish: 'vinyl', size: 270, tilt: 3, x: 150, y: 130 }));
      d.insertAdjacentHTML('beforeend', '<b>PHENOM OFFENSE</b>'); return d; },
    tag(t) { const w = Math.max(300, 40 + t.label.length * 30), h = 104, box = document.createElement('div'); box.className = 'stk'; box.style.cssText = `position:relative;width:${w}px;height:${h}px`;
      box.appendChild(sticker(`<div style="width:100%;height:100%;display:grid;place-items:center;background:${t.c};color:#FBF6EA;font:400 54px/1 Anton;letter-spacing:.01em;white-space:nowrap">${esc(t.label.toUpperCase())}</div>`,
        { shape: 'rounded', finish: 'vinyl', size: w, h, radius: 20, border: 9, tilt: (hash(t.id) % 5 - 2) * 1.2, x: w / 2, y: h / 2 })); return box; },
    pin(p) { return `<div style="rotate:${(hash(p.id) % 7 - 3) * .8}deg"><div class="card"><img src="${ART(p.pk)}" alt="" draggable="false"><i class="wt l"></i><i class="wt r"></i></div><div class="nm">${esc(PL[p.pk].name.toUpperCase())}</div></div>`; },
    str(a, b, c) { const dx = b.x - a.x, dy = b.y - a.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L * 11, ny = dx / L * 11;
      return `<polygon points="${a.x + nx},${a.y + ny} ${b.x + nx},${b.y + ny} ${b.x - nx},${b.y - ny} ${a.x - nx},${a.y - ny}" fill="rgb(0 0 0/.28)" transform="translate(3 5)"/>` +
        `<polygon points="${a.x + nx},${a.y + ny} ${b.x + nx},${b.y + ny} ${b.x - nx},${b.y - ny} ${a.x - nx},${a.y - ny}" fill="${c}" opacity=".88"/>` +
        `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="rgb(255 255 255/.22)" stroke-width="2"/>`; },
    surface() {},
  },
}[V];
function hash(s) { return [...String(s)].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7); }

/* ================= build ================= */
let POS = {}, EL = {};
function build() {
  items.innerHTML = ''; EL = {}; POS = layout();
  const add = (id, cls, content, help) => { const el = document.createElement('div'); el.className = 'it ' + cls; el.dataset.id = id; if (help) el.dataset.help = help;
    if (typeof content === 'string') el.innerHTML = content; else el.appendChild(content);
    el.style.left = POS[id].x + 'px'; el.style.top = POS[id].y + 'px'; items.appendChild(el); EL[id] = el; return el; };
  add('hub', 'hub', SKIN.hub(), 'The Phenom Offense: every tag hangs off it.');
  B.tags.forEach(t => { const el = add('t:' + t.id, 'tag', SKIN.tag(t), `${t.label}: drag a play onto it to pin an answer. Click it to light its web.`); el.dataset.tag = t.id; el.style.zIndex = 4; });
  B.pins.forEach(p => { const el = add(p.id, 'pin', SKIN.pin(p), `${PL[p.pk].name} under ${tagOf(p.tag).label}. Drag it to move it; the cross takes it down.`);
    el.insertAdjacentHTML('beforeend', '<button class="x" type="button" aria-label="Take it down">&times;</button>'); el.style.zIndex = 3; });
  if (!B.pins.length) { const how = document.createElement('div'); how.className = 'it how'; how.dataset.id = 'how';
    how.innerHTML = `<div style="width:520px;padding:26px 30px;background:var(--cream);color:var(--ink);rotate:-1.2deg;box-shadow:4px 14px 24px rgb(0 0 0/.5);position:relative"><i class="tape" style="left:200px;top:-14px;width:120px;height:36px;rotate:2deg"></i>
      <b style="display:block;font:400 56px/1 Anton;color:var(--team)">NOTHING PINNED YET</b><p style="margin:12px 0 0;font:600 32px/1.25 Barlow">A pin is a play under a tag: when they do this, you go to that. Drag a play from your plays onto a tag.</p></div>`;
    POS.how = { x: 0, y: 470 }; how.style.left = '0px'; how.style.top = '470px'; items.appendChild(how); }
  strings(); tray(); count();
}
const tagOf = id => B.tags.find(t => t.id === id) || { label: id, c: '#702e3e' };
function strings() {
  const at = id => ({ x: POS[id].x + W2, y: POS[id].y + H2 });
  let s = '';
  B.tags.forEach(t => { s += `<g class="str" data-tag="${t.id}">${SKIN.str(at('hub'), at('t:' + t.id), t.c)}</g>`; });
  B.pins.forEach(p => { s += `<g class="str" data-tag="${p.tag}">${SKIN.str(at('t:' + p.tag), at(p.id), tagOf(p.tag).c)}</g>`; });
  web.innerHTML = s;
}
function count() { $('#count').textContent = `${B.tags.length} TAGS · ${B.pins.length} PINNED`; }
function tray() {
  const n = id => B.pins.filter(p => p.pk === id).length;
  $('#trayn').textContent = PLAYS.length;
  $('#list').innerHTML = PLAYS.map(p => `<div class="row" data-pk="${p.id}" data-help="${esc(p.name)} (${esc(p.formation)}): drag it onto a tag."><img src="${ART(p.id)}" alt="" draggable="false"><span><b>${esc(p.name.toUpperCase())}</b><i>${esc(p.formation.toUpperCase())}</i></span>${n(p.id) ? `<span class="n">${n(p.id)}</span>` : '<span></span>'}</div>`).join('');
}

/* ================= the camera: drag the wall to pan, wheel and the buttons to zoom ================= */
const cam = { x: 0, y: 0, z: 1 };
const apply = () => { cv.style.transform = `translate(${cam.x.toFixed(1)}px,${cam.y.toFixed(1)}px) scale(${cam.z.toFixed(4)})`; };
function fit() {
  const xs = Object.values(POS).map(p => p.x), ys = Object.values(POS).map(p => p.y);
  const minx = Math.min(...xs) - 240, maxx = Math.max(...xs) + 240, miny = Math.min(...ys) - 228, maxy = Math.max(...ys) + 250;
  const FR = V === 'a' ? 44 : 0;   // A: fit inside the frame rail
  cam.z = Math.min((1380 - 2 * FR) / (maxx - minx), (796 - 2 * FR) / (maxy - miny), 1); cam.x = 690 - (minx + maxx) / 2 * cam.z; cam.y = 398 - (miny + maxy) / 2 * cam.z; apply();
}
let SCALE = 1;   // the stage's own scale in the window
const toWorld = (cx, cy) => { const r = wall.getBoundingClientRect(); return { x: ((cx - r.left) / SCALE - cam.x) / cam.z, y: ((cy - r.top) / SCALE - cam.y) / cam.z }; };
function zoomAt(f, cx, cy) { const r = wall.getBoundingClientRect(), px = cx == null ? 690 : (cx - r.left) / SCALE, py = cy == null ? 398 : (cy - r.top) / SCALE;
  const nz = Math.max(.35, Math.min(1.6, cam.z * f)); cam.x = px - (px - cam.x) * nz / cam.z; cam.y = py - (py - cam.y) * nz / cam.z; cam.z = nz; apply(); }
wall.addEventListener('wheel', e => { e.preventDefault(); zoomAt(Math.exp(-e.deltaY * .0015), e.clientX, e.clientY); }, { passive: false });
$$('#hud [data-z]').forEach(b => b.onclick = () => b.dataset.z === 'fit' ? fit() : zoomAt(b.dataset.z === 'in' ? 1.2 : 1 / 1.2));

/* ================= pointer: pan, move an item, tap a tag ================= */
let ARMED = null, LIT = null;
function light(tag) {
  LIT = tag; $$('.it').forEach(el => el.classList.toggle('dim', !!tag && !(el.dataset.id === 'hub' || el.dataset.tag === tag || (B.pins.find(p => p.id === el.dataset.id) || {}).tag === tag)));
  $$('.str').forEach(g => g.classList.toggle('dim', !!tag && g.dataset.tag !== tag));
}
wall.addEventListener('pointerdown', e => {
  if (e.target.closest('#hud,#tagform')) return;
  const x = e.target.closest('.x');
  if (x) { const id = x.closest('.it').dataset.id; B.pins = B.pins.filter(p => p.id !== id); delete B.pos[id]; save(); build(); light(LIT); return; }
  const it = e.target.closest('.it'); const sx = e.clientX, sy = e.clientY; let moved = false;
  wall.setPointerCapture(e.pointerId);
  const base = it ? Object.assign({}, POS[it.dataset.id]) : { x: cam.x, y: cam.y };
  if (it) it.classList.add('drag'); else wall.classList.add('panning');
  const mv = ev => { const dx = (ev.clientX - sx) / SCALE, dy = (ev.clientY - sy) / SCALE; if (Math.hypot(dx, dy) > 4) moved = true;
    if (it) { const id = it.dataset.id; POS[id] = { x: Math.round(base.x + dx / cam.z), y: Math.round(base.y + dy / cam.z) }; it.style.left = POS[id].x + 'px'; it.style.top = POS[id].y + 'px'; strings(); light(LIT); }
    else { cam.x = base.x + dx; cam.y = base.y + dy; apply(); } };
  const up = () => { wall.removeEventListener('pointermove', mv); wall.removeEventListener('pointerup', up); wall.removeEventListener('pointercancel', up);
    wall.classList.remove('panning'); if (it) it.classList.remove('drag');
    if (it && moved && it.dataset.id !== 'how') { B.pos[it.dataset.id] = POS[it.dataset.id]; save(); }
    if (!moved) { if (it && it.dataset.tag) { const t = it.dataset.tag; ARMED = ARMED === t ? null : t; $$('.it.tag').forEach(el => el.classList.toggle('armed', el.dataset.tag === ARMED)); light(ARMED); }
      else if (!it) { ARMED = null; $$('.it.tag').forEach(el => el.classList.remove('armed')); light(null); } } };
  wall.addEventListener('pointermove', mv); wall.addEventListener('pointerup', up); wall.addEventListener('pointercancel', up);
});

/* ================= the tray: drag a play onto a tag (or tap a tag, then a play) ================= */
function pin(tag, pk, at) {
  if (B.pins.some(p => p.tag === tag && p.pk === pk)) { const el = EL[B.pins.find(p => p.tag === tag && p.pk === pk).id]; el && el.animate([{ transform: 'translate(-50%,-50%) scale(1.08)' }, { transform: 'translate(-50%,-50%)' }], 300); return; }
  const id = 'p' + Date.now().toString(36); B.pins.push({ id, tag, pk }); if (at) B.pos[id] = at; save(); build(); light(LIT);
  const el = EL[id]; if (el && !RM) el.animate([{ transform: 'translate(-50%,-90%) scale(1.15) rotate(-6deg)', opacity: 0 }, { transform: 'translate(-50%,-50%)', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2,1.4,.4,1)' });
}
$('#list').addEventListener('pointerdown', e => {
  const row = e.target.closest('.row'); if (!row) return; e.preventDefault();
  const pk = row.dataset.pk, sx = e.clientX, sy = e.clientY; let gh = null, hot = null;
  const mv = ev => { if (!gh && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 6) { gh = document.createElement('div'); gh.className = 'ghost'; gh.textContent = PL[pk].name.toUpperCase(); document.body.appendChild(gh); }
    if (!gh) return; gh.style.left = ev.clientX + 'px'; gh.style.top = ev.clientY + 'px';
    const over = document.elementsFromPoint(ev.clientX, ev.clientY).find(n => n.classList && n.classList.contains('tag'));
    if (over !== hot) { if (hot) hot.classList.remove('hot'); hot = over || null; if (hot) hot.classList.add('hot'); } };
  const up = ev => { removeEventListener('pointermove', mv); removeEventListener('pointerup', up);
    if (gh) { gh.remove(); if (hot) { hot.classList.remove('hot'); pin(hot.dataset.tag, pk); } else if (document.elementsFromPoint(ev.clientX, ev.clientY).includes(wall)) {
        const w = toWorld(ev.clientX, ev.clientY), near = B.tags.map(t => [t, Math.hypot(POS['t:' + t.id].x - w.x, POS['t:' + t.id].y - w.y)]).sort((a, b) => a[1] - b[1])[0];
        if (near) pin(near[0].id, pk, { x: Math.round(w.x), y: Math.round(w.y) }); } }
    else if (ARMED) pin(ARMED, pk); };
  addEventListener('pointermove', mv); addEventListener('pointerup', up);
});

/* ================= a new tag ================= */
const form = $('#tagform');
$('#newtag').onclick = () => { form.hidden = false; $('#tagname').value = ''; $('#tagname').focus(); };
$('#tagx').onclick = () => { form.hidden = true; };
form.onsubmit = e => { e.preventDefault(); const label = $('#tagname').value.trim(); if (!label) return;
  const id = 'tag' + Date.now().toString(36), c = MORE_C[(B.tags.length - 4 + MORE_C.length * 4) % MORE_C.length];
  B.tags.push({ id, label, c }); B.tags.forEach(t => delete B.pos['t:' + t.id]); form.hidden = true; save(); build(); fit(); };

/* ================= help: opens only after the pointer rests 1 s, closes when it leaves ================= */
const help = $('#help'); let hT = 0, hEl = null, hx = 0, hy = 0;
addEventListener('pointermove', e => { hx = e.clientX; hy = e.clientY; });
document.addEventListener('pointerover', e => {
  const el = e.target.closest('[data-help]'); if (el === hEl) return;
  clearTimeout(hT); help.hidden = true; hEl = el; if (!el) return;
  hT = setTimeout(() => { help.textContent = el.dataset.help; help.hidden = false; const r = help.getBoundingClientRect();
    help.style.left = Math.min(innerWidth - r.width - 12, hx + 16) + 'px'; help.style.top = Math.min(innerHeight - r.height - 12, hy + 18) + 'px'; }, 1000);
});
document.addEventListener('pointerout', e => { if (hEl && !hEl.contains(e.relatedTarget)) { clearTimeout(hT); help.hidden = true; hEl = null; } });
addEventListener('pointerdown', () => { clearTimeout(hT); help.hidden = true; });

/* ================= the frame ================= */
function fitStage() { const bh = $('#bar').offsetHeight, w = innerWidth, h = innerHeight - bh; SCALE = Math.min(w / 1920, h / 1080);
  $('#wrap').style.bottom = bh + 'px'; stage.style.transform = `translate(${((w - 1920 * SCALE) / 2).toFixed(1)}px,${((h - 1080 * SCALE) / 2).toFixed(1)}px) scale(${SCALE.toFixed(5)})`; }
addEventListener('resize', fitStage);
function kraft() { const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), im = x.createImageData(120, 120);
  for (let i = 0; i < im.data.length; i += 4) { const v = 100 + Math.random() * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 46; }
  x.putImageData(im, 0, 0); stage.style.setProperty('--kraft-png', `url(${c.toDataURL()})`); }
$('#back').onclick = () => { if (NETW) NETW.location.hash = ''; };

const BUILT = {
  a: 'A The Scout Wall, his pick. The board is the framed cork board from the Vault grounds (grounds-b ground.cork on lib/cork.js, the wood frame painted in team maroon): it stays fixed on the wall, only the string and the plays pan and zoom, and they slide under the frame rail. Behind it, the TV network’s living night sky (net.js drawSky and drawStars, vendor/sky.js). Hub: the team logo as a die cut vinyl sticker (lib/sticker.js) over a cream tape name. Tags: cream tape labels in each tag’s ink with a push pin. Pins: polaroids of the real play cards (lib/polaroid.js, the H&P Scout Board) with the name on a cream strip. The web: red string with a little slack, hub to tag to play',
  b: 'B The Desk. The desk ground from History & Personnel and Story (sk-hp-r1 A), so the three rooms match. Hub: a manila folder card with the logo. Tags: ruled index cards rubber stamped in the tag’s ink (the H&P facts stamp). Pins: cream stock sheets held with kraft tape, the play card, the name and the formation. The web: kraft twine',
  c: 'C The Team Wall. The painted team wall (sk-hp-r1 B, grounds-r2 wall). Hub: the logo as a die cut vinyl sticker with the name on cream tape. Tags: rounded die cut vinyl stickers in each tag’s colour (lib/sticker.js, the H&P sticker picker). Pins: the play cards taped up with white tape and a team name strip. The web: straight tape lines in the tag’s colour, the way a coach tapes up a wall',
}[V];
$('#built').innerHTML = `<b>Built from:</b> ${BUILT}. Shared: the old board’s job and controls (scheme.js boardStage and boardWire: tags round the scheme, drag a play from your plays onto a tag, tap a tag then a play, drag to pan, wheel to zoom, a new tag, take a pin down), the Story and H&amp;P frame (taped BACK, title on team tape, help after 1 second), the real play cards (sk-cards.js), seeded with the Attack It answers from the game plan. A tag lights its own web.`;
$$('.opts [data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === V); b.onclick = () => { const q = new URLSearchParams(location.search); q.set('v', b.dataset.v); location.search = q; }; });
$('#empty').classList.toggle('on', EMPTY);
$('#empty').onclick = () => { const q = new URLSearchParams(location.search); if (EMPTY) q.delete('empty'); else q.set('empty', '1'); location.search = q; };

$('#dl').onclick = async () => {
  const btn = $('#dl'); btn.textContent = 'Saving...';
  try {
    if (window._fontCSS == null) { try { const link = $('link[href*="fonts.googleapis.com/css2"]'), css = await (await fetch(link.href)).text();
        const blocks = css.split('/* ').filter(b => b.startsWith('latin */')).map(b => b.slice(9));
        window._fontCSS = (await Promise.all(blocks.map(async b => { const m = b.match(/url\((https:[^)]+)\)/); if (!m) return b;
          const blob = await (await fetch(m[1])).blob(); const du = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
          return b.replace(m[1], du); }))).join('\n'); } catch (e) { window._fontCSS = ''; } }
    stage.classList.add('snapping');
    const c = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, fontEmbedCSS: window._fontCSS || undefined }).finally(() => stage.classList.remove('snapping'));
    const blob = await new Promise(r => c.toBlob(r, 'image/png')), NAME = `board-r1-${V}${EMPTY ? '-empty' : ''}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  } finally { btn.textContent = 'Download PNG'; }
};

(async function boot() {
  stage.className = 'v-' + V;
  await Promise.all(['400 100px Anton', '800 40px "Barlow Condensed"', '600 40px Barlow', '400 40px "Permanent Marker"'].map(f => document.fonts.load(f).catch(() => {})));
  kraft(); fitStage(); build(); fit(); await SKIN.surface($('#surface'));
  await Promise.all($$('.st,.pl').map(el => el.ready).filter(Boolean)).catch(() => {});
  if (window.polaroid && polaroid.attach) try { polaroid.attach(stage, () => SCALE * cam.z); } catch (e) {}
  if (window.sticker && sticker.attach) try { sticker.attach(stage); } catch (e) {}
  // the one moment: the web strings itself, hub out to the tags, then out to the plays
  if (!STATIC && !RM) $$('#web path, #web polygon').forEach((p, i) => p.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: 200 + i * 18, fill: 'backwards', easing: 'ease-out' }));
})();
}
