/* engine/staging-uc.js: film board staging for the under center plays (key rams), 2026-12-13: Singleback Trips Close
   (Mtn Insert Zone Wk, HB Stretch, Mtn Slot Option) and Singleback Trips (Cheat PA Boot Lt Flat). Same helpers and rules
   as engine/staging.js (read its header). From his breakdown (Wide Zone Offense/Rams Transcript 1.txt: Mtn Insert Zone Wk
   00:24:22, HB Stretch 00:26:30, Cheat PA Boot Lt Flat 00:28:40, Mtn Slot Option 00:14:37).
   Every play on the left hash, the wide side on the right. The cards draw the trips on the left: Insert Zone, Stretch and
   Slot Option are flipped (trips to the wide side), so on the field the trips are on the right and the tight end on the
   left. Cheat PA Boot Lt Flat keeps the trips on the left (the short side) and boots left.
   Our players by card key (src/plays/uc.py has them per play). Defender x and zones are card coordinates. No em dashes. */
(function () {
  if (!window.RAMS_ST) return;
  const { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz } = window.RAMS_ST;

  /* ================= MTN INSERT ZONE WK ================= */
  /* flipped: the middle slot (k1) inserts on the left behind the tight end (k3) and the tackle, the back (e0) takes inside
     zone the other way, aiming between the right guard and the right tackle (the B gap, x 2.5) */
  const ZONE = (path) => ({ drop: .4, run: { who: 'e0', path }, hand: { to: 'e0', at: 1.3 } });
  const HOLE = [[.6, -5.6], [2, -2.6], [2.5, .8], [2.7, 6], [3.4, 13], [4.5, 22], [5.5, 32]];
  const CUT = [[.6, -5.6], [2, -2.6], [1.6, .2], [-.6, 2.6], [-1.6, 7], [-2.4, 14], [-3.4, 24]];
  /* the deep players play back; the trips keep their nickel and corner out there */
  const BACK = [holds('Deep middle third', 6, 17, 4, 2), holds('Deep left third (bail)', 15, 12, 3, 2), holds('Curl to flat right', 10, 6, 2, 2), holds('Deep right third (bail)', -11, 13, 2, 2)];
  S('mtn-insert-zone-wk', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 aim between the guard and the tackle and look for the hole: the guard gets to the second level, foot in the ground, downhill */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl right'], end: 6.4, moment: 2.45,
        def: BACK.concat([holds('Hook to curl right', 3.4, 6.4, 1.4, 1), holds('Curl to flat left (creep)', -9, 9, 2, 2)]),
        words: [W('Between the guard and the tackle', 6, -1, .4), W('Look for the hole', 4, 9, 2.0)] }, ZONE(HOLE)),
      /* 2 the insert man blocks the end, the tight end gets to the second level on the backside linebacker; they flow to
         the play side and the back cuts it back */
      Object.assign({ cov: 'c3', lit: ['e0', 'k1', 'k3'], ring: ['Hook to curl left'], end: 6.4, moment: 2.5,
        move: { k1: [[-4.4, -1], [-4.9, .9]], k3: [[-3.6, .6], [-3, 4.4]] },
        def: BACK.concat([bites('Hook to curl right', 'e0', 2.3), holds('Curl to flat left (creep)', -9, 10, 2, 2)]),
        words: [W('He can block the end', -9, 2, .4), W('Nice cutback', -5, 10, 2.1)] }, ZONE(CUT)),
      /* 3 the user steps down to the motion side and holds for half a second: the double team on the D tackle, the guard peels
         off and clips him, and we are into the hole one on one with the safety */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl right', 'Deep middle third'], end: 6.2,
        def: [at('Hook to curl right', 3, 5, { chase: 'k1', until: 1.9 }), at('Deep middle third', 3, 12, { zone: [3, 13, 2, 2] }), holds('Deep left third (bail)', 15, 12, 3, 2), holds('Curl to flat right', 10, 6, 2, 2), holds('Curl to flat left (creep)', -9, 10, 2, 2), holds('Deep right third (bail)', -11, 13, 2, 2)],
        words: [W('The user steps down', -2, 8, .4), W('One on one with the safety', 7, 13, 2.2)] }, ZONE(HOLE)),
    ],
    adj: [pre({ lit: ['k0', 'k1', 'k2'], words: [W('Trips', 14, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0'], end: 6.4, def: BACK.concat([holds('Hook to curl right', 3.4, 6.4, 1.4, 1), holds('Curl to flat left (creep)', -9, 9, 2, 2)]) }, ZONE(HOLE)) });

  /* ================= HB STRETCH ================= */
  /* flipped: the trips on the right, the stretch goes left to the tight end side, aiming at the back heel of the left tackle
     (x -3.3). The tight end (k3) is the edge: he seals or kicks out the end. */
  const STR = (path) => ({ drop: .4, run: { who: 'e0', path }, hand: { to: 'e0', at: 1.25 } });
  const EDGE = [[-1, -6.4], [-3.6, -4.6], [-6.5, -2], [-9, 1.5], [-11, 6], [-12, 13], [-12.4, 24]];
  const HEEL = [[-1, -6.4], [-3.2, -4.4], [-4.4, -1.6], [-4.6, 1.4], [-4.6, 6], [-6.2, 13], [-8, 24]];
  const BACKCUT = [[-1, -6.4], [-3.4, -4.4], [-4.2, -2], [-3.2, .6], [-1.6, 4], [-.6, 9], [0, 16]];
  /* the trips side keeps its players out there; the deep middle plays back */
  const TRIPS = [holds('Curl to flat right', 10, 6, 2, 2), holds('Deep left third (bail)', 15, 12, 3, 2)];
  /* the tight end seals the force player (the creep safety) inside */
  const SEAL = { k3: [[-6.2, .4], [-6.4, 5]] };
  S('hb-stretch', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 count it: they only have two guys in the box, a safety and a corner on the tight end side, so we like our numbers.
         The tight end seals the safety inside, the line takes the end and the backer, the corner makes the tackle */
      Object.assign({ cov: 'c3', lit: ['e0', 'k3'], ring: ['Rush#1', 'Hook to curl left'], end: 5.6, move: SEAL,
        def: TRIPS.concat([holds('Deep middle third', 6, 16, 3, 2), holds('Hook to curl right', 5.5, 5, 1.5, 1), holds('Curl to flat left (creep)', -6.4, 6.6, 1, 1)]),
        words: [W('Three blockers', -6, -5, .4), W('Five blockers', 9, -5, .4), W('We like our numbers', -6, 9, 2.0)] }, STR(EDGE)),
      /* 2 get the edge: seal everyone inside, turn it to the outside and get up field */
      Object.assign({ cov: 'c3', lit: ['e0', 'k3'], ring: ['Curl to flat left (creep)'], end: 6.4, move: SEAL,
        def: TRIPS.concat([holds('Deep middle third', 6, 17, 3, 2), holds('Deep right third (bail)', -14, 16, 3, 2), holds('Curl to flat left (creep)', -6.4, 6.6, 1, 1)]),
        words: [W('Seal everyone inside', -3, 5, 1.6), W('Turn it to the outside', -15, 6, 2.2)] }, STR(EDGE)),
      /* 3 aim for the back heel of the left tackle: the tight end kicks out the edge defender, the guard and tackle double
         team and one peels to the second level: a really nice gap, one on one with a safety */
      Object.assign({ cov: 'c3', lit: ['e0', 'k3'], ring: ['Rush#1'], end: 6.2, moment: 2.35,
        move: { k3: [[-5.6, .2], [-6.2, 1.4]] },
        def: TRIPS.concat([at('Rush#1', -5.4, 1.6), holds('Deep middle third', -1.6, 11, 1, 1), holds('Deep right third (bail)', -14, 14, 3, 2), holds('Curl to flat left (creep)', -11, 6, 2, 2)]),
        words: [W('The back heel', -6, -3.6, .4), W('A really nice gap', -1, 7, 2.1)] }, STR(HEEL)),
      /* 4 they overplay to the outside (the user really overplays): foot in the ground and cut it back */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl left'], end: 6.2,
        def: TRIPS.concat([holds('Hook to curl right', -9, 3, 1, 1), holds('Hook to curl left', -11, 4, 1, 1), holds('Curl to flat left (creep)', -13, 5, 1, 1), holds('Deep middle third', 2, 17, 3, 2)]),
        words: [W('He overplays', -9, 8, 1.6), W('Cut it back', 2, 6, 2.2)] }, STR(BACKCUT)),
    ],
    adj: [pre({ lit: ['k0', 'k1', 'k2'], words: [W('Trips', 14, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0', 'k3'], end: 6.4, move: SEAL, def: TRIPS.concat([holds('Deep middle third', 6, 17, 3, 2), holds('Deep right third (bail)', -14, 16, 3, 2), holds('Curl to flat left (creep)', -6.4, 6.6, 1, 1)]) }, STR(EDGE)) });

  /* ================= CHEAT PA BOOT LT FLAT ================= */
  /* the cheat motion (e1) comes across to the insert spot behind the tight end, the play action fake to the back (k1) goes
     right, and the QB boots back out to the left with the streak (k0), the corner (e0), the trail (e2) and the flat (e1). */
  const BOOT = [[-.6, -4.8], [-3.4, -6.6], [-7, -6.4], [-9.6, -5.2]];
  /* the streak clears first: he is out ahead pulling the deep defender back, the corner route (in, then out) gets there later (his note 2026-12-13) */
  const CLEAR = { k0: 1.3, e0: .76 };
  const PA = (o) => Object.assign({ roll: BOOT, fake: { who: 'k1', until: 1.7 } }, o);
  S('cheat-pa-boot-lt-flat', { cov: 'c3', cam: DEEP,
    keys: [
      /* 1 Cover 3: wait for the streak to pull that deep defender back, then the corner route goes up over the top */
      PA({ cov: 'c3', lit: ['e0', 'k0'], ring: ['Deep right third (bail)'], end: 7, pace: CLEAR,
        def: [bites('Deep right third (bail)', 'k0', 5), holds('Curl to flat left (creep)', -15, 5, 2, 1.5), at('Deep middle third', 3, 12, { zone: [1, 21, 5, 2.6] })],
        throws: [{ man: 'e0', at: 4.0 }], words: [W('Pull that guy back', -9, 26, 1.6), W('Up over the top', -21, 15, 2.6)] }),
      /* 2 Cover 2: the deep half has to take the streak, the corner stems inside past the jam and gets up over the Cover 2 corner */
      PA({ cov: 'c2', lit: ['e0', 'k0'], ring: ['Cloud flat left', 'Deep right half'], end: 7, pace: CLEAR,
        def: [bites('Deep right half', 'k0', 5), at('Cloud flat left', -16.5, 1.6, { chase: 'qb', until: 0, zone: [-16.5, 9.5, 2, 1.5] })],
        throws: [{ man: 'e0', at: 4.0 }], words: [W('The deep half has to take that streak', -6, 27, 1.6), W('Along the sideline', -21, 15, 2.6)] }),
      /* 3 everybody bites down on the play action, the user and the linebackers: a big hole in the middle for the trail route */
      PA({ cov: 'c3', lit: ['e2'], ring: ['Hook to curl left', 'Hook to curl right'], end: 6.2,
        def: [bites('Hook to curl left', 'k1', 3.4), bites('Hook to curl right', 'k1', 3.4), sits('Curl to flat left (creep)', -14, 5, 3, 1.6), bites('Deep right third (bail)', 'e0', 6)],
        throws: [{ man: 'e2', at: 2.95 }], words: [W('Biting down', 4, 3, 1.4), W('A big hole in the middle', -1, 13, 2.2)] }),
      /* 4 zone, everybody dropping deep underneath our vertical routes: check it down to the cheat motion player in the flat */
      PA({ cov: 'c3', lit: ['e1'], ring: ['Curl to flat left (creep)'], end: 6,
        def: [holds('Curl to flat left (creep)', -13, 12, 3, 2), holds('Hook to curl left', -5, 12, 3, 2), holds('Hook to curl right', 3, 12, 3, 2), holds('Curl to flat right', 9, 11, 3, 2)],
        throws: [{ man: 'e1', at: 2.6 }], words: [W('Dropping deep', -6, 15, 1.4), W('Check it down', -16, 6, 2.2)] }),
    ],
    adj: [pre({ lit: ['e0', 'e1', 'k0'], words: [W('Trips to the short side of the field', -10, -6)] })],
    run: PA({ cov: 'c3', lit: ['e0', 'k0'], end: 7, pace: CLEAR,
      def: [bites('Deep right third (bail)', 'k0', 5), holds('Curl to flat left (creep)', -15, 5, 2, 1.5), at('Deep middle third', 3, 12, { zone: [1, 21, 5, 2.6] })], throws: [{ man: 'e0', at: 4.0 }] }) });

  /* ================= MTN SLOT OPTION ================= */
  /* flipped: the middle slot (e1) motions across into the insert spot on the left, behind the tight end (e4), on his option
     route (Hitch_In_Out: the out is his main branch, the in is branch 0). e0 the post, e2 the speed out, e3 the swing,
     e4 out and up. Man numbering, right to left: #1 e0, #2 e2, #3 e3, #4 e1, #5 e4. */
  const IN = { e1: 0 };
  const SIT = { e1: [[-4, -3], [-4.5, 0], [-4.8, 4.6], [-4.5, 3.6]] };
  S('mtn-slot-option', { cov: 'c1', cam: DEEP,
    keys: [
      /* 1 man: he gets upfield and breaks inside, 2 to 3 yards of separation */
      { cov: 'c1', lit: ['e1'], ring: ['Man lock on #4'], branch: IN, end: 6,
        def: [at('Man lock on #4', -4.4, 5.6, { lag: 2.6 })],
        throws: [{ man: 'e1', at: 2.5 }], words: [W('Against man', -2, 12, .4), W('2 to 3 yards of separation', 3, 7, 2.2)] },
      /* 2 the red zone: press across the board, but he is in the insert spot, so he cannot be pressed: a free release, he
         breaks outside, 2 to 3 yards of separation */
      { cov: 'c1', lit: ['e1'], ring: ['Man lock on #4'], end: 6,
        def: [at('Man lock on #1', 12.5, .9), at('Man lock on #2', 6.5, .9), at('Man lock on #5', -5.8, .9), at('Man lock on #4', -3.4, 5, { lag: 2.6 })],
        throws: [{ man: 'e1', at: 2.5 }], words: [W('Press across the board', 9, 4, .4), W('A free release', -9, 8, 2.2)] },
      /* 3 zone: everybody drops back, he checks up and sits down */
      { cov: 'c3', lit: ['e1'], ring: ['Hook to curl left'], reroute: SIT, end: 5.8,
        def: [sits('Hook to curl left', -4, 10, 2, 1.6), sits('Curl to flat left (creep)', -12, 9, 2, 1.6), sits('Hook to curl right', 4, 10, 2, 1.6)],
        throws: [{ man: 'e1', at: 2.2 }], words: [W('Everybody drops back', 0, 14, .4), W('He just sits down', -10, 4, 2.2)] },
      /* 4 the tight end out and up against Cover 2 man: his man in an outside shade, the safeties widen out, the middle is open */
      { cov: 'c2m', lit: ['e4'], ring: ['Man lock on #5'], end: 6.4,
        def: [{ who: 'Man lock on #5', shade: 'out', lag: 2.2 }, holds('Deep right half', -15, 15, 2, 2), holds('Deep left half', 17, 15, 2, 2)],
        throws: [{ man: 'e4', at: 2.9 }], words: [W('Outside shade', -12, 8, .4), W('The middle of the field open', 4, 20, 2.4)] },
      /* 5 the speed out: one on one with the safety, he stems inside and breaks outside for five yards of separation */
      { cov: 'c1', lit: ['e2'], ring: ['Man lock on #2'], end: 6,
        def: [at('Man lock on #2', 5, 7, { lag: 3.6 })],
        throws: [{ man: 'e2', at: 3.1 }], words: [W('One on one', 6, 12, .4), W('Five yards of separation', 17, 9, 2.2)] },
      /* 6 zone, the back not blocked and they are playing back: the swing pass is another checkdown */
      { cov: 'c3', lit: ['e3'], ring: ['Curl to flat left (creep)'], end: 6,
        def: [sits('Curl to flat left (creep)', -12, 11, 3, 2), sits('Hook to curl left', -4, 11, 3, 2), sits('Hook to curl right', 4, 11, 3, 2), sits('Curl to flat right', 12, 11, 3, 2)],
        throws: [{ man: 'e3', at: 2.7 }], words: [W('Playing back', 0, 15, .4), W('Check it down', -15, 6, 2.2)] },
    ],
    adj: [pre({ lit: ['e0', 'e1', 'e2'], words: [W('Trips to the wide side of the field', 10, -6)] })],
    run: { cov: 'c1', lit: ['e1'], branch: IN, end: 6, def: [at('Man lock on #4', -4.4, 5.6, { lag: 2.6 })], throws: [{ man: 'e1', at: 2.5 }] } });
})();
