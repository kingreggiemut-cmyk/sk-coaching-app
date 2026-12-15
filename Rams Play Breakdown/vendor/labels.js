/* labels.js: King Reggie UI/UX style HEADERS and LABELS (ui-r1, 2026-12-04). Classic script, no build.
   Needs tokens.css + labels.css; dev-emblems.js (and the Oswald font) for KRLabel.dev.
   Pure functions, spec in, HTML string out (the TypeKit pattern from type-r1), so parts drop into any template.

   KRLabel.look(team)                      -> { dark, bright, brightInk, ink } picked from a teams.json entry
   KRLabel.vars(team)                      -> 'style' string setting --team-1/2 and the label inks for a wrapper
   KRLabel.tape(text, {tone:'white'|'kraft', rot, seed, ink})       white tape, team colour block type, torn ends
   KRLabel.plate({pos, first, last})       name plate: position chip + player name (call KRLabel.fit(root) once it is in the page)
   KRLabel.stats([[label, value], ...], {cols})   numbers with the stat label under each
   KRLabel.statLabel(text)                 the stat label alone
   KRLabel.burst({text:'NEW', team, size, rot})   die cut starburst sticker
   KRLabel.dev(trait, {size})              dev trait emblem as a status mark (devEmblem from dev-emblems.js)
   KRLabel.chip(team, {base})              team chip: logo + short name (base = path to lib/img/)
   KRLabel.fit(root)                       shrinks plate names to fit, 1 px at a time, never under the 28 px floor
   KRHead.page(word, {look:'printed'|'pressed'|'cream'})   the giant team word
   KRHead.section(title, {rot})            Anton title on a tape strip, thin rule runs on
   KRHead.small(text)                      Barlow Condensed small caps
   Entrances: add .kr-go to any ancestor; set --kr-d on a part for its delay. .kr-static turns motion off. */
