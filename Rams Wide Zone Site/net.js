/* net.js: the Rams Wide Zone network (2026-12-13, the Phenom Offense network of 2026-12-07 rebranded for the Rams book,
   Madden 27). The Scheme Kings TV network (sk-rotunda-r3, round 7, THE default) as the main navigation: no map, the
   camera starts just below the wall looking up, the 32 Madden logos spin round us on the way up, then it levels out at
   the wall. RAMS WIDE ZONE with the Rams logo on the sign. The climb plays on the first visit only; after that it opens
   on the wall. Every TV is a door: picking one pushes into it and its screen opens over the wall (index.html#install,
   #plays, #sheet, #drives, #board, #hp). Attack It opens the film room (screens/attack, #attack), his questions answered
   with his staged Rams reads (data/attack-data.js, src/build-attack.py). Story opens the deep dive on the desk
   (screens/story, #story; his video https://youtu.be/WFCCBOgz_80, wired 2026-12-14).
   Copied from rot.js and changed in place; the sky, the sets, the emblems, the power on and the sign are rot.js's own. */
(async function () {
  'use strict';
  const Q = new URLSearchParams(location.search);
  const BOARD = window.BOARD || 'wall';
  const STATIC = Q.get('static') === '1';
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const stage = document.getElementById('stage'), world = document.getElementById('world');
  /* the corner pieces (lib/nav/corner.js, his asks 2026-12-08): DATABASE and SCHEME ROOM side by side top left on the wall,
     the full screen tab top right on every screen (the install's N OF 23 sits beside it) */
  const CORNER = KRCorner.mount({ stage, side: 'left', tiles: [
    { id: 'db', icon: 'db', word: 'DATABASE', href: '../scheme-database/madden/index.html?view=books', help: 'Playbook Database|Every Madden 27 scheme and every play.' },
    { id: 'room', icon: 'room', word: 'SCHEME ROOM', href: '../Scheme%20Room/index.html?game=madden', help: 'The Scheme Room|Every Madden 27 scheme pack. Open one to pick an install.' }] });   /* (2026-12-14) the Madden database and the Madden Scheme Room */
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const hx = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
  const k01 = (t, a, b) => clamp((t - a) / (b - a), 0, 1);
  const eOut = k => 1 - Math.pow(1 - clamp(k, 0, 1), 3);
  const eOut5 = k => 1 - Math.pow(1 - clamp(k, 0, 1), 5);
  const eIO = k => { k = clamp(k, 0, 1); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
  const lerp = (a, b, k) => a + (b - a) * k;
  function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
  window.onerror = (m) => { document.body.dataset.err = String(m); };
  if (STATIC) stage.classList.add('static');

  const PHONE = !!(window.KRPhone && KRPhone.is);   // phones get the wall as a column of TVs (phoneWall, 2026-12-08)
  if (window.KRPhone) KRPhone.on(() => location.reload());
  function fit() { const S = (PHONE ? Math.max : Math.min)(innerWidth / 1920, innerHeight / 1080); stage.style.transform = `scale(${S})`;
    if (PHONE) document.documentElement.style.setProperty('--pk', ((Math.min(innerWidth, 520) - 28) / GL.cw).toFixed(4)); }
  addEventListener('resize', fit); if (!PHONE) fit();

  { const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), d = x.createImageData(256, 256), r = rng(7);
    for (let i = 0; i < d.data.length; i += 4) { const v = r(); d.data[i] = 90; d.data[i + 1] = 70; d.data[i + 2] = 40; d.data[i + 3] = v < .5 ? 0 : (v - .5) * 52; }
    x.putImageData(d, 0, 0); document.documentElement.style.setProperty('--grain', `url(${c.toDataURL()})`); }

  await Promise.all(['400 100px Anton', '700 40px "Barlow Condensed"', '800 40px "Barlow Condensed"', '500 30px Barlow'].map(f => document.fonts.load(f)));
  const D = window.NET, GEO = window.NET_GEO, N = D;
  const loadImg = src => new Promise(ok => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = src; });

  /* ---------------- the night sky (the network's living sky, in 49ers red and gold): the base night, a milky way
     drifting across, aurora curtains over the horizon, three searchlights sweeping up, a shooting star now and then ---------------- */
  const rgbOf = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)).join(',');
  const SC1 = N.c1, SC2 = N.c3;
  function mk2(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  /* the sky draws at half resolution and the page stretches it to 1920 x 1080 (his pick 2026-12-08, the speed pass): a quarter of the pixels */
  const SKYC = $('#sky').getContext('2d'); SKYC.setTransform(.5, 0, 0, .5, 0, 0); SKYC.imageSmoothingQuality = 'high';
  const BASE = (() => { const c = mk2(1920, 1080), x = c.getContext('2d'), g = x.createLinearGradient(0, 0, 0, 1080);
    g.addColorStop(0, '#03061a'); g.addColorStop(.5, '#0a1636'); g.addColorStop(.84, '#17264c'); g.addColorStop(1, '#2c2a3c');
    x.fillStyle = g; x.fillRect(0, 0, 1920, 1080);
    const low = x.createRadialGradient(960, 1200, 60, 960, 1200, 820); low.addColorStop(0, `rgba(${rgbOf(SC1)},.30)`); low.addColorStop(1, `rgba(${rgbOf(SC1)},0)`);
    x.fillStyle = low; x.fillRect(0, 0, 1920, 1080); return c; })();
  const NEB = (() => { const W = 2600, H = 900, c = mk2(W, H), x = c.getContext('2d'), r = rng(31);
    const cols = ['120,90,200', '70,140,210', '200,120,190', rgbOf(SC1), '230,200,150'];
    for (let i = 0; i < 420; i++) { const u = r(), px = u * W, py = H / 2 + (r() - .5) * H * .55 * (1 - Math.abs(u - .5)) + Math.sin(u * 7) * 60, rad = 40 + r() * 170;
      const g = x.createRadialGradient(px, py, 0, px, py, rad), cc = cols[Math.floor(r() * cols.length)];
      g.addColorStop(0, `rgba(${cc},${(.035 + r() * .05).toFixed(3)})`); g.addColorStop(1, `rgba(${cc},0)`); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
    x.globalCompositeOperation = 'destination-out';
    for (let i = 0; i < 70; i++) { const px = r() * W, py = H / 2 + (r() - .5) * 140, rad = 30 + r() * 90, g = x.createRadialGradient(px, py, 0, px, py, rad);
      g.addColorStop(0, 'rgba(0,0,0,.45)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(px - rad, py - rad, rad * 2, rad * 2); }
    x.globalCompositeOperation = 'source-over';
    for (let i = 0; i < 900; i++) { const u = r(), px = u * W, py = H / 2 + (r() - .5) * H * .5 * (1 - Math.abs(u - .5)); x.fillStyle = `rgba(235,240,255,${(.2 + r() * .5).toFixed(2)})`; x.fillRect(px, py, r() < .9 ? 1 : 2, 1); }
    return c; })();
  const hash1 = n => { let v = Math.imul((n | 0) ^ 0x9e3779b9, 2654435761); v ^= v >>> 15; return ((v >>> 0) % 10000) / 10000; };
  function drawSky(h, roll) {
    const c = SKYC; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.drawImage(BASE, 0, 0);
    c.save(); c.translate(960, 430); c.rotate((-17 + roll * .25) * Math.PI / 180); c.globalAlpha = .9;
    const dx = -1300 + ((h * 7) % 400) - 200; c.drawImage(NEB, dx, -450); c.drawImage(NEB, dx - 2600, -450); c.restore(); c.globalAlpha = 1;
    c.globalCompositeOperation = 'lighter';
    [[SC1, .2, 0, 640], [SC2, .11, 2.1, 700], [SC1, .12, 4.2, 600]].forEach(([col, al, ph, base]) => {
      const rgb = rgbOf(col); c.beginPath(); c.moveTo(-20, 1080);
      for (let x = -20; x <= 1940; x += 24) { const y = base + 70 * Math.sin(x / 260 + h * .35 + ph) + 40 * Math.sin(x / 97 - h * .6 + ph * 2) + 26 * Math.sin(x / 41 + h * 1.1); c.lineTo(x, y); }
      c.lineTo(1940, 1080); c.closePath(); const g = c.createLinearGradient(0, base - 120, 0, 1080);
      g.addColorStop(0, `rgba(${rgb},0)`); g.addColorStop(.18, `rgba(${rgb},${al})`); g.addColorStop(.55, `rgba(${rgb},${(al * .35).toFixed(3)})`); g.addColorStop(1, `rgba(${rgb},0)`);
      c.fillStyle = g; c.fill(); });
    [[260, .21, 0, 16], [1010, .15, 2.4, 11], [1700, .18, 4.4, 18]].forEach(([bx, sp, ph, sw]) => {
      const a = (-90 + sw * Math.sin(h * sp + ph) + (bx - 960) / 60) * Math.PI / 180, L = 1500, half = 3.4 * Math.PI / 180;
      const g = c.createLinearGradient(bx, 1120, bx + Math.cos(a) * L, 1120 + Math.sin(a) * L); g.addColorStop(0, 'rgba(255,246,220,.13)'); g.addColorStop(.6, 'rgba(255,246,220,.04)'); g.addColorStop(1, 'rgba(255,246,220,0)');
      c.fillStyle = g; c.beginPath(); c.moveTo(bx - 8, 1120); c.lineTo(bx + Math.cos(a - half) * L, 1120 + Math.sin(a - half) * L); c.lineTo(bx + Math.cos(a + half) * L, 1120 + Math.sin(a + half) * L); c.lineTo(bx + 8, 1120); c.fill(); });
    [[3.9, 0], [6.7, 1.9]].forEach(([per, off], slot) => {
      const u = (h + off) / per, n = Math.floor(u), f = (u - n) * per; if (f > .75) return;
      const sx = 200 + hash1(n * 7 + slot) * 1500, sy = 40 + hash1(n * 13 + slot + 5) * 380, ang = (150 + hash1(n * 3 + slot) * 30) * Math.PI / 180, len = 520;
      const k = eOut(f / .75), hx2 = sx + Math.cos(ang) * len * k, hy2 = sy + Math.sin(ang) * len * k, tail = 170 * Math.sin(Math.PI * k), al = Math.sin(Math.PI * k);
      const g = c.createLinearGradient(hx2, hy2, hx2 - Math.cos(ang) * tail, hy2 - Math.sin(ang) * tail); g.addColorStop(0, `rgba(255,252,240,${(.95 * al).toFixed(3)})`); g.addColorStop(1, 'rgba(255,252,240,0)');
      c.strokeStyle = g; c.lineWidth = 2.2; c.lineCap = 'round'; c.beginPath(); c.moveTo(hx2, hy2); c.lineTo(hx2 - Math.cos(ang) * tail, hy2 - Math.sin(ang) * tail); c.stroke(); });
    c.globalCompositeOperation = 'source-over';
  }
  const STARS = (() => { const r = rng(5), out = [];
    for (let i = 0; i < 700; i++) { const z = r() < .7 ? 0 : r() < .7 ? 1 : 2;
      out.push({ x: r() * 1920, y: r() * 1080, z, s: [.7, 1.1, 1.7][z] * (.7 + r() * .6), a: [.45, .7, .95][z] * (.6 + r() * .4), tw: r() * 6.28, sp: .4 + r() * 1.3, warm: r() < .12 }); }
    return out; })();
  function drawStars(roll, speed, now, warp = 0) {   // the stars turn with the roll; shooting up into them they streak out from the middle
    const c = $('#stars').getContext('2d'); c.clearRect(0, 0, 1920, 1080);
    const a0 = roll * Math.PI / 180, CS = [.2, .35, .5].map(k => [Math.cos(a0 * k), Math.sin(a0 * k)]);
    /* one colour per star kind and the strength as globalAlpha (no new colour string per star per frame: the speed check 2026-12-08) */
    let col = ''; c.lineCap = 'round';
    STARS.forEach(s => {
      const dx = s.x - 960, dy = s.y - 540, [ca, sa] = CS[s.z];
      const x = 960 + dx * ca - dy * sa, y = 540 + dx * sa + dy * ca;
      let a = s.a; if (!STATIC && speed < .02) a *= .72 + .28 * Math.sin(now / 1000 * s.sp + s.tw);
      const want = s.warm ? 'rgb(255,226,180)' : 'rgb(230,238,255)'; if (want !== col) { col = want; c.fillStyle = col; c.strokeStyle = col; }
      c.globalAlpha = a;
      if (warp > .02) { const ux = x - 960, uy = y - 540, d = Math.hypot(ux, uy) || 1, L = warp * [26, 60, 120][s.z] * (.4 + d / 900);
        c.lineWidth = s.s * 1.6; c.beginPath(); c.moveTo(x, y); c.lineTo(x - ux / d * L, y - uy / d * L); c.stroke(); }
      else { c.beginPath(); c.arc(x, y, s.s, 0, 7); c.fill(); }
    });
    c.globalAlpha = 1;
  }

  /* ---------------- the play diagrams for the area previews (the site's card engine, as images) ---------------- */
  const svgSrc = g => { let s = drawCard(g); if (!/xmlns=/.test(s.slice(0, 200))) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(s); };
  const CARDIMG = {};
  await Promise.all([...new Set(N.plays.map(p => p.slug))].map(async sl => { if (GEO[sl]) CARDIMG[sl] = await loadImg(svgSrc(GEO[sl])); }));


  /* ---------------- the logo stars (round 2, his note): the scheme's own game only. A Madden scheme flies the 32 Madden
     map pins; a CFB scheme will fly the college books. Each pin ignites off the map into a star (white core, team colour
     halo, four point flare, a comet trail), they swarm around us on the way up, then shoot off ahead into the sky. ---------------- */
  const P = 900, YL = -6200, Y0 = YL + 2600;                     // the perspective; just below the wall, and the wall
  const LOGOS = D.sky.map((L, i, arr) => {   /* the 32 Madden logos (ROT.pins, a Madden scheme), no map to lift off */
    const r = rng(40 + i), n = arr.length;
    const o = Object.assign({}, L, { i, R: 480 + r() * 480, phi0: i * 360 / n + r() * 9, dir: i % 2 ? 1 : -1, w: 34 + r() * 30,
      h0: -1500 + r() * 1300, te: 2.0 + r() * .7, tw: r() * 6.28 });
    o.rgb = (L.c1 || '#8aa0c8').replace('#', '').match(/../g).map(h => parseInt(h, 16));
    return o;
  });
  await Promise.all(LOGOS.map(async L => { L.img = await loadImg(`./img/lg/${L.logo}`); }));

  /* ---------------- the eight areas (the 49ers eight). Built: Install, All Plays, Attack It, Call Sheet, Drives, Board, History & Personnel;
     each is a route (go) whose screen opens over the wall. Story is the deep dive (2026-12-14) ---------------- */
  const card = sl => CARDIMG[sl] ? `<div class="art"><img src="${CARDIMG[sl].src}" alt=""></div>` : '<div class="art"></div>';   // as an image, so a still can serialise it
  const soon = (name, cls) => () => `<div class="scene s-soon ${cls || ''}"><img class="lg" src="./img/lg-rams.png" alt=""><div class="h">${hx(name.toUpperCase())}</div><div class="cu">COMING UP</div></div>`;
  const AREAS = [
    /* the Story TV: his Matthew Stafford picture (img/stafford-sm.webp, supplied 2026-12-13) with RAMS big behind it; the
       channel turns to the deep dive's poster (CH). Its route opens the deep dive on the desk (screens/story, 2026-12-14) */
    { name: 'Story', go: 'story', scene: () => `<div class="scene s-story"><div class="word">RAMS</div>
        <div class="pol"><img src="./img/stafford-sm.webp" alt=""><span>MATTHEW STAFFORD</span></div></div>` },
    { name: 'Install', go: 'install', scene: () => `<div class="scene s-install paperbg"><div class="h">THE INSTALL</div>` +
        N.install.map((s, i) => `<div class="box" style="left:${96 + i * 440}px;transform:rotate(${[-1, .7, -.4, .9][i]}deg)"><div class="tab">${hx(s.name)}</div><b class="n">${s.n}</b><ul>${s.plays.slice(0, 4).map(p => `<li>${hx(p)}</li>`).join('')}</ul></div>`).join('') + `</div>` },
    { name: 'All Plays', go: 'plays', scene: () => `<div class="scene s-all"><div class="h">ALL PLAYS</div><div class="cards">` +
        N.plays.map(p => `<div class="c">${card(p.slug)}<span>${hx(p.name)}</span></div>`).join('') + `</div></div>` },
    /* the film room's own look on the TV (the Phenom scene in Rams blue and gold): the title on team tape, the Rams logo,
       the questions on a cream call sheet in their three groups */
    { name: 'Attack It', go: 'attack', scene: () => { const A = (window.ATTACK || { threats: [] }).threats, G = [...new Set(A.map(t => t.group))];
        return `<div class="scene s-atk"><div class="tp">ATTACK IT</div><img class="lg" src="./img/lg-rams.png" alt=""><div class="qs">` + G.map(g => { const T = A.filter(t => t.group === g);
          return `<div class="col"><div class="gb"><span>${hx(g.toUpperCase())}</span><em>${T.length}</em></div>${T.slice(0, 3).map(t => `<div class="q">${hx(t.name.toUpperCase())}</div>`).join('')}</div>`; }).join('') + `</div></div>`; } },
    { name: 'Call Sheet', go: 'sheet', scene: () => `<div class="scene s-sheet"><div class="lam"><div class="top"><img src="./img/lg-rams.png" alt=""><span>RAMS PLAY CALL SHEET</span></div><div class="grid">` +
        N.sheet.map(s => `<div class="cell"><b>${hx(s.label)}</b><i>${s.n}</i><span>${s.label === 'FORMATIONS' ? N.formations.map(hx).join('<br>') : hx(s.pick || '')}</span></div>`).join('') + `</div></div></div>` },
    { name: 'Drives', go: 'drives', scene: () => {
        /* the first script on the rack (the Drives screen's own save), its calls as stickers up a strip of turf */
        let P = null; try { P = JSON.parse(localStorage.getItem('rams-drives') || 'null'); } catch (e) {}
        const d = P && P.drives && P.drives.find(x => x.main && x.main.length), PL = Object.fromEntries(N.plays.map(p => [p.id, p.name]));
        const calls = d ? d.main.slice(0, 4).map((n, i) => ({ n: i + 1, name: PL[n.play] || n.play, c: (n.left || [])[0] && (PL[n.left[0].play] || n.left[0].play) }))
          : [['HB Stretch'], ['Mtn Insert Zone Wk', 'Mtn Slot Option'], ['Cheat PA Boot Lt Flat'], ['Mtn Return']].map(([name, c], i) => ({ n: i + 1, name, c }));
        return `<div class="scene s-drv"><div class="tp">${hx(d ? d.title.toUpperCase() : 'OPENING SCRIPT')}</div><div class="spine"></div>` +
          calls.map((k, i) => `<div class="st" style="top:${880 - i * 175}px;rotate:${[-1.5, 1, -.6, 1.4][i]}deg"><b>${k.n}</b><span>${hx(k.name.toUpperCase())}</span></div>` +
            (k.c ? `<div class="st cn" style="top:${890 - i * 175}px"><b>★</b><span>${hx(k.c.toUpperCase())}</span></div>` : '')).join('') + `</div>`; } },
    { name: 'Board', go: 'board', scene: () => {
        /* the Scout Wall in small: the framed cork, the logo, his tags with the first two plays pinned under each, red string.
           From the Board screen's own save (rams-board), else the board's seed (the Rams plays he names for each) */
        const B = boardSave(), T = B.tags.slice(0, 4), PT = [[500, 450], [1420, 450], [1420, 680], [500, 680]];   // the board's own places: man, zone, blitz, money
        let svg = '', html = '';
        T.forEach((t, i) => { const [tx, ty] = PT[i], up = i < 2, P = B.pins.filter(p => p.tag === t.id).slice(0, 2);
          svg += `<path d="M960 565 Q${(960 + tx) / 2} ${(555 + ty) / 2 + 40} ${tx} ${ty}"/>`;
          P.forEach((p, k) => { const px = tx + (P.length === 1 ? 0 : k ? 150 : -150), py = up ? 70 : 724;
            svg += `<path d="M${tx} ${ty} Q${(tx + px) / 2} ${(ty + py) / 2 + 30} ${px} ${py + 8}"/>`;
            const pl = N.plays.find(q => q.id === p.pk) || {};
            html += `<div class="pol" style="left:${px - 130}px;top:${py}px;rotate:${[-2.5, 2, 1.5, -1.8][(i + k) % 4]}deg">${card(pl.slug)}<span>${hx((pl.name || '').toUpperCase())}</span></div>`; });
          html += `<div class="tg" style="left:${tx}px;top:${ty}px;--tc:${t.c}">${hx(t.label.toUpperCase())}</div>`; });
        return `<div class="scene s-pinb"><svg viewBox="0 0 1920 1080">${svg}</svg>${html}<div class="hub"><img src="./img/lg-rams.png" alt=""></div></div>`; } },
    { name: 'History & Personnel', go: 'hp', scene: () =>
        /* The Desk in small: 2018 (three receivers) against 2025 (13 personnel), points a game at true length, the position stickers */
        `<div class="scene s-hp"><div class="tp">HISTORY &amp; PERSONNEL</div><div class="sh"><b style="font-size:60px">THREE RECEIVERS, THEN THREE TIGHT ENDS</b>
          <div class="tb w"><span>32.9 A GAME</span></div><i>2018 · 13-3</i>
          <div class="tb o" style="width:927px;background:#FFA300"><span>30.5 A GAME</span></div><i>2025 · 12-5</i></div>
          <div class="pk">${['QB', 'RB', 'SLOT', 'WR', 'TE', 'OL'].map((p, i) => `<span class="${i ? '' : 'on'}" style="rotate:${[-2, 1.5, -1, 2, -1.5, 1][i]}deg">${p}</span>`).join('')}</div></div>` },
  ];
  /* the channels (his ask 2026-12-08: the TVs should rotate through different things and feel more alive). Each set
     keeps its own picture as channel 0 and tunes through these at its own random gaps (6.5 to 10 s, never in step);
     n counts the trips round, so the one-thing channels step through the real list (every play, every question, every
     position). The set under the pointer holds still. */
  /* the Board screen's save (localStorage rams-board), else its seed (sk-board-r1 TAGS0 + the SEED src/build-board.py writes) */
  const boardSave = () => { let B = null; try { B = JSON.parse(localStorage.getItem('rams-board') || 'null'); } catch (e) {}
    if (B && B.tags && B.tags.length && B.pins) return B;
    const S = { man: ['mtn-return', 'mtn-mesh-rail', 'portland-y-wheel'], zone: ['slot-option', 'flood-seam'], blitz: ['mtn-mesh-rail', 'mtn-return-flood-stick'], money: ['mtn-return', 'mtn-return-flood-stick'] };
    return { tags: [{ id: 'man', label: 'Vs Man', c: '#c2554e' }, { id: 'zone', label: 'Vs Zone', c: '#1b8a80' }, { id: 'blitz', label: 'Vs the Blitz', c: '#7a5cc2' }, { id: 'money', label: 'Money Downs', c: '#b98a1c' }],
      pins: Object.entries(S).flatMap(([t, ids]) => ids.map(pk => ({ tag: t, pk }))) }; };
  const byName = nm => N.plays.find(p => p.name.toLowerCase() === String(nm).toLowerCase()) || {}, slugOf = id => (N.plays.find(p => p.id === id) || {}).slug;
  const one = (tp, big, sub, sl) => `<div class="scene s-one"><div class="tp">${hx(tp)}</div><div class="big">${hx(big)}</div>` +
    (sub ? `<div class="sub">${hx(sub)}</div>` : '') + (sl && CARDIMG[sl] ? `<div class="pc">${card(sl)}</div>` : '') + `</div>`;
  const DRV4 = ['HB Stretch', 'Mtn Insert Zone Wk', 'Cheat PA Boot Lt Flat', 'Mtn Return'];
  const CH = {
    'Story': [() => `<div class="scene s-poster"><img class="full" src="./img/story-poster.jpg" alt=""><div class="stk"><b>&#9654;</b><span>RAMS WIDE ZONE DEEP DIVE</span><i>3:01</i></div></div>`],
    'Install': [n => { const s = N.install[n % N.install.length]; return one('THE INSTALL', s.name, `${s.n} ${s.n === 1 ? 'PLAY' : 'PLAYS'}: ${s.plays.slice(0, 2).join(', ')}`, byName(s.plays[0]).slug); }],
    'All Plays': [n => { const p = N.plays[(n * 5 + 1) % N.plays.length]; return one('ALL PLAYS', p.name, p.formation, p.slug); },
      n => { const p = N.plays[(n * 5 + 3) % N.plays.length]; return one('ALL PLAYS', p.name, p.formation, p.slug); }],
    'Attack It': [n => { const A = (window.ATTACK || { threats: [] }).threats, atA = AREAS.find(x => x.go === 'attack'); if (!A.length) return atA.scene();
      const t = A[n % A.length], a = t.answers[0]; return one('ATTACK IT', t.q, 'ANSWER: ' + a.name, slugOf(a.call)); }],
    'Call Sheet': [n => { const C = N.sheet.filter(c => c.pick), c = C[n % C.length]; return one('THE CALL SHEET', c.label, c.pick, byName(c.pick).slug); }],
    'Drives': [n => { const k = n % DRV4.length; return one('OPENING SCRIPT', DRV4[k], `CALL ${k + 1} OF ${DRV4.length}`, byName(DRV4[k]).slug); }],
    'Board': [n => { const B = boardSave(), t = B.tags[n % B.tags.length], P = B.pins.filter(p => p.tag === t.id), PL = Object.fromEntries(N.plays.map(p => [p.id, p]));
      return one('THE BOARD', t.label, P.length ? P.slice(0, 2).map(p => (PL[p.pk] || {}).name).join(', ') : 'NOTHING PINNED YET', P[0] && (PL[P[0].pk] || {}).slug); }],
    'History & Personnel': [n => { const L = ((window.HP || {}).positions || {}).list || [], hpA = AREAS.find(x => x.go === 'hp'); if (!L.length) return hpA.scene(); const p = L[n % L.length];
      return one('THE POSITIONS', `${p.ab} · ${p.name}`, p.job[0][0], slugOf(p.play)); }],
  };
  AREAS.forEach(a => { a.ch = [a.scene, ...(CH[a.name] || [])]; });
  const ONNOW = AREAS.findIndex(a => a.name === 'Install');   // Install: start here
  /* where each set hangs: an inner ring in front of the wall, two rows of four */
  /* round 2 (his note: long skinny sets waste the space). The screen now takes 89% of the cabinet width and the label
     moves onto the cabinet's own control strip, so each set is a fuller 1.4 box instead of a 1.9 strip, and the wall is
     wider and taller. Every set is a real 3D box (sides with depth), with a CRT glass stack on the screen. */
  /* round 6 (the network's round 2): the sets hang on one flat line, all the same distance away, so all eight are the
     same size; each turns in a little for the wrap */
  const COLX = [-735, -245, 245, 735], ZW = 1040, WRAP = .4;
  const SETY = [YL - 110, YL + 298];   /* round 7: a little lower, so the sign has room and the dead band under the wall closes */

  /* round 4 (his note 2026-12-05: the CRTs are okay, try flat screens; the label is a new school animated name bar along
     the bottom, always moving, with a small emblem that ties into the area, and no counts, just the area's title).
     F  a slim flat panel hung in the sky: a thin black glass bezel with a brushed edge, a soft backlight on the night
        behind it, and the name bar across its foot: a slanted glass bar, a light tracing round its neon edge, the
        emblem chip in the team colour, a shine passing over the title. The current set's bar burns brightest. */
  const V = 'f';
  /* round 5 (his note: still skinny, make each 25% taller): the panel is 420 x 295, the area screen fills it (cover, centred) */
  /* round 6: the glass is the area's own 16:9, so nothing is cropped, and the name bar hangs under the panel */
  const GL = { x: 10, y: 10, w: 440, h: 248, cw: 460, ch: 268, dep: 16, rad: '3px', strip: 252 };
  const SCK = GL.h / 1080;   // the area screen keeps its full width; it runs taller, its own ground filling the extra height
  /* how much each area's screen lights the night round it (the backlight), from the scene's own main colour */
  const GLOW = ['255,70,60', '255,236,200', '110,220,150', '255,236,200', '255,90,80', '255,236,200', '255,236,200', '255,220,170'];
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
  const TEAM = N.c1 || '#AA0000';
  function panelTV(i) {   /* the flat panel front: brushed metal rim, black glass bezel, a maker's mark under the picture */
    const W = GL.cw, H = GL.ch, c = mk(W, H), x = c.getContext('2d');
    x.save(); x.shadowColor = 'rgba(0,0,0,.6)'; x.shadowBlur = 18; x.shadowOffsetY = 10; x.fillStyle = '#0a0b0d'; x.beginPath(); x.roundRect(0, 0, W, H, 6); x.fill(); x.restore();
    const rim = x.createLinearGradient(0, 0, W, H); rim.addColorStop(0, '#8d939b'); rim.addColorStop(.3, '#3b3f45'); rim.addColorStop(.62, '#6c727a'); rim.addColorStop(1, '#2a2d31');
    x.strokeStyle = rim; x.lineWidth = 2.5; x.beginPath(); x.roundRect(1.25, 1.25, W - 2.5, H - 2.5, 5); x.stroke();
    const bz = x.createLinearGradient(0, 0, 0, H); bz.addColorStop(0, '#16181c'); bz.addColorStop(1, '#07080a');
    x.fillStyle = bz; x.beginPath(); x.roundRect(3, 3, W - 6, H - 6, 4); x.fill();
    const gl = x.createLinearGradient(0, 0, W * .6, H); gl.addColorStop(0, 'rgba(255,255,255,.10)'); gl.addColorStop(.4, 'rgba(255,255,255,0)'); x.fillStyle = gl; x.fillRect(3, 3, W - 6, H - 6);
    x.fillStyle = '#000'; x.fillRect(GL.x - 1, GL.y - 1, GL.w + 2, GL.h + 2);
    return c;
  }
  /* the slim box behind the front: thin brushed sides, so the panels still turn as real objects */
  function sides() {
    const D = GL.dep, W = GL.cw, H = GL.ch, top = '#5d636b', bot = '#1b1d20', lr = '#33373c';
    return `<i class="sd" style="left:0;top:0;width:${W}px;height:${D}px;transform-origin:50% 0;transform:rotateX(-90deg);background-color:${top}"></i>
      <i class="sd" style="left:0;top:${H}px;width:${W}px;height:${D}px;transform-origin:50% 0;transform:rotateX(-90deg);background-color:${bot}"></i>
      <i class="sd" style="left:0;top:0;width:${D}px;height:${H}px;transform-origin:0 50%;transform:rotateY(90deg);background-color:${lr}"></i>
      <i class="sd" style="left:${W}px;top:0;width:${D}px;height:${H}px;transform-origin:0 50%;transform:rotateY(90deg);background-color:${lr}"></i>
      <i class="sd" style="left:0;top:0;width:${W}px;height:${H}px;transform:translateZ(${-D}px);background-color:${bot}"></i>`;
  }
  /* round 7 (his OK): football emblems, not app icons. Printed two plates on an enamel pin, in three enamels (49ers red,
     gold, white) so an area can be found by colour too. One part of each keeps moving: the headset's mic light blinks,
     the play draws itself in the playbook, the routes run on the play card, the arrow splits the Cover 3 seam, the
     wristband's call lights up, the drive draws itself up the field, the marker draws on the whiteboard, the #23 glints. [fill, line] on 32. */
  const EMC = { 'Story': '', 'Install': 'c-gold', 'All Plays': 'c-white', 'Attack It': '', 'Call Sheet': 'c-gold', 'Drives': 'c-white', 'Board': '', 'History & Personnel': 'c-gold' };
  const EMB = {
    'Story': ['<rect x="4.5" y="16" width="5.5" height="8.5" rx="2"/><rect x="22" y="16" width="5.5" height="8.5" rx="2"/>',
      '<path d="M7 17.5v-2.5a9 9 0 0 1 18 0v2.5"/><rect x="4.5" y="16" width="5.5" height="8.5" rx="2"/><rect x="22" y="16" width="5.5" height="8.5" rx="2"/><path d="M24.8 24.5c0 2.8-3 4-7.3 4"/><circle class="e-mic idle" cx="16" cy="28.5" r="1.9"/>'],
    'Install': ['<rect x="6" y="4" width="20" height="24" rx="2"/>',
      '<rect x="6" y="4" width="20" height="24" rx="2"/><path d="M10.5 4v24"/><circle cx="15.5" cy="20.5" r="2.4"/><path d="M19.5 9l3.6 3.6M23.1 9l-3.6 3.6"/><path class="e-draw idle" pathLength="1" d="M15.5 18c0-3.5 1-6.2 3.2-7.4"/>'],
    'All Plays': ['<rect x="10" y="4.5" width="17.5" height="22" rx="1.5"/>',
      '<path d="M6.5 8v21h17"/><rect x="10" y="4.5" width="17.5" height="22" rx="1.5"/><circle cx="15" cy="22.5" r="1.7"/><path class="e-draw idle" pathLength="1" d="M15 20.5v-6.5l6-5.5"/><path d="M18 8.2l3.2-.4-.3 3.3"/>'],
    'Attack It': ['<circle cx="8.5" cy="25" r="2.6"/>',
      '<path d="M8 7.5l4.5 4.5M12.5 7.5L8 12M21.5 13.5l4.5 4.5M26 13.5l-4.5 4.5"/><circle cx="8.5" cy="25" r="2.6"/><g class="e-strike idle"><path d="M10.8 23c3.5-3.5 5.6-9 6.7-17"/><path d="M14.3 8.4l3.3-3 2.4 3.8"/></g>'],
    'Call Sheet': ['<rect x="6" y="5" width="20" height="23" rx="2"/>',
      '<rect x="6" y="5" width="20" height="23" rx="2"/><path d="M12 5V3h8v2M16 10v15M9 11h4.5M9 15h4.5M9 19h4.5M9 23h4.5M18.5 11h4.5M18.5 15h4.5M18.5 23h4.5"/><rect class="e-cell idle" x="17.6" y="17.6" width="6.4" height="2.8" rx=".6"/>'],
    'Drives': ['<path d="M4 27l6-6 5 2 9.5-14"/>',
      '<path d="M3.5 7h25M3.5 13.5h25M3.5 20h25M3.5 26.5h25" stroke-width="1.2" opacity=".5"/><path class="e-draw idle" pathLength="1" d="M5 27l6-6 5 2 8.5-13"/><path d="M20.6 10.6l3.9-.9.7 3.9"/>'],
    'Board': ['<rect x="4" y="4.5" width="24" height="17" rx="1.5"/>',
      '<rect x="4" y="4.5" width="24" height="17" rx="1.5"/><path d="M10 21.5l-2.2 6.5M22 21.5l2.2 6.5"/><circle cx="10" cy="10.5" r="2.3"/><path d="M19 8.5l4 4M23 8.5l-4 4"/><path class="e-draw idle" pathLength="1" d="M10.5 13.5c1.5 3.5 6 4.3 9.5 1.5"/>'],
    'History & Personnel': ['<path d="M11 4L4 8l2.6 6.4 4-1.4V28h10.8V13l4 1.4L28 8l-7-4c-1 2.3-2.9 3.4-5 3.4S12 6.3 11 4z"/>',
      '<path d="M11 4L4 8l2.6 6.4 4-1.4V28h10.8V13l4 1.4L28 8l-7-4c-1 2.3-2.9 3.4-5 3.4S12 6.3 11 4z"/><g class="e-num idle"><path d="M11.7 16.6c.4-1.2 1.2-1.9 2.2-1.9 1.1 0 1.9.8 1.9 1.8 0 1.6-2.4 3.2-4.1 5.6h4.4M17.4 15h3.6l-2 2.4c1.3 0 2.2.9 2.2 2.1s-1 2.2-2.3 2.2c-.8 0-1.4-.3-1.8-.8"/></g>'],
  };
  const emb = n => `<svg viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${(EMB[n] || ['', ''])[0]}</g><g class="p1">${(EMB[n] || ['', ''])[1]}</g></svg>`;

  let SETS = [];
  function buildSets() {
    SETS.forEach(s => s.el.remove()); SETS = [];
    AREAS.forEach((ar, i) => {
      const row = Math.floor(i / 4), x = COLX[i % 4], z = -ZW, y = SETY[row], ang = Math.atan2(x, ZW) * 180 / Math.PI * WRAP;
      const el = document.createElement('div'); el.className = 'set'; el.setAttribute('role', 'button'); el.tabIndex = 0; el.setAttribute('aria-label', ar.name);
      el.style.width = GL.cw + 'px'; el.style.height = GL.ch + 'px'; el.style.left = -GL.cw / 2 + 'px'; el.style.top = -GL.ch / 2 + 'px';
      const cab = panelTV(i); cab.className = 'cab';
      el.style.setProperty('--glow', GLOW[{ 'Story': 0, 'Install': 1, 'All Plays': 5, 'Attack It': 4, 'Call Sheet': 3, 'Drives': 1, 'Board': 7, 'History & Personnel': 6 }[ar.name]]);
      el.innerHTML = `<div class="lift"><div class="halo"></div>${sides()}<div class="glass" style="left:${GL.x}px;top:${GL.y}px;width:${GL.w}px;height:${GL.h}px;border-radius:${GL.rad}">
          <div class="pic"><div class="scene-wrap tv" data-audit-ignore></div></div><div class="sheen"></div><div class="glare"></div><i class="glint"></i></div>
          ${i === ONNOW ? '<div class="onnow">ON NOW</div>' : ar.soon ? '<div class="onnow soon">COMING UP</div>' : ''}
          <div class="nbar" style="top:${GL.strip}px"><div class="nb-in"><i class="trace"></i><span class="em ${EMC[ar.name] || ''}">${emb(ar.name)}</span><span class="nt">${hx(ar.name)}</span></div></div></div>`;
      el.querySelector('.lift').prepend(cab);
      const wrap = el.querySelector('.scene-wrap'), CHQ = Q.get('ch');   /* ?ch=N&n=M shows channel N (for shots) */
      wrap.innerHTML = CHQ ? ar.ch[Math.min(+CHQ, ar.ch.length - 1)](+(Q.get('n') || 0)) : ar.scene(); const scn = wrap.firstElementChild; scn.style.transform = `scale(${SCK.toFixed(5)})`;
      el.style.transform = `translate3d(${x}px,${y}px,${z}px) rotateY(${-ang}deg)`;
      world.appendChild(el);
      const r = rng(200 + i * 13);
      const S = { i, el, x, y, z, ang, pic: $('.pic', el), glass: $('.glass', el), bar: $('.nbar', el), trace: $('.trace', el), nt: $('.nt', el), em: $('.em', el),
        glare: $('.glare', el), glint: $('.glint', el), k: 0, n: 0, next: 0, foc: [[.3 + r() * .4, .04 + r() * .14], [.3 + r() * .4, .06 + r() * .16]], per: 7 + r() * 4,
        sh: { a: .23 + r() * .3, b: .17 + r() * .25, pa: r() * 6.3, pb: r() * 6.3, gp: 5.5 + r() * 6.5, go: r() * 9 } };
      el.addEventListener('pointerenter', () => { if (canPick()) setFocus(i); });
      el.addEventListener('focus', () => { if (canPick()) setFocus(i); });
      el.addEventListener('click', () => { if (canPick()) pick(i); });
      SETS.push(S);
    });
    planFlicker(); setFocus(focus);
  }

  /* ---------------- power on (hero-network-r1 planFlicker / powerAt), the ON NOW set first ---------------- */
  let PLAN = [];
  function planFlicker() {
    const r = rng(101), order = [0, 2, 3, 4, 5, 6, 7].sort(() => r() - .5);
    PLAN = AREAS.map((_, i) => {
      if (i === ONNOW) return { pulses: [], on: .2, exp: .14, peak: 2.2, decay: .5, dips: [] };
      const rank = order.indexOf(i), on = .7 + rank * .17 + (r() - .5) * .14, pulses = []; let tt = on; const n = Math.floor(r() * 3.4);
      for (let k = 0; k < n; k++) { const len = .03 + r() * .07, gap = .05 + r() * .13; tt -= len + gap; pulses.unshift([tt, tt + len, .25 + r() * .75]); }
      const dips = r() < .45 ? [[on + .25 + r() * .5, .05 + r() * .08, .35 + r() * .5]] : [];
      return { pulses, on, exp: .09 + r() * .07, peak: 1.25 + r() * .35, decay: .3 + r() * .25, dips };
    });
  }
  function powerAt(i, t) {
    const p = PLAN[i];
    if (t >= p.on) { const k = (t - p.on) / p.exp; let v = 1; const b = 1 + (p.peak - 1) * (k < 1 ? 1 : Math.exp(-(t - p.on - p.exp) / p.decay));
      for (const [a, len, depth] of p.dips) if (t > a && t < a + len) v = 1 - depth; return { v: v * eOut(k), b }; }
    for (const [a, z, h] of p.pulses) if (t >= a && t < z) return { v: h, b: 1.5 };
    return { v: 0, b: 1 };
  }

  /* ---------------- the climb clock ---------------- */
  /* no map (his ask 2026-12-07): it opens just below the wall looking up into the logos, climbs, and levels out */
  const T = { climb: [0, 3.5], level: [1.7, 3.5], roll: [0, 3.6], power: 3.6, sign: 3.9 }, END = 6.5;
  function camAt(t) {
    const camY = lerp(Y0, YL, eIO(k01(t, ...T.climb)));
    const pitch = lerp(66, 0, eIO(k01(t, ...T.level)));
    const yaw = -360 * (1 - eOut5(k01(t, ...T.roll)));
    return { camY, yaw, pitch };
  }
  /* the name sign (round 5, sign.js hang): the white block words hung on cables, the logo flies through between them. (?s=2 keeps last round's neon box for reference) */
  let S = Q.get('s') === '2' ? '2' : '1', SIGN = null;
  const SIGNO = { logo: await loadImg('./img/lg-rams.png'), word: 'RAMS WIDE ZONE', c1: N.c1, c2: N.c3 };
  async function buildSign() { SIGN = await SKSign[S === '2' ? 'neon' : 'hang']($('#sign'), SIGNO); stage.classList.toggle('s1', S === '1'); stage.classList.toggle('s2', S === '2'); }
  await buildSign();

  /* ---------------- the logo stars (pure functions of t, so the trail is the same star a moment earlier) ---------------- */
  const RAD = Math.PI / 180, LG = $('#lgfx').getContext('2d');
  function starPos(L, t) {
    const kl = 1;                                                                        // no map: they are already up round us
    const ke = k01(t, L.te, L.te + 1.15), ex = ke * ke * ke;                              // shoot off ahead into the sky
    const ph = (L.phi0 + L.dir * L.w * t) * RAD, R = L.R * (1 + .6 * ex), cy0 = camAt(t).camY;
    const ox = R * Math.sin(ph), oz = -R * Math.cos(ph), oy = cy0 + L.h0 - 4600 * ex, arc = Math.sin(kl * Math.PI) * 260;
    return [ox, oy - arc, oz, kl, ke];
  }
  function project(X, Y, Z, cam) {   // the CSS camera by hand: translateZ(P) rotateX(pitch) rotateY(yaw) translate(0,-camY,0), perspective 900 at the centre
    const yw = cam.yaw * RAD, pt = cam.pitch * RAD, Yc = Y - cam.camY;
    const x1 = X * Math.cos(yw) + Z * Math.sin(yw), z1 = -X * Math.sin(yw) + Z * Math.cos(yw);
    const y2 = Yc * Math.cos(pt) - z1 * Math.sin(pt), z3 = Yc * Math.sin(pt) + z1 * Math.cos(pt) + P;
    if (z3 > P - 120) return null;
    const k = P / (P - z3); return { x: 960 + x1 * k, y: 540 + y2 * k, s: k };
  }
  function drawLogoStars(t) {
    const g = LG;
    if (t >= END - .01) { if (!LG._clear) { g.clearRect(0, 0, 1920, 1080); LG._clear = true; } return; }   // after the climb: cleared once, then left alone
    g.clearRect(0, 0, 1920, 1080); LG._clear = false;
    const cam = camAt(t), fin = eOut(k01(t, 0, .5)), list = [];
    for (const L of LOGOS) { const [X, Y, Z, kl, ke] = starPos(L, t), p = project(X, Y, Z, cam); if (p && ke < 1) list.push({ L, p, kl, ke }); }
    list.sort((a, b) => a.p.s - b.p.s);
    for (const { L, p, kl, ke } of list) {
      const [r, gg, b] = L.rgb, op = (1 - ke) * fin, ig = kl, size = 150 * p.s;
      if (p.x < -size * 2 || p.x > 1920 + size * 2 || p.y < -size * 2 || p.y > 1080 + size * 2) continue;
      const lit = `${Math.min(255, r + 90)},${Math.min(255, gg + 90)},${Math.min(255, b + 90)}`;
      g.save(); g.globalCompositeOperation = 'lighter';
      // the comet trail: the same star a moment earlier, projected with this frame's camera
      if (ig > .05) { let prev = p;
        for (let j = 1; j <= 22; j++) { const [X, Y, Z] = starPos(L, Math.max(0, t - j * .011)), q = project(X, Y, Z, cam); if (!q) break;
          const f = 1 - j / 23; g.strokeStyle = `rgba(${lit},${(.34 * f * ig * op).toFixed(3)})`; g.lineWidth = Math.max(1, size * .3 * f); g.lineCap = 'butt';
          g.beginPath(); g.moveTo(prev.x, prev.y); g.lineTo(q.x, q.y); g.stroke(); prev = q; } }
      // the halo: a white hot core in the team colour
      const hr = size * (1.05 + .1 * Math.sin(t * 6 + L.tw)), h = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, hr);
      h.addColorStop(0, `rgba(255,250,236,${(.75 * ig * op).toFixed(3)})`); h.addColorStop(.32, `rgba(${lit},${(.45 * ig * op).toFixed(3)})`); h.addColorStop(1, `rgba(${r},${gg},${b},0)`);
      g.fillStyle = h; g.beginPath(); g.arc(p.x, p.y, hr, 0, 7); g.fill();
      // the four point flare, turning slowly and twinkling
      const tw = .75 + .25 * Math.sin(t * 9 + L.tw * 3), fl = size * 1.7 * tw * ig * op, rot = t * .5 + L.tw;
      for (let k = 0; k < 4; k++) { const a = rot + k * Math.PI / 2, len = k % 2 ? fl * .62 : fl, ex = Math.cos(a) * len, ey = Math.sin(a) * len;
        const lg = g.createLinearGradient(p.x, p.y, p.x + ex, p.y + ey); lg.addColorStop(0, `rgba(255,252,240,${(.9 * ig * op).toFixed(3)})`); lg.addColorStop(1, 'rgba(255,252,240,0)');
        g.strokeStyle = lg; g.lineWidth = Math.max(1, size * .03); g.beginPath(); g.moveTo(p.x, p.y); g.lineTo(p.x + ex, p.y + ey); g.stroke(); }
      g.restore();
      if (L.img) { g.save(); g.globalAlpha = op; g.shadowColor = `rgba(255,248,230,${(.9 * ig).toFixed(3)})`; g.shadowBlur = size * .22 * ig;
        const iw = size * .74; g.drawImage(L.img, p.x - iw / 2, p.y - iw / 2, iw, iw); g.restore(); }
    }
  }

  /* ---------------- each set lives (round 6, from the network): the camera drifts slowly over its area screen,
     from one spot to another and back, and the glass has its own shine and its own glints, never the mouse ---------------- */
  /* a channel change: the next picture wipes down over the old one with a bright edge, like a set retuning */
  function tune(s, now) {
    const L = AREAS[s.i].ch; if (STATIC || RM || L.length < 2) return;
    if (!s.next) { s.next = now + 3500 + s.i * 700 + Math.random() * 3500; return; }
    if (now < s.next || s.i === focus || route) return;
    s.next = now + 6500 + Math.random() * 3500;
    s.k = (s.k + 1) % L.length; if (s.k === 0) s.n++;
    const w = document.createElement('div'); w.className = 'scene-wrap tv'; w.dataset.auditIgnore = '';
    w.innerHTML = L[s.k](s.n); w.firstElementChild.style.transform = `scale(${SCK.toFixed(5)})`;
    const old = $$('.scene-wrap', s.pic); s.pic.appendChild(w);
    w.animate([{ clipPath: 'inset(0 0 100% 0)', filter: 'brightness(1.9)' }, { clipPath: 'inset(0 0 0% 0)', filter: 'brightness(1)' }],
      { duration: 460, easing: 'cubic-bezier(.2,.8,.2,1)' }).finished.then(() => old.forEach(o => o.remove()), () => old.forEach(o => o.remove()));
  }
  function playSet(s, h) {
    const u = (h + s.i * 1.7) / s.per, ping = .5 - .5 * Math.cos(u * Math.PI), [a, b] = s.foc;
    const ox = lerp(a[0], b[0], ping), oy = lerp(a[1], b[1], ping), sc = 1.015 + .035 * (.5 + .5 * Math.sin(u * 1.3 + s.i));
    s.pic.style.transformOrigin = `${(ox * 100).toFixed(1)}% ${(oy * 100).toFixed(1)}%`; s.pic.style.transform = `scale(${sc.toFixed(4)})`;
    const q = s.sh, lx = .5 + .42 * Math.sin(h * q.a + q.pa), ly = .32 + .22 * Math.sin(h * q.b + q.pb);
    s.glare.style.setProperty('--lx', lx.toFixed(3)); s.glare.style.setProperty('--ly', ly.toFixed(3));
    s.glare.style.setProperty('--shine', (.3 + .18 * Math.sin(h * (q.a + q.b) + q.pa * 2)).toFixed(3));
    const gu = (h + q.go) / q.gp, gf = (gu - Math.floor(gu)) * q.gp, gk = k01(gf, 0, .95);
    s.glint.style.opacity = gk > 0 && gk < 1 ? (Math.sin(gk * Math.PI) * .9).toFixed(3) : 0;
    s.glint.style.transform = `translateX(${lerp(-70, 520, eIO(gk)).toFixed(1)}px) skewX(-22deg)`;
  }

  /* ---------------- render (pure function of the climb time) ---------------- */
  /* the climb plays on the first visit only (his word 2026-12-07); after that it opens on the wall. ?climb=1 plays it again */
  const SEEN = 'rams-net-climbed';
  let seen = false; try { seen = !!localStorage.getItem(SEEN); } catch (e) {}
  let tC = END, playing = false, last = 0;
  function render(now) {
    const t = tC, cam = camAt(t), prev = camAt(Math.max(0, t - 1 / 30));
    const speed = Math.abs(cam.camY - prev.camY) * 30 / 1000 + Math.abs(cam.yaw - prev.yaw) * 30 / 120;   // 0 at rest, about 1.5 at the peak
    world.style.transform = `translateZ(${P}px) rotateX(${cam.pitch}deg) rotateY(${cam.yaw}deg) translate3d(0,${-cam.camY}px,0)`;
    $('#view').style.filter = speed > .25 ? `blur(${Math.min(2, (speed - .25) * 1.6).toFixed(2)}px)` : '';
    drawLogoStars(t);
    if (SIGN) SIGN.frame(t - T.sign, STATIC || t < END - .01 ? t : (now || 0) / 1000, STATIC);
    // the sets: dark glass until the power on, then the flicker
    const tp = t - T.power;
    SETS.forEach(s => { const p = powerAt(s.i, tp), on = PLAN[s.i].on;
      s.pic.style.opacity = p.v.toFixed(3); s.pic.style.filter = p.b > 1.01 ? `brightness(${p.b.toFixed(2)})` : '';
      s.el.style.setProperty('--pw', Math.min(1.6, p.v * p.b).toFixed(3));
      /* the name bar: it wipes open once the panel is on, then it never sits still (a light runs round its edge, the
         emblem breathes, a shine crosses the title); time is t through the climb and the clock after it */
      const kb = k01(tp, on + .08, on + .5), hum = STATIC || t < END - .01 ? t : (now || 0) / 1000, cur = s.i === focus;
      s.bar.style.clipPath = kb < 1 ? `inset(0 ${((1 - eOut(kb)) * 100).toFixed(1)}% 0 0)` : '';
      s.bar.style.opacity = kb > 0 ? 1 : 0;
      s.em.style.transform = `skewX(14deg) scale(${(kb < 1 ? lerp(.2, 1, eOut(k01(tp, on + .2, on + .55))) : 1 + .05 * Math.sin(hum * 2.2 + s.i)).toFixed(3)})`;
      s.trace.style.setProperty('--a', (((hum * (cur ? 240 : 60) + s.i * 47) % 360)).toFixed(1) + 'deg');
      const sw = ((hum + s.i * .73) % 3.2) / 1.1; s.nt.style.backgroundPosition = `${(lerp(130, -30, clamp(sw, 0, 1))).toFixed(1)}% 0`;
      playSet(s, hum); if (t >= END - .01) tune(s, now || 0); });
    drawSky(STATIC || t < END - .01 ? t : (now || 0) / 1000, cam.yaw);
    drawStars(cam.yaw, speed, now || 0, clamp((cam.pitch - 20) / 45, 0, 1) * clamp(speed / 1.1, 0, 1));
    document.body.dataset.state = 'wall' + (route ? '-' + route : '') + (scrOn ? '-on' : '') + '-' + t.toFixed(1);
    CORNER.show(t >= END - .25 && !route);   // the rail lives on the wall; a screen has its own
  }
  function loop(now) {
    const dt = last ? (now - last) / 1000 : 0; last = now;
    if (playing) { tC += Math.min(.07, dt); if (tC >= END) { tC = END; playing = false; } }
    /* a screen covers the wall: the wall rests. The climb runs every frame; after it the wall only drifts, so 30 fps (the speed check 2026-12-08) */
    if (!(route && scrOn) && (playing || now - lastR >= 28)) { lastR = now; render(now); }
    requestAnimationFrame(loop);
  }
  let lastR = 0;

  /* ---------------- focus, and going into a set. No load screen (his note 2026-12-07: the Install TV's picture sat
     there as a load screen every switch). A pick loads the area's real screen out of sight while its TV tunes in; once
     the screen is fully built it grows out of the TV's glass to the whole window. Screen to screen, the old screen
     stays up until the new one is ready, then they cross. NETWORK shrinks the screen back into its TV. ---------------- */
  let focus = 0;   /* the wall starts on Story, so the white light and ON NOW never sit on the same set (round 7) */
  const canPick = () => tC >= END - .01 && !route;
  function setFocus(i) { focus = i; SETS.forEach(s => s.el.classList.toggle('is-current', s.i === i)); }
  const glassRect = i => SETS[i].glass.getBoundingClientRect();   // window pixels
  function toast(msg) { const h = $('#toast'); h.textContent = msg; h.classList.add('on'); clearTimeout(toast.t); toast.t = setTimeout(() => h.classList.remove('on'), 1900); }
  function pick(i) {
    const ar = AREAS[i]; setFocus(i);
    if (ar.soon) { toast(`${ar.name}: coming up`); return; }
    location.hash = ar.go;
  }
  addEventListener('keydown', e => {
    if (route || (e.target && e.target.closest && e.target.closest('.krc'))) return;
    if (!canPick()) { if (playing) { tC = END; playing = false; } return; }
    const m = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 4, ArrowUp: -4 }[e.key];
    if (m) { e.preventDefault(); const n = focus + m; if (n >= 0 && n < 8 && !(Math.abs(m) === 1 && Math.floor(n / 4) !== Math.floor(focus / 4))) { setFocus(n); SETS[n].el.focus({ preventScroll: true }); } }
    if (e.key === 'Enter') pick(focus);
  });
  stage.addEventListener('pointerdown', () => { if (playing && tC > .3) { tC = END; playing = false; } });   // a click skips the climb

  /* ---------------- the routes: #install = the formations, #install/N = section N's lead in, #play/<id> = the play
     breakdown, #plays = All Plays, #sheet = the call sheet, #attack = Attack It. The screens set this page's hash (GO). Two frames take turns:
     the one on screen and the one loading. ---------------- */
  const PBT = '../Rams Play Breakdown/index.html';
  /* a phone gets the phone app (phone/, his pick after the sk-phone-r1 rounds, 2026-12-08): one column per screen, the same
     data; the Board stays on the computer, Drives opens read only (building a drive is on the computer) */
  const PHONE_AT = { plays: 'plays', sheet: 'sheet', attack: 'attack', hp: 'hp', story: 'story', drives: 'drives' };
  function urlOf(h) {
    const [a, b] = h.split('/');
    if (PHONE) { const r = a === 'install' ? (b ? 'set-' + b : 'install') : a === 'play' && b ? 'play-' + b : PHONE_AT[a];
      return r ? 'phone/index.html#' + encodeURIComponent(r) : null; }
    if (a === 'install') return b ? `screens/section/index.html?embed=1&set=${encodeURIComponent(b)}` : 'screens/forms/index.html?embed=1';
    if (a === 'play' && b) return `${PBT}?embed=1&play=${encodeURIComponent(b)}`;
    if (a === 'plays') return 'screens/plays/index.html?embed=1';
    if (a === 'sheet') return 'screens/sheet/index.html?embed=1';
    if (a === 'attack') return 'screens/attack/index.html?embed=1';
    if (a === 'story') return 'screens/story/index.html?embed=1&v=c';
    if (a === 'hp') return 'screens/hp/index.html?embed=1';
    if (a === 'drives') return 'screens/drives/index.html?embed=1';
    if (a === 'board') return 'screens/board/index.html?embed=1&v=a';
    return null;
  }
  const AREA_OF = { install: 'Install', play: 'Install', plays: 'All Plays', sheet: 'Call Sheet', attack: 'Attack It', drives: 'Drives', hp: 'History & Personnel', story: 'Story', board: 'Board' };
  const FR = [$('#scrA'), $('#scrB')];
  let route = '', scrOn = false, cur = null, curUrl = '', want = 0;
  /* a screen is ready when its new page has loaded and finished its own boot (the stage drops 'loading') */
  function readyOf(f) {
    try { const w = f.contentWindow, d = w.document, st = d.getElementById('stage');
      return f._ok && d.readyState === 'complete' && (w.__ready || (st && !st.classList.contains('loading') && !(d.querySelector('.loadmsg') && getComputedStyle(d.querySelector('.loadmsg')).display !== 'none' && st.classList.contains('loading')))); }
    catch (e) { return false; }
  }
  function show(f, fromTV) {
    const old = cur; cur = f; scrOn = true;
    f.style.zIndex = 52; if (old) old.style.zIndex = 51; f.classList.add('on');
    if (fromTV != null && !RM && !STATIC) { const r = glassRect(fromTV), W = innerWidth, H = innerHeight;
      f.animate([{ transform: `translate(${r.left}px,${r.top}px) scale(${r.width / W},${r.height / H})`, opacity: .9 }, { transform: 'none', opacity: 1 }], { duration: 520, easing: 'cubic-bezier(.65,0,.35,1)' }); }
    else if (!RM && !STATIC) f.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: 'ease-out' });
    if (old) setTimeout(() => { if (cur !== old) { old.classList.remove('on'); old.src = 'about:blank'; } }, 280);
    try { f.contentWindow.focus(); } catch (e) {}
  }
  function backToWall() {
    const f = cur; cur = null; curUrl = ''; scrOn = false; want++;
    SETS.forEach(s => s.el.classList.remove('tuning'));
    FR.forEach(x => { if (x !== f) { x.classList.remove('on'); if (!x.src.endsWith('about:blank')) x.src = 'about:blank'; } });
    if (!f) return;
    const done = () => { if (cur === f) return; f.classList.remove('on'); f.src = 'about:blank'; };
    if (RM || STATIC) return done();
    requestAnimationFrame(() => { const r = glassRect(focus), W = innerWidth, H = innerHeight;   // the wall has drawn again under it
      f.animate([{ transform: 'none', opacity: 1 }, { transform: `translate(${r.left}px,${r.top}px) scale(${r.width / W},${r.height / H})`, opacity: .5 }], { duration: 400, easing: 'cubic-bezier(.65,0,.35,1)' }).onfinish = done; });
  }
  function onHash() {
    const h = decodeURIComponent(location.hash.replace(/^#\/?/, '')), url = urlOf(h);
    if (!url) { route = ''; return backToWall(); }
    route = h; playing = false; tC = END;
    const ai = AREAS.findIndex(a => a.name === AREA_OF[h.split('/')[0]]); if (ai >= 0) setFocus(ai);
    /* another play on the breakdown page that is already up: the page swaps the play with no reload */
    const w = cur && cur.contentWindow;
    if (h.startsWith('play/') && curUrl.startsWith(PBT) && w && w.__field && w.__field.loadPlay) { w.__field.loadPlay(h.slice(5)); curUrl = url; return; }
    if (url === curUrl) return;
    const tok = ++want, f = FR.find(x => x !== cur), fromTV = cur ? null : ai, t0 = performance.now();
    curUrl = url;
    if (fromTV != null && fromTV >= 0) SETS[fromTV].el.classList.add('tuning');
    f.classList.remove('on'); f._ok = false; f.onload = () => { if (want === tok) f._ok = true; }; f.src = url;
    (function wait() {
      if (tok !== want) return;
      if (readyOf(f) || performance.now() - t0 > 9000) { SETS.forEach(s => s.el.classList.remove('tuning')); requestAnimationFrame(() => tok === want && show(f, fromTV >= 0 ? fromTV : null)); }
      else setTimeout(wait, 60);
    })();
  }
  addEventListener('hashchange', onHash);
  /* the first open of a screen paints its ground (the table, the cork) for 2 to 4 s; after that the browser keeps it and a
     screen is up in about half a second. So on the first visit, once the climb is over and the wall sits still, the spare
     frame quietly opens the formations and the call sheet once (they hold every ground the site uses) and blanks again.
     Any pick takes the frame straight away and the warm up stops. */
  const WARMED = 'rams-grounds-warm-1';
  function warm() {
    try { if (localStorage.getItem(WARMED) || STATIC) return; } catch (e) { return; }
    const list = ['screens/forms/index.html?embed=1', 'screens/sheet/index.html?embed=1'];
    let k = 0, t0 = 0; const f = FR.find(x => x !== cur), tok = want;
    const stop = () => route || want !== tok || cur === f;
    (function next() {
      if (stop()) return;
      if (k >= list.length) { f.src = 'about:blank'; try { localStorage.setItem(WARMED, '1'); } catch (e) {} return; }
      f._ok = false; f.onload = () => { if (!stop()) f._ok = true; }; f.src = list[k++]; t0 = performance.now();
      (function wait() { if (stop()) return; if (readyOf(f) || performance.now() - t0 > 12000) setTimeout(next, 300); else setTimeout(wait, 150); })();
    })();
  }
  (function idle() { if (canPick()) setTimeout(() => { if (canPick()) warm(); else idle(); }, 1200); else setTimeout(idle, 500); })();

  buildSets();
  /* ---------------- the phone wall (his ask 2026-12-08): the same TVs, flat, one under the other in a scrolling column under the
     sign, the built areas first; the living sky stays behind them; the TVs power on as on the wall; a tap grows the screen out
     of the TV's glass as on the wall. The top bar: back to the Scheme Room, DATABASE, full screen. ---------------- */
  if (PHONE) {
    const pw = document.createElement('div'); pw.id = 'pwall';
    pw.innerHTML = '<div class="pw-sign"></div><div class="pw-list"></div>'; document.body.appendChild(pw);
    /* the phone top bar (his round 2 pick): back to the Scheme Room on the left, DATABASE and full screen on the right */
    const ptb = document.createElement('div'); ptb.id = 'ptb';
    ptb.innerHTML = '<a class="pt-bk" href="../Scheme%20Room/index.html?game=madden"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>SCHEME ROOM</a><span></span>'
      + '<a class="pt-db" href="../scheme-database/madden/index.html?view=books"><i><svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 16c2-1 3-5 5-6s3 0 3 0"/></svg></i>DATABASE</a>'
      + (document.fullscreenEnabled ? '<button class="pt-fs" type="button" aria-label="Full screen"><i><svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg></i></button>' : '');
    document.body.appendChild(ptb);
    const fsb = ptb.querySelector('.pt-fs'); if (fsb) fsb.onclick = () => { if (document.fullscreenElement) document.exitFullscreen(); else document.documentElement.requestFullscreen().catch(() => {}); };
    pw.querySelector('.pw-sign').appendChild($('#sign'));
    const list = pw.querySelector('.pw-list');
    const OFF = ['board'];   // not on a phone (his call 12-08: the Board stays on the computer). Drives opens the saved scripts, read only (phone/app.js vDrives)
    AREAS.forEach((a, i) => { if (OFF.includes(a.go)) SETS[i].el.style.display = 'none'; });
    AREAS.map((a, i) => i).filter(i => !OFF.includes(AREAS[i].go)).sort((a, b) => (AREAS[a].soon ? 1 : 0) - (AREAS[b].soon ? 1 : 0)).forEach(i => {
      const w = document.createElement('div'); w.className = 'pw-tv' + (AREAS[i].soon ? ' soon' : ''); list.appendChild(w); w.appendChild(SETS[i].el); });
    pw.addEventListener('pointerdown', () => { if (playing) { tC = END; playing = false; } });
    document.body.appendChild($('#toast'));   // the toast rides the window, not the sky's stage
    fit();
  }
  const tq = Q.get('t');
  if (tq != null) tC = clamp(+tq, 0, END);
  else if (PHONE) { if (!location.hash.replace('#', '') && !STATIC && !RM) { tC = T.power - .2; playing = true; } }
  else if ((!seen || Q.get('climb') === '1') && !location.hash.replace('#', '') && !STATIC && !RM) { tC = 0; playing = true; try { localStorage.setItem(SEEN, '1'); } catch (e) {} }
  if (Q.get('climb') === '1') try { history.replaceState(null, '', location.pathname + location.hash); } catch (e) {}
  render(0);
  onHash();
  document.body.dataset.ready = '1';
  requestAnimationFrame(loop);
  window.__net = { get t() { return tC; }, set t(v) { tC = v; playing = false; render(performance.now()); }, pick, AREAS, get route() { return route; }, get state() { return document.body.dataset.state; } };
})();
