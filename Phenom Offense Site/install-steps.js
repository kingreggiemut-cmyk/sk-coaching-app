/* install-steps.js: the install in order, one step per screen (2026-12-07): the formations, then each section's lead in
   followed by its plays. Every install screen shows "N OF 23" top right corner, in the face cam box (his call 12-07: they do not need to see the clicks) with a back and a next
   arrow (his note: the counter has to be on the play breakdown too). Needs window.INSTALL (Play Breakdown Test/data.js).
   Steps are the network's routes: 'install', 'install/N', 'play/<id>'. Past the last play is '' (the wall). */
window.PhenomSteps = (function () {
  const I = window.INSTALL; if (!I) return null;
  const LIST = ['install'];
  I.sets.forEach((s, k) => { LIST.push('install/' + (k + 1)); (s.plays || []).forEach(id => LIST.push('play/' + id)); });
  const at = r => LIST.indexOf(r);
  return {
    total: LIST.length,
    num: r => at(r) + 1,
    prev: r => at(r) > 0 ? LIST[at(r) - 1] : '',
    next: r => at(r) >= 0 && at(r) < LIST.length - 1 ? LIST[at(r) + 1] : '',
    /* fills a #count block (the forms/section markup): the number, and the two arrows set the route */
    mount(el, r, go) {
      if (!el) return;
      const sp = el.querySelector('span'); if (sp) sp.innerHTML = `<b>${at(r) + 1}</b> OF ${LIST.length}`;
      el.querySelectorAll('.ct-b').forEach(b => { b.onclick = e => { e.stopPropagation(); go(+b.dataset.go < 0 ? this.prev(r) : this.next(r)); }; });
    },
  };
})();
