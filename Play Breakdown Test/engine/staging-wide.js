/* engine/staging-wide.js: film board staging for the Phenom Offense plays out of Shotgun Wide (key phenom), 2026-12-07.
   Same helpers and rules as engine/staging.js (read its header). From his breakdown (Documents/Phenom Offense/
   Miss ST Transcript 1.txt: PA Slot Cross 00:02:21 to 00:05:49, RPO Read Bubble 00:12:16 to 00:16:34, PA Deep Choice
   00:21:51 to 00:25:48). Every play on the left hash, the wide side on the right (wide 'R').
   Our players by card key, left to right on the card:
     RPO Read Bubble   k0 the short side outside receiver (the seal), e0 the short side slot (the hitch), e1 the back (the
                       give goes left), e2 the wide slot (the bubble), k1 the wide outside receiver (the lead block)
     PA Slot Cross     the card has the short side on the right: the first op flips it, so on the field e4 is the short
                       side outside receiver (motions in, streak), e3 the short side slot (the drag), e2 the back (short
                       side, the wheel), e1 the wide slot (the deep crosser), e0 the wide outside receiver (the post)
     PA Deep Choice    e0 the short side outside receiver (motions in, streak), e1 the short side slot (the slot fade),
                       e2 the back (wide side, the swing to the short side), e3 the wide slot (the fade), e4 the wide
                       outside receiver (the option route, Curl_Post_Seam: branch 0 the post)
   No em dashes. */
