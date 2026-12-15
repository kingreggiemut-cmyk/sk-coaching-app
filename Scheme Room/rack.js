/* rack.js: the Pack Rack, round 2 (sk-packs-r2, 2026-12-07, his pick from round 1). Read index.html's header first.
   Round 2 (his notes): the neon Scheme Kings sign and THE SCHEME ROOM as the title; one painted wall in Scheme Kings colours,
   baked once and very soft, only its shade and lamp tint toward the pack in focus; every pack its own print (prints.js) with
   its own sewn twill emblem (emblems.js), the words in solid matte ink, the foil shine at half strength. The rail, the hooks,
   the drop and swing, the sway, the counts, the back, the tear, the opening, the cards and the dossier are round 1's.
   Round 1: the Pack Rack (sk-packs-r1, option 2 of 3, 2026-12-07).
   One loop, on demand: it runs while something moves (the entrance, a swing, the lift, the light, the opening) and stops
   when everything has settled, so an idle rack costs nothing. Only the pack in focus draws live WebGL foil; every other
   pack is a picture of itself (FoilPack.snapshot), swapped when the focus moves. */
(function () {
  'use strict';
  const PK = window.PACKS, P = window.PICK, NAVY = '#13254A', GOLD = '#F3B222';
  const $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
  const stage = $('stage'), rackEl = $('rack'), railsEl = $('rails'), row = $('row');
  const MARK = window.__marks = {}; const mark = k => { if (MARK[k] == null) MARK[k] = Math.round(performance.now()); };
  window.addEventListener('error', e => { document.body.dataset.err = e.message; });
  window.addEventListener('unhandledrejection', e => { document.body.dataset.err = String(e.reason && (e.reason.stack || e.reason.message) || e.reason); });
  let S = 1; function fit() { S = Math.min(innerWidth / 1920, innerHeight / 1080); stage.style.transform = 'scale(' + S + ')'; }
  addEventListener('resize', fit); fit();
  /* (2026-12-08, his ask) top right: DATABASE back to the playbook database and the full screen tab (lib/nav/corner.js) */
  KRCorner.mount({ stage, side: 'right', show: true, tiles: [{ id: 'db', icon: 'db', word: 'DATABASE', href: PK.db || '../scheme-database/index.html?view=books', help: 'Playbook Database|Every scheme and every play.' }] });
  const SHOT = ['t', 'opent', 'open', 'back', 'torn', 'static', 'focus', 'inspect'].some(k => q.has(k));
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- easing (sk-picker-r1) ---------- */
  const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, lerp = (a, b, u) => a + (b - a) * u, seg = (t, a, b) => cl((t - a) / (b - a));
  const eOut = u => 1 - Math.pow(1 - u, 3), eIn = u => u * u * u, eIO = u => u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  const eBack = (u, s = 1.4) => 1 + (s + 1) * Math.pow(u - 1, 3) + s * Math.pow(u - 1, 2);
  function bez(x1, y1, x2, y2) { return u => { let t = u; for (let i = 0; i < 8; i++) { const x = 3 * (1 - t) * (1 - t) * t * x1 + 3 * (1 - t) * t * t * x2 + t * t * t - u, dx = 3 * (1 - t) * (1 - t) * x1 + 6 * (1 - t) * t * (x2 - x1) + 3 * t * t * (1 - x2); if (Math.abs(dx) < 1e-6) break; t = cl(t - x / dx); }
    return 3 * (1 - t) * (1 - t) * t * y1 + 3 * (1 - t) * t * t * y2 + t * t * t; }; }
  const eEmph = bez(.05, .7, .1, 1);
  const hash = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const cap = s => s.charAt(0) + s.slice(1).toLowerCase();
  const capW = s => s.split(' ').map(cap).join(' ');
  const deep = hex => { const n = parseInt(hex.slice(1), 16), k = .775; return '#' + [n >> 16, (n >> 8) & 255, n & 255].map(v => Math.round(v * k).toString(16).padStart(2, '0')).join(''); };

  /* ---------- content: packs.js and pick-data.js only ---------- */
  const PACKS = PK.packs.map((p, i) => { const list = p.cards === 'PICK' ? P.schemes : p.cards;
    const ready = list.filter(c => c.state === 'ready').length;
    return Object.assign({}, p, { i, list, phenom: p.cards === 'PICK', ready, soon: list.length - ready }); });
  /* ?fill=N is a layout test only: the four packs repeated so the rack shows it holds up to ten (Madden) */
  const FILL = Math.min(10, +q.get('fill') || 0), RACK = PACKS.slice();
  for (let k = RACK.length; k < FILL; k++) RACK.push(PACKS[k % PACKS.length]);
  const word = (n, w) => n + ' ' + (n === 1 ? w.replace(/S$/, '') : w);
  const packTip = p => `${p.ready} install ready${p.soon ? ', ' + p.soon + ' coming soon' : ''}`;

  /* ---------- the rack's layout: one rail up to five packs, two rails up to ten ---------- */
  const HOLE = FoilPack.HOLE;
  const LAY = (() => { const n = RACK.length, rows = n <= 5 ? 1 : 2, per = Math.ceil(n / rows);
    const RS = rows === 1 ? .78 : .42, HY = rows === 1 ? [308] : [300, 666], RY = rows === 1 ? [236] : [230, 600];
    const gap = rows === 1 ? Math.min(420, 1640 / per) : Math.min(330, 1640 / per);
    const pos = RACK.map((p, i) => { const r = Math.floor(i / per), k = i % per, cnt = Math.min(per, n - r * per); return { r, x: 960 + (k - (cnt - 1) / 2) * gap, y: HY[r] }; });
    return { n, rows, per, RS, HY, RY, gap, pos }; })();
  const restRect = i => { const L = LAY.pos[i], s = LAY.RS; return { l: L.x - 220 * s, r: L.x + 220 * s, t: L.y - HOLE.y * s, b: L.y + (700 - HOLE.y) * s }; };

  /* ---------- the timeline of the opening (sk-picker-r1), shifted for packs with fewer than three cards ---------- */
  const TL0 = { packIn: [0, .6], sealed: 1.0, tear: [1.0, 1.8], fly: [1.8, 2.45], rise: [2.1, 2.9], packOut: [2.95, 3.5], gather: [2.95, 3.5],
    deal0: 3.5, gap: .4, dur: .64, tell: [4.5, 4.85], wind: [4.85, 5.01], heroFly: [5.01, 5.75], land: 5.75, END: 7.8 };
  let TL = TL0;
  const tlFor = n => { const off = n >= 3 ? 0 : n === 2 ? -.4 : -.85, sh = a => Array.isArray(a) ? a.map(v => v + off) : a + off;
    return Object.assign({}, TL0, { tell: sh(TL0.tell), wind: sh(TL0.wind), heroFly: sh(TL0.heroFly), land: sh(TL0.land), END: sh(TL0.END) }); };
  const CS = .6, ROWY = 560, STACK = { x: 960, hide: 540, up: 360, mid: 500 }, INSPECT = { x: 600, y: 540, s: .95 };
  const ENTR = 2.2;   // the entrance (drop onto the hooks and swing), the scrubber's length

  /* ---------- state ---------- */
  const K = RACK.map((p, i) => ({ p, i, th: 0, om: 0, lift: 0, torn: false, snap: null, snapTorn: null }));
  let FP = null, FPB = null, DES = {}, IMG = {}, SIGN = null, SG = null;
  const SIGNK = 'c';   // round 4: his pick, sign C (the full title on the black backboard)
  let focus = PACKS.findIndex(p => p.isNew); if (focus < 0) focus = 0;
  let mode = 'rack', OPEN = -1, tr = 0, ot = 0, et = 0, playing = !SHOT, handed = false, RIP = false;
  let rackOut = 0, railOut = 0, lightX = -.25, lightY = .35, glintT0 = -1, livePack = -1, lastTear = -1;
  let CARDS = [], HERO = null, inspect = -1, inspectK = 0, shown = -1, cardFocus = -1, endAt = null, PARTS = [];
  const pointer = { x: 960, y: 540, in: false, vx: 0, t: 0 };

  /* ---------- the NEW sticker: KRLabel.burst (lib/ui/labels.js), copied ---------- */
  function burst(o = {}) {
    const id = 'krb' + Math.round(Math.random() * 1e6), fill = o.fill, ink = o.ink;
    const pts = (R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (60 + rr * Math.cos(a)).toFixed(2) + ' ' + (60 + rr * Math.sin(a)).toFixed(2); } return d + 'Z'; };
    const text = o.text || 'NEW';
    return `<span class="kr-burst is-new" style="--kr-burst:${o.size || 120}px;--kr-rot:${o.rot != null ? o.rot : 10}deg;left:${o.x}px;top:${o.y}px" data-tip="${o.tip || ''}"><svg viewBox="0 0 120 120">
<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
<path d="${pts(58, 47, 20)}" fill="#fbf9f4" stroke="#e7e2d8" stroke-width=".8" stroke-linejoin="round"/>
<path d="${pts(51, 41, 20)}" fill="${fill}" stroke-linejoin="round"/>
<text x="60" y="${60 + 13}" text-anchor="middle" font-family="Anton, sans-serif" font-size="${text.length > 3 ? 30 : 37}" letter-spacing=".5" fill="${ink}">${text}</text>
<path d="${pts(58, 47, 20)}" fill="url(#${id}g)"/></svg></span>`;
  }

  /* ---------- pictures as data URLs (the PNG export carries them) ---------- */
  async function dataURL(src) { const b = await (await fetch(src)).blob(); return await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(b); }); }
  const loadImg = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(im); im.src = src; });
  const CUT = { msstate: 'img/taylor-cut.png' };   // the owner's transparent cutout of the Taylor render (sk-picker-r1)

  /* ---------- the pack prints: each pack its own design (prints.js), its emblem and team roundels sewn on (emblems.js) ---------- */
  function seedOf(p) { return p.phenom ? 7 : 7 + p.i * 13; }
  const EMS = { alabama: 250, veernshoot: 214, custom: 226, phenom: 180, widezone: 214, younggun: 180, seahawksd: 250, mcustom: 226 };   // Madden packs (2026-12-14) after the college four   // the emblem's size on each front (its 200 unit box, px)
  /* the back: the same foil and colours, the cream label with what is inside, the emblem sewn on the top right corner */
  function backSpec(p, front, bookImg, emb) {
    const L = PackPrints.LOOK[p.key], rows = [['INSTALL READY', p.ready]]; if (p.soon) rows.push(['COMING SOON', p.soon]);
    const list = p.list.map(c => p.phenom ? { name: `${c.school}`, tag: c.state === 'ready' ? c.stateLabel : 'COMING SOON', soon: c.state !== 'ready' }
      : { name: c.name.toUpperCase() });
    const S = 112, k = S / 200, c = mk(emb.width, emb.height); c.getContext('2d').drawImage(emb, 0, 0); c.cssW = emb.cssW * S / EMS[p.key]; c.cssH = c.cssW;
    return { body: L.body, ink: L.ink, band: L.band, seed: front.seed, shine: .5, labelHue: L.hue, yearInk: L.ink,
      back: { title: p.title, count: p.list.length, word: p.list.length === 1 ? 'SCHEME' : 'SCHEMES', side: p.sub, rows, list, book: p.face || p.book, bookImg },
      stickers: [{ c, x: 370 - 100 * k - 30 * k, y: 104 - 100 * k - 30 * k, w: c.cssW, h: c.cssH, rot: 7 }] };
  }

  /* ---------- the rack's DOM: rails, hooks, packs, shadows, labels ---------- */
  const PEEK = '<i style="left:120px;top:44px;transform:rotate(-7deg)"></i><i style="left:168px;top:34px;transform:rotate(3deg)"></i><i style="left:200px;top:46px;transform:rotate(9deg)"></i>';
  function clipSVG(n) {   // a steel binder clip on the torn top, its wire handles up to the hook (own gradient ids per pack)
    const y = HOLE.y, S1 = 'bcS' + n, B1 = 'bcB' + n;
    return `<svg class="clipper" viewBox="0 0 440 140" width="440" height="140"><defs>
      <linearGradient id="${S1}" x1="0" x2="1"><stop offset="0" stop-color="#3b4047"/><stop offset=".4" stop-color="#eef1f4"/><stop offset=".7" stop-color="#8a9199"/><stop offset="1" stop-color="#40454c"/></linearGradient>
      <linearGradient id="${B1}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3a3d42"/><stop offset=".35" stop-color="#16181b"/><stop offset="1" stop-color="#07080a"/></linearGradient></defs>
      <path d="M190 74 L212 ${y + 2} M250 74 L228 ${y + 2}" stroke="url(#${S1})" stroke-width="6" stroke-linecap="round" fill="none"/>
      <path d="M212 ${y + 2} Q220 ${y - 8} 228 ${y + 2}" stroke="url(#${S1})" stroke-width="6" fill="none"/>
      <path d="M180 72 L260 72 L268 112 L172 112 Z" fill="url(#${B1})" stroke="#000" stroke-opacity=".5"/>
      <path d="M182 76 L258 76" stroke="#fff" stroke-opacity=".28" stroke-width="2"/>
      <circle cx="186" cy="76" r="5" fill="url(#${S1})"/><circle cx="254" cy="76" r="5" fill="url(#${S1})"/></svg>`;
  }
  function buildRack() {
    railsEl.innerHTML = LAY.RY.map(y => `<div class="rail" style="top:${y}px"><span class="gl"></span></div>`).join('');
    K.forEach((k, i) => {
      const L = LAY.pos[i], s = LAY.RS;
      const hk = document.createElement('div'); hk.className = 'hook'; hk.style.left = L.x + 'px'; hk.style.top = LAY.RY[L.r] + 'px';
      hk.innerHTML = `<div class="mount" style="top:-5px"></div><div class="wire" style="top:28px;height:${L.y - LAY.RY[L.r] - 26}px"></div>`; railsEl.appendChild(hk);
      const ball = document.createElement('div'); ball.className = 'tip-ball'; ball.style.left = L.x + 'px'; ball.style.top = L.y + 'px'; rackEl.appendChild(ball); k.ball = ball;
      const sh = document.createElement('canvas'); sh.className = 'shd'; rackEl.appendChild(sh); k.shd = sh;
      const el = document.createElement('div'); el.className = 'pk'; el.dataset.i = i;
      el.innerHTML = `<div class="face front"><div class="peek" hidden>${PEEK}</div><div class="snapw"></div><div class="live"></div><div class="clipw" hidden>${clipSVG(i)}</div>${k.p.isNew ? burst({ text: 'NEW', fill: GOLD, ink: NAVY, size: 116, rot: 12, x: PackPrints.LOOK[k.p.key].NEW.x, y: PackPrints.LOOK[k.p.key].NEW.y, tip: 'New' }) : ''}</div><div class="face back"></div>`;
      rackEl.appendChild(el); k.el = el; k.front = el.querySelector('.front'); k.backF = el.querySelector('.back'); k.live = el.querySelector('.live');
      k.snapw = el.querySelector('.snapw'); k.peek = el.querySelector('.peek'); k.clipw = el.querySelector('.clipw');
      if (LAY.rows === 1) { const lb = document.createElement('div'); lb.className = 'plbl';
        /* (2026-12-08, his note: the counts can look a lot better) a shelf tag: the count, a mini card per scheme (filled = install
           ready, dashed = coming soon) and what is ready, in the pack's own colours; the pack in focus lifts its tag */
        const n = k.p.list.length, rd = k.p.list.filter(c => c.state === 'ready').length;
        const st = rd === n ? (n === 1 ? 'INSTALL READY' : 'ALL INSTALL READY') : `${rd} READY, ${n - rd} COMING SOON`;
        lb.style.setProperty('--pc', k.p.body); lb.style.setProperty('--pb', k.p.band);
        lb.innerHTML = `<div class="tg" style="--rot:${[-1.6, 1.2, -.8, 1.5][i % 4]}deg"><i class="clip"></i><div class="top"><b>${n}</b><span>${n === 1 ? 'SCHEME' : 'SCHEMES'}</span></div>`
          + `<div class="bot"><span class="pips">${k.p.list.map((c, j) => `<i class="${c.state === 'ready' ? 'r' : 's'}" style="--j:${j}"></i>`).join('')}</span><em>${st}</em></div></div>`;
        lb.style.left = L.x + 'px'; lb.style.top = (L.y + (700 - HOLE.y) * s * 1.07 + 16) + 'px'; rackEl.appendChild(lb); k.lbl = lb; }
      el.addEventListener('click', e => { e.stopPropagation(); onPackClick(i); });
    });
  }
  function shadowOf(snap) {   // the pack's silhouette, blurred once (no per frame filter)
    const pad = 40, c = mk(260, 390), x = c.getContext('2d'), sil = mk(220, 350), sx = sil.getContext('2d');
    sx.drawImage(snap, 0, 0, 220, 350); sx.globalCompositeOperation = 'source-in'; sx.fillStyle = '#000'; sx.fillRect(0, 0, 220, 350);
    x.filter = 'blur(9px)'; x.drawImage(sil, 20, 20); c.style.width = (440 + pad * 2) + 'px'; c.style.height = (700 + pad * 2) + 'px'; return c;
  }
  function setSnap(k, torn) {
    const c = torn ? k.snapTorn : k.snap; if (!c) return; c.classList.add('snap'); c.style.width = '440px'; c.style.height = '700px';
    if (k.snapw.firstChild !== c) { k.snapw.innerHTML = ''; k.snapw.appendChild(c); }
    k.peek.hidden = !torn; k.clipw.hidden = !torn;
  }

  /* ---------- the live pack follows the focus ---------- */
  function attachLive(i) {
    if (livePack === i && FP.el.parentNode === K[i].live) return;
    if (livePack >= 0) K[livePack].snapw.style.visibility = '';
    livePack = i; const k = K[i];
    FP.useDesign(DES[k.p.key].front); k.live.appendChild(FP.el); k.snapw.style.visibility = 'hidden';
    FP.stripEl.style.transform = ''; FP.stripEl.style.opacity = k.torn ? 0 : 1; FP.edgeEl.style.opacity = k.torn ? 1 : 0; FP.setTear(k.torn ? 1 : 0);
    lastTear = -1; FP.render(lightX, lightY);
  }
  function setFocus(i, why) {
    if (i === focus && livePack === i) return;
    focus = i; attachLive(i); setTint(K[i].p.key); hideTip();
    K.forEach((k, j) => { k.el.classList.toggle('dim', j !== i); k.el.classList.toggle('is-current', j === i); if (k.lbl) k.lbl.classList.toggle('on', j === i); k.el.style.zIndex = j === i ? 12 : 10; k.shd.style.zIndex = j === i ? 11 : 9; });
    wake();
  }

  /* ---------- the wall: the painted team wall (grounds-r2 wallcork) in Scheme Kings colours with SCHEME KINGS painted on it, out of
     focus, baked to img/wall.jpg. It never swaps: the lamp light of the pack in focus is a CSS layer over it (cross faded by opacity) ---------- */
  const tone = (a, b, t) => { const h = x => [1, 3, 5].map(i => parseInt(x.slice(i, i + 2), 16)), A = h(a), B = h(b);
    return '#' + A.map((v, i) => Math.round(v + (B[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  /* the lamp light per pack: a wash on the paint (its own blend: crimson and navy change the paint's colour, gold warms it)
     and a lamp pool over the pack in focus */
  const TINT = { alabama: { wash: '#C0121C', blend: 'color', k: 1, lamp: '#ff4a5e' }, veernshoot: { wash: '#FFB81C', blend: 'hard-light', k: .8, lamp: '#FFC23A' },
    custom: { wash: '#2A63D6', blend: 'color', k: .5, lamp: '#5a95ff' }, phenom: { wash: '#13254A', blend: 'color', k: .85, lamp: '#F3B222', glow: '#F3B222' },
    widezone: { wash: '#1846B8', blend: 'color', k: .8, lamp: '#FFB31A', glow: '#FFA300' }, younggun: { wash: '#C8102E', blend: 'color', k: .7, lamp: '#ff5a5a' },
    seahawksd: { wash: '#0d3a66', blend: 'color', k: .85, lamp: '#7ed957', glow: '#69BE28' }, mcustom: { wash: '#2A63D6', blend: 'color', k: .5, lamp: '#5a95ff' } };
  function buildTints() {
    $('tints').innerHTML = PACKS.map(p => { const t = TINT[p.key];
      return `<div class="tint" data-k="${p.key}" style="--tc:${t.wash};--tb:${t.blend};--to:${t.k}"></div>` +
        (t.glow ? `<div class="tint glow" data-k="${p.key}" style="--tc:${t.glow};--tb:hard-light;--to:.6"></div>` : ''); }).join('');
    $('lamp').innerHTML = PACKS.map(p => `<i data-k="${p.key}" style="--lc:${TINT[p.key].lamp}"></i>`).join('');
  }
  function setTint(key) { stage.querySelectorAll('#tints .tint, #lamp i').forEach(el => el.classList.toggle('on', el.dataset.k === key)); }
  /* round 4: the wall is a picture, baked once from the grounds engine (img/wall.jpg, see the header). No engine, no worker, no
     three, no IndexedDB at run time: an <img> in the page, so it shows wherever the page runs (the published artifact too). */
  function wallReady() {
    const im = $('wallA'), done = () => { im.classList.add('on'); mark('wall'); };
    if (im.complete && im.naturalWidth) { done(); return Promise.resolve(); }
    return new Promise(r => { im.addEventListener('load', () => { done(); r(); }, { once: true }); im.addEventListener('error', () => r(), { once: true }); });
  }

  /* ---------- the scheme card: Varsity Card v4 as in sk-picker-r1/a, filled from a Phenom or a scheme ---------- */
  function model(s, p) {
    if (p.phenom) return { key: s.key, school: s.school, team: s.team, first: s.first, last: s.last, pos: s.pos, stats: s.stats, statNote: s.statNote, state: s.state,
      label: s.state === 'ready' ? s.stateLabel : 'COMING SOON', logo: s.logo, photo: s.photo, cut: CUT[s.key], c1: s.c1, c2: s.c2, c3: s.c3, tm: P.bookShort,
      patchTip: `${cap(s.school)} ${cap(s.team)}`, chipTip: `Position: ${s.pos}`,
      bk: { f: s.first, l: s.last, t: `${s.school} ${s.team}`, pos: s.pos }, inst: s.install ? { big: s.install.plays, list: s.install.sections } : null,
      book: { logo: P.logos.smu, name: P.bookShort, game: P.game },
      dz: { sch: `${s.school} ${s.team}`, name: `${cap(s.first)} ${cap(s.last)}`, ps: s.pos, say: s.say, plays: s.install && s.install.plays, boxes: s.stats, note: s.statNote,
        sections: s.install && s.install.sections, formations: s.install && s.install.formations, tip: s.install && `${s.stateLabel}: ${s.install.plays} plays` } };
    const ready = s.state === 'ready';
    return { key: s.key, school: s.school, team: p.sub, first: s.era.toUpperCase(), last: s.short, pos: p.side, stats: s.boxes, statNote: s.era, state: s.state,
      label: ready ? 'INSTALL READY' : 'COMING SOON', logo: s.logo, photo: s.photo, cut: null, c1: s.c1, c2: s.c2, c3: '#FFFFFF', tm: p.book, href: s.href,
      patchTip: capW(s.school), chipTip: capW(p.sub),
      bk: { f: s.school, l: s.short, t: s.name.toUpperCase(), pos: p.side }, inst: ready ? { big: s.boxes[0][0], list: s.sections } : null,
      book: { logo: p.bookLogo, name: p.book, game: PK.game },
      dz: { sch: `${s.school} ${p.sub}`, name: s.name, ps: p.side, say: null, plays: s.boxes[0][0], boxes: s.boxes.slice(1), note: s.era, sections: s.sections, formations: null,
        tip: `INSTALL READY: ${s.boxes[0][0]} plays` } };
  }
  function cardHTML(m, i) {
    const tier = m.state === 'ready' ? 'holo' : 'silver';
    const vars = `--team:${m.c1};--team2:${m.c2};--team-white:${m.c3};--team-deep:${deep(m.c1)};--team-ink:color-mix(in srgb,${m.c1} 40%,#000)`;
    const ps = m.pos.length > 1 ? 46 : 54;
    return `<div class="vc" data-tier="${tier}" style="${vars}">
  <div class="scene"><div class="shadow"></div>
   <div class="tilt"><div class="flip">
    <div class="edges"></div>
    <div class="face front">
      <div class="stock"><div class="paper"></div><div class="film"></div></div>
      <div class="foilring"></div>
      <div class="frame"><div class="press"></div><div class="film"></div><div class="varnish"></div><div class="rule"></div><div class="fine"></div></div>
      <div class="stripes l"></div><div class="stripes r"></div>
      ${m.cut ? `<div class="window cut"><div class="rays"></div><div class="halftone"></div><div class="flare l"></div><div class="flare r"></div><img class="cutimg" src="${IMG[m.cut]}" alt=""><div class="film soft"></div></div>`
        : `<div class="window"><img class="photo" src="${IMG[m.photo]}" alt=""><div class="halftone"></div><div class="flare l"></div><div class="flare r"></div><div class="film soft"></div></div>`}
      <div class="header"><div class="plate"><div class="city">${m.school}</div><div class="club">${m.team}</div></div></div>
      <div class="statline" data-tip="${m.statNote}">${m.stats.map(x => `<div class="sbox"><span class="k">${x[1]}</span><span class="v">${x[0]}</span></div>`).join('')}<div class="tm">${m.tm}</div></div>
      <div class="wear"></div>
      <div class="lift patch" data-tip="${m.patchTip}"><div class="land">
        <svg viewBox="0 0 196 178" width="196" height="178" overflow="visible">
          <defs><linearGradient id="thrB${i}" x1="0" y1="0" x2=".2" y2=".25" spreadMethod="reflect">
            <stop offset="0" style="stop-color:var(--t3)"/><stop offset=".35" style="stop-color:var(--t4)"/><stop offset=".6" style="stop-color:var(--t2)"/><stop offset="1" style="stop-color:var(--t1)"/></linearGradient>
            <pattern id="twT${i}" width="3.4" height="3.4" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
              <rect width="3.4" height="3.4" fill="${m.c1}"/><rect width="3.4" height="1.2" fill="${deep(m.c1)}" opacity=".5"/></pattern></defs>
          <g filter="url(#fab)"><rect x="8" y="8" width="180" height="162" rx="22" fill="url(#twT${i})"/></g>
          <g filter="url(#metal)"><rect x="8" y="8" width="180" height="162" rx="22" fill="none" stroke="url(#thrB${i})" stroke-width="13"/>
            <rect x="8" y="8" width="180" height="162" rx="22" fill="none" stroke="rgba(30,10,0,.3)" stroke-width="13" stroke-dasharray="1 1.1"/></g>
          <rect x="21" y="21" width="154" height="136" rx="13" fill="none" style="stroke:var(--t2)" stroke-width="1.4" stroke-dasharray="4 3" opacity=".85"/>
          <g filter="url(#fab)"><rect x="30" y="29" width="136" height="120" rx="10" fill="url(#twW)"/></g>
          <rect x="36" y="35" width="124" height="108" rx="7" fill="none" style="stroke:${m.c1}" stroke-width="1.2" stroke-dasharray="3 2.5" opacity=".6"/>
          <image href="${IMG[m.logo]}" x="42" y="40" width="112" height="98" preserveAspectRatio="xMidYMid meet" filter="url(#fab)"/>
        </svg></div></div>
      <div class="lift chip" data-tip="${m.chipTip}"><div class="land">
        <svg viewBox="0 0 112 112" width="66" height="66" overflow="visible">
          <defs><pattern id="twG${i}" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(-40)">
            <rect width="3.2" height="3.2" fill="${m.c2}"/><rect width="3.2" height="1.1" fill="#000" opacity=".18"/></pattern></defs>
          <g filter="url(#felt)"><circle cx="56" cy="56" r="52" fill="${m.c2}"/><circle cx="56" cy="56" r="52" fill="url(#twG${i})" opacity=".35"/></g>
          <circle cx="56" cy="56" r="45" fill="none" stroke="rgba(0,0,0,.35)" stroke-width="2" stroke-dasharray="5 3.5"/>
          <g font-family="Alfa Slab One" font-size="${ps}" text-anchor="middle" letter-spacing="1">
            <text x="56" y="${56 + ps * .37}" fill="none" style="stroke:${m.c1}" stroke-width="13" stroke-linejoin="round" filter="url(#felt)">${m.pos}</text>
            <text x="56" y="${56 + ps * .37}" fill="#fbf8ef" filter="url(#chen)">${m.pos}</text></g></svg></div></div>
      <div class="lift badge" data-tip="${capW(m.school)}: ${m.label.toLowerCase()}"><div class="land"></div></div>
      <div class="lift tapewrap"><div class="land"><div class="tape"><div class="first">${m.first}</div><div class="last">${m.last}</div></div></div></div>
      <div class="lift pin" data-tip="${m.patchTip}"><div class="land"><div class="button"><div class="ring"></div><div class="enamel"><img src="${IMG[m.logo]}" alt=""></div><div class="gloss"></div></div></div></div>
      <div class="sheen"></div><div class="sweep"></div>
    </div>
    <div class="face back">
      <div class="stock"><div class="paper"></div><div class="film"></div></div>
      <div class="bk"><div class="misreg"></div><div class="brule"></div>
        <div class="top"><div class="num"><img src="${IMG[m.logo]}" alt=""></div>
          <div class="nm"><div class="f">${m.bk.f}</div><div class="l">${m.bk.l}</div><div class="t">${m.bk.t}</div></div>
          <div class="pos">${m.bk.pos}</div></div>
        <div class="bkstats"><dl>${m.stats.map(x => `<div><dt>${x[1]}</dt><dd>${x[0]}</dd></div>`).join('')}</dl><p>${m.statNote}</p></div>
        <div class="bkinst">${m.inst ? `<div class="big">${m.inst.big}<small>PLAYS</small></div><ul>${m.inst.list.map(x => `<li>${x}</li>`).join('')}</ul>` : `<div class="soon">${m.label}</div>`}</div>
        <div class="bottom"><img src="${IMG[m.book.logo]}" alt=""><div class="small"><b>${m.book.name}</b>${m.book.game}</div></div>
      </div>
      <div class="cover"><img class="cov" alt=""><span>SCHEME KINGS</span></div>
      <div class="sheen"></div>
    </div>
   </div></div>
  </div></div>`;
  }
  function rngf(s) { return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; }
  /* the deal: the others first (quiet), the built one (or the first) last, into the middle */
  function plan(list) {
    const n = list.length, items = list.map((m, i) => ({ m, i }));
    const hero = items.find(x => x.m.state === 'ready') || items[n - 1], rest = items.filter(x => x !== hero);
    const gap = 420, xs = Array.from({ length: n }, (_, j) => 960 + (j - (n - 1) / 2) * gap), mid = Math.floor((n - 1) / 2) + (n === 2 ? 1 : 0);
    const free = xs.map((_, j) => j).filter(j => j !== mid);
    const deal = rest.concat([hero]);
    return items.map(x => { const d = deal.indexOf(x), isHero = x === hero, slot = isHero ? mid : free[rest.indexOf(x)];
      const start = isHero ? TL.heroFly[0] : TL.deal0 + d * TL.gap, end = isHero ? TL.heroFly[1] : start + TL.dur;
      return { m: x.m, sx: xs[slot], slot, deal: d, hero: isHero, start, end, rest: isHero ? 0 : (slot < mid ? -1.8 : 1.6) }; });
  }
  let EMSEED = 0;
  const emNow = () => endAt != null ? TL.END * 1000 + (performance.now() - endAt) : ot * 1000;
  EMB3.C.setClock(emNow);
  async function armBadge(c) { c.em.enter(); await new Promise(r => setTimeout(r, 0)); const it = c.badgeHost.__emb3c; if (!it) return; it.t0 = c.emLand; it.born = c.emLand; it.state = 'enter'; c.armed = true; }
  let covURL = null;
  async function buildCards(k) {
    destroyCards(); const p = k.p; TL = tlFor(p.list.length);
    const models = p.list.map(s => model(s, p));
    CARDS = plan(models); HERO = CARDS.find(c => c.hero);
    CARDS.forEach((c, i) => {
      const el = document.createElement('div'); el.className = 'slot down'; el.innerHTML = cardHTML(c.m, i); row.appendChild(el); c.el = el;
      c.vc = el.querySelector('.vc'); c.tilt = el.querySelector('.tilt'); c.flip = el.querySelector('.flip'); c.badgeHost = el.querySelector('.badge .land');
      (() => { const R = rngf(15 + i), w = 474, h = 124, pts = [];   // v4's torn name tape and kraft team tag, the cards-r3 seeds
        for (let x = 0; x <= w; x += 24) pts.push([x, 1 + R() * 2.5]); for (let y = 0; y <= h; y += 5) pts.push([w - 2 - R() * 13 - (y % 15 === 0 ? 5 : 0), y]);
        for (let x = w; x >= 0; x -= 24) pts.push([x, h - 1 - R() * 2.5]); for (let y = h; y >= 0; y -= 5) pts.push([2 + R() * 13 + (y % 20 === 0 ? 5 : 0), y]);
        el.querySelector('.tape').style.clipPath = 'polygon(' + pts.map(p => p[0].toFixed(1) + 'px ' + p[1].toFixed(1) + 'px').join(',') + ')'; })();
      (() => { const R = rngf(77 + i), Q = [];
        for (let x = 0; x <= 100; x += 10) Q.push([x, R() * 5]); for (let y = 0; y <= 100; y += 12) Q.push([100 - R() * 2.4, y]);
        for (let x = 100; x >= 0; x -= 10) Q.push([x, 100 - R() * 5]); for (let y = 100; y >= 0; y -= 12) Q.push([R() * 2.4, y]);
        el.querySelector('.tm').style.setProperty('--torn', 'polygon(' + Q.map(p => p[0].toFixed(1) + '% ' + p[1].toFixed(1) + '%').join(',') + ')'); })();
      c.sheens = el.querySelectorAll('.sheen'); c.shadow = el.querySelector('.shadow'); el.querySelector('.cov').src = covURL;
      const ed = el.querySelector('.edges'); for (let j = 0; j < 15; j++) { const z = -5.6 + j * .8, d = document.createElement('div'); d.className = 'edge' + (j % 3 === 1 ? ' dk' : ''); d.style.transform = 'translateZ(' + z.toFixed(2) + 'px)'; ed.appendChild(d); }
      const lb = document.createElement('div'); lb.className = 'lbl' + (c.hero ? ' hero' : ''); lb.innerHTML = `${p.phenom ? c.m.school : c.m.last}<b>${c.m.label}</b>`;
      lb.style.left = c.sx + 'px'; lb.style.top = (ROWY + (c.hero ? 300 : 276)) + 'px'; row.appendChild(lb); c.lbl = lb;
      c.cur = { rx: 0, ry: 0, mx: 50, my: 30, hz: 1 }; c.flipT = 0;
      el.addEventListener('click', e => { e.stopPropagation(); onCard(i); });
    });
    const fitW = (el, px, max) => { el.style.fontSize = px + 'px'; const w = el.scrollWidth; if (w > max) el.style.fontSize = (px * max / w).toFixed(1) + 'px'; };
    row.querySelectorAll('.tape .last').forEach(el => fitW(el, 66, 424));
    row.querySelectorAll('.tape .first').forEach(el => fitW(el, 22, 420));
    row.querySelectorAll('.plate .city').forEach(el => fitW(el, 16, 330));
    row.querySelectorAll('.plate .club').forEach(el => fitW(el, 36, 300));
    row.querySelectorAll('.statline .tm').forEach(el => { const sl = el.parentNode, room = 440 - (sl.scrollWidth - el.offsetWidth); if (el.offsetWidth > room) el.style.fontSize = (22 * room / el.offsetWidth).toFixed(1) + 'px'; });
    row.querySelectorAll('.bk .nm .l').forEach(el => fitW(el, 50, 300));
    row.querySelectorAll('.bk .nm .t').forEach(el => fitW(el, 17, 300));
    row.querySelectorAll('.bkinst li').forEach(el => fitW(el, 24, 200));
    makeParts();
    await Promise.all(CARDS.map(async (c, i) => { c.em = EMB3.C.mount(c.badgeHost, c.m.state === 'ready' ? 'installready' : 'comingsoon', { size: 204, seed: 3 + i * 5 + (EMSEED++) * 0 });
      c.emLand = (c.hero ? TL.land + .12 : c.end + .05) * 1000; await c.em.ready; armBadge(c); }));
  }
  function destroyCards() {
    CARDS.forEach(c => { try { c.em && c.em.destroy(); } catch (e) {} });
    row.innerHTML = ''; CARDS = []; HERO = null; inspect = -1; inspectK = 0; shown = -1; cardFocus = -1; stage.classList.remove('inspecting');
    $('dossier').innerHTML = ''; $('dossier').style.opacity = 0; $('dossier').classList.remove('on');
    $('rays').getContext('2d').clearRect(0, 0, 1920, 1080); $('confetti').getContext('2d').clearRect(0, 0, 1920, 1080);
  }
  function makeParts() { const r = rngf(97), s = HERO.m, cols = [s.c1, s.c2, s.c3, GOLD, s.c1]; PARTS = [];
    for (let i = 0; i < 120; i++) { const a = -Math.PI / 2 + (r() - .5) * Math.PI * 1.9, sp = 520 + r() * 1100;
      PARTS.push({ x: 960 + (r() - .5) * 260, y: ROWY + (r() - .5) * 300, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 200, w: 7 + r() * 9, h: 12 + r() * 16, rot: r() * 6.28, vr: (r() - .5) * 16, fl: 4 + r() * 9, col: cols[i % cols.length], life: 1.5 + r() * 1.1, foil: i % 4 === 0 }); } }
  /* the face cam box (x 1590 to 1920, y 0 to 210) stays empty: wiped, soft edged, out of both fx canvases (sk-picker-r1) */
  function clearCam(ctx) { ctx.save(); ctx.globalCompositeOperation = 'destination-out';
    const gx = ctx.createLinearGradient(1540, 0, 1590, 0); gx.addColorStop(0, 'rgba(0,0,0,0)'); gx.addColorStop(1, '#000');
    const gy = ctx.createLinearGradient(0, 260, 0, 210); gy.addColorStop(0, 'rgba(0,0,0,0)'); gy.addColorStop(1, '#000');
    ctx.fillStyle = '#000'; ctx.fillRect(1590, 0, 330, 210); ctx.fillStyle = gx; ctx.fillRect(1540, 0, 50, 210); ctx.fillStyle = gy; ctx.fillRect(1590, 210, 330, 50);
    const gc = ctx.createRadialGradient(1590, 210, 0, 1590, 210, 50); gc.addColorStop(0, '#000'); gc.addColorStop(1, 'rgba(0,0,0,0)'); ctx.fillStyle = gc; ctx.fillRect(1540, 210, 50, 50);
    ctx.restore(); }
  function drawFx(t) {
    const rc = $('rays').getContext('2d'), cc = $('confetti').getContext('2d');
    rc.clearRect(0, 0, 1920, 1080); cc.clearRect(0, 0, 1920, 1080);
    if (!HERO) return; const s = HERO.m, h = HERO;
    if (t > TL.tell[0] && t < TL.wind[1]) { const u = seg(t, TL.tell[0], TL.wind[1]); rc.save(); rc.globalAlpha = Math.sin(u * Math.PI) * .95; rc.strokeStyle = GOLD; rc.lineWidth = 5;
      rc.beginPath(); rc.roundRect(STACK.x - 190, STACK.mid - 262 + (h._dy || 0), 380, 524, 18); rc.stroke(); rc.restore(); }
    const L = TL.land, age = t - L; if (age < 0) return;
    const ra = age < .15 ? age / .15 * .75 : Math.max(.22, .75 - (age - .15) * .42);
    rc.save(); const gl = rc.createRadialGradient(960, ROWY, 40, 960, ROWY, 980); gl.addColorStop(0, `rgba(255,226,170,${(.34 * ra).toFixed(3)})`); gl.addColorStop(.45, `rgba(150,70,90,${(.16 * ra).toFixed(3)})`); gl.addColorStop(1, 'rgba(0,0,0,0)');
    rc.globalCompositeOperation = 'lighter'; rc.fillStyle = gl; rc.fillRect(0, 0, 1920, 1080); rc.restore();
    rc.save(); rc.translate(960, ROWY); rc.rotate(Math.min(age, 3) * 6 * Math.PI / 180);   // the rays settle (no endless spin: the loop can sleep)
    const R = 900, rc3 = [s.c1, GOLD, s.c2]; for (let i = 0; i < 30; i++) { const a0 = i / 30 * Math.PI * 2, w = Math.PI * 2 / 30 * .42; const gr = rc.createRadialGradient(0, 0, 60, 0, 0, R);
      const col = rc3[i % 3]; gr.addColorStop(0, col); gr.addColorStop(1, 'rgba(0,0,0,0)'); rc.fillStyle = gr; rc.globalAlpha = ra * (i % 3 === 1 ? .5 : .75);
      rc.beginPath(); rc.moveTo(0, 0); rc.arc(0, 0, R, a0, a0 + w); rc.closePath(); rc.fill(); }
    rc.restore();
    if (age < .5) { const u = age / .5; rc.save(); rc.globalAlpha = (1 - u) * .9; rc.strokeStyle = GOLD; rc.lineWidth = 10 * (1 - u) + 2; rc.beginPath(); rc.ellipse(960, ROWY, 210 + u * 520, 290 + u * 420, 0, 0, Math.PI * 2); rc.stroke(); rc.restore(); }
    clearCam(rc);
    if (age > 2.8) return;
    for (const p of PARTS) { if (age > p.life) continue; const k = 2.4, dr = (1 - Math.exp(-k * age)) / k;
      const x = p.x + p.vx * dr, y = p.y + p.vy * dr + 380 * age * age, fl = Math.cos(age * p.fl + p.rot);
      cc.save(); cc.translate(x, y); cc.rotate(p.rot + p.vr * age); cc.scale(1, fl); cc.globalAlpha = cl((p.life - age) / .5);
      cc.fillStyle = p.foil ? (fl > 0 ? '#fff6d8' : GOLD) : p.col; cc.fillRect(-p.w / 2, -p.h / 2, p.w, p.h); cc.restore(); }
    clearCam(cc);
  }

  /* ---------- the dossier beside a picked card (sk-picker-r1) ---------- */
  function dossierHTML(m) {
    const D = m.dz;
    const st = `<div class="st"><div class="row">${D.boxes.map(x => `<div class="bx"><b>${x[0]}</b><span>${x[1]}</span></div>`).join('')}</div><div class="note">${D.note}</div></div>`;
    const band = `<div class="band"><div class="sch">${D.sch}</div><div class="who"><h2>${D.name}</h2><span class="ps">${D.ps}</span></div></div>`;
    if (D.plays != null) return band + `<div class="body">${D.say ? `<div class="say">“${D.say}”</div>` : ''}
      <div class="nums"><div class="plays"><b>${D.plays}</b><span>PLAYS</span></div>${st}</div>
      <h4>SECTIONS</h4><ul>${D.sections.map(x => `<li>${x}</li>`).join('')}</ul>
      ${D.formations ? `<h4>FORMATIONS</h4><ul>${D.formations.map(x => `<li>${x}</li>`).join('')}</ul>` : ''}
      <button class="go" id="go" data-tip="${D.tip}">OPEN THE INSTALL</button></div>`;
    return band + `<div class="body"><div class="nums">${st}</div><div class="soon">${m.label}</div></div>`;
  }
  function showDossier(i) { const d = $('dossier'), m = CARDS[i].m;
    d.style.setProperty('--c1', m.c1); d.style.setProperty('--c2', m.c2 === '#FFFFFF' ? '#f6eedb' : m.c2); d.style.setProperty('--dk', `color-mix(in srgb,${m.c1} 80%,#000)`);
    d.innerHTML = dossierHTML(m);
    const h2 = d.querySelector('h2'); h2.style.fontSize = '70px'; const room = 510 - d.querySelector('.ps').offsetWidth - 16; if (h2.scrollWidth > room) h2.style.fontSize = (70 * room / h2.scrollWidth).toFixed(1) + 'px';
    d.querySelectorAll('li').forEach(li => { li.style.fontSize = ''; if (li.scrollWidth > li.clientWidth + 2) li.style.fontSize = Math.max(28, 30 * li.clientWidth / li.scrollWidth).toFixed(1) + 'px'; });
    d.style.top = Math.max(120, Math.min(540 - d.offsetHeight / 2, 150)) + 'px'; if (m.dz.plays == null) d.style.top = (540 - d.offsetHeight / 2) + 'px'; shown = i; }

  /* ---------- placing a pack: pivot (x, y), swing, turn over, scale, anchor (the hang hole or the middle) ---------- */
  function place(el, x, y, th, s, ay, ry) { el.style.transform = `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) perspective(2200px) rotate(${th.toFixed(3)}deg) rotateY(${ry.toFixed(2)}deg) scale(${s.toFixed(4)}) translate(-220px,${(-ay).toFixed(2)}px)`; }
  function placeShadow(k, x, y, th, s, ay, ry, lift, op) {
    const dx = 10 + lift * 18, dy = 16 + lift * 26, sx = Math.max(.05, Math.abs(Math.cos(ry * Math.PI / 180)));
    k.shd.style.transform = `translate(${(x + dx).toFixed(1)}px,${(y + dy).toFixed(1)}px) rotate(${th.toFixed(3)}deg) scale(${(s * sx).toFixed(4)},${s.toFixed(4)}) translate(-260px,${(-ay - 40).toFixed(1)}px)`;
    k.shd.style.opacity = (op * (.62 - lift * .14)).toFixed(3);
  }
  /* the entrance, a pure function of time: drop onto the hook (a little bounce on the wire), then a swing that dies out */
  const dropAt = i => .08 + .1 * i, CATCH = .28, W0 = 4.6;
  function entr(i, t) {
    const tt = t - dropAt(i); if (tt < 0) return { y: -1150, th: 0, dth: 0 };
    if (tt < CATCH) { const u = tt / CATCH; return { y: -1150 * (1 - u * u), th: (1 - u) * (hash(i, 9) - .5) * 10, dth: 0 }; }
    const tc = tt - CATCH, A = (6 + hash(i, 3) * 5) * (i % 2 ? 1 : -1), d = 2.5;
    const y = -16 * Math.exp(-10 * tc) * Math.sin(26 * tc);
    const e = Math.exp(-d * tc), th = A * e * Math.sin(W0 * tc), dth = A * e * (W0 * Math.cos(W0 * tc) - d * Math.sin(W0 * tc));
    return { y, th, dth };
  }

  /* ---------- the moment-to-moment step: physics, springs, transitions. Returns true while anything still moves ---------- */
  const FLY = .62, TURN = .34, HOME = .56, REHANG = .82;
  const WHY = w => { PERF.why[w] = (PERF.why[w] || 0) + 1; return true; };
  function step(dt, now) {
    let busy = false;
    // the entrance clock, then hand the last of the swing to the physics
    if (mode === 'rack' || mode === 'home' || mode === 'rehang') {
      if (playing && et < ENTR) { et = Math.min(ENTR, et + dt); busy = WHY('L419'); $('scrub').value = et; $('tout').textContent = et.toFixed(1) + ' s'; }
      if (et >= ENTR && !handed && playing) { handed = true; K.forEach((k, i) => { const e = entr(i, ENTR); k.th += e.th; k.om += e.dth; }); }
    }
    // pendulums (the sway the pointer gives, and the hand off): th'' = -w^2 th - c th'
    K.forEach((k, i) => {
      if (i === OPEN && mode !== 'rack') { k.th = 0; k.om = 0; return; }
      const c = i === focus ? 3.6 : 3.0;
      k.om += (-W0 * W0 * k.th - c * k.om) * dt; k.th += k.om * dt;
      if (Math.hypot(k.th, k.om / W0) < .04) { k.th = 0; k.om = 0; }   // under .04 degrees: at rest (a third of a pixel at the bottom) else busy = WHY('L427');
      const want = (mode === 'rack' && i === focus) ? 1 : 0;
      if (Math.abs(want - k.lift) > .002) { k.lift += (want - k.lift) * (1 - Math.exp(-dt * 16)); busy = WHY('L429'); } else k.lift = want;
    });
    // the light on the live pack: the pointer when it is on the pack, otherwise its rest spot; one glint now and then
    let tx = -.25, ty = .35;
    if (mode === 'rack' && focus >= 0) {
      const R = restRect(focus);
      if (pointer.in && pointer.x > R.l - 30 && pointer.x < R.r + 30 && pointer.y > R.t - 30 && pointer.y < R.b + 30) {
        tx = cl(((pointer.x - (R.l + R.r) / 2) / ((R.r - R.l) / 2)) * 1.15, -1.3, 1.3); ty = cl(-((pointer.y - (R.t + R.b) / 2) / ((R.b - R.t) / 2)) * 1.15, -1.3, 1.3); }
      if (glintT0 >= 0) { const u = (now - glintT0) / 950; if (u >= 1) glintT0 = -1; else { const e = u * u * (3 - 2 * u); tx = -1.3 + 2.6 * e; ty = .45 - .3 * e; busy = WHY('L437'); } }
    }
    if (SHOT && q.has('focus')) { tx = .42; ty = .28; }
    if (Math.abs(tx - lightX) + Math.abs(ty - lightY) > .003) { const k = glintT0 >= 0 ? 1 : 1 - Math.exp(-dt * 12); lightX += (tx - lightX) * k; lightY += (ty - lightY) * k; busy = WHY('L440'); }
    // the rest of the rack slides out while a pack is off its hook; the rail lifts away while the cards are out
    const wantOut = (mode === 'rack' || mode === 'home' || mode === 'rehang') ? 0 : 1, wantRail = (mode === 'turn' || mode === 'open') ? 1 : 0;
    if (rackOut !== wantOut) { rackOut = cl(rackOut + (wantOut ? dt / .5 : -dt / .55)); busy = WHY('L443'); }
    if (railOut !== wantRail) { railOut = cl(railOut + (wantRail ? dt / .5 : -dt / .5)); busy = WHY('L444'); }
    // transitions
    if (mode === 'fly' || mode === 'turn' || mode === 'home' || mode === 'rehang') {
      const D = { fly: FLY, turn: TURN, home: HOME, rehang: REHANG }[mode]; tr = Math.min(1, tr + dt / D); busy = WHY('L447');
      if (tr >= 1) {
        if (mode === 'fly') { setMode('back'); if (RIP) { RIP = false; setTimeout(tearPack, RM ? 0 : 220); } }
        else if (mode === 'turn') { setMode('open'); ot = K[OPEN].torn ? TL.rise[0] : TL.sealed; playing = true; }
        else { const k = K[OPEN]; k.om += mode === 'rehang' ? 70 : -40; const was = OPEN; OPEN = -1; setMode('rack'); setFocus(was); }
      }
    }
    if (mode === 'open') {
      if (playing && ot < TL.END) { ot = Math.min(TL.END, ot + dt); busy = WHY('L455'); if (ot >= TL.END) { endAt = performance.now(); } }
      inspectK = cl(inspectK + (inspect >= 0 ? dt : -dt) / .3); if (inspectK > 0 && inspectK < 1) busy = WHY('L456');
      if (ot >= TL.END && (now - (endAt || 0)) / 1000 < 3) busy = WHY('L457');   // the confetti and the reveal settle
      CARDS.forEach(c => { if (Math.abs(c.cur.rx) + Math.abs(c.cur.ry) > .05 || Math.abs(c.flipT - (c.userFlip ? 180 : 0)) > .3) busy = WHY('L458'); });
    }
    if (mode === 'back') busy = busy || Math.abs(tx - lightX) > .003;
    if (pointer.in && now - pointer.t < 120) busy = WHY('L461');
    return busy;
  }

  /* ---------- draw one moment ---------- */
  function render(now) {
    const s0 = LAY.RS;
    // rails and the hook balls go up and away together
    railsEl.style.transform = railOut ? `translateY(${(-420 * eIO(railOut)).toFixed(1)}px)` : '';
    K.forEach((k, i) => {
      const L = LAY.pos[i]; let x = L.x, y = L.y, th = k.th, s = s0 * (1 + .07 * eOut(k.lift)), ay = HOLE.y, ry = 0, op = 1;
      const e = et < ENTR || !handed ? entr(i, et) : { y: 0, th: 0 }; y += e.y; th += e.th;
      k.ball.style.transform = railOut ? `translateY(${(-420 * eIO(railOut)).toFixed(1)}px)` : '';
      k.ball.style.opacity = y < -200 ? 0 : 1;
      if (i === OPEN && mode !== 'rack') {
        // the pack in hand: rack pose -> centre (back) -> the opening timeline (sk-picker-r1) -> back up on its hook
        const rk = { x: L.x, y: L.y, th: 0, s: s0 * 1.07, ay: HOLE.y, ry: 0 }, ctr = { x: 960, y: 540, th: 0, s: 1, ay: 350, ry: 180 };
        let A = ctr;
        if (mode === 'fly' || mode === 'home') { const u = mode === 'fly' ? tr : 1 - tr, e2 = eEmph(u);
          A = { x: lerp(rk.x, ctr.x, e2), y: lerp(rk.y, ctr.y, e2) - Math.sin(u * Math.PI) * 70 - (mode === 'fly' ? seg(u, 0, .18) * 16 : 0), th: lerp(rk.th, 0, e2) + Math.sin(u * Math.PI) * -6,
            s: lerp(rk.s, 1, e2) * (1 + .05 * Math.sin(u * Math.PI)), ay: lerp(rk.ay, ctr.ay, e2), ry: 180 * eIO(seg(u, .12, .9)) }; }
        else if (mode === 'back') A = Object.assign({}, ctr, { y: 540 + Math.sin(now / 1000 * 1.3) * 0 });
        else if (mode === 'turn') A = Object.assign({}, ctr, { ry: 180 * (1 - eIO(tr)), s: 1 + .04 * Math.sin(tr * Math.PI) });
        else if (mode === 'open') { const uo = seg(ot, ...TL.packOut); A = Object.assign({}, ctr, { ry: 0, y: 540 + eIn(uo) * 980, th: uo * uo * 8 }); op = ot >= TL.packOut[1] ? 0 : 1; }
        else if (mode === 'rehang') { const e2 = eBack(tr, 1.1); A = { x: rk.x, y: lerp(1500, rk.y, e2), th: lerp(14, 0, eOut(tr)), s: s0 * 1.07, ay: HOLE.y, ry: 0 }; }
        x = A.x; y = A.y; th = A.th; s = A.s; ay = A.ay; ry = A.ry;
        k.el.style.zIndex = 40; k.el.style.visibility = op ? '' : 'hidden';
        placeShadow(k, x, y, th, s, ay, ry, mode === 'open' ? 1 : .8, op * (mode === 'open' ? 1 - seg(ot, TL.sealed, TL.fly[1]) * .4 : 1));
        if (k.lbl) { k.lbl.style.opacity = 0; }
      } else {
        // the others slide along the rail out of the way, the far ones first
        if (rackOut > 0) { const side = OPEN >= 0 ? Math.sign(L.x - LAY.pos[OPEN].x) || 1 : 1, dist = OPEN >= 0 ? Math.abs(i - OPEN) : 1;
          const u = cl(rackOut * 1.35 - (3 - Math.min(3, dist)) * .08); x += side * 1500 * eIn(u); th += side * -8 * Math.sin(u * Math.PI); }
        k.el.style.zIndex = i === focus ? 12 : 10; k.el.style.visibility = '';
        placeShadow(k, x, y, th, s, ay, 0, eOut(k.lift), y < -300 ? 0 : 1);
        if (k.lbl) { k.lbl.style.opacity = (cl((et - dropAt(i) - .35) / .3) * (1 - rackOut)).toFixed(3); k.lbl.style.marginLeft = (x - L.x - 170).toFixed(1) + 'px'; }
      }
      place(k.el, x, y, th, s, ay, ry);
    });
    // the lamp sits over the pack in focus
    if (focus >= 0) { const L = LAY.pos[focus], lt = `translate(${L.x}px,${L.y + 180}px)`, lo = mode === 'rack' ? '1' : '.55'; const le = $('lamp'); if (le.style.transform !== lt) le.style.transform = lt; if (le.style.opacity !== lo) le.style.opacity = lo; }
    // the live packs: the front follows the light (or the timeline), the back mirrors it
    if (FP && livePack >= 0) {
      let lx = lightX, ly = lightY, tear = K[livePack].torn ? 1 : 0;
      if (mode === 'open' && OPEN === livePack) {
        if (SHOT) { lx = -.15; ly = .25; } else { lx = Math.sin(ot * .55) * .55 - .15; ly = Math.cos(ot * .4) * .35 + .25; }
        if (!K[OPEN].torn) { tear = eIO(seg(ot, ...TL.tear));
          if (ot >= TL.fly[0]) { const u = seg(ot, ...TL.fly), e = eOut(u); FP.stripEl.style.transform = `translate(${e * 300}px,${-e * 360 + Math.sin(u * Math.PI) * -60}px) rotate(${-9 - e * 48}deg)`; FP.stripEl.style.opacity = 1 - seg(u, .65, 1); }
          else { FP.stripEl.style.opacity = 1; }
          FP.edgeEl.style.opacity = ot > TL.fly[1] ? 0 : 1; }
      }
      if (tear !== lastTear) { FP.setTear(tear); }
      const key = lx.toFixed(3) + ly.toFixed(3) + tear.toFixed(3);
      if (key !== FP._k) { FP._k = key; FP.render(lx, ly); }
      lastTear = tear;
      if (FPB && OPEN >= 0 && (mode === 'fly' || mode === 'back' || mode === 'turn' || mode === 'home')) { const kb = (-lx).toFixed(3) + ly.toFixed(3); if (kb !== FPB._k) { FPB._k = kb; FPB.render(-lightX, lightY); } }
    }
    // the cards (sk-picker-r1 render, the row and the dossier)
    if (mode === 'open') renderCards(ot);
  }
  function renderCards(t) {
    CARDS.forEach((c, i) => {
      let x = STACK.x, y, rz = 0, sc = 1, fl = 180, z = 10 + (5 - c.deal), op = 1;
      const sOff = c.deal * 1.6, ur = eOut(seg(t, ...TL.rise)), ug = eIO(seg(t, ...TL.gather));
      y = lerp(STACK.hide, STACK.up, ur); y = lerp(y, STACK.mid, ug); y -= sOff; x += sOff * .6; rz = (c.deal - 1) * .8;
      if (t < TL.rise[0]) op = 0;
      c._dy = 0;
      if (c.hero && t > TL.tell[0] && t < TL.wind[0]) { const u = seg(t, ...TL.tell); c._dy = Math.sin(u * Math.PI * 9) * 2 * (1 - u * .3); x += c._dy; }
      if (c.hero && t >= TL.wind[0] && t < c.start) { const u = seg(t, ...TL.wind); y += eOut(u) * 14; sc = 1 - .03 * eOut(u); }
      const u = seg(t, c.start, c.end);
      if (u > 0) {
        const tx = c.sx, ty = ROWY, ts = c.hero ? 1.1 : 1;
        if (!c.hero) { const e = eEmph(u), dir = tx < 960 ? -1 : 1;
          x = lerp(STACK.x, tx, e); y = lerp(STACK.mid + 14, ty, e) - Math.sin(u * Math.PI) * 90; rz = lerp(dir * -120, c.rest, eBack(u, 1.2));
          fl = 180 * (1 - eIO(seg(u, .22, .86))); sc = 1 + .04 * Math.sin(seg(u, .8, 1) * Math.PI); z = 30; }
        else { const up = seg(u, 0, .5), dn = seg(u, .5, 1);
          y = u < .5 ? lerp(STACK.mid + 14, 330, eOut(up)) : lerp(330, ty, eIn(dn)); x = c.sx;
          rz = u < .5 ? lerp(0, -8, eOut(up)) : lerp(-8, 0, eOut(dn)); fl = 180 * (1 - eIO(seg(u, .15, .62)));
          sc = u < .5 ? lerp(.97, 1.3, eOut(up)) : lerp(1.3, ts, eIn(dn)); z = 31; }
      }
      if (t >= c.end) { x = c.sx; y = ROWY; rz = c.rest; fl = 0; sc = c.hero ? 1.1 : 1; z = c.hero ? 16 : 12;
        if (!c.hero) { const a = t - c.end; sc += .04 * Math.sin(cl(a / .25) * Math.PI) * (1 - cl(a / .25)); }
        else { const a = t - TL.land; if (a > .08 && a < .36) { const s = (1 - (a - .08) / .28); x += Math.sin(a * 120) * 3 * s; y += Math.cos(a * 97) * 2 * s; } sc += a < .08 ? .02 : 0; } }
      c.el.classList.toggle('down', fl > 90);
      { const it = c.badgeHost.__emb3c; if (it && c.armed && it.state === 'idle' && emNow() < c.emLand + it.enterDur) { it.state = 'enter'; it.t0 = c.emLand; it.born = c.emLand; it.drewStill = false; } }
      { const sd = i * 1.7, dr = SHOT ? 0 : performance.now() / 1000; c.vc.style.setProperty('--px', (c.cur.mx / 100 * .6 + .2 + Math.sin(dr * .45 + sd) * .18).toFixed(3));
        c.vc.style.setProperty('--ty', (c.cur.ry / 12).toFixed(3)); c.vc.style.setProperty('--gi', (c.hero ? cl(.25 + .75 * Math.sin(cl((t - TL.land) / .9) * Math.PI)) : .2).toFixed(3)); }
      if (c.hero) { const sw = seg(t, TL.land + .1, TL.land + .75); c.vc.style.setProperty('--sw', lerp(-60, 120, eIO(sw))); c.vc.style.setProperty('--swo', sw > 0 && sw < 1 ? .85 : 0); }
      c.lbl.style.opacity = cl((t - c.end - .15) / .3) * (inspect >= 0 ? lerp(1, 0, inspectK) : 1); c.lbl.style.transform = `translateY(${(1 - eOut(cl((t - c.end - .15) / .3))) * 10}px)`;
      c.el.classList.toggle('kf', cardFocus === i && inspect < 0);
      let ik = inspect === i ? inspectK : (shown === i && inspect < 0 ? inspectK : 0);
      if (ik > 0) { const e = eOut(ik); x = lerp(x, INSPECT.x, e); y = lerp(y, INSPECT.y, e); rz = lerp(rz, 0, e); sc = lerp(sc, INSPECT.s / CS, e); z = 70; }
      c.el.style.zIndex = z; c.el.style.opacity = op * (inspect >= 0 && inspect !== i ? lerp(1, .5, inspectK) : 1);
      c.el.style.transform = `translate(${(x - 300).toFixed(2)}px,${(y - 420).toFixed(2)}px) rotate(${rz.toFixed(2)}deg) scale(${(sc * CS).toFixed(4)})`;
      const settled = t >= c.end + .3; let trx = 0, try_ = 0, tmx = 50, tmy = 30, hz = 1;
      if (settled && pointer.in && !SHOT) { const r = c.el.getBoundingClientRect(), px = (pointer.cx - r.left) / r.width, py = (pointer.cy - r.top) / r.height;
        if ((px > -.05 && px < 1.05 && py > -.05 && py < 1.05) || inspect === i) { try_ = cl((px - .5) * 2, -1.3, 1.3) * 12; trx = -cl((py - .5) * 2, -1.3, 1.3) * 10; tmx = px * 100; tmy = py * 100; hz = 2.2; } }
      const cu = c.cur; cu.rx += (trx - cu.rx) * .12; cu.ry += (try_ - cu.ry) * .12; cu.mx += (tmx - cu.mx) * .15; cu.my += (tmy - cu.my) * .15; cu.hz += (hz - cu.hz) * .12;
      if (SHOT) { cu.rx = trx; cu.ry = try_; }
      if (Math.abs(trx - cu.rx) < .02 && Math.abs(try_ - cu.ry) < .02) { cu.rx = trx; cu.ry = try_; }
      c.flipT += ((c.userFlip ? 180 : 0) - c.flipT) * .14; if (Math.abs(c.flipT - (c.userFlip ? 180 : 0)) < .3) c.flipT = c.userFlip ? 180 : 0;
      const flAll = fl + c.flipT;
      c.tilt.style.setProperty('--rx', cu.rx.toFixed(2) + 'deg'); c.tilt.style.setProperty('--ry', cu.ry.toFixed(2) + 'deg');
      c.tilt.style.setProperty('--fx', (50 + cu.ry * 3.6).toFixed(1) + '%'); c.tilt.style.setProperty('--fy', (50 - cu.rx * 3.6).toFixed(1) + '%');
      c.tilt.style.setProperty('--pa', (cu.ry * 4).toFixed(1) + 'deg'); c.tilt.style.setProperty('--zk', cu.hz.toFixed(2));
      c.flip.style.setProperty('--fl', flAll.toFixed(2) + 'deg');
      c.shadow.style.setProperty('--sx', (-cu.ry * 1.6).toFixed(1) + 'px'); c.shadow.style.setProperty('--sy', (14 + cu.rx * 1.6).toFixed(1) + 'px');
      const fsx = (flAll % 360) > 90 && (flAll % 360) < 270 ? 100 - cu.mx : cu.mx;
      c.sheens.forEach(s => { s.style.setProperty('--mx', fsx + '%'); s.style.setProperty('--my', cu.my + '%'); s.style.setProperty('--gx', (cu.ry * 2) + 'deg'); });
    });
    const d = $('dossier'), de = eOut(inspectK); d.style.opacity = de.toFixed(3); d.style.transform = `translateX(${((1 - de) * 40).toFixed(1)}px)`; d.classList.toggle('on', inspect >= 0);
    if (inspect < 0 && inspectK <= 0) shown = -1;
    drawFx(t);
  }

  /* ---------- the loop: on demand ---------- */
  let raf = 0, last = 0;
  const PERF = window.__perf = { frames: 0, active: 0, long: 0, idleSince: 0, worst: 0, why: {} };
  let inFrame = false;
  function wake() { if (!raf && !inFrame) { last = performance.now(); raf = requestAnimationFrame(frame); PERF.idleSince = 0; } }
  function frame(now) {
    raf = 0; inFrame = true; const dt = Math.min(.05, (now - last) / 1000); last = now;
    const busy = step(dt, now); render(now); inFrame = false;
    if (!MARK.firstPacks) { mark('firstPacks'); }
    PERF.frames++; PERF.active += dt; if (dt > .02) PERF.long++; PERF.worst = Math.max(PERF.worst, dt);
    if (busy) raf = requestAnimationFrame(frame); else PERF.idleSince = performance.now();
  }
  /* one glint at a time on the pack in focus, at random gaps, only while the pointer rests (the rest of the time: nothing runs) */
  function glintLater() { setTimeout(() => { if (!SHOT && !RM && mode === 'rack' && performance.now() - pointer.t > 1500 && document.visibilityState === 'visible') { glintT0 = performance.now(); wake(); } glintLater(); }, 5200 + Math.random() * 4200); }

  /* ---------- modes ---------- */
  function setTitle(kick, title, small) {
    const kEl = $('kicker'), tEl = $('title');
    if (kEl.textContent === kick && tEl.dataset.t === title) return;
    const swap = () => { kEl.textContent = kick; tEl.innerHTML = `${title}${small ? `<small>${small}</small>` : ''}`; tEl.dataset.t = title; };
    if (!kEl.textContent || SHOT) { swap(); return; }
    Promise.all([kEl, tEl].map(el => el.animate([{ opacity: 1 }, { opacity: 0, transform: 'translateY(-6px)' }], { duration: 150, easing: 'ease-in', fill: 'forwards' }).finished)).then(() => {
      swap(); [kEl, tEl].forEach(el => el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 220, easing: 'cubic-bezier(.05,.7,.1,1)', fill: 'forwards' })); });
  }
  const KEYS = {
    rack: '<span><kbd>←</kbd><kbd>→</kbd>Browse</span><span><kbd>Enter</kbd>Open</span>',
    back: '<span><kbd>Enter</kbd>Tear</span><span><kbd>Esc</kbd>Back</span>',
    open: '<span><kbd>←</kbd><kbd>→</kbd>Cards</span><span><kbd>Enter</kbd>Open</span><span><kbd>Esc</kbd>Back</span>' };
  function setMode(m) {
    mode = m; tr = 0; stage.dataset.mode = m === "rehang" || m === "home" ? "rack" : m;
    const k = OPEN >= 0 ? K[OPEN] : null, p = k && k.p;
    if (m === 'rack') setTitle(PK.kicker, PK.title, '');
    else if (p) setTitle(p.phenom ? P.kicker : p.book, p.phenom ? P.title : p.title, p.phenom && (m === 'open' || m === 'turn') ? P.line : '');
    $('tear').classList.toggle('on', m === 'back'); if (k) $('tear').textContent = k.torn ? 'OPEN' : 'TEAR TO OPEN';
    $('back').classList.toggle('on', m === 'back' || m === 'open');
    $('keys').innerHTML = KEYS[m === 'back' ? 'back' : m === 'open' ? 'open' : 'rack'];
    row.style.visibility = m === 'open' ? '' : 'hidden';
    stage.dataset.mode = m; hideTip(); wake();
    // signs B and C: the sign is the title in the rack; with a pack out its lettering powers down and the type title shows
    const rackish = m === 'rack' || m === 'rehang' || m === 'home';
    if (SIGN && SG && !SG.type) { SIGN.words(rackish); stage.dataset.words = rackish ? '1' : '0'; }
  }
  async function openPack(i) {
    if (mode !== 'rack' || et < ENTR - .3) return;
    const k = K[i]; setFocus(i); OPEN = i;
    if (!DES[k.p.key].back) DES[k.p.key].back = FPB.makeDesign(backSpec(k.p, DES[k.p.key].spec, DES[k.p.key].bookImg, DES[k.p.key].emb), DES[k.p.key].hf, true);
    FPB.useDesign(DES[k.p.key].back); FPB.setTear(0); FPB._k = ''; k.backF.appendChild(FPB.el);
    setMode('fly');
    buildCards(k);
  }
  function tearPack() { if (mode !== 'back') return; setMode('turn'); endAt = null; }
  function hangBack() {
    if (inspect >= 0) { closeLook(); return; }
    if (mode === 'back') { setMode('home'); return; }
    if (mode === 'open' || mode === 'turn') {
      const k = K[OPEN];
      if (mode === 'open' && ot > TL.tear[0] + .2) { if (!k.torn) { k.torn = true; k.snapTorn = FP.snapshot(DES[k.p.key].front, -.25, .35, true); setSnap(k, true); }
        FP.stripEl.style.transform = ''; FP.stripEl.style.opacity = 0; FP.edgeEl.style.opacity = 1; FP.setTear(1); FP._k = ''; }
      endAt = null; playing = false;
      const cards = CARDS.slice(); cards.forEach(c => c.el.animate([{ opacity: 1 }, { opacity: 0, transform: c.el.style.transform + ' translateY(160px)' }], { duration: 260, easing: 'ease-in', fill: 'forwards' }));
      cards.forEach(c => c.lbl.style.opacity = 0);
      setTimeout(destroyCards, 280);
      setMode('rehang'); playing = true;
    }
  }
  function onPackClick(i) {
    if (mode === 'rack') { if (i !== focus) { setFocus(i); return; } openPack(i); }
    else if (mode === 'back' && i === OPEN) tearPack();
  }
  /* (2026-12-08, the Scheme Room on localhost) one click on a card opens its install: no dossier, no second press
     (his note: too many steps). Mississippi State opens the Phenom Offense Site with its climb; the database schemes open
     their scheme page; a COMING SOON card shakes and stays. */
  const INSTALL = { msstate: '../Phenom%20Offense%20Site/index.html?climb=1' };
  const installOf = m => m.state !== 'ready' ? null : m.href || INSTALL[m.key] || (P.schemes.some(s => s.key === m.key) ? null : `../scheme-database/scheme.html?key=${encodeURIComponent(m.key)}`);
  let leaving = false;
  function onCard(i) { const c = CARDS[i]; if (!c || ot < c.end + .2 || leaving) return;
    cardFocus = i; wake();
    const url = installOf(c.m);
    if (!url) { c.el.animate([{ translate: '0 0' }, { translate: '-10px 0' }, { translate: '9px 0' }, { translate: '-6px 0' }, { translate: '3px 0' }, { translate: '0 0' }], { duration: 380, easing: 'ease-out' }); return; }
    leaving = true; hideTip();
    c.el.animate([{ scale: '1', filter: 'brightness(1)' }, { scale: '1.06', filter: 'brightness(1.3)' }], { duration: 260, easing: 'cubic-bezier(.2,.9,.3,1.2)', fill: 'forwards' });
    $('leave').classList.add('on');
    setTimeout(() => { location.href = url; }, RM ? 0 : 340); }
  addEventListener('pageshow', e => { if (!e.persisted) return; leaving = false; $('leave').classList.remove('on'); CARDS.forEach(c => c.el.getAnimations().forEach(a => a.cancel())); });
  function closeLook() { if (inspect >= 0) CARDS[inspect].userFlip = false; inspect = -1; stage.classList.remove('inspecting'); hideTip(); wake(); }

  /* ---------- input ---------- */
  const toStage = e => { const r = stage.getBoundingClientRect(); return [(e.clientX - r.left) / S, (e.clientY - r.top) / S]; };
  stage.addEventListener('pointermove', e => {
    const [x, y] = toStage(e), now = performance.now(), dt = Math.max(.008, (now - (pointer.t || now)) / 1000);
    const dx = pointer.in ? x - pointer.x : 0; pointer.vx = dx / dt;
    pointer.x = x; pointer.y = y; pointer.cx = e.clientX; pointer.cy = e.clientY; pointer.in = true; pointer.t = now;
    if (mode === 'rack' && et >= ENTR - .3) {
      // brushing past a pack sways it (from the pointer's speed, at once); resting on one makes it the one in focus
      let over = -1;
      K.forEach((k, i) => { const R = restRect(i); if (x > R.l && x < R.r && y > R.t && y < R.b) { over = i;
        const sp = cl(Math.abs(pointer.vx) / 1500, .15, 1.2); k.om += -dx * sp * .07 * (1 - .4 * k.lift); } });
      if (over >= 0 && over !== focus) setFocus(over);
    }
    tipMove(e); wake();
  });
  stage.addEventListener('pointerleave', () => { pointer.in = false; hideTip(); wake(); });
  stage.addEventListener('click', e => {
    if (e.target.closest('.ctl') || e.target.closest('.pk') || e.target.closest('.slot') || e.target.closest('#dossier') || e.target.closest('button') || e.target === $('backdrop')) return;
    if (mode === 'open' && ot > TL.fly[0] && ot < TL.END) { ot = TL.END; endAt = performance.now(); wake(); }   // any click skips a running reveal to its end
  });
  $('backdrop').onclick = closeLook;
  $('tear').onclick = tearPack;
  $('back').onclick = hangBack;
  $('dossier').addEventListener('click', e => { const b = e.target.closest('.go'); if (!b) return; b.animate([{ transform: 'translateY(3px)' }, { transform: 'none' }], { duration: 180, easing: 'ease-out' }); });
  addEventListener('keydown', e => {
    if (e.target && e.target.tagName === 'INPUT') return;
    const k = e.key;
    if (k === 'Escape') { hangBack(); e.preventDefault(); return; }
    if (mode === 'rack') {
      if (k === 'ArrowRight' || k === 'ArrowLeft') { const d = k === 'ArrowRight' ? 1 : -1; const n = cl(focus + d, 0, K.length - 1); if (n !== focus) { setFocus(n); K[n].om += d * -14; } e.preventDefault(); }
      else if ((k === 'ArrowDown' || k === 'ArrowUp') && LAY.rows > 1) { const n = cl(focus + (k === 'ArrowDown' ? LAY.per : -LAY.per), 0, K.length - 1); setFocus(n); e.preventDefault(); }
      else if (k === 'Enter' || k === ' ') { openPack(focus); e.preventDefault(); }
    } else if (mode === 'back') { if (k === 'Enter' || k === ' ') { tearPack(); e.preventDefault(); } }
    else if (mode === 'open') {
      if (ot < TL.END) { if (k === 'Enter') { ot = TL.END; endAt = performance.now(); wake(); } return; }
      const order = CARDS.map((c, i) => i).sort((a, b) => CARDS[a].sx - CARDS[b].sx);
      if (k === 'ArrowRight' || k === 'ArrowLeft') { if (inspect >= 0) return; const at = order.indexOf(cardFocus < 0 ? CARDS.indexOf(HERO) : cardFocus);
        cardFocus = order[cl(at + (k === 'ArrowRight' ? 1 : -1), 0, order.length - 1)]; wake(); e.preventDefault(); }
      else if (k === 'Enter') { if (inspect >= 0) { const b = $('go'); if (b) b.click(); } else onCard(cardFocus < 0 ? CARDS.indexOf(HERO) : cardFocus); e.preventDefault(); }
    }
  });
  function replay() { if (OPEN >= 0) { destroyCards(); const k = K[OPEN]; k.el.style.visibility = ''; OPEN = -1; }
    K.forEach(k => { k.th = 0; k.om = 0; k.lift = 0; if (k.torn) { k.torn = false; setSnap(k, false); } });
    rackOut = 0; railOut = 0; et = 0; handed = false; playing = true; mode = 'rack'; setMode('rack'); livePack = -1; const f = focus; focus = -1; setFocus(f);
    if (SIGN && !RM) SIGN.play(0); }
  $('replay').onclick = replay;
  $('scrub').addEventListener('input', e => { if (mode !== 'rack') replay(); et = +e.target.value; playing = false; handed = false; K.forEach(k => { k.th = 0; k.om = 0; }); $('tout').textContent = et.toFixed(1) + ' s'; if (SIGN) SIGN.hold(et); wake(); });
  $('scrub').addEventListener('change', () => { playing = true; if (SIGN && !RM) SIGN.play(et); wake(); });

  /* ---------- hover help: waits 1 second on the item, closes when it leaves (kept out of the face cam box) ---------- */
  const tip = $('tip'); let tipT = null, tipEl = null, tipKey = null;
  function tipTarget(cx, cy) {
    const cands = [];
    stage.querySelectorAll('.ctl [data-tip], #tear.on, #back.on').forEach(el => cands.push(el));
    if (mode === 'rack') { K.forEach(k => { const b = k.el.querySelector('.kr-burst'); if (b) cands.push(b); }); }
    if (mode === 'open') { if (inspect >= 0) { cands.push(...$('dossier').querySelectorAll('[data-tip]')); if (!CARDS[inspect].userFlip) cands.push(...CARDS[inspect].el.querySelectorAll('.front [data-tip]')); }
      else CARDS.forEach(c => { if (ot >= c.end + .3 && !c.userFlip) cands.push(...c.el.querySelectorAll('.front [data-tip]')); }); }
    let best = null, ba = 1e12;
    for (const el of cands) { const r = el.getBoundingClientRect(); if (cx < r.left || cx > r.right || cy < r.top || cy > r.bottom) continue; const a = r.width * r.height; if (a < ba) { ba = a; best = el; } }
    if (best) return { el: best, text: best.dataset.tip || best.getAttribute('data-tip'), key: best };
    if (mode === 'rack') { const [x, y] = [(cx - stage.getBoundingClientRect().left) / S, (cy - stage.getBoundingClientRect().top) / S];
      for (let i = 0; i < K.length; i++) { const R = restRect(i); if (x > R.l && x < R.r && y > R.t && y < R.b) return { el: K[i].el, text: packTip(K[i].p), key: K[i].el, rect: R }; } }
    return null;
  }
  function showTip(t) { const sr = stage.getBoundingClientRect(); tip.textContent = t.text;
    let top, left;
    if (t.rect) { top = t.rect.b + 70; left = (t.rect.l + t.rect.r) / 2 - tip.offsetWidth / 2; }
    else { const r = t.el.getBoundingClientRect(); top = (r.bottom - sr.top) / S + 10; left = (r.left - sr.left) / S; if (top > 990) top = (r.top - sr.top) / S - 60; }
    left = Math.min(left, (top < 230 ? 1570 : 1880) - tip.offsetWidth);
    tip.style.left = Math.max(20, left) + 'px'; tip.style.top = Math.min(1020, top) + 'px'; tip.classList.add('on'); }
  function hideTip() { tipKey = null; clearTimeout(tipT); tip.classList.remove('on'); }
  function tipMove(e) { const t = tipTarget(e.clientX, e.clientY), key = t && t.key; if (key === tipKey) return;
    hideTip(); tipKey = key; if (t && t.text) tipT = setTimeout(() => showTip(t), 1000); }
  stage.addEventListener('pointerdown', hideTip);

  /* ---------- Download PNG: the screen as it stands, the cards laid flat (html-to-image cannot draw 3D) ---------- */
  async function fontEmbed() {
    const href = document.querySelector('link[href*="fonts.googleapis.com/css2"]').href, css = await (await fetch(href)).text();
    const blocks = css.split('/* ').filter(b => b.startsWith('latin */')).map(b => b.slice(9));
    const out = await Promise.all(blocks.map(async b => { const m = b.match(/url\((https:[^)]+)\)/); if (!m) return b;
      const blob = await (await fetch(m[1])).blob(); const du = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); }); return b.replace(m[1], du); }));
    return out.join(String.fromCharCode(10));
  }
  async function exportPNG() {
    const keepI = inspect; inspect = -1; inspectK = 0; shown = -1; stage.classList.remove('inspecting'); CARDS.forEach(c => { c.userFlip = false; c.flipT = 0; });
    if (mode === 'open') { ot = Math.max(ot, TL.END); }
    render(performance.now()); stage.classList.add('export'); hideTip();
    try { return await htmlToImage.toPng(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, fontEmbedCSS: await fontEmbed() }); }
    finally { stage.classList.remove('export'); if (keepI >= 0) onCard(keepI); wake(); }
  }
  window.__exportPNG = exportPNG;
  $('dl').onclick = async () => {
    const NAME = 'sk-schemes-pack-rack.png', url = await exportPNG();
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) { const b = await (await fetch(url)).blob(); await dls.save({ filename: NAME, data: b }).catch(() => {}); }
    else { const a = document.createElement('a'); a.href = url; a.download = NAME; a.click(); }
  };

  /* ---------- go ---------- */
  (async () => {
    mark('script');
    const p0 = PACKS[focus];
    buildRack(); buildTints(); setTint(p0.key); setTitle(PK.kicker, PK.title, ''); $('keys').innerHTML = KEYS.rack;
    $('scrub').max = ENTR;
    K.forEach((k, i) => place(k.el, LAY.pos[i].x, -1150, 0, LAY.RS, HOLE.y, 0));
    requestAnimationFrame(() => mark('firstFrame'));
    const wallP = wallReady();   // the painted wall: a baked picture, already loading with the page
    await Promise.race([Promise.all(['400 100px Anton', '700 30px "Barlow Condensed"', '500 28px Barlow', '400 50px "Alfa Slab One"', '400 40px Graduate', '700 20px Oswald', '600 20px Oswald', '800 20px Rokkitt', '500 20px Rokkitt'].map(f => document.fonts.load(f))), new Promise(r => setTimeout(r, 2500))]);
    mark('fonts');
    // pictures once, as data
    const srcs = new Set([P.logos.smu, P.logos.sk, ...P.schemes.flatMap(s => [s.logo, s.photo]), ...Object.values(CUT)]);
    PACKS.forEach(p => { [p.bookLogo, ...p.logos].forEach(s => srcs.add(s)); if (!p.phenom) p.list.forEach(c => { srcs.add(c.logo); srcs.add(c.photo); }); });
    srcs.add('img/lg_bama2.png'); srcs.add('img/sk.png');
    const fields = PACKS.map(p => FoilPack.field(440, 700, 1.5, seedOf(p)));   // the crinkle, in workers, while the pictures load
    await Promise.all([...srcs].map(async s => IMG[s] = await dataURL(s)));
    const im = {}; await Promise.all([...srcs].map(async s => im[s] = await loadImg(IMG[s])));
    mark('images');
    FP = FoilPack.create({ w: 440, h: 700, res: 1.5 }); FPB = FoilPack.create({ w: 440, h: 700, res: 1.5 });
    const cov = Stitch.logoPatch(im[P.logos.sk], { size: 300, shape: 'round', backing: '#FFFFFF', merrow: GOLD, scale: 1.5, seed: 4 }); covURL = cov.toDataURL();
    // the neon sign: traced from the logo once, then its strike and hum run on the compositor
    // the neon sign (signs.js on neon3.js, his pick from round 3: sign C); letters in Tilt Neon
    await Promise.race([document.fonts.load('400 100px "Tilt Neon"'), new Promise(r => setTimeout(r, 2500))]);
    SG = SchemeSigns.spec(im[P.logos.sk], { kicker: PK.kicker, title: PK.title });
    SIGN = NeonSign3.create($('sign'), SG.opts); stage.dataset.sign = SIGNK; stage.dataset.words = SG.type ? '0' : '1';
    if (SHOT || RM) SIGN.hold(9); else SIGN.play(et);
    mark('sign');
    // the emblems and the team roundels, sewn twill pictures (style C), once
    SchemeEmblems.define(im);
    const EMB = {}, RND = {};
    for (const p of PACKS) EMB[p.key] = await EMB3.C.picture(SchemeEmblems.KEY[p.key], EMS[p.key], 1.5);
    for (const p of PACKS) for (const src of p.logos) RND[src] = await EMB3.C.picture(SchemeEmblems.roundel(src, im[src]), 116, 1.5);
    mark('emblems');
    const HF = await Promise.all(fields); mark('fields');
    PACKS.forEach((p, i) => {
      const spec = PackPrints.spec(p, { im, emb: EMB[p.key], roundels: RND, order: p.logos, game: PK.game }, seedOf(p));
      DES[p.key] = { spec, hf: HF[i], bookImg: im[p.bookLogo], emb: EMB[p.key], front: FP.makeDesign(spec, HF[i]) };
    });
    K.forEach(k => { const d = DES[k.p.key]; k.snap = d.snap || (d.snap = FP.snapshot(d.front, -.25, .35, false)); });
    // a picture per rack slot (the repeated packs of ?fill share their print, each slot needs its own canvas element)
    K.forEach(k => { const c = mk(k.snap.width, k.snap.height); c.getContext('2d').drawImage(k.snap, 0, 0); k.snap = c; setSnap(k, false);
      const sh = shadowOf(c); k.shd.width = sh.width; k.shd.height = sh.height; k.shd.getContext('2d').drawImage(sh, 0, 0); k.shd.style.width = sh.style.width; k.shd.style.height = sh.style.height; });
    mark('packsReady');
    /* the card emblems are built while the rack sits still, so an opened pack has them ready (the speed check 2026-12-08) */
    (function warmEm() { if (SHOT) return; if (et < ENTR) { setTimeout(warmEm, 300); return; } EMB3.C.warm('installready', 204).then(() => EMB3.C.warm('comingsoon', 204)); })();
    setFocus(focus);
    // URL states for checks and shots
    if (q.has('fill')) {}
    if (q.has('t')) { et = Math.min(ENTR, +q.get('t')); playing = false; }
    if (q.get('static') === '1' || q.has('focus') || q.has('back') || q.has('open') || q.has('torn')) { et = ENTR; handed = true; playing = false; }
    if (q.has('focus')) { setFocus(cl(+q.get('focus'), 0, K.length - 1)); pointer.in = false; }
    const byKey = key => K.findIndex(k => k.p.key === key);
    if (q.has('torn')) { const i = byKey(q.get('torn')); if (i >= 0) { const k = K[i]; k.torn = true; k.snapTorn = FP.snapshot(DES[k.p.key].front, -.25, .35, true); setSnap(k, true); livePack = -1; setFocus(i); } }
    if (q.has('back')) { const i = byKey(q.get('back')); if (i >= 0) { await openPack(i); rackOut = 1; setMode('back'); } }
    if (q.has('open')) { const i = byKey(q.get('open')); if (i >= 0) { await openPack(i); rackOut = 1; railOut = 1; setMode('open');
        ot = q.has('opent') ? +q.get('opent') : TL.END; playing = false; if (ot >= TL.END) endAt = performance.now() - 5000;
        if (q.has('inspect')) { await new Promise(r => setTimeout(r, 50)); inspect = +q.get('inspect'); inspectK = 1; cardFocus = inspect; showDossier(inspect); stage.classList.add('inspecting'); } } }
    /* ?pack=<key>: the database's Schemes dropdown lands here. (2026-12-14, his call: fewer clicks) the room is already hung,
       that pack comes straight off its hook, turns over and tears itself open, and its cards deal out (was: the entrance,
       then the pack waited on TEAR TO OPEN) */
    if (q.has('pack') && !SHOT) { const i = byKey(q.get('pack'));
      if (i >= 0) { et = ENTR; handed = true; RIP = true; setFocus(i); pointer.in = false; openPack(i); } }
    if (q.has('t')) SIGN.hold(et);
    $('scrub').value = et; $('tout').textContent = et.toFixed(1) + ' s';
    if (!SHOT && !RM) glintLater();
    if (RM && !SHOT) { et = ENTR; handed = true; }
    wake();
    if (SHOT) await wallP;   // shots wait for the painted wall
    setTimeout(() => { document.body.dataset.ready = '1'; }, 30);
  })().catch(e => { document.body.dataset.err = String(e && (e.stack || e.message) || e); document.body.dataset.ready = '1'; });
})();
