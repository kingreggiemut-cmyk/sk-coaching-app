/* tabsnap.js: Tab Snap, the side rail for every Kingmaker area (his pick on 2026-12-06, saved board: nav-r6).
   Lifted from nav-r6/nav.js without the board strip and the five demo areas: one rail, one area at a time.
   Three zones in fixed places: the Home block (Network, Map, the save cartridge), the Area block (header stamp, rows,
   the navy folder tab that snaps between rows), the Tools block (Sort chips, Find). Slim or open (Tab), keycaps,
   the 1 second row preview, idle life, hover help through R7.help (gameday-r7/parts/core.js, 1 second rest).
   Needs tokens.css, tabsnap.css; uses KRPaper (lib/ui/paper.js) and R7 if they are on the page.

   TabSnap.create(host, {
     stage,                      the 1920 x 1080 stage element (help card, preview placement)
     still,                      true: no motion (the ?static board)
     app:  { map, mapSub, save, saveLine, slimLine },
     area: { name, slim, icon, fact, sfact, rows, sorts: [[k, WORD]], sort, find: 'Find a player' },
       rows: [{ id, kind: 'pos', code, n, word, lead: { name, line, face } | { none: true, name, line }, pv }]
          or [{ id, icon, word, short, n, sub, isNew, pv }]; pv: { tag, name, face, big, bigl, l1, l2 }
     colour, accent,             the area colour (folder tab, print) and the second plate
     open,                       start open
     home: [{ id, icon, word, short, sub, help }]   optional: the Home block's rows in place of Network, Map and the save
                                 (a channel with no save, like Scheme Kings); a press calls onOut(id)
     area.tools: [{ id, icon, short, word, sub, help }]   optional: control rows in the Tools block (Pause, Film); a press
                                 calls onTool(id); setTool(id, { icon, short }) swaps the face (Pause to Play)
     onRow(id)                   a row was picked; return false to keep the tab where it is
     onSort(k), onOut('network' | 'map'), onOpen(bool)
     onFind(q) -> [{ id, tag, name, n, sub }], onFindPick(item)
   }) -> { el, destroy(), select(id, anim), setSort(k), setRows(rows), open(bool), isOpen(), toast(msg), find: { input, set(q), close(), focus() } }

   Keys (document level, skipped while typing in another input): 1 to 9 rows, N network, M map, S sort, F or / find,
   Tab opens and closes, Esc closes. Arrows are left to the screen the rail sits on. */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const initials = n => String(n || '').split(' ').map(w => w[0] || '').join('').slice(0, 2);
  /* ---------- printed object icons: two plates. p2 (gold or the area accent) is the fill plate, set 1 px off
     register; p1 (the area colour) is the line plate. Animated parts carry the same class in both plates. ---------- */
  const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
  const tv = (k, letters) => IC(k,
    '<rect class="tv-scr" x="7" y="11.5" width="18" height="11.5" rx="1"/><circle cx="25.5" cy="27.5" r="1.6"/>',
    '<path class="tv-ant" d="M11 3.5 16 8l5-4.5"/><rect x="3.5" y="8" width="25" height="18.5" rx="3"/><rect class="tv-scr" x="7" y="11.5" width="18" height="11.5" rx="1"/>' +
    (letters ? `<text class="tv-txt fc" x="16" y="20.6" text-anchor="middle">${letters}</text>` : '') + '<rect class="tv-line" x="7" y="11.5" width="18" height="2"/><path d="M10 29.5h12"/>');
  const ICON = {
    net: tv('net', ''),
    map: IC('map', '<path class="mp-l" d="M3.5 10 11 7.5v19L3.5 29Z"/><path class="mp-r" d="M21 10l7.5-2.5v19L21 29Z"/><g class="mp-pin"><path d="M16 1.8c-3 0-5.2 2.2-5.2 5.1 0 3.9 5.2 9 5.2 9s5.2-5.1 5.2-9c0-2.9-2.2-5.1-5.2-5.1Z"/></g>',
      '<path class="mp-l" d="M3.5 10 11 7.5v19L3.5 29Z"/><path d="M11 7.5 21 10v19l-10-2.5Z"/><path class="mp-r" d="M21 10l7.5-2.5v19L21 29Z"/>' +
      '<g class="mp-pin"><path d="M16 1.8c-3 0-5.2 2.2-5.2 5.1 0 3.9 5.2 9 5.2 9s5.2-5.1 5.2-9c0-2.9-2.2-5.1-5.2-5.1Z"/><circle class="fc" cx="16" cy="6.9" r="1.7"/></g>'),
    save: IC('save', '<g class="sv-disc"><circle cx="16" cy="16" r="9.5"/></g>',
      '<circle class="sv-ring" cx="16" cy="16" r="14" pathLength="100"/><g class="sv-disc"><circle cx="16" cy="16" r="9.5"/><circle cx="16" cy="16" r="2.6"/><path d="M16 6.5v4"/></g><path class="sv-tick" d="m11 16.5 3.4 3.4 6.6-7" pathLength="100"/>'),
    sort: IC('sort', '<rect class="cd cd2" x="9" y="7.5" width="14" height="19" rx="2"/>',
      '<rect class="cd cd1 cdw" x="5" y="6" width="14" height="19" rx="2"/><rect class="cd cd2" x="9" y="7.5" width="14" height="19" rx="2"/><rect class="cd cd3 cdw" x="13" y="9" width="14" height="19" rx="2"/>'),
    find: IC('find', '<g class="fd-lens"><circle cx="13.5" cy="13.5" r="8"/></g>', '<g class="fd-lens"><circle cx="13.5" cy="13.5" r="8"/><path class="fd-glint" d="M9.5 11a4.5 4.5 0 0 1 3.5-2.6"/></g><path class="fd-handle" d="m19.5 19.5 8 8"/>'),
    binder: IC('binder', '<rect class="bn-cov" x="6" y="4" width="21" height="25" rx="2"/>',
      '<rect class="bn-cov" x="6" y="4" width="21" height="25" rx="2"/><path d="M11 4v25"/><path class="bn-r bn-r1" d="M3 9.5h5"/><path class="bn-r bn-r2" d="M3 16.5h5"/><path class="bn-r bn-r3" d="M3 23.5h5"/><path d="M15 10h8M15 14h6"/>'),
    recruit: IC('recruit', '<path d="M12 5V2.8h8V5Z"/><rect x="8.5" y="8" width="15" height="19" rx="1"/>',
      '<rect x="6.5" y="5" width="19" height="24" rx="2"/><path d="M12 5V3h8v2"/><path class="cb-tick" d="M11.5 17l3.2 3.2 6-6.4" pathLength="100"/>'),
    board: IC('board', '<rect x="3.5" y="5.5" width="25" height="21" rx="2"/>',
      '<rect x="3.5" y="5.5" width="25" height="21" rx="2"/><circle class="bd-p bd-p1 fc" cx="10" cy="12" r="2.3"/><circle class="bd-p bd-p2 fc" cx="21" cy="11" r="2.3"/><circle class="bd-p bd-p3 fc" cx="15" cy="20" r="2.3"/>'),
    visits: IC('visits', '<g class="vs-bus"><rect x="5" y="11" width="20" height="6" rx="2"/></g>',
      '<path class="vs-road" d="M2.5 27.5h27"/><g class="vs-bus"><rect x="5" y="11" width="20" height="12" rx="2.5"/><path d="M5 17h20M11 11v6M19 11v6"/><circle cx="10" cy="24" r="2"/><circle cx="20" cy="24" r="2"/></g>'),
    offers: IC('offers', '<rect class="of-card" x="8" y="6" width="16" height="10" rx="1"/><path d="M4 26V10l12 9 12-9v16Z"/>',
      '<rect class="of-card" x="8" y="6" width="16" height="10" rx="1"/><rect x="4" y="10" width="24" height="16" rx="1.5"/><path class="of-flap" d="M4 10l12 9 12-9"/>'),
    commits: IC('commits', '<path class="cm-pen" d="m22 4 6 6-11 11-6.5.5.5-6.5Z"/>',
      '<path d="M5 26.5h22"/><path class="cm-sig" d="M6 21c3-6 5-9 6-6s-1 6 2 4 4-7 6-5 2 4 6 1" pathLength="100"/><path class="cm-pen" d="m22 4 6 6-11 11-6.5.5.5-6.5Z"/>'),
    season: IC('season', '<rect x="4" y="6" width="24" height="6"/><circle class="cal-dot" cx="20" cy="21" r="3.2"/>',
      '<rect x="4" y="6" width="24" height="22" rx="2"/><path d="M4 12h24M10 3.5v5M22 3.5v5M9 17h2M15 17h2M21 17h2M9 22h2M15 22h2"/><circle class="cal-ring" cx="20.5" cy="22" r="4" pathLength="100"/>'),
    sched: IC('sched', '<rect x="4" y="6" width="24" height="6"/>',
      '<rect x="4" y="6" width="24" height="22" rx="2"/><path d="M4 12h24M10 3.5v5M22 3.5v5M9 17h2M15 17h2M21 17h2M9 22h2M15 22h2"/><circle class="cal-ring" cx="20.5" cy="22" r="4" pathLength="100"/>'),
    stand: IC('stand', '<rect class="sd-b sd-b1" x="5" y="10" width="5" height="17"/><rect class="sd-b sd-b2" x="13.5" y="14" width="5" height="13"/><rect class="sd-b sd-b3" x="22" y="19" width="5" height="8"/>',
      '<rect class="sd-b sd-b1" x="5" y="10" width="5" height="17"/><rect class="sd-b sd-b2" x="13.5" y="14" width="5" height="13"/><rect class="sd-b sd-b3" x="22" y="19" width="5" height="8"/><path d="M3 27.5h26"/>'),
    playoff: IC('playoff', '<path d="M12 20h8v4h-8z"/><path class="po-cup" d="M11 6h10v5a5 5 0 0 1-10 0Z"/>',
      '<path class="po-cup" d="M11 6h10v5a5 5 0 0 1-10 0Z"/><path d="M11 8H7.5a3 3 0 0 0 3.5 4M21 8h3.5a3 3 0 0 1-3.5 4M16 16v4M11 24h10v3H11ZM12 20h8"/>'),
    depth: IC('depth', '<circle cx="9" cy="8" r="3"/><circle cx="9" cy="16" r="3"/><circle cx="9" cy="24" r="3"/>',
      '<circle class="dp-1" cx="9" cy="8" r="3"/><circle class="dp-2" cx="9" cy="16" r="3"/><circle class="dp-3" cx="9" cy="24" r="3"/><path class="dp-1" d="M15 8h12"/><path class="dp-2" d="M15 16h9"/><path class="dp-3" d="M15 24h6"/>'),
    draft: IC('draft', '<g class="dc-card"><rect x="9" y="8" width="14" height="10"/></g>',
      '<g class="dc-card"><rect x="6.5" y="4" width="19" height="25" rx="2"/><rect x="9" y="8" width="14" height="10"/><path d="M9 22h14M9 25.5h8"/></g>'),
    bigboard: IC('bigboard', '<rect class="bb-c bb-c1" x="6" y="8" width="6" height="7"/><rect class="bb-c bb-c2" x="20" y="17" width="6" height="7"/>',
      '<rect x="3.5" y="4.5" width="25" height="23" rx="2"/><rect class="bb-c bb-c1" x="6" y="8" width="6" height="7"/><rect class="bb-c bb-c3" x="13" y="8" width="6" height="7"/><rect class="bb-c bb-c4" x="20" y="8" width="6" height="7"/><rect class="bb-c bb-c5" x="6" y="17" width="6" height="7"/><rect class="bb-c bb-c6" x="13" y="17" width="6" height="7"/><rect class="bb-c bb-c2" x="20" y="17" width="6" height="7"/>'),
    mock: IC('mock', '<g class="dc-card"><rect x="9" y="8" width="14" height="10"/></g>',
      '<g class="dc-card"><rect x="6.5" y="4" width="19" height="25" rx="2"/><rect x="9" y="8" width="14" height="10"/><text class="fc mk-n" x="16" y="26.5" text-anchor="middle">1</text></g>'),
    war: IC('war', '<path class="wr-rcv" d="M7 9c0-3 18-3 18 0v3h-5v-2h-8v2H7Z"/>',
      '<path class="wr-rcv" d="M7 9c0-3 18-3 18 0v3h-5v-2h-8v2H7Z"/><path d="M10 14h12l3 13H7Z"/><circle cx="16" cy="20.5" r="3"/>'),
    picks: IC('picks', '<path d="M4 9h24v5a2.5 2.5 0 0 0 0 5v5H4v-5a2.5 2.5 0 0 0 0-5Z"/>',
      '<path d="M4 9h24v5a2.5 2.5 0 0 0 0 5v5H4v-5a2.5 2.5 0 0 0 0-5Z"/><path d="M11 9v15" stroke-dasharray="2 2"/><text class="fc pk-n" x="20" y="20" text-anchor="middle">23</text>'),
    chcfb: tv('chcfb', 'CFB'), chpro: tv('chpro', 'PRO'), chck: tv('chck', 'CK'), chsk: tv('chsk', 'SK'),
    open: IC('open', '', '<path class="op-ch" d="M12 8l8 8-8 8"/>'),
  };

  const kbd = k => `<kbd>${esc(k)}</kbd>`;
  const face = (src, name, cls = 'face') => `<span class="${cls}"><i>${esc(initials(name))}</i>${src ? `<img src="${esc(src)}" alt="" onerror="this.remove()">` : ''}</span>`;
  const newTag = r => r.isNew ? '<span class="new" aria-hidden="true">NEW</span>' : '';

  function create(host, o) {
    const stage = o.stage || host, STILL = !!o.still, A = o.app, S = o.area;
    const st = { open: !!o.open, sel: S.rows[0] && S.rows[0].id, sort: S.sort, save: 'saved' };
    let ROWS = S.rows;
    host.classList.add('ts-host'); if (STILL) host.classList.add('static');
    if (window.KRPaper) { host.style.setProperty('--fibre', KRPaper.tex.FIBRE); host.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
    host.style.setProperty('--area', o.colour || '#0C1B3D'); host.style.setProperty('--p2', o.accent || '#F3B222');
    host.insertAdjacentHTML('beforeend', '<div class="ts-scrim"></div><nav class="ts" aria-label="Kingmaker"></nav><div class="ts-toast" role="status"></div>');
    const nav = $('.ts', host);

    /* ---------- markup ---------- */
    function leadHTML(r) { return r.lead && !r.lead.none ? `${face(r.lead.face, r.lead.name)}<span class="lt"><b>${esc(r.lead.name)}</b><em>${esc(r.lead.line)}</em></span>`
      : `<span class="face nil"><i>0</i></span><span class="lt"><b>${esc(r.lead ? r.lead.name : r.word)}</b><em>${esc(r.lead ? r.lead.line : '')}</em></span>`; }
    function rowHTML(r, i) {
      const key = i < 9 ? String(i + 1) : '';
      if (r.kind === 'pos') return `<button type="button" class="row nv k-pos" data-id="${esc(r.id)}" data-key="${key}" style="--i:${i + 5}">
        <span class="in"><span class="pc">${esc(r.code)}</span><span class="ct">${r.n}</span></span>
        <span class="wide"><span class="lead">${leadHTML(r)}</span>${kbd(key)}</span>${newTag(r)}</button>`;
      return `<button type="button" class="row nv k-tab" data-id="${esc(r.id)}" data-key="${key}" style="--i:${i + 5}">
        <span class="in">${ICON[r.icon] || ''}<i class="lb">${esc(r.short || r.word)}</i>${r.n != null ? `<span class="badge">${r.n}</span>` : ''}</span>
        <span class="wide"><span class="lt"><b>${esc(r.word)}</b><em>${esc(r.sub)}</em></span>${kbd(key)}</span>${newTag(r)}</button>`;
    }
    const homeRow = (h, i) => `<button type="button" class="row nv out k-${esc(h.id)}" data-id="${esc(h.id)}" data-help="${esc(h.help || h.word)}" style="--i:${i}"><span class="in">${ICON[h.icon] || ''}<i class="lb">${esc(h.short || h.word)}</i></span><span class="wide"><span class="lt"><b>${esc(h.word)}</b><em>${esc(h.sub || '')}</em></span></span></button>`;
    const homeHTML = () => o.home ? `<div class="zone home">${o.home.map(homeRow).join('')}</div>` : `<div class="zone home">
      <button type="button" class="row nv out k-net" data-id="network" data-help="N~Kings Network|Every channel: Kingmaker CFB, Kingmaker Pro, Campus Kings, Scheme Kings." style="--i:0"><span class="in">${ICON.net}<i class="lb">NETWORK</i></span><span class="wide"><span class="lt"><b>Kings Network</b><em>Every channel</em></span>${kbd('N')}</span></button>
      <button type="button" class="row nv out k-map" data-id="map" data-help="M~${esc(A.map)}|${esc(A.mapSub)}: every program in the save." style="--i:1"><span class="in">${ICON.map}<i class="lb">MAP</i></span><span class="wide"><span class="lt"><b>${esc(A.map)}</b><em>${esc(A.mapSub)}</em></span>${kbd('M')}</span></button>
      <button type="button" class="row nv k-save s-${st.save}" data-id="save" data-help="The save|Read from the save on this machine. A press saves now." style="--i:2">
        <span class="in"><span class="cart">${ICON.save}<i class="lb sn">${esc(A.save)}</i><i class="lb sy">${esc(A.slimLine)}</i><i class="lb ss"><u class="w-saved">SAVED</u><u class="w-saving">SAVING</u><u class="w-dirty">UNSAVED</u></i><svg class="pencil" viewBox="0 0 40 10" aria-hidden="true"><path d="M2 7c6-4 10 2 16-1s10-3 20-2" pathLength="100"/></svg></span></span>
        <span class="wide"><span class="lt"><b class="sn">${esc(A.save)}</b><em class="sl">${esc(A.saveLine)}</em></span></span></button>
    </div>`;
    function areaHTML() {
      const sortRow = S.sorts ? `<div class="row ctl k-sort" style="--i:15"><button type="button" class="in nv" data-id="sort" data-help="S~Sort|How the rows are ranked. A press moves to the next sort.">${ICON.sort}<i class="lb">SORT</i></button>
          <span class="wide">${S.sorts.map(([k, w]) => `<button type="button" class="chip${k === st.sort ? ' on' : ''}" data-sort="${k}">${w}</button>`).join('')}</span></div>` : '';
      const findRow = S.find ? `<div class="row ctl k-find" style="--i:16"><button type="button" class="in nv" data-id="find" data-help="F~Find|${esc(S.find)}, by name.">${ICON.find}<i class="lb">FIND</i></button>
          <span class="wide"><input type="text" placeholder="${esc(S.find)}" spellcheck="false" autocomplete="off"></span><div class="ts-res" role="listbox"></div></div>` : '';
      const toolRows = (S.tools || []).map((t, i) => `<div class="row ctl k-tool k-${esc(t.id)}" style="--i:${14 + i}"><button type="button" class="in nv" data-tool="${esc(t.id)}" data-help="${esc(t.help || t.word)}">${ICON[t.icon] || ''}<i class="lb">${esc(t.short || t.word)}</i></button>
          <span class="wide"><span class="lt"><b>${esc(t.word)}</b><em>${esc(t.sub || '')}</em></span></span></div>`).join('');
      return `<div class="sech" style="--i:3" data-help="${esc(S.name)}|${esc(S.fact)}.">${ICON[S.icon] || ''}<i class="lb sname">${esc(S.slim)}</i><i class="lb sfact">${esc(S.sfact)}</i>
          <span class="wide"><b>${esc(S.name)}</b><em>${esc(S.fact)}</em></span></div>
        <div class="rows">${ROWS.map(rowHTML).join('')}<div class="mark" aria-hidden="true"><i class="m-body"></i><i class="m-ext"></i></div></div>
        ${sortRow || findRow || toolRows ? `<div class="tools">${toolRows}${sortRow}${findRow}</div>` : ''}`;
    }
    function promptsHTML() {
      const n = Math.min(9, ROWS.length), k = o.home ? [[`1-${n}`, 'GO']] : [[`1-${n}`, 'GO'], ['N', 'NETWORK'], ['M', 'MAP']];
      if (S.sorts) k.push(['S', 'SORT']); if (S.find) k.push(['F', 'FIND']); k.push(['TAB', 'CLOSE']);
      return k.map(([a, b]) => `<span>${kbd(a)}${b}</span>`).join('');
    }
    nav.innerHTML = `<div class="shell" aria-hidden="true"></div>
      <div class="rail">${homeHTML()}<div class="zone area">${areaHTML()}</div>
        <button type="button" class="row nv k-open" data-id="toggle" data-help="TAB~Open the rail|Tab opens and closes it. Esc closes." style="--i:17"><span class="in">${ICON.open}<i class="lb">${st.open ? 'CLOSE' : 'OPEN'}</i></span></button>
      </div><div class="prompts" aria-hidden="true">${promptsHTML()}</div><div class="ts-pv" aria-hidden="true"></div>`;
    nav.classList.toggle('open', st.open);
    const pv = $('.ts-pv', nav);

    /* ---------- toast ---------- */
    let toastT = 0;
    const toast = msg => { const t = $('.ts-toast', host); t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 1600); };

    /* ---------- the folder tab: one shape that travels and stretches (round 5, unchanged) ---------- */
    let markY = 0;
    function placeMark(anim) {
      const row = $(`.rows .row[data-id="${CSS.escape(st.sel || '')}"]`, nav), mk = $('.mark', nav);
      if (!row || !mk) return;
      $$('.rows .row', nav).forEach(r => r.classList.toggle('sel', r === row));
      const y = row.offsetTop, h = row.offsetHeight, y0 = markY;
      mk.style.height = h + 'px';
      if (anim && !STILL && y !== y0) {
        const lo = Math.min(y, y0), span = (Math.abs(y - y0) + h) / h;
        mk.getAnimations().forEach(a => a.cancel());
        mk.animate([{ transform: `translateY(${y0}px) scaleY(1)` }, { transform: `translateY(${lo}px) scaleY(${span})`, offset: .42 }, { transform: `translateY(${y}px) scaleY(1)` }],
          { duration: 420, easing: 'cubic-bezier(.3,1.2,.5,1)' });
      }
      mk.style.transform = `translateY(${y}px)`; markY = y;
    }
    function select(id, anim = true) { if (id === st.sel) return; st.sel = id; placeMark(anim); }

    /* ---------- wiring ---------- */
    function pickRow(b) {
      if (o.onRow && o.onRow(b.dataset.id) === false) return;
      select(b.dataset.id, true);
      b.classList.remove('bite'); void b.offsetWidth; b.classList.add('bite');
    }
    const out = k => { if (o.onOut) o.onOut(k); };
    if (o.home) $$('.zone.home .row', nav).forEach(b => b.addEventListener('click', () => { b.classList.remove('bite'); void b.offsetWidth; b.classList.add('bite'); out(b.dataset.id); }));
    else { $('.k-net', nav).addEventListener('click', () => out('network'));
      $('.k-map', nav).addEventListener('click', () => out('map'));
      $('.k-save', nav).addEventListener('click', saveNow); }
    $$('[data-tool]', nav).forEach(b => b.addEventListener('click', () => { if (o.onTool) o.onTool(b.dataset.tool); }));
    function setTool(id, f) { const b = $(`[data-tool="${CSS.escape(id)}"]`, nav); if (!b) return;
      if (f.icon) { const ic = $('.ic', b); if (ic) ic.outerHTML = ICON[f.icon] || ''; }
      if (f.short) $('.lb', b).textContent = f.short; if (f.help) b.dataset.help = f.help; }
    $('.k-open', nav).addEventListener('click', () => setOpen(!st.open));
    function wireRows() { $$('.rows .row', nav).forEach(b => b.addEventListener('click', () => pickRow(b))); }
    wireRows();
    const sb = $('[data-id="sort"]', nav);
    if (sb) { sb.addEventListener('click', cycleSort); $$('.chip', nav).forEach(c => c.addEventListener('click', () => pickSort(c.dataset.sort))); }
    function cycleSort() { if (!S.sorts) return; const i = S.sorts.findIndex(s => s[0] === st.sort); pickSort(S.sorts[(i + 1) % S.sorts.length][0]); }
    function setSort(k) {   // shows the sort; the rows re-rank when setRows brings the new leaders
      st.sort = k; const row = $('.k-sort', nav); if (!row) return;
      row.classList.remove('shuffle'); void row.offsetWidth; row.classList.add('shuffle');
      $$('.chip', nav).forEach(c => c.classList.toggle('on', c.dataset.sort === k));
    }
    function pickSort(k) { if (k === st.sort) return; setSort(k); if (o.onSort) o.onSort(k); }
    // the leaders re-rank in place: only the text in each row changes, the rows never move
    function setRows(rows) {
      ROWS = rows;
      rows.forEach(r => { const b = $(`.rows .row[data-id="${CSS.escape(r.id)}"]`, nav); if (!b) return;
        const c = $('.ct', b); if (c && r.n != null) c.textContent = r.n;
        if (r.kind === 'pos') { const L = $('.lead', b); L.innerHTML = leadHTML(r); if (!STILL) { L.classList.remove('reprint'); void L.offsetWidth; L.classList.add('reprint'); } }
        else if (r.sub) { const e = $('.wide em', b); if (e) e.textContent = r.sub; } });
    }
    function setOpen(v) {
      v = !!v; if (v === st.open) return;
      st.open = v; nav.classList.toggle('open', v); hidePv();
      const lb = $('.k-open .lb', nav); if (lb) lb.textContent = v ? 'CLOSE' : 'OPEN';
      if (!v) { closeRes(); const i = $('.k-find input', nav); if (i && document.activeElement === i) i.blur(); }
      if (o.onOpen) o.onOpen(v);
    }
    function setSave(s) { st.save = s; const b = $('.k-save', nav); if (b) b.className = b.className.replace(/\bs-\w+/, 's-' + s); }
    function saveNow() {
      if (st.save === 'saving') return; setSave('saving');
      setTimeout(() => { setSave('saved'); const b = $('.k-save', nav); b.classList.add('ticked'); setTimeout(() => b.classList.remove('ticked'), 1200); }, 1300);
    }

    /* ---------- Find: the input in the open Find row, results on a slip above it ---------- */
    const inp = $('.k-find input', nav), res = $('.k-find .ts-res', nav);
    let hits = [], hi = 0;
    function closeRes() { if (res) { res.classList.remove('on'); hits = []; } }
    function drawRes(q) {
      if (!res) return;
      q = String(q || '').trim(); if (!q || !o.onFind) { closeRes(); return; }
      hits = (o.onFind(q) || []).slice(0, 6); hi = 0;
      const re = new RegExp('(' + q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'i');
      res.innerHTML = hits.length ? hits.map((h, i) => `<button type="button" class="ts-ri${i === hi ? ' on' : ''}" role="option" data-i="${i}"><span class="tg">${esc(h.tag)}</span><b>${esc(h.name).replace(re, '<mark>$1</mark>')}</b><em>${esc(h.sub)}</em><span class="nn">${esc(h.n)}</span></button>`).join('')
        : `<div class="ts-none">Nobody by that name</div>`;
      res.classList.add('on');
    }
    function pickHit(i) { const h = hits[i]; if (!h) return; inp.value = h.name; closeRes(); inp.blur(); setOpen(false); if (o.onFindPick) o.onFindPick(h); }
    function focusFind() { if (!inp) return; if (!st.open) setOpen(true); setTimeout(() => { inp.focus({ preventScroll: true }); inp.select(); }, STILL ? 0 : 260); }
    if (inp) {
      $('[data-id="find"]', nav).addEventListener('click', focusFind);
      inp.addEventListener('input', () => drawRes(inp.value));
      inp.addEventListener('keydown', e => {
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); e.stopPropagation(); if (!hits.length) return; hi = (hi + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
          $$('.ts-ri', res).forEach((b, i) => b.classList.toggle('on', i === hi)); }
        else if (e.key === 'Enter') { e.preventDefault(); pickHit(hi); }
      });
      res.addEventListener('pointerdown', e => { const b = e.target.closest('.ts-ri'); if (b) { e.preventDefault(); pickHit(+b.dataset.i); } });
    }
    const find = { input: inp, set: q => { if (!inp) return; inp.value = q; drawRes(q); }, close: closeRes, focus: focusFind };

    /* ---------- row preview: 1 second rest, a pointermove restarts it, leaving hides it. Never instant. ---------- */
    let pvT = 0, pvRow = null;
    function hidePv() { clearTimeout(pvT); pvRow = null; pv.classList.remove('on'); }
    function armPv(row) { clearTimeout(pvT); pv.classList.remove('on'); pvRow = row; if (row) pvT = setTimeout(() => showPv(row), 1000); }
    function showPv(row) {
      const r = ROWS.find(x => x.id === row.dataset.id); if (!r || !r.pv) return;
      const P = r.pv;
      pv.innerHTML = `<div class="pv-h"><span>${esc(P.tag)}</span>${kbd(row.dataset.key)}</div>
        <div class="pv-b">${P.face !== undefined ? face(P.face, P.name, 'face big') : `<span class="pv-ic">${ICON[r.icon] || ''}</span>`}
          <div class="pv-t"><b>${esc(P.name)}</b><em>${esc(P.l1)}</em><em>${esc(P.l2)}</em></div>${P.big != null ? `<div class="pv-n"><b>${esc(P.big)}</b><i>${esc(P.bigl)}</i></div>` : ''}</div>`;
      // in rail units: the rail is not scaled inside the stage, so offsetTop and the rail widths are stage pixels
      const top = nav.offsetTop, y = row.offsetTop + row.closest('.rows').offsetTop + row.closest('.zone').offsetTop + $('.rail', nav).offsetTop + row.offsetHeight / 2 - 80;
      pv.style.left = ((st.open ? 132 + 452 + 4 : 132) + 16) + 'px';
      pv.style.top = Math.max(230 - top, Math.min(y, 830 - top)) + 'px';   // below the face cam line, above the board bar
      pv.classList.add('on');
    }
    nav.addEventListener('pointerover', e => { const row = e.target.closest('.rows .row'); if (row !== pvRow) { if (row) armPv(row); else hidePv(); } });
    nav.addEventListener('pointermove', () => { if (pvRow && !pv.classList.contains('on')) armPv(pvRow); }, { passive: true });
    nav.addEventListener('pointerleave', hidePv);
    nav.addEventListener('pointerdown', () => { if (pv.classList.contains('on')) hidePv(); });

    /* ---------- keys ---------- */
    const onKey = e => {
      const typing = e.target.matches && e.target.matches('input,textarea,select');
      const mine = typing && e.target === inp;
      if (e.key === 'Escape') { if (mine) { closeRes(); inp.blur(); } hidePv(); if (st.open) setOpen(false); return; }
      if (e.key === 'Tab') { if (typing && !mine) return; e.preventDefault(); if (mine) inp.blur(); setOpen(!st.open); return; }
      if (typing || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
      const k = e.key.toLowerCase();
      if (/^[1-9]$/.test(k)) { const b = $$('.rows .row', nav)[+k - 1]; if (b) { e.preventDefault(); pickRow(b); } return; }
      if (k === 'n' && !o.home) { $('.k-net', nav).classList.add('bite'); out('network'); return; }
      if (k === 'm' && !o.home) { out('map'); return; }
      if (k === 's') { cycleSort(); return; }
      if ((k === 'f' || k === '/') && inp) { e.preventDefault(); focusFind(); return; }
    };
    document.addEventListener('keydown', onKey);
    let dead = false;   // destroy(): the page swaps the rail (a new play) without leaving key listeners behind

    /* ---------- idle life: one small move at a time, at uneven gaps, only while the pointer rests ---------- */
    let lastMove = 0;
    stage.addEventListener('pointermove', () => { lastMove = performance.now(); }, { passive: true });
    function idle() {
      if (dead) return; setTimeout(idle, 1800 + Math.random() * 2600);
      if (STILL || document.hidden || performance.now() - lastMove < 1200) return;
      const rs = $$('.row.nv:not(.sel):not(:hover), .sech', nav).filter(r => r.querySelector('.ic'));
      if (!rs.length) return;
      const r = rs[Math.floor(Math.random() * rs.length)]; r.classList.add('nudge'); setTimeout(() => r.classList.remove('nudge'), 1400);
    }

    /* ---------- hover help: R7.help, with the key printed as a keycap ("N~Title|Body") ---------- */
    if (window.R7 && R7.help) {
      R7.help(stage);
      const card = $('.r7-help', stage);
      if (card) new MutationObserver(() => { const b = card.querySelector('b'); if (b && b.textContent.includes('~')) { const [k, t] = b.textContent.split('~'); b.innerHTML = `${kbd(k)}${esc(t)}`; } })
        .observe(card, { childList: true, subtree: true });
    }

    function intro() { if (STILL) return; nav.classList.remove('intro'); void nav.offsetWidth; nav.classList.add('intro'); setTimeout(() => nav.classList.remove('intro'), 1600); }
    placeMark(false); idle();
    return { el: nav, destroy() { dead = true; document.removeEventListener('keydown', onKey); nav.remove(); }, select, setSort, setRows, setTool, open: setOpen, isOpen: () => st.open, toast, find, intro, get sel() { return st.sel; }, get sort() { return st.sort; } };
  }
  window.TabSnap = { create, ICON };
})();
