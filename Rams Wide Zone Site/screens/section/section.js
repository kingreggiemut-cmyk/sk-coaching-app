/* section.js: the Install's section screen, round 3 (2026-12-06). Its OWN screen: step 2 of 27 in the Install click
   through (Formations, then Section 1, then Play 1 to 4, then the end of the section), the way the playbook database
   does it (scheme-database/scheme.js leadStage). Nothing from the play screen's stadium or field.

   Built from the Vault (kits/kr-ui/kit.json), loaded from where it lives, never copied:
     grounds   lib/grounds/ground-stage.js: Team table (grd-table), Painted team wall (grd-wall), Cork board (grd-cork),
               the real 3D grounds with props that land, cast soft and contact shadows, real push pins (attachPins)
     objects   lib/pennant.js (Felt pennants), lib/sticker.js (The sticker), lib/polaroid.js (The polaroid),
               the Tear Ticket (paper-r1) drawn as card stock, index cards and the chapter card from grounds-r2/wallcork
     kit       sk-play-r7: the sticker title (title.js, Sticker title), the Tab Snap rail (nav-tabsnap, rail.css)
     play art  the site's own engine: skGeo fieldPlays + skOffFilm.card, the same art the database section screen draws
   Words: all his, from the install data (sets[0]: name, eyebrow, line, game.checks; plays: name, formation, type). */
