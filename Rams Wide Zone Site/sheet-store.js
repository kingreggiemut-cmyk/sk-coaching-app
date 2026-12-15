/* sheet-store.js: "Add to call sheet" from any screen of the site (2026-12-07; the Rams copy 2026-12-13: SHEET.key 'rams'). Writes the same saved sheet the call sheet
   screen reads (screens/sheet/sheet.js: localStorage 'sk-sheet-r2-' + SHEET.key), so a play added on the breakdown or a
   section is on the sheet when it opens. Needs data/sheet-data.js (window.SHEET) loaded first.
   A run goes in Run Game, anything else in Pass Game; a full section is left alone and says so. */
window.PhenomSheet = (function () {
  const SC = window.SHEET; if (!SC) return null;
  const KEY = 'sk-sheet-r2-' + SC.key;
  const blank = () => { const s = { formations: SC.recommended.formations.slice(), xFactor: null, constraints: [], stickyTags: {}, stickers: {} };
    SC.sections.forEach(x => { if (x.kind === 'plays') s[x.id] = []; }); return s; };
  const reco = () => { const s = blank(), R = SC.recommended; s.xFactor = R.xFactor ? Object.assign({}, R.xFactor) : null; s.constraints = (R.constraints || []).slice();
    SC.sections.forEach(x => { if (x.kind === 'plays') s[x.id] = (R[x.id] || []).slice(0, x.n); }); return s; };
  function load() { try { const raw = localStorage.getItem(KEY); if (raw) return Object.assign(blank(), JSON.parse(raw)); } catch (e) {} return blank(); }
  const on = (S, id) => SC.sections.some(x => x.kind === 'plays' && (S[x.id] || []).includes(id));
  function add(ids) {
    const S = load(), out = { added: [], already: [], full: [] };
    ids.forEach(id => { const p = SC.plays[id]; if (!p) return;
      if (on(S, id)) { out.already.push(id); return; }
      const sec = SC.sections.find(x => x.id === (p.type === 'Run Game' ? 'run' : 'pass'));
      if (S[sec.id].length >= sec.n) { out.full.push(sec.label); return; }
      S[sec.id].push(id); out.added.push(sec.label); });
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {}
    return out;
  }
  /* one line for the toast */
  function say(r) {
    if (r.added.length && !r.full.length) return r.added.length === 1 ? `On the call sheet: ${r.added[0]}` : `${r.added.length} plays on the call sheet`;
    if (r.full.length && !r.added.length) return `${titleCase(r.full[0])} is full: take one off on the call sheet`;
    if (r.full.length) return `${r.added.length} on the call sheet, ${titleCase(r.full[0])} is full`;
    return 'Already on your call sheet';
  }
  const titleCase = s => s.toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  return { add, say, has: id => on(load(), id) };
})();
