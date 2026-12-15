/* sign.js: the Scheme Kings name sign over the wall (round 3, 2026-12-05). His note: the name bar should be designed and
   animated, from the Vault logo pieces he liked: the neon sign, the shine reveal and the logo that breaks through the word.
   Two signs, both pure functions of their clock e (seconds since the sign starts), so the scrubber and Download PNG agree.
     SKSign.neon(canvas, o)   a neon box sign: a black glass fronted box drops in on its cables, the team logo and the
                              scheme word strike as tubes (Finish2.neon, logofx-r3), then ONE shine sweep crosses the glass.
     SKSign.hang(canvas, o)   round 5: each word in big die cut cream letters under its own steel rail on two cables;
                              they rotate down one after the other, then the team logo rushes from far behind through
                              the gap to the front (the hp-spot-r1 Word move), its hit kicks the words out on their
                              cables, and it lands with the shine reveal (Finish2.shine: halo, one ring, one sweep).
   o = { logo: Image, word: 'WIDE ZONE', c1: '#AA0000', c2: '#B3995D' }.  sign.frame(e, hum, still)
*/
(function (root) {
  'use strict';
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const k01 = (t, a, d) => clamp((t - a) / d, 0, 1);
  const eOut = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const eIn = k => Math.pow(clamp(k, 0, 1), 3);
  const sstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
  const back = (x, c = 1.4) => { x = clamp(x, 0, 1); return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); };
  const lerp = (a, b, k) => a + (b - a) * k;
  const hex = h => { h = h.replace('#', ''); return [0, 2, 4].map(i => parseInt(h.slice(i, i + 2), 16)); };
  const toHex = a => '#' + a.map(v => Math.round(clamp(v, 0, 255)).toString(16).padStart(2, '0')).join('');
  const bright = (h, f) => toHex(hex(h).map(v => v + (255 - v) * f));      // a tube colour: the team colour lit up
  const mix = (h, f) => toHex(hex(h).map(v => v * f));
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const hash = (i, j) => { let h = Math.imul(i * 374761393 + j * 668265263, 1274126177); h ^= h >>> 13; return ((Math.imul(h, 1103515245) >>> 0) % 10000) / 10000; };
  const asImg = c => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.src = c.toDataURL(); });
  /* the word set in Anton as a white mask, sized to fit w x h (the neon reads its edges) */
  function wordMask(word, w, h, fs) {
    const c = mk(w, h), x = c.getContext('2d'); x.font = `400 ${fs}px Anton`;
    const m = x.measureText(word), s = Math.min(1, (w - 20) / m.width); x.font = `400 ${fs * s}px Anton`;
    const mm = x.measureText(word), cap = mm.actualBoundingBoxAscent;
    x.fillStyle = '#fff'; x.fillText(word, (w - mm.width) / 2, (h + cap) / 2);
    return c;
  }

  /* ------------------------------------------------------------------ the neon box sign */
  async function neon(cv, o) {
    const W = cv.width, H = cv.height, x = cv.getContext('2d');
    const B = { x: 70, y: 26, w: W - 140, h: 172, r: 16 };
    const lc = mk(220, 200), wc = mk(B.w - 270, 200);
    const nl = Finish2.neon(lc, { color: bright(o.c1, .38), box: [.05, .05, .9, .9], tube: 4.4, inset: 999, clips: false, cable: false, pool: false });
    const nw = Finish2.neon(wc, { color: bright(o.c2, .22), box: [.02, .1, .96, .8], tube: 4.4, inset: 999, clips: false, cable: false, pool: false });
    nl.setLogo(o.logo); nw.setLogo(await asImg(wordMask(o.word, wc.width, 200, 168)));
    /* inside the logo's neon ring: the logo itself as a backlit acrylic face, lit by the same circuit */
    const lit = mk(220, 200); { const lx = lit.getContext('2d'), s = Math.min(.9 * 220 / o.logo.naturalWidth, .9 * 200 / o.logo.naturalHeight) * .86, w = o.logo.naturalWidth * s, h = o.logo.naturalHeight * s;
      lx.drawImage(o.logo, (220 - w) / 2, (200 - h) / 2, w, h); }
    /* the box: black lacquer back, brass frame, glass front (built once) */
    const box = mk(W, H), b = box.getContext('2d');
    const rr = (p, i) => { p.beginPath(); p.roundRect(B.x + i, B.y + i, B.w - 2 * i, B.h - 2 * i, B.r - i * .6); };
    b.save(); b.shadowColor = 'rgba(0,0,0,.6)'; b.shadowBlur = 26; b.shadowOffsetY = 14; rr(b, 0); b.fillStyle = '#0b0a0c'; b.fill(); b.restore();
    const bk = b.createLinearGradient(0, B.y, 0, B.y + B.h); bk.addColorStop(0, '#18161a'); bk.addColorStop(1, '#0a090b'); rr(b, 8); b.fillStyle = bk; b.fill();
    for (let k = 0; k < 120; k++) { b.fillStyle = `rgba(255,255,255,${.012 + hash(k, 3) * .02})`; b.fillRect(B.x + 8 + hash(k, 1) * (B.w - 16), B.y + 8, 1, B.h - 16); }   // brushed back
    const brass = b.createLinearGradient(0, B.y, 0, B.y + B.h); brass.addColorStop(0, '#f2d79a'); brass.addColorStop(.18, '#a9813f'); brass.addColorStop(.55, '#6e5124'); brass.addColorStop(.85, '#c9a35c'); brass.addColorStop(1, '#5b411a');
    b.lineWidth = 7; b.strokeStyle = brass; rr(b, 3.5); b.stroke();
    b.lineWidth = 1.2; b.strokeStyle = 'rgba(255,240,200,.55)'; rr(b, 1); b.stroke(); b.strokeStyle = 'rgba(0,0,0,.7)'; rr(b, 7.5); b.stroke();
    [[B.x + 18, B.y + 18], [B.x + B.w - 18, B.y + 18], [B.x + 18, B.y + B.h - 18], [B.x + B.w - 18, B.y + B.h - 18]].forEach(([sx, sy]) => {
      const g = b.createRadialGradient(sx - 1.5, sy - 1.5, .5, sx, sy, 5); g.addColorStop(0, '#f6e2b0'); g.addColorStop(1, '#5d4420'); b.fillStyle = g; b.beginPath(); b.arc(sx, sy, 4.6, 0, 7); b.fill();
      b.strokeStyle = 'rgba(40,25,8,.8)'; b.lineWidth = 1.4; b.beginPath(); b.moveTo(sx - 3, sy - 1); b.lineTo(sx + 3, sy + 1); b.stroke(); });
    const glass = mk(W, H), gl = glass.getContext('2d');   // the glass front: a faint sheen top left
    const gs = gl.createLinearGradient(B.x, B.y, B.x + B.w * .5, B.y + B.h); gs.addColorStop(0, 'rgba(255,255,255,.07)'); gs.addColorStop(.35, 'rgba(255,255,255,.015)'); gs.addColorStop(1, 'rgba(255,255,255,0)');
    rr(gl, 8); gl.fillStyle = gs; gl.fill(); gl.fillStyle = 'rgba(255,255,255,.10)'; gl.fillRect(B.x + 14, B.y + 9, B.w - 28, 1.5);
    const cab = [B.x + 150, B.x + B.w - 150];
    function frame(e, hum, still) {
      x.clearRect(0, 0, W, H); if (e <= 0) return;
      /* it drops in on its cables and settles with a small swing */
      const k = k01(e, 0, .55), drop = (1 - back(k, 1.2)) * -150, sw = Math.sin(k01(e, .2, 1.1) * Math.PI * 2.5) * (1 - k01(e, .2, 1.1)) * .9;
      x.save(); x.globalAlpha = clamp(e / .12, 0, 1);
      x.strokeStyle = '#2a2a30'; x.lineWidth = 2.5; cab.forEach(cx => { x.beginPath(); x.moveTo(cx, 0); x.lineTo(cx, B.y + drop + 2); x.stroke(); });
      x.translate(W / 2, B.y + drop); x.rotate(sw * Math.PI / 180); x.translate(-W / 2, -B.y);
      x.drawImage(box, 0, 0);
      /* the tubes: the logo strikes first, the word after it, each letter on its own beat */
      x.save(); x.beginPath(); x.roundRect(B.x + 8, B.y + 8, B.w - 16, B.h - 16, B.r - 5); x.clip();
      const lv = nl.frame((e - .45) * 1.45, hum, still) || [0], lw = nw.frame((e - .7) * 1.45, hum + 3.1, still) || [0];
      const a = Math.max(...lv);
      const wl = lw.reduce((p, q) => p + q, 0) / Math.max(1, lw.length);
      if (a > 0) { const pool = (cx, r, c, v) => { const g = x.createRadialGradient(cx, B.y + B.h / 2, 0, cx, B.y + B.h / 2, r); g.addColorStop(0, `rgba(${c},${(.22 * v).toFixed(3)})`); g.addColorStop(1, `rgba(${c},0)`); x.fillStyle = g; x.fillRect(B.x, B.y, B.w, B.h); };
        pool(B.x + 146, 260, hex(bright(o.c1, .38)).join(','), a); }
      if (wl > 0) { const g = x.createRadialGradient(B.x + 640, B.y + B.h / 2, 0, B.x + 640, B.y + B.h / 2, 520); g.addColorStop(0, `rgba(${hex(bright(o.c2, .22)).join(',')},${(.2 * wl).toFixed(3)})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(B.x, B.y, B.w, B.h); }   /* one light pool per circuit group, spread across the whole board */
      if (a > 0) { x.save(); x.globalAlpha = clamp(a * 1.1, 0, 1); x.shadowColor = `rgba(255,236,220,${(.8 * a).toFixed(3)})`; x.shadowBlur = 22; x.drawImage(lit, B.x + 36, B.y - 14); x.restore(); }
      else { x.save(); x.globalAlpha = .28; x.drawImage(lit, B.x + 36, B.y - 14); x.restore(); }   // unlit: the dark acrylic
      x.drawImage(lc, B.x + 36, B.y - 14); x.drawImage(wc, B.x + 250, B.y - 14);
      x.restore();
      x.drawImage(glass, 0, 0);
      /* ONE shine sweep across the glass once every tube is lit, then it rests */
      const p = k01(e, 2.0, .95);
      if (p > 0 && p < 1) { const q = sstep(0, 1, p), a = Math.sin(Math.PI * p), sx = B.x - 200 + (B.w + 400) * q;
        x.save(); x.beginPath(); x.roundRect(B.x, B.y, B.w, B.h, B.r); x.clip(); x.translate(sx, B.y + B.h / 2); x.rotate(.38);
        const g = x.createLinearGradient(-90, 0, 90, 0); g.addColorStop(0, 'rgba(255,248,232,0)'); g.addColorStop(.5, `rgba(255,250,240,${.32 * a})`); g.addColorStop(1, 'rgba(255,248,232,0)');
        x.globalCompositeOperation = 'screen'; x.fillStyle = g; x.fillRect(-90, -300, 180, 600); x.restore(); }
      x.restore();
    }
    return { frame, dur: 3.0 };
  }

  /* ------------------------------------------------------------------ the hanging word sign (round 5)
     His notes: not the neon look; the big white blocky letters he liked (the Vault's Through the word, hp-spot-r1), but
     hung, not floating. Each word is die cut cream letters with the team colour edge, bolted under its own steel rail
     on two cables. The rails rotate down from the top one after the other and swing, then the team logo rushes from far
     behind through the gap to the front, and its hit kicks both words out on their cables; they swing back and settle.
     The logo lands with the shine reveal (Finish2.shine). */
  /* the logo's enclosed holes (clear pixels the outside cannot reach) filled with a colour; the outside stays clear */
  async function solid(img, col) {
    const W = img.naturalWidth, H = img.naturalHeight, c = mk(W, H), g = c.getContext('2d'); g.drawImage(img, 0, 0);
    const id = g.getImageData(0, 0, W, H), d = id.data, seen = new Uint8Array(W * H), st = [];
    const clear = i => d[i * 4 + 3] < 40;
    for (let x = 0; x < W; x++) { st.push(x, x + (H - 1) * W); } for (let y = 0; y < H; y++) { st.push(y * W, y * W + W - 1); }
    while (st.length) { const i = st.pop(); if (seen[i] || !clear(i)) continue; seen[i] = 1; const x = i % W, y = (i - x) / W;
      if (x > 0) st.push(i - 1); if (x < W - 1) st.push(i + 1); if (y > 0) st.push(i - W); if (y < H - 1) st.push(i + W); }
    let n = 0; const [r, gg, b] = hex(col);
    for (let i = 0; i < W * H; i++) if (!seen[i] && d[i * 4 + 3] < 250) { const a = d[i * 4 + 3] / 255; d[i * 4] = d[i * 4] * a + r * (1 - a); d[i * 4 + 1] = d[i * 4 + 1] * a + gg * (1 - a); d[i * 4 + 2] = d[i * 4 + 2] * a + b * (1 - a); d[i * 4 + 3] = 255; n++; }
    if (!n) return img; g.putImageData(id, 0, 0);
    return asImg(c);
  }
  async function hang(cv, o) {
    const W = cv.width, H = cv.height, x = cv.getContext('2d');
    /* the name splits into two hung words at the most even break (VEER N | SHOOT), and the type shrinks to fit the stage */
    const parts = o.word.split(' '); let cut = 1;
    for (let i = 1; i < parts.length; i++) if (Math.abs(parts.slice(0, i).join(' ').length - parts.slice(i).join(' ').length) < Math.abs(parts.slice(0, cut).join(' ').length - parts.slice(cut).join(' ').length)) cut = i;
    const words = parts.length > 1 ? [parts.slice(0, cut).join(' '), parts.slice(cut).join(' ')] : [o.word, ''];   /* one word (OREGON): the logo hangs after it, no empty second rail */
    const GAP = 210, PY = 16, RAIL = 12, DROP = 12, ED = 10, face = '#F4ECDA', deep = mix(o.c1, .55);
    x.font = '400 196px Anton'; const wide = words.reduce((a, w) => a + [...w].reduce((q, ch) => q + x.measureText(ch).width + 6, 34), GAP);   // as the letters are laid: one by one, 6 apart, 20 each side
    const FS = Math.floor(196 * Math.min(1, (W - 90) / wide));
    x.font = `400 ${FS}px Anton`;
    const cap = Math.ceil(x.measureText('H').actualBoundingBoxAscent), track = 6;
    /* each word, built once: the steel rail, a hanger tab per letter, the letters with their die cut edge */
    const P = words.map((w, j) => {
      if (!w) return { c: null, PW: 0, PH: 0, side: 1, empty: true };
      const ws = [...w].map(ch => x.measureText(ch).width), tw = ws.reduce((a, b) => a + b + track, -track);
      const PW = Math.ceil(tw + 40), PH = RAIL + DROP + cap + ED + 6, c = mk(PW, PH), b = c.getContext('2d');
      b.font = `400 ${FS}px Anton`;
      const st = b.createLinearGradient(0, 0, 0, RAIL); st.addColorStop(0, '#9aa0a8'); st.addColorStop(.45, '#4a4f56'); st.addColorStop(1, '#22252a');
      b.fillStyle = st; b.beginPath(); b.roundRect(0, 0, PW, RAIL, 4); b.fill();
      b.fillStyle = 'rgba(255,255,255,.35)'; b.fillRect(4, 1.5, PW - 8, 1.2);
      let lx = 20; const base = RAIL + DROP + cap;
      ws.forEach((lw, i) => {
        if (w[i] === ' ') { lx += lw + track; return; }   // a space: no letter, no hanger
        b.fillStyle = '#2a2d32'; b.fillRect(lx + lw / 2 - 5, RAIL - 2, 10, DROP + 8);          // the hanger tab from the rail into the letter
        b.fillStyle = 'rgba(255,255,255,.2)'; b.fillRect(lx + lw / 2 - 5, RAIL - 2, 1.5, DROP + 8);
        for (let d = ED; d >= 1; d--) { b.fillStyle = d > ED - 3 ? '#1a0604' : deep; b.fillText(w[i], lx + d * .45, base + d); }   // the die cut edge in the team colour
        b.fillStyle = face; b.fillText(w[i], lx, base);
        const g = b.createLinearGradient(0, base - cap, 0, base); g.addColorStop(0, 'rgba(255,255,255,.2)'); g.addColorStop(.5, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(90,60,30,.18)');
        b.fillStyle = g; b.fillText(w[i], lx, base);
        lx += lw + track;
      });
      return { c, PW, PH, side: j ? 1 : -1 };
    });
    const tot = P[0].PW + GAP + P[1].PW, L0 = (W - tot) / 2;
    P[0].hx = L0 + P[0].PW / 2; P[1].hx = L0 + P[0].PW + GAP + P[1].PW / 2;
    /* the logo with the Vault shine: its own slab edge, halo, one ring, one sweep */
    /* the logo fits the gap and the letter height, whatever its shape (an oval, a script, a tall letter) */
    /* ck-network round 3 (his note: a hard line where the light gets cut off round the logo): the shine's canvas now has
       room for its whole halo (the logo sits in the middle half); and a logo with a hole (the Oregon O) gets the hole
       filled in the sign's cream, so the shine's light does not show through as a grey disc */
    o.logo = await solid(o.logo, '#EDE3CC');
    const la = o.logo.naturalWidth / o.logo.naturalHeight, lw = Math.min(GAP + 70, (cap + 50) * la), lh = lw / la;
    const sc = mk(Math.round(lw / .5), Math.round(lh / .5)), sh = Finish2.shine(sc, { box: [.25, .25, .5, .5], light: '#FFE9C8', edge: 'rgba(40,0,0,.62)' }); sh.setLogo(o.logo);
    const GX = L0 + P[0].PW + GAP / 2, GY = PY + RAIL + DROP + cap / 2 + 4;
    const TL = 1.2, TX = TL + .34;   // the logo starts its run, and the moment it reaches the words
    function pose(p, j, e, idle) {
      const k = k01(e, j * .18, .62), flip = (1 - back(k, 1.6)) * 90;                       // 90 is flat, 0 is hanging
      const settle = k01(e, j * .18 + .3, 1.1), rock = Math.sin(settle * Math.PI * 3) * (1 - settle) * 3 * p.side;
      const gk = e - TX, kick = gk > 0 ? Math.sin(gk * 7.5) * Math.exp(-gk * 2.6) * 9 * p.side : 0;   // the logo's hit kicks the word out
      return { flip, rot: rock + kick + idle * p.side, on: k > 0 };
    }
    function drawLogo(e, front) {
      const k = k01(e, TL, .46); if (k <= 0) return;
      const s = k < 1 ? lerp(.1, 1.2, eIn(k)) : lerp(1.2, 1, back(k01(e, TL + .46, .4), 1.6));
      if ((s < .8 && k < 1) === front) return;                                                 // behind the words until it reaches them
      const rz = lerp(10, 0, eOut(k01(e, TL, .8))), y = GY + lerp(-30, 0, eOut(k));
      sh.frame(Math.max(.16, e - TX + .16));
      x.save(); x.translate(GX, y); x.rotate(rz * Math.PI / 180);
      if (!front) { x.globalAlpha = clamp(k * 4, 0, 1); x.filter = `brightness(${lerp(.25, .8, k).toFixed(2)})`; }
      else { x.save(); x.filter = 'brightness(0) blur(12px)'; x.globalAlpha = .5; x.scale(s, s); x.drawImage(o.logo, -lw / 2 + 16, -lh / 2 + 20, lw, lh); x.restore(); }   // its shadow falls on the words: the logo's own shape, not its box
      if (k < 1) [.86, .72].forEach((f, q) => { x.save(); x.globalAlpha *= .22 / (q + 1); x.scale(s * f, s * f); x.drawImage(sc, -sc.width / 2, -sc.height / 2); x.restore(); });
      x.scale(s, s); x.drawImage(sc, -sc.width / 2, -sc.height / 2); x.restore();
    }
    function frame(e, hum, still) {
      x.clearRect(0, 0, W, H); if (e <= 0) return;
      const idle = still ? 0 : .35 * Math.sin(hum * .9) * k01(e, 3, 1);
      drawLogo(e, false);
      P.forEach((p, j) => {
        if (p.empty) return; const q = pose(p, j, e, idle); if (!q.on) return;
        const sy = Math.cos(q.flip * Math.PI / 180), dark = Math.sin(q.flip * Math.PI / 180);
        const a = q.rot * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a);
        x.strokeStyle = '#3a3d44'; x.lineWidth = 2.5;   // the two cables from the top of the screen to the rail
        [-p.PW / 2 + 40, p.PW / 2 - 40].forEach(dx => { x.beginPath(); x.moveTo(p.hx + dx, -4); x.lineTo(p.hx + dx * ca, PY + dx * sa); x.stroke(); });
        x.save(); x.translate(p.hx, PY); x.rotate(a); x.scale(1, Math.max(.02, Math.abs(sy))); x.translate(-p.PW / 2, 0);
        x.save(); x.shadowColor = 'rgba(0,0,0,.55)'; x.shadowBlur = 18; x.shadowOffsetY = 12; x.drawImage(p.c, 0, 0); x.restore();
        if (dark > .02) { x.globalCompositeOperation = 'source-atop'; x.fillStyle = `rgba(0,0,0,${(.7 * dark).toFixed(3)})`; x.fillRect(0, 0, p.PW, p.PH); }   // turned away from us it reads darker
        x.restore();
      });
      const f = 1 - eOut(k01(e, TX, .3));   // the hit: a short flash in the gap
      if (e > TX && f > 0) { const g = x.createRadialGradient(GX, GY, 0, GX, GY, 200); g.addColorStop(0, `rgba(255,246,226,${(.7 * f).toFixed(3)})`); g.addColorStop(1, 'rgba(255,246,226,0)');
        x.save(); x.globalCompositeOperation = 'lighter'; x.fillStyle = g; x.fillRect(GX - 220, GY - 220, 440, 440); x.restore(); }
      drawLogo(e, true);
    }
    return { frame, dur: TL + 2.1 };
  }

  root.SKSign = { neon, hang };
})(window);
