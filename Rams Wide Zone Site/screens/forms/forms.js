/* forms.js: the Install's Formations screen, round 1 (2026-12-06). Its OWN screen: step 1 of 27 in the Install click
   through, before Section 1, the way the playbook database does it (scheme.js 'forms', intro-field.js formDeck): a front
   page of every look, then each look in its steps on an animated field (the look, all the calls, where it attacks, then
   what it does, one shown call at a time).

   The field is the database's own engine (intro-field.js, the copy in sk-play-r7/engine), mounted off screen and
   printed every frame onto a paper sheet in the 3D, so every step, camera move and animated call is the site's own.
   Two worlds here (B, the stadium run out, is stadium/index.html):
     A  THE COACH'S TABLE  (grd-table, the same room as the section screen): the formation cards dealt onto the table,
        the ticket to Base Offense; open one and it lifts off and grows into the field sheet, his words on a card.
     C  THE SCOUTING WALL  (grd-wall): the formations as posters slapped on the painted wall, the heat printed big;
        open one and the poster lifts off the wall into the field, the data pinned beside it.
   Built from the Vault (kits/kr-ui/kit.json), loaded from where it lives: lib/grounds (ground-stage.js), lib/pennant.js,
   lib/sticker.js, the Tab Snap rail and the field engine (sk-play-r7), the die cut title and Tear Ticket of the
   section screen (sk-section-r3). Words: his, from the install data (formations: name, desc, bullets, show.what). The
   numbers are worked out from the same data: the heat and read counts (heat.js, the database's heatOf), personnel and
   under center or shotgun (the formation tile), first reads and motion (the plays), the sections each look feeds. */
import { GroundStage, attachPins } from '../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js';
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const STATIC = Q.get('static') === '1';
const stage = $('#stage');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), eOut4 = t => 1 - Math.pow(1 - clamp(t, 0, 1), 4), eIn = t => Math.pow(clamp(t, 0, 1), 2.2);
const backOut = t => { t = clamp(t, 0, 1); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toRGB = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = toRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const lifted = h => lum(h) < .03 ? mix(h, '#5d7aa3', .28) : h;
const now = () => performance.now();

/* ================= the team (the same three as the play and section screens) ================= */
const LIB = '../../../Style Vault/kits/kr-ui/lib/img/', R7 = '../../../Rams Play Breakdown/vendor/';
const TT = {
  rams: { key: 'rams', name: 'Rams', short: 'LAR', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accName: 'Gold', base: R7 },
  '49ers': { key: '49ers', name: '49ers', short: 'SF', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accName: 'Gold', base: R7 },
  seahawks: { key: 'seahawks', name: 'Seahawks', short: 'SEA', logo: 'lg-seahawks.png', primary: '#002244', secondary: '#69BE28', accName: 'Green', base: LIB },
  michigan: { key: 'michigan', name: 'Wolverines', short: 'MICH', logo: 'lg-michigan.png', primary: '#00274C', secondary: '#FFCB05', accName: 'Maize', base: LIB },
};
const ORDER = ['49ers', 'seahawks', 'michigan'];
const TK = TT[Q.get('team')] ? Q.get('team') : 'rams', TEAM = TT[TK];
/* THE RAMS WIDE ZONE SITE (from the Phenom site, 2026-12-13): in the network (index.html) the screen runs with ?embed=1: no test bar, the whole window,
   and its doors set the network's route (GO) instead of a toast. Standalone it still works as the Vault board. */
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const GO = h => { if (NETW) { NETW.location.hash = h; return true; } return false; };

const V = ['a', 'c'].includes(Q.get('v')) ? Q.get('v') : 'a';
const INK = lifted(TEAM.primary);
/* C's accent (his note, 2026-12-06: too one note, cream and blue): the team's second colour. ACC prints on the team
   ink (header numbers, the band's edge, the title's offset); ACCD is the same colour taken darker until it reads on
   cream (3:1), for the hottest heat, the marker circle, the call mix and the lead bar. */
const ACC = TEAM.secondary;
const ACCD = (() => { let c = ACC; for (let k = 0; k < 12; k++) { const a = lum(c), b = lum('#F4ECDA'); if ((Math.max(a, b) + .05) / (Math.min(a, b) + .05) >= 3) break; c = mix(c, '#1b1712', .14); } return c; })();
const ACCENT = V === 'c';
/* the database's field engine reads its first read and heat colour from --team and the second read from --team2 on
   the page root (intro-field.js cssv): on C the accent is the first read and the heat, the team ink the second */

stage.style.setProperty('--team', INK);
document.documentElement.style.setProperty('--team', ACCENT ? ACCD : INK); document.documentElement.style.setProperty('--team2', ACCENT ? INK : TEAM.secondary);

/* ================= the install's formations, and what the data says about each ================= */
const I = window.INSTALL;
const slug = s => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '');
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const FP = skGeo({ plays: I.plays }, GEO, I.FORMS).fieldPlays(new Set(I.plays.map(p => p.id)));
const STEPS = 1 + I.sets.reduce((n, s) => n + 1 + (s.plays || []).length, 0);   // the site: formations, then each section's lead in and plays
const FIRST = I.sets[0];
const POSN = { WR: 'RECEIVER', TE: 'TIGHT END', RB: 'BACK', QB: 'QUARTERBACK' };
const FM = I.formations.map((f, i) => {
  const ids = I.plays.filter(p => p.formation === f.name).map(p => p.id), plays = ids.map(id => FP[id]).filter(Boolean);
  const tile = I.FORMS[slug(f.lib[0]) + '__' + slug(f.lib[1])] || [], cnt = {}; tile.forEach(t => cnt[t.p] = (cnt[t.p] || 0) + 1);
  const mixK = { run: 0, pass: 0, rpo: 0 }; plays.forEach(p => mixK[skHeat.kindOf(p)]++);
  const first = {}; plays.forEach(p => { const k = (p.reads || [])[0] || []; const m = k.map(kk => p.men.find(q => (q.role === 'qb' ? 'qb' : q.k) === kk)).find(Boolean); const pos = m ? (m.role === 'qb' ? 'QB' : m.pos || 'WR') : null; if (pos) first[pos] = (first[pos] || 0) + 1; });
  const heat = skHeat.heatOf(plays), num = re => { const l = heat.lines.find(x => re.test(x)); return l ? +(l.match(/:\s*(\d+)/) || [0, 0])[1] : 0; };
  const wide = (heat.lines.find(x => /Outside/.test(x)) || '').match(/(\d+) of the (\d+)/);
  return { i, f, name: f.name, ids, plays, tile, cnt, mixK, first, heat,
    depth: { deep: num(/^Deep/), mid: num(/^Middle/), short: num(/^Short/), runs: num(/^Runs/) }, wide: wide ? [+wide[1], +wide[2]] : null,
    pers: `${cnt.RB || 0}${cnt.TE || 0}`, gun: /shotgun/i.test(f.lib[0]), motion: plays.filter(p => p.men.some(m => m.mot)).length,
    secs: I.sets.filter(s => (s.plays || []).some(id => ids.includes(id))).map(s => s.name), steps: 3 + (f.bullets || []).length };
});
$('#count span').innerHTML = `<b>1</b> OF ${STEPS}`;

