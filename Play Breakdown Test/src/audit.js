/* src/audit.js: runs the Play Breakdown Test plays through the real film board engine in node (no Chrome, no WebGL),
   so a play's staging can be checked without a browser (2026-12-07). Loads the same files the page loads, applies the
   same route depth rules (engine/deepen.js), and prints what the field will show.
     node src/audit.js                       every play: one line per read (throw, catch, nearest defender)
     node src/audit.js <play-id>             that play in full: the men and their routes, then every read in detail
     node src/audit.js <play-id> --defense   also every defender's spot at the snap, the moment and the end
   Run python src/build-data.py first after any change to src/plays. */
const vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), ID = process.argv[2], DEF = process.argv.includes('--defense');
const ctx = { console, Math, JSON, Object, Array, Set, Map, Number, String, Date, Promise, setTimeout, clearTimeout };
ctx.window = ctx; ctx.self = ctx; ctx.globalThis = ctx;
const el = () => ({ getContext: () => new Proxy({}, { get: () => () => {} }), style: {}, classList: { add() {}, remove() {}, toggle() {} }, addEventListener() {}, appendChild() {}, setAttribute() {}, querySelector: () => null, querySelectorAll: () => [] });
ctx.document = { createElement: el, getElementById: () => null, querySelector: () => null, querySelectorAll: () => [], addEventListener() {}, body: el(), documentElement: el(), head: el(), fonts: { ready: Promise.resolve() } };
Object.assign(ctx, { addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }), location: { search: '', hash: '' }, requestAnimationFrame: () => 0, devicePixelRatio: 1, innerWidth: 1920, innerHeight: 1080, navigator: { userAgent: '' } });
vm.createContext(ctx);
const html = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const files = ['data.js'].concat([...html.matchAll(/<script src="(engine\/[^"]+)"/g)].map(m => m[1]));
for (const f of files) { try { vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), ctx, { filename: f }); } catch (e) { console.log('LOAD ERROR', f, e.message); } }
const r1 = v => Math.round(v * 10) / 10, pt = p => p ? '(' + r1(p[0]) + ',' + r1(p[1]) + ')' : '-';
const out = vm.runInContext(`(() => {
  const I = window.INSTALL, GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
  const G = skGeo({ plays: I.plays }, GEO, I.FORMS), FP = G.fieldPlays(new Set(I.plays.map(p => p.id)));
  const res = {};
  for (const p of I.plays) { const P0 = skDeepen.deepen(FP[p.id]); const n = (p.reads || []).length, sims = [];
    for (let k = 1; k <= n + 1; k++) { let s = null, err = null; window.__skAssign = null; try { s = skOffFilm.simFor(I.key, p.id, k, P0, I.BLK); } catch (e) { err = e.message; } sims.push({ k, s, err, assign: window.__skAssign }); }
    res[p.id] = { p, P0, sims }; }
  return res; })()`, ctx);
const at = (s, t) => s.frames[Math.max(0, Math.min(s.frames.length - 1, Math.round(t * 30)))];
const near = (s, F, q) => { let best = 99, nm = ''; F.d.forEach((d, i) => { const h = Math.hypot(d[0] - q[0], d[1] - q[1]); if (h < best) { best = h; nm = s.names[i]; } }); return [nm.replace(/#\d+$/, ''), best]; };
function readLine(s, label) {
  if (!s) return label + ' NO SIM';
  let L = label + ' cov ' + (s.cov || s.shellName || '') + ' snap ' + r1(s.snap) + ' moment ' + (s.moment == null ? '-' : r1(s.moment)) + ' end ' + r1(s.end) + ' lit ' + (s.lit || []).join(',') + ' ring ' + (s.ring || []).join('|');
  const thr = s.R.throws && s.R.throws[0];
  if (thr) { const i = s.p.men.findIndex(m => m.k === thr.man); let ct = null;
    for (let j = Math.round(thr.at * 30); j < s.frames.length; j++) { const F = s.frames[j]; if (F.ball && i >= 0 && Math.hypot(F.ball[0] - F.o[i][0], F.ball[1] - F.o[i][1]) < 1.2) { ct = j / 30; break; } }
    const F = at(s, ct || thr.at), q = i >= 0 ? F.o[i] : null, nd = q ? near(s, F, q) : ['', 0];
    L += '\n    throw ' + thr.man + ' at ' + thr.at + (ct ? ' caught ' + r1(ct) + ' at ' + pt(q) : ' NOT CAUGHT') + ' nearest ' + nd[0] + ' ' + r1(nd[1]) + ' yd';
    if (i >= 0) { const tr = []; for (let t = Math.max(0, thr.at - 1.2); t <= (ct || thr.at) + .05; t += .4) tr.push(r1(t) + pt(at(s, t).o[i])); L += '\n    ' + thr.man + ' path ' + tr.join(' '); } }
  if (s.R.hand) { const i = s.p.men.findIndex(m => m.k === s.R.hand.to); L += '\n    hand to ' + s.R.hand.to + ' at ' + s.R.hand.at;
    if (i >= 0) { const tr = []; for (let t = s.R.hand.at; t <= s.end; t += .6) { const F = at(s, t), q = F.o[i], nd = near(s, F, q); tr.push(r1(t) + pt(q) + ' ' + nd[0].slice(0, 10) + ' ' + r1(nd[1])); } L += '\n    carrier ' + tr.join(' | '); } }
  (s.ring || []).forEach(nm => { const i = s.names.findIndex(n => n === nm || n.startsWith(nm + '#')); if (i < 0) { L += '\n    RING NOT FOUND: ' + nm; return; }
    L += '\n    ring ' + nm + ' ' + [s.snap, s.moment == null ? s.snap + 1.5 : s.moment, s.end].map(t => pt(at(s, t).d[i])).join(' > '); });
  if (DEF) { L += '\n    defense (snap > moment > end):'; s.names.forEach((nm, i) => { L += '\n      ' + nm.padEnd(30) + [s.snap, s.moment == null ? s.snap + 1.5 : s.moment, s.end].map(t => pt(at(s, t).d[i])).join(' > '); }); }
  return L;
}
for (const id of Object.keys(out)) {
  if (ID && ID !== id) continue; const { p, P0, sims } = out[id];
  console.log('\n=== ' + p.name + ' (' + id + ', ' + p.formation + ') reads ' + (p.reads || []).length + ' FX ' + (sims[0].s ? sims[0].s.FX : '?'));
  if (ID) P0.men.forEach(m => { if (m.role === 'ol') return;
    console.log('  ' + (m.k + ' ' + m.pos).padEnd(8) + ' at ' + pt(m.r ? m.r[0] : [m.x, m.y]) + (m.mot ? ' motion ' + m.mot.map(pt).join(' ') : '') + (m.opt ? ' option ' + m.opt + ' tip ' + pt(m.tip) : '') + '\n           route ' + (m.r || []).map(pt).join(' ') + (m.alts && m.alts.length ? '\n           alts ' + m.alts.map(a => a.map(pt).join(' ')).join(' / ') : '')); });
  sims.forEach(({ k, s, err, assign }) => console.log((ID && assign && s && s.R.hand ? '  blocks ' + assign.join('  ') + '\n' : '') + '  ' + (err ? (k <= (p.reads || []).length ? 'r' + k : 'full') + ' ERROR ' + err : readLine(s, k <= (p.reads || []).length ? 'r' + k + ' ' + p.reads[k - 1].label + ':' : 'full:'))));
}