(function () {
  if (!window.skOffFilm) return;
  const S = (id, spec) => skOffFilm.stage('phenom', id, spec);
  const WIDE = [-26, -9, 26, 22], DEEP = [-26, -8, 26, 30];
  const pre = (o) => Object.assign({ pre: 1 }, o);
  const W = (t, x, y, at) => ({ t, x, y, at: at == null ? .4 : at });
  const bites = (who, on, until) => ({ who, chase: on, until: until == null ? 2.6 : until });
  const at = (who, x, y, more) => Object.assign({ who, x, y }, more || {});
  const sits = (who, x, y, rx, ry) => ({ who, zone: [x, y, rx || 3, ry || 1.6] });
  /* plays back: holds his spot (a chase that ends before the snap sends him to his zone and keeps him off the run fit) */
  const holds = (who, x, y, rx, ry) => ({ who, chase: 'qb', until: 0, zone: [x, y, rx || 3, ry || 2] });
  const blitz = (who) => ({ who, rush: true });

  /* ================= RPO READ BUBBLE ================= */
  /* the read option: the back meshes going left, the right end is the read. The right tackle climbs to the backer so the
     end is left unblocked (the read), the rest of the line zone blocks */
  const MESH = { fake: { who: 'e1', until: 1.6 }, drop: .6, move: { ol4: [[5.5, 1.5], [6, 5]] } };
  /* the bubble: thrown at the snap, the outside receiver leads, then up the sideline */
  const bubble = (t) => ({ throws: [{ man: 'e2', at: t }], run: { who: 'e2', path: [[22.5, -2.6], [24, 2], [24.3, 10], [24.3, 20]], afterCatch: t + .5 } });
  /* the keep: around the right end to the edge, slide after about 20 */
  const KEEP = { who: 'qb', path: [[1, -4.6], [3, -2.8], [5.8, .2], [8.6, 4.5], [10.6, 12], [11.6, 21]] };
  /* the give: the back going out the other way */
  const GIVE = { run: { who: 'e1', path: [[1.5, -5], [-.5, -2.6], [-2.5, .8], [-4.5, 6], [-6, 13], [-6.5, 22]] }, hand: { to: 'e1', at: 1.45 } };
  /* two of theirs stay out over the bubble: the nickel and the corner */
  const OUT2 = [holds('Curl to flat right', 13, 5, 3, 2), holds('Deep left third (bail)', 20, 8, 3, 2)];
  S('rpo-read-bubble', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      /* 1 the read defender (the red icon, the nickel) is part of the read option: he jumps down on the quarterback, two on
         one outside, throw the bubble, the outside receiver blocks the corner */
      Object.assign({ cov: 'c3', lit: ['e2', 'k1'], ring: ['Curl to flat right'], def: [at('Curl to flat right', 9.5, 4.5, { chase: 'qb', until: 4 }), at('Deep middle third', 6, 13, { zone: [8, 18, 5, 2.6] })], end: 5.2,
        words: [W('Jumps down', 9, 6, 1.2), W('Two on one on the outside', 20, 5, 1.6)] }, MESH, bubble(1.9)),
      /* 2 they take the bubble away (two out there), the end crashes, everyone crashes inside: keep it with the QB, get to
         the edge */
      Object.assign({ cov: 'c3', lit: ['qb'], ring: ['Rush#4'], def: OUT2.concat([bites('Rush#4', 'e1', 6.5), bites('Hook to curl left', 'e1', 3), bites('Hook to curl right', 'e1', 3), holds('Deep middle third', 4, 18, 4, 2)]), end: 6.2, run: KEEP,
        words: [W('He crashes', 3, 3, 1.4), W('Get to the edge', 11, 9, 2.2)] }, MESH),
      /* 3 the end plays the QB and the backer steps that way: hand it off, the back goes out the other way */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Rush#4', 'Hook to curl right'], def: OUT2.concat([bites('Rush#4', 'qb', 3.2), bites('Hook to curl right', 'qb', 3), holds('Hook to curl left', 4, 3, 2, 1.5), holds('Curl to flat left (creep)', -15, 6, 3, 2), holds('Deep right third (bail)', -18, 14, 3, 2)]), end: 6,
        words: [W('Play the QB', 6, 3, 1.4), W('Out the other way', -6, 9, 2.2)] }, MESH, GIVE),
      /* 4 pre snap a two on one on the short side: the creep blitzes, the corner plays back, the outside receiver seals,
         throw the little hitch once he turns back, then down the sideline */
      Object.assign({ cov: 'c3', lit: ['e0', 'k0'], ring: ['Curl to flat left (creep)', 'Deep right third (bail)'], def: [blitz('Curl to flat left (creep)'), holds('Deep right third (bail)', -17, 13, 3, 2), bites('Hook to curl left', 'e1', 2.6)], end: 5.8,
        throws: [{ man: 'e0', at: 2.05 }], run: { who: 'e0', path: [[-15, 3], [-18.5, 6], [-20, 13], [-20.3, 21]], afterCatch: 2.7 },
        words: [W('Two on one', -16, 8, .4), W('Little hitch', -11, 5, 1.9)] }, { fake: { who: 'e1', until: 1.6 }, drop: .6 }),
    ],
    adj: [pre({ lit: ['e2', 'k1'], words: [W('Bubble to the wide side', 18, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e2', 'k1'], def: [at('Curl to flat right', 9.5, 4.5, { chase: 'qb', until: 4 })], end: 5.2 }, MESH, bubble(1.9)) });

  /* ================= PA SLOT CROSS ================= */
  /* flipped: the short side on the left. The deep crosser runs on to about 30 deep across the middle (his "about 30 yards
     deep down the field"), to the far numbers: the card stops it at 11, so it is rerouted on every step */
  const CROSS = { e1: [[14.5, -2.2], [14.5, -1.7], [10.5, 5.2], [5, 16], [0, 25], [-6, 30], [-15, 32]] };
  const PA = { fake: { who: 'e2', until: 1.4 }, reroute: CROSS };
  S('pa-slot-cross', { cov: 'c3', cam: DEEP, wide: 'R',
    keys: [
      /* 1 the motion clears out the deep defenders, the flat defender stays down: once the wheel passes him, drop it over
         his head */
      Object.assign({ cov: 'c3', lit: ['e2'], ring: ['Curl to flat left (creep)', 'Deep right third (bail)'], end: 6.6,
        def: [sits('Curl to flat left (creep)', -13, 5, 3, 1.5), bites('Deep right third (bail)', 'e4', 5), bites('Deep middle third', 'e4', 5)],
        throws: [{ man: 'e2', at: 3.45 }], words: [W('Clearing out these deep blue defenders', -9, 24, 1.6), W('Up over his head', -17, 12, 2.6)] }, PA),
      /* 2 the streak pulls the deep middle, a hole in the middle: the deep crosser about 30 deep */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Deep middle third'], end: 7.4,
        def: [bites('Deep middle third', 'e4', 7), bites('Deep right third (bail)', 'e4', 5), sits('Deep left third (bail)', 21, 24, 3, 2)],   /* the streak pulls the deep middle (T1 04:20) */
        throws: [{ man: 'e1', at: 4.75 }], words: [W('A hole in the middle', 2, 20, 1.8), W('About 30 yards deep', -4, 33, 2.8)] }, PA),
      /* 3 match: the corner plays the post one on one with outside leverage, the safety goes with the crosser: the post
         breaks into the middle of the field with crazy separation */
      Object.assign({ cov: 'c4', lit: ['e0'], ring: ['Deep outside left quarter'], end: 6.8,
        def: [sits('Deep outside left quarter', 23, 21, 2, 2), bites('Deep inside left quarter', 'e1', 5), bites('Deep inside right quarter', 'e4', 5)],
        throws: [{ man: 'e0', at: 3.2 }], words: [W('One on one', 18, 14, 1.6), W('Crazy separation', 12, 25, 2.6)] }, PA),
      /* 4 everybody playing back, underneath the verticals: the drag just underneath */
      Object.assign({ cov: 'c3', lit: ['e3'], ring: ['Hook to curl left', 'Hook to curl right'], end: 6,
        def: [sits('Hook to curl left', -5, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), sits('Curl to flat left (creep)', -14, 11, 3, 2), sits('Curl to flat right', 14, 11, 3, 2)],
        throws: [{ man: 'e3', at: 3.5 }], words: [W('Playing back', 0, 15, 1.4), W('The drag just underneath', -4, 6, 2.2)] }, PA, { fake: { who: 'e2', until: .4 }, ppa: 1 }),
    ],
    adj: [pre({ lit: ['e2'], words: [W('Running back to the short side', -6, -9)] })],
    run: Object.assign({ cov: 'c3', lit: ['e2'], end: 6.6, def: [sits('Curl to flat left (creep)', -13, 5, 3, 1.5), bites('Deep right third (bail)', 'e4', 5), bites('Deep middle third', 'e4', 5)], throws: [{ man: 'e2', at: 3.45 }] }, PA) });

  /* ================= PA DEEP CHOICE ================= */
  const PAD = { fake: { who: 'e2', until: 1.3 } };
  S('pa-deep-choice', { cov: 'c2', cam: DEEP, wide: 'R',
    keys: [
      /* 1 a hard flat Cover 2: the flat plays down, the streak pulls the safety back, the slot fade gets right down to the
         hole along the sideline */
      Object.assign({ cov: 'c2', lit: ['e1'], ring: ['Cloud flat left', 'Deep right half'], end: 6.6,
        def: [sits('Cloud flat left', -17, 3.5, 2, 1.2), bites('Deep right half', 'e0', 5)],
        throws: [{ man: 'e1', at: 2.9 }], words: [W('Is the flat playing down?', -17, 7, 1.4), W('Get right down to the hole', -20, 18, 2.6)] }, PAD),
      /* 2 Cover 2 match: the half safety turns his hips and runs with the slot fade, the middle read settles: the streak
         over the top in the middle of the field */
      Object.assign({ cov: 'c2', lit: ['e0'], ring: ['Middle read (lurk)', 'Deep right half'], end: 6.8,
        def: [sits('Middle read (lurk)', -2, 10, 3, 2), bites('Deep right half', 'e1', 5)],
        throws: [{ man: 'e0', at: 3.2 }], words: [W('The middle read is going to settle', 0, 13, 1.6), W('Over the top', -6, 26, 2.6)] }, PAD),
      /* 3 two high match: the wide slot runs everyone off, the option route breaks back inside on the post */
      Object.assign({ cov: 'c4', lit: ['e4'], ring: ['Deep outside left quarter', 'Deep inside left quarter'], branch: { e4: 0 }, end: 6.6,
        def: [bites('Deep outside left quarter', 'e3', 5), bites('Deep inside left quarter', 'e3', 5)],
        throws: [{ man: 'e4', at: 3.45 }], words: [W('Get run off', 22, 24, 1.6), W('Break back inside', 13, 18, 2.4)] }, PAD),
      /* 4 everything covered deep, everybody playing way back: the back's swing one on one */
      /* match (his words at 25:15, "again some match coverage"): the quarters play back, the flat drops off the swing */
      Object.assign({ cov: 'c4', lit: ['e2'], ring: ['Quarter flat left'], end: 6,
        def: [sits('Quarter flat left', -12, 9, 3, 2), sits('3-receiver hook', 0, 12, 3, 2), sits('Quarter flat right', 14, 11, 3, 2)],
        throws: [{ man: 'e2', at: 3.0 }], words: [W('Everybody is playing way back', 0, 16, 1.4), W('Make a guy miss', -15, 6, 2.4)] }, PAD, { fake: { who: 'e2', until: .3 }, ppa: 1 }),
    ],
    adj: [pre({ lit: ['e2'], words: [W('Running back to the wide side', 6, -9)] })],
    run: Object.assign({ cov: 'c2', lit: ['e1'], end: 6.6, def: [sits('Cloud flat left', -17, 3.5, 2, 1.2), bites('Deep right half', 'e0', 5)], throws: [{ man: 'e1', at: 2.9 }] }, PAD) });
})();
