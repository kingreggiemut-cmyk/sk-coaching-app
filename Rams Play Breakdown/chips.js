/* chips.js: the players on the play screen, round 3 (2026-12-06). His notes on round 2: the name plates are the only
   chip he likes; take the general art direction of our Varsity Card (kits/kr-ui/cards-r3, binder-r4/varsity.js) into
   it, and give the offense and the defense different SHAPES so the two sides split at a glance. Every player still
   shows its POSITION in words (QB, RB, WR, TE, LT, LG, C, RG, RT; DE, DT, LB, NB, CB, S).

     import * as Chips from './chips.js';
     Chips.world({ field: '#284732', shadow: '#3A2414', loop: '#FFF4D6' });   // the field it sits on (once)
     const c = Chips.make(design, side, pos, team);   // design 'v' | 'b', side 'o' | 'd', pos 'QB', team spec
     c.set({ lit, faded, key, keyP, carrier });        // states, each 0..1 (carrier true/false, keyP = loop drawn so far)
     Chips.place(c, X, Y, P);                          // per frame: yard position and the field's projector P(X, Y)
     Chips.draw(g, chips, P);                          // per frame: shadows, marker loops, then the chips far to near

     V  varsity plates    the Varsity Card made small. OFFENSE: an arched top card (a helmet dome), the team ink panel
                          with the card's sunburst, a pearl holo frame, the position on the card's torn cream name
                          tape in team ink. Stands on a round base. DEFENSE: a cut corner plate (the card's OVR badge),
                          a brushed silver bevel frame, a bone panel, the position on a graphite tape in bone ink.
                          Stands on a hexagon base. Shape, frame, panel and tape all flip between the two sides.
     B  name plates r2    round 2's folded place card, kept for the side by side.

   SIZE: drawn at the field's scale (px per yard) but never under a floor that keeps the position word at 28 px or
   more on the 1920 x 1080 stage. THE LINE AND THE QB: chips are drawn far to near; when a nearer chip would cover a
   farther chip's word, the farther chip rises on a folded card easel until its word clears (smooth, never jumps).
   STATES: lit = the frame turns gold foil and the chip lifts (shadow grows); key defender = the hand drawn marker
   loop on the field; ball carrier = a paper football tucked on the chip; faded = the ink sinks toward the field.
   PAPER: every face printed with paperkit-2d printCard (cut layers with a lip and a short shadow, the cut edge, the
   paper's fibre), then a card edge, a contact shadow and a cast shadow from the one lamp (upper left). */
import * as P2 from './lib/papercraft/paperkit-2d.js';

export const DESIGNS = { b: 'Name plates', v: 'Varsity plates' };
export const BUILT = {
  v: 'V varsity plates: the Varsity Card v4 art direction (kits/kr-ui/cards-r3): offense an arched card in team ink with the sunburst, a pearl holo frame and the torn cream name tape; defense a cut corner plate (the OVR badge) with a silver bevel, bone panel and graphite tape; round base for the offense, hexagon for the defense; the position in Anton, 28 px or more; risen chips stand on a folded card easel',
  b: 'name plates: offense always a white folded card with the team stripe and the position in team ink on a round base; defense always a charcoal card with cut top corners, a silver band and the position in white on a hexagon base; Barlow Condensed 800, 28 px or more' };
const GOLD = '#FCCF00';
const PPY = 84;                     // sprite print resolution, px per yard (drawn down to about 28 on the stage)
const FLOOR_PX = 28.5;              // the smallest px per yard a chip is drawn at (keeps the word at 28 px or more)
const W = { o: { card: null, text: '#F7F1E3' }, d: { card: '#EFEAE0', trim: '#3B4652', text: '#26303A' } };
let WORLD = { field: '#284732', shadow: '#3A2414', loop: '#FFF4D6' };
let sheet = null;
const cache = new Map();

export function world(o) { WORLD = Object.assign({}, WORLD, o); cache.clear(); }

