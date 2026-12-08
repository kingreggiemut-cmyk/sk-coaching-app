/* signs.js: the neon sign, round 4 (sk-packs-r4, 2026-12-07). His pick from round 3: SIGN C, the full title on a black
   acrylic backboard cut to its shape, on neon3.js. His round 4 note: THE SCHEME ROOM more legible and clearly neon, so:
     - THE SCHEME ROOM in blue neon (the blue of the logo's S), COLLEGE FOOTBALL 27 stays gold, the logo as it was
     - thinner tubes (the middle of the letter stroke only) with a tighter glow, so the dark board shows between strokes
     - more space between the letters
     - breaks in the tube inside each letter: where two strokes meet, one stops short with a blacked out end (bent glass)
   The logo is traced from img/sk.png: the ring (warm white), the crown (gold), the S (blue), each the outline and an inner
   edge. Letters: Tilt Neon, a single stroke tube font, one tube per word.
   SchemeSigns.spec(img, text) -> { opts for NeonSign3.create } */
(function (root) {
  'use strict';
  const COL = { ring: '#FFE2B6', crown: '#FFC23A', s: '#3E9BFF', title: '#3E9BFF', kicker: '#FFC23A' };
  const FONT = '"Tilt Neon"';
  /* the logo's three shapes as masks (from the picture's own colours) */
  function logoMasks(img) {
    const w = img.naturalWidth || img.width, h = img.naturalHeight || img.height, src = document.createElement('canvas'); src.width = w; src.height = h;
    const x = src.getContext('2d'); x.drawImage(img, 0, 0); const d = x.getImageData(0, 0, w, h).data;
    const make = test => { const c = document.createElement('canvas'); c.width = w; c.height = h; const k = c.getContext('2d'), id = k.createImageData(w, h);
      for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], a = d[i * 4 + 3]; if (a > 128 && test(r, g, b)) { id.data[i * 4 + 3] = 255; } }
      k.putImageData(id, 0, 0); return c; };
    return { disc: make(() => true), crown: make((r, g, b) => r > 180 && r - b > 90), s: make((r, g, b) => b > 150 && b - r > 70) };
  }
  function logoParts(img, cx, cy, d, R) {
    const m = logoMasks(img), box = [cx - d / 2, cy - d / 2, d, d], draw = c => ctx => ctx.drawImage(c, box[0], box[1], d, d);
    const c1 = R + .7, gap = 2 * R + 3.2, rs = R * d / 200 * .74;   // the S is thinner than the crown: its tubes a size down so two fit
    return [
      { group: 'logo', color: COL.ring, R, mask: draw(m.disc), box, tubes: [c1, c1 + gap], clips: 2, order: 0 },
      { group: 'logo', color: COL.crown, R, mask: draw(m.crown), box, tubes: [c1, c1 + gap - .6], clips: 0, order: 2 },
      { group: 'logo', color: COL.s, R: rs, mask: draw(m.s), box, tubes: [rs + .7, rs + .7 + 2 * rs + 2.2], clips: 0, order: 4 },
    ];
  }
  /* one tube per word, set in Tilt Neon on one line, fitted to maxW */
  function wordParts(text, x, base, size, maxW, color, track, order, clips, look) {
    const k = document.createElement('canvas').getContext('2d'); let s = size;
    const setF = () => { k.font = `400 ${s}px ${FONT}`; k.letterSpacing = track + 'px'; };
    setF(); while (k.measureText(text).width > maxW && s > 20) { s -= 2; setF(); }
    const words = text.split(' '), sp = k.measureText(' ').width; let cx = x; const out = [];
    words.forEach((w, j) => { const m = k.measureText(w), wd = m.width, asc = m.actualBoundingBoxAscent, des = m.actualBoundingBoxDescent;
      const X = cx, font = `400 ${s}px ${FONT}`;
      out.push(Object.assign({ group: 'words', color, R: 3, tubes: 'stroke', box: [X - 4, base - asc - 4, wd + 8, asc + des + 8], clips: clips, order: order + j * .7,
        mask: ctx => { ctx.font = font; ctx.letterSpacing = track + 'px'; ctx.textBaseline = 'alphabetic'; ctx.fillText(w, X, base); } }, look || {}));
      cx += wd + sp; });
    return { parts: out, right: cx - sp - track, size: s };
  }
  /* the title's tube look: the middle half of the stroke lit, a blue (not white) core, a tight glow, breaks at the joins */
  const TITLE = { tubeK: .66, core: .6, glowK: .75, gaps: 1.7 };
  function spec(img, text) {
    const cx = 150, cy = 108, d = 196, R = 3.5, tx = 298;
    const kick = wordParts(text.kicker, tx + 2, 80, 46, 700, COL.kicker, 5, 6, 0);
    const title = wordParts(text.title, tx, 194, 132, 1160, COL.title, 16, 8, 1, TITLE);
    const right = Math.max(kick.right, title.right);
    const parts = logoParts(img, cx, cy, d, R).concat(kick.parts, title.parts);
    const o = { w: 1560, h: 262, parts, beat: .2,
      pool: { x: (cx + right) / 2, y: cy, rx: (right - cx) * .62 + 160, ry: 200, color: '#9CC8FF' },
      wire: { group: 'logo', from: [cx - d * .36, cy + d * .35], to: [-30, 254] } };
    const rr = d / 2 + 10, bx = cx, by = 30, bw = right + 50 - cx, bh = 172;
    o.board = { y0: 0, y1: 240, path: c => { c.beginPath(); c.arc(cx, cy, rr, 0, Math.PI * 2); c.roundRect(bx, by, bw, bh, 16); },
      caps: [[bx + bw - 18, by + 16], [bx + bw - 18, by + bh - 16], [cx + rr + 26, by + 16], [cx + rr + 26, by + bh - 16]] };
    o.wire.from = [cx - rr * .72, cy + rr * .69];
    return { type: false, titleLeft: 300, opts: o };
  }
  root.SchemeSigns = { spec, COL };
})(window);
