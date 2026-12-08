/* engine/deepen.js for the Play Breakdown Test page: route depth rules shared by the screen (field.js) and the node
   audit (src/audit.js). Moved out of field.js 2026-12-07, unchanged. */
(function () {
/* ROUTES GO DOWN THE FIELD (his rule 2026-12-06: "all our routes need to progress further down the field", memory
   routes-go-deep). An option that forks off a seam stem forks no shallower than his depths (the stack option hitches
   up deep, the tight end's seam breaks at nine or ten), and a route whose last leg runs up the field keeps running to
   30 yards (the database's own 30 yard line for a streak). Applied to the play before it is simulated. */
const FORK_MIN = { Seam_Fade_Curl: 17.5, Seam_Bender: 10, Curl_Fade: 18.5, Hitch_Out: 6, Curl_Post_Seam: 16 }   /* Curl_Post_Seam: the deep choice route (PA Deep Choice, Deep Choice), his note 2026-12-07: deeper */   /* Curl_Fade: PA Choice Vert Comebacks TE, hitches up at "about 18, 19 yards" (T1 58:19) */, YDEEP = 30;
/* how his option routes branch on this screen (his notes 2026-12-06): the stack option never goes to a post, it is the seam
   or the curl (the card's outside fade branch comes off, so the curl is branch 0); the tight end option is a post that
   flattens into a deep cross toward the far numbers, not a seam with a post off it (the straight seam branch comes off) */
const OPT_SHAPE = {
  /* the curl comes back 3 yards so the dashed branch reads (his note 2026-12-07: the options were not showing) */
  Seam_Fade_Curl: (m, o) => ({ alts: m.alts.slice(1).map(al => { const a = al[0], b = al[al.length - 1], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [a, [a[0] + (b[0] - a[0]) * 3 / L, a[1] + (b[1] - a[1]) * 3 / L]]; }) }),
  /* the tight end option, both branches drawn (his words, PA Choice Comebacks): against single high up the seam almost on a
     post over the middle (the main branch); against two high flatter, a deep over to the far sideline at about 20 (dashed) */
  Seam_Bender: (m, o) => { const T = m.tip; return { main: [[T[0] - o * 4.5, T[1] + 11]], alts: [[T, [T[0] - o * 8, T[1] + 4.5], [T[0] - o * 22, T[1] + 10]]] }; },
};
/* card coordinates: the ball in the middle; XMAX keeps a route inside the sideline, XNUM is the far numbers */
const XMAX = 24.5, XNUM = 17;
function runOn(pts) {
  if (!pts || pts.length < 2) return pts; const a = pts[pts.length - 2], b = pts[pts.length - 1], dx = b[0] - a[0], dy = b[1] - a[1];
  if (b[1] < 3) return pts;                                       // behind or on the line: a fake, a swing, a screen
  /* straight up the field (a streak, a seam, a fade): on to 30, never past the sideline. A route on an angle (a post, a
     corner, a glance, a slant) ends where it is drawn (his note 2026-12-07: "why are you adding these things shooting up") */
  if (dy > 0 && b[1] < YDEEP - .5 && Math.abs(dx) <= .5 * dy) {
    let u = (YDEEP - b[1]) / dy; if (dx) u = Math.min(u, ((dx > 0 ? XMAX : -XMAX) - b[0]) / dx);
    return u > .05 ? pts.concat([[b[0] + dx * u, b[1] + dy * u]]) : pts; }
  /* across the field (a drag, a shallow, a dig, a deep cross: flat, heading to or across the middle): on to the far
     numbers (his rule 2026-11-22: crossers never stop near the ball) */
  const toMid = Math.abs(a[0]) < 2 || Math.sign(dx) !== Math.sign(a[0]);
  /* flat enough to be a crosser (a glance or a post on an angle is not: it ends where it is drawn, his note 2026-12-07) */
  if (dx && toMid && Math.abs(dy) <= .4 * Math.abs(dx) && Math.sign(dx) * b[0] < XNUM - .5) {
    const u = (Math.sign(dx) * XNUM - b[0]) / dx; return pts.concat([[b[0] + dx * u, b[1] + Math.max(0, dy) * u]]); }
  return pts;
}
function deepen(P) {
  for (const m of (P && P.men) || []) {
    const need = m.tip && FORK_MIN[m.opt] ? FORK_MIN[m.opt] - m.tip[1] : 0;
    if (need > 0 && m.r) { const j = m.r.findIndex(q => q[0] === m.tip[0] && q[1] === m.tip[1]);
      if (j >= 0) { m.r = m.r.map((q, i) => i >= j ? [q[0], q[1] + need] : q); m.alts = (m.alts || []).map(al => al.map(q => [q[0], q[1] + need])); m.tip = [m.tip[0], m.tip[1] + need]; } }
    if (m.tip && OPT_SHAPE[m.opt] && m.r) { const j = m.r.findIndex(q => q[0] === m.tip[0] && q[1] === m.tip[1]), sh = OPT_SHAPE[m.opt](m, m.tip[0] >= 0 ? 1 : -1);
      if (sh.main && j >= 0) m.r = m.r.slice(0, j + 1).concat(sh.main);
      if (sh.alts) m.alts = sh.alts; }
    /* screens are left out (his rule 2026-12-07): a route whose first step goes back (a bubble, a smoke, a swing) ends
       where it is drawn: the bubble turns up 3 to 5 yards past the line, the smoke ends at or behind it */
    const screen = m.r && m.r.length > 1 && m.r[1][1] - m.r[0][1] < -.3;
    /* the quarterback's run is a run, never a route: it ends where it is drawn (his note 2026-12-07) */
    if (m.r && m.role !== 'ol' && m.role !== 'qb' && !screen) m.r = runOn(m.r);
    if (m.alts) m.alts = m.alts.map(runOn);
  }
  return P;
}
window.skDeepen = { deepen, runOn, FORK_MIN, OPT_SHAPE, YDEEP, XMAX, XNUM };
})();