import { GroundStage, attachPins } from '../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js';
const THREE = GroundStage.THREE;
const $ = s => document.querySelector(s), Q = new URLSearchParams(location.search);
const STATIC = Q.get('static') === '1';
const stage = $('#stage');
const eOut4 = t => 1 - Math.pow(1 - Math.max(0, Math.min(1, t)), 4), backOut = t => { t = Math.max(0, Math.min(1, t)); const c = 1.9; return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); };
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const eOut = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3), prog = (t, a, d) => clamp((t - a) / d, 0, 1);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const toRGB = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
const hex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
const mix = (a, b, t) => { const A = toRGB(a), B = toRGB(b); return hex(A.map((v, i) => v + (B[i] - v) * t)); };
const lum = h => { const [r, g, b] = toRGB(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
const lifted = h => lum(h) < .03 ? mix(h, '#5d7aa3', .28) : h;

/* ================= the team: the ground's team file and the title's spec (the same three as the play screen) ================= */
const LIB = '../../../Style Vault/kits/kr-ui/lib/img/', R7 = '../../../Rams Play Breakdown/vendor/';
const TT = {
  rams: { key: 'rams', name: 'Rams', short: 'LAR', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accName: 'Gold', base: R7 },
  '49ers': { key: '49ers', name: '49ers', city: 'San Francisco', kicker: 'San Francisco 49ers', short: 'SF', word: '49ERS', league: 'NFL', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', base: R7 },
  seahawks: { key: 'seahawks', name: 'Seahawks', city: 'Seattle', kicker: 'Seattle Seahawks', short: 'SEA', word: 'SEAHAWKS', league: 'NFL', logo: 'lg-seahawks.png', primary: '#002244', secondary: '#69BE28', accent: '#A5ACAF', base: LIB },
  michigan: { key: 'michigan', name: 'Wolverines', city: 'Michigan', kicker: 'Michigan Wolverines', short: 'MICH', word: 'MICHIGAN', league: 'College', logo: 'lg-michigan.png', primary: '#00274C', secondary: '#FFCB05', accent: '#FFFFFF', base: LIB },
};
const ORDER = ['49ers', 'seahawks', 'michigan'];
const TK = TT[Q.get('team')] ? Q.get('team') : 'rams', TEAM = TT[TK];
/* THE RAMS WIDE ZONE SITE (from the Phenom site, 2026-12-13): in the network (index.html) the screen runs with ?embed=1: no test bar, the whole window,
   and its doors set the network's route (GO) instead of a toast. Standalone it still works as the Vault board. */
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const GO = h => { if (NETW) { NETW.location.hash = h; return true; } return false; };

const V = ['a', 'b', 'c'].includes(Q.get('v')) ? Q.get('v') : 'a';
const INK = lifted(TEAM.primary);                                  // team ink that reads on cream
stage.style.setProperty('--team', INK);

/* ================= the section, from the site's own data ================= */
const I = window.INSTALL;
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const FP = skGeo({ plays: I.plays }, GEO, I.FORMS).fieldPlays(new Set(I.plays.map(p => p.id)));
const SET = I.sets[Math.max(0, Math.min(I.sets.length - 1, (+Q.get('set') || 1) - 1))], secNum = I.sets.indexOf(SET) + 1, secOf = I.sets.length;
const SPL = SET.plays.map((id, i) => { const p = I.plays.find(q => q.id === id); return { id, i, p, fp: FP[id], name: p.name, form: p.formation, type: (p.type || '').toUpperCase() }; });
const PAIRS = []; { const by = {}; SPL.forEach(x => (by[x.form] = by[x.form] || []).push(x.i)); Object.values(by).forEach(a => PAIRS.push(a)); }
const CHECKS = (SET.game && SET.game.checks) || [];
const STEPS = 1 + I.sets.reduce((n, s) => n + 1 + (s.plays || []).length, 0);   // Formations, then each section: lead in, plays (the site has no end screens)
$('#count span').innerHTML = `<b>${2 + I.sets.slice(0, secNum - 1).reduce((n, s) => n + 1 + (s.plays || []).length, 0)}</b> OF ${STEPS}`;

/* ================= paper and type on card stock (the house materials) ================= */
const cnv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
function stock(x, W, H, seed, col) {
  x.fillStyle = col || '#F4ECDA'; x.fillRect(0, 0, W, H);
  let s = seed || 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < W * H / 420; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.35)' : 'rgba(120,96,62,.07)'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1); }
}
function font(x, f, ls) { x.font = f; x.letterSpacing = (ls || 0) + 'px'; }
/* the same font, a size down when the words would run off the card (some names are longer than the 49ers') */
function fitFont(x, f, ls, t, maxW) { font(x, f, ls); const w = x.measureText(t).width; if (w > maxW) font(x, f.replace(/(\d+)px/, (m, n) => Math.floor(n * maxW / w) + 'px'), ls); }
function wrap(x, text, maxW) { const out = []; let line = ''; for (const w of String(text).split(/\s+/)) { const t = line ? line + ' ' + w : w; if (x.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t; } if (line) out.push(line); return out; }
const measure = cnv(10, 10).getContext('2d');
function linesOf(f, ls, text, maxW) { font(measure, f, ls); return wrap(measure, text, maxW); }
function stamp(x, cx, cy, s, word) {   // the On the sheet stamp: team ink, rotated, a little worn
  x.save(); x.translate(cx, cy); x.rotate(-.12); x.globalAlpha = .88; x.strokeStyle = INK; x.fillStyle = INK; x.lineWidth = 7 * s;
  font(x, `400 ${70 * s}px Anton`, 3 * s); const w = x.measureText(word).width + 60 * s;
  x.strokeRect(-w / 2, -60 * s, w, 104 * s); x.textAlign = 'center'; x.fillText(word, 0, 22 * s); x.restore();
}

/* the play art: the site's own card painter (skOffFilm.card), routes cut to f so the play can draw itself */
const artHost = document.createElement('div'); artHost.style.cssText = 'position:fixed;left:-5000px;top:0;pointer-events:none'; document.body.appendChild(artHost);
const ARTC = {};
function cutPts(pts, f) { if (!pts || pts.length < 2 || f >= 1) return pts; let tot = 0; for (let i = 1; i < pts.length; i++) tot += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  let left = tot * f; const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { const L = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
    if (left <= L) { const k = L ? left / L : 0; out.push([lerp(pts[i - 1][0], pts[i][0], k), lerp(pts[i - 1][1], pts[i][1], k)]); return out; } out.push(pts[i]); left -= L; } return out; }
function art(x, W, H, f = 1) {
  const k = x.id + W + 'x' + H; let cv = ARTC[k];
  if (!cv) { cv = ARTC[k] = document.createElement('canvas'); cv.style.cssText = `width:${W}px;height:${H}px;display:block`; artHost.appendChild(cv); }
  const fp = f >= 1 ? x.fp : Object.assign({}, x.fp, { men: x.fp.men.map(m => { const o = Object.assign({}, m); if (m.r) o.r = f < .03 ? null : cutPts(m.r, f); if (m.mot) o.mot = f < .03 ? null : cutPts(m.mot, f); return o; }) });
  skOffFilm.card(cv, { play: fp, mark: INK });
  return cv;
}

/* ================= the props (canvases we keep, so the hero can redraw them) ================= */
/* the section card: SECTION n OF N, the eyebrow, his line, then the three checks (written as what the defense does) */
function sectionCard({ W, fs, band, side, title = true, checks = true, eyebrow = true }) {
  const pad = 90, body = `500 ${fs}px Barlow`, lh = Math.round(fs * 1.34), lab = `700 ${fs}px "Barlow Condensed"`;
  const L = linesOf(body, 0, SET.line, W - pad * 2);
  const C = CHECKS.map(c => linesOf(`600 ${fs}px Barlow`, 0, c, W - pad * 2 - fs * 1.6));
  let H = pad + (eyebrow ? fs + 40 : -fs * .6) + (title ? fs * 2.2 + 30 : 0) + L.length * lh + (checks ? 50 + fs + 30 + C.reduce((n, l) => n + l.length * lh + 26, 0) : 0) + pad * .7;
  H = Math.round(H); const c = cnv(W, H), x = c.getContext('2d');
  const draw = () => {
    stock(x, W, H, 11);
    x.fillStyle = INK; if (side) x.fillRect(0, 0, 26, H); else x.fillRect(0, 0, W, band || 22);
    let y = pad + fs * .6;
    if (eyebrow) { font(x, lab, 8); x.fillStyle = INK; x.fillText(`SECTION ${secNum} OF ${secOf}  ·  ${SET.name.toUpperCase()}`, pad, y);
      x.fillStyle = 'rgba(27,23,18,.22)'; x.fillRect(pad, y + 26, W - pad * 2, 4); y += 40; } else y -= fs * .6;
    if (title) { fitFont(x, `400 ${Math.round(fs * 2.2)}px Anton`, 2, SET.eyebrow.toUpperCase(), W - pad * 2); x.fillStyle = '#1b1712'; y += fs * 2.1; x.fillText(SET.eyebrow.toUpperCase(), pad - 4, y); y += 30; }
    font(x, body, 0); x.fillStyle = '#2b231b'; L.forEach(l => { y += lh; x.fillText(l, pad, y); });
    if (checks) {
      y += 50 + fs; font(x, lab, 8); x.fillStyle = INK; x.fillText('YOU KNOW IT IS IN WHEN', pad, y);
      x.fillStyle = INK; x.fillRect(pad, y + 18, W - pad * 2, 5); y += 30;
      C.forEach((ls, i) => { font(x, `400 ${Math.round(fs * 1.45)}px Anton`, 0); x.fillStyle = INK; x.fillText(String(i + 1), pad, y + lh * .95 + 6);
        font(x, `600 ${fs}px Barlow`, 0); x.fillStyle = '#2b231b'; ls.forEach(l => { y += lh; x.fillText(l, pad + fs * 1.6, y); }); y += 26; });
    }
  };
  draw(); return { c, draw };
}
/* an index card (cork): ruled lines, a red margin line, Anton head in team ink, Barlow Condensed lines on the rules */
function indexCard({ W, head, lines, numbered, fs, headK = 1.7, headH = 160 }) {
  const lh = Math.round(fs * 1.32), pad = 70;
  const rows = []; lines.forEach((t, i) => linesOf(`600 ${fs}px "Barlow Condensed"`, 1, t, W - pad * 2 - (numbered ? fs * 1.3 : 0)).forEach((l, k) => rows.push({ l, n: numbered && k === 0 ? i + 1 : null, gap: k === 0 && i > 0 })));
  const H = Math.round(headH + rows.length * lh + rows.filter(r => r.gap).length * lh * .35 + pad);
  const c = cnv(W, H), x = c.getContext('2d');
  const draw = () => {
    stock(x, W, H, 21, '#F7F1E2');
    if (head) { x.fillStyle = 'rgba(200,60,60,.55)'; x.fillRect(0, headH - 26, W, 4); }
    let y = headH - 26;
    font(x, `400 ${Math.round(fs * headK)}px Anton`, 2); x.fillStyle = INK; x.fillText(head, pad, headH - 46);
    rows.forEach(r => { if (r.gap) y += lh * .35; y += lh; x.fillStyle = 'rgba(70,110,170,.26)'; x.fillRect(0, y + 12, W, 3);
      if (r.n) { font(x, `400 ${Math.round(fs * 1.2)}px Anton`, 0); x.fillStyle = INK; x.fillText(String(r.n), pad, y); }
      font(x, `600 ${fs}px "Barlow Condensed"`, 1); x.fillStyle = '#26211a'; x.fillText(r.l, pad + (numbered ? fs * 1.3 : 0), y); });
  };
  draw(); return { c, draw };
}
/* idea A: a play card on index stock. PLAY n and RUN GAME across the top, the game's art, the name, the formation */
function playCard(xp, { W = 700, H = 700 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d'); let sheet = false;
  const draw = (f = 1) => {
    stock(x, W, H, 31 + xp.i * 7, '#F6EFDF');
    x.fillStyle = INK; x.fillRect(0, 0, W, 16);
    font(x, '800 60px "Barlow Condensed"', 6); x.fillStyle = INK; x.fillText(`PLAY ${xp.i + 1}`, 36, 92);
    x.textAlign = 'right'; x.fillStyle = '#62574a'; x.fillText(xp.type, W - 36, 92); x.textAlign = 'left';
    const a = art(xp, W - 60, 380, f); x.save(); x.drawImage(a, 30, 112, W - 60, 380); x.globalCompositeOperation = 'darken';
    for (let k = 0; k < 8; k++) { const an = k * Math.PI / 4; x.drawImage(a, 30 + Math.cos(an) * 2.6, 112 + Math.sin(an) * 2.6, W - 60, 380); } x.restore();
    x.strokeStyle = 'rgba(36,29,23,.18)'; x.lineWidth = 3; x.setLineDash([10, 8]); x.beginPath(); x.moveTo(30, 500); x.lineTo(W - 30, 500); x.stroke(); x.setLineDash([]);
    fitFont(x, '400 84px Anton', 1, xp.name.toUpperCase(), W - 68); x.fillStyle = '#1b1712'; x.fillText(xp.name.toUpperCase(), 34, 590);
    fitFont(x, '700 60px "Barlow Condensed"', 3, xp.form.toUpperCase(), W - 72); x.fillStyle = INK; x.fillText(xp.form.toUpperCase(), 36, 660);
    if (sheet) stamp(x, W - 190, 210, 1, 'ON THE SHEET');
  };
  draw(STATIC ? 1 : 0); return { c, draw, sheet: v => { sheet = v; draw(1); } };
}
/* idea B: a play poster pasted on the wall: a team band with PLAY n, the art, the name and the formation */
function poster(xp) {
  const W = 600, H = 780, c = cnv(W, H), x = c.getContext('2d'); let sheet = false;
  const draw = () => {
    stock(x, W, H, 41 + xp.i * 5, '#F4ECDA');
    x.fillStyle = INK; x.fillRect(0, 0, W, 116);
    font(x, '400 86px Anton', 2); x.fillStyle = '#FBF6EA'; x.fillText(`PLAY ${xp.i + 1}`, 30, 94);
    font(x, '700 86px "Barlow Condensed"', 2); x.textAlign = 'right'; x.fillStyle = 'rgba(251,246,234,.88)'; x.fillText(xp.type.replace(' GAME', ''), W - 30, 94); x.textAlign = 'left';
    x.drawImage(art(xp, W - 50, 290), 25, 130, W - 50, 290);
    font(x, '400 88px Anton', 1); x.fillStyle = '#1b1712'; const nl = wrap(x, xp.name.toUpperCase(), W - 50); nl.forEach((l, k) => x.fillText(l, 26, 520 + k * 90));
    font(x, '700 86px "Barlow Condensed"', 0); x.fillStyle = INK; wrap(x, xp.form.toUpperCase(), W - 50).slice(0, 1).forEach(l => x.fillText(l, 28, 520 + nl.length * 90 + 70));
    if (sheet) stamp(x, W / 2, 280, .85, 'ON THE SHEET');
  };
  draw(); return { c, draw, sheet: v => { sheet = v; draw(); } };
}
/* kraft tape with words on it: the pair label (gameday-r3 tape tabs) */
function tape(word, W = 640, H = 96, fs = 58) {
  const c = cnv(W, H), x = c.getContext('2d');
  const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#d6b88b'); g.addColorStop(1, '#c4a274'); x.fillStyle = g;
  x.beginPath(); x.moveTo(6, 8); for (let i = 0; i <= 10; i++) x.lineTo(W - 6 + (i % 2 ? -6 : 0), 8 + (H - 16) * i / 10); x.lineTo(6, H - 8); for (let i = 10; i >= 0; i--) x.lineTo(6 + (i % 2 ? 6 : 0), 8 + (H - 16) * i / 10); x.closePath(); x.fill();
  let s = 5; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < W * H / 60; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.18)' : 'rgba(90,60,30,.08)'; x.fillRect(r() * W, r() * H, 2, 1); }
  font(x, `800 ${fs}px "Barlow Condensed"`, 5); x.fillStyle = '#241d17'; x.textAlign = 'center'; x.fillText(word, W / 2, H / 2 + fs * .36);
  return { c, draw: () => {} };
}
/* the Tear Ticket (paper-r1) as the way in: ADMIT ONE, play 1, START, the perforation and the stub */
function ticket({ W = 500, H = 1060 } = {}) {
  const c = cnv(W, H), x = c.getContext('2d'), p0 = SPL[0];
  const draw = () => {
    x.clearRect(0, 0, W, H);
    x.save(); x.beginPath(); x.roundRect(0, 0, W, H, 26); x.clip(); stock(x, W, H, 9, '#FBF6EA'); x.fillStyle = INK; x.fillRect(0, 0, W, 18); x.fillRect(0, 760, W, H - 760); x.restore();
    x.globalCompositeOperation = 'destination-out'; [[0, 760], [W, 760]].forEach(([cx, cy]) => { x.beginPath(); x.arc(cx, cy, 30, 0, 7); x.fill(); }); x.globalCompositeOperation = 'source-over';
    let s = 9; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
    for (let i = 0; i < W * H / 300; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.05)'; x.fillRect(r() * W, r() * H, 2, 1); }
    x.strokeStyle = INK; x.globalAlpha = .45; x.lineWidth = 4; x.strokeRect(26, 40, W - 52, 696); x.globalAlpha = 1;
    x.fillStyle = '#1b1712'; x.textAlign = 'center';
    font(x, '800 64px "Barlow Condensed"', 10); x.fillText('ADMIT ONE', W / 2, 118);
    x.fillStyle = 'rgba(27,23,18,.25)'; x.fillRect(70, 146, W - 140, 3); x.fillStyle = INK;
    font(x, '700 64px "Barlow Condensed"', 6); x.fillText(`PLAY 1 OF ${SPL.length}`, W / 2, 222);
    const nm = p0.name.toUpperCase().split(' '), half = Math.ceil(nm.length / 2);
    font(x, '400 110px Anton', 2); x.fillStyle = '#1b1712'; x.fillText(nm.slice(0, half).join(' '), W / 2, 350); x.fillText(nm.slice(half).join(' '), W / 2, 462);
    x.beginPath(); x.arc(W / 2, 580, 62, 0, 7); x.fillStyle = INK; x.fill();
    x.strokeStyle = '#FBF6EA'; x.lineWidth = 11; x.lineCap = 'round'; x.lineJoin = 'round'; x.beginPath(); x.moveTo(W / 2 - 30, 580); x.lineTo(W / 2 + 28, 580); x.moveTo(W / 2 + 4, 554); x.lineTo(W / 2 + 30, 580); x.lineTo(W / 2 + 4, 606); x.stroke();
    font(x, '400 92px Anton', 6); x.fillStyle = INK; x.fillText('START', W / 2, 718);
    x.setLineDash([14, 12]); x.strokeStyle = 'rgba(251,246,234,.8)'; x.lineWidth = 4; x.beginPath(); x.moveTo(40, 760); x.lineTo(W - 40, 760); x.stroke(); x.setLineDash([]);
    font(x, '700 64px "Barlow Condensed"', 6); x.fillStyle = '#FBF6EA'; x.fillText(`SECTION ${secNum}`, W / 2, 860); x.fillText(SET.name.toUpperCase(), W / 2, 940);
    x.textAlign = 'left';
  };
  draw(); return { c, draw };
}
/* the section title as the Vault header (gd-header, gameday-r3): the word die cut from card stock, team ink on cream,
   and a band printed across a cream strip under it (section, plays, the offense) */
function dieCut(word, fs = 230) {
  font(measure, `400 ${fs}px Anton`, 4); const tw = measure.measureText(word).width, cut = fs * .11, pad = Math.ceil(cut + 14);
  const W = Math.ceil(tw + pad * 2), H = Math.ceil(fs * 1.18 + pad * 2), c = cnv(W, H), x = c.getContext('2d'), base = pad + fs * 1.02;
  font(x, `400 ${fs}px Anton`, 4); x.lineJoin = 'round'; x.lineCap = 'round';
  x.strokeStyle = '#F4ECDA'; x.lineWidth = cut * 2; x.strokeText(word, pad, base); x.fillStyle = '#F4ECDA'; x.fillText(word, pad, base);
  x.save(); x.globalCompositeOperation = 'source-atop'; let s = 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  for (let i = 0; i < W * H / 260; i++) { x.fillStyle = r() < .5 ? 'rgba(255,255,255,.4)' : 'rgba(120,96,62,.08)'; x.fillRect(r() * W, r() * H, 1 + r() * 3, 1); } x.restore();
  x.fillStyle = INK; x.fillText(word, pad, base);
  x.save(); x.globalCompositeOperation = 'source-atop'; const g = x.createLinearGradient(0, pad, 0, H - pad); g.addColorStop(0, 'rgba(255,255,255,.10)'); g.addColorStop(.55, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(0,0,0,.12)'); x.fillStyle = g; x.fillRect(0, 0, W, H); x.restore();
  return { c, draw: () => {} };
}
function band(text, W = 2500, H = 150) {
  const c = cnv(W, H), x = c.getContext('2d'); stock(x, W, H, 61, '#F4ECDA');
  let s = 17; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  x.fillStyle = INK; x.beginPath(); x.moveTo(24, 26); for (let i = 0; i <= 60; i++) x.lineTo(24 + (W - 48) * i / 60, 26 + (r() - .5) * 6);
  for (let i = 60; i >= 0; i--) x.lineTo(24 + (W - 48) * i / 60, H - 26 + (r() - .5) * 6); x.closePath(); x.fill();
  for (let i = 0; i < W * H / 90; i++) { x.fillStyle = r() < .6 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.08)'; x.fillRect(24 + r() * (W - 48), 26 + r() * (H - 52), 2 + r() * 6, 1 + r() * 2); }
  font(x, '800 84px "Barlow Condensed"', 7); x.fillStyle = '#FBF6EA'; x.fillText(text, 70, H / 2 + 30);
  return { c, draw: () => {} };
}
/* a paper tag on the string: his words, the play action starts the exact same */
function tag(lines) {
  const W = 520, H = 70 + lines.length * 80, c = cnv(W, H), x = c.getContext('2d');
  stock(x, W, H, 51, '#FBF6EA'); x.fillStyle = INK; x.fillRect(0, 0, W, 12);
  x.beginPath(); x.arc(W / 2, 40, 14, 0, 7); x.fillStyle = 'rgba(60,45,30,.55)'; x.fill();
  font(x, '400 72px "Permanent Marker"', 1); x.fillStyle = '#1b1712'; x.textAlign = 'center'; lines.forEach((l, i) => x.fillText(l, W / 2, 128 + i * 80)); x.textAlign = 'left';
  return { c, draw: () => {} };
}

/* ================= the three ideas ================= */
async function ideaOf(t) {
  const H = [];   // the press areas: { prop, label, go } (go = the play it opens, or 'start')
  if (V === 'a') {
    /* A: THE TEAM TABLE. The game plan laid out on the team's lacquered table: the section card, the four calls on
       index stock in their pairs (kraft tape names the look they share), the ticket in. Hero: the plays draw
       themselves onto their cards, pair by pair, the run and then the play action off the same motion. */
    /* the entrance (his note 2026-12-06: more oomph than everything dropping): the title slams down like the Plate move
       (hp-type) and the table shakes, the band prints across under it, the card skids in from the left, the four calls
       are dealt from the bottom right (hp-deal Spread), the tapes press on, the ticket slides in, the logo slaps down */
    const sc = sectionCard({ W: 1300, fs: 52, eyebrow: false });
    const cards = SPL.map(x => playCard(x));
    /* the sections run 2, 5 and 9 plays (the 49ers' first had 4): two columns up to four calls, three past that,
       the cards a size smaller when there are three rows */
    const nC = cards.length, cols = nC <= 4 ? 2 : 3, rows = Math.ceil(nC / cols), cw = cols === 2 ? 350 : 245, rh = rows <= 2 ? 360 : 245;
    const pos = cards.map((_, i) => { const r = Math.floor(i / cols), inRow = Math.min(cols, nC - r * cols), c = i % cols;
      return [1285 + (c - (inRow - 1) / 2) * cw, 632 + (r - (rows - 1) / 2) * rh]; });
    const cSize = rows <= 2 && cols === 2 ? 330 : 225, ROWPAIRS = nC === 4 && PAIRS.length === 2 && PAIRS.every(p => p.length === 2);
    const TI = .35, TD = .42;   // the title's slam and its landing
    const props = [
      { canvas: dieCut(SET.name.toUpperCase()).c, at: [790, 100], size: 680, rot: -1.5, finish: 'card', bend: .001, lift: 1.9, delay: TI, enter: { kind: 'slam', at: TI, d: TD } },
      { canvas: band(`SECTION ${secNum} OF ${secOf}   ·   ${SPL.length} PLAYS   ·   ${I.series.toUpperCase()}`).c, at: [905, 212], size: 1390, rot: -.4, finish: 'paper', bend: .001, lift: 1.1, delay: .95, enter: { kind: 'print', at: .95, d: .55 } },
      { canvas: sc.c, at: [560, 640], size: 680, rot: -1.2, finish: 'card', bend: .003, curl: .01, lift: 1.4, delay: 1.25, enter: { kind: 'slide', at: 1.25, d: .75, from: [-500, 760], spin: -.32 } },
      ...cards.map((k, i) => ({ canvas: k.c, at: pos[i], size: cSize, rot: [-1.6, 1.2, .8, -1.4][i % 4], finish: 'card', bend: .003, curl: .012, lift: 1.1, delay: 1.6 + i * .14, _card: i, enter: { kind: 'deal', at: 1.6 + i * .14, d: .62, from: [2150, 1250], spin: 2.2 + i * .25 } })),
      ...(ROWPAIRS ? PAIRS : []).map((pr, gi) => ({ canvas: tape(`${SPL[pr[0]].form.toUpperCase()}`).c, at: [1285, [284, 646][gi]], size: 300, rot: [-2, 1.5][gi], finish: 'paper', lift: 2.2, delay: 2.35 + gi * .14, enter: { kind: 'tape', at: 2.35 + gi * .14, d: .32 } })),
      { canvas: ticket().c, at: [1772, 640], size: 236, rot: 3, finish: 'card', bend: .002, lift: 1.2, delay: 2.6, _start: 1, enter: { kind: 'slide', at: 2.6, d: .6, from: [2300, 600], spin: .25, back: 1 } },
      { kind: 'sticker', src: TEAM.base + TEAM.logo, opts: { shape: 'die-cut', finish: 'vinyl', size: 200 }, at: [1205, 92], size: 130, rot: 9, finish: 'vinyl', lift: 2.6, delay: 2.9, enter: { kind: 'slap', at: 2.9, d: .22 } },
    ];
    props.forEach(p => { if (p._card != null) H.push({ prop: p, label: `Play ${p._card + 1}: ${SPL[p._card].name}`, go: p._card }); if (p._start) H.push({ prop: p, label: `Start with ${SPL[0].name}`, go: 'start' }); });
    const ORD = PAIRS.flat();   // the run, then the play action out of the same look, pair by pair
    let lastF = cards.map(() => -1);
    const anim = (T, st) => { let ch = false; ORD.forEach((ci, k) => { const f = STATIC ? 1 : eOut(prog(T, 3.2 + k * .75, .9)); if (Math.abs(f - lastF[ci]) > .004) { cards[ci].draw(f); lastF[ci] = f; texDirty(st, cards[ci].c); ch = true; } }); return ch; };
    /* the table in a deep shade of the team colour with no word on it, so the cream paper is what you see */
    const tDark = Object.assign({}, t, { primary: mix(t.primary, '#0b0907', lum(t.primary) > .03 ? .55 : .25) });
    return { opts: { ground: 'table', team: tDark, groundOpts: { word: ' ' }, framing: 'menu', keyK: 1.7, spotK: 2.3,
      frames: { menu: { pitch: 70, lens: { maxBlur: 2.5, focusBand: .95 } } },
      props },
      H, anim, dur: 6.6, shake: TI + TD, sheet: st => { cards.forEach(k => { k.sheet(true); texDirty(st, k.c); }); },
      built: 'Team table (grd-table, lib/grounds table) in a deep team shade, no word, as the surface; BASE OFFENSE as the Vault header (gd-header: die cut title on a printed band) landing with the Plate move (hp-type) and a table shake; the card skids in, the calls dealt (hp-deal Spread); the section card and play cards on index stock (grounds-r2 menu card); kraft tape (gameday-r3 tabs); Tear Ticket (paper-r1) on cream stock; The sticker (lib/sticker.js); hero: the plays ink themselves on (Ink Reveal, file-r1), the run then its play action; Sticker title and Tab Snap rail (sk-play-r7)' };
  }
  if (V === 'b') {
    /* B: THE PAINTED TEAM WALL. His words for the section painted across the locker room blocks, the lamp grazing
       down; his line on the chapter card, the checks on a second card, the four calls pasted up as posters in their
       pairs, START as a felt pennant. Hero: START WITH THE RUN on the wall as the lamp comes up, before anything lands. */
    /* the wall reads top to bottom: his line on a long chapter card, the painted words across the middle, the four
       posters and the checks under them, START pinned up top right */
    const line = sectionCard({ W: 2560, fs: 54, side: true, title: false, checks: false });
    const chk = indexCard({ W: 1550, head: '', lines: CHECKS, numbered: true, fs: 54, headH: 100 });
    const posters = SPL.map(x => poster(x));
    const px = [305, 517, 741, 953];
    const props = [
      { canvas: line.c, at: [870, 352], size: 1340, rot: -.5, finish: 'card', bend: .002, curl: .004, lift: 1.6, delay: 1.4 },
      { canvas: chk.c, at: [1478, 912], size: 790, rot: .8, finish: 'card', bend: .002, curl: .006, lift: 1.4, delay: 1.55 },
      { canvas: tape('YOU KNOW IT IS IN WHEN', 900, 104, 64).c, at: [1330, 716], size: 420, rot: -1.5, finish: 'paper', lift: 2.4, delay: 1.7 },
      ...posters.map((k, i) => ({ canvas: k.c, at: [px[i], 880], size: 200, rot: [-1.5, 1, -1, 1.6][i], finish: 'paper', bend: .002, curl: .01, lift: .8, delay: 1.8 + i * .12, _card: i })),
      ...PAIRS.map((pr, gi) => ({ canvas: tape(SPL[pr[0]].form.toUpperCase()).c, at: [[411, 845][gi], 1046], size: 260, rot: [-2, 1.6][gi], finish: 'paper', lift: 2, delay: 2.4 + gi * .12 })),
      { kind: 'pennant', team: t, opts: { style: 'big', text: 'START', sub: `PLAY 1: ${SPL[0].name.toUpperCase()}`, pin: 'none', minSub: 10 }, at: [1735, 410], size: 300, rot: -4, finish: 'felt', bend: .002, lift: .6, delay: 2.7, _start: 1,
        pins: [[-.44, -.3], [-.44, .3]], pinColor: t.secondary === '#FFFFFF' ? '#1b1712' : t.secondary, pinR: 1.1 },
    ];
    props.forEach(p => { if (p._card != null) H.push({ prop: p, label: `Play ${p._card + 1}: ${SPL[p._card].name}`, go: p._card }); if (p._start) H.push({ prop: p, label: `Start with ${SPL[0].name}`, go: 'start' }); });
    return { opts: { ground: 'wall', team: t, groundOpts: { wear: .3, word: SET.eyebrow.toUpperCase(), over: .92, capMin: .08, x0: .161 }, framing: 'menu',
      keyAz: -100, keyElev: 21, keyK: 2.3, spotK: 2.2, frames: { menu: { pitch: 82, target: [0, 0, 0], width: 204, lens: { maxBlur: 2.5, focusBand: .95 } } }, props },
      H, anim: () => false, dur: 3.4, sheet: st => { posters.forEach(k => { k.sheet(true); texDirty(st, k.c); }); },
      built: 'Painted team wall (grd-wall, lib/grounds wall) with his words as the painted word; the chapter card (grounds-r2 wall board); index card (grounds-r2 cork board); play posters (Poster, hp-spot-r1 piece 6); kraft tape (gameday-r3); Felt pennant big word (lib/pennant.js) as START; hero: the painted words in the lamp (Through the word, hp-spot-r1 piece 3); Sticker title and Tab Snap rail (sk-play-r7)' };
  }
  /* C: THE CORK BOARD. The coach's board: his line and the checks on pinned index cards, each call as a polaroid of its
     art, the ticket in pinned at the side. Hero: red string pulls from each run to the play action that starts the
     exact same, and a tag drops on it in his words. */
  const line = indexCard({ W: 1240, head: SET.eyebrow.toUpperCase(), lines: [SET.line], fs: 56 });
  const chk = indexCard({ W: 1240, head: 'YOU KNOW IT IS IN WHEN', lines: CHECKS, numbered: true, fs: 56 });
  const pins = [t.secondary === '#FFFFFF' ? '#d8262e' : t.secondary, '#f2c230', '#e8e2d4', '#d8262e'];
  const pol = SPL.map(x => { const a = art(x, 600, 470); return { kind: 'polaroid', opts: { content: `<img alt="" src="${a.toDataURL()}" style="width:100%;height:100%;object-fit:cover;background:#f8f1de">`, caption: '', width: 300, seed: 3 + x.i * 4, hold: 'none' } }; });
  const ppos = [[955, 390], [1415, 380], [955, 780], [1415, 770]];
  const tick = ticket();
  const tags = PAIRS.map(() => tag(['STARTS THE', 'EXACT SAME']));
  const props = [
    { canvas: line.c, at: [510, 400], size: 620, rot: -1.6, finish: 'card', bend: .002, curl: .008, lift: .5, delay: .3, pins: [[-.46, -.45, pins[0]]] },
    { canvas: chk.c, at: [510, 805], size: 620, rot: 1.2, finish: 'card', bend: .002, curl: .008, lift: .5, delay: .45, pins: [[-.46, -.45, pins[1]], [.46, -.45, pins[3]]] },
    ...pol.map((p, i) => Object.assign(p, { at: ppos[i], size: 250, rot: [-4, 3, 3, -3][i], finish: 'paper', curl: .012, lift: .45, delay: .75 + i * .12, pins: [[0, -.43, pins[(i + 1) % 4]]], _card: i })),
    { canvas: tick.c, at: [1662, 585], size: 196, rot: 2.5, finish: 'card', bend: .002, lift: .5, delay: 1.35, pins: [[0, -.45, pins[2]]], _start: 1 },
    { kind: 'sticker', src: TEAM.base + TEAM.logo, opts: { shape: 'die-cut', finish: 'vinyl', size: 200 }, at: [760, 236], size: 110, rot: -8, finish: 'vinyl', lift: .9, delay: 1.5 },
    ...SPL.map(x => ({ canvas: tape(x.name.toUpperCase(), 660, 104, 66).c, at: [ppos[x.i][0], ppos[x.i][1] + 128], size: 280, rot: [-4, 3, 3, -3][x.i] * .6, finish: 'paper', lift: 1.2, delay: 1.1 + x.i * .1 })),
    ...tags.map((k, gi) => ({ canvas: k.c, at: [1185, [338, 728][gi]], size: 190, rot: [-3, 4][gi], finish: 'card', lift: 1.4, delay: 99, _tag: gi })),
  ];
  props.forEach(p => { if (p._card != null) H.push({ prop: p, label: `Play ${p._card + 1}: ${SPL[p._card].name}`, go: p._card }); if (p._start) H.push({ prop: p, label: `Start with ${SPL[0].name}`, go: 'start' }); });
  let strings = null;
  const anim = (T, st) => {
    if (!strings) strings = PAIRS.map((pr, gi) => redString(st, props.find(p => p._card === pr[0]), props.find(p => p._card === pr[1])));
    let ch = false;
    strings.forEach((s, gi) => { const f = STATIC ? 1 : eOut(prog(T, 2 + gi * 1.1, .7)); if (s && Math.abs(f - s.f) > .002) { s.set(f); ch = true; }
      const P = st.props.find(q => q.p._tag === gi); if (P) { const d = STATIC ? -1 : 2.75 + gi * 1.1; if (P.delay !== d) { P.delay = d; ch = true; } } });
    return ch;
  };
  return { opts: { ground: 'cork', team: t, groundOpts: {}, framing: 'menu', keyAz: -128, keyElev: 30, keyK: 2.1, spotK: 2.4,
    frames: { menu: { pitch: 82, target: [0, 0, 0], width: 214, lens: { maxBlur: 2.5, focusBand: .95 } } }, props },
    H, anim, dur: 4.4, sheet: st => { st.props.filter(P => P.p._card != null).forEach(P => { const c = P.mesh.material.map.image; stamp(c.getContext('2d'), c.width * .62, c.height * .3, c.width / 700, 'ON THE SHEET'); P.mesh.material.map.needsUpdate = true; }); st.dirty = true; },
    built: 'Cork board (grd-cork, lib/grounds cork) with real push pins (attachPins); index cards (grounds-r2 cork board); The polaroid (lib/polaroid.js) with each play\'s art; Tear Ticket (paper-r1) pinned as START; The sticker (lib/sticker.js); hero: red string between each pair (the Evidence board ref r09, Polaroids on string d11); Sticker title and Tab Snap rail (sk-play-r7)' };
}
function texDirty(st, c) { const P = st.props.find(q => q.p.canvas === c); if (P) { P.mesh.material.map.needsUpdate = true; st.dirty = true; } }
/* the red string: a soft tube from one push pin to the other with a little sag, drawn on from the run's pin */
function redString(st, pa, pb) {
  const A = st.props.find(q => q.p === pa), B = st.props.find(q => q.p === pb); if (!A || !B) return null;
  const pinW = P => { const v = new THREE.Vector3(0, .9, -.43 * P.h); P.grp.updateMatrixWorld(); return P.grp.localToWorld(v); };
  const a = pinW(A), b = pinW(B), m = a.clone().add(b).multiplyScalar(.5); m.z += a.distanceTo(b) * .08; m.y += .4;
  const curve = new THREE.QuadraticBezierCurve3(a, m, b), seg = 80, rad = 8;
  const geo = new THREE.TubeGeometry(curve, seg, .16, rad, false);
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: 0xb3121c, roughness: .62 })); mesh.castShadow = true;
  st.world.add(mesh);
  const s = { f: -1, set(f) { s.f = f; geo.setDrawRange(0, Math.round(seg * f) * rad * 6); mesh.visible = f > .01; st.dirty = true; } };
  s.set(0); return s;
}

/* ================= the rail and the title (the kit, from the saved play screen) ================= */
/* the rail's icons: the saved play screen's set (sk-play-r7 field.js), the same drawings on every screen */
const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
Object.assign(TabSnap.ICON, {
  ins: IC('ins', '<rect x="6" y="4" width="21" height="25" rx="2"/>', '<rect x="6" y="4" width="21" height="25" rx="2"/><path class="bn-pg" d="M11 4v25"/><path d="M3 9.5h5M3 16.5h5M3 23.5h5"/><path d="M15 11h8M15 16h8M15 21h5"/>'),
  play: IC('play', '<rect x="4" y="4" width="24" height="24" rx="2.5"/>', '<rect x="4" y="4" width="24" height="24" rx="2.5"/><circle cx="10" cy="22" r="2.2"/><path class="cl-rt" d="M10 19.5V12l10-4" pathLength="100"/><path d="m17 6 3.6 1.8-1.6 3.6"/>'),
  call: IC('call', '<circle cx="9" cy="22" r="2.4"/>', '<path d="M5 26.5h22"/><circle cx="9" cy="22" r="2.4"/><path class="cl-rt" d="M9 19.5c0-6 2-9 6-11s7-2 11-1" pathLength="100"/><path d="m22.5 4.5 3.8 2.3-2.4 3.6"/>'),
  setup: IC('setup', '<rect x="6" y="5" width="20" height="24" rx="2"/>', '<rect x="6" y="5" width="20" height="24" rx="2"/><path d="M12 5V3h8v2"/><circle cx="11" cy="23" r="1.9"/><circle cx="16" cy="23" r="1.9"/><circle cx="21" cy="23" r="1.9"/><path class="su-rt" d="M11 20.5V10M21 20.5V14l3-3.5" pathLength="100"/>'),
  full: IC('full', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><path class="fp-tri" d="M13 10.5 22 16l-9 5.5Z"/>'),
  pause: IC('pause', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><rect x="11" y="10" width="3.6" height="12" rx="1"/><rect x="17.4" y="10" width="3.6" height="12" rx="1"/>'),
  resume: IC('resume', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><path d="M13 10.5 22 16l-9 5.5Z"/>'),
  film: IC('film', '<rect x="6" y="9" width="20" height="12" rx="1"/>', '<rect x="3" y="6" width="26" height="18" rx="3"/><rect x="6" y="9" width="20" height="12" rx="1"/><path d="M14 11.5 19.5 15 14 18.5Z"/><path d="M10 28h12"/>'),
  sheet: IC('sheet', '<rect x="6" y="4" width="20" height="25" rx="2"/>', '<rect x="6" y="4" width="20" height="25" rx="2"/><path d="M10 10h12M10 15h12M10 20h6"/><path class="sh-tk" d="m17 22 3 3 6-7" pathLength="100"/>'),
});
let rail = null;
function toast(msg) { const h = $('#hint'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 1900); }
function open(go) { const i = go === 'start' ? 0 : go;   /* in the network: the play's breakdown, or back to the formations */
  if (go === 'back' ? GO(secNum > 1 ? 'play/' + I.sets[secNum - 2].plays.slice(-1)[0] : 'install') : GO('play/' + SPL[i].id)) return;
  toast(go === 'start' || go === 0 ? `Opens play 1: ${SPL[0].name}` : go === 'back' ? 'Back to the formations' : `Opens play ${go + 1}: ${SPL[go].name}`); }
function buildRail(I0) {
  const host = $('#railhost'); host.innerHTML = '';
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  rail = TabSnap.create(host, { stage, still: STATIC,
    home: [{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of Rams Wide Zone.' },
           { id: 'install', icon: 'ins', short: 'INSTALL', word: 'The Install', sub: `${secOf} sections`, help: `The Install|${secOf} sections, this is section ${secNum}.` }],
    area: { name: SET.name.toUpperCase(), slim: 'SECTION', icon: 'play', fact: '', sfact: '',
      rows: [{ id: 'sec', icon: 'setup', short: 'SECTION', word: SET.name, sub: SET.eyebrow }].concat(SPL.map(x => ({ id: 'p' + x.i, kind: 'pos', code: 'PLAY', n: x.i + 1, lead: { none: true, name: x.name, line: '' } }))),
      /* this screen's own tools: only what can be done here (his note 2026-12-06: nothing to start, no breakdown to watch) */
      tools: [{ id: 'sheet', icon: 'sheet', short: 'SHEET', word: `Add all ${SPL.length} to call sheet`, sub: '', help: `Call sheet|Puts all ${SPL.length} plays of ${SET.name} on your call sheet.` }] },
    colour: '#2A2622', accent: mix(INK, '#F6EEDC', .62),
    onRow: id => { if (id !== 'sec') open(+id.slice(1)); },
    onTool: id => { if (id === 'sheet') { I0.sheet(); toast(window.PhenomSheet ? PhenomSheet.say(PhenomSheet.add(SPL.map(x => x.id))) : `All ${SPL.length} plays are on your call sheet`); } },
    onOut: k => GO(k === 'install' ? 'install' : '') || toast(k === 'install' ? 'Back to the Install' : 'Kings Network'),
    onOpen: () => {} });
  host.style.setProperty('--area', '#2A2622'); host.style.setProperty('--p2', mix(INK, '#F6EEDC', .62)); host.style.setProperty('--sel', INK);
  rail.select('sec', false);
}
async function buildTitle() {
  const src = TEAM.base + TEAM.logo;
  const ar = await new Promise(r => { const im = new Image(); im.onload = () => r(im.naturalWidth / im.naturalHeight || 1.4); im.onerror = () => r(1.4); im.src = src; });
  const h = document.createElement('div'); h.className = 'slot h'; h.style.cssText = 'left:196px;top:16px'; $('#ui').appendChild(h);
  KRTitle.build(h, { kind: 'c', team: TEAM, ink: INK, ink2: mix(INK, '#000', .45), logo: src, logoAR: ar,
    scheme: I.series.toUpperCase(), play: SET.name, a2: `SECTION ${secNum}`, a3: `${SPL.length} PLAYS`, set: SET.name.toUpperCase(), num: 1, of: SPL.length, formation: '', still: STATIC });
}

/* the press areas over the props: the prop lifts off the surface on hover (in the 3D), a click says what it opens */
function buildHots(st, H) {
  const host = $('#hots'); host.innerHTML = '';
  H.forEach(h => { const P = st.props.find(q => q.p === h.prop); if (!P) return;
    const w = h.prop.size, hh = w * P.h / P.w, [cx, cy] = h.prop.at;
    const b = document.createElement('button'); b.type = 'button'; b.className = 'hot'; b.setAttribute('aria-label', h.label);
    b.style.cssText = `left:${cx - w / 2}px;top:${cy - hh / 2}px;width:${w}px;height:${hh}px;rotate:${h.prop.rot || 0}deg`;
    b.innerHTML = `<span class="tip">${esc(h.label)}</span>`;
    const lift = on => { const k = on ? 2.2 : 0; P.hover = k; st.dirty = true; };
    b.addEventListener('pointerenter', () => lift(true)); b.addEventListener('pointerleave', () => lift(false));
    b.addEventListener('focus', () => lift(true)); b.addEventListener('blur', () => lift(false));
    b.addEventListener('click', () => open(h.go));
    host.appendChild(b); });
}

/* ================= the entrances: each prop's own move, a pure function of the clock (replay, scrubber, ?t=, static) ================= */
function enterPose(st, T, I0) {
  for (const P of st.props) {
    const e = P.p.enter; if (!e) continue;
    const tt = STATIC ? 99 : T - e.at, vis = tt > 0; P.grp.visible = P.tight.visible = P.wide.visible = vis; if (!vis) continue;
    const d = e.d || .5, f = clamp(tt / d, 0, 1), H0 = P.home;
    let x = H0.x, y = H0.y, z = H0.z, ry = P.rot, sx = 1, ss = 1, anchor = false;
    if (e.kind === 'slam' || e.kind === 'slap') {          // falls faster and faster, lands, one small rebound
      const fall = 1 - f * f; y += (e.kind === 'slam' ? 26 : 18) * fall; ss = 1 + (e.kind === 'slam' ? .75 : .3) * fall; ry += (e.kind === 'slam' ? .22 : 1.2) * fall;
      if (tt > d) { const u = tt - d; y += Math.max(0, Math.sin(u * 16)) * Math.exp(-u * 10) * (e.kind === 'slam' ? 1.4 : .6); }
    } else if (e.kind === 'print' || e.kind === 'tape') {   // runs across from its left end
      sx = Math.max(.001, eOut4(f)); anchor = true; y += (1 - f) * .6;
    } else if (e.kind === 'slide' || e.kind === 'deal') {   // skids in from off the table (the deal arcs up and spins down)
      const S = st.toWorld(...e.from), g = e.back ? backOut(f) : eOut4(f);
      x = lerp(S.x, H0.x, g); z = lerp(S.z, H0.z, g); ry += (1 - eOut(f)) * (e.spin || 0);
      y += e.kind === 'deal' ? Math.sin(Math.PI * Math.min(1, f * 1.1)) * 7 : (1 - f) * 1.2;
    }
    if (anchor) { const k = -(1 - sx) * P.w / 2; x += Math.cos(ry) * k; z -= Math.sin(ry) * k; }
    P.grp.position.set(x, y, z); P.grp.rotation.set(0, ry, 0); P.grp.scale.set(sx * ss, 1, ss);
    for (const sh of [P.tight, P.wide]) { sh.position.x = x; sh.position.z = z; sh.rotation.y = ry; sh.scale.set(sx * ss, 1, ss); }
    const up = y - H0.y; P.tight.material.opacity = .55 * Math.pow(Math.max(0, 1 - up / 2.2), 2); P.wide.material.opacity = .32 * Math.max(0, 1 - up / 6);
  }
  if (!STATIC && I0.shake) { const u = T - I0.shake; if (u > 0 && u < .6) { const a = Math.exp(-u * 9) * .9; st.camera.position.x += Math.sin(u * 95) * a; st.camera.position.z += Math.cos(u * 71) * a * .7; } }
}

/* ================= the board bar ================= */
function bar(I0) {
  const go = o => { const p = new URLSearchParams(location.search); for (const k in o) p.set(k, o[k]); p.delete('static'); location.search = '?' + p; };
  const add = (g, items, cur) => { const host = $(`#bar .grp[data-g="${g}"]`); items.forEach(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = n; b.classList.toggle('on', v === cur); b.onclick = () => go({ [g === 'team' ? 'team' : 'v']: v }); host.appendChild(b); }); };
  add('team', ORDER.map(k => [k, TT[k].name]), TK);
  add('v', [['a', 'A Team table'], ['b', 'B Painted wall'], ['c', 'C Cork board']], V);
  $('#built').innerHTML = `<b>Built from:</b> ${esc(I0.built)}; play art: the site's engine (skGeo + skOffFilm.card).`;
}

(async function boot() {
  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '600 40px "Barlow Condensed"', '500 40px Barlow', '600 40px Barlow', '700 100px Oswald',
    '400 100px Graduate', '400 100px Yellowtail', '400 100px "Bowlby One"', '400 40px "Permanent Marker"', '400 20px "Mrs Saint Delafield"', '900 40px Archivo'].map(f => document.fonts.load(f).catch(() => {})));
  const file = (await (await fetch(LIB + 'teams.json')).json());
  const raw = TK === 'rams' ? { name: 'Rams', city: 'Los Angeles', short: 'LAR', league: 'NFL', logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', pennantLogo: 'tone' } : TK === '49ers' ? { name: '49ers', city: 'San Francisco', short: 'SF', league: 'NFL', logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', pennantLogo: 'tone' } : file[TK];
  const t = await ground.prep(raw, TEAM.base);
  const I0 = await ideaOf(t);
  bar(I0);
  const opts = Object.assign(I0.opts, { static: STATIC, at: Q.get('t') != null ? +Q.get('t') : null });
  const st = window.st = await GroundStage.create($('#gl'), opts);
  attachPins(st);
  /* hover lift rides on top of the stage's own pose */
  const pose0 = st.pose.bind(st); st.pose = (tt, dr) => { pose0(tt, dr); enterPose(st, tt, I0); for (const P of st.props) if (P.hover != null) { P.lift_ = lerp(P.lift_ || 0, P.hover, .35); P.grp.position.y += P.lift_; if (Math.abs(P.lift_ - P.hover) > .01) st.dirty = true; } };
  I0.sheet0 = I0.sheet; I0.sheet = () => I0.sheet0(st);
  buildRail(I0); buildHots(st, I0.H);
  document.querySelectorAll('#count .ct-b').forEach(b => b.onclick = () => open(+b.dataset.go < 0 ? 'back' : 'start'));
  if (EMBED && window.PhenomSteps) PhenomSteps.mount($('#count'), 'install/' + secNum, GO);
  /* the clock: the stage's own (Replay, the scrubber and ?t= all set it), the hero redraws from it */
  const loop = () => { const T = st.clock(); if (I0.anim(STATIC ? 99 : T, st) || (!STATIC && T < I0.dur + .3)) st.dirty = true;
    if (!STATIC && st.o.at == null) { $('#t').value = Math.round(clamp(T / I0.dur, 0, 1) * 1000); $('#tv').textContent = T >= I0.dur ? 'done' : T.toFixed(1) + ' s'; }
    requestAnimationFrame(loop); };
  I0.anim(STATIC ? 99 : st.clock(), st); if (STATIC) { st.frame(); st.frame(); }
  requestAnimationFrame(loop);
  $('#replay').onclick = () => { st.o.at = null; st.replay(); };
  $('#t').oninput = e => { st.o.at = +e.target.value / 1000 * I0.dur; st.dirty = true; $('#tv').textContent = st.o.at.toFixed(1) + ' s'; };
  $('#dl').onclick = async () => {
    const out = GroundStage.U.canvas(1920, 1080), x = out.getContext('2d'); x.drawImage(st.still(), 0, 0);
    const ui = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, filter: n => !(n.id === 'gl' || (n.classList && n.classList.contains('loadmsg'))) });
    x.drawImage(ui, 0, 0); const blob = await new Promise(r => out.toBlob(r, 'image/png')), NAME = `section-r3-${V}-${TK}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  };
  if (STATIC) stage.classList.add('static');
  stage.classList.remove('loading'); window.__ready = true;
})().catch(e => { console.error(e); document.querySelector('.loadmsg').textContent = 'Error: ' + e.message; });

function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();
