/* install-steps.js: the install in order, one step per screen (2026-12-07): the formations, then each section's lead in
   followed by its plays. Every install screen shows "N OF 23" top right corner, in the face cam box (his call 12-07: they do not need to see the clicks) with a back and a next
   arrow (his note: the counter has to be on the play breakdown too). Needs window.INSTALL (Play Breakdown Test/data.js).
   Steps are the network's routes: 'install', 'install/N', 'play/<id>'. Past the last play is '' (the wall).
   2026-12-08 (his ask: pick the part of the install instead of clicking through all 23): "N OF 23" is a button that drops
   down the install's contents, the formations, each section and its plays, numbered, the one on screen lit; a pick goes
   straight there. Two columns split at a section, so all 23 show with no scrolling. Its styles live here, once. */
window.PhenomSteps = (function () {
  const I = window.INSTALL; if (!I) return null;
  const LIST = ['install'], ROWS = [{ r: 'install', kind: 'sec', name: 'Formations', sub: `${(I.formations || []).length || ''} FORMATIONS`.trim() }];
  I.sets.forEach((s, k) => {
    LIST.push('install/' + (k + 1)); ROWS.push({ r: 'install/' + (k + 1), kind: 'sec', name: s.name, sub: `${(s.plays || []).length} PLAYS` });
    (s.plays || []).forEach(id => { LIST.push('play/' + id); const p = I.plays.find(q => q.id === id) || {}; ROWS.push({ r: 'play/' + id, kind: 'play', name: p.name || id, sub: p.formation || '' }); });
  });
  ROWS.forEach(x => { x.n = LIST.indexOf(x.r) + 1; });
  const at = r => LIST.indexOf(r);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* two columns, split at the section boundary nearest the middle */
  const cut = (() => { let best = 1, d = 1e9; ROWS.forEach((x, i) => { if (i && x.kind === 'sec' && Math.abs(i - ROWS.length / 2) < d) { d = Math.abs(i - ROWS.length / 2); best = i; } }); return best; })();

  const CSS = `
#count .ct-n{all:unset;cursor:pointer;display:flex;align-items:center;gap:10px;padding:4px 6px 4px 8px;border-radius:5px;font:800 28px/1 "Barlow Condensed";letter-spacing:.1em;color:#241d17}
#count .ct-n b{font:400 34px/1 Anton;color:var(--team)}
#count .ct-n i{display:grid;place-items:center;width:30px;height:30px;border-radius:50%;background:rgb(36 29 23/.08);transition:transform .2s cubic-bezier(.2,.8,.2,1)}
#count .ct-n i svg{width:18px;height:18px;fill:none;stroke:var(--team);stroke-width:3.4;stroke-linecap:round;stroke-linejoin:round}
#count .ct-n:hover{background:rgb(36 29 23/.06)}
#count .ct-n:focus-visible{outline:3px solid var(--team);outline-offset:2px}
#count.open .ct-n i{transform:rotate(180deg)}
#count .ct-menu{position:absolute;right:0;top:calc(100% + 12px);display:none;grid-template-columns:1fr 1fr;gap:0 28px;width:920px;padding:20px 22px 22px;border-radius:8px;
  background:#FBF6EA;box-shadow:0 4px 0 #cdbf9f,6px 18px 34px rgb(0 0 0/.55);color:#241d17;z-index:20;text-align:left;cursor:default}
#count.open .ct-menu{display:grid;animation:ctIn .2s cubic-bezier(.2,.8,.2,1)}
@keyframes ctIn{from{opacity:0;transform:translateY(-8px)}to{opacity:1;transform:none}}
@media (prefers-reduced-motion:reduce){#count.open .ct-menu{animation:none}#count .ct-n i{transition:none}}
#count .ct-menu::before{content:'';position:absolute;right:120px;top:-9px;width:18px;height:18px;background:#FBF6EA;transform:rotate(45deg);border-radius:3px 0 0 0}
#count .ct-hd{grid-column:1/-1;display:flex;align-items:baseline;gap:14px;margin:0 0 12px;padding-bottom:10px;border-bottom:3px solid var(--team)}
#count .ct-hd b{font:400 40px/1 Anton;letter-spacing:.02em;color:var(--team)}
#count .ct-hd span{font:800 22px/1 "Barlow Condensed";letter-spacing:.14em;color:rgb(36 29 23/.6)}
#count .ct-col{display:flex;flex-direction:column;gap:3px;min-width:0}
#count .ct-r{all:unset;box-sizing:border-box;cursor:pointer;display:grid;grid-template-columns:46px 1fr;align-items:center;column-gap:10px;min-height:44px;padding:4px 10px 4px 6px;border-radius:5px}
#count .ct-r .n{font:400 28px/1 Anton;color:var(--team);text-align:right}
#count .ct-r .t{font:700 28px/1.05 "Barlow Condensed";color:#241d17;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
#count .ct-r.sec{margin-top:10px;background:var(--team)}
#count .ct-r.sec:first-child{margin-top:0}
#count .ct-r.sec .n{color:rgb(255 255 255/.75)}
#count .ct-r.sec .t{font:800 28px/1 "Barlow Condensed";letter-spacing:.06em;text-transform:uppercase;color:#fff;display:flex;overflow:visible;justify-content:space-between;gap:10px}
#count .ct-r.sec .t small{flex-shrink:0;font:800 20px/1 "Barlow Condensed";letter-spacing:.12em;color:rgb(255 255 255/.7);align-self:center}
#count .ct-r.play:hover{background:rgb(36 29 23/.07)}
#count .ct-r.sec:hover{filter:brightness(1.12)}
#count .ct-r:focus-visible{outline:3px solid var(--team);outline-offset:1px}
#count .ct-r.cur{box-shadow:inset 0 0 0 3px #241d17}
#count .ct-r.play.cur{background:#241d17}
#count .ct-r.play.cur .t{color:#FBF6EA}
#count .ct-r.play.cur .n{color:#f2c230}`;
  function style(doc) { if (doc.getElementById('ct-style')) return; const s = doc.createElement('style'); s.id = 'ct-style'; s.textContent = CSS; doc.head.appendChild(s); }
  const row = (x, r) => `<button type="button" class="ct-r ${x.kind}${x.r === r ? ' cur' : ''}" data-r="${esc(x.r)}"${x.r === r ? ' aria-current="step"' : ''}><span class="n">${x.n}</span><span class="t">${esc(x.name)}${x.kind === 'sec' ? `<small>${esc(x.sub)}</small>` : ''}</span></button>`;

  return {
    total: LIST.length,
    num: r => at(r) + 1,
    prev: r => at(r) > 0 ? LIST[at(r) - 1] : '',
    next: r => at(r) >= 0 && at(r) < LIST.length - 1 ? LIST[at(r) + 1] : '',
    /* fills a #count block (the forms/section markup): the number as the contents button, the two arrows set the route */
    mount(el, r, go) {
      if (!el) return;
      const doc = el.ownerDocument; style(doc);
      const sp = el.querySelector('span'); if (sp) sp.innerHTML = `<button type="button" class="ct-n" aria-haspopup="true" aria-expanded="false" aria-label="Pick a part of the install"><b>${at(r) + 1}</b> OF ${LIST.length}<i><svg viewBox="0 0 24 24"><path d="M6 9l6 6 6-6"/></svg></i></button>`;
      el.querySelectorAll('.ct-b').forEach(b => { b.onclick = e => { e.stopPropagation(); go(+b.dataset.go < 0 ? this.prev(r) : this.next(r)); }; });
      el.querySelectorAll('.ct-menu').forEach(m => m.remove());
      const m = doc.createElement('div'); m.className = 'ct-menu'; m.setAttribute('role', 'menu');
      m.innerHTML = `<div class="ct-hd"><b>THE INSTALL</b><span>${esc((I.series || '').toUpperCase())} · ${LIST.length} STEPS</span></div>`
        + `<div class="ct-col">${ROWS.slice(0, cut).map(x => row(x, r)).join('')}</div><div class="ct-col">${ROWS.slice(cut).map(x => row(x, r)).join('')}</div>`;
      el.appendChild(m);
      const btn = el.querySelector('.ct-n');
      const show = on => { el.classList.toggle('open', on); btn.setAttribute('aria-expanded', on ? 'true' : 'false'); if (on) { const c = m.querySelector('.cur') || m.querySelector('.ct-r'); c && c.focus({ preventScroll: true }); } };
      btn.onclick = e => { e.stopPropagation(); show(!el.classList.contains('open')); };
      m.onclick = e => { e.stopPropagation(); const b = e.target.closest('.ct-r'); if (!b) return; show(false); if (b.dataset.r !== r) go(b.dataset.r); };
      ['pointerdown', 'mousedown', 'wheel'].forEach(t => m.addEventListener(t, e => e.stopPropagation()));
      if (el._ctOff) el._ctOff();
      const out = e => { if (el.classList.contains('open') && !el.contains(e.target)) show(false); };
      const key = e => { if (!el.classList.contains('open')) return;
        e.stopImmediatePropagation();   // the page's own keys (space, arrows) wait while the list is open
        if (e.key === 'Escape') { e.preventDefault(); show(false); btn.focus(); return; }
        const all = [...m.querySelectorAll('.ct-r')], i = all.indexOf(doc.activeElement);
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); const n = all[Math.max(0, Math.min(all.length - 1, (i < 0 ? 0 : i) + (e.key === 'ArrowDown' ? 1 : -1)))]; n && n.focus(); }
        else if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); if (i >= 0) all[i].click(); } };
      doc.addEventListener('pointerdown', out, true); doc.defaultView.addEventListener('keydown', key, true);
      el._ctOff = () => { doc.removeEventListener('pointerdown', out, true); doc.defaultView.removeEventListener('keydown', key, true); };
    },
  };
})();
