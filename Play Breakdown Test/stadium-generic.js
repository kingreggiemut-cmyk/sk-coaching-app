/* stadium-generic.js: the GENERIC pop-up stadium for the play screen field (round 2, 2026-12-06). Every team gets this
   one, in its own inks, until a team specific stadium file replaces it.

   ============================== THE STADIUM SLOT INTERFACE ==============================
   A stadium is a plain object of named slots. field.js calls them in this order, once per build (and again on a team
   switch). Every slot is optional: a missing slot builds nothing. A team specific stadium (stadiums/levis.js, say)
   starts from this one and replaces only the slots it changes:

       import GENERIC from './stadium-generic.js';
       export default { ...GENERIC, name: 'Levi\'s pop-up', board: myBoard, extra: suiteTower };

   and TEAMS[key].stadium = 'levis' in field.js picks it (STADIUMS registry there).

   Slots:
     groundPrint(ctx, g, X, Z)   print into the ground sheet (2D canvas; X(xYards), Z(yYards) give canvas pixels):
                                 footings under the stands, the team area beside the bench
     endZone(ctx, g, rect)       print the far end zone into the field card (2D canvas, rect { x, y, w, h } in pixels,
                                 its top edge is the end line): the team ink and the word
     sky(ctx)                    the printed card sky standing far behind everything (the skyline reads against it)
     rim(ctx)                    the bowl's outer concourse wall behind the corner sections (ties them into one ring)
     bowl(ctx)                   the stands: the end zone stand and the bowl round both far corners (stepped tiers,
                                 crowd rows cut along their heads, aisle notches)
     pressBox(ctx)               the suite or press box strip along the top of the end stand
     wall(ctx)                   the padded wall behind the end zone
     sideline(ctx)               the low wall down both near sidelines and the team bench area (low and quiet: the
                                 pop out cards sit over the left one)
     endPieces(ctx)              things standing on the end line (the goal post)
     board(ctx)                  the video board: a framed screen on legs, the team mark big and one short word
     towers(ctx)                 the light towers
     pennants(ctx)               the flags
     extra(ctx)                  anything a real stadium has that the generic one does not (a suite tower, a lighthouse,
                                 a bridge): null here

   ctx (what a slot gets from field.js):
     team                 the TEAMS entry (primary, secondary, accent, word, boardWord, seats[], wall, wallInk, logo ...)
     logo                 the team mark as a loaded Image (or null)
     S, FX                world units per yard; the field's middle in the engine's yards
     X(xYards), Z(yYards) engine yards to world x and z (Y counts downfield from the line of scrimmage, 0)
     add(pts, paint, o)   one printed card on a fold (papercraft makeCard + hinge). pts: the cut outline in world
                          units, standing on y = 0; paint(P): the print (paperkit-2d P.layer etc.); o: { x, z, y, yaw,
                          rest, delay, ppu, thickness, seed, size, glow, effects, key }. It joins the pop-up entrance;
                          returns the hinge (h.card is the mesh)
     actor(kind, h, o)    give a piece idle life: 'sway' (a flag swings) or 'glow' ({ base, peak }: a lamp flares)
     FIELD_T              the field card's thickness (pieces standing ON the field use it as y)
     lift(hex)            a team ink made readable on dark card (navy teams); shade(hex, k), mix(a, b, t), lum(hex)
     R(seed)              a seeded random; P2 the paperkit-2d module; ink { riser, concrete, shadow, ... }
     crowd(w, h, r, o)    a cut outline with heads along its top edge and gaps at the aisles: { pts, heads }
     material(o)          a paper material (paperkit-3d paperMaterial) for a plain mesh a slot hangs on a card
     breath()             await it inside a long slot (between tiers): the page draws a frame, so the stadium pops up
                          as it is printed; a slot may be async
   what the page drives (the cheap stadium life, 2026-12-07): crowd strips added with key 'crowd' rock and hop at the
   snap and the catch; a board hinge with h.screen { x0, x1, y0, y1, z, ink, ink2, bg, edge } gets a live screen over
   that area (the play, then the read); actor('drift', h, { tex, speed }) slides a texture, actor('twinkle', h,
   { mat }) feeds mat.uniforms.uT the clock
   ==========================================================================================  */

const SKIN = ['#f1c9a5', '#d9a47a', '#b97a52', '#8d5a3b', '#5e3b27', '#e8b892', '#c98e64'];
const HAIR = ['#2b1e16', '#4a3020', '#1c1714', '#8a5a2c', '#d1a65a', '#3b2a22'];

/* the end stand, in yards (Y downfield from the line of scrimmage at the opponent's 35; the end line is Y 45) */
const END = { y0: 51.2, step: 2.0, tiers: 4, rise0: 1.6, rise: 0.7, w0: 74, dw: 5, wall: 1.2 };
const tierY = i => END.y0 + i * END.step, tierH = i => (i < 0 ? END.wall : END.rise0 + i * END.rise);
/* the upper deck (his note 2026-12-07: "another row of stands", the video board up in it, the sky above it): a second
   set of tiers standing behind the press box, its front a concrete fascia with a team band; UB is its floor, the top
   of the press box, in world units */