/* ---------- colour ---------- */
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const rgb = h => P2.toRGB(h), hex = a => P2.toHex(a);
const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
/* faded: the ink drains and sinks toward the field ink it sits on */
const sink = c => { const [r, g, b] = rgb(c), l = .3 * r + .59 * g + .11 * b, f = rgb(WORLD.field); return hex([r, g, b].map((v, i) => (v + (l - v) * .5) * .72 + f[i] * .28)); };
function inks(side, team, v) {
  let p = side === 'o'
    ? { card: team.primary, trim: team.secondary, text: W.o.text, edge: team.secondary, border: '#F6F1E6' }
    : { card: W.d.card, trim: W.d.trim, text: W.d.text, edge: W.d.trim, border: '#F6F1E6' };
  if (side === 'o' && lum(p.trim) < .05) p.trim = '#F6F1E6';
  if (v === 'l') p = Object.assign({}, p, { border: GOLD, trim: GOLD });
  if (v === 'f') p = Object.fromEntries(Object.entries(p).map(([k, c]) => [k, k === 'text' ? P2.mix(c, side === 'o' ? '#DCD6C8' : '#1c2620', .35) : sink(c)]));   // the word stays readable
  return p;
}

/* ---------- the cuts, in yards, base on y = 0, centred on x ---------- */
const arcPts = (cx, cy, rx, ry, a0, a1, n) => { const o = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; o.push([cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]); } return o; };
const grow = (pts, d, cy) => pts.map(([x, y]) => { const k = 1 - d / .78; return [x * k, (y - cy) * k + cy]; });
const SHAPE = {
  /* B (round 2): a place card */
  b: { outer: [[-.72, 0], [.72, 0], [.72, 1.24], [-.72, 1.24]], w: 1.44, h: 1.24, text: [0, .5], fs: 1.0 },
  /* B defense: the same plate with its top corners cut hard, so the two sides split by shape too */
  bd: { outer: [[-.72, 0], [.72, 0], [.72, .92], [.42, 1.24], [-.42, 1.24], [-.72, .92]], w: 1.44, h: 1.24, text: [0, .5], fs: 1.0 },
  /* V offense: an arched top card, a helmet dome over straight sides */
  vo: (() => { const outer = [[-.76, 0], [.76, 0], [.76, .9], ...arcPts(0, .9, .76, .62, 0, Math.PI, 28).slice(1, -1), [-.76, .9]];
    return { outer, w: 1.52, h: 1.52, text: [0, .5], fs: 1.0, cy: .76 }; })(),
  /* V defense: a cut corner plate (the Varsity Card's OVR badge), the corners clipped hard */
  vd: (() => { const w = .78, h = 1.5, c = .3; const outer = [[-w + c, 0], [w - c, 0], [w, c], [w, h - c], [w - c, h], [-w + c, h], [-w, h - c], [-w, c]];
    return { outer, w: 1.56, h: 1.5, text: [0, .5], fs: 1.0, cy: .75 }; })(),
};
const shapeOf = (design, side) => design === 'v' ? SHAPE[side === 'o' ? 'vo' : 'vd'] : side === 'd' ? SHAPE.bd : SHAPE.b;
const TILT = { v: 1, b: 1 };            // C lies back toward the field: drawn a little squat

