/* emblems.js: the four scheme emblems for the pack fronts (sk-packs-r2, 2026-12-07). One family: style C sewn tackle twill
   (emblems-r3, the dev trait emblems, the same twill as the badges on the Varsity V4 cards), drawn by style-c.js. Each
   scheme gets its own cut shape and motif, the word strip carries its side of the ball (the pack prints the name big).
     alabama  a houndstooth roundel (crimson check woven into white twill), a white disc, the script A cut from crimson
              twill (its own outline, from img/lg_bama2.png), a crimson swallowtail banner: DEFENSE
     veer     a black pentagon in gold satin, a gold twill fork: one stem, two arrows (the read: give it or keep it), a black
              strip: OFFENSE
     custom   the Scheme Kings crest: a navy crown and circle in gold satin, a gold twill crown with satin balls, a white
              disc, the S cut from blue twill (the S of img/sk.png), a blue strip: OFFENSE
     phenom   a navy diamond in gold satin, a royal blue diamond with a tack stitch, a gold star with three cream comet tails
              (the phenom streaking in), a slanted navy strip: OFFENSE
   The team logos on Veer N Shoot and Phenom are sewn roundels in the same twill: a ring in the school's colour with a satin
   edge in its second colour, a white twill face with the logo printed on it (the weave shows through the ink).
   SchemeEmblems.define(images) registers them with EMB3.C (images: the loaded logos by path). Keys: SchemeEmblems.KEY[pack];
   SchemeEmblems.roundel(path, img) -> the key of that logo's roundel. */