const UP = { y0: 60.4, step: 2.1, tiers: 4, w0: 98, dw: 4, face: .8, rise: 1.05 };
const UB = S => tierH(END.tiers - 1) * S + 1.15, upH = j => UP.face + (j + 1) * UP.rise;
const SEC = 6.2, AISLE = 0.5;   // seat sections and the aisle steps between them (world units)

/* --- prints --- */
function riserPaint(ctx, w, h, tier) {
  const { team, lift, shade, ink } = ctx, seats = team.seats.map(lift);
  const off = tier * 2.1;
  return P => {
    P.fill(ink.riser);
    /* steps: a dark band under every seat row */
    P.layer(g => { g.fillStyle = shade(ink.riser, -0.3); for (let y = h - 0.42; y > 0.3; y -= 0.56) g.fillRect(-w / 2, y - 0.36, w, 0.1); }, ink.riser, { lip: 0, shade: 0, shadow: .3, depth: .5 });
    /* seat rows, section by section, team inks cycling */
    P.layer(g => { for (let x0 = -w / 2 - off, k = 0; x0 < w / 2; x0 += SEC, k++) { g.fillStyle = seats[k % seats.length];
      const a = Math.max(-w / 2, x0 + AISLE), b = Math.min(w / 2, x0 + SEC); if (b <= a) continue;
      for (let y = h - 0.42; y > 0.3; y -= 0.56) g.fillRect(a, y - 0.24, b - a, 0.3); } }, seats[0], { rim: .35, depth: .7 });
    /* the aisle stairs: pale treads */
    P.layer(g => { g.fillStyle = '#d6cdbd'; for (let x0 = -w / 2 - off; x0 < w / 2; x0 += SEC) { if (x0 < -w / 2 - .1) continue; for (let y = 0.2; y < h - 0.1; y += 0.28) g.fillRect(x0 + .06, y, AISLE - .12, 0.12); } }, '#d6cdbd', { depth: .35, shadow: .4, lip: .5 });
    /* the front lip: a pale rail with a team rule */
    P.layer(g => { g.fillStyle = '#cfc6b6'; g.fillRect(-w / 2, 0, w, 0.32); g.fillStyle = seats[0]; g.fillRect(-w / 2, 0.24, w, 0.06); }, '#cfc6b6', { rim: .5 });
  };
}
/* a crowd strip: torsos in shirts, heads with hair; the outline is cut along the heads */
function crowdPaint(ctx, w, h, heads, r) {
  const { team, lift } = ctx, shirts = [team.primary, team.primary, team.secondary, '#F1EADB', lift(team.primary), '#2B2622', team.secondary, team.accent, '#F1EADB', team.primary];
  const people = heads.map(([x, y, hr]) => [x, y, hr, shirts[Math.floor(r() * shirts.length)], SKIN[Math.floor(r() * SKIN.length)], HAIR[Math.floor(r() * HAIR.length)], r()]);
  return P => {
    P.fill(ctx.shade(lift(team.seats[0]), -0.45));
    P.layer(g => { for (const [x, , hr, c] of people) { g.fillStyle = c; g.beginPath(); g.moveTo(x - hr * 1.35, 0); g.lineTo(x - hr * 1.35, h - hr * 1.6); g.quadraticCurveTo(x, h - hr * 0.6, x + hr * 1.35, h - hr * 1.6); g.lineTo(x + hr * 1.35, 0); g.closePath(); g.fill(); } }, team.primary, { depth: .5, rim: .25 });
    P.layer(g => { for (const [x, y, hr, , sk] of people) { g.fillStyle = sk; g.beginPath(); g.ellipse(x, y, hr * .9, hr * 1.12, 0, 0, Math.PI * 2); g.fill(); } }, SKIN[1], { depth: .45 });
    P.layer(g => { for (const [x, y, hr, , , hc, cap] of people) { g.fillStyle = cap < .25 ? team.primary : hc; g.beginPath(); g.ellipse(x, y + hr * .42, hr * .95, hr * .62, 0, 0, Math.PI); g.fill(); } }, HAIR[0], { depth: .35, shadow: .5 });
  };
}

