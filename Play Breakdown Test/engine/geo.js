/* cut from scheme-database/scheme.js by src/build-data.py, unchanged: DEF_TOKENS, keyMen, defPick, adjustGeo, fieldPlays.
   skGeo(SC, GEO, FORMS) takes the scheme, the card geometry by slug and the position tiles, wrapped so the scheme SC
   never meets sk-cards.js SC (its scale); slug and optionRoute come from sk-cards.js. */
window.skGeo = function (SC, GEO, FORMS) {
const DEF_TOKENS = {
  deep: (m) => !!m.zone && m.zk === 'deep',
  hook: (m) => !!m.zone && (m.zk === 'hook' || m.zk === 'curl'),
  flat: (m) => !!m.zone && (m.zk === 'flat' || m.zk === 'seam' || m.zk === 'curlflat'),
  zone: (m) => !!m.zone, rush: (m) => !!m.rush, man: (m) => m.man !== undefined,
};
function keyMen(g) { if (!g || g._keyed) return g;
  g.men.filter((m) => !m.b && !m.qb).sort((a, b) => a.x - b.x).forEach((m, i) => { m._k = 'e' + i; });
  /* a blocker who is not a lineman (a blocking tight end, a receiver kept in) is k0.. so an adjustment can hand him a route and a read can light him */
  g.men.filter((m) => m.b && !m.qb && (Math.abs(m.x) > 3.6 || m.y < -2.6)).sort((a, b) => a.x - b.x).forEach((m, i) => { m._k = 'k' + i; });
  const q = g.men.find((m) => m.qb); if (q) q._k = 'qb'; g._keyed = true; return g; }
function defPick(g, t) {
  if (DEF_TOKENS[t]) return g.men.filter(DEF_TOKENS[t]);
  if (t === 'mid') { const cov = g.men.filter((m) => m.zone || m.man !== undefined); return cov.length ? [cov.reduce((a, b) => Math.abs(b.x) < Math.abs(a.x) ? b : a)] : []; }
  if (t === 'wide') { const out = []; for (const s of [-1, 1]) { const side = g.men.filter((m) => (m.zone || m.man !== undefined) && Math.sign(m.x || s) === s); if (side.length) out.push(side.reduce((a, b) => Math.abs(b.x) > Math.abs(a.x) ? b : a)); } return out; }
  return [];
}
function adjustGeo(g, ops) {
  keyMen(g);
  const c = { men: g.men.map((m) => Object.assign({}, m, { pts: m.pts ? m.pts.map((p) => p.slice()) : m.pts, zone: m.zone ? m.zone.slice() : m.zone })), _keyed: true, _flip: false, def: g.def };
  for (const op of ops || []) { if (!op) continue;
    if (op.zone) { const kinds = [].concat(op.zone.kind); for (const m of c.men) { if (m.zone && kinds.some((k) => DEF_TOKENS[k] && DEF_TOKENS[k](m))) m.zone[1] += op.zone.dy; } continue; }
    if (op.align) { for (const m of defPick(c, op.align.who)) { const dy = op.align.y - m.y; m.y = op.align.y; if (m.zone) m.zone[1] -= dy; } continue; }
    if (op.flip) { c._flip = !c._flip; c.men.forEach((m) => { m.x = -m.x; if (m.pts) m.pts = m.pts.map(([dx, dy]) => [-dx, dy]); if (m.mpath) m.mpath = m.mpath.map(([x, y]) => [-x, y]); }); continue; }
    const m = c.men.find((x) => x._k === op.man); if (!m) continue;
    /* a man's zone corrected (Mike SS 3 Seam's strong safety is a seam flat, 2026-10-12) */
    if (op.job) { m.zj = op.job.zj; m.zk = op.job.zk || m.zk; if (op.job.zone) m.zone = op.job.zone.slice(); }
    if (op.mirror) { m.x = -m.x; if (m.pts) m.pts = m.pts.map(([dx, dy]) => [-dx, dy]); }
    if (op.mirrorPts && m.pts) m.pts = m.pts.map(([dx, dy]) => [-dx, dy]);
    /* a man moved to a spot on the field (a walked down safety, 2026-09-28) */
    if (op.at) { m.x = c._flip ? -op.at[0] : op.at[0]; m.y = op.at[1]; delete m.from; delete m.mv; }
    /* where he walked down from (a dotted walk before the snap) and a man made a rusher (2026-09-28) */
    if (op.from) { m.from = c._flip ? [-op.from[0], op.from[1]] : op.from.slice(); m.mv = op.mv || 'creep'; }
    if (op.rush) { m.rush = 1; m.fam = 'rush'; if (!m.lb || m.lb === 'Assignment') m.lb = 'Blitz'; delete m.zone; delete m.zk; delete m.zj; }
    if (op.route) { m.pts = op.route.map((p) => p.slice()); if (c._flip) m.pts = m.pts.map(([dx, dy]) => [-dx, dy]); m._blk = false; delete m.b; delete m.bk; delete m.opt; delete m.stem; delete m.dd; }   /* a handed route replaces an option route (his note 2026-09-21: a drag is a drag) */
    if (op.block) { m.pts = null; m._blk = true; m.b = 1; }
    /* motion: the path he takes before the snap, absolute field spots; his route starts at its end */
    if (op.mpath) { m.mpath = op.mpath.map((p) => p.slice()); if (c._flip) m.mpath = m.mpath.map(([x, y]) => [-x, y]); m.mot = 1; }
    /* an option route forks from its own stem, so his stored path goes */
    if (op.opt) { m.opt = op.opt; if (op.stem) m.stem = op.stem; if (op.dd) m.dd = c._flip ? -op.dd : op.dd; m.pts = null; delete m.b; delete m.bk; m._blk = false; }
  }
  return c;
}
function fieldPlays(ids, extra) {
  const r1 = (n) => Math.round(n * 10) / 10, out = {};
  for (const p of SC.plays.concat(extra || [])) { if (!ids.has(p.id) || !p.slug || !GEO[p.slug]) continue;
    const g = adjustGeo(GEO[p.slug], [].concat(p.fix || [], p.adjustOps || []).filter(Boolean));
    /* the game's position names from the formation tile (QB, RB, WR, TE, the line named by width), matched by where he lines up */
    const tile = (FORMS && p.libFamily && p.libSet && FORMS[slug(p.libFamily) + '__' + slug(p.libSet)]) || [];
    if (g.def) { out[p.id] = { id: p.id, def: 1, name: p.name, type: p.type || '', subtype: p.subtype || '', reads: (p.reads || []).map((r) => (r.at || []).filter((x) => typeof x === 'string')), readNames: (p.reads || []).map((r) => r.label || ''), men: g.men.map((m, i) => {
        const o = { k: 's' + i, i, x: r1(m.x), y: r1(m.y), pos: (tile[i] && tile[i].p) || '', fam: m.fam || '', lb: m.lb || '', zj: m.zj || '', zk: m.zk || '' };
        if (m.from) { o.from = [r1(m.x + m.from[0]), r1(m.y + m.from[1])]; o.mv = m.mv || ''; }
        if (m.rush) o.rush = [[o.x, o.y]].concat((m.pts && m.pts.length ? m.pts : [[m.x > 0 ? -1.1 : 1.1, -3]]).map(([dx, dy]) => [r1(m.x + dx), r1(m.y + dy)]));
        else if (m.zone) o.zone = [r1(m.x + m.zone[0]), r1(m.y + m.zone[1]), m.zone[2], m.zone[3]];
        else if (m.man != null) o.man = m.man;
        return o; }) }; continue; }
    const olx = g.men.filter((m) => m.b && Math.abs(m.x) <= 3.6 && m.y >= -2.6).map((m) => m.x).sort((a, b) => a - b), OLN = ['LT', 'LG', 'C', 'RG', 'RT'];
    const posOf = (m) => { if (m.qb) return 'QB'; if (m.b && Math.abs(m.x) <= 3.6 && m.y >= -2.6) return OLN[olx.indexOf(m.x)] || 'OL'; let best = null, bd = 2.5; for (const t of tile) { const d = Math.hypot((g._flip ? -t.x : t.x) - m.x, t.y - m.y);   /* a flipped play matches the mirrored tile */ if (d < bd) { bd = d; best = t; } } return best && best.p && best.p !== 'OL' ? best.p : (m.b ? 'TE' : 'WR'); };
    out[p.id] = { name: p.name, type: p.type || '', subtype: p.subtype || '', reads: (p.reads || []).map((r) => (r.at || []).filter((x) => typeof x === 'string')), readNames: (p.reads || []).map((r) => r.label || ''), bscheme: p.bscheme || null, runSide: p.runSide || null, men: g.men.map((m) => {
      const sx = m.mpath && m.mpath.length ? m.mpath[m.mpath.length - 1][0] : m.x, sy = m.mpath && m.mpath.length ? m.mpath[m.mpath.length - 1][1] : m.y;
      const role = m.qb ? 'qb' : (m.b && Math.abs(m.x) <= 3.6 && m.y >= -2.6) ? 'ol' : m.b ? 'blk' : 'skill';
      const abs = (pl) => [[r1(sx), r1(sy)]].concat((pl || []).map(([dx, dy]) => [r1(sx + dx), r1(sy + dy)]));
      const o = { k: m._k || role, role, x: r1(m.x), y: r1(m.y), pos: posOf(m) };
      /* the game's blocking cues travel with the man: run or pass block, the lead path, the technique (lead through the hole, stalk, kickout), a pull, the ball carrier */
      if (m.b) { o.bk = m.bk || 'r'; if (m.tech) o.tech = m.tech; if (m.pull) o.pull = 1; if (Array.isArray(m.rel) && m.rel.length) o.rel = m.rel.map(([dx, dy]) => [r1(sx + dx), r1(sy + dy)]); }
      if (m.c) o.c = 1;
      if (m.mpath && m.mpath.length) o.mot = [[r1(m.x), r1(m.y)]].concat(m.mpath.map(([x, y]) => [r1(x), r1(y)]));
      let opt = null; if (m.opt && typeof optionRoute === 'function') { try { opt = optionRoute(Object.assign({}, m, { x: sx, y: sy })); } catch (e) { opt = null; } }
      if (opt && opt.main) { o.r = abs(opt.main); const tip = [r1(sx + opt.tip[0]), r1(sy + opt.tip[1])]; o.alts = (opt.alts || []).filter(Boolean).map((a) => [tip].concat(a.map(([dx, dy]) => [r1(sx + dx), r1(sy + dy)]))); o.tip = tip; o.opt = m.opt; }
      else if (m.pts && m.pts.length && !m.b) o.r = abs(m.pts);
      return o; }) }; }
  return out;
}
return { fieldPlays, adjustGeo, keyMen };
};