/* ---------- printing one face (papercraft printCard) ---------- */
function wordAt(g, txt, x, y, fs, font, fill, stroke, sw) {
  /* the print's y runs up: flip for the text, and squeeze a word that is too wide rather than shrink it */
  g.save(); g.translate(x, y); g.scale(1, -1); g.font = font.replace('$', fs); g.textAlign = 'center'; g.textBaseline = 'middle';
  const w = g.measureText(txt).width, maxW = 1.08; if (w > maxW) g.scale(maxW / w, 1);
  if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw; g.strokeStyle = stroke; g.strokeText(txt, 0, fs * .04); }
  g.fillStyle = fill; g.fillText(txt, 0, fs * .04); g.restore();
}
const PEARL = ['#F4F1EA', '#D9E9EE', '#EFE0EA', '#F3EBD2', '#DDEFE6', '#F4F1EA'];
const SILVER = ['#F3F3F1', '#A9ADB2', '#E4E6E8', '#8E949B', '#D7DADD'];
/* the torn tape: straight ends, the long edges torn (a seeded jitter), laid a hair off level */
function tapePts(x0, x1, y0, y1, seed, rot) {
  let s = seed * 7919 + 3; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const top = [], bot = [], n = 14;
  for (let i = 0; i <= n; i++) { const x = x0 + (x1 - x0) * i / n; top.push([x, y1 + (r() - .5) * .07]); bot.push([x, y0 + (r() - .5) * .07]); }
  const pts = [...bot, ...top.reverse()], cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, c = Math.cos(rot), sn = Math.sin(rot);
  return pts.map(([x, y]) => [cx + (x - cx) * c - (y - cy) * sn, cy + (x - cx) * sn + (y - cy) * c]);
}
function printFace(design, side, pos, team, v) {
  const S = shapeOf(design, side), p = inks(side, team, v), o = side === 'o';
  const lay = { depth: .22 };
  const seed = pos.charCodeAt(0) * 3 + pos.length * 7 + (o ? 1 : 2);
  const paint = P => {
    if (design === 'v') {
      const g = P.g, lit = v === 'l', fad = v === 'f', ink = c => fad ? sink(c) : c;
      /* 1. the frame: pearl holo (offense) or brushed silver (defense); gold foil when lit */
      const tc = p.card, stops = lit ? ['#FFE680', '#E8B400', '#FFF3B0', '#C99700', '#FFE680'] : o ? [P2.shade(tc, .25), tc, P2.shade(tc, -.3), tc, P2.shade(tc, .15)] : SILVER;
      const gr = g.createLinearGradient(-.8, 0, .8, 1.5); stops.forEach((c, i) => gr.addColorStop(i / (stops.length - 1), ink(c)));
      g.fillStyle = gr; g.fillRect(-1, -1, 2, 3);
      /* 2. the panel: team ink with the card's sunburst (offense), bone card (defense) */
      /* the card's pearl holo hairline inside the team frame (offense) */
      if (o) { const hair = grow(S.outer, .1, S.cy), hg = g.createLinearGradient(-.8, 0, .8, 1.5); PEARL.forEach((c, i) => hg.addColorStop(i / (PEARL.length - 1), ink(lit ? '#FFF3B0' : c))); P.layer(gg => { P2.tracePath(gg, hair); gg.fill(); }, ink(lit ? '#FFF3B0' : '#F1EEE6'), { depth: .12 }); P.draw(gg => { gg.save(); gg.globalAlpha = .7; P2.tracePath(gg, hair); gg.fillStyle = hg; gg.fill(); gg.restore(); }); }
      const inner = grow(S.outer, o ? .15 : .11, S.cy), panel = o ? ink(P2.shade(p.card, -.08)) : ink('#EFEAE0');
      P.layer(gg => { P2.tracePath(gg, inner); gg.fill(); }, panel, { depth: .18 });
      P.draw(gg => { gg.save(); P2.tracePath(gg, inner); gg.clip();
        if (o) { gg.fillStyle = P2.rgba('#ffffff', fad ? .05 : .1); for (let i = 0; i < 18; i += 2) { const a0 = i / 18 * Math.PI * 2, a1 = (i + 1) / 18 * Math.PI * 2; gg.beginPath(); gg.moveTo(0, .95); gg.lineTo(Math.cos(a0) * 3, .95 + Math.sin(a0) * 3); gg.lineTo(Math.cos(a1) * 3, .95 + Math.sin(a1) * 3); gg.closePath(); gg.fill(); } }
        else { gg.strokeStyle = P2.rgba('#3B4652', .16); gg.lineWidth = .03; for (let y = .12; y < 1.5; y += .1) { gg.beginPath(); gg.moveTo(-1, y); gg.lineTo(1, y); gg.stroke(); } }
        gg.restore(); });
      /* 3. the name tape across the middle: torn cream with team ink (offense), torn graphite with bone ink (defense) */
      const ty = o ? .6 : .72, tape = tapePts(-.63, .63, ty - .41, ty + .41, seed, o ? -.05 : .04), tapeC = o ? ink('#F4ECDC') : ink('#2C333B');
      P.layer(gg => { P2.tracePath(gg, tape); gg.fill(); }, tapeC, { depth: .3 });
      const word = o ? (lit ? '#7A5A00' : ink(lum(p.card) < .02 ? P2.mix(p.card, '#3a6ab0', .25) : p.card)) : ink(lit ? '#FFE680' : '#F4EEE1');
      P.draw(gg => { gg.save(); gg.translate(0, ty); gg.rotate(o ? -.05 : .04); gg.translate(0, -ty); wordAt(gg, pos, 0, ty, 1.0, '400 $px Anton', word, null, 0); gg.restore(); });
    } else {
      /* OFFENSE: always a white card, the team stripe on top, the position in team ink.
         DEFENSE: always a charcoal card with cut corners, a thin silver band, the position in white. */
      const lit = v === 'l', fad = v === 'f', ink = c => fad ? sink(c) : c;
      if (o) {
        P.fill(ink('#F6F2E8'));
        P.layer(g => g.fillRect(-.72, 1.0, 1.44, .24), ink(lit ? GOLD : team.primary), lay);
        P.layer(g => g.fillRect(-.72, .96, 1.44, .05), ink(lit ? GOLD : (lum(team.secondary) > .05 ? team.secondary : '#C9CDD2')), { depth: .12 });
        const w0 = lum(team.primary) < .015 ? P2.mix(team.primary, '#2f5f9e', .18) : team.primary;
        P.draw(g => wordAt(g, pos, S.text[0], S.text[1], S.fs, '800 $px "Barlow Condensed"', fad ? P2.mix(ink(w0), '#5a5248', .2) : w0, null, 0));
      } else {
        P.fill(ink('#2A2D31'));
        P.layer(g => { g.beginPath(); g.moveTo(-.72, .9); g.lineTo(-.46, 1.17); g.lineTo(.46, 1.17); g.lineTo(.72, .9); g.lineTo(.72, .96); g.lineTo(-.72, .96); g.closePath(); g.fill(); }, ink(lit ? GOLD : '#B9BEC4'), { depth: .12 });
        P.draw(g => wordAt(g, pos, S.text[0], S.text[1], S.fs, '800 $px "Barlow Condensed"', fad ? '#C9C4BA' : '#F6F2E8', null, 0));
      }
    }
    P.innerShade('#2a1608', { alpha: .22, blurPx: 6 });
    P.rim({ width: .035, light: [-.55, .83] });
  };
  return P2.printCard(S.outer, { pxPerUnit: PPY, sheet, seed, paint });
}
/* the card's edge (its thickness) and its blurred cast shadow, made once per print from its silhouette */
function silhouette(c, col, blur = 0) {
  const pad = blur * 3, out = document.createElement('canvas'); out.width = c.width + pad * 2; out.height = c.height + pad * 2;
  const g = out.getContext('2d'); if (blur) g.filter = `blur(${blur}px)`; g.drawImage(c, pad, pad); g.filter = 'none';
  g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, out.width, out.height); out.pad = pad; return out;
}
function sprite(design, side, pos, team, v) {
  const key = [design, side, pos, team.key, v].join('|');
  let s = cache.get(key); if (s) return s;
  if (!sheet) sheet = P2.paperSheet({ size: 256, color: '#f5eedf', seed: 5, fibres: 1.1, mottle: .05 });
  const pr = printFace(design, side, pos, team, v), p = inks(side, team, v);
  s = { face: pr.canvas, box: pr.box, edge: silhouette(pr.canvas, P2.shade(design === 'b' ? (side === 'o' ? '#d8cfbd' : '#2A2D31') : side === 'o' ? p.card : '#8E949B', -.5)), shadow: silhouette(pr.canvas, WORLD.shadow, 6), S: shapeOf(design, side) };
  cache.set(key, s); return s;
}
let ballSprite = null;
function football() {
  if (ballSprite) return ballSprite;
  const pts = []; for (let i = 0; i < 40; i++) { const a = i / 40 * Math.PI * 2; pts.push([Math.cos(a) * .34, .21 + Math.sin(a) * .21 * (1 - .3 * Math.pow(Math.cos(a), 6))]); }
  const pr = P2.printCard(pts, { pxPerUnit: PPY, sheet, seed: 9, paint: P => { P.fill('#8A4A22'); P.layer(g => { g.beginPath(); g.ellipse(-.03, .25, .26, .12, 0, 0, 7); g.fill(); }, '#A65E2C', { depth: .2 });
    P.draw(g => { g.strokeStyle = '#F6F0E2'; g.lineWidth = .04; g.beginPath(); g.moveTo(-.12, .22); g.lineTo(.12, .22); g.stroke(); for (let k = -2; k <= 2; k++) { g.beginPath(); g.moveTo(k * .05, .17); g.lineTo(k * .05, .27); g.stroke(); } });
    P.rim({ width: .03 }); } });
  return (ballSprite = { face: pr.canvas, edge: silhouette(pr.canvas, '#3a1c0c') });
}

