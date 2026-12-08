/* engine/staging.js for the Play Breakdown Test page: the Phenom Offense (Mississippi State) on the film board
   (offense-film.js), 2026-12-06. Two plays out of Shotgun Y Off Trips Stack, from his breakdown (Documents/Phenom Offense/
   Miss ST Transcript 1.txt: RPO Alert Power 00:00:07 to 00:02:43, PA Choice Comebacks 00:16:35 to 00:21:51).
   Every read sets the defense up to DO what his words say, and every word on the field is a phrase he says.
   College hashes (no hash override). The stack is on the right on the card: wide 'R' puts it to the wide side.
   Our players by card key, left to right: e0 the solo receiver, e1 the running back, then (pass) e2 the tight end,
   e3 the back of the stack, e4 the front of the stack; (RPO) e2 the back of the stack, k0 the tight end, k1 the front of
   the stack (the lead blocker). 'pull' lights the pulling guard.
   The shells, named from the defense's side ('Deep right third (bail)' is the corner on OUR left):
     c3 'Hook to curl left' 'Hook to curl right' 'Curl to flat right' (our right) 'Curl to flat left (creep)' (our left)
        'Deep right third (bail)' 'Deep left third (bail)' 'Deep middle third'
     c2 'Curl left' 'Middle read (lurk)' 'Curl right' 'Cloud flat left' 'Cloud flat right' 'Deep right half' 'Deep left half'
     c4 'Quarter flat left' '3-receiver hook' 'Quarter flat right' and the four deep quarters. No em dashes. */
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

  /* ================= RPO ALERT POWER ================= */
  /* the power: the back takes the handoff right of the center, the left guard pulls across and leads through the hole */
  const power = () => ({ drop: .9, run: { who: 'e1', path: [[1.2, -4.9], [2.3, -2.2], [2.6, 1], [3.1, 6], [3.6, 13], [4, 22]] }, hand: { to: 'e1', at: 1.45 } });
  /* the screen: thrown at the snap to the back of the stack, the front of the stack leads, then up the sideline */
  const screen = (path) => ({ drop: .6, fake: { who: 'e1', until: 1.3 }, throws: [{ man: 'e2', at: 1.3 }], run: { who: 'e2', path, afterCatch: 1.75 } });
  /* two of theirs stay out over the stack: the nickel and the corner */
  const OUT2 = [holds('Curl to flat right', 14, 5, 3, 2), holds('Deep left third (bail)', 21, 8, 3, 2)];
  /* the two safeties (S S in the shell: the creep and the deep middle) playing back, backpedalling off the run */
  const SAFE_BACK = [holds('Deep middle third', 3, 17, 4, 2), holds('Curl to flat left (creep)', -8, 12.5, 3, 2)];
  S('rpo-alert-power', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      /* 1 the nickel walks inside: one defender over two receivers, throw the screen */
      Object.assign({ cov: 'c3', lit: ['e2', 'k1'], ring: ['Deep left third (bail)'], def: [at('Curl to flat right', 7.5, 4.5, { zone: [7, 6, 3, 2], chase: 'e1', until: 1.6, then: 'e2' }), bites('Deep left third (bail)', 'e2', 4), at('Deep middle third', 12, 11)], end: 5.6,
        words: [W('Two on one', 18, 6, .3), W('Make a guy miss', 22, 14, 2.6)] },
        screen([[15.9, -3.6], [17.4, 1], [18.6, 7], [19, 13]])),
      /* 2 two out there, the safeties stay back (his note 2026-12-07: the safeties, not the linebackers): they backpedal at the
         snap, the backers sit in pass sets, hand it off and the puller leads through the hole */
      Object.assign({ cov: 'c3', lit: ['e1', 'pull'], ring: ['Deep middle third', 'Curl to flat left (creep)'], def: OUT2.concat(SAFE_BACK, [holds('Hook to curl left', -4.5, 9), holds('Hook to curl right', 7, 9.5)]), end: 5.8,
        words: [W('Playing more back', -2, 12, 1.3), W('A hole the size of a Mack truck', 6, 4, 2.0)] }, power()),
      /* 3 everybody in the middle comes downhill on the run: hold it, the backside slant behind them */
      { cov: 'c3', lit: ['e0'], ring: ['Hook to curl left', 'Hook to curl right'], fake: { who: 'e1', until: 1.9 }, drop: .9,
        def: OUT2.concat([at('Deep right third (bail)', -13, 7, { zone: [-15, 22, 5, 3], chase: 'qb', until: 0 }), bites('Hook to curl left', 'e1', 3), bites('Hook to curl right', 'e1', 3), bites('Curl to flat left (creep)', 'e1', 3)]), throws: [{ man: 'e0', at: 2.15 }], end: 5.4,
        words: [W('Fire down on the run', 0, 6, 1.4), W('Backside slant', -12, 12, 2.2)] },
    ],
    adj: [pre({ lit: ['e2', 'k1'], words: [W('Stack', 18, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e1', 'pull'], def: OUT2.concat(SAFE_BACK, [holds('Hook to curl left', -4.5, 9), holds('Hook to curl right', 7, 9.5)]), end: 5.8 }, power()) });

  /* ================= PA CHOICE COMEBACKS ================= */
  /* the two option routes: e2 the tight end (Seam_Bender: up the seam almost on a post, his main branch), e4 the front of
     the stack (Seam_Fade_Curl: against single high he hitches up, branch 1; against two high he goes vertical).
     The back of the stack (e3) is the stemmed comeback, the solo (e0) the streak, the back (e1) the checkdown. */
  const SH = { e4: 0 };                                          /* single high: the stack option curls up (branch 0 on this screen: the fade branch is off, his note 2026-12-06) */
  const TE_FLAT = [[5, -2.5], [5.6, -0.5], [5.2, 6], [-1, 11], [-9, 16], [-17, 20], [-22.5, 22.8]];   /* a crosser stays a crosser: across to the far sideline, no hook up at the end (his note 2026-12-07) */   /* two high: flatter, across to the short side sideline */
  const VERT = [[16.3, -0.8], [15.6, 1.1], [14.8, 10], [12.6, 22], [11.6, 32]];                   /* two high: he keeps going, between the two safeties */
  S('pa-choice-comebacks', { cov: 'c3', cam: DEEP, wide: 'R',
    keys: [
      /* 1 Cover 3: the linebackers bite down on the play action, the tight end option is fired early over the middle */
      { cov: 'c3', lit: ['e2'], ring: ['Hook to curl right', 'Hook to curl left'], branch: SH,
        def: [bites('Hook to curl right', 'e1', 3), bites('Hook to curl left', 'e1', 3), sits('Curl to flat right', 16, 6, 3, 1.8), at('Deep middle third', 3, 14, { zone: [2, 19, 5, 2.6] }), bites('Deep left third (bail)', 'e3', 4.5), bites('Deep right third (bail)', 'e0', 6)],
        throws: [{ man: 'e2', at: 2.35 }], words: [W('Bite down', 0, 6, 1.4), W('Over the middle of the field', -2, 17, 2.3)] },
      /* 2 the same throw later: two high, the backers get deeper under the tight end, the flat defender stays at ten, wait
         until he is in behind the flat defender along the sideline */
      { cov: 'c2', lit: ['e2'], ring: ['Cloud flat left'], reroute: { e2: TE_FLAT, e4: VERT }, end: 7.6,
        def: [sits('Curl left', -6, 11, 3, 2), sits('Middle read (lurk)', 1, 12, 3, 2), sits('Curl right', 9, 11, 3, 2), holds('Cloud flat left', -17, 10, 3, 1.6), sits('Cloud flat right', 19, 10, 3, 1.6), holds('Deep right half', -5, 27, 6, 3)],
        throws: [{ man: 'e2', at: 4.6 }], words: [W('Staying at ten yards', -18, 7.5, 1.6), W('About 20 yards', -15, 24, 2.8)] },
      /* 3 single high: the backer plays up on the tight end, the stack option goes up the seam and hitches up under the
         safety. Thrown once he has turned back (his note 2026-12-07: "we actually got to show him hooking up") */
      { cov: 'c3', lit: ['e4'], ring: ['Hook to curl right', 'Deep middle third'], branch: SH, end: 6.4,
        def: [bites('Hook to curl right', 'e2', 4.6), sits('Curl to flat right', 18, 5, 3, 1.8), at('Deep middle third', 4, 14, { zone: [4, 22, 5, 2.6] }), bites('Deep left third (bail)', 'e3', 5)],
        throws: [{ man: 'e4', at: 4.1 }], words: [W('Single high', 4, 25, .3), W('He is going to hitch up', 19, 12, 2.0)] },
      /* 4 two high: the tight end holds the short side safety, the comeback pulls the other one out, the middle read
         gets pulled down by the tight end, and the stack option splits the safeties */
      { cov: 'c2', lit: ['e4', 'e2'], ring: ['Deep right half', 'Deep left half'], reroute: { e2: TE_FLAT, e4: VERT }, end: 6.2,
        def: [bites('Middle read (lurk)', 'e2', 3.2), bites('Deep right half', 'e2', 3.6), bites('Deep left half', 'e3', 3.6)],
        throws: [{ man: 'e4', at: 3.2 }], words: [W('Pulled down by the tight end', -1, 8, 1.6), W('Split these two safeties', 4, 22, 2.4)] },
      /* 5 single high, everything covered deeper (the underneath players sit deep): check it down to the back on his option route */
      { cov: 'c3', lit: ['e1'], ring: ['Curl to flat left (creep)', 'Hook to curl left'], branch: SH,
        def: [sits('Curl to flat left (creep)', -13, 11, 3, 2), sits('Hook to curl left', -4, 11, 3, 2), sits('Hook to curl right', 5, 11, 3, 2), sits('Curl to flat right', 15, 11, 3, 2)],
        throws: [{ man: 'e1', at: 2.6 }], end: 5.6, words: [W('Everything is covered deeper', 2, 17, 1.5), W('Check it down', -6, 7, 2.2)] },
    ],
    adj: [pre({ lit: ['e3', 'e4'], words: [W('Stack to the wide side of the field', 14, -6)] })],
    run: { cov: 'c2', lit: ['e4', 'e2'], reroute: { e2: TE_FLAT, e4: VERT }, end: 6.2,
      def: [bites('Middle read (lurk)', 'e2', 3.2), bites('Deep right half', 'e2', 3.6), bites('Deep left half', 'e3', 3.6)], throws: [{ man: 'e4', at: 3.2 }] } });
})();