(function () {
  'use strict';
  const PI = Math.PI;
  const poly = pts => c => { c.beginPath(); pts.forEach((p, i) => i ? c.lineTo(p[0], p[1]) : c.moveTo(p[0], p[1])); c.closePath(); c.fill(); };
  const dots = list => c => list.forEach(([x, y, r]) => { c.beginPath(); c.arc(x, y, r, 0, PI * 2); c.fill(); });
  const union = (...fs) => c => fs.forEach(f => f(c));
  const rrect = (x0, y0, x1, y1, r) => c => { c.beginPath(); c.roundRect(x0, y0, x1 - x0, y1 - y0, r); c.fill(); };
  const rot = (f, cx, cy, deg) => c => { c.save(); c.translate(cx, cy); c.rotate(deg * PI / 180); c.translate(-cx, -cy); f(c); c.restore(); };
  const starPts = (cx, cy, R, r, n = 5, a0 = -PI / 2) => { const o = []; for (let i = 0; i < n * 2; i++) { const a = a0 + i * PI / n, rr = i % 2 ? r : R; o.push([cx + rr * Math.cos(a), cy + rr * Math.sin(a)]); } return o; };
  /* an arrow: a shaft from (x0, y0) to a head at (x1, y1) */
  function arrow(x0, y0, x1, y1, w, hw, hl) {
    const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, nx = -uy, ny = ux, bx = x1 - ux * hl, by = y1 - uy * hl;
    return [[x0 + nx * w / 2, y0 + ny * w / 2], [bx + nx * w / 2, by + ny * w / 2], [bx + nx * hw, by + ny * hw], [x1, y1], [bx - nx * hw, by - ny * hw], [bx - nx * w / 2, by - ny * w / 2], [x0 - nx * w / 2, y0 - ny * w / 2]];
  }
  /* a tapered comet tail: wide at the star, a point at the far end */
  function tail(x0, y0, x1, y1, w0) { const dx = x1 - x0, dy = y1 - y0, L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    return [[x0 + nx * w0 / 2, y0 + ny * w0 / 2], [x1 + nx * 1.2, y1 + ny * 1.2], [x1 - nx * 1.2, y1 - ny * 1.2], [x0 - nx * w0 / 2, y0 - ny * w0 / 2]]; }
  /* the S of the Scheme Kings logo on its own: the blue pixels of img/sk.png, cropped to their box */
  function blueOnly(img) {
    const w = img.naturalWidth, h = img.naturalHeight, c = document.createElement('canvas'); c.width = w; c.height = h;
    const x = c.getContext('2d'); x.drawImage(img, 0, 0); const id = x.getImageData(0, 0, w, h), d = id.data;
    let x0 = w, y0 = h, x1 = 0, y1 = 0;
    for (let i = 0; i < w * h; i++) { const r = d[i * 4], g = d[i * 4 + 1], b = d[i * 4 + 2], blue = b > 150 && b - r > 70 && d[i * 4 + 3] > 40;
      if (!blue) d[i * 4 + 3] = 0; else { const px = i % w, py = (i / w) | 0; if (px < x0) x0 = px; if (px > x1) x1 = px; if (py < y0) y0 = py; if (py > y1) y1 = py; } }
    x.putImageData(id, 0, 0);
    const o = document.createElement('canvas'); o.width = x1 - x0 + 1; o.height = y1 - y0 + 1; o.getContext('2d').drawImage(c, -x0, -y0);
    o.naturalWidth = o.width; o.naturalHeight = o.height; return o;
  }
  /* draw an image fitted (aspect kept) and centred in a box, in design units */
  const fitImg = (im, X, Y, W, H) => c => { const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, s = Math.min(W / iw, H / ih);
    c.drawImage(im, X + (W - iw * s) / 2, Y + (H - ih * s) / 2, iw * s, ih * s); };

  const GOLD = '#F3B222', GOLD_HI = '#ffe08a';
  const KEY = { alabama: 'packalabama', veernshoot: 'packveer', custom: 'packcustom', phenom: 'packphenom',
    widezone: 'packwidezone', younggun: 'packyounggun', seahawksd: 'packseahawksd', mcustom: 'packcustom' };   // Madden 27 (2026-12-14); mcustom wears the college Custom crest

  function define(im) {
    const C = window.EMB3.C;
    C.define(KEY.alabama, { word: 'DEFENSE', mat: 'foil', stagger: 170, needle: 320, drift: .2, sheen: .8,
      layers: [
        { id: 'ring', draw: dots([[100, 84, 84]]), twill: '#f4f1ea', angle: -14, pattern: { kind: 'houndstooth', ink: '#9E1B32', cell: 2.05, angle: 0, alpha: 1 },
          borders: [{ c: '#eceff1', w: 1.6 }, { c: '#9E1B32', w: 5.6 }, { c: '#3a0a14', w: 2 }] },
        { id: 'disc', draw: dots([[100, 84, 58]]), twill: '#f7f5f0', angle: 20, borders: [{ c: '#828A8F', w: 3.4 }, { c: '#4b5054', w: 1.2 }] },
        { id: 'a', draw: fitImg(im['img/lg_bama2.png'], 56, 38, 88, 90), twill: '#9E1B32', angle: 24, borders: [{ c: '#828A8F', w: 2.4 }] },
        { id: 'banner', draw: poly([[0, 140], [200, 140], [186, 159], [200, 178], [0, 178], [14, 159]]), twill: '#9E1B32', borders: [{ c: '#f4f2ee', w: 2.8 }, { c: '#4a0c18', w: 1.2 }],
          text: { s: 'DEFENSE', x: 100, y: 159, h: 21, w: 132, ink: '#ffffff', outline: '#4a0c18' } },
      ] });
    C.define(KEY.veernshoot, { word: 'OFFENSE', mat: 'gold', stagger: 170, needle: 330, drift: .22, sheen: .9,
      layers: [
        { id: 'back', draw: poly([[100, 0], [196, 56], [182, 182], [18, 182], [4, 56]]), twill: '#16181D', metal: 1,
          borders: [{ c: GOLD_HI, w: 1.6, metal: 1 }, { c: '#FFB81C', w: 5.6, metal: 1 }, { c: '#0b0c0f', w: 2 }] },
        { id: 'face', draw: poly([[100, 18], [178, 64], [166, 166], [34, 166], [22, 64]]), twill: '#2b2e35', angle: 20, borders: [{ c: '#FFB81C', w: 1.8, metal: 1 }], zig: '#8a7440' },
        { id: 'fork', draw: union(poly([[92, 98], [108, 98], [108, 138], [92, 138]]),
            poly(arrow(100, 104, 50, 40, 15, 17, 24)), poly(arrow(100, 104, 150, 40, 15, 17, 24)), dots([[100, 101, 11]])),
          twill: '#FFB81C', angle: -24, metal: 1, borders: [{ c: '#fff1c8', w: 2.2, metal: 1 }, { c: '#3a2a00', w: 1 }] },
        { id: 'strip', draw: rrect(14, 134, 186, 172, 3), twill: '#111215', borders: [{ c: '#FFB81C', w: 2.8, metal: 1 }], metal: 1,
          text: { s: 'OFFENSE', x: 100, y: 153, h: 21, w: 128, ink: '#FFB81C', outline: '#000000' } },
      ] });
    const S = blueOnly(im['img/sk.png']);
    C.define(KEY.custom, { word: 'OFFENSE', mat: 'gold', stagger: 160, needle: 320, drift: .22, sheen: .9,
      layers: [
        { id: 'back', draw: union(dots([[100, 108, 80], [38, 16, 11], [100, 2, 12], [162, 16, 11]]), poly([[46, 70], [38, 16], [72, 40], [100, 2], [128, 40], [162, 16], [154, 70]])),
          twill: '#0B1A3F', metal: 1, borders: [{ c: GOLD_HI, w: 1.6, metal: 1 }, { c: GOLD, w: 5.4, metal: 1 }, { c: '#06102a', w: 2 }] },
        { id: 'crown', draw: poly([[56, 66], [50, 26], [77, 48], [100, 16], [123, 48], [150, 26], [144, 66]]), twill: GOLD, angle: 22, metal: 1, borders: [{ c: '#fff1c8', w: 2.2, metal: 1 }] },
        { id: 'balls', draw: dots([[48, 22, 8], [100, 12, 9], [152, 22, 8]]), satinFill: '#f5c43c', borders: [{ c: '#6b4a00', w: 1.4 }], metal: 1 },
        { id: 'disc', draw: dots([[100, 112, 60]]), twill: '#f6f4ee', angle: -14, borders: [{ c: '#1E54B7', w: 3 }, { c: '#0B1A3F', w: 1.2 }] },
        { id: 's', draw: fitImg(S, 64, 64, 72, 86), twill: '#1f5fe8', angle: 24, borders: [{ c: '#ffffff', w: 2.2 }, { c: '#0B1A3F', w: 1 }] },
        { id: 'strip', draw: rrect(14, 150, 186, 186, 4), twill: '#1E54B7', borders: [{ c: GOLD, w: 2.8, metal: 1 }], metal: 1,
          text: { s: 'OFFENSE', x: 100, y: 168, h: 21, w: 128, ink: '#ffffff', outline: '#0B1A3F' } },
      ] });
    C.define(KEY.phenom, { word: 'OFFENSE', mat: 'gold', stagger: 160, needle: 320, drift: .22, sheen: .9,
      layers: [
        { id: 'back', draw: poly([[100, 0], [198, 92], [100, 186], [2, 92]]), twill: '#13254A', metal: 1,
          borders: [{ c: GOLD_HI, w: 1.6, metal: 1 }, { c: GOLD, w: 5.6, metal: 1 }, { c: '#0a1530', w: 2 }] },
        { id: 'face', draw: poly([[100, 20], [176, 92], [100, 166], [24, 92]]), twill: '#1d3a78', angle: 20, borders: [{ c: '#e9eef8', w: 2 }], zig: '#8fa8d8' },
        { id: 'tails', draw: union(poly(tail(112, 72, 34, 128, 16)), poly(tail(122, 84, 62, 150, 12)), poly(tail(102, 62, 30, 96, 10))),
          twill: '#F4ECD8', angle: -36, borders: [{ c: GOLD, w: 1.8, metal: 1 }] },
        { id: 'star', draw: poly(starPts(128, 60, 36, 15)), twill: GOLD, angle: 24, metal: 1, borders: [{ c: '#fff1c8', w: 2.2, metal: 1 }, { c: '#5a3d00', w: 1 }] },
        { id: 'strip', draw: rot(rrect(8, 128, 192, 164, 3), 100, 146, -7), twill: '#13254A', borders: [{ c: GOLD, w: 2.8, metal: 1 }], metal: 1,
          text: { s: 'OFFENSE', x: 100, y: 146, h: 21, w: 128, rot: -7, ink: GOLD, outline: '#0a1530' } },
      ] });
    /* ---------- Madden 27 (2026-12-14) ----------
       widezone   a royal shield in gold satin, five cream twill dots (the line stepping together), the gold run arrow
                  sweeping wide then turning up the field (the stretch), a royal strip: OFFENSE
       younggun   a charcoal hexagon in red satin, a cream face, three gold stars (the three young quarterbacks) over a brown
                  twill football with white laces, a red strip: OFFENSE
       seahawksd  a navy shield in action green satin, a wolf grey face, three green dots deep (the three high shell) over a
                  navy V, a navy swallowtail banner: DEFENSE */
    const sweep = [];   // the stretch path: flat along the line out wide, then it turns up the field
    for (let x = 34; x <= 128; x += 8) sweep.push([x, 98]);
    for (let k = 1; k <= 10; k++) { const a = PI / 2 - PI / 2 * k / 10; sweep.push([128 + 26 * Math.cos(a), 72 + 26 * Math.sin(a)]); }
    const band = (pts, w) => { const L = [], Rr = []; pts.forEach((q, i) => { const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], dx = b[0] - a[0], dy = b[1] - a[1], d = Math.hypot(dx, dy) || 1;
      L.push([q[0] - dy / d * w / 2, q[1] + dx / d * w / 2]); Rr.push([q[0] + dy / d * w / 2, q[1] - dx / d * w / 2]); }); return L.concat(Rr.reverse()); };
    const tip = sweep[sweep.length - 1];
    C.define(KEY.widezone, { word: 'OFFENSE', mat: 'gold', stagger: 170, needle: 330, drift: .22, sheen: .9,
      layers: [
        { id: 'back', draw: poly([[8, 4], [192, 4], [192, 112], [100, 190], [8, 112]]), twill: '#0B2265', metal: 1,
          borders: [{ c: '#ffe3a0', w: 1.6, metal: 1 }, { c: '#FFA300', w: 5.6, metal: 1 }, { c: '#050f30', w: 2 }] },
        { id: 'face', draw: poly([[24, 20], [176, 20], [176, 106], [100, 170], [24, 106]]), twill: '#1846B8', angle: 20, borders: [{ c: '#FFA300', w: 1.8, metal: 1 }], zig: '#8fa8d8' },
        { id: 'line', draw: dots([[48, 122, 8], [74, 122, 8], [100, 122, 8], [126, 122, 8], [152, 122, 8]]), twill: '#F4ECD8', angle: -20, borders: [{ c: '#0B2265', w: 1.4 }] },
        { id: 'run', draw: union(poly(band(sweep, 15)), poly(arrow(tip[0], tip[1] + 4, tip[0], 22, 14, 19, 24))),
          twill: '#FFA300', angle: -24, metal: 1, borders: [{ c: '#fff1c8', w: 2.2, metal: 1 }, { c: '#3a2a00', w: 1 }] },
        { id: 'strip', draw: rrect(14, 138, 186, 174, 3), twill: '#0B2265', borders: [{ c: '#FFA300', w: 2.8, metal: 1 }], metal: 1,
          text: { s: 'OFFENSE', x: 100, y: 156, h: 21, w: 128, ink: '#FFA300', outline: '#000000' } },
      ] });
    const hex = []; for (let k = 0; k < 6; k++) { const a = -PI / 2 + k * PI / 3; hex.push([100 + 96 * Math.cos(a), 94 + 92 * Math.sin(a)]); }
    const hexIn = hex.map(([x, y]) => [100 + (x - 100) * .8, 94 + (y - 94) * .8]);
    C.define(KEY.younggun, { word: 'OFFENSE', mat: 'gold', stagger: 160, needle: 320, drift: .22, sheen: .9,
      layers: [
        { id: 'back', draw: poly(hex), twill: '#1A1D24', metal: 1, borders: [{ c: '#ff8a8a', w: 1.6, metal: 1 }, { c: '#C8102E', w: 5.6, metal: 1 }, { c: '#07080b', w: 2 }] },
        { id: 'face', draw: poly(hexIn), twill: '#F4ECD8', angle: 20, borders: [{ c: '#C8102E', w: 2 }] },
        { id: 'stars', draw: union(poly(starPts(62, 58, 17, 7)), poly(starPts(100, 48, 21, 8.5)), poly(starPts(138, 58, 17, 7))), twill: GOLD, angle: 24, metal: 1, borders: [{ c: '#fff1c8', w: 2, metal: 1 }, { c: '#5a3d00', w: 1 }] },
        { id: 'ball', draw: c => { c.beginPath(); c.ellipse(100, 104, 42, 24, -.18, 0, PI * 2); c.fill(); }, twill: '#7a3b16', angle: -30, borders: [{ c: '#2a1205', w: 2 }] },
        { id: 'laces', draw: rot(union(rrect(76, 102, 124, 107, 2), rrect(84, 96, 88, 113, 1.5), rrect(94, 96, 98, 113, 1.5), rrect(104, 96, 108, 113, 1.5), rrect(114, 96, 118, 113, 1.5)), 100, 104, -10),
          satinFill: '#ffffff', borders: [{ c: '#2a1205', w: .8 }] },
        { id: 'strip', draw: rrect(14, 138, 186, 172, 3), twill: '#C8102E', borders: [{ c: '#F4ECD8', w: 2.8 }], metal: 1,
          text: { s: 'OFFENSE', x: 100, y: 155, h: 21, w: 128, ink: '#ffffff', outline: '#4a0410' } },
      ] });
    C.define(KEY.seahawksd, { word: 'DEFENSE', mat: 'foil', stagger: 170, needle: 320, drift: .2, sheen: .8,
      layers: [
        { id: 'back', draw: poly([[10, 6], [190, 6], [190, 96], [100, 172], [10, 96]]), twill: '#002244', metal: 1,
          borders: [{ c: '#c8f0a8', w: 1.6, metal: 1 }, { c: '#69BE28', w: 5.6, metal: 1 }, { c: '#00142b', w: 2 }] },
        { id: 'face', draw: poly([[26, 22], [174, 22], [174, 90], [100, 152], [26, 90]]), twill: '#A5ACAF', angle: -14, borders: [{ c: '#002244', w: 2 }] },
        { id: 'deep', draw: dots([[60, 50, 13], [100, 42, 13], [140, 50, 13]]), twill: '#69BE28', angle: 20, borders: [{ c: '#00142b', w: 1.6 }] },
        { id: 'v', draw: poly([[54, 76], [76, 76], [100, 112], [124, 76], [146, 76], [100, 140]]), twill: '#002244', angle: 24, borders: [{ c: '#f4f2ee', w: 2.4 }] },
        { id: 'banner', draw: poly([[0, 140], [200, 140], [186, 159], [200, 178], [0, 178], [14, 159]]), twill: '#002244', borders: [{ c: '#69BE28', w: 2.8 }, { c: '#00142b', w: 1.2 }],
          text: { s: 'DEFENSE', x: 100, y: 159, h: 21, w: 132, ink: '#ffffff', outline: '#00142b' } },
      ] });
  }
  /* the school colours of each roundel: ring, satin edge */
  const RND = { 'img/lg_baylor.png': ['#154734', '#FFB81C'], 'img/lg_olemiss.png': ['#12284B', '#CE202F'], 'img/lg_tenn.png': ['#FF8200', '#FFFFFF'],
    'img/lg_bama.png': ['#9E1B32', '#FFFFFF'], 'img/lg_msu.png': ['#702E3E', '#C2C5C8'], 'img/lg_mia.png': ['#005030', '#F47321'],
    'img/lg_49ers.png': ['#AA0000', '#B3995D'], 'img/lg_rams.png': ['#003594', '#FFA300'], 'img/lg_dolphins.png': ['#008E97', '#FC4C02'],
    'img/lg_patriots.png': ['#002244', '#C60C30'], 'img/lg_commanders.png': ['#5A1414', '#FFB612'], 'img/lg_bears.png': ['#0B162A', '#C83803'] };
  function roundel(src, img) {
    const k = 'rnd' + src.replace(/^img\/lg_|\.png$/g, '').replace(/[^a-z]/g, ''), [c1, c2] = RND[src] || ['#13254A', '#F3B222'];
    window.EMB3.C.define(k, { word: '', mat: 'vinyl', stagger: 150, needle: 280, drift: .16, sheen: .7,
      layers: [
        { id: 'ring', draw: dots([[100, 100, 96]]), twill: c1, angle: -14, borders: [{ c: c2, w: 6 }, { c: '#101010', w: 1.6 }] },
        { id: 'face', draw: dots([[100, 100, 80]]), twill: '#f6f4ee', angle: 20, borders: [{ c: '#cfc8b8', w: 2 }], logo: { img, x: 30, y: 30, w: 140, h: 140 } },
      ] });
    return k;
  }
  window.SchemeEmblems = { define, KEY, roundel };
})();
