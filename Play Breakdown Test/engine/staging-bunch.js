/* engine/staging-bunch.js: film board staging for the Phenom Offense plays of this formation group (key phenom).
   Same helpers and rules as engine/staging.js (read its header). Shotgun Bunch Trio Open (card shotgun__bunchtrioopen),
   2026-12-07, from his breakdown (Documents/Phenom Offense/Miss ST Transcript 1.txt: RPO Alert QB Draw 00:41:23, HB Cross
   Screen 00:45:24, Flood Swap 00:47:37, PA Choice Vert Comebacks 00:58:19) and game one (Miss St Transcpt 2.txt: RPO Glance
   Post, no breakdown clip). The bunch is on the right on every card: wide 'R' puts it to the wide side (left hash).
   Our players by card key, left to right: e0 the solo receiver; the bunch is the inside man (x 12), the tight end at the
   point (x 14) and the outside man (x 16). On the RPO cards the bunch blockers are k-keys (see src/plays/bunch.py).
   Man coverage (c1, c0): 'Man lock on #N' counts our non linemen from the right, the bunch first. No em dashes. */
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

  /* ================= RPO ALERT QB DRAW ================= */
  /* three of theirs out over the bunch to match it (the nickel, the corner, the overhang backer), the safeties back */
  const OUT3 = [holds('Curl to flat right', 13, 3, 3, 2), holds('Deep left third (bail)', 18.5, 6.5, 3, 2)];
  const SAFE_BACK = [holds('Deep middle third', 3, 17, 4, 2), holds('Curl to flat left (creep)', -9, 12.5, 3, 2)];
  /* the draw: he steps up, the linebacker jumps down into the hole the back leads to, the quarterback goes the other way */
  const DRAW = [[0, -4.4], [.2, -2.2], [-.9, .6], [-2.2, 4.5], [-3.2, 11], [-4, 20], [-4.4, 28]];
  const draw = () => ({ drop: 0, run: { who: 'qb', path: DRAW, delay: .45 } });
  S('rpo-alert-qb-draw', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      /* 1 three of theirs out on our three: even. Then the edge backer jumps inside on the draw look: three on two, must go */
      { cov: 'c3', lit: ['e1', 'k1', 'k2'], ring: ['Hook to curl right'], drop: .6, end: 5.6,
        def: OUT3.concat([at('Hook to curl right', 9.5, 4.6, { zone: [9.5, 6, 3, 2], chase: 'qb', until: 2.4 }), holds('Deep middle third', 6, 16, 4, 2)]),
        throws: [{ man: 'e1', at: 2.2 }], run: { who: 'e1', path: [[17.5, -1], [18.6, 4], [19, 11], [19.2, 18]], afterCatch: 2.6 },
        words: [W('Three on two', 15, 7, .3), W('Must go on the edge', 19, 13, 2.4)] },
      /* 2 nothing out there: step up. Their backer jumps down into the hole the back leads to, we go the other way */
      Object.assign({ cov: 'c3', lit: ['qb', 'k0'], ring: ['Hook to curl left'], end: 6, moment: 2.3,
        def: OUT3.concat(SAFE_BACK, [at('Hook to curl right', 9.5, 4.6, { zone: [9.5, 6, 3, 2] }), bites('Hook to curl left', 'k0', 2.8)]),
        words: [W('Step up', 0, -1, 1.2), W('Jumps down into the wrong hole', 6, 7, 1.9), W('We go the other way', -6, 9, 2.4)] }, draw()),
    ],
    adj: [pre({ lit: ['e1', 'k1', 'k2'], words: [W('Bunch', 18, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['qb'], def: OUT3.concat(SAFE_BACK, [at('Hook to curl right', 9.5, 4.6, { zone: [9.5, 6, 3, 2] }), bites('Hook to curl left', 'k0', 2.8)]), end: 6 }, draw()) });

  /* ================= RPO GLANCE POST ================= */
  /* RPO Alert Power out of a bunch (same reads, his word T2 01:51). No breakdown clip: the reads are Alert Power's.
     The give: the back crosses the quarterback's face and runs inside zone to the left (the card's path), no puller */
  const give = () => ({ drop: .9, run: { who: 'e1', path: [[.6, -5.2], [-.9, -3.4], [-1.6, -.4], [-2.2, 4], [-2.8, 11], [-3.2, 20]] }, hand: { to: 'e1', at: 1.45 } });
  const screenG = (path) => ({ drop: .6, fake: { who: 'e1', until: 1.3 }, throws: [{ man: 'e2', at: 1.3 }], run: { who: 'e2', path, afterCatch: 1.75 } });
  const OUT2 = [holds('Curl to flat right', 14, 5, 3, 2), holds('Deep left third (bail)', 21, 8, 3, 2)];
  S('rpo-glance-post', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      /* 1 the nickel walks inside: two of theirs on our three, throw the screen and make a block */
      Object.assign({ cov: 'c3', lit: ['e2', 'k0', 'k1'], ring: ['Curl to flat right', 'Deep left third (bail)'], def: [at('Curl to flat right', 7.5, 4.5, { zone: [7, 6, 3, 2], chase: 'e1', until: 1.6, then: 'e2' }), bites('Deep left third (bail)', 'e2', 4), at('Deep middle third', 12, 11)], end: 5.6,
        words: [W('Three on two', 18, 6, .3), W('Make a block', 21, 12, 2.4)] },
        screenG([[17.5, -1.2], [18.6, 3], [19.2, 9], [19.4, 16]])),
      /* 2 they keep two out there and the safeties stay back: the backers sit in pass sets, hand it off */
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Deep middle third', 'Curl to flat left (creep)'], def: OUT2.concat([holds('Deep middle third', 3, 17, 4, 2), holds('Curl to flat left (creep)', -8, 12.5, 3, 2), holds('Hook to curl left', -4.5, 9), holds('Hook to curl right', 7, 9.5)]), end: 5.8,
        words: [W('Staying more back', -2, 13, 1.3), W('Right up the middle', -4, 5, 2.0)] }, give()),
      /* 3 everybody in the middle comes downhill on the give: hold it, the backside glance behind them */
      { cov: 'c3', lit: ['e0'], ring: ['Hook to curl left', 'Hook to curl right'], fake: { who: 'e1', until: 1.9 }, drop: .9,
        def: OUT2.concat([at('Deep right third (bail)', -13, 7, { zone: [-15, 22, 5, 3], chase: 'qb', until: 0 }), bites('Hook to curl left', 'e1', 3), bites('Hook to curl right', 'e1', 3), bites('Curl to flat left (creep)', 'e1', 3)]), throws: [{ man: 'e0', at: 2.15 }], end: 5.4,
        words: [W('Fire down on the run', 0, 6, 1.4), W('Backside glance', -12, 12, 2.2)] },
    ],
    adj: [pre({ lit: ['e2', 'k0', 'k1'], words: [W('Bunch', 18, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e1'], def: OUT2.concat([holds('Deep middle third', 3, 17, 4, 2), holds('Curl to flat left (creep)', -8, 12.5, 3, 2), holds('Hook to curl left', -4.5, 9), holds('Hook to curl right', 7, 9.5)]), end: 5.8 }, give()) });

  /* ================= HB CROSS SCREEN ================= */
  /* the back goes up into the line like he is blocking a D lineman, then out the back side (the left, away from the bunch);
     the left tackle and left guard release out in front (the card's two releases) */
  const XBACK = [[1.4, -4.2], [-.4, -2.3], [-3.6, -2.5], [-8.4, -2.9], [-12.4, -3.1]];
  const XMOVE = { ol0: [[-4.4, -2], [-9, -.6], [-12.4, 2], [-13, 5]], ol1: [[-3, -2.2], [-7.4, -1.2], [-10.6, 1.4], [-11, 4.5]] };
  const cross = (more) => Object.assign({ drop: 1.2, reroute: { e1: [[2, -6.2]].concat(XBACK) }, move: XMOVE, moveAt: .7, throws: [{ man: 'e1', at: 3.1 }],
    run: { who: 'e1', path: [[-14.5, -1.5], [-16, 3], [-16.6, 10], [-16.8, 20]], afterCatch: 3.5 } }, more || {});
  /* the user flows with the bunch side (the smoke, the tight end's post) and only turns back once the ball is out: way too late */
  const XDEF = [{ who: 'Hook to curl right', chase: 'e4', until: 2.3, then: 'e1' }, bites('Hook to curl left', 'e3', 3.0), bites('Deep right third (bail)', 'e0', 3.6)];
  S('hb-cross-screen', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      Object.assign({ cov: 'c3', lit: ['e1'], ring: ['Hook to curl right'], def: XDEF, end: 6.4,
        words: [W('Like he is on a D lineman', 1, 1.5, 1.3), W('Out the back side', -12, 3, 2.6), W('Blockers out in front', -14, 8, 3.4)] }, cross()),
    ],
    adj: [],
    run: Object.assign({ cov: 'c3', lit: ['e1'], def: XDEF, end: 6.4 }, cross()) });

  /* ================= FLOOD SWAP (the man setup) ================= */
  /* e1 the inside corner out (inside man, x 12), e2 the Z post (the tight end at the point), e3 the whip (outside man),
     e0 the backside dig, k0 the back kept in to block. In Cover 1: #1 e3, #2 e2, #3 e1, #4 the back, #5 e0.
     The dig keeps running across once he breaks in (routes go deep: he never stands still in the middle) */
  const DIG = { e0: [[-16, -0.8], [-16, -0.3], [-14.6, 7.6], [-2.6, 7.6], [9, 8.2]] };
  S('flood-swap', { cov: 'c1', cam: DEEP, wide: 'R',
    keys: [
      /* 1 man: the backer on #3 gets even, the corner out breaks off from him, deep, dropped in over the top */
      { cov: 'c1', lit: ['e1'], ring: ['Man lock on #3'], reroute: DIG, def: [at('Man lock on #3', 11, 5)], drop: 2.5,   /* lined up over his man, the separation comes on the break */
        throws: [{ man: 'e1', at: 3.3 }], end: 6.2, words: [W('He gets even', 9, 9, 1.8), W('Breaks off from his guy', 19, 20, 2.8)] },
      /* 2 man: up, whip, out; the bunch gets the man defenders running into each other, thrown as he breaks outside */
      { cov: 'c1', lit: ['e3'], ring: ['Man lock on #1'], reroute: DIG, def: [{ who: 'Man lock on #1', lag: 2.2, shade: 'in' }], drop: 2,
        throws: [{ man: 'e3', at: 2.8 }], end: 5.4, words: [W('Up, whip, out', 19, 8, 1.6), W('Guys running into each other', 12, 12, 2.0)] },
      /* 3 no safeties (Cover 0): the Z post breaks in and nobody drives on it */
      { cov: 'c0', lit: ['e2'], ring: ['Man lock on #2'], reroute: DIG, def: [at('Man lock on #2', 13, 6, { lag: 2.5 })], drop: 2.5,
        throws: [{ man: 'e2', at: 3.1 }], end: 6, words: [W('No safeties', 4, 24, .4), W('Breaking in', 9, 16, 2.6)] },
      /* 4 Cover 3 (he names no coverage here): the corner and the Z post carry the deep thirds, the dig breaks back in under
         them and in front of the hooks, on first and ten */
      { cov: 'c3', lit: ['e0'], ring: ['Hook to curl left'], reroute: DIG, def: [sits('Hook to curl left', -6, 11, 3, 2), sits('Hook to curl right', 6, 11, 3, 2), bites('Deep middle third', 'e2', 4)], drop: 2.5,
        throws: [{ man: 'e0', at: 2.6 }], end: 5.6, words: [W('Vertical slash intermediate', 2, 18, 1.6), W('The dig', -7, 11, 2.6)] },
    ],
    adj: [pre({ lit: ['e2'], words: [W('Z post', 10, 14)] }), pre({ lit: ['k0'], words: [W('Extra blocker', 2, -9)] })],
    run: { cov: 'c1', lit: ['e1'], reroute: DIG, def: [{ who: 'Man lock on #3' }], drop: 2.5, throws: [{ man: 'e1', at: 3.3 }], end: 6.2 } });

  /* ================= PA CHOICE VERT COMEBACKS ================= */
  /* copies PA Choice Comebacks (staging.js): e2 the deep crosser (the inside bunch man), e3 the vertical option at the point
     (Curl_Fade: the vertical is the main branch, the curl at about 18, 19 yards is branch 0), e4 the stemmed comeback,
     e0 the solo streak, e1 the back (play action, then sits down as the checkdown).
     The crosser runs across to the far numbers: off the card's first leg he flattens toward the short side sideline
     ("it doesn't get too flat... it doesn't get too vertical"); the back sits a few yards past the line (routes go deep). */
  const XING = [[12, -2.2], [12, -1.2], [3.3, 12.2], [-4, 17], [-11, 20.6], [-17, 23.2], [-22.5, 25.6]];   /* stays a crosser to the far sideline, no hook up (his note 2026-12-07) */
  const SIT = [[2, -6.2], [-1.9, -5.2], [-2.6, -1], [-5.2, 3.6], [-8, 4.8]];   /* sits outside the rush lane, past the line */
  /* against two high the option splits the halves: off the card's seam he leans in toward the middle of the field */
  const SPLIT = [[14, -0.8], [13.4, 8], [12.2, 18.5], [9.4, 32]];
  const RR = { e2: XING, e1: SIT }, RR2 = { e2: XING, e1: SIT, e3: SPLIT }, CURL = { e3: 0 };
  S('pa-choice-vert-comebacks', { cov: 'c2', cam: DEEP, wide: 'R',
    keys: [
      /* 1 the play action pulls the backers down, too shallow: the crosser fired early behind them */
      { cov: 'c2', lit: ['e2'], ring: ['Curl right', 'Middle read (lurk)'], reroute: RR, fake: { who: 'e1', until: 1.6 },
        def: [bites('Curl right', 'e1', 3), bites('Middle read (lurk)', 'e1', 3), bites('Curl left', 'e1', 2.6), bites('Deep left half', 'e4', 4), bites('Deep right half', 'e0', 4)],
        throws: [{ man: 'e2', at: 2.5 }], end: 5.6, words: [W('Pull down linebackers', 2, 6, 1.4), W('Throw that early', -2, 15, 2.4)] },
      /* 2 the play action does not bait them: wait till they clear, then behind the flat defender, who sits at ten, not 20 to 25 */
      { cov: 'c3', lit: ['e2'], ring: ['Curl to flat left (creep)'], reroute: RR, end: 7.6,
        def: [sits('Hook to curl left', -5, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), holds('Curl to flat left (creep)', -15, 10, 3, 1.6), sits('Curl to flat right', 16, 9, 3, 1.6), bites('Deep right third (bail)', 'e0', 6), at('Deep middle third', 2, 14, { zone: [4, 22, 5, 2.6] })],
        throws: [{ man: 'e2', at: 4.5 }], words: [W('Wait till they clear', -2, 16, 1.8), W('Too deep for the flat defender', -16, 25, 3.0)] },
      /* 3 Cover 2: the middle read takes the crosser, the halves get pulled outside, the option splits them down the middle */
      { cov: 'c2', lit: ['e3', 'e2'], ring: ['Deep right half', 'Deep left half'], reroute: RR2, end: 6.4, fake: { who: 'e1', until: 1.4 },
        def: [bites('Middle read (lurk)', 'e2', 3.4), bites('Deep right half', 'e2', 4.6), bites('Deep left half', 'e4', 4.6)],
        throws: [{ man: 'e3', at: 3.2 }], words: [W('Reacts to the crosser', -1, 9, 1.6), W('Right down the middle', 9, 24, 2.4)] },
      /* 4 Cover 3: the option gets to about 18, 19 yards and hitches up in front of the safety, the backers caught shallow */
      { cov: 'c3', lit: ['e3'], ring: ['Deep middle third'], reroute: RR, branch: CURL, end: 6.4, fake: { who: 'e1', until: 1.4 },
        def: [bites('Hook to curl right', 'e1', 2.6), bites('Hook to curl left', 'e1', 2.6), at('Deep middle third', 6, 14, { zone: [7, 23, 5, 2.6] }), bites('Deep left third (bail)', 'e4', 5)],
        throws: [{ man: 'e3', at: 4.2 }], words: [W('Single high', 6, 27, .3), W('Hitch up in front of the safety', 14, 22, 2.0)] },
      /* 5 man: not the best play against man; the comeback breaking way outside */
      { cov: 'c1', lit: ['e4'], ring: ['Man lock on #1'], reroute: RR, end: 6.2, fake: { who: 'e1', until: 1.4 }, def: [{ who: 'Man lock on #1', lag: 3 }],
        throws: [{ man: 'e4', at: 4.3 }], words: [W('Man coverage', 10, 26, .4), W('Breaking way outside', 18, 14, 2.6)] },
      /* 6 Cover 3 (he names no coverage here), no time: the hooks drop under the verticals, the back sits down after the
         fake, the checkdown */
      { cov: 'c3', lit: ['e1'], ring: ['Hook to curl left'], reroute: RR, end: 5.6, fake: { who: 'e1', until: 1.4 }, def: [sits('Hook to curl left', -5, 11, 3, 2), sits('Hook to curl right', 5, 11, 3, 2)],
        throws: [{ man: 'e1', at: 3.1 }], words: [W('If you do not have time', 2, 10, 1.2), W('Sit down', -6, 6, 2.4)] },
    ],
    adj: [pre({ lit: ['e2', 'e3', 'e4'], words: [W('Bunch to the wide side', 14, -6)] })],
    run: { cov: 'c2', lit: ['e3', 'e2'], reroute: RR2, end: 6.4, fake: { who: 'e1', until: 1.4 },
      def: [bites('Middle read (lurk)', 'e2', 3.4), bites('Deep right half', 'e2', 4.6), bites('Deep left half', 'e4', 4.6)], throws: [{ man: 'e3', at: 3.2 }] } });
})();