(function (root) {
  'use strict';
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const rgb = h => { h = String(h).replace('#', ''); if (h.length === 3) h = h.replace(/./g, c => c + c); const n = parseInt(h, 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
  const lum = h => { const [r, g, b] = rgb(h).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  const shade = (h, k) => '#' + rgb(h).map(v => Math.round(v * (1 - k)).toString(16).padStart(2, '0')).join('');
  const contrast = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + .05) / (Math.min(A, B) + .05); };

  /* the two team colours sorted: dark carries plates and type, bright carries chips and stickers */
  function look(t) {
    const a = t.primary, b = t.secondary || t.primary;
    const dark = lum(a) <= lum(b) ? a : b, bright = dark === a ? b : a;
    const brightInk = contrast(bright, '#ffffff') >= contrast(bright, dark) ? '#ffffff' : dark;
    // ink on cream stock / white tape: the dark colour, deepened in its own hue until labels read at 4.5 to 1
    let ink = dark; for (let k = 0; k < 12 && contrast(ink, '#f3ecdd') < 4.5; k++) ink = shade(ink, .1);
    return { dark, bright, brightInk, ink };
  }
  function vars(t) {
    const L = look(t);
    return `--team-1:${L.dark};--team-1-ink:#ffffff;--team-2:${L.bright};--team-2-ink:${L.brightInk};--kr-ink-team:${L.ink};` +
      `--kr-tape-ink:${L.ink};--kr-label-ink:${L.ink};--kr-chip-name:${L.ink};--kr-head-ink:${L.ink};--kr-head-off:${L.bright};--kr-press:${t.primary}`;
  }

  /* torn tape ends as a % polygon (seeded), the a-varsity-v3 torn edge made size free */
  function torn(seed) {
    let s = (seed * 9301 + 49297) % 233280 || 7; const r = () => (s = (s * 9301 + 49297) % 233280) / 233280;
    const P = [];
    for (let x = 0; x <= 100; x += 10) P.push([x, r() * 3]);
    for (let y = 0; y <= 100; y += 9) P.push([100 - r() * 2.6 - (y % 27 === 0 ? 1.2 : 0), y]);
    for (let x = 100; x >= 0; x -= 10) P.push([x, 100 - r() * 3]);
    for (let y = 100; y >= 0; y -= 9) P.push([r() * 2.6 + (y % 36 === 0 ? 1.2 : 0), y]);
    return 'polygon(' + P.map(p => p[0].toFixed(1) + '% ' + p[1].toFixed(1) + '%').join(',') + ')';
  }
  const seedOf = t => [...String(t)].reduce((a, c) => a + c.charCodeAt(0), 0);

  function tape(text, o = {}) {
    const st = [`--kr-rot:${o.rot != null ? o.rot : -2}deg`]; if (o.ink) st.push(`--kr-tape-ink:${o.ink}`);
    return `<span class="kr-tape${o.tone === 'kraft' ? ' kr-tape--kraft' : ''}${o.cls ? ' ' + o.cls : ''}" style="${st.join(';')}">` +
      `<span class="kr-tape__body" style="clip-path:${torn(o.seed || seedOf(text))}"><i></i><b>${o.html || esc(text)}</b></span></span>`;
  }
  function plate(p) {
    return `<div class="kr-plate"><div class="kr-plate__pos">${esc(p.pos)}</div>` +
      `<div class="kr-plate__who"><span class="kr-plate__first">${esc(p.first)}</span><span class="kr-plate__last">${esc(p.last)}</span></div></div>`;
  }
  function stats(list, o = {}) {
    return `<div class="kr-stats" style="--kr-cols:${o.cols || 3}">` +
      list.map(([l, v]) => `<div class="kr-stat"><b>${esc(v)}</b><i>${esc(l)}</i></div>`).join('') + `</div>`;
  }
  const statLabel = t => `<span class="kr-statlabel">${esc(t)}</span>`;

  /* starburst: 20 points, white vinyl border, the print inside, a lamp gloss from the upper left */
  let bn = 0;
  function burst(o = {}) {
    const id = 'krb' + (++bn), L = look(o.team || { primary: '#13294b', secondary: '#ffcb05' });
    const fill = o.fill || (lum(L.bright) > .8 ? L.dark : L.bright), ink = o.ink || (contrast(fill, '#ffffff') >= contrast(fill, L.dark) ? '#ffffff' : L.dark);
    const pts = (R, r, n) => { let d = ''; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; d += (i ? 'L' : 'M') + (60 + rr * Math.cos(a)).toFixed(2) + ' ' + (60 + rr * Math.sin(a)).toFixed(2); } return d + 'Z'; };
    const text = esc(o.text || 'NEW');
    return `<span class="kr-burst" style="--kr-burst:${o.size || 120}px;--kr-rot:${o.rot != null ? o.rot : 10}deg"><svg viewBox="0 0 120 120">
<defs><linearGradient id="${id}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".5"/><stop offset=".42" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".12"/></linearGradient></defs>
<path d="${pts(58, 47, 20)}" fill="#fbf9f4" stroke="#e7e2d8" stroke-width=".8" stroke-linejoin="round"/>
<path d="${pts(51, 41, 20)}" fill="${fill}" stroke-linejoin="round"/>
<text x="60" y="${60 + 13}" text-anchor="middle" font-family="Anton, sans-serif" font-size="${text.length > 3 ? 30 : 37}" letter-spacing=".5" fill="${ink}">${text}</text>
<path d="${pts(58, 47, 20)}" fill="url(#${id}g)"/></svg></span>`;
  }
  function dev(trait, o = {}) {
    if (typeof root.devEmblem !== 'function') return '';
    return `<span class="kr-dev" style="--kr-dev:${o.size || 96}px">${root.devEmblem(trait, { id: 'krdev' + (++bn) })}</span>`;
  }
  function chip(t, o = {}) {
    return `<span class="kr-chip" style="--kr-chip-name:${look(t).ink}"><img src="${esc((o.base || '') + t.logo)}" alt=""><b>${esc(t.short)}</b></span>`;
  }
  function fit(rootEl) {
    (rootEl || document).querySelectorAll('.kr-plate__last').forEach(el => {
      el.style.fontSize = ''; let px = parseFloat(getComputedStyle(el).fontSize);
      while (el.scrollWidth > el.parentNode.clientWidth - 36 && px > 28) { px--; el.style.fontSize = px + 'px'; }
    });
  }

  const page = (word, o = {}) => `<h1 class="kr-page-head kr-page-head--${o.look || 'printed'}">${esc(word)}</h1>`;
  const section = (title, o = {}) => `<div class="kr-sec">${tape(title, { rot: o.rot != null ? o.rot : -1.4, seed: o.seed, html: esc(title) })}<i class="kr-sec__rule"></i></div>`;
  const small = text => `<h4 class="kr-small">${esc(text)}</h4>`;

  root.KRLabel = { look, vars, tape, plate, stats, statLabel, burst, dev, chip, fit, torn, contrast, lum };
  root.KRHead = { page, section, small };
})(window);
