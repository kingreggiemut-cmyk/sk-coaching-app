/* engine/staging-bunch.js: film board staging for the Rams Wide Zone plays out of Shotgun Bunch TE (card shotgun__bunchte),
   2026-12-13, from his breakdowns (Wide Zone Offense/Rams Transcript 1.txt: Mtn Mid Zone 00:00:11, Slot Option 00:02:01,
   Mtn Return Flood Stick 00:18:20, RPO Alert Bubble 00:32:22, Z Out 00:34:52). Helpers and rules: engine/staging.js.
   The card draws the bunch on the LEFT (the short side, the ball on the left hash): the inside man (x -6.7), the point man
   (x -8.7), the outside man (x -10.7); the tight end in line at x 5, the back at x 2.9. Mtn Mid Zone and Slot Option are
   flipped (his bunch to the wide side), so there the bunch is on the right and the tight end on the left.
   Man coverage (c1, c0): 'Man lock on #N' counts our non linemen from the right after the motion. No em dashes. */
(function () {
  if (!window.RAMS_ST) return;
  const { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz } = window.RAMS_ST;

  /* ================= RPO ALERT BUBBLE (flipped 2026-12-14, his note: "come out with your bunch to the wide side of the
     field"): the bunch on the right, the wide side; the tight end on the left ================= */
  /* e0 the bubble (the inside bunch man), k0 and k1 lead block for him, e1 the back on the inside run, to the bunch side */
  const BUB = [[17.6, 2.4], [19, 8], [19.6, 16], [19.8, 24]];
  const bubble = (t) => ({ drop: .5, fake: { who: 'e1', until: t + .2 }, throws: [{ man: 'e0', at: t }], run: { who: 'e0', path: BUB, afterCatch: t + .45 } });
  const give = () => ({ drop: .8, run: { who: 'e1', path: [[-1.4, -5.6], [0, -3], [1, .6], [1.6, 5], [2, 12], [2.2, 20]] }, hand: { to: 'e1', at: 1.45 } });
  /* three of theirs out over our three (the corner, the flat player, the backer walked out): even, and they stay out there */
  const OUT3 = [holds('Deep left third (bail)', 15, 6.5, 3, 2), holds('Curl to flat right', 11, 4.5, 3, 2), holds('Hook to curl right', 7.5, 5, 2.5, 2)];
  S('rpo-alert-bubble', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 only two of theirs outside the hash over our one, two, three (3 on 2), and the flat player baits inside: throw it right away */
      Object.assign({ cov: 'c3', lit: ['e0', 'k0', 'k1'], ring: ['Deep left third (bail)', 'Curl to flat right'], end: 5.4,
        def: [holds('Deep left third (bail)', 15, 6.5, 3, 2), at('Curl to flat right', 6, 4.5, { chase: 'e1', until: 1.8, then: 'e0' }), at('Hook to curl right', 2.5, 5, { chase: 'e1', until: 3 })],
        words: [W('One, two, three', 9, -5.5, .3), W('Throw that bubble right away', 16, 9, 1.6)] }, bubble(1.3)),
      /* 2 one, two, three against one, two, three: even. They stay out there, the eyes come off, the inside run */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Curl to flat right', 'Hook to curl right'], end: 5.8,
        def: OUT3.concat([at('Hook to curl left', -1.5, 5, { chase: 'e1', until: 4 })]),
        words: [W('They stay out there', 11, 9, .4), W('A huge gap', 1, 4, 2.0)] }, give()),
      /* 3 the user (the backer) creeps out pre snap and jumps out on the bubble: hand it off up the field */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Hook to curl right'], end: 5.8,
        def: [holds('Deep left third (bail)', 15, 6.5, 3, 2), at('Curl to flat right', 9.5, 4.5, { chase: 'e0', until: 4 }), at('Hook to curl right', 5, 5, { chase: 'e0', until: 4 }), at('Hook to curl left', -1.5, 5, { chase: 'e1', until: 4 })],
        words: [W('The user', 5, 7.5, .4), W('Jump out there', 10, 7, 1.5)] }, give()),
    ],
    adj: [pre({ lit: ['e0', 'k0', 'k1'], words: [W('Bunch to the wide side of the field', 10, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0', 'k0', 'k1'], end: 5.4,
      def: [holds('Deep left third (bail)', 15, 6.5, 3, 2), at('Curl to flat right', 6, 4.5, { chase: 'e1', until: 1.8, then: 'e0' }), at('Hook to curl right', 2.5, 5, { chase: 'e1', until: 3 })] }, bubble(1.3)) });

  /* ================= Z OUT ================= */
  /* e0 the inside seam (the outside bunch man, in and up the seam), e1 the slot fade (the point man), e2 the out route at 18
     (the inside man), e3 the back's out route (the checkdown), e4 the tight end's streak (holds the safeties) */
  /* Cover 3: the fade and the inside seam pull the deep defenders back, the flat and the hook stay underneath */
  const DROP = [bites('Deep right third (bail)', 'e1', 6), at('Deep middle third', 3, 12, { zone: [-5, 25, 4, 2] }), sits('Curl to flat left (creep)', -15, 8, 3, 1.6), sits('Hook to curl left', -5, 10, 3, 2)];
  S('z-out', { cov: 'c3', cam: DEEP,
    keys: [
      /* 1 Cover 2: the safety stays in the middle for the seam, the corner sits in the flat, the slot fade gets a free release
         into the hole outside the safety */
      { cov: 'c2', lit: ['e1'], ring: ['Deep right half', 'Cloud flat left'], drop: 1.6, end: 6,
        def: [holds('Deep right half', -6.5, 18, 2.5, 2), sits('Cloud flat left', -15, 5, 3, 2), sits('Curl left', -7, 10, 3, 2)],
        throws: [{ man: 'e1', at: 3.3 }], words: [W('Two deep safeties', -2, 24, .3), W('A free release', -17, 10, 1.6)] },
      /* 2 Cover 3: the fade and the inside seam pull the deep defenders back, the out comes in behind them at 18 */
      { cov: 'c3', lit: ['e2'], ring: ['Deep right third (bail)', 'Curl to flat left (creep)'], drop: 2, end: 6.4,
        def: DROP, throws: [{ man: 'e2', at: 3.7 }], words: [W('Pull everyone back', -12, 26, 1.4), W('Right in behind them', -16, 15, 2.8)] },
      /* 3 man: the out route breaks off at 18 and is thrown as he breaks */
      { cov: 'c1', lit: ['e2'], ring: ['Man lock on #3'], drop: 2, end: 6.4,
        def: [lag('Man lock on #3', 2.2)],
        throws: [{ man: 'e2', at: 3.7 }], words: [W('Man coverage', -4, 24, .3), W('As he breaks', -16, 15, 2.8)] },
      /* 4 the corner bails with the fade, the deep middle plays over the tight end's seam and rotates over late: the seam ball */
      { cov: 'c3', lit: ['e0'], ring: ['Deep middle third'], drop: 1.8, end: 6.2,
        def: [holds('Deep right third (bail)', -16, 21, 3, 2), at('Deep middle third', 5, 13, { chase: 'e4', until: 3.4, then: 'e0' }), sits('Curl to flat left (creep)', -15, 8, 3, 1.6), sits('Hook to curl left', -5, 9, 3, 2)],
        throws: [{ man: 'e0', at: 3.1 }], words: [W('The corner bailing', -18, 18, 1.4), W('Late rotating over', 0, 20, 2.4)] },
      /* 5 the safety over plays the inside seam, the backer more inside: the tight end wide open up the other seam */
      { cov: 'c3', lit: ['e4'], ring: ['Deep middle third', 'Hook to curl right'], drop: 1.8, end: 6.2,
        def: [bites('Deep middle third', 'e0', 6), sits('Hook to curl right', 0, 9, 2.5, 2), holds('Deep left third (bail)', 17, 18, 3, 2), bites('Deep right third (bail)', 'e1', 6)],
        throws: [{ man: 'e4', at: 3.1 }], words: [W('Over playing', -6, 22, 1.6), W('Wide open up the seam', 9, 22, 2.4)] },
      /* 6 zone and everybody drops back: the back's out route comes across as the checkdown */
      { cov: 'c3', lit: ['e3'], ring: ['Hook to curl left', 'Curl to flat left (creep)'], drop: 1.6, end: 6,
        def: [sits('Hook to curl left', -5, 13, 3, 2), sits('Hook to curl right', 5, 13, 3, 2), sits('Curl to flat left (creep)', -15, 12, 3, 2), sits('Curl to flat right', 14, 12, 3, 2)],
        throws: [{ man: 'e3', at: 2.9 }], run: { who: 'e3', path: [[-5, 3], [-9, 7], [-11, 14], [-12, 21]], afterCatch: 3.6 }, words: [W('Everybody dropping back', 0, 16, 1.4), W('Checkdown', -9, 0, 2.6)] },
    ],
    adj: [pre({ lit: ['e0', 'e1', 'e2'], words: [W('Bunch to the short side', -12, -6)] }), pre({ lit: ['e4'], words: [W('Streak', 7, 8)] }), pre({ lit: ['e3'], words: [W('Out route', -6, 5)] })],
    run: { cov: 'c3', lit: ['e2'], drop: 2, end: 6.4,
      def: DROP, throws: [{ man: 'e2', at: 3.7 }] } });

  /* ================= MTN MID ZONE (flipped: the bunch on the right, the wide side) ================= */
  /* e0 motions out to 15 then releases, k0 and k1 stalk block, e1 the back on mid zone off the right side */
  const MZ = (path) => ({ drop: .7, run: { who: 'e1', path }, hand: { to: 'e1', at: 1.4 } });
  const GUT = [[-1.6, -5.6], [.4, -2.8], [1.2, 1], [1.4, 6], [1.6, 12], [1.8, 20]];
  const BACK = [[-1.6, -5.6], [.8, -2.8], [1.6, .6], [.2, 4], [-1.8, 9], [-2.8, 16], [-3.2, 22]];
  /* the safeties back pre snap (they come down on the run once it is handed off) */
  const SAFES = [at('Deep middle third', 3, 16), at('Curl to flat left (creep)', -9.5, 12.5)];
  /* the short side corner: no receiver on his side, he lines up outside the tight end and plays back */
  const CB = at('Deep right third (bail)', -10, 8, { chase: 'qb', until: 0, zone: [-10, 10, 3, 2] });
  S('mtn-mid-zone', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 the motion pulls the backer out of the box: no one in the middle, right up the gut */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Hook to curl right'], end: 5.8,
        def: [CB, at('Hook to curl right', 9, 5, { chase: 'e0', until: 3 }), holds('Curl to flat right', 15, 6, 3, 2), at('Deep middle third', 4, 11)],
        words: [W('Players start to leave the box', 10, 9, .2), W('Right up the gut', 3, 9, 2.2)] }, MZ(GUT)),
      /* 2 he only widens out a bit, the safeties back pre snap: double team, cut it back up */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Deep middle third', 'Curl to flat left (creep)'], end: 6,
        def: SAFES.concat([CB, at('Hook to curl right', 6.5, 5, { chase: 'e0', until: 3.6 }), at('Hook to curl left', -1.5, 5, { chase: 'k0', until: 3.4 })]),
        words: [W('Multiple safeties back', -2, 19, .3), W('Cut it back up', -3, 7, 2.2)] }, MZ(BACK)),
      /* 3 the condensed receiver comes in and blocks the backer at the second level: foot in the ground, up field */
      Object.assign({ cov: 'c3', lit: ['e1', 'k1'], ring: ['Hook to curl right'], end: 6, move: { k1: [[6.8, 1.2], [4.6, 3.2]] }, moveAt: 1,
        def: SAFES.concat([CB, at('Hook to curl right', 4.5, 5, { chase: 'e1', until: 4 }), at('Hook to curl left', -1.5, 5, { chase: 'k0', until: 3.4 })]),
        words: [W('Second level', 8, 8, 1.6), W('Get up field', -2, 13, 2.6)] }, MZ(BACK)),
    ],
    adj: [pre({ lit: ['e0', 'k0', 'k1'], words: [W('Bunch to the wide side', 12, -6)] }), { lit: ['e0'], end: 1.4, words: [W('Motion a guy out', 13, -5, .2)] }],
    run: Object.assign({ cov: 'c3', lit: ['e1'], end: 5.8,
      def: [CB, at('Hook to curl right', 9, 5, { chase: 'e0', until: 3 }), holds('Curl to flat right', 15, 6, 3, 2), at('Deep middle third', 4, 11)] }, MZ(GUT)) });

  /* ================= SLOT OPTION (flipped: the bunch on the right, the tight end on the short side) ================= */
  /* e0 the post (the outside bunch man), e1 the option route (the little hitch, inside against man), e2 the streak (the
     clear out), k0 the tight end's corner route, e3 the back in the flat to the left */
  const OPT_IN = { e1: [[8.7, -.8], [8.7, 5.2], [5.8, 6.8], [1, 8]] };
  /* Cover 3: the deep middle gains depth with the streak (held), the short side deep defender drives down on the corner route,
     the hooks and the flat stay underneath: the post lands in the hole over the top, then on to the end zone */
  const C3BOMB = [holds('Deep middle third', 7, 28, 3, 2), bites('Deep right third (bail)', 'k0', 6), sits('Hook to curl right', 5, 9, 3, 2), sits('Hook to curl left', -4, 9, 3, 2), sits('Curl to flat right', 13, 8, 3, 2)];
  const POST_ON = [[.5, 26], [-1, 33], [-2, 40]];
  S('slot-option', { cov: 'c3', cam: DEEP,
    keys: [
      /* 1 Cover 3: the streak holds the deep middle, the corner route pulls down the short side deep defender: the post over the top */
      { cov: 'c3', lit: ['e0'], ring: ['Deep middle third', 'Deep right third (bail)'], drop: 1.8, end: 6.4,
        def: C3BOMB, throws: [{ man: 'e0', at: 3.6 }], run: { who: 'e0', path: POST_ON, afterCatch: 4.6 },
        words: [W('Holds the deep defender', 9, 31, 1.4), W('Pull down', -13, 20, 1.8), W('Bomb it', 2, 18, 2.6)] },
      /* 2 zone, nothing down the field: the little hitch sits down */
      { cov: 'c3', lit: ['e1'], ring: ['Curl to flat right', 'Hook to curl right'], drop: 1.2, end: 5.4,
        def: [sits('Curl to flat right', 14, 8, 3, 2), sits('Hook to curl right', 4, 10, 3, 2), bites('Deep middle third', 'e2', 6)],
        throws: [{ man: 'e1', at: 2.3 }], words: [W('Not open down the field', 4, 24, .4), W('Sit down', 11, 3, 2.0)] },
      /* 3 man: the option route breaks to the inside, away from his man, nice separation */
      { cov: 'c1', lit: ['e1'], ring: ['Man lock on #2'], drop: 1.4, end: 5.6, reroute: OPT_IN,
        def: [at('Man lock on #2', 9.6, 4.5, { lag: 1.6, shade: 'out' }), bites('3-receiver hook', 'k0', 4)],
        throws: [{ man: 'e1', at: 2.5 }], words: [W('Man', 9, 16, .3), W('Option to the inside', 3, 11, 2.0)] },
      /* 4 the back in the flat, the go to checkdown, everyone deep */
      { cov: 'c3', lit: ['e3'], ring: ['Curl to flat left (creep)'], drop: 1.2, end: 5.4,
        def: [sits('Curl to flat left (creep)', -10, 10, 3, 2), sits('Hook to curl left', -4, 11, 3, 2), bites('Deep right third (bail)', 'k0', 6)],
        throws: [{ man: 'e3', at: 2.3 }], words: [W('Our go to checkdown', -12, 6, 1.6)] },
    ],
    adj: [pre({ lit: ['e0', 'e1', 'e2'], words: [W('Bunch to the wide side', 12, -6)] }), pre({ lit: ['k0'], words: [W('Corner out', -12, 12)] }), pre({ lit: ['e2'], words: [W('Clear out route', 9, 14)] })],
    run: { cov: 'c3', lit: ['e0'], drop: 1.8, end: 6.4,
      def: C3BOMB, throws: [{ man: 'e0', at: 3.6 }], run: { who: 'e0', path: POST_ON, afterCatch: 4.6 } } });

  /* ================= MTN RETURN FLOOD STICK (the bunch on the short side, the card's own) ================= */
  /* e0 the quick out (the outside bunch man), e1 the streak (the point man), e2 the motion route (motion out, back in, then in
     and breaks out), e3 the back's flat route to the right, e4 the tight end's option route (Hitch_Out) */
  S('mtn-return-flood-stick', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 off coverage on the bunch side: the baby out route */
      { cov: 'c3', lit: ['e0'], ring: ['Deep right third (bail)', 'Curl to flat left (creep)'], drop: .9, end: 5.2,
        def: [holds('Deep right third (bail)', -16, 9, 3, 2), at('Curl to flat left (creep)', -9, 7, { zone: [-9, 9, 3, 2] }), bites('Hook to curl left', 'e2', 3)],
        throws: [{ man: 'e0', at: 1.9 }], words: [W('Off coverage', -16, 12, .3), W('Baby out route', -20, 4, 1.8)] },
      /* 2 the flat plays down on the out: the motion route cuts back to the outside behind him */
      { cov: 'c3', lit: ['e2'], ring: ['Curl to flat left (creep)'], drop: 1.4, end: 5.8,
        def: [bites('Curl to flat left (creep)', 'e0', 4), bites('Deep right third (bail)', 'e1', 6), sits('Hook to curl left', -4, 9, 3, 2)],
        throws: [{ man: 'e2', at: 3 }], words: [W('The flat play down', -19, 4, 1.4), W('Drop it in right there', -16, 13, 2.4)] },
      /* 3 man: the tight end's option route breaks out from his man */
      { cov: 'c1', lit: ['e4'], ring: ['Man lock on #1'], drop: 1.3, end: 5.6, branch: { e4: 0 },
        def: [at('Man lock on #1', 5.5, 6, { lag: 1.4, shade: 'in' })],
        throws: [{ man: 'e4', at: 2.3 }], words: [W('Man coverage', 8, 16, .3), W('Break out from his man', 12, 3, 2.0)] },
      /* 4 a heavy blitzing zero man look: the backer on the back gets caught inside, the flat route */
      { cov: 'c0', lit: ['e3'], ring: ['Man lock on #2'], drop: .9, end: 5.6,
        def: [at('Man lock on #2', 1, 5, { lag: 1.4 })],
        throws: [{ man: 'e3', at: 1.9 }], run: { who: 'e3', path: [[14, .5], [17, 6], [18.4, 13], [19, 20]], afterCatch: 2.6 }, words: [W('Zero man look', 0, 12, .3), W('Caught inside', 4, 6, 1.8)] },
    ],
    adj: [pre({ lit: ['e0', 'e1', 'e2'], words: [W('Bunch to the short side', -12, -6)] }), pre({ lit: ['e1'], words: [W('Streak', -11, 14)] }), { lit: ['e2'], end: 1.4, words: [W('Motion back in', -12, -5, .2)] }],
    run: { cov: 'c3', lit: ['e2'], drop: 1.4, end: 5.8,
      def: [bites('Curl to flat left (creep)', 'e0', 4), bites('Deep right third (bail)', 'e1', 6), sits('Hook to curl left', -4, 9, 3, 2)],
      throws: [{ man: 'e2', at: 3 }] } });
})();