/* print every face a set of chips can show (plain, lit, faded) ahead of time, a few per idle moment: a face printed the
   first time it shows (a player lit at the snap) cost a 50 ms frame (2026-12-07) */
export function warm(chips) {
  const todo = []; for (const c of chips) for (const v of ['n', 'l', 'f']) { const key = [c.design, c.side, c.pos, c.team.key, v].join('|'); if (!cache.has(key) && !todo.some(t => t.key === key)) todo.push({ key, c, v }); }
  todo.push(null);   // the ball
  const idle = window.requestIdleCallback || (f => setTimeout(() => f({ timeRemaining: () => 8 }), 40));
  const run = dl => { while (todo.length && dl.timeRemaining() > 6) { const t = todo.shift(); if (t) sprite(t.c.design, t.c.side, t.c.pos, t.c.team, t.v); else football(); } if (todo.length) idle(run); };
  idle(run);
}

/* ---------- the interface ---------- */
export function make(design, side, pos, team) {
  const c = { design, side, pos, team, st: { lit: 0, faded: 0, key: 0, keyP: 0, carrier: false, seed: 1 }, X: 0, Y: 0, x: 0, y: 0, k: 28 };
  c.set = o => { Object.assign(c.st, o); return c; };
  return c;
}
export function place(c, X, Y, P) { const p = P(X, Y); c.X = X; c.Y = Y; c.x = p[0]; c.y = p[1]; c.k = Math.max(p[2], FLOOR_PX); return c; }
/* the size a chip is drawn at, in px: width, height */
const dims = c => { const S = shapeOf(c.design, c.side); return [S.w * c.k, S.h * c.k * TILT[c.design]]; };

