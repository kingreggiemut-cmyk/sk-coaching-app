/* cut from scheme-database/intro-field.js by src/build-data.py, unchanged: plen, along, kindOf, rankOf, isRun, cutAt, catchPart, heatOf. */
(function () {
const lerp = (a, b, t) => a + (b - a) * t;
const plen = (p) => p.reduce((a, q, i) => i ? a + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
function along(pts, d) { let left = d; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i], L = Math.hypot(bx - ax, by - ay); if (left <= L) { const t = L ? left / L : 0; return [ax + (bx - ax) * t, ay + (by - ay) * t]; } left -= L; } return pts[pts.length - 1]; }
  const kindOf = (p) => (p.subtype === 'RPO' ? 'rpo' : p.type === 'Run Game' ? 'run' : 'pass');
  /* where a look attacks, BY THE READS: only the men his reads name are counted, the first read of a call three times, the
     second twice, later reads a little, and only the part of the route where the ball is caught (from the last break on).
     A run is counted along its path. Two yard squares, softened once. */
  const rankOf = (p, m) => { const r = p.reads || [], k = m.role === 'qb' ? 'qb' : m.k; for (let i = 0; i < r.length; i++) if (r[i].includes(k)) return i; return 9; };
  const isRun = (p, m) => { if (m.role === 'qb') return true; if (!m.r || m.r.length < 2 || p.type !== 'Run Game') return false; const e = m.r[m.r.length - 1]; return m.y < -4 && Math.abs(m.x) < 8 && e[1] < 8 && Math.abs(e[0]) < 10; };
  const cutAt = (pl, yMax) => { const out = [pl[0]]; for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i]; if (b[1] <= yMax) { out.push(b); continue; } if (a[1] < yMax) { const t = (yMax - a[1]) / (b[1] - a[1]); out.push([lerp(a[0], b[0], t), yMax]); } break; } return out; };
  const catchPart = (pl) => { pl = cutAt(pl, 32); const L = plen(pl); if (pl.length < 2 || L < .5) return pl; let acc = 0, lastV = 0; for (let i = 1; i < pl.length - 1; i++) { acc += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); lastV = acc; } const from = pl.length > 2 ? Math.min(lastV, L * .55) : L * .55, out = [along(pl, from)]; acc = 0; for (let i = 1; i < pl.length; i++) { acc += Math.hypot(pl[i][0] - pl[i - 1][0], pl[i][1] - pl[i - 1][1]); if (acc > from) out.push(pl[i]); } return out; };
  function heatOf(plays) { const X0 = -27, Y0 = -9, CS = 2, GW = 27, GH = 22, grid = new Float32Array(GW * GH); let deep = 0, mid = 0, short = 0, runs = 0, wide = 0, throws = 0;
    /* den = weight per yard of line; a short catch (a hitch, a sit) is packed up to four yards' worth so it reads as a spot */
    const add = (pl, den) => { for (let i = 1; i < pl.length; i++) { const a = pl[i - 1], b = pl[i], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / .5)); for (let k = 0; k <= n; k++) { const x = lerp(a[0], b[0], k / n), y = Math.min(lerp(a[1], b[1], k / n), Y0 + GH * CS - .01), gx = Math.floor((x - X0) / CS), gy = Math.floor((y - Y0) / CS); if (gx >= 0 && gx < GW && gy >= 0 && gy < GH) grid[gy * GW + gx] += den * L / (n + 1); } } };
    const packed = (pl) => Math.max(1, 4 / Math.max(plen(pl), .5));
    for (const p of plays) { for (const m of p.men) { if (m.role === 'ol') continue; const rk = rankOf(p, m), w = rk === 0 ? 3 : rk === 1 ? 2 : rk < 9 ? .5 : 0; if (!w) continue;
        if (m.role === 'qb' && !(m.r && m.r.length > 1)) add([[m.x, 0], [m.x, 8]], w * .8); else if (!m.r || m.r.length < 2) continue; else if (isRun(p, m)) add(cutAt(m.r, 32), w); else { const c = catchPart(m.r); add(c, w * packed(c)); (m.alts || []).forEach((a) => { const ca = cutAt(a, 32); add(ca, w * .6 * packed(ca)); }); } }
      /* the count beside the map: where the first two reads of this call go */
      (p.reads || []).slice(0, 2).forEach((keys) => { const m = keys.map((k) => p.men.find((q) => (q.role === 'qb' ? 'qb' : q.k) === k)).find((q) => q && (q.role === 'qb' || (q.r && q.r.length > 1))); if (!m) return; if (isRun(p, m)) { runs++; return; } const e = m.r[m.r.length - 1]; throws++; if (e[1] < 5) short++; else if (e[1] < 15) mid++; else deep++; if (Math.abs(e[0]) > 14.2) wide++; }); }
    const soft = new Float32Array(GW * GH); let mx = 0; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { let a = 0, n = 0; for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) { const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= GW || yy >= GH) continue; const k = dx || dy ? 1 : 3; a += grid[yy * GW + xx] * k; n += k; } soft[y * GW + x] = a / n; mx = Math.max(mx, a / n); }
    const cells = []; for (let y = 0; y < GH; y++) for (let x = 0; x < GW; x++) { const v = Math.min(1, soft[y * GW + x] / ((mx || 1) * .8)); if (v > .08) cells.push([X0 + (x + .5) * CS, Y0 + (y + .5) * CS, v]); }
    return { cells, CS, say: 'Where the first two reads go, across ' + plays.length + (plays.length === 1 ? ' call:' : ' calls:'), lines: ['Deep, 15 yards and over: ' + deep, 'Middle, 5 to 15: ' + mid, 'Short or behind the line: ' + short].concat(runs ? ['Runs: ' + runs] : []).concat(throws ? ['Outside the numbers: ' + wide + ' of the ' + throws + ' throws'] : []) }; }
window.skHeat = { heatOf, kindOf };
})();