/* ================= paper and type (the house materials, as the section screen) ================= */
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function stock(x, W, H, seed, col) {
  x.fillStyle = col || '#F4ECDA'; x.fillRect(0, 0, W, H);
  let s = seed || 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < W * H / 420; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(120,96,62,.07)'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
}
function font(x, f, ls) { x.font = f; x.letterSpacing = (ls || 0) + 'px'; }
function wrap(x, text, maxW) { const out = []; let line = ''; for (const w of String(text).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
const rnd = seed => { let s = seed; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
/* a tally like a coach keeps: groups of five, the fifth across */
function tally(x, n, x0, y, h, col) { x.strokeStyle = col; x.lineWidth = h * .13; x.lineCap = 'round'; const r = rnd(n * 7 + 3);
  for (let k = 0; k < n; k++) { const grp = Math.floor(k / 5), j = k % 5, gx = x0 + grp * h * 1.25;
    if (j < 4) { const xx = gx + j * h * .22; x.beginPath(); x.moveTo(xx + (r() - .5) * 4, y - h); x.lineTo(xx + (r() - .5) * 4, y); x.stroke(); }
    else { x.beginPath(); x.moveTo(gx - h * .12, y - h * .25); x.lineTo(gx + h * .8, y - h * .78); x.stroke(); } } }

/* the section title as the Vault header (gd-header): die cut from card stock, team ink on cream; a fixed canvas so a
   new name redraws into the same piece */
function dieCut({ W = 2100, H = 360, fs = 230 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d');
  const draw = word => {
    x.clearRect(0, 0, W, H); let f = fs; font(x, `400 ${f}px Anton`, 4); while (x.measureText(word).width > W - 80 && f > 80) { f -= 6; font(x, `400 ${f}px Anton`, 4); }
    const cut = f * .11, pad = cut + 14, base = pad + f * 1.02;
    x.lineJoin = 'round'; x.lineCap = 'round';
    if (ACCENT) { const o = cut * .95; x.strokeStyle = ACC; x.fillStyle = ACC; x.lineWidth = cut * 2; x.strokeText(word, pad + o, base + o); x.fillText(word, pad + o, base + o); }
    x.strokeStyle = '#F4ECDA'; x.lineWidth = cut * 2; x.strokeText(word, pad, base); x.fillStyle = '#F4ECDA'; x.fillText(word, pad, base);
    x.save(); x.globalCompositeOperation = 'source-atop'; const r = rnd(3); for (let i = 0; i < W * H / 260; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.4)' : 'rgba(120,96,62,.08)'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1); } x.restore();
    x.fillStyle = INK; x.fillText(word, pad, base);
    x.save(); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, pad, 0, H - pad); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
  };
  return { c, draw };
}
/* the printed band under the title */
function band({ W = 2500, H = 150 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d');
  const draw = text => { stock(x, W, H, 61, '#F4ECDA'); const r = rnd(17);
    x.fillStyle = INK; x.beginPath(); x.moveTo(24, 26); for (let i = 0; i <= 60; i++) x.lineTo(24 + (W - 48) * i / 60, 26 + (r() - .5) * 6);
    for (let i = 60; i >= 0; i--) x.lineTo(24 + (W - 48) * i / 60, H - 26 + (r() - .5) * 6); x.closePath(); x.fill();
    for (let i = 0; i < W * H / 90; i++) { x.fillStyle = r() < .6 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; x.fillRect(24 + r() * (W - 48), 26 + r() * (H - 52), 2 + r() * 6, 1 + r() * 2); }
    if (ACCENT) { x.fillStyle = ACC; x.fillRect(24, H - 40, W - 48, 10); }
    font(x, '800 84px "Barlow Condensed"', 7); x.fillStyle = '#FBF6EA'; x.fillText(text, 70, H / 2 + 26); };
  return { c, draw };
}
/* kraft tape with words on it (gameday-r3 tape tabs) */
function tape(word, W = 900, H = 104, fs = 62) {
  const c = cnv(W, H), x = c.getContext('2d');
  const draw = w => { x.clearRect(0, 0, W, H); const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d6b88b'); g.addColorStop(1, '#c4a274'); x.fillStyle = g;
    x.beginPath(); x.moveTo(6, 8); for (let i = 0; i <= 10; i++) x.lineTo(W - 6 + (i % 2 ? -6 : 0), 8 + (H - 16) * i / 10); x.lineTo(6, H - 8); for (let i = 10; i >= 0; i--) x.lineTo(6 + (i % 2 ? 6 : 0), 8 + (H - 16) * i / 10); x.closePath(); x.fill();
    const r = rnd(5); for (let i = 0; i < W * H / 60; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(90,60,30,.08)'; x.fillRect(r() * W, r() * H, 2, 1); }
    let f = fs; font(x, `800 ${f}px "Barlow Condensed"`, 5); while (x.measureText(w).width > W - 60 && f > 40) { f -= 2; font(x, `800 ${f}px "Barlow Condensed"`, 5); }
    x.fillStyle = '#241d17'; x.textAlign = 'center'; x.fillText(w, W / 2, H / 2 + f * .36); x.textAlign = 'left'; };
  draw(word); return { c, draw };
}
/* the formation at the line: its players from the formation tile, the heat of where it attacks in team ink halftone
   (screen printed, the Press sheet look), the first two reads of every call faint behind */
function formArt(x, fm, X0, Y0, W, H, { dots = 1, routes = 1, span = 58 } = {}) {
  const ppy = Math.min(W / span, H / 31), LOS = Y0 + H - 8.5 * ppy, sx = v => X0 + W / 2 + v * ppy, sy = v => LOS - v * ppy;
  x.save(); x.beginPath(); x.rect(X0, Y0, W, H); x.clip();
  x.lineCap = 'round'; for (let y = -5; y <= 22; y += 5) { x.strokeStyle = y === 0 ? 'rgba(23,19,14,.75)' : 'rgba(23,19,14,.13)'; x.lineWidth = y === 0 ? 3 : 2; x.beginPath(); x.moveTo(X0, sy(y)); x.lineTo(X0 + W, sy(y)); x.stroke(); }
  if (dots) { for (const c of fm.heat.cells) { if (c[1] > 22 || c[1] < -8) continue; const rr = ppy * fm.heat.CS * .5 * Math.sqrt(c[2]);
      x.fillStyle = dots === 'acc' && c[2] > .6 ? ACCD : INK; x.globalAlpha = dots === 'acc' && c[2] > .6 ? 1 : .28 + .62 * c[2]; x.beginPath(); x.arc(sx(c[0]), sy(c[1]), rr, 0, 7); x.fill(); } x.globalAlpha = 1; }
  if (routes) { x.strokeStyle = 'rgba(23,19,14,.42)'; x.lineWidth = Math.max(2, ppy * .12); x.lineJoin = 'round';
    for (const p of fm.plays) for (const m of p.men) { if (!m.r || m.r.length < 2 || m.role === 'ol') continue; const rk = (p.reads || []).findIndex(k => k.includes(m.role === 'qb' ? 'qb' : m.k)); if (rk < 0 || rk > 1) continue;
      x.beginPath(); m.r.forEach((q, j) => (j ? x.lineTo(sx(q[0]), sy(Math.min(q[1], 22))) : x.moveTo(sx(q[0]), sy(q[1])))); x.stroke(); } }
  for (const t of fm.tile) { const r = Math.max(6, ppy * .62); x.beginPath(); x.arc(sx(t.x), sy(t.y), r, 0, 7); x.fillStyle = t.p === 'QB' ? INK : '#FBF6EA'; x.fill(); x.lineWidth = Math.max(2.5, r * .3); x.strokeStyle = '#1b1712'; x.stroke(); }
  x.restore();
}
/* A: the formation card dealt on the table */
function formCard(fm) {
  const W = 640, H = 940, c = cnv(W, H), x = c.getContext('2d');
  stock(x, W, H, 71 + fm.i * 9, '#F6EFDF'); x.fillStyle = INK; x.fillRect(0, 0, W, 16);
  font(x, '800 60px "Barlow Condensed"', 6); x.fillStyle = INK; x.fillText(`LOOK ${String(fm.i + 1).padStart(2, '0')}`, 40, 86);
  formArt(x, fm, 30, 110, W - 60, 380);
  x.strokeStyle = 'rgba(36,29,23,.18)'; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(30, 510); x.lineTo(W - 30, 510); x.stroke(); x.setLineDash([]);
  font(x, '400 96px Anton', 1); x.fillStyle = '#1b1712'; const nl = wrap(x, fm.name.toUpperCase(), W - 70); nl.slice(0, 2).forEach((l, k) => x.fillText(l, 36, 610 + k * 98));
  let y = 610 + (nl.length - 1) * 98 + 86;
  font(x, '400 66px "Permanent Marker"', 1); x.fillStyle = INK; x.fillText(`${fm.ids.length} CALL${fm.ids.length === 1 ? "" : "S"}`, 36, y); y += 84;
  font(x, '700 58px "Barlow Condensed"', 4); [['RUN', fm.mixK.run], ['PASS', fm.mixK.pass], ['RPO', fm.mixK.rpo]].filter(v => v[1]).forEach(([k, n]) => {
    if (y > H - 20) return; x.fillStyle = '#62574a'; x.fillText(k, 36, y); tally(x, n, 170, y, 46, '#1b1712'); y += 66; });
  return { c, draw: () => {} };
}
/* C: the formation poster pasted on the wall: the heat printed big, a team band, the name and the calls */
function poster(fm) {
  const W = 640, H = 900, c = cnv(W, H), x = c.getContext('2d');
  stock(x, W, H, 41 + fm.i * 5, '#F4ECDA');
  x.fillStyle = INK; x.fillRect(0, 0, W, 112); x.fillStyle = ACC; x.fillRect(0, 112, W, 12);
  font(x, '400 80px Anton', 2); x.fillStyle = '#FBF6EA'; x.fillText('LOOK', 30, 90); const lw = x.measureText('LOOK ').width; x.fillStyle = ACC; x.fillText(String(fm.i + 1), 30 + lw, 90);
  font(x, '700 58px "Barlow Condensed"', 2); x.textAlign = 'right'; x.fillStyle = 'rgba(251,246,234,.88)'; x.fillText(`${fm.ids.length} CALL${fm.ids.length === 1 ? "" : "S"}`, W - 30, 88); x.textAlign = 'left';
  const AX = 16, AY = 134, AW = W - 32, AH = 460;
  formArt(x, fm, AX, AY, AW, AH, { routes: 0, dots: 'acc', span: 46 });
  /* the scout's marker: a loose double circle round the hottest patch of the heat */
  { const ppy = Math.min(AW / 46, AH / 31), LOS = AY + AH - 8.5 * ppy, hotC = fm.heat.cells.filter(q => q[2] > .6 && q[1] <= 22 && q[1] >= -8);
    if (hotC.length) { const n = hotC.reduce((a, q) => a + q[2], 0), mx = hotC.reduce((a, q) => a + q[0] * q[2], 0) / n, my = hotC.reduce((a, q) => a + q[1] * q[2], 0) / n;
      const sdx = Math.sqrt(hotC.reduce((a, q) => a + q[2] * (q[0] - mx) ** 2, 0) / n), sdy = Math.sqrt(hotC.reduce((a, q) => a + q[2] * (q[1] - my) ** 2, 0) / n);
      const cx = AX + AW / 2 + mx * ppy, cy = LOS - my * ppy, RX = clamp((sdx * .9 + 1.8) * ppy, 46, 128), RY = clamp((sdy * .9 + 1.6) * ppy, 38, 96), r = rnd(fm.i + 11);
      x.strokeStyle = ACCD; x.lineCap = 'round'; x.globalAlpha = .92;
      for (let k = 0; k < 2; k++) { x.lineWidth = 7 - k * 2; x.beginPath(); const rx = RX + k * 9 + r() * 8, ry = RY + k * 7 + r() * 6, a0 = -.6 + r() * .4, tilt = (r() - .5) * .3;
        for (let j = 0; j <= 40; j++) { const a = a0 + j / 40 * Math.PI * 2.12, w = 1 + (r() - .5) * .05, ex = Math.cos(a) * rx * w, ey = Math.sin(a) * ry * w;
          const px = cx + ex * Math.cos(tilt) - ey * Math.sin(tilt), py = cy + ex * Math.sin(tilt) + ey * Math.cos(tilt); j ? x.lineTo(px, py) : x.moveTo(px, py); } x.stroke(); }
      /* the scout's note: where most of this look's first two reads go (heat.js counts), written beside the circle */
      const d = fm.depth, top = [['DEEP', d.deep], ['MIDDLE', d.mid], ['SHORT', d.short], ['RUNS', d.runs]].sort((p, q) => q[1] - p[1])[0];
      if (top[1]) { font(x, '400 54px "Permanent Marker"', 1); const note = `${top[1]} ${top[0]}`, nw = x.measureText(note).width;
        const right = cx + RX + 24 + nw < AX + AW - 8, nx = right ? cx + RX + 22 : Math.max(AX + 10, cx - RX - 22 - nw), ny = clamp(cy - RY - 14, AY + 56, AY + AH - 20);
        x.globalAlpha = 1; x.save(); x.translate(nx, ny); x.rotate(-.06); x.lineJoin = 'round'; x.strokeStyle = '#F4ECDA'; x.lineWidth = 14; x.strokeText(note, 0, 0); x.fillStyle = ACCD; x.fillText(note, 0, 0); x.restore(); }
      x.globalAlpha = 1; } }
  /* two strips of kraft tape holding it to the wall */
  [[54, 6, -38], [W - 54, 6, 34]].forEach(([tx, ty, ang], k) => { x.save(); x.translate(tx, ty); x.rotate(ang * Math.PI / 180); const g = x.createLinearGradient(0, -22, 0, 22); g.addColorStop(0, '#dcc092'); g.addColorStop(1, '#c4a274'); x.fillStyle = g; x.globalAlpha = .93;
    x.beginPath(); x.moveTo(-70, -22); for (let i = 0; i <= 6; i++) x.lineTo(70 + (i % 2 ? -5 : 0), -22 + 44 * i / 6); for (let i = 6; i >= 0; i--) x.lineTo(-70 + (i % 2 ? 5 : 0), -22 + 44 * i / 6); x.closePath(); x.fill(); x.restore(); });
  font(x, '400 92px Anton', 1); x.fillStyle = '#1b1712'; const nl = wrap(x, fm.name.toUpperCase(), W - 60);
  const metaY = 858, nameY = nl.length > 1 ? metaY - 92 - 86 : metaY - 92; nl.slice(0, 2).forEach((l, k) => x.fillText(l, 28, nameY + k * 92));
  font(x, '700 56px "Barlow Condensed"', 3); let mx = 30;
  [[fm.mixK.run, 'RUN'], [fm.mixK.pass, 'PASS'], [fm.mixK.rpo, 'RPO']].filter(v => v[0]).forEach(([n, k], j) => {
    if (j) { x.fillStyle = 'rgba(36,29,23,.4)'; x.fillText('·', mx, metaY); mx += x.measureText('·  ').width; }
    x.fillStyle = ACCD; x.fillText(String(n), mx, metaY); mx += x.measureText(n + ' ').width; x.fillStyle = INK; x.fillText(k, mx, metaY); mx += x.measureText(k + '  ').width; });
  return { c, draw: () => {} };
}
/* the Tear Ticket (paper-r1) as the way on: cream stock, team ink, START, the stub */
function ticket({ W = 500, H = 1060 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d');
  x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 26); x.clip(); stock(x, W, H, 9, '#FBF6EA'); x.fillStyle = INK; x.fillRect(0, 0, W, 18); x.fillRect(0, 760, W, H - 760); x.restore();
  x.globalCompositeOperation = 'destination-out'; [[0, 760], [W, 760]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 30, 0, 7); x.fill(); }); x.globalCompositeOperation = 'source-over';
  x.strokeStyle = INK; x.globalAlpha = .45; x.lineWidth = 4; x.strokeRect(26, 40, W - 52, 696); x.globalAlpha = 1;
  x.fillStyle = '#1b1712'; x.textAlign = 'center'; font(x, '800 64px "Barlow Condensed"', 10); x.fillText('ADMIT ONE', W / 2, 118);
  x.fillStyle = 'rgba(27,23,18,.25)'; x.fillRect(70, 146, W - 140, 3); x.fillStyle = INK; font(x, '700 64px "Barlow Condensed"', 6); x.fillText(`SECTION 1 OF ${I.sets.length}`, W / 2, 222);
  const nm = FIRST.name.toUpperCase().split(' '), half = Math.ceil(nm.length / 2); font(x, '400 116px Anton', 2); x.fillStyle = '#1b1712'; x.fillText(nm.slice(0, half).join(' '), W / 2, 356); if (nm.length > 1) x.fillText(nm.slice(half).join(' '), W / 2, 472);
  x.beginPath(); x.arc(W / 2, 580, 62, 0, 7); x.fillStyle = INK; x.fill(); x.strokeStyle = '#FBF6EA'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round';
  x.beginPath(); x.moveTo(W / 2 - 30, 580); x.lineTo(W / 2 + 28, 580); x.moveTo(W / 2 + 4, 554); x.lineTo(W / 2 + 30, 580); x.lineTo(W / 2 + 4, 606); x.stroke();
  font(x, '400 92px Anton', 6); x.fillStyle = INK; x.fillText('START', W / 2, 718);
  x.setLineDash([14, 12]); x.strokeStyle = 'rgba(251,246,234,.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(40, 760); x.lineTo(W - 40, 760); x.stroke(); x.setLineDash([]);
  font(x, '700 60px "Barlow Condensed"', 6); x.fillStyle = '#FBF6EA'; x.fillText('THE INSTALL', W / 2, 860); x.fillText(`${STEPS} STEPS`, W / 2, 940); x.textAlign = 'left';
  return { c, draw: () => {} };
}
/* the field sheet: the engine's canvas printed onto card stock every frame */
function fieldSheet({ W = 1300, H = 840, m = 30 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d'), base = cnv(W, H); stock(base.getContext('2d'), W, H, 13, '#F4ECDA');
  const bx = base.getContext('2d'); bx.strokeStyle = 'rgba(36,29,23,.2)'; bx.lineWidth = 3; bx.strokeRect(m - 8, m - 8, W - 2 * m + 16, H - 2 * m + 16);
  const draw = src => { x.drawImage(base, 0, 0); if (src && src.width > 4) x.drawImage(src, m, m, W - 2 * m, H - 2 * m); };
  draw(null); return { c, draw };
}
/* his words for the step: a ruled index card. kicker, heading, his line, then the points or the calls */
function wordsCard({ W, H, fs = 56 }) {
  const c = cnv(W, H), x = c.getContext('2d'), pad = 64, lh = Math.round(fs * 1.3);
  const draw = w => {
    stock(x, W, H, 21, '#F7F1E2'); x.fillStyle = INK; x.fillRect(0, 0, W, 14); if (ACCENT) { x.fillStyle = ACC; x.fillRect(0, 14, W, 8); }
    for (let y = 150; y < H - 30; y += lh) { x.fillStyle = 'rgba(70,110,170,.18)'; x.fillRect(0, y + 14, W, 3); }
    if (!w) return; let y = pad + fs * .55;
    font(x, `700 ${fs}px "Barlow Condensed"`, 7); x.fillStyle = INK; x.fillText(w.kick, pad, y); y += 26;
    x.fillStyle = ACCENT ? ACCD : 'rgba(200,60,60,.5)'; x.fillRect(0, y, W, 4); y += 10;
    if (w.head) { font(x, `400 ${Math.round(fs * 1.5)}px Anton`, 1); x.fillStyle = '#1b1712'; wrap(x, w.head.toUpperCase(), W - pad * 2).forEach(l => { y += fs * 1.55; x.fillText(l, pad, y); }); y += 12; }
    font(x, `500 ${fs}px Barlow`, 0); x.fillStyle = '#2b231b';
    for (const l of wrap(x, w.say, W - pad * 2)) { if (y + lh > H - 24) break; y += lh; x.fillText(l, pad, y); }
    if (w.pts && w.pts.length) { y += 18; w.pts.forEach((p, i) => { const ls = (font(x, `600 ${fs}px "Barlow Condensed"`, 1), wrap(x, p, W - pad * 2 - fs * 1.3)); if (y + lh * ls.length > H - 24) return;
      font(x, `400 ${Math.round(fs * 1.15)}px Anton`, 0); x.fillStyle = INK; x.fillText(String(i + 1), pad, y + lh);
      font(x, `600 ${fs}px "Barlow Condensed"`, 1); x.fillStyle = '#26211a'; ls.forEach(l => { y += lh; x.fillText(l, pad + fs * 1.3, y); }); }); }
    if (w.chips && w.chips.length) { y += 22; font(x, `700 ${Math.round(fs * .92)}px "Barlow Condensed"`, 3); let cx = pad;
      for (const ch of w.chips) { const t = ch.toUpperCase(), tw = x.measureText(t).width + 40; if (cx + tw > W - pad) { cx = pad; y += fs * 1.35; } if (y + fs > H - 20) break;
        x.fillStyle = 'rgba(36,29,23,.08)'; x.beginPath(); x.roundRect(cx, y + 6, tw, fs * 1.15, 10); x.fill(); x.fillStyle = '#241d17'; x.fillText(t, cx + 20, y + fs * .98); cx += tw + 14; } }
  };
  draw(null); return { c, draw };
}
/* C's data, pinned beside the field: where the first two reads go (bars), who gets the first read (one square a call),
   the personnel and the snap, and where the look shows up in the install */
function depthCard({ W = 700, H = 900, fs = 56 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d'), pad = 50;
  const draw = fm => { stock(x, W, H, 33, '#F7F1E2'); x.fillStyle = INK; x.fillRect(0, 0, W, 14); if (ACCENT) { x.fillStyle = ACC; x.fillRect(0, 14, W, 8); }
    font(x, `400 ${Math.round(fs * 1.25)}px Anton`, 1); x.fillStyle = '#1b1712'; x.fillText('WHERE THE FIRST', pad, 112); x.fillText('TWO READS GO', pad, 196);
    const rows = [['DEEP, 15+', fm.depth.deep], ['MIDDLE, 5 TO 15', fm.depth.mid], ['SHORT', fm.depth.short]].concat(fm.depth.runs ? [['RUNS', fm.depth.runs]] : []);
    const mx = Math.max(1, ...rows.map(r => r[1])); let y = 270;
    rows.forEach(([k, n]) => { font(x, `700 ${fs}px "Barlow Condensed"`, 3); x.fillStyle = '#62574a'; x.fillText(k, pad, y + 6);
      const bw = (W - pad * 2 - 80) * n / mx; x.fillStyle = 'rgba(36,29,23,.08)'; x.fillRect(pad, y + 22, W - pad * 2 - 80, 42); x.fillStyle = n === mx && n ? ACCD : INK; x.fillRect(pad, y + 22, Math.max(6, bw), 42);
      font(x, `400 ${Math.round(fs * 1.1)}px Anton`, 0); x.fillStyle = '#1b1712'; x.textAlign = 'right'; x.fillText(String(n), W - pad, y + 62); x.textAlign = 'left'; y += 122; });
    if (fm.wide) { font(x, `600 ${fs}px "Barlow Condensed"`, 1); x.fillStyle = '#26211a'; wrap(x, `Outside the numbers: ${fm.wide[0]} of the ${fm.wide[1]} throws`, W - pad * 2).forEach(l => { x.fillText(l, pad, y + 30); y += fs * 1.2; }); } };
  return { c, draw };
}
function readCard({ W = 700, H = 900, fs = 56 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d'), pad = 50;
  const draw = fm => { stock(x, W, H, 35, '#F7F1E2'); x.fillStyle = INK; x.fillRect(0, 0, W, 14); if (ACCENT) { x.fillStyle = ACC; x.fillRect(0, 14, W, 8); }
    font(x, `400 ${Math.round(fs * 1.25)}px Anton`, 1); x.fillStyle = '#1b1712'; x.fillText('FIRST READ', pad, 112);
    const order = ['WR', 'TE', 'RB', 'QB'].filter(k => fm.first[k]), shade = { WR: INK, TE: ACCENT ? ACCD : mix(INK, '#1b1712', .55), RB: '#c9a77a', QB: '#8c7d6b' };
    let i = 0; const sq = 74; order.forEach(k => { for (let n = 0; n < fm.first[k]; n++, i++) { x.fillStyle = shade[k]; x.beginPath(); x.roundRect(pad + i * (sq + 12), 150, sq, sq, 8); x.fill(); } });
    let y = 290; order.forEach(k => { x.fillStyle = shade[k]; x.fillRect(pad, y - 34, 30, 30); font(x, `700 ${fs}px "Barlow Condensed"`, 2); x.fillStyle = '#26211a'; x.fillText(`${fm.first[k]} ${POSN[k] || k}${fm.first[k] > 1 ? 'S' : ''}`.replace('BACKS', 'BACKS'), pad + 46, y); y += fs * 1.15; });
    y += 30; x.fillStyle = 'rgba(36,29,23,.2)'; x.fillRect(pad, y - 30, W - pad * 2, 3);
    font(x, `400 ${Math.round(fs * 1.05)}px Anton`, 1); x.fillStyle = INK; x.fillText(`${fm.pers} PERSONNEL`, pad, y + 30); y += fs * 1.25;
    font(x, `600 ${fs}px "Barlow Condensed"`, 1); x.fillStyle = '#26211a';
    [`${fm.cnt.RB || 0} back, ${fm.cnt.TE || 0} tight end${(fm.cnt.TE || 0) === 1 ? '' : 's'}`, fm.gun ? 'Shotgun' : 'Under center', `Motion on ${fm.motion} of ${fm.ids.length} calls`].forEach(l => { x.fillText(l, pad, y + 30); y += fs * 1.2; }); };
  return { c, draw };
}

/* ================= the field engine: the database's formations board, off screen, driven from here ================= */
let ENG = null;
function mountEngine() {
  const host = $('#ifhost');
  skIntroField.mount(host, { kind: 'forms', side: 'O', offense: [],
    formations: FM.map(m => ({ name: m.name, desc: m.f.desc, bullets: m.f.bullets || [], show: m.f.show || [], plays: m.ids })),
    plays: FP, tiles: Object.fromEntries(FM.map(m => [m.name, m.tile])), endLabel: `Start with ${FIRST.name}`, onEnd: () => open('start'),
    act: (id, n, p) => skOffFilm.sceneFor(I.key, id, n, p), blocking: I.BLK, markName: ACCENT ? TEAM.accName : 'The team colour' });
  const q = s => host.querySelector(s);
  ENG = { host, q, cv: () => q('canvas.ifield'), state: () => skIntroField.state() || { pi: -1, si: 0 },
    click: s => { const el = q(s); if (el) el.click(); return !!el; },
    open: i => ENG.click(`[data-fm="${i}"]`), front: () => ENG.click('[data-front]'), next: () => ENG.click('.next'), back: () => ENG.click('.back'),
    to: n => ENG.click(`[data-fst="${n}"]`) || null, pause: () => ENG.click('.pause'), paused: () => /▶/.test((q('.pause') || {}).textContent || ''),
    words: () => ({ say: (q('.say') || {}).textContent || '', pts: [...host.querySelectorAll('.pts li')].map(l => l.textContent), chips: [...host.querySelectorAll('.chips > *')].map(l => l.textContent).filter(Boolean) }) };
}
const STEPNAME = (fm, si) => si === 0 ? 'THE LOOK' : si === 1 ? 'ALL THE CALLS' : si === 2 ? 'WHERE IT ATTACKS' : `WHAT IT DOES, ${si - 2} OF ${fm.steps - 3}`;
function wordsFor(pi, si) { const fm = FM[pi], w = ENG.words();
  const head = si === 0 ? '' : si === 1 ? `${fm.ids.length} calls, one picture` : si === 2 ? '' : (fm.f.bullets || [])[si - 3] || '';
  return { kick: `LOOK ${pi + 1}  ·  ${STEPNAME(fm, si)}`, head, say: w.say, pts: si === 2 ? w.pts : [], chips: si === 1 ? w.chips : [] }; }

/* ================= the two worlds ================= */
const PG = { cur: 'f', prev: null, t0: 0, from: null, fi: 0 };   // f = the front page, i = inside one look
async function worldOf(t) {
  const title = dieCut(), bnd = band(), sheet = fieldSheet(), H = [];
  const frontTitle = 'THE FORMATIONS', frontBand = `THE INSTALL   ·   ${FM.length} LOOKS, THE WHOLE OFFENSE`;
  const props = [], P = (o) => (props.push(o), o);
  /* shared by both worlds: the title and its band (front page words, then the look's own) */
  const pTitle = P({ canvas: title.c, at: [905, 112], size: 1060, rot: -1.5, finish: 'card', bend: .001, lift: 1.9, pg: 'fi', enter: { kind: 'slam', at: .35, d: .42, re: 1 } });
  const pBand = P({ canvas: bnd.c, at: [895, 252], size: 1400, rot: -.4, finish: 'paper', bend: .001, lift: 1.1, pg: 'fi', enter: { kind: 'print', at: .95, d: .55, re: 1 } });
  let words, depth, reads, shows, pSheet;
  if (V === 'a') {
    /* A: THE COACH'S TABLE. The four looks dealt onto the table as cards; the ticket on to Base Offense. Open one: the
       others are swept off, the card lifts and grows into the field sheet, his words skid in on an index card. */
    /* the Rams book has five looks (2026-12-13): past four the cards shrink and spread so all of them sit left of the ticket */
    const NA = FM.length, SA = NA <= 4 ? 330 : Math.floor((1480 - (NA - 1) * 12) / NA), cx = NA <= 4 ? [380, 740, 1100, 1460] : FM.map((_, i) => Math.round(200 + SA / 2 + i * (SA + 12)));
    FM.forEach((fm, i) => H.push({ prop: P({ canvas: formCard(fm).c, at: [cx[i], 650], size: SA, rot: [-1.6, 1.2, -.8, 1.4][i % 4], finish: 'card', bend: .003, curl: .012, lift: 1.1, pg: 'f', _fm: i,
      enter: { kind: 'deal', at: 1.35 + i * .14, d: .62, from: [2150, 1250], spin: 2.2 + i * .25 }, exit: { to: [cx[i] + 260, 1500], spin: -1.2, at: i * .05 } }), label: `Open ${fm.name}`, go: i }));
    H.push({ prop: P({ canvas: ticket().c, at: [1800, 650], size: 230, rot: 3, finish: 'card', bend: .002, lift: 1.2, pg: 'f', enter: { kind: 'slide', at: 2.1, d: .6, from: [2300, 600], spin: .25, back: 1 }, exit: { to: [2350, 640], spin: .4 } }), label: `Start with ${FIRST.name}`, go: 'start' });
    pSheet = P({ canvas: sheet.c, at: [1322, 622], size: 1110, rot: .4, finish: 'card', bend: .0015, lift: 1.3, pg: 'i', enter: { kind: 'grow', at: .15, d: .75 }, exit: { to: [1400, 1600], spin: .3 } });
    words = wordsCard({ W: 900, H: 1330 });
    P({ canvas: words.c, at: [462, 668], size: 500, rot: -1, finish: 'card', bend: .002, curl: .006, lift: 1.5, pg: 'i', enter: { kind: 'slide', at: .55, d: .7, from: [-500, 760], spin: -.3 }, exit: { to: [-600, 700], spin: -.4 } });
    P({ kind: 'sticker', src: TEAM.base + TEAM.logo, opts: { shape: 'die-cut', finish: 'vinyl', size: 200 }, at: [1420, 92], size: 120, rot: 9, finish: 'vinyl', lift: 2.6, pg: 'fi', enter: { kind: 'slap', at: 2.4, d: .22 } });
    const tDark = Object.assign({}, t, { primary: mix(t.primary, '#0b0907', lum(t.primary) > .03 ? .55 : .25) });
    return { props, H, title, bnd, words, sheet, pSheet, frontTitle, frontBand, ctl: { left: 790, top: 998 },
      opts: { ground: 'table', team: tDark, groundOpts: { word: ' ' }, framing: 'menu', keyK: 1.7, spotK: 2.3, frames: { menu: { pitch: 70, lens: { maxBlur: 2.5, focusBand: .95 } } } },
      built: 'Team table (grd-table) in a deep team shade, the room of the section screen; THE FORMATIONS and each look as the Vault header (gd-header) landing with the Plate move and a table shake; the four looks as cards dealt in (hp-deal Spread) with the heat screen printed (Press sheet, gameday-r5) and a coach\'s tally; the Tear Ticket (paper-r1); open a look: the card lifts and grows into the field sheet, the field and every step the database\'s own engine (intro-field.js); his words on an index card' };
  }
  /* C: THE SCOUTING WALL. The four looks pasted up as posters with the heat printed big, START as a felt pennant. Open
     one: the posters come down, the picked one lifts off the wall and grows into the field, the data is pinned beside
     it (where the first two reads go, who gets the first read, the personnel and snap), where it shows up on a tape. */
  const NC = FM.length, SC5 = NC <= 4 ? 366 : Math.floor((1560 - (NC - 1) * 22) / NC), cx = NC <= 4 ? [400, 790, 1180, 1570] : FM.map((_, i) => Math.round(200 + SC5 / 2 + i * (SC5 + 22)));
  FM.forEach((fm, i) => H.push({ prop: P({ canvas: poster(fm).c, at: [cx[i], 650], size: SC5, rot: [-1.5, 1, -1, 1.6][i % 4], finish: 'paper', bend: .002, curl: .01, lift: .8, pg: 'f', _fm: i,
    enter: { kind: 'slap', at: 1.35 + i * .16, d: .26 }, exit: { to: [cx[i], 1550], spin: [-.5, .4, -.3, .5][i % 4], at: i * .05 } }), label: `Open ${fm.name}`, go: i }));
  H.push({ prop: P({ kind: 'pennant', team: t, opts: { style: 'big', text: 'START', sub: '', pin: 'none' }, at: [1710, 968], size: 390, rot: -4, finish: 'felt', bend: .002, lift: .6, pg: 'f',
    enter: { kind: 'slide', at: 2.2, d: .6, from: [2400, 985], spin: .3, back: 1 }, exit: { to: [2400, 1000], spin: .3 } }), label: `Start with ${FIRST.name}`, go: 'start' });
  pSheet = P({ canvas: sheet.c, at: [690, 590], size: 960, rot: -.5, finish: 'paper', bend: .0015, lift: 1.1, pg: 'i', enter: { kind: 'grow', at: .15, d: .75 }, exit: { to: [600, 1600], spin: -.3 } });
  words = wordsCard({ W: 1380, H: 620 });
  depth = depthCard(); reads = readCard(); shows = tape('', 1900, 110, 64);
  P({ canvas: words.c, at: [1548, 437], size: 690, rot: .8, finish: 'card', bend: .002, curl: .006, lift: 1.4, pg: 'i', enter: { kind: 'slap', at: .55, d: .24 }, exit: { to: [2400, 400], spin: .3 } });
  P({ canvas: depth.c, at: [1372, 834], size: 345, rot: -1.2, finish: 'card', bend: .002, lift: 1.2, pg: 'i', enter: { kind: 'slap', at: .75, d: .24 }, exit: { to: [1400, 1600], spin: -.4 } });
  P({ canvas: reads.c, at: [1722, 838], size: 345, rot: 1.3, finish: 'card', bend: .002, lift: 1.2, pg: 'i', enter: { kind: 'slap', at: .9, d: .24 }, exit: { to: [1800, 1600], spin: .4 } });
  P({ canvas: shows.c, at: [690, 1032], size: 900, rot: -.6, finish: 'paper', lift: 2, pg: 'i', enter: { kind: 'tape', at: 1.05, d: .35 }, exit: { to: [600, 1600], spin: 0 } });
  P({ kind: 'sticker', src: TEAM.base + TEAM.logo, opts: { shape: 'die-cut', finish: 'vinyl', size: 200 }, at: [1420, 92], size: 120, rot: 9, finish: 'vinyl', lift: 2.6, pg: 'fi', enter: { kind: 'slap', at: 2.4, d: .22 } });
  return { props, H, title, bnd, words, sheet, pSheet, depth, reads, shows, frontTitle, frontBand, ctl: { left: 226, top: 922 },
    opts: { ground: 'wall', team: t, groundOpts: { wear: .3, word: ' ' }, framing: 'menu', keyAz: -100, keyElev: 21, keyK: 2.3, spotK: 2.2,
      frames: { menu: { pitch: 82, target: [0, 0, 0], width: 204, lens: { maxBlur: 2.5, focusBand: .95 } } } },
    built: 'Painted team wall (grd-wall); THE FORMATIONS and each look as the Vault header (gd-header) with the Plate move; the looks as posters slapped up (Poster, hp-spot) with the heat printed big; START as a felt pennant (lib/pennant.js); open a look: the poster lifts off the wall and grows into the field (Lift out, hp-spot), the field and every step the database\'s own engine (intro-field.js); the data pinned beside it: read depth bars and first reads on index cards, personnel and the snap, where it shows up on kraft tape (gameday-r3)' };
}

/* ================= the moves: every prop's way in and out, a pure function of the page clock ================= */
const pclock = st => STATIC ? 99 : st.o.at != null ? st.o.at : (now() - PG.t0) / 1000;
function inPage(p) { return p.pg === 'fi' || p.pg === PG.cur; }
function enterPose(st, W) {
  const T = pclock(st);
  for (const P of st.props) {
    const p = P.p, e = p.enter || { kind: 'none', at: 0 }, H0 = P.home; let x = H0.x, y = H0.y, z = H0.z, ry = P.rot, sx = 1, sz = 1, anchor = false;
    const mine = inPage(p), was = PG.prev && (p.pg === 'fi' || p.pg === PG.prev);
    if (!mine) {   /* leaving: swept off the surface, then gone */
      const xo = p.exit || { to: [p.at[0], 1500] }, tt = T - (xo.at || 0); if (!was || tt > .55 || STATIC) { P.grp.visible = P.tight.visible = P.wide.visible = false; continue; }
      const f = eIn(tt / .5), E = st.toWorld(...xo.to); P.grp.visible = P.tight.visible = P.wide.visible = true;
      x = lerp(H0.x, E.x, f); z = lerp(H0.z, E.z, f); y += Math.sin(Math.PI * Math.min(1, f * 1.2)) * 3; ry += f * (xo.spin || 0);
    } else {
      const replay = PG.prev == null || e.re || !was, tt = replay ? T - e.at : 99, d = e.d || .5, f = clamp(tt / d, 0, 1);
      const vis = tt > 0; P.grp.visible = P.tight.visible = P.wide.visible = vis; if (!vis) continue;
      if (e.kind === 'slam' || e.kind === 'slap') { const fall = 1 - f * f; y += (e.kind === 'slam' ? 26 : 16) * fall; sx = sz = 1 + (e.kind === 'slam' ? .75 : .3) * fall; ry += (e.kind === 'slam' ? .22 : .9) * fall;
        if (tt > d) { const u = tt - d; y += Math.max(0, Math.sin(u * 16)) * Math.exp(-u * 10) * (e.kind === 'slam' ? 1.4 : .6); } }
      else if (e.kind === 'print' || e.kind === 'tape') { sx = Math.max(.001, eOut4(f)); anchor = true; y += (1 - f) * .6; }
      else if (e.kind === 'slide' || e.kind === 'deal') { const S = st.toWorld(...e.from), g = e.back ? backOut(f) : eOut4(f);
        x = lerp(S.x, H0.x, g); z = lerp(S.z, H0.z, g); ry += (1 - eOut(f)) * (e.spin || 0); y += e.kind === 'deal' ? Math.sin(Math.PI * Math.min(1, f * 1.1)) * 7 : (1 - f) * 1.2; }
      else if (e.kind === 'grow') {   /* the hero: lifts off from where the picked card or poster sat and grows into the field */
        const fr = PG.from, S = fr ? st.toWorld(...fr.at) : H0, k0 = fr ? fr.size / p.size : .3, g = eOut4(f);
        x = lerp(S.x, H0.x, g); z = lerp(S.z, H0.z, g); sx = sz = lerp(k0, 1, g); y += Math.sin(Math.PI * f) * 9; ry = lerp(fr ? -THREE_DEG * (fr.rot || 0) : P.rot, P.rot, g) + Math.sin(Math.PI * f) * .12; }
    }
    if (anchor) { const k = -(1 - sx) * P.w / 2; x += Math.cos(ry) * k; z -= Math.sin(ry) * k; }
    P.grp.position.set(x, y, z); P.grp.rotation.set(0, ry, 0); P.grp.scale.set(sx, 1, sz);
    for (const sh of [P.tight, P.wide]) { sh.position.x = x; sh.position.z = z; sh.rotation.y = ry; sh.scale.set(sx, 1, sz); }
    const up = y - H0.y; P.tight.material.opacity = .55 * Math.pow(Math.max(0, 1 - up / 2.2), 2); P.wide.material.opacity = .32 * Math.max(0, 1 - up / 6);
  }
  /* the title's landing shakes the table (once per title) */
  if (!STATIC) { const e = W.pTitleEnter, u = T - (e.at + e.d); if (u > 0 && u < .6) { const a = Math.exp(-u * 9) * .9; st.camera.position.x += Math.sin(u * 95) * a; st.camera.position.z += Math.cos(u * 71) * a * .7; } }
}
const THREE_DEG = Math.PI / 180;

/* ================= the rail: this screen's own (Network, Install, then the four looks) ================= */
const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
Object.assign(TabSnap.ICON, {
  ins: IC('ins', '<rect x="6" y="4" width="21" height="25" rx="2"/>', '<rect x="6" y="4" width="21" height="25" rx="2"/><path class="bn-pg" d="M11 4v25"/><path d="M3 9.5h5M3 16.5h5M3 23.5h5"/><path d="M15 11h8M15 16h8M15 21h5"/>'),
  play: IC('play', '<rect x="4" y="4" width="24" height="24" rx="2.5"/>', '<rect x="4" y="4" width="24" height="24" rx="2.5"/><circle cx="10" cy="22" r="2.2"/><path class="cl-rt" d="M10 19.5V12l10-4" pathLength="100"/><path d="m17 6 3.6 1.8-1.6 3.6"/>'),
  setup: IC('setup', '<rect x="6" y="5" width="20" height="24" rx="2"/>', '<rect x="6" y="5" width="20" height="24" rx="2"/><path d="M12 5V3h8v2"/><circle cx="11" cy="23" r="1.9"/><circle cx="16" cy="23" r="1.9"/><circle cx="21" cy="23" r="1.9"/><path class="su-rt" d="M11 20.5V10M21 20.5V14l3-3.5" pathLength="100"/>'),
});
let rail = null;
function toast(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 1900); }
function open(go) { if (go === 'start') GO('install/1') || toast(`Opens section 1: ${FIRST.name}`); else if (go === 'back') GO('') || toast('Back to the Install'); }
function buildRail(api) {
  const host = $('#railhost'); host.innerHTML = '';
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  rail = TabSnap.create(host, { stage, still: STATIC,
    home: [{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of Rams Wide Zone.' },
           { id: 'install', icon: 'ins', short: 'INSTALL', word: 'The Install', sub: `${I.sets.length} sections`, help: `The Install|${FM.length} looks, then ${I.sets.length} sections.` }],
    area: { name: 'THE FORMATIONS', slim: 'LOOKS', icon: 'play', fact: '', sfact: '',
      rows: [{ id: 'all', icon: 'setup', short: 'ALL LOOKS', word: 'The Formations', sub: `${FM.length} looks` }].concat(FM.map(m => ({ id: 'f' + m.i, kind: 'pos', code: 'LOOK', n: m.i + 1, lead: { none: true, name: m.name, line: '' } }))),
      tools: [] },
    colour: '#2A2622', accent: mix(INK, '#F6EEDC', .62),
    onRow: id => id === 'all' ? api.front() : api.open(+id.slice(1)),
    onTool: () => {}, onOut: k => GO(k === 'install' ? 'install' : '') || toast(k === 'install' ? 'Back to the Install' : 'Kings Network'), onOpen: () => {} });
  host.style.setProperty('--area', '#2A2622'); host.style.setProperty('--p2', mix(INK, '#F6EEDC', .62)); host.style.setProperty('--sel', INK);
  rail.select('all', false);
}

/* the press areas over the front page props: the prop lifts on hover (in the 3D); the help tip waits a second */
function buildHots(st, H) {
  const host = $('#hots'); host.innerHTML = '';
  H.forEach(h => { const P = st.props.find(q => q.p === h.prop); if (!P) return;
    const w = h.prop.size, hh = w * P.h / P.w, [cx, cy] = h.prop.at;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hot'; b.setAttribute('aria-label', h.label);
    b.style.cssText = `left:${cx - w / 2}px;top:${cy - hh / 2}px;width:${w}px;height:${hh}px;rotate:${h.prop.rot || 0}deg`;
    b.innerHTML = `<span class="tip">${esc(h.label)}</span>`;
    const lift = on => { P.hover = on ? 2.2 : 0; st.dirty = true; };
    b.addEventListener('pointerenter', () => lift(true)); b.addEventListener('pointerleave', () => lift(false)); b.addEventListener('focus', () => lift(true)); b.addEventListener('blur', () => lift(false));
    b.addEventListener('click', () => h.go === 'start' ? open('start') : h.api.open(h.go));
    host.appendChild(b); });
}

/* ================= the board bar ================= */
function bar(W) {
  const go = o => { const p = new URLSearchParams(location.search); for (const k in o) p.set(k, o[k]); p.delete('static'); p.delete('ifs'); location.search = '?' + p; };
  const add = (g, items, cur) => { const host = $(`#bar .grp[data-g="${g}"]`); items.forEach(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.classList.toggle('on', v === cur);
    b.onclick = () => v === 'b' ? (location.href = 'stadium/index.html?team=' + TK) : go({ [g === 'team' ? 'team' : 'v']: v }); host.appendChild(b); }); };
  add('team', ORDER.map(k => [k, TT[k].name]), TK);
  add('v', [['a', 'A Coach\'s table'], ['b', 'B Stadium run out'], ['c', 'C Scouting wall']], V);
  $('#built').innerHTML = `<b>Built from:</b> ${esc(W.built)}.`;
}

(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', '500 40px Barlow', '600 40px Barlow',
    '400 100px "Bowlby One"', '400 40px "Permanent Marker"', '900 40px Archivo', '700 100px Oswald', '400 100px Graduate', '400 100px Yellowtail'].map(f => document.fonts.load(f).catch(() => {})));
  const file = await (await fetch(LIB + 'teams.json')).json();
  const raw = TK === 'rams' ? { name: 'Rams', city: 'Los Angeles', short: 'LAR', league: 'NFL', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', pennantLogo: 'tone' } : TK === '49ers' ? { name: '49ers', city: 'San Francisco', short: 'SF', league: 'NFL', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', pennantLogo: 'tone' } : file[TK];
  const t = await ground.prep(raw, TEAM.base);
  mountEngine();
  const W = await worldOf(t);
  W.pTitleEnter = W.props[0].enter;
  W.props.forEach(p => { p.delay = (p.enter && p.enter.at) || 0; });
  bar(W);
  const s0 = ENG.state(); PG.cur = s0.pi >= 0 ? 'i' : 'f'; PG.fi = Math.max(0, s0.pi);
  const paintWords = () => { if (PG.cur !== 'i') return; const s = ENG.state(); W.words.draw(wordsFor(s.pi, s.si)); dirtyOf(W.words.c); };
  const paintLook = () => { const fm = FM[PG.fi];
    if (PG.cur === 'f') { W.title.draw(W.frontTitle); W.bnd.draw(W.frontBand); }
    else { W.title.draw(fm.name.toUpperCase()); W.bnd.draw(`LOOK ${fm.i + 1} OF ${FM.length}   ·   ${fm.ids.length} CALL${fm.ids.length === 1 ? "" : "S"}   ·   ${fm.gun ? 'SHOTGUN' : 'UNDER CENTER'}   ·   ${fm.pers} PERSONNEL`);
      if (W.depth) { W.depth.draw(fm); W.reads.draw(fm); W.shows.draw(`SHOWS UP IN:  ${fm.secs.map(s => s.toUpperCase()).join('  ·  ')}`); [W.depth.c, W.reads.c, W.shows.c].forEach(dirtyOf); } }
    dirtyOf(W.title.c); dirtyOf(W.bnd.c); paintWords(); };
  let st = null; const dirtyOf = c => { if (!st) return; const P = st.props.find(q => q.p.canvas === c); if (P) P.mesh.material.map.needsUpdate = true; st.dirty = true; };
  paintLook();
  const opts = Object.assign(W.opts, { props: W.props, static: STATIC, at: Q.get('t') != null ? +Q.get('t') : null });
  st = window.st = await GroundStage.create($('#gl'), opts);
  attachPins(st);
  PG.t0 = now(); PG.prev = null;
  const pose0 = st.pose.bind(st); st.pose = (tt, dr) => { pose0(tt, dr); enterPose(st, W); for (const P of st.props) if (P.hover != null) { P.lift_ = lerp(P.lift_ || 0, P.hover, .35); P.grp.position.y += P.lift_; if (Math.abs(P.lift_ - P.hover) > .01) st.dirty = true; } };

  /* moving between the pages and the looks */
  const api = {
    open: i => { if (PG.cur === 'i' && PG.fi === i) return; const src = W.H.find(h => h.go === i); PG.from = PG.cur === 'f' && src ? { at: src.prop.at, size: src.prop.size, rot: src.prop.rot } : null;
      ENG.open(i); if (ENG.state().pi !== i) ENG.open(i); go('i', i); },
    front: () => { if (PG.cur === 'f') return; ENG.front(); go('f', PG.fi); },
  };
  W.H.forEach(h => h.api = api); window.__api = api;
  function go(pg, fi) { PG.prev = PG.cur; PG.cur = pg; PG.fi = fi; PG.t0 = now(); st.o.at = null; paintLook(); buildHots(st, pg === 'f' ? W.H : []); syncCtl(); rail.select(pg === 'f' ? 'all' : 'f' + fi, true); st.dirty = true; }
  const ctl = $('#ctl'); ctl.style.left = W.ctl.left + 'px'; ctl.style.top = W.ctl.top + 'px';
  $('#cAll').onclick = () => api.front(); $('#cBack').onclick = () => ENG.back(); $('#cNext').onclick = () => ENG.next(); $('#cPause').onclick = () => ENG.pause();
  function syncCtl() { ctl.hidden = PG.cur !== 'i'; if (PG.cur !== 'i') return; const s = ENG.state(), fm = FM[s.pi];
    $('#cDots').innerHTML = Array.from({ length: fm.steps }, (_, n) => `<button type="button" class="${n < s.si ? 'done' : n === s.si ? 'on' : ''}" data-n="${n}" aria-label="${esc(STEPNAME(fm, n))}"></button>`).join('');
    $('#cDots').querySelectorAll('button').forEach(b => b.onclick = () => ENG.to(+b.dataset.n));
    $('#cNext span').textContent = s.si < fm.steps - 1 ? 'NEXT' : s.pi < FM.length - 1 ? 'NEXT LOOK' : `START ${FIRST.name.toUpperCase()}`;
    $('#cPause').innerHTML = ENG.paused() ? '<svg viewBox="0 0 24 24"><path d="M8 5l11 7-11 7z"/></svg>' : '<svg viewBox="0 0 24 24"><path d="M8 5v14M16 5v14"/></svg>'; }
  buildRail(api); buildHots(st, PG.cur === 'f' ? W.H : []); syncCtl(); if (PG.cur === 'i') rail.select('f' + PG.fi, false);
  document.querySelectorAll('#count .ct-b').forEach(b => b.onclick = () => open(+b.dataset.go < 0 ? 'back' : 'start'));
  if (EMBED && window.PhenomSteps) PhenomSteps.mount($('#count'), 'install', GO);

  /* the clock: follow the engine (a step or look it moved to on its own), print its field, keep the 3D going */
  let last = ENG.state(), lastPaused = ENG.paused();
  const loop = () => {
    const s = ENG.state(), T = pclock(st);
    if (s.pi !== last.pi || s.si !== last.si) {
      if (s.pi < 0 && PG.cur === 'i') go('f', PG.fi);
      else if (s.pi >= 0 && (PG.cur === 'f' || s.pi !== PG.fi)) { PG.from = null; go('i', s.pi); }
      else { paintWords(); syncCtl(); }
      last = s; }
    if (ENG.paused() !== lastPaused) { lastPaused = ENG.paused(); syncCtl(); }
    if (PG.cur === 'i' || T < 1.2) { W.sheet.draw(ENG.cv()); dirtyOf(W.sheet.c); }
    if (!STATIC && T < 3.4) { st.dirty = true; st.renderer.shadowMap.needsUpdate = true; }
    if (!STATIC && st.o.at == null) { $('#t').value = Math.round(clamp(T / 3.4, 0, 1) * 1000); $('#tv').textContent = T >= 3.4 ? 'done' : T.toFixed(1) + ' s'; }
    requestAnimationFrame(loop); };
  if (STATIC) { W.sheet.draw(ENG.cv()); dirtyOf(W.sheet.c); st.pose(99, 0); st.renderer.shadowMap.needsUpdate = true; st.frame(); st.renderer.shadowMap.needsUpdate = true; st.frame(); }
  requestAnimationFrame(loop);
  $('#replay').onclick = () => { st.o.at = null; PG.t0 = now(); PG.prev = PG.prev || null; st.dirty = true; };
  $('#t').oninput = e => { st.o.at = +e.target.value / 1000 * 3.4; st.dirty = true; $('#tv').textContent = st.o.at.toFixed(1) + ' s'; };
  $('#dl').onclick = async () => {
    const out = GroundStage.U.canvas(1920, 1080), x = out.getContext('2d'); x.drawImage(st.still(), 0, 0);
    const ui = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, filter: n => !(n.id === 'gl' || n.id === 'ifhost' || (n.classList && n.classList.contains('loadmsg'))) });
    x.drawImage(ui, 0, 0); const blob = await new Promise(r => out.toBlob(r, 'image/png')), NAME = `formations-r1-${V}-${TK}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
  if (STATIC) stage.classList.add('static');
  stage.classList.remove('loading'); window.__ready = true;
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