/* the marker loop round the key defender: drawn by hand on the field, one pass that overruns its start */
function loop(g, P, X, Y, prog, seed, scale = 1) {
  if (prog <= 0) return; let s = seed * 9973 + 7; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const rx = (1.45 + r() * .12) * scale, ry = (1.15 + r() * .1) * scale, a0 = -2.2 + r() * .4, span = Math.PI * 2 + .55, ph = r() * 6, n = 64, upto = Math.max(2, Math.round(n * prog));
  const pts = []; for (let i = 0; i <= upto; i++) { const t = i / n, a = a0 + span * t, w = 1 + .06 * Math.sin(a * 3 + ph) + .05 * t; pts.push(P(X + Math.cos(a) * rx * w, Y + .15 + Math.sin(a) * ry * w)); }
  const k = pts[0][2];
  g.save(); g.lineCap = 'round'; g.lineJoin = 'round';
  const line = (dx, dy, col, w) => { g.strokeStyle = col; g.lineWidth = w; g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0] + dx, p[1] + dy) : g.moveTo(p[0] + dx, p[1] + dy)); g.stroke(); };
  line(2, 3, 'rgba(18,10,4,.45)', k * .2); line(0, 0, WORLD.loop, k * .17); g.globalAlpha = .5; line(-1, -1, 'rgba(255,255,255,.8)', k * .06);
  g.restore();
}

