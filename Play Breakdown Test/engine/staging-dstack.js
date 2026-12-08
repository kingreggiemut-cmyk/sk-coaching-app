/* engine/staging-dstack.js: film board staging for the Phenom Offense plays of this formation group (key phenom).
   Same helpers and rules as engine/staging.js (read its header). Shotgun Double Stack, four plays from his breakdown
   (Documents/Phenom Offense/Miss ST Transcript 1.txt): Empty Bubble Screen 00:06:03, Empty Fk Bubble Post 00:08:51,
   Deep Choice 00:25:48, Empty Bubble Spot 00:51:26. The Double Stack cycle (T1 08:31): screen, man beater, zone beater,
   match beater. Every play starts on the left hash: the stacks are on the right of the card, wide 'R'.
   Our players by card key, left to right (empty plays): e0 the short side back of the stack, e1 (k0 on the screen) the
   short side front of the stack, then the wide side triple stack: e2 (k1) the front, e3 (k2) the back, e4 (e1 on the
   screen) the back out wide. Deep Choice keeps the back in the backfield: e0 e1 the short side stack, e2 the back,
   e3 the front and e4 the back of the wide side stack.
   Man coverage numbers from the right: on the empty plays #1 the back out wide, #2 the back of the stack, #3 the front.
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
  const lag = (who, l) => ({ who, lag: l });

  /* ================= EMPTY BUBBLE SCREEN ================= */
  /* the bubble: thrown at the snap to the back out wide (e1), the front two of the stack (k1 k2) lead block, then he turns
     up the sideline one on one */
  const bubble = () => ({ drop: .6, throws: [{ man: 'e1', at: 1.3 }], run: { who: 'e1', path: [[21.4, -4.8], [22.1, -1], [22, 4.4], [21.2, 10], [20.3, 16], [19.5, 21]], afterCatch: 1.75 },
    move: { k1: [[17.6, 1.8], [18.4, 5]], k2: [[14.6, 0], [13.8, 3.4]] } });
  /* the two out there over the stack, outside the hash: the nickel and the corner come up into the two blocks (they attack
     the blockers, then the ball), and the safety comes way over the top */
  /* Cover 3 (he names no coverage on this rep): the nickel and the corner, the deep middle safety over the top */
  const TWO = () => [at('Curl to flat right', 13.6, 4.5, { chase: 'k2', until: 2.4, then: 'e1' }), at('Deep left third (bail)', 17.8, 6.5, { chase: 'k1', until: 2.4, then: 'e1' }), at('Deep middle third', 9, 12, { chase: 'e1', until: 5 })];
  /* the overplay: the user (the middle read) flies out to the stack, the corner and the nickel stay out there, the two
     safeties play back. He leaves the box. */
  const OVER = [holds('Middle read (lurk)', 13.5, 4, 3, 2), holds('Curl right', 18, 3.5, 3, 2), holds('Cloud flat right', 22, 6, 3, 2),
                holds('Deep left half', 14, 17, 4, 2), holds('Deep right half', -10, 17, 4, 2)];
  S('empty-bubble-screen', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      /* 1 count outside the hash: three of ours, two of theirs (the nickel and the corner), a safety way over the top.
         The bubble at the snap, two blocks, one on one */
      Object.assign({ cov: 'c3', lit: ['e1', 'k1', 'k2'], ring: ['Curl to flat right', 'Deep left third (bail)'], end: 5.6,
        def: TWO(),
        words: [W('We have three. They have two', 16, 8, .3), W('Make a guy miss', 21, 15, 2.6)] }, bubble()),
      /* 2 the user overplays it and leaves the box, everybody in pass sets: the QB pulls it down and takes off */
      { cov: 'c2', lit: ['qb'], ring: ['Middle read (lurk)'], drop: .4, moment: 2.15, end: 5.6,
        run: { who: 'qb', delay: .55, path: [[0, -5.6], [.2, -2], [.6, 2], [1.2, 8], [2, 15], [2.6, 22]] },
        def: OVER.concat([sits('Curl left', -9, 11, 3, 2)]),
        words: [W('He leaves the box', 10, 6, 1.4), W('Turn this into a QB draw', -3, 9, 2.1)] },
      /* 3 the same overplay: the other smoke screen on the backside, the front of the short side stack (k0) leads */
      { cov: 'c2', lit: ['e0', 'k0'], ring: ['Cloud flat left'], drop: .6, end: 5.6,
        throws: [{ man: 'e0', at: 1.3 }], run: { who: 'e0', path: [[-17.6, -3.6], [-19, 1], [-19, 7], [-18, 13], [-17, 19]], afterCatch: 1.7 },
        def: OVER.concat([sits('Curl left', -8, 7, 3, 2)]),
        words: [W('The other smoke screen', -18, 9, 1.4)] },
    ],
    adj: [pre({ lit: ['k1', 'k2', 'e1'], words: [W('Triple stack', 17, -7)] })],
    run: Object.assign({ cov: 'c3', lit: ['e1', 'k1', 'k2'], end: 5.6,
      def: TWO() }, bubble()) });

  /* ================= EMPTY FK BUBBLE POST ================= */
  /* man (Cover 1): #1 the back out wide on the fake bubble (e4), #2 the wheel (e3), #3 the out and then post (e2), #4 the
     short side post (e1), #5 the shallow cross (e0). The out and then post runs on into the middle and the shallow cross
     runs on across to the far numbers (routes go deep; the card stops them at nine and at the middle) */
  /* #3 lines up over the stack (the shell has him inside at the box) */
  const M3 = at('Man lock on #3', 12.5, 4.5);
  const FKBP = { e2: [[15.8, -0.8], [17.2, 3.5], [16.6, 7.5], [4, 12.5], [-12, 17.5]],   /* out, up to 7 or 8, then a post across the middle (his note 2026-12-07) */
                e0: [[-16, -2.7], [-16, -2.2], [-12, 4.7], [0, 5.8], [19.5, 6.6]] };
  S('empty-fk-bubble-post', { cov: 'c1', cam: DEEP, wide: 'R',
    keys: [
      /* 1 the wheel first: the nickel on the wheel gets caught up on the fake bubble, flat footed, and trails */
      { cov: 'c1', lit: ['e3'], ring: ['Man lock on #2'], reroute: FKBP, end: 6,
        def: [M3, at('Man lock on #2', 17, 3.5, { chase: 'e4', until: 2.9, then: 'e3' }), bites('Man lock on #1', 'e4', 4), lag('Man lock on #3', 1.4), at('Deep middle third', 6, 12, { zone: [3, 19, 4, 2.6] })],
        throws: [{ man: 'e3', at: 2.85 }], words: [W('Caught flat footed', 17, 4, 1.6), W('Ten yards of separation', 24, 16, 2.6)] },
      /* 2 the wheel is covered step for step: the front of the stack goes out and breaks back in, thrown as he breaks */
      { cov: 'c1', lit: ['e2'], ring: ['Man lock on #3', 'Man lock on #2'], reroute: FKBP, end: 5.8,
        def: [M3, lag('Man lock on #2', .5), lag('Man lock on #3', 3), at('Deep middle third', 6, 12, { zone: [6, 22, 4, 2.6] })],
        throws: [{ man: 'e2', at: 2.45 }], words: [W('Step for step', 24, 8, 1.4), W('Out and then post', 12, 14, 2.4)] },
      /* 3 the out and back in route gets a double team: the backside deeper post in the middle of the field */
      { cov: 'c1', lit: ['e1', 'e0'], ring: ['Man lock on #4'], reroute: FKBP, end: 6,
        def: [M3, bites('3-receiver hook', 'e2', 4.5), at('Deep middle third', 6, 12, { chase: 'e2', until: 4.5 }), lag('Man lock on #4', 2.4)],
        throws: [{ man: 'e1', at: 2.95 }], words: [W('Double team', 12, 13, 1.6), W('The deeper post', -10, 24, 2.6)] },
      /* 4 the shallow cross as he breaks in, underneath, separating from man */
      { cov: 'c1', lit: ['e0'], ring: ['Man lock on #5'], reroute: FKBP, end: 5.6,
        def: [M3, bites('3-receiver hook', 'e2', 4.5), lag('Man lock on #5', 2.4)],
        throws: [{ man: 'e0', at: 2.55 }], words: [W('Underneath option', -4, 3, 2.2)] },
    ],
    adj: [pre({ lit: ['e2', 'e3', 'e4'], reroute: FKBP, words: [W('Triple stack to the wide side of the field', 14, -7)] })],
    run: { cov: 'c1', lit: ['e3'], reroute: FKBP, end: 6,
      def: [M3, at('Man lock on #2', 17, 3.5, { chase: 'e4', until: 2.9, then: 'e3' }), bites('Man lock on #1', 'e4', 4), lag('Man lock on #3', 1.4), at('Deep middle third', 6, 12, { zone: [3, 19, 4, 2.6] })],
      throws: [{ man: 'e3', at: 2.85 }] } });

  /* ================= EMPTY BUBBLE SPOT ================= */
  /* Cover 3. e3 the streak (his), e2 the corner, e4 the bubble, e1 the dig (runs on across to the far numbers), e0 the drag (his) */
  const SPOT = { e1: [[-15.7, -0.8], [-15.7, 14.2], [-3.7, 14.2], [19.5, 15]] };   /* the dig at 14 (his note 2026-12-07: deeper) */
  S('empty-bubble-spot', { cov: 'c3', cam: DEEP, wide: 'R',
    keys: [
      /* 1 the streak runs the corner off, the nickel jumps the bubble: the corner route breaks up over the top */
      { cov: 'c3', lit: ['e2', 'e3'], ring: ['Deep left third (bail)', 'Curl to flat right'], reroute: SPOT, end: 5.8,
        def: [bites('Deep left third (bail)', 'e3', 5), bites('Curl to flat right', 'e4', 4), at('Deep middle third', 6, 12, { zone: [6, 20, 4, 2.6] })],
        throws: [{ man: 'e2', at: 2.75 }], words: [W('Guys get cleared out', 20, 26, 1.6), W('Up over the top', 26, 16, 2.6)] },
      /* 2 the linebackers think it is a screen pass and jump down on the bubble: the dig breaks back in over the middle */
      { cov: 'c3', lit: ['e1'], ring: ['Hook to curl left', 'Hook to curl right'], reroute: SPOT, end: 5.8,
        def: [bites('Hook to curl left', 'e4', 4), bites('Hook to curl right', 'e4', 4), bites('Curl to flat right', 'e4', 4), bites('Curl to flat left (creep)', 'e0', 3.6)],
        throws: [{ man: 'e1', at: 3.05 }], words: [W('They jump down on the bubble', 10, 4, 1.5), W('Step into that throw', -6, 15, 2.8)] },
      /* 3 everybody plays back under the vertical routes: the drag coming across is the checkdown */
      { cov: 'c3', lit: ['e0'], ring: ['Hook to curl left', 'Hook to curl right'], reroute: SPOT, end: 5.6,
        def: [sits('Hook to curl left', -5, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), sits('Curl to flat left (creep)', -14, 12, 3, 2), sits('Curl to flat right', 15, 12, 3, 2)],
        throws: [{ man: 'e0', at: 2.6 }], words: [W('Everybody is playing back', 0, 15, 1.5), W('The drag coming across', -4, 2, 2.3)] },
    ],
    adj: [pre({ lit: ['e2', 'e3', 'e4'], reroute: SPOT, words: [W('Triple stack to the wide side', 14, -7)] })],
    run: { cov: 'c3', lit: ['e2', 'e3'], reroute: SPOT, end: 5.8,
      def: [bites('Deep left third (bail)', 'e3', 5), bites('Curl to flat right', 'e4', 4), at('Deep middle third', 6, 12, { zone: [6, 20, 4, 2.6] })],
      throws: [{ man: 'e2', at: 2.75 }] } });

  /* ================= DEEP CHOICE ================= */
  /* e4 the back of the stack option (Curl_Post_Seam: branch 0 the post), e3 the corner at about 10 (his), e2 the back's
     wheel (his), e1 the short side streak, e0 the drag (runs on across to the far numbers) */
  const DC = { e0: [[-16, -2.7], [-13.9, -0.6], [-13.9, 2.4], [-1.9, 2.4], [19.5, 3.2]] };
  const POST = { e4: 0 };
  S('deep-choice', { cov: 'c4', cam: DEEP, wide: 'R',
    keys: [
      /* 1 Cover 2: the hooks match the drag and the back, the deep halves get brought out by the corner and the streak,
         the option goes in on into a post: middle of the field open */
      { cov: 'c2', lit: ['e4'], ring: ['Deep left half', 'Deep right half'], reroute: DC, branch: POST, end: 6,
        def: [bites('Curl left', 'e0', 4), bites('Middle read (lurk)', 'e2', 4), bites('Curl right', 'e2', 4), bites('Cloud flat right', 'e3', 3),
              at('Deep left half', 9, 12, { chase: 'e3', until: 5 }), at('Deep right half', -9, 12, { chase: 'e1', until: 5 })],
        throws: [{ man: 'e4', at: 3.6 }], words: [W('Middle of the field open', 4, 24, 1.6), W('Split those guys', 8, 30, 2.8)] },
      /* 2 quarters match: the corner and the safety both go with the corner route, the short side is cleared out by the
         streak, the option comes over the middle and beats his guy by four or five yards */
      { cov: 'c4', lit: ['e4'], ring: ['Deep inside left quarter'], reroute: DC, branch: POST, end: 6,
        def: [at('Deep inside left quarter', 8, 12, { chase: 'e3', until: 4.4, zone: [11, 22, 3, 2] }), bites('Deep outside left quarter', 'e3', 5), bites('Quarter flat right', 'e2', 4.5),
              bites('Deep inside right quarter', 'e1', 5), bites('Deep outside right quarter', 'e1', 5), bites('3-receiver hook', 'e0', 4), bites('Quarter flat left', 'e0', 4)],
        throws: [{ man: 'e4', at: 3.6 }], words: [W('No deep help anywhere', 0, 26, 1.6), W('Crazy separation', 8, 20, 2.6)] },
      /* 3 man: the corner route one on one, separation as he breaks at about 10 */
      { cov: 'c1', lit: ['e3'], ring: ['Man lock on #2'], reroute: DC, end: 5.8,
        def: [lag('Man lock on #2', 2.6), at('Deep middle third', 6, 12, { zone: [4, 21, 4, 2.6] })],
        throws: [{ man: 'e3', at: 2.95 }], words: [W('One on one', 24, 7, 1.5), W('Up over the top', 27, 20, 2.6)] },
      /* 4 a man blitz, the back's man coming from the opposite side of the field: the wheel, thrown hard */
      { cov: 'c0', lit: ['e2'], ring: ['Man lock on #3'], reroute: DC, end: 6.8, drop: 1.6,
        def: [at('Man lock on #3', -12, 5, { lag: 3 })],   /* his man starts on the far side of the field (T1 29:56) */
        throws: [{ man: 'e2', at: 3.7 }], words: [W('From the opposite side of the field', 4, 8, 1.5), W('Throw this hard', 22, 12, 2.6)] },
    ],
    adj: [pre({ lit: ['e2', 'e3'], reroute: DC, words: [W('Running back to the wide side of the field', 8, -9)] })],
    run: { cov: 'c4', lit: ['e4'], reroute: DC, branch: POST, end: 6,
      def: [at('Deep inside left quarter', 8, 12, { chase: 'e3', until: 4.4, zone: [11, 22, 3, 2] }), bites('Deep outside left quarter', 'e3', 5), bites('Quarter flat right', 'e2', 4.5),
            bites('Deep inside right quarter', 'e1', 5), bites('Deep outside right quarter', 'e1', 5), bites('3-receiver hook', 'e0', 4), bites('Quarter flat left', 'e0', 4)],
      throws: [{ man: 'e4', at: 3.6 }] } });
})();