/* --- the slots --- */
const GENERIC = {
  name: 'Generic pop-up bowl',

  groundPrint(ctx, g, X, Z) {
    /* the concrete footing under the bowl: one continuous band round the far end and down both far sidelines, so the
       stands sit on their own ground instead of floating on the kraft */
    g.fillStyle = 'rgba(52,44,36,.42)';
    g.beginPath(); g.moveTo(X(ctx.FX - 31), Z(-30)); g.lineTo(X(ctx.FX - 31), Z(48)); g.lineTo(X(ctx.FX + 31), Z(48)); g.lineTo(X(ctx.FX + 31), Z(-30));
    g.lineTo(X(ctx.FX + 37), Z(-30)); g.lineTo(X(ctx.FX + 37), Z(22)); g.lineTo(X(ctx.FX + 70), Z(22)); g.lineTo(X(ctx.FX + 70), Z(110)); g.lineTo(X(ctx.FX - 70), Z(110));
    g.lineTo(X(ctx.FX - 70), Z(22)); g.lineTo(X(ctx.FX - 37), Z(22)); g.lineTo(X(ctx.FX - 37), Z(-30)); g.closePath(); g.fill();
    /* the seating ramps of the far corners printed on the footing (rows of seats in the team inks running along the
       sideline), so between the pop-up sections the eye still reads stand, never bare ground */
    const seats = ctx.team.seats.map(ctx.lift);
    for (const s of [-1, 1]) for (let k = 0; k < 22; k++) {
      const xa = ctx.FX + s * (32.5 + k * 1.25), y0 = 23 + Math.max(0, 6 - k) * 0.5;
      g.fillStyle = ctx.P2.rgba(ctx.shade(seats[k % seats.length], -.25), .75); g.fillRect(Math.min(X(xa), X(xa + s * .8)), Z(60), Math.abs(X(xa + s * .8) - X(xa)), Z(y0) - Z(60));
    }
    /* the team area beside each near sideline: a band of team ink printed on the ground */
    g.fillStyle = ctx.P2.rgba(ctx.shade(ctx.lift(ctx.team.primary), -.35), .3);
    for (const s of [-1, 1]) { const xa = X(ctx.FX + s * 30.4), xb = X(ctx.FX + s * 34.2); g.fillRect(Math.min(xa, xb), Z(12), Math.abs(xb - xa), Z(-14) - Z(12)); }
  },

  endZone(ctx, g, rect) {
    const { team } = ctx;
    g.fillStyle = team.primary; g.fillRect(rect.x, rect.y, rect.w, rect.h);
    g.save(); g.translate(rect.x + rect.w / 2, rect.y + rect.h / 2);
    let fs = rect.h * 0.72; g.font = `400 ${fs}px Anton`; g.textAlign = 'center'; g.textBaseline = 'middle';
    const sc = Math.min(1, rect.w * 0.86 / g.measureText(team.word).width); g.scale(sc, 1);
    g.lineJoin = 'round'; g.lineWidth = rect.h * 0.055; g.strokeStyle = team.wordEdge; g.strokeText(team.word, 0, fs * .04);
    g.fillStyle = team.wordInk; g.fillText(team.word, 0, fs * .04); g.restore();
  },

  sky(ctx) {
    /* a printed dusk on one big card far behind the bowl, printed stars on it. Tall enough that it runs off the top of every
       shot (his note 2026-12-07: no brown kraft band above the stadium, clouds to the very top). The paper clouds are their
       own see-through sheet just in front of it and drift slowly as one layer (the sheet's print slides, nothing is
       repainted), and a few stars twinkle (one small shader, one number a frame): his ask 2026-12-07, the cheap way */
    const { S, X, Z, add, P2, R, THREE } = ctx, w = 230 * S, h = 38 * S, u = 10 * S, r = R(5), L = u * .7, T = .25;
    const hs = add(P2.shape.rect(w, h), P => {
      P.gradient('#3d4363', '#141b33', 0);
      P.layer(g => { const gr = g.createLinearGradient(0, L + u * .12, 0, L + u * .4); gr.addColorStop(0, 'rgba(214,150,104,.75)'); gr.addColorStop(1, 'rgba(214,150,104,0)'); g.fillStyle = gr; g.fillRect(-w / 2, 0, w, L + u * .6); }, '#d69668', { lip: 0, shade: 0, shadow: 0 });
      P.draw(g => { g.fillStyle = 'rgba(246,238,220,.85)'; for (let i = 0; i < 260; i++) { const x = -w / 2 + r() * w, y = L + u * .5 + r() * (h - L - u * .55); g.beginPath(); g.arc(x, y, .06 + r() * .08, 0, Math.PI * 2); g.fill(); } });
    }, { x: X(ctx.FX), z: Z(74), delay: 0, ppu: 9, effects: 1, thickness: T, seed: 3, size: .8, key: 'sky' });
    /* the clouds: rows of four-lobed paper clouds, darker up high, each with its cut shadow under it and a lit top edge,
       printed on a sheet that wraps side to side so it can slide forever */
    const y0 = u * .9, cw = 2048, kx = cw / w, ch = Math.round((h - y0) * kx), c = document.createElement('canvas'); c.width = cw; c.height = ch;
    const g = c.getContext('2d'), px = x => (x + w / 2) * kx, py = y => (h - y) * kx;
    for (const [y, col, n] of [[u * 3.4, '#1c2644', 7], [u * 2.9, '#222c4b', 8], [u * 2.45, '#26304f', 8], [u * 2.0, '#2a3554', 9], [u * 1.7, '#313c5c', 8], [u * 1.42, '#2a3554', 9], [u * 1.26, '#3c4567', 8], [u * 1.1, '#5a5672', 7]]) {
      const lobes = [];
      for (let i = 0; i < n; i++) { const cx = -w / 2 + (i + r() * .6) * w / n, cwid = w / n * (.5 + r() * .4), chh = u * (.05 + r() * .04);
        for (let k = 0; k < 4; k++) lobes.push([cx + (k - 1.5) * cwid * .22, y + (k % 2) * chh * .3, cwid * .28, chh * (.7 + (k % 2) * .3)]); }
      const pass = (fill, dx, dy, blur) => { g.save(); if (blur) g.filter = `blur(${blur}px)`; g.fillStyle = fill;
        for (const [x, yy, rx, ry] of lobes) for (const o of [-w, 0, w]) { g.beginPath(); g.ellipse(px(x + o) + dx, py(yy) + dy, rx * kx, ry * kx, 0, 0, Math.PI * 2); g.fill(); }
        g.restore(); };
      pass('rgba(8,10,26,.5)', 1.5, 4, 2.5); pass(P2.shade(col, .2), 0, -1.6, 0); pass(col, 0, 0, 0);
    }
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.wrapS = THREE.RepeatWrapping;
    const clouds = new THREE.Mesh(new THREE.PlaneGeometry(w, h - y0), Object.assign(ctx.material({ map: tex }), { transparent: true, depthWrite: false }));
    clouds.position.set(0, y0 + (h - y0) / 2, T / 2 + .05); hs.card.add(clouds);
    /* the twinkling stars: a few brighter points between the card and the clouds, each on its own slow beat */
    const N = 120, pos = new Float32Array(N * 3), ph = new Float32Array(N), sz = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = -w / 2 + r() * w; pos[i * 3 + 1] = L + u * .7 + r() * (h - L - u * .75); pos[i * 3 + 2] = T / 2 + .02; ph[i] = r(); sz[i] = 2 + r() * 2.4; }
    const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('ph', new THREE.BufferAttribute(ph, 1)); geo.setAttribute('sz', new THREE.BufferAttribute(sz, 1));
    const mat = new THREE.ShaderMaterial({ uniforms: { uT: { value: 0 } }, transparent: true, depthWrite: false,
      vertexShader: 'attribute float ph; attribute float sz; uniform float uT; varying float vA; void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); float k = 0.5 + 0.5 * sin(uT * (0.5 + fract(ph * 7.13) * 1.3) + ph * 6.2832); vA = 0.15 + 0.85 * k * k * k; gl_PointSize = sz; }',
      fragmentShader: 'varying float vA; void main() { float d = length(gl_PointCoord - 0.5); float a = smoothstep(0.5, 0.08, d) * vA; if (a < 0.02) discard; gl_FragColor = vec4(0.97, 0.94, 0.86, a); }' });
    hs.card.add(new THREE.Points(geo, mat));
    ctx.actor('drift', hs, { tex, speed: .0009 }); ctx.actor('twinkle', hs, { mat });
  },

  async bowl(ctx) {
    const { S, X, Z, add, R, crowd } = ctx;
    /* the end stand: stepped tiers, each a riser card with real thickness and two crowd strips cut along their heads */
    for (let i = 0; i < END.tiers; i++) {
      const w = (END.w0 + i * END.dw) * S, h = tierH(i) * S, lo = tierH(i - 1) * S, Y = tierY(i), xo = (i % 2 ? .3 : -.25);
      add(ctx.P2.shape.rect(w, h), riserPaint(ctx, w, h, i), { x: X(ctx.FX) + xo, z: Z(Y), y: .01 * i, delay: .26 + i * .12, ppu: 18, thickness: .3, seed: 200 + i, size: .55 + i * .04 });
      /* two crowd rows stepping down in front of the riser, each standing just above the tier in front of it */
      for (const [dy, f, sd] of [[END.step * .34, .62, 1], [END.step * .68, .28, 2]]) {
        const hh = lo + (h - lo) * f, rr = R(300 + i * 11 + sd), { pts, heads } = crowd(w - .6, hh, rr, { offset: i * 2.1 + sd * .9, sec: SEC, aisle: AISLE });
        add(pts, crowdPaint(ctx, w - .6, hh, heads, rr), { x: X(ctx.FX) + xo, z: Z(Y - dy), y: .01 * i + .005 * sd, delay: .3 + i * .12 + sd * .04, ppu: 22, thickness: .12, seed: 320 + i * 7 + sd, size: .45, key: 'crowd' });
      }
      await ctx.breath();   // the page draws a frame between tiers, so the stadium pops up as it is printed
    }
    /* the upper deck: the fascia across the front, then its own stepped tiers lifted onto the press box's roof line,
       two crowd rows on each like the lower bowl */
    const ub = UB(S), fw = (UP.w0 - 2) * S;
    add(ctx.P2.shape.rect(fw, ub + UP.face), P => { P.fill('#a69d8e');
      P.layer(g => { g.fillStyle = ctx.lift(ctx.team.primary); g.fillRect(-fw / 2, ub + UP.face - .62, fw, .62); g.fillStyle = ctx.team.secondary; g.fillRect(-fw / 2, ub + UP.face - .7, fw, .08); }, ctx.team.primary, { rim: .45, depth: .5 }); },
      { x: X(ctx.FX), z: Z(UP.y0 - 1.2), delay: .62, ppu: 14, thickness: .3, seed: 260, size: .5 });
    for (let j = 0; j < UP.tiers; j++) {
      const w = (UP.w0 + j * UP.dw) * S, h = upH(j), lo = j ? upH(j - 1) : UP.face, Y = UP.y0 + j * UP.step, xo = (j % 2 ? -.3 : .25);
      add(ctx.P2.shape.rect(w, h), riserPaint(ctx, w, h, j + 4), { x: X(ctx.FX) + xo, z: Z(Y), y: ub + .01 * j, delay: .66 + j * .1, ppu: 16, thickness: .3, seed: 270 + j, size: .55 });
      for (const [dy, f, sd] of [[UP.step * .34, .62, 1], [UP.step * .68, .28, 2]]) {
        const hh = lo + (h - lo) * f, rr = R(340 + j * 11 + sd), { pts, heads } = crowd(w - .6, hh, rr, { offset: j * 1.9 + sd * .7, sec: SEC, aisle: AISLE });
        add(pts, crowdPaint(ctx, w - .6, hh, heads, rr), { x: X(ctx.FX) + xo, z: Z(Y - dy), y: ub + .01 * j + .005 * sd, delay: .7 + j * .1 + sd * .04, ppu: 20, thickness: .12, seed: 380 + j * 7 + sd, size: .45, key: 'crowd' });
      }
      await ctx.breath();
    }
    /* the far corners: sections of the same tiers turned toward the field and us, overlapping like a pop-up book's
       zigzag so the bowl reads as one ring; they step down toward the near end, where the sideline wall takes over */
    for (const s of [-1, 1]) {
      const secs = [[50.5, 38.5, .5, 3], [43, 38.5, .74, 3], [35.5, 38.5, .8, 3], [28, 38.5, .84, 2]];
      secs.forEach(([Y, dx, turn, n], k) => {
        const yaw = Math.atan2(-s * turn, 1), nx = Math.sin(yaw), nz = Math.cos(yaw), w = 13.5 * S;
        for (let j = 0; j < n; j++) {
          const h = tierH(j) * S, lo = tierH(j - 1) * S, ox = -nx * j * END.step * S, oz = -nz * j * END.step * S, sd = 500 + k * 31 + j * 7 + (s + 1) * 50;
          const x0 = X(ctx.FX + s * dx) + ox, z0 = Z(Y) + oz, d = .1 + k * .06 + j * .08;
          add(ctx.P2.shape.rect(w, h), riserPaint(ctx, w, h, j + k), { x: x0, z: z0, y: .01 * j, yaw, delay: d, ppu: 16, thickness: .3, seed: sd, size: .5 });
          const hh = lo + (h - lo) * .5, rr = R(sd + 3), { pts, heads } = crowd(w - .5, hh, rr, { offset: k * 1.7 + j, sec: SEC, aisle: AISLE });
          add(pts, crowdPaint(ctx, w - .5, hh, heads, rr), { x: x0 + nx * .5 * END.step * S, z: z0 + nz * .5 * END.step * S, y: .01 * j + .005, yaw, delay: d + .04, ppu: 18, thickness: .12, seed: sd + 1, size: .45, key: 'crowd' });
        }
      });
      await ctx.breath();
    }
  },

  /* (the bowl's outer rim: a concourse wall behind the corner sections, one long card per side, ties them together) */
  rim(ctx) {
    const { S, X, Z, add, team, lift, shade } = ctx;
    for (const s of [-1, 1]) {
      const yaw = s < 0 ? Math.PI / 2 : -Math.PI / 2, wl = 44 * S, wh = 3.4 * S;
      add(ctx.P2.shape.rect(wl, wh), P => { P.fill(shade('#9a9184', -.08)); P.layer(g => { g.fillStyle = lift(team.primary); g.fillRect(-wl / 2, wh - .5, wl, .5); g.fillStyle = team.secondary; g.fillRect(-wl / 2, wh - .58, wl, .08); }, team.primary, { rim: .4 });
        P.layer(g => { g.fillStyle = shade('#9a9184', -.3); for (let x = -wl / 2 + 2; x < wl / 2; x += 4) g.fillRect(x, 0, .3, wh - .6); }, '#9a9184', { depth: .4, lip: .4, shadow: .3 }); },
        { x: X(ctx.FX + s * 52), z: Z(38), yaw, rest: -0.12, delay: .08, ppu: 12, thickness: .35, seed: 900 + s, size: .4 });
    }
  },

  pressBox(ctx) {
    /* the suite strip on top of the end stand: concrete, a band of lit glass with mullions, a team band, real thickness;
       it stands on the top tier's back edge */
    const { S, X, Z, add, team, lift, shade } = ctx, i = END.tiers - 1, Y = tierY(i) + .6, base = tierH(i) * S, gh = .62, w = 40 * S, h = gh + .62;
    const panes = g => { for (let x = -w / 2 + .35; x < w / 2 - .35; x += .9) g.fillRect(x, .16, .72, gh - .12); };
    const hb = add(ctx.P2.shape.rect(w, h), P => {
      P.fill('#bdb4a4');
      P.layer(g => { g.fillStyle = '#2f3a44'; g.fillRect(-w / 2 + .15, .08, w - .3, gh); }, '#2f3a44', { rim: .4, depth: .6 });
      P.layer(g => { g.fillStyle = '#e9d9a8'; panes(g); }, '#e9d9a8', { depth: .35, shadow: .5 });
      P.layer(g => { g.fillStyle = lift(team.primary); g.fillRect(-w / 2, h - .4, w, .4); g.fillStyle = team.secondary; g.fillRect(-w / 2, h - .46, w, .08); }, team.primary, { rim: .5 });
      P.glow(g => { g.globalAlpha = .7; panes(g); });
    }, { x: X(ctx.FX), z: Z(Y), y: base - .05, delay: .8, ppu: 22, thickness: .4, seed: 610, size: .5, glow: .45, key: 'press' });
    /* the roof slab over it, a darker card leaning back */
    add(ctx.P2.shape.rect(w + .6, .5), P => { P.fill(shade('#bdb4a4', -.3)); }, { x: X(ctx.FX), z: Z(Y) - .15, y: base + h - .1, rest: -1.2, delay: .86, ppu: 16, thickness: .3, seed: 611, size: .3 });
    ctx.actor('glow', hb, { base: .45, peak: 1.0 });
  },

  wall(ctx) {
    const { S, X, Z, add, team, lift, shade, logo } = ctx, w = 72 * S, h = END.wall * S, wc = lift(team.wall);
    add(ctx.P2.shape.rect(w, h), P => { P.fill(wc); P.layer(g => { g.fillStyle = shade(wc, -0.3); g.fillRect(-w / 2, 0, w, 0.18); g.fillStyle = team.wallInk; g.fillRect(-w / 2, h - 0.16, w, 0.1); }, team.wallInk, { depth: .5 });
      P.draw(g => { g.save(); g.scale(1, -1); g.font = '400 0.56px Anton'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = ctx.lum(wc) > 0.25 ? lift(team.wallInk) : team.wordInk;
        for (let x = -w / 2 + 4; x < w / 2; x += 8) { if (logo) { const ih = 0.72, iw = ih * logo.width / logo.height; g.drawImage(logo, x - iw / 2, -h / 2 - ih / 2, iw, ih); } } g.restore(); }); },
      { x: X(ctx.FX), z: Z(49.2), delay: 0.16, ppu: 30, thickness: .22, seed: 700, size: 0.35 });
  },

  sideline(ctx) {
    /* low and quiet: a padded wall leaning back along each near sideline and the team bench in front of it, both
       facing the field (the left one sits under the pop out cards) */
    const { S, X, Z, add, team, lift, shade } = ctx;
    for (const s of [-1, 1]) {
      const yaw = s < 0 ? Math.PI / 2 : -Math.PI / 2, wl = 52 * S, wh = 1.0 * S, wc = shade(lift(team.wall), -0.1);
      add(ctx.P2.shape.rect(wl, wh), P => { P.fill(wc); P.layer(g => { g.fillStyle = team.wallInk; g.fillRect(-wl / 2, wh - .14, wl, .08); g.fillStyle = shade(wc, -.3); g.fillRect(-wl / 2, 0, wl, .14); }, team.wallInk, { depth: .5 }); },
        { x: X(ctx.FX + s * 36.2), z: Z(0), yaw, rest: -0.4, delay: .05, ppu: 16, thickness: .22, seed: 720 + s, size: .35 });
      for (const Y of [-7, 3]) {
        const bl = 7 * S, bh = .95 * S, bc = lift(team.primary);
        add([[-bl / 2, 0], [bl / 2, 0], [bl / 2, bh * .55], [bl / 2 - .15, bh], [-bl / 2 + .15, bh], [-bl / 2, bh * .55]], P => {
          P.fill(bc); P.layer(g => { g.fillStyle = shade(bc, -.35); g.fillRect(-bl / 2, 0, bl, bh * .45); g.fillStyle = team.secondary; for (let x = -bl / 2 + .3; x < bl / 2 - .2; x += .55) g.fillRect(x, bh * .5, .38, bh * .38); }, team.secondary, { depth: .5, rim: .3 }); },
          { x: X(ctx.FX + s * 33.2), z: Z(Y), yaw, rest: -0.25, delay: .08, ppu: 24, thickness: .2, seed: 740 + Y + s, size: .3 });
      }
    }
  },

  endPieces(ctx) {
    const { S, X, Z, add } = ctx, w = 6.17 * S / 2, bar = 3.4 * S, up = 11 * S, t = 0.34;
    const gp = [[-0.25, 0], [0.25, 0], [0.25, bar - t / 2], [w + t / 2, bar - t / 2], [w + t / 2, up], [w - t / 2, up], [w - t / 2, bar + t / 2], [-w + t / 2, bar + t / 2], [-w + t / 2, up], [-w - t / 2, up], [-w - t / 2, bar - t / 2], [-0.25, bar - t / 2]];
    add(gp, P => { P.fill('#E9B92E'); P.layer(g => { g.fillStyle = '#C99A1C'; g.fillRect(0.06, 0, 0.19, bar); }, '#C99A1C', { depth: .5 }); }, { x: X(ctx.FX), z: Z(45.6), y: ctx.FIELD_T, delay: 0.5, ppu: 26, thickness: .2, seed: 760, size: 0.45 });
  },

  board(ctx) {
    /* a framed screen on two legs with a back box: the team mark big and one short word, nothing small */
    /* it stands in the middle of the upper deck above the goal post (his note 2026-12-07), on the fascia rail, the seats behind it; never up in the face cam corner */
    const { S, X, Z, add, team, lift, shade, logo } = ctx, bw = 14.5 * S, bh = 7.0 * S, leg = UB(S) + UP.face - .15, cx = X(ctx.FX), z = Z(UP.y0 - .6);
    add(ctx.P2.shape.rect(bw + .5, bh + .4), P => { P.fill('#24201c'); }, { x: cx, z: z - .2, y: leg - .2, delay: .84, ppu: 12, thickness: .3, seed: 790, size: .55 });
    const F = .42, scr = { x0: -bw / 2 + F, x1: bw / 2 - F, y0: F, y1: bh - F - .5 }, Hs = scr.y1 - scr.y0;
    const lih = Hs * .86, liw = logo ? Math.min(lih * logo.width / logo.height, (scr.x1 - scr.x0) * .5) : 0, wx0 = scr.x0 + .3 + liw + .3;   // the logo on the left, the words right of it
    const pts = [[-bw / 2, 0], [bw / 2, 0], [bw / 2, bh - .5], [bw * .18, bh - .5], [bw * .14, bh], [-bw * .14, bh], [-bw * .18, bh - .5], [-bw / 2, bh - .5]];
    const h = add(pts, P => {
      P.fill('#2c2722');
      P.layer(g => { g.fillStyle = team.secondary; g.fillRect(-bw * .14 + .05, bh - .5, bw * .28 - .1, .44); }, team.secondary, { rim: .4, depth: .5 });
      P.layer(g => { g.fillStyle = '#3d3630'; g.fillRect(-bw / 2 + .12, .12, bw - .24, bh - .74); }, '#3d3630', { depth: .5, lip: .6 });
      P.layer(g => { const gr = g.createLinearGradient(0, scr.y0, 0, scr.y1); gr.addColorStop(0, shade(lift(team.primary), -0.35)); gr.addColorStop(1, lift(team.primary)); g.fillStyle = gr; g.fillRect(scr.x0, scr.y0, scr.x1 - scr.x0, Hs); }, team.primary, { rim: .35, depth: .6 });
      P.layer(g => { g.fillStyle = '#8c857c'; for (const [x, y] of [[-bw / 2 + .22, .22], [bw / 2 - .22, .22], [-bw / 2 + .22, bh - .72], [bw / 2 - .22, bh - .72]]) { g.beginPath(); g.arc(x, y, .1, 0, Math.PI * 2); g.fill(); } }, '#8c857c', { depth: .3 });
      P.draw(g => {
        const ih = Hs * .86, iw = logo ? Math.min(ih * logo.width / logo.height, (scr.x1 - scr.x0) * .5) : 0, ihh = logo ? iw * logo.height / logo.width : 0, lx = scr.x0 + .3;
        if (logo) { g.save(); g.translate(lx, scr.y0 + Hs / 2 + ihh / 2); g.scale(1, -1); g.drawImage(logo, 0, 0, iw, ihh); g.restore(); }
        const tx = lx + iw + .3, room = scr.x1 - tx - .25, word = team.boardWord || team.word;
        g.save(); g.scale(1, -1); g.textAlign = 'center'; g.textBaseline = 'middle'; let fs = Hs * .5; g.font = `400 ${fs}px Anton`;
        const tw = g.measureText(word).width; if (tw > room) { fs *= room / tw; g.font = `400 ${fs}px Anton`; }
        g.lineJoin = 'round'; g.lineWidth = fs * .08; g.strokeStyle = shade(lift(team.primary), -.5); g.strokeText(word, tx + room / 2, -(scr.y0 + Hs / 2));
        g.fillStyle = team.wordInk; g.fillText(word, tx + room / 2, -(scr.y0 + Hs / 2)); g.restore(); });
      P.glow(g => { g.globalAlpha = .5; g.fillRect(scr.x0, scr.y0, scr.x1 - scr.x0, Hs); });
    }, { x: cx, z, y: leg, delay: .9, ppu: 34, thickness: .42, seed: 800, size: .6, glow: .35, key: 'board' });
    /* the live screen (his ask 2026-12-07): the page lays the play name, then the read, over the word area */
    h.screen = { x0: wx0 - .1, x1: scr.x1 - .1, y0: scr.y0 + .08, y1: scr.y1 - .08, z: .42 / 2 + .012, ink: team.wordInk, ink2: team.secondary,
      bg: [shade(lift(team.primary), -0.35), lift(team.primary)], edge: shade(lift(team.primary), -.5) };
    ctx.actor('glow', h, { base: .35, peak: .9 });
  },

  towers(ctx) {
    const { S, X, Z, add, team, lift } = ctx;
    for (const [dx, Y, ht, d] of [[-27, 69, 15.5, .95], [35.5, 69, 15.5, 1.04]]) {
      const H = ht * S, mw = 0.42, lw = 4.2, lh = 2.3;
      const pts = [[-mw, 0], [mw, 0], [mw * .7, H - lh], [lw / 2, H - lh], [lw / 2, H], [-lw / 2, H], [-lw / 2, H - lh], [-mw * .7, H - lh]];
      const lamps = g => { for (let rr = 0; rr < 3; rr++) for (let c = 0; c < 6; c++) { g.beginPath(); g.arc(-lw / 2 + .5 + c * (lw - 1) / 5, H - lh + .45 + rr * .7, .24, 0, Math.PI * 2); g.fill(); } };
      const h = add(pts, P => {
        P.fill('#8f8a82');
        P.layer(g => { g.strokeStyle = '#6f6a62'; g.lineWidth = .1; for (let y = 0.6; y < H - lh - .3; y += .9) { g.beginPath(); g.moveTo(-mw * .8, y); g.lineTo(mw * .8, y + .9); g.moveTo(mw * .8, y); g.lineTo(-mw * .8, y + .9); g.stroke(); } }, '#6f6a62', { depth: .4, shadow: .5 });
        P.layer(g => { g.fillStyle = lift(team.primary); g.fillRect(-lw / 2, H - lh, lw, lh); }, team.primary, { rim: .5 });
        P.layer(g => { g.fillStyle = '#2e2925'; g.fillRect(-lw / 2 + .14, H - lh + .14, lw - .28, lh - .28); }, '#2e2925', { depth: .5 });
        P.layer(g => { g.fillStyle = '#fff2c8'; lamps(g); }, '#fff2c8', { depth: .4, shadow: .4 });
        P.glow(g => lamps(g));
      }, { x: X(ctx.FX + dx), z: Z(Y), delay: d, ppu: 30, thickness: .3, seed: 820 + dx, size: 0.6, glow: 0.6, key: 'tower' });
      ctx.actor('glow', h, { base: .6, peak: 1.5 });
    }
  },

  pennants(ctx) {
    const { S, X, Z, add, team, lift } = ctx, zW = Z(49.2) - 0.2, yW = END.wall * S;
    [-20, -13.5, -7.6, 26].forEach((dx, k) => {
      const col = k % 2 ? team.secondary : lift(team.primary), ink2 = k % 2 ? lift(team.primary) : team.secondary;
      const pw = .14, y0 = 2.7, y1 = 4.1, L = 2.9, pts = [[-pw, 0], [pw, 0], [pw, y0], [L, (y0 + y1) / 2], [pw, y1], [pw, y1 + .15], [-pw, y1 + .15]];
      const h = add(pts, P => { P.fill('#d8d2c6'); P.layer(g => { g.fillStyle = col; g.beginPath(); g.moveTo(pw, y0); g.lineTo(L, (y0 + y1) / 2); g.lineTo(pw, y1); g.closePath(); g.fill(); }, col, { rim: .5, depth: .6 });
        P.layer(g => { g.fillStyle = ink2; g.beginPath(); g.moveTo(pw, y0 + .32); g.lineTo(L * .5, (y0 + y1) / 2); g.lineTo(pw, y1 - .32); g.closePath(); g.fill(); }, ink2, { depth: .5 }); },
        { x: X(ctx.FX + dx), z: zW, y: yW, delay: 1.12 + k * 0.07, ppu: 40, thickness: .12, seed: 840 + k, size: 0.28, key: 'pennant' });
      ctx.actor('sway', h);
    });
  },

  extra: null,
};
export default GENERIC;