export function draw(g, chips, P) {
  /* 1. lift: far chips rise until their word clears any nearer chip that would cover it */
  const order = chips.slice().sort((a, b) => b.y - a.y);           // near first
  for (const c of order) c.rise = 0;
  for (let i = 0; i < order.length; i++) {
    const c = order[i], [w, h] = dims(c); let rise = 0;
    for (let j = 0; j < i; j++) {
      const n = order[j], [wn, hn] = dims(n); if (n.y <= c.y) continue;
      const hx = clamp(((w + wn) / 2 - Math.abs(c.x - n.x)) / (w * .35), 0, 1); if (!hx) continue;
      const topN = n.y - hn - n.rise - n.st.lit * 7, wordBottom = c.y - h * .14;
      rise = Math.max(rise, (wordBottom - topN + 3) * hx);
    }
    c.rise = clamp(rise, 0, h * 1.2);
  }
  /* 2. the marker loops, on the field under everything */
  for (const c of chips) if (c.st.key && c.st.keyP > 0) loop(g, P, c.X, c.Y, c.st.keyP, c.st.seed || 1, c.k / 28);
  /* 3. far to near: contact shadow, cast shadow, the post, the edge, the face, the ball */
  g.save(); g.imageSmoothingQuality = 'high';
  for (const c of order.slice().reverse()) {
    const { st } = c, v = st.faded > .5 ? 'f' : st.lit > .5 ? 'l' : 'n', sp = sprite(c.design, c.side, c.pos, c.team, v);
    const [w, h] = dims(c), lift = c.rise + st.lit * 7;
    const sx = c.x - w / 2, top = c.y - h - lift, thick = Math.max(2, c.k * (c.design === 'v' ? .09 : .07));
    /* the contact shadow under the chip: tight when it sits on the field, wider and softer as it lifts */
    const spread = 1 + lift / 30, sa = .42 / spread;
    const gr = g.createRadialGradient(c.x + 4, c.y + 2, 1, c.x + 4, c.y + 2, w * .55 * spread);
    gr.addColorStop(0, `rgba(30,16,6,${sa})`); gr.addColorStop(1, 'rgba(30,16,6,0)');
    g.save(); g.translate(c.x + 4, c.y + 2); g.scale(1, .38); g.translate(-c.x - 4, -c.y - 2); g.fillStyle = gr; g.beginPath(); g.arc(c.x + 4, c.y + 2, w * .55 * spread, 0, 7); g.fill(); g.restore();
    /* B: the printed base disc on the field, a ring in team ink (gold when lit) */
    baseDisc(g, P, c, v);
    /* the cast shadow of an upright card: laid on the field, down and to the right of the lamp */
    { g.save(); g.globalAlpha = .32 * (1 - st.faded * .4); g.translate(c.x, c.y);
      const pad = sp.shadow.pad * w / sp.face.width;
      g.transform(1, 0, -.9, -.34, 0, 0); g.drawImage(sp.shadow, -w / 2 - pad, -h - lift - pad, w + pad * 2, h + pad * 2); g.restore(); }
    /* the easel a risen chip stands on: a folded card strut, wide at the foot, the fold catching the lamp */
    if (lift > 2) { const top0 = c.y - lift - 2, wt = w * .3, wb = w * .44, col = c.side === 'o' ? c.team.primary : '#3A3E43';
      const ink = v === 'f' ? sink(col) : col;
      g.fillStyle = P2.shade(ink, -.45); g.beginPath(); g.moveTo(c.x, top0); g.lineTo(c.x + wt / 2, top0); g.lineTo(c.x + wb / 2, c.y); g.lineTo(c.x, c.y); g.closePath(); g.fill();
      g.fillStyle = P2.shade(ink, -.12); g.beginPath(); g.moveTo(c.x, top0); g.lineTo(c.x - wt / 2, top0); g.lineTo(c.x - wb / 2, c.y); g.lineTo(c.x, c.y); g.closePath(); g.fill();
      g.strokeStyle = 'rgba(255,245,225,.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(c.x, top0); g.lineTo(c.x, c.y); g.stroke(); }
    /* the card's edge, then its printed face */
    g.drawImage(sp.edge, sx + 1, top + thick, w, h);
    g.drawImage(sp.face, sx, top, w, h);
    /* B: the back panel of the folded card, a sliver over the fold */
    if (c.design === 'b' && c.side === 'o') { g.fillStyle = P2.shade(c.side === 'o' ? c.team.primary : '#3B4652', v === 'f' ? -.1 : -.25); g.globalAlpha = v === 'f' ? .5 : 1; g.fillRect(sx + 2, top - Math.max(2, c.k * .09), w - 4, Math.max(2, c.k * .09)); g.globalAlpha = 1; }
    /* the ball carrier: a paper football tucked on the right side of the chip */
    if (st.carrier) { const b = football(), bw = c.k * .78, bh = bw * b.face.height / b.face.width, bx = c.x + w * .5, by = top + h * .86;   // tucked under the word, at the chip's lower corner
      g.save(); g.translate(bx, by); g.rotate(-.45); g.drawImage(b.edge, -bw / 2 + 1, -bh / 2 + 2, bw, bh); g.drawImage(b.face, -bw / 2, -bh / 2, bw, bh); g.restore(); }
  }
  g.restore();
}
function baseDisc(g, P, c, v) {
  const ring = v === 'l' ? GOLD : c.side === 'o' ? c.team.primary : '#1E2124', inner = c.side === 'o' ? '#F1EADB' : '#4A4F55';
  const hex = c.side === 'd', n = hex ? 6 : 36, rot = hex ? Math.PI / 6 : 0;
  const ell = (r, dy) => { const pts = []; for (let i = 0; i < n; i++) { const a = rot + i / n * Math.PI * 2; pts.push(P(c.X + Math.cos(a) * r, c.Y + Math.sin(a) * r * .9)); } g.beginPath(); pts.forEach((q, i) => i ? g.lineTo(q[0], q[1] + dy) : g.moveTo(q[0], q[1] + dy)); g.closePath(); };
  const sc = c.k / 28 * (hex ? 1.08 : 1);
  ell(.82 * sc, 3); g.fillStyle = P2.shade(ring, -.5); g.fill();
  ell(.82 * sc, 0); g.fillStyle = v === 'f' ? sink(ring) : ring; g.fill();
  ell(.6 * sc, 0); g.fillStyle = v === 'f' ? sink(inner) : inner; g.fill();
}
