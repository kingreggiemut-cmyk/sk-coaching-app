/* engine/staging-dstack.js: film board staging for the Rams Wide Zone plays out of Shotgun Doubles Stack Close (key rams),
   2026-12-13. Same rules as engine/staging.js (read its header); the helpers come from window.RAMS_ST. Four plays from his
   breakdown (Wide Zone Offense/Rams Transcript 1.txt): HB Duo 00:03:59, Flood Seam 00:05:05, Mtn Return 00:45:18,
   Portland Y-Wheel 00:49:07. Every play starts on the left hash, the wide side on the right (staging.js defaults).
   Our players by card key (src/plays/dstack.py): e0 the back of the stack, e1 the front of the stack, e2 the running back,
   e3 the tight end, e4 the solo receiver outside him. On the card the stack is on the left; Mtn Return is mirrored (flip)
   so its stack is on the wide side (right). HB Duo: e0 the back, the rest blocking. Defender x and zones: card coordinates.
   Man numbers (c1, c2m) count from the outside in on each side, the engine's own picks: check with the audit.
   No em dashes. */
(function () {
  if (!window.RAMS_ST) return;
  const { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz } = window.RAMS_ST;

  /* ================= MTN RETURN ================= */
  /* flipped: e1 the corner out and e0 the in then out from the stack on the wide side (right), e4 the short side post (left),
     e3 the tight end on the motion out to the short side and the return route back in, e2 the back blocks.
     Times are from the start of the step with the snap at 1 (the motion moves the snap back; the engine shifts them). */
  /* read 5: he leaves the back out on his route (his flat route off the card, out to the right past the line) */
  const RB_OUT = { e2: [[-2.9, -6], [-5.4, -3.6], [-9, -.2], [-20, 2.6]] };
  S('mtn-return', { cov: 'c1', cam: DEEP,
    keys: [
      /* 1 two man under with a safety over the top: the corner route breaks sharp away from his man, thrown back toward the
         sideline, away from the safety */
      { cov: 'c2m', lit: ['e1'], ring: ['Man lock on #2', 'Deep left half'], end: 6.2,
        def: [lag('Man lock on #2', 1.6), at('Deep left half', 8, 12, { zone: [9, 20, 3, 2.5] })],
        throws: [{ man: 'e1', at: 2.75 }], words: [W('Two man under', 6, 6, 1.4), W('Keep it away from that safety', 20, 20, 2.6)] },
      /* 2 the out route from the back of the stack: in, then out, his man caught in the traffic (the pick) */
      { cov: 'c1', lit: ['e0'], ring: ['Man lock on #1'], end: 5.8,
        def: [lag('Man lock on #1', 2.2), lag('Man lock on #2', .6)],
        throws: [{ man: 'e0', at: 2.45 }], words: [W('Really natural pick plays', 12, 8, 1.5), W('A ton of separation', 21, 9, 2.4)] },
      /* 3 nobody in the middle of the field (zero): the deep post one on one, 3 to 4 yards of separation */
      { cov: 'c0', lit: ['e4'], ring: ['Man lock on #4'], end: 6,
        def: [lag('Man lock on #4', 1.4)],
        throws: [{ man: 'e4', at: 3 }], words: [W('Don\'t have anybody in the middle of the field', 2, 22, 1.5), W('3 to 4 yards of separation', -4, 16, 2.6)] },
      /* 4 the tight end motions out, breaks outside, then breaks back in */
      { cov: 'c1', lit: ['e3'], ring: ['Man lock on #3'], end: 5.8,
        def: [lag('Man lock on #3', 2.2)],
        throws: [{ man: 'e3', at: 2.85 }], words: [W('Break back in', -10, 6, 2.2), W('Scan all the way across the field', 0, 12, 1.4)] },
      /* 5 the back left out as the checkdown: zone, nobody kept in the flat */
      { cov: 'c3', lit: ['e2'], ring: ['Curl to flat left (creep)'], reroute: RB_OUT, end: 5.6,
        def: [sits('Curl to flat left (creep)', -12, 12, 3, 2), sits('Hook to curl left', -5, 12, 3, 2), sits('Hook to curl right', 4, 12, 3, 2), sits('Curl to flat right', 13, 12, 3, 2)],
        throws: [{ man: 'e2', at: 2.2 }], words: [W('Not keeping anyone in the flat', -12, 6, 1.4), W('Check it down', -16, 2, 2.2)] },
    ],
    adj: [pre({ lit: ['e0', 'e1'], words: [W('Stack to the wide side of the field', 12, -7)] })],
    run: { cov: 'c2m', lit: ['e1'], end: 6.2,
      def: [lag('Man lock on #2', 1.6), at('Deep left half', 8, 12, { zone: [9, 20, 3, 2.5] })],
      throws: [{ man: 'e1', at: 2.75 }] } });

  /* ================= PORTLAND Y-WHEEL ================= */
  /* not flipped: e3 the tight end's wheel and e4 the Z post on the wide side (right), e1 the corner out and e0 the option
     (Hitch_Fade: the hitch is the main branch) on the short side (left), e2 the back in the flat to the right */
  const STREAK = { e3: [[5, -2.2], [5, -0.7], [5, 30]] };                                   /* his Cover 3 change */
  const IN = { e0: [[-12, -2.2], [-12, .8], [-12, 5], [-6, 8], [1, 10.4]] };                /* the option breaks inside against man */
  S('portland-y-wheel', { cov: 'c4', cam: DEEP,
    keys: [
      /* 1 match: the wheel and the Z post leave the two deep players on the wide side switching, the corner route pulls both
         short side deep players out: the Z post is wide open in the middle */
      { cov: 'c4', lit: ['e4', 'e3'], ring: ['Deep outside left quarter', 'Deep inside left quarter'], end: 6.2,
        def: [bites('Deep outside left quarter', 'e3', 6.5), at('Deep inside left quarter', 11.1, 12, { chase: 'e3', until: 2.9, then: 'e4' }), lag('Deep inside left quarter', 1.2),
              bites('Deep inside right quarter', 'e1', 6.5), bites('Deep outside right quarter', 'e1', 6.5), bites('Quarter flat right', 'e2', 4), bites('3-receiver hook', 'e2', 3), bites('Quarter flat left', 'e0', 4)],
        throws: [{ man: 'e4', at: 3.1 }], words: [W('Who should take what', 12, 12, 1.4), W('Wide open on the post', 0, 22, 2.6)] },
      /* 2 Cover 3 with the tight end on a streak: the deep middle held by him, the short side deep third held down by the
         corner route, the post fired up over the top */
      { cov: 'c3', lit: ['e4', 'e3'], ring: ['Deep middle third', 'Deep right third (bail)'], reroute: STREAK, end: 6.2,
        def: [at('Deep middle third', 3.1, 12, { zone: [5, 21, 2.5, 2.5] }), bites('Deep right third (bail)', 'e1', 6.5), bites('Deep left third (bail)', 'e4', 1.8),
              sits('Hook to curl right', 5, 7, 3, 1.6), sits('Hook to curl left', -4, 7, 3, 1.6), bites('Curl to flat right', 'e2', 4)],
        throws: [{ man: 'e4', at: 3.1 }], words: [W('Held in the middle of the field', 8, 26, 1.5), W('Fire this up over the top', -2, 22, 2.6)] },
      /* 3 Cover 2 with no vert hook: the wheel and the corner route pull both safeties outside, the post splits them */
      { cov: 'c2', lit: ['e4'], ring: ['Deep left half', 'Deep right half'], end: 6.2,
        def: [sits('Deep left half', 15, 21, 3, 2.5), sits('Deep right half', -14, 19, 3, 2.5), sits('Middle read (lurk)', 0, 7, 3, 1.6), bites('Cloud flat right', 'e2', 4)],
        throws: [{ man: 'e4', at: 3.1 }], words: [W('No vert hook', 0, 9, 1.4), W('Split the safeties', -2, 24, 2.6)] },
      /* 4 man: the corner route breaks out, one on one */
      { cov: 'c1', lit: ['e1'], ring: ['Man lock on #4'], end: 6,
        def: [lag('Man lock on #4', 2.2), at('Deep middle third', 3.1, 12, { zone: [3, 20, 4, 2.6] })],
        throws: [{ man: 'e1', at: 3.05 }], words: [W('One on one', -20, 8, 1.5), W('A big pickup', -22, 18, 2.6)] },
      /* 5 man: the corner route taken away, the option route breaks inside to the middle of the field */
      { cov: 'c1', lit: ['e0'], ring: ['Man lock on #5'], reroute: IN, end: 5.8,
        def: [lag('Man lock on #5', 2.4), bites('3-receiver hook', 'e2', 4), at('Deep middle third', 3.1, 12, { zone: [3, 20, 4, 2.6] })],
        throws: [{ man: 'e0', at: 2.6 }], words: [W('Corner route taken away', -20, 12, 1.4), W('Breaks to the inside', -6, 12, 2.4)] },
      /* 6 everything covered deep: the back out in the flat, the checkdown */
      { cov: 'c3', lit: ['e2'], ring: ['Curl to flat right'], end: 5.6,
        def: [sits('Curl to flat right', 14, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), sits('Hook to curl left', -4, 12, 3, 2), sits('Curl to flat left (creep)', -12, 12, 3, 2)],
        throws: [{ man: 'e2', at: 2.4 }], words: [W('Everything covered deep', 2, 16, 1.4), W('A really nice check down', 18, 3, 2.2)] },
    ],
    adj: [pre({ lit: ['e3', 'e4'], words: [W('Tight end to the wide side of the field', 10, -7)] })],
    run: { cov: 'c4', lit: ['e4'], end: 6.2,
      def: [bites('Deep outside left quarter', 'e3', 5), at('Deep inside left quarter', 11.1, 12, { chase: 'e3', until: 2.9, then: 'e4' }), lag('Deep inside left quarter', 1.2),
            bites('Deep inside right quarter', 'e1', 5), bites('Deep outside right quarter', 'e1', 5), bites('Quarter flat right', 'e2', 4), bites('3-receiver hook', 'e2', 3), bites('Quarter flat left', 'e0', 4)],
      throws: [{ man: 'e4', at: 3.1 }] } });

  /* ================= HB DUO ================= */
  /* the back (e0) comes across for the ball and takes it straight downhill off the right A gap, the game's Duo table on the
     line: double teams on the interior players, then one of each pair climbs to the backer */
  const duo = (sp) => ({ drop: .7, run: { who: 'e0', speed: sp, path: [[1.4, -5.4], [1.5, -3.4], [1.6, -1.6], [1.8, 1.5], [2.2, 6], [2.6, 13], [3, 22]] }, hand: { to: 'e0', at: 1.35 } });
  /* the stack and the tight end keep their players outside, the safeties back */
  const OUT = [holds('Curl to flat right', 13, 5, 3, 2), holds('Deep left third (bail)', 16, 8, 3, 2), holds('Curl to flat left (creep)', -12, 6, 3, 2), holds('Deep right third (bail)', -14, 8, 3, 2),
               holds('Deep middle third', 3, 15, 4, 2), holds('Hook to curl right', 6, 6, 2, 1.5)];
  S('hb-duo', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 the double teams on the interior players, the back runs with patience behind them */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Rush#2'], def: OUT, end: 5.8,
        words: [W('Double team', 1, 3, 1.4), W('Run with patience', 4, -3, 1.9)] }, duo(6.2)),
      /* 2 one of each double team climbs to the second level, the back reads off the blocks and explodes up the middle */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl left'], def: OUT, end: 5.8, moment: 2.5,
        words: [W('Work up to the second level', 0, 8, 1.6), W('Explode up the middle', 6, 12, 2.4)] }, duo()),
    ],
    adj: [pre({ lit: ['k2', 'k3'], words: [W('Tight end to the wide side of the field', 10, -7)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0'], def: OUT, end: 5.8 }, duo()) });

  /* ================= FLOOD SEAM ================= */
  /* not flipped: e3 the tight end motions across to the short side slot and runs the seam, e1 the slot fade, e0 the drag
     wheel (in, then up behind the linebackers), e4 the solo streak on the wide side, e2 the back's out to the motion side */
  S('flood-seam', { cov: 'c3', cam: DEEP,
    keys: [
      /* 1 Cover 3: the slot fade holds the corner, the streak holds the middle safety, the linebacker stays shallow: the seam */
      { cov: 'c3', lit: ['e3'], ring: ['Hook to curl left', 'Deep middle third'], end: 6.2,
        def: [bites('Deep right third (bail)', 'e1', 5), at('Deep middle third', 3.1, 12, { chase: 'e4', until: 5 }), sits('Hook to curl left', -4, 6, 2.6, 1.4), bites('Curl to flat left (creep)', 'e2', 4)],
        throws: [{ man: 'e3', at: 2.9 }], words: [W('Holding the corner', -20, 20, 1.4), W('The linebacker stays shallow', -4, 4, 1.8), W('Wide open down the seam', -2, 22, 2.6)] },
      /* 2 Cover 2: the fade and the streak pull the safeties out, the linebackers do not get depth: down the middle */
      { cov: 'c2', lit: ['e3'], ring: ['Curl left', 'Middle read (lurk)'], end: 6.2,
        def: [bites('Deep right half', 'e1', 5), bites('Deep left half', 'e4', 5), sits('Curl left', -6, 6, 2.6, 1.4), sits('Middle read (lurk)', 1, 6, 2.6, 1.4), bites('Cloud flat left', 'e2', 4)],
        throws: [{ man: 'e3', at: 3.0 }], words: [W('Not getting depth', -2, 9, 1.6), W('Right down the middle', -4, 22, 2.6)] },
      /* 3 Cover 2: the fade gets up behind the flat defender, the safety splits the difference and takes the seam */
      { cov: 'c2', lit: ['e1'], ring: ['Deep right half', 'Cloud flat left'], end: 6.4,
        def: [at('Deep right half', -8, 11, { zone: [-9.5, 17, 2, 2] }), bites('Cloud flat left', 'e0', 4), sits('Curl left', -7, 9, 2.6, 1.4)],
        throws: [{ man: 'e1', at: 3.1 }], words: [W('Split the difference', -10, 22, 1.6), W('Along the sideline', -22, 16, 2.6)] },
      /* 4 the verticals run everyone off, the drag wheel gets in behind the linebackers: a huge hole over the middle */
      { cov: 'c3', lit: ['e0'], ring: ['Hook to curl left', 'Hook to curl right'], end: 6.4,
        def: [bites('Deep right third (bail)', 'e1', 6.5), at('Deep middle third', 3.1, 12, { zone: [-3, 25, 3, 2.5] }), bites('Deep left third (bail)', 'e4', 6.5),
              sits('Hook to curl left', -3, 6, 2.6, 1.4), sits('Hook to curl right', 4, 6, 2.6, 1.4), bites('Curl to flat left (creep)', 'e2', 4)],
        throws: [{ man: 'e0', at: 3.3 }], words: [W('Everybody getting vertical', -12, 24, 1.6), W('A huge hole', -4, 16, 2.6)] },
      /* 5 everybody playing back and getting run off: the back in the flat */
      { cov: 'c3', lit: ['e2'], ring: ['Curl to flat left (creep)'], end: 5.6,
        def: [sits('Curl to flat left (creep)', -12, 13, 3, 2), sits('Hook to curl left', -5, 13, 3, 2), sits('Hook to curl right', 4, 13, 3, 2), sits('Curl to flat right', 13, 13, 3, 2)],
        throws: [{ man: 'e2', at: 3.45 }], words: [W('Everybody playing back', 0, 17, 1.4), W('Nine, ten yards underneath', -12, 4, 2.4)] },
    ],
    adj: [pre({ lit: ['e3', 'e4'], words: [W('Tight end to the wide side of the field', 10, -7)] })],
    run: { cov: 'c3', lit: ['e3'], end: 6.2,
      def: [bites('Deep right third (bail)', 'e1', 5), at('Deep middle third', 3.1, 12, { chase: 'e4', until: 5 }), sits('Hook to curl left', -4, 6, 2.6, 1.4), bites('Curl to flat left (creep)', 'e2', 4)],
      throws: [{ man: 'e3', at: 2.9 }] } });
})();
