/* engine/staging-yoff.js: film board staging for the Rams plays out of Shotgun Y Off Trio Close (key rams), 2026-12-13.
   Helpers and rules in engine/staging.js (read its header). From his breakdown (Wide Zone Offense/Rams Transcript 1.txt):
   Mtn Mesh Rail 00:39:17, Mtn Y-Corner Z-Choice 00:53:05, Mtn Inside Zone 00:08:14, Mtn RPO Alert Swing 00:09:42,
   Mtn Mesh Z Rail 00:12:00. Every play starts on the left hash with the trips to the wide side on the right (the card
   already has them there: no flip). Defender x and zones are card coordinates; times are authored with the snap at 1
   (the engine slides everything after the snap later by what the motion needs). No em dashes. */
(function () {
  if (!window.RAMS_ST) return;
  const { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz } = window.RAMS_ST;

  /* ================= MTN MESH RAIL ================= */
  /* e4 the auto motion all the way across (11 to -9.5), then the wheel up the short side sideline; e0 the solo receiver's
     streak; e3 the post (his board); e2 the tight end Drag_Hitch (branch 0 sits down); e1 the running back wheel to the right */
  S('mtn-mesh-rail', { cov: 'c2', cam: DEEP,
    keys: [
      /* 1 Cover 2: the streak holds the deep half in the middle, the corner sits in the flat, the wheel gets up the sideline */
      { cov: 'c2', lit: ['e4', 'e0'], ring: ['Deep right half', 'Cloud flat left'], end: 6.6,   /* the flat zone shows too: the wheel gets in behind him (his note 12-14) */
        def: [bites('Deep right half', 'e0', 5), sits('Cloud flat left', -16, 6, 2.6, 1.6), sits('Curl left', -7, 10, 3, 2)],
        throws: [{ man: 'e4', at: 3.8 }], words: [W('Hold this guy in the middle', -6, 26, 1.6), W('Up the sideline', -24, 20, 2.6)] },
      /* 2 the flat defender stays too far inside: quick throw the wheel back shoulder at about ten yards */
      { cov: 'c3', lit: ['e4'], ring: ['Curl to flat left (creep)'], end: 5.8,
        def: [sits('Curl to flat left (creep)', -8, 6, 1.6, 1.2), bites('Deep right third (bail)', 'e0', 5), sits('Hook to curl left', -3, 8, 2.4, 1.4)],
        throws: [{ man: 'e4', at: 2.5 }], words: [W('Staying too far inside', -6, 2, 1.4), W('Back shoulder', -24, 13, 2.2)] },
      /* 3 the man blitz: the backer on the running back gets caught inside on the crossers, the back becomes our hot */
      { cov: 'c0', lit: ['e1'], ring: ['Man lock on #3'], end: 5.8,
        def: [bites('Man lock on #3', 'e2', 4)],
        throws: [{ man: 'e1', at: 3.1 }], words: [W('Caught inside', -2, 6, 1.4), W('He just becomes our hot', 20, 16, 2.4)] },
      /* 4 match: the man on the slot receiver trails him, the post runs away from him in the middle of the field */
      { cov: 'c2m', lit: ['e3'], ring: ['Man lock on #1'], end: 6,
        def: [lag('Man lock on #1', 3.4), bites('Deep right half', 'e0', 5), bites('Deep left half', 'e1', 5)],
        throws: [{ man: 'e3', at: 2.9 }], words: [W('Match play man', 6, 6, 1.4), W('Run away from him', 0, 20, 2.4)] },
      /* 5 everything covered deep: the tight end sits down against zone */
      { cov: 'c3', lit: ['e2'], ring: ['Hook to curl left'], branch: { e2: 0 }, end: 5.8,
        def: [sits('Hook to curl left', -4, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), sits('Curl to flat right', 14, 11, 3, 2), sits('Curl to flat left (creep)', -13, 11, 3, 2)],
        throws: [{ man: 'e2', at: 4.4 }], words: [W('Everything is covered deep', 2, 18, 1.4), W('Sit down', -10, 2, 2.4)] },
    ],
    adj: [pre({ lit: ['e2', 'e3', 'e4'], words: [W('Trips to the wide side of the field', 10, -7)] })],
    run: { cov: 'c2', lit: ['e4', 'e0'], end: 6.6,
      def: [bites('Deep right half', 'e0', 5), sits('Cloud flat left', -16, 6, 2.6, 1.6), sits('Curl left', -7, 10, 3, 2)], throws: [{ man: 'e4', at: 3.8 }] } });

  /* ================= MTN Y-CORNER Z-CHOICE ================= */
  /* e2 the tight end, the auto motion over to -6, stemmed up to 16.5 then the corner (his board): the seam; e3 his streak
     (the wide side seam); e0 the slot fade outside; e4 the option route (HB_Choice_In_Out, the hitch); e1 the back's flat */
  S('mtn-y-corner-z-choice', { cov: 'c3', cam: DEEP,
    keys: [
      /* 1 Cover 3: the safety plays the middle, the fade pulls the corner out, fire it right up the seam */
      { cov: 'c3', lit: ['e2'], ring: ['Deep middle third'], end: 5.8,
        def: [at('Deep middle third', 3, 14, { zone: [3, 22, 3, 2.6] }), bites('Deep right third (bail)', 'e0', 5), bites('Curl to flat left (creep)', 'e1', 4), sits('Hook to curl left', -3, 7, 2, 1.4)],
        throws: [{ man: 'e2', at: 2.6 }], words: [W('Play in the middle of the field', 4, 26, 1.4), W('Fade is going to pull this guy out', -22, 24, 1.8)] },
      /* 2 Cover 2: the safeties back, the linebacker stays shallow: over top of the linebacker into the hole */
      { cov: 'c2', lit: ['e2'], ring: ['Middle read (lurk)'], end: 6,
        def: [sits('Middle read (lurk)', -3, 6, 2, 1.2), bites('Deep right half', 'e0', 5), bites('Deep left half', 'e3', 5), sits('Curl left', -10, 8, 2.6, 1.4)],
        throws: [{ man: 'e2', at: 2.8 }], words: [W('Linebacker staying shallow', 0, 3, 1.4), W('High point that football', -2, 22, 2.4)] },
      /* 3 Cover 2: the tight end holds the short side half in the middle, the corner sits: the slot fade back shoulder */
      { cov: 'c2', lit: ['e0'], ring: ['Deep right half'], end: 6,
        def: [bites('Deep right half', 'e2', 5), sits('Cloud flat left', -17, 6, 2.4, 1.4), bites('Curl left', 'e1', 4)],
        throws: [{ man: 'e0', at: 2.5 }], words: [W('Hold these guys in the middle', -4, 22, 1.4), W('Breaks to the outside', -22, 16, 2.2)] },
      /* 4 the safety picks the tight end side: nobody matching the seam on the wide side */
      { cov: 'c3', lit: ['e3'], ring: ['Deep middle third'], end: 6,
        def: [bites('Deep middle third', 'e2', 5), sits('Curl to flat right', 15, 5, 2.4, 1.4), sits('Deep left third (bail)', 19, 16, 2.6, 2), sits('Hook to curl right', 5, 7, 2.4, 1.4)],
        throws: [{ man: 'e3', at: 2.9 }], words: [W('Pick each side', -2, 26, 1.4), W('Nobody matching the seam', 12, 22, 2.4)] },
      /* 5 quick pressure, everybody back under the verticals: get it out to the back in the flat */
      { cov: 'c3', lit: ['e1', 'e4'], ring: ['Curl to flat left (creep)'], end: 5.6,
        def: [sits('Curl to flat left (creep)', -13, 11, 3, 2), sits('Hook to curl left', -4, 11, 3, 2), sits('Hook to curl right', 5, 11, 3, 2), sits('Curl to flat right', 15, 11, 3, 2)],
        throws: [{ man: 'e1', at: 2.8 }], words: [W('Getting back under our vertical routes', 2, 17, 1.2), W('In the open field', -18, 8, 2.4)] },
    ],
    adj: [pre({ lit: ['e2', 'e3', 'e4'], words: [W('Trips to the wide side of the field', 10, -7)] })],
    run: { cov: 'c3', lit: ['e2'], end: 5.8,
      def: [at('Deep middle third', 3, 14, { zone: [3, 22, 3, 2.6] }), bites('Deep right third (bail)', 'e0', 5), bites('Curl to flat left (creep)', 'e1', 4), sits('Hook to curl left', -3, 7, 2, 1.4)],
      throws: [{ man: 'e2', at: 2.6 }] } });

  /* ================= MTN INSIDE ZONE ================= */
  /* e1 the cheat motion across (11 to -10), then out to the short side; the back (e0) takes it up the middle off the
     game's inside zone table */
  const iz = () => ({ drop: .5, run: { who: 'e0', path: [[0.9, -4.9], [0.3, -2.4], [-0.3, 1], [-0.6, 6], [-0.8, 13], [-1, 22]] }, hand: { to: 'e0', at: 1.3 } });
  /* the nickel over the trips and the three deep players stay out of the run fit (pinned outside and back) */
  const IZ_D = [holds('Deep middle third', 2, 16, 3, 2), holds('Deep left third (bail)', 18, 12, 3, 2), holds('Deep right third (bail)', -18, 12, 3, 2), holds('Curl to flat right', 11, 5, 2, 1.5)];
  S('mtn-inside-zone', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 the motion pulls them out of the box: the backer and the creep go with him, everybody else is pinned inside */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl left', 'Curl to flat left (creep)'], end: 5.8,
        def: IZ_D.concat([bites('Hook to curl left', 'e1', 3), bites('Curl to flat left (creep)', 'e1', 3.4)]),
        words: [W('Guys leaving the box', -10, 8, .4), W('Up the middle', 2, 10, 2.0)] }, iz()),
      /* 2 the user (the safety) leaves the box to take the wheel instead of plugging the gap */
      Object.assign({ cov: 'c3', lit: ['e0', 'e1'], ring: ['Curl to flat left (creep)'], end: 5.8,
        def: IZ_D.concat([bites('Curl to flat left (creep)', 'e1', 3.6), holds('Hook to curl left', -4, 8, 2, 1.5)]),
        words: [W('Leaving the box to take that wheel', -12, 10, .4), W('A ton of room up the middle', 2, 12, 2.0)] }, iz()),
    ],
    adj: [pre({ lit: ['k1', 'k2', 'e1'], words: [W('Trips to the wide side of the field', 10, -7)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0'], end: 5.8, def: IZ_D.concat([bites('Hook to curl left', 'e1', 3), bites('Curl to flat left (creep)', 'e1', 3.4)]) }, iz()) });

  /* ================= MTN RPO ALERT SWING ================= */
  /* e1 the motion up and around the quarterback, then the bubble out to the wide side; k2 blocks for it; the back (e0)
     runs the inside zone */
  const swing = () => ({ drop: .5, run: { who: 'e0', path: [[0.9, -4.9], [0.3, -2.4], [-0.3, 1], [-0.6, 6], [-0.8, 13], [-1, 22]] }, hand: { to: 'e0', at: 1.3 } });
  const bubble = (path) => ({ drop: .5, fake: { who: 'e0', until: 1.3 }, throws: [{ man: 'e1', at: 1.6 }], run: { who: 'e1', path, afterCatch: 1.9 } });
  /* the user and the nickel go out to the bubble (the numbers out there), the deep players play back */
  const SW_OUT = () => [bites('Hook to curl right', 'e1', 3.4), holds('Hook to curl left', -4, 8, 2, 1.5), at('Curl to flat right', 10, 4, { chase: 'e1', until: 3.4 }), holds('Deep middle third', 2, 17, 3, 2), holds('Deep right third (bail)', -14, 13, 3, 2), holds('Deep left third (bail)', 17, 12, 3, 2)];
  S('mtn-rpo-alert-swing', { cov: 'c3', cam: WIDE,
    keys: [
      /* 1 the user shoots out of the middle to take the bubble, they have the numbers out there: hand it off behind him */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl right'], end: 5.8,
        def: SW_OUT(),
        words: [W('Shoots out of the middle of the field', 8, 9, 1.4), W('A hole about ten yards wide', -2, 4, 2.0)] }, swing()),
      /* 2 they stay inside: one player out there, a one on one block, throw the bubble */
      Object.assign({ cov: 'c3', lit: ['e1', 'k2'], ring: ['Hook to curl right', 'Hook to curl left'], end: 5.6,
        def: [holds('Hook to curl right', 3, 5, 2, 1.4), holds('Hook to curl left', -3, 5, 2, 1.4), holds('Deep middle third', 2, 16, 3, 2), at('Curl to flat right', 10, 4, { chase: 'e1', until: 9 }), bites('Deep left third (bail)', 'e1', 9)],
        words: [W('Staying inside', 0, 8, 1.2), W('One on one', 18, 2, 2.0)] }, bubble([[15, -5.6], [18.5, -2.5], [20.5, 2], [21.5, 9], [22, 17]])),
    ],
    adj: [pre({ lit: ['k1', 'k2', 'e1'], words: [W('Trips to the wide side of the field', 10, -7)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0'], end: 5.8,
      def: SW_OUT() }, swing()) });

  /* ================= MTN MESH Z RAIL ================= */
  /* e3 the auto motion around the quarterback (the RPO swing's), then the wheel up the wide side sideline; e2 his streak;
     e0 his post; e1 the tight end's drag underneath (Drag_Hitch); k0 the back in to block */
  S('mtn-mesh-z-rail', { cov: 'c3', cam: DEEP, wide: 'L',   /* his note 12-14: trips to the SHORT side, the wheel goes up the short side */
    keys: [
      /* 1 the streak pulls the deep defenders back, the wheel gets in behind them along the sideline */
      { cov: 'c3', lit: ['e3', 'e2'], ring: ['Deep left third (bail)', 'Curl to flat right'], end: 6.4,
        def: [bites('Deep left third (bail)', 'e2', 5), at('Deep middle third', 3, 14, { zone: [4, 24, 3, 2.6] }), sits('Curl to flat right', 10, 6, 2.4, 1.4)],
        throws: [{ man: 'e3', at: 4.3 }], words: [W('Pull all the deep defenders back', 6, 28, 1.4), W('Along the sideline', 22, 20, 2.4)] },
      /* 2 man: the corner follows the motion inside and does not follow him back out: whip it out right away */
      { cov: 'c1', lit: ['e3'], ring: ['Man lock on #3'], end: 5.8,
        def: [at('Man lock on #3', 3, 5, { chase: 'e3', until: 1.1, zone: [2, 4, 1.6, 1.2] })],
        throws: [{ man: 'e3', at: 2.9 }], words: [W('Caught inside', 2, 2, 1.2), W('One on one with the safety', 18, 18, 2.2)] },
      /* 3 the linebacker stays shallow on the drag: the post goes up over his head */
      { cov: 'c3', lit: ['e0'], ring: ['Hook to curl left'], end: 6,
        def: [bites('Hook to curl left', 'e1', 4), bites('Deep middle third', 'e3', 5), bites('Deep right third (bail)', 'e0', 1.4), sits('Deep right third (bail)', -16, 18, 2, 2)],
        throws: [{ man: 'e0', at: 2.7 }], words: [W('Stays shallow on the drag', -4, 3, 1.4), W('Over their head', 0, 20, 2.4)] },
      /* 4 the linebackers all play back: the drag underneath is the checkdown */
      { cov: 'c3', lit: ['e1'], ring: ['Hook to curl left', 'Hook to curl right'], branch: { e1: 0 }, end: 5.6,
        def: [sits('Hook to curl left', -4, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), sits('Curl to flat right', 14, 11, 3, 2), sits('Curl to flat left (creep)', -13, 11, 3, 2)],
        throws: [{ man: 'e1', at: 3.6 }], words: [W('Linebackers playing back', 2, 16, 1.4), W('Checkdown option', -8, 1, 2.4)] },
    ],
    adj: [pre({ lit: ['e1', 'e2', 'e3'], words: [W('Trips to the short side of the field', 10, -7)] })],
    run: { cov: 'c3', lit: ['e3', 'e2'], end: 6.4,
      def: [bites('Deep left third (bail)', 'e2', 5), at('Deep middle third', 3, 14, { zone: [4, 24, 3, 2.6] }), sits('Curl to flat right', 10, 6, 2.4, 1.4)], throws: [{ man: 'e3', at: 4.3 }] } });
})();
