/* prints.js: the four pack fronts, each its own design (sk-packs-r2, 2026-12-07, his round 2 notes). One set: the same
   foil, the same sewn twill family, the same type (Anton, Barlow Condensed), every word printed as solid matte ink on its
   own plate or with a dark outline, so the foil light never washes over it. The foil shine stays on the bare body and the
   crimped seals, at half the round 1 strength (spec.shine .5). The layouts differ on purpose:
     alabama  the emblem on top (the main mark), ALABAMA in white with a deep crimson outline, a houndstooth panel at the
              bottom with the playbook on a white plate. No Scheme Kings patch.
     veer     VEER N SHOOT on a gold band across the top, the emblem down the left, the three teams down the right as big
              sewn roundels (Baylor, Ole Miss, Tennessee: bigger and more important, not in the middle), the playbook
              under the emblem. No Scheme Kings patch.
     custom   CUSTOM across the top, the Scheme Kings crest emblem in the middle, the playbook (FIU PLAYBOOK) on a gold band.
     phenom   the three teams first, big, in an arc across the top (Alabama, Mississippi State, Miami), THE PHENOM in cream on
              a solid navy plate (it reads now), the emblem under it, the playbook at the bottom. NEW burst stays. No patch.
   Content: packs.js and pick-data.js only (title, side, playbook, logos, game). Nothing else is written on a pack.
   PackPrints.spec(p, kit) -> the pack.js spec of the front; PackPrints.back(p, kit) -> the back's colours and emblem.
   kit: { im (loaded images by path), emb (the emblem picture canvas), roundels (picture canvases by logo path), game } */
(function () {
  'use strict';
  const W = 440, H = 700;
  /* a sewn piece placed by the centre of its 200 unit design box (the picture covers -30..230) */
  const sewn = (c, cx, cy, S, rot, f = 1) => { const k = S / 200 * f; return { c, x: cx - 100 * k + c.cssOff * f, y: cy - 100 * k + c.cssOff * f, w: c.cssW * f, h: c.cssH * f, rot: rot || 0 }; };   /* f scales the sewn piece (12-15) */
  const slantOf = (dy, w) => -Math.atan2(dy, w);

  const LOOK = {
    alabama: { body: '#9E1B32', ink: '#FFFFFF', band: '#828A8F', hue: '#9E1B32' },
    veernshoot: { body: '#16181D', ink: '#FFB81C', band: '#FFB81C', hue: '#16181D' },
    custom: { body: '#1E54B7', ink: '#FFFFFF', band: '#F3B222', hue: '#1E54B7' },
    phenom: { body: '#1d3a78', ink: '#F3B222', band: '#F3B222', hue: '#13254A', NEW: { x: 318, y: 404 } },
    /* Madden 27 (2026-12-14): the same family for the four Madden packs (packs-madden.js) */
    widezone: { body: '#0B2265', ink: '#FFA300', band: '#FFA300', hue: '#0B2265', NEW: { x: 362, y: 30 } },   /* (12-14, his note) NEW up in the top right corner */
    younggun: { body: '#1A1D24', ink: '#FFFFFF', band: '#C8102E', hue: '#1A1D24' },
    seahawksd: { body: '#002244', ink: '#FFFFFF', band: '#69BE28', hue: '#002244' },
    mcustom: { body: '#1E54B7', ink: '#FFFFFF', band: '#F3B222', hue: '#1E54B7' },
  };

  const PRINT = {
    alabama(p, kit) {
      return { stickers: [sewn(kit.emb, 220, 268, 250)], print(api) {
        api.word(p.title, { font: '400 112px Anton', x: W / 2, y: 478, color: '#FFFFFF', stroke: '#3a0a14', strokeW: 14, track: 2, maxW: 386 });
        const top = c => { c.beginPath(); c.moveTo(-10, 522); c.lineTo(W + 10, 502); };
        const panel = c => { top(c); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.closePath(); };
        api.fill(panel, '#f4f1ea');
        api.houndstooth(panel, '#9E1B32', 6);
        api.stroke(top, '#828A8F', 9);
        api.stroke(c => { c.beginPath(); c.moveTo(-10, 531); c.lineTo(W + 10, 511); }, '#3a0a14', 2.5);
        const plate = c => { c.beginPath(); c.roundRect(34, 544, W - 68, 96, 8); };
        api.fill(plate, '#f7f5f0');
        api.stroke(c => { c.beginPath(); c.roundRect(41, 551, W - 82, 82, 5); }, '#9E1B32', 3);
        api.word(p.face || p.book, { font: '700 40px "Barlow Condensed"', x: W / 2, y: 590, color: '#9E1B32', track: 3, maxW: W - 110 });
        api.word(kit.game, { font: '700 30px "Barlow Condensed"', x: W / 2, y: 624, color: '#4b5054', track: 5, maxW: W - 110 });
      } };
    },
    veernshoot(p, kit) {
      const L = p.logos, R = kit.roundels, sl = slantOf(22, W + 20);
      return { stickers: [sewn(kit.emb, 126, 352, 214, -5), ...L.map((src, j) => sewn(R[src], 348, 300 + j * 118, 116, [4, -3, 5][j]))], print(api) {
        const band = c => { c.beginPath(); c.moveTo(-10, 158); c.lineTo(W + 10, 136); c.lineTo(W + 10, 214); c.lineTo(-10, 236); c.closePath(); };
        api.fill(band, '#FFB81C');
        api.stroke(c => { c.beginPath(); c.moveTo(-10, 246); c.lineTo(W + 10, 224); }, '#FFB81C', 3);
        api.word(p.title, { font: '400 76px Anton', x: W / 2, y: 218, rot: sl, color: '#16181D', track: 2, maxW: W - 40 });
        // the playbook under the emblem, left, gold on the black foil (matte)
        api.word(p.face || p.book, { font: '700 38px "Barlow Condensed"', x: 26, y: 520, align: 'left', color: '#FFB81C', track: 3, maxW: 250 });
        api.word(kit.game, { font: '700 30px "Barlow Condensed"', x: 26, y: 558, align: 'left', color: '#F4ECD8', track: 4, maxW: 250 });
        api.stroke(c => { c.beginPath(); c.moveTo(26, 576); c.lineTo(250, 576); }, '#FFB81C', 3);
      } };
    },
    custom(p, kit) {
      const sl = slantOf(24, W + 20);
      return { stickers: [sewn(kit.emb, 220, 378, 226)], print(api) {
        api.word(p.title, { font: '400 124px Anton', x: W / 2, y: 252, color: '#FFFFFF', stroke: '#0B1A3F', strokeW: 14, track: 2, maxW: 392 });
        const band = c => { c.beginPath(); c.moveTo(-10, 530); c.lineTo(W + 10, 506); c.lineTo(W + 10, 614); c.lineTo(-10, 638); c.closePath(); };
        api.fill(band, '#F3B222');
        api.stroke(c => { c.beginPath(); c.moveTo(-10, 520); c.lineTo(W + 10, 496); }, '#FFFFFF', 3);
        api.stroke(c => { c.beginPath(); c.moveTo(-10, 648); c.lineTo(W + 10, 624); }, '#FFFFFF', 3);
        api.word(p.face || p.book, { font: '700 46px "Barlow Condensed"', x: W / 2, y: 574, rot: sl, color: '#0B1A3F', track: 4, maxW: W - 70 });
        api.word(kit.game, { font: '700 32px "Barlow Condensed"', x: W / 2, y: 612, rot: sl, color: '#0B1A3F', track: 5, maxW: W - 70 });
      } };
    },
    phenom(p, kit) {
      const order = kit.order, R = kit.roundels;
      return { stickers: [...order.map((src, j) => sewn(R[src], [92, 220, 348][j], [200, 190, 200][j], 112, [-6, 0, 6][j])), sewn(kit.emb, 220, 494, 180)], print(api) {
        const plate = c => { c.beginPath(); c.roundRect(22, 258, W - 44, 140, 10); };
        api.fill(plate, '#0f1d3d');
        api.stroke(c => { c.beginPath(); c.roundRect(30, 266, W - 60, 124, 6); }, '#F3B222', 3);
        api.fill(c => { c.beginPath(); c.rect(W / 2 - 64, 254, 128, 40); }, '#0f1d3d');   /* (12-07) THE breaks the gold line instead of sitting on it */
        api.word('THE', { font: '700 34px "Barlow Condensed"', x: W / 2, y: 276, color: '#F3B222', track: 12 });
        const words = p.title.replace(/^THE /, '').replace(/ OFFENSE$/, '');
        api.word(words, { font: '400 100px Anton', x: W / 2, y: 384, color: '#F4ECD8', track: 3, maxW: W - 90 });
        api.word(p.face || p.book, { font: '700 38px "Barlow Condensed"', x: W / 2, y: 616, color: '#F3B222', track: 4, maxW: W - 80 });
        api.word(kit.game, { font: '700 30px "Barlow Condensed"', x: W / 2, y: 646, color: '#F4ECD8', track: 5, maxW: W - 80 });
      } };
    },
  };

  /* ---------- Madden 27 (2026-12-14) ----------
     widezone   (12-15, his pick A) the Young Guns layout in Rams royal and gold: the three teams in an arc on top, WIDE ZONE on
                a navy plate with a gold edge, the emblem under it, the playbook at the bottom
     younggun   the Phenom layout in charcoal and red: the three teams in an arc across the top (Patriots, Commanders, Bears),
                YOUNG GUNS in cream on a red edged plate, the emblem under it, the playbook at the bottom
     seahawksd  the Alabama layout in navy and action green: the emblem on top, SEAHAWKS in white, a wolf grey panel with a
                green rule at the bottom and the playbook on a white plate
     mcustom    the college Custom pack's print (the Scheme Kings crest), its own playbook */
  PRINT.widezone = (p, kit) => {   /* (12-15, his pick of the round 2 board: A, teams on top) the Young Guns layout in Rams royal and gold */
    const R = kit.roundels, L = p.logos;
    return { body: '#003594', stickers: [...L.map((src, j) => sewn(R[src], [96, 220, 344][j], [220, 206, 220][j], 116, [-6, 0, 6][j], .92)), sewn(kit.emb, 220, 506, 214, 0, .8)], print(api) {
      const plate = c => { c.beginPath(); c.roundRect(22, 276, W - 44, 128, 10); };
      api.fill(plate, '#0B1A3F');
      api.stroke(c => { c.beginPath(); c.roundRect(30, 284, W - 60, 112, 6); }, '#FFA300', 4);
      api.word(p.title, { font: '400 94px Anton', x: W / 2, y: 384, color: '#F4ECD8', track: 3, maxW: W - 86 });
      api.word(p.face || p.book, { font: '700 38px "Barlow Condensed"', x: W / 2, y: 616, color: '#FFA300', track: 4, maxW: W - 80 });
      api.stroke(c => { c.beginPath(); c.moveTo(110, 628); c.lineTo(W - 110, 628); }, '#FFA300', 3);
      api.word(kit.game, { font: '700 30px "Barlow Condensed"', x: W / 2, y: 658, color: '#F4ECD8', track: 5, maxW: W - 80 });
    } };
  };
  PRINT.younggun = (p, kit) => {
    const order = kit.order, R = kit.roundels;
    return { stickers: [...order.map((src, j) => sewn(R[src], [92, 220, 348][j], [200, 190, 200][j], 112, [-6, 0, 6][j])), sewn(kit.emb, 220, 494, 180)], print(api) {
      const plate = c => { c.beginPath(); c.roundRect(22, 262, W - 44, 132, 10); };
      api.fill(plate, '#0f1116');
      api.stroke(c => { c.beginPath(); c.roundRect(30, 270, W - 60, 116, 6); }, '#C8102E', 4);
      api.word(p.title, { font: '400 92px Anton', x: W / 2, y: 370, color: '#F4ECD8', track: 3, maxW: W - 90 });
      api.word(p.face || p.book, { font: '700 38px "Barlow Condensed"', x: W / 2, y: 616, color: '#F4ECD8', track: 4, maxW: W - 80 });
      api.stroke(c => { c.beginPath(); c.moveTo(110, 628); c.lineTo(W - 110, 628); }, '#C8102E', 3);
      api.word(kit.game, { font: '700 30px "Barlow Condensed"', x: W / 2, y: 658, color: '#ff5a6a', track: 5, maxW: W - 80 });
    } };
  };
  PRINT.seahawksd = (p, kit) => ({ stickers: [sewn(kit.emb, 220, 268, 250)], print(api) {
    api.word(p.title, { font: '400 100px Anton', x: W / 2, y: 478, color: '#FFFFFF', stroke: '#00142b', strokeW: 14, track: 2, maxW: 396 });
    const top = c => { c.beginPath(); c.moveTo(-10, 522); c.lineTo(W + 10, 502); };
    const panel = c => { top(c); c.lineTo(W + 10, H + 10); c.lineTo(-10, H + 10); c.closePath(); };
    api.fill(panel, '#A5ACAF');
    for (let k = -6; k < 16; k++) api.stroke(c => { c.beginPath(); c.moveTo(k * 34, H + 10); c.lineTo(k * 34 + 190, 500); }, 'rgba(0,34,68,.10)', 9);
    api.stroke(top, '#69BE28', 9);
    api.stroke(c => { c.beginPath(); c.moveTo(-10, 531); c.lineTo(W + 10, 511); }, '#00142b', 2.5);
    const plate = c => { c.beginPath(); c.roundRect(34, 544, W - 68, 96, 8); };
    api.fill(plate, '#f7f5f0');
    api.stroke(c => { c.beginPath(); c.roundRect(41, 551, W - 82, 82, 5); }, '#002244', 3);
    api.word(p.face || p.book, { font: '700 40px "Barlow Condensed"', x: W / 2, y: 590, color: '#002244', track: 3, maxW: W - 110 });
    api.word(kit.game, { font: '700 30px "Barlow Condensed"', x: W / 2, y: 624, color: '#4f8f1f', track: 5, maxW: W - 110 });
  } });
  PRINT.mcustom = PRINT.custom;

  function spec(p, kit, seed) {
    const look = LOOK[p.key], pr = PRINT[p.key](p, kit);
    return Object.assign({ body: look.body, ink: look.ink, tearInk: look.ink, band: look.band, seed, shine: .5, title: p.sub, year: p.title, team: p.face || p.book }, pr);
  }
  window.PackPrints = { spec, LOOK };
})();
