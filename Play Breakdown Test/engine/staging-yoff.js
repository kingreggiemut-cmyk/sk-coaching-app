/* engine/staging-yoff.js: film board staging for the Phenom Offense plays of this formation group (key phenom).
   Same helpers and rules as engine/staging.js (read its header). The four Scheme Kings plays out of Shotgun Y Off Trips
   Stack (2026-12-07), from his breakdown (Documents/Phenom Offense/Miss ST Transcript 1.txt): Duo 00:33:03, Stick Z
   Comeback 00:34:36, PA Mtn Slide 00:38:15, Strong Flood 00:54:59. Every play starts on the left hash: wide 'R' (the
   stack is on the right on the card). Defender x and zones are card coordinates. No em dashes. */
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

  /* ================= DUO ================= */
  /* the back (e0) takes it straight downhill off the right A gap, the game's Duo table on the line: double teams at the
     point of attack, then one of each pair climbs to the backer */
  const duo = () => ({ drop: .7, run: { who: 'e0', path: [[1.6, -4.8], [1.3, -2.4], [1.3, 1], [1.8, 6], [2.4, 13], [2.8, 22]] }, hand: { to: 'e0', at: 1.35 } });
  /* the stack keeps two of theirs out there: the nickel and the corner */
  const OUT2 = [holds('Curl to flat right', 14, 5, 3, 2), holds('Deep left third (bail)', 21, 8, 3, 2)];
  /* the safeties out of the box (the creep and the deep middle), backpedalling */
  const SAFE_BACK = [holds('Deep middle third', 3, 17, 4, 2), holds('Curl to flat left (creep)', -8, 12.5, 3, 2)];
  /* the game's Duo table doubles the tackle next to the center (engine double teams 2026-12-07); read 1 rings him */
  const DUO_D = () => OUT2.concat(SAFE_BACK);
  S('duo', { cov: 'c3', cam: WIDE, wide: 'R',
    keys: [
      /* 1 the double teams move the front off the ball, then work to the second level: the backer gets picked off */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Rush#2'], def: DUO_D(), end: 5.8,
        words: [W('Double team at the point of attack', 2, 3, 1.4), W('Get to the second level', 6, 9, 2.0)] }, duo()),
      /* 2 the safeties stay out of the box: six blockers plus the back against the box */
      Object.assign({ cov: 'c3', lit: ['e0'], ring: ['Deep middle third', 'Curl to flat left (creep)'], def: DUO_D(), end: 5.8,
        words: [W('Safeties out of the box', -2, 14, .4), W('Now we outnumber you', 3, 4, 2.0)] }, duo()),
    ],
    adj: [pre({ lit: ['k2', 'k3'], words: [W('Stack', 18, -6)] })],
    run: Object.assign({ cov: 'c3', lit: ['e0'], def: DUO_D(), end: 5.8 }, duo()) });

  /* ================= STICK Z COMEBACK ================= */
  /* after the motion: e0 (the solo, now in the slot on the short side) on a streak, e3 (the back of the stack, now in the
     slot on the wide side) on the comeback, e4 the post, e2 the stick (Hitch_Out: the hitch is the main branch, the out
     is branch 0), e1 the back in the flat (past the line: the play's fix in yoff.py). */
  S('stick-z-comeback', { cov: 'c3', cam: DEEP, wide: 'R',
    keys: [
      /* 1 zone: one backer leaves with the comeback, the nickel widens with the back, the stick sits down in the hole */
      { cov: 'c3', lit: ['e2'], ring: ['Hook to curl right'], end: 5.4,
        def: [bites('Hook to curl right', 'e3', 3.2), bites('Curl to flat right', 'e1', 3.4), sits('Hook to curl left', -5, 7, 3, 1.6)],
        throws: [{ man: 'e2', at: 2.45 }], words: [W('Against zone', 4, 12, .4), W('Sit down', 9, 3, 2.2)] },
      /* 2 the streak pulls them back, the post comes in behind it, right in front of the safety */
      { cov: 'c3', lit: ['e4', 'e0'], ring: ['Deep middle third'], end: 6.2,
        def: [at('Deep middle third', 3, 14, { zone: [-4, 24, 4, 2.6], chase: 'e0', until: 2.9 }), bites('Deep right third (bail)', 'e0', 5), bites('Deep left third (bail)', 'e3', 3.6),
          sits('Hook to curl left', -4, 9, 3, 1.6), sits('Hook to curl right', 5, 8, 3, 1.6)],
        throws: [{ man: 'e4', at: 3.05 }], words: [W('Pulling these guys back', -10, 26, 1.8), W('Post coming in behind it', 8, 22, 2.6)] },
      /* 3 the backer stays on the stick, the flat defender comes down on the back: the comeback breaks back into the hole */
      { cov: 'c3', lit: ['e3'], ring: ['Hook to curl right', 'Curl to flat right'], end: 6.2,
        def: [sits('Hook to curl right', 5.5, 5, 2.4, 1.4), bites('Curl to flat right', 'e1', 4.2), bites('Deep left third (bail)', 'e4', 4), at('Deep middle third', 3, 14, { zone: [2, 22, 5, 2.6] })],
        throws: [{ man: 'e3', at: 3.4 }], words: [W('Staying on the stick', 1, 8, 1.8), W('Right in between', 14, 4, 2.8)] },
      /* 4 at the snap everyone is getting back and playing deep: the back is open in the flat, get it out there right away */
      { cov: 'c3', lit: ['e1'], ring: ['Curl to flat right'], end: 5.6,
        def: [sits('Curl to flat right', 13, 12, 3, 2), sits('Hook to curl right', 5, 12, 3, 2), sits('Hook to curl left', -4, 12, 3, 2), sits('Curl to flat left (creep)', -12, 12, 3, 2)],
        throws: [{ man: 'e1', at: 2.6 }], words: [W('Everyone playing deep', 2, 16, 1.4), W('Get it out there', 16, 5, 2.1)] },
    ],
    adj: [pre({ lit: ['e3', 'e4'], words: [W('Stack to the wide side of the field', 14, -6)] })],
    run: { cov: 'c3', lit: ['e4', 'e0'], end: 6.2,
      def: [at('Deep middle third', 3, 14, { zone: [-4, 24, 4, 2.6], chase: 'e0', until: 2.9 }), bites('Deep right third (bail)', 'e0', 5), bites('Deep left third (bail)', 'e3', 3.6),
        sits('Hook to curl left', -4, 9, 3, 1.6), sits('Hook to curl right', 5, 8, 3, 1.6)], throws: [{ man: 'e4', at: 3.05 }] } });

  /* ================= PA MTN SLIDE ================= */
  /* the auto roll out: the QB rolls right off the play action fake to the back (e1). e3 the streak, e4 the corner under it,
     e0 the backside shallow cross (on to the far numbers), e2 the tight end on the auto motion across, then back out to the
     flat past the line (both lengthened by the play's fix in yoff.py). */
  const ROLL = [[1.4, -6.4], [4.4, -7], [7.4, -6.5], [9.6, -5.4]];
  const PA = (o) => Object.assign({ roll: ROLL, fake: { who: 'e1', until: 1.7 } }, o);
  S('pa-mtn-slide', { cov: 'c3', cam: DEEP, wide: 'R',
    keys: [
      /* 1 the flat defender gets pulled down to the tight end in the flat, the corner bails with the streak: hit the corner as he breaks */
      PA({ cov: 'c3', lit: ['e4'], ring: ['Curl to flat right'], end: 6,
        def: [bites('Curl to flat right', 'e2', 4), bites('Deep left third (bail)', 'e3', 5), at('Deep middle third', 3, 14, { zone: [3, 22, 5, 2.6] })],
        throws: [{ man: 'e4', at: 2.95 }], words: [W('Pulled down to the tight end', 15, 1, 1.6), W('Hit this corner route as he breaks', 22, 19, 2.6)] }),
      /* 2 the linebackers leave, pulled down on the play action: the backside shallow cross comes in behind them */
      PA({ cov: 'c3', lit: ['e0'], ring: ['Hook to curl left', 'Hook to curl right'], end: 6.2,
        def: [bites('Hook to curl left', 'e1', 3.5), bites('Hook to curl right', 'e1', 3.5), bites('Curl to flat right', 'e2', 4), bites('Deep left third (bail)', 'e3', 5)],
        throws: [{ man: 'e0', at: 3.15 }], words: [W('Pulled down on our play action', -2, 3, 1.6), W('Shallow cross', 2, 12, 2.6)] }),
      /* 3 everybody plays back, underneath all of the vertical stuff: drop it into the tight end in the flat */
      PA({ cov: 'c3', lit: ['e2'], ring: ['Curl to flat right'], end: 5.6,
        def: [sits('Curl to flat right', 14, 11, 3, 2), sits('Hook to curl right', 6, 11, 3, 2), sits('Hook to curl left', -3, 11, 3, 2), sits('Curl to flat left (creep)', -12, 11, 3, 2)],
        throws: [{ man: 'e2', at: 3.2 }], words: [W('Everybody playing back', 4, 16, 1.4), W('Drop it into the tight end', 18, 6, 2.2)] }),
    ],
    adj: [pre({ lit: ['e3', 'e4'], words: [W('Stack to the wide side of the field', 14, -6)] })],
    run: PA({ cov: 'c3', lit: ['e4'], end: 6,
      def: [bites('Curl to flat right', 'e2', 4), bites('Deep left third (bail)', 'e3', 5), at('Deep middle third', 3, 14, { zone: [3, 22, 5, 2.6] })], throws: [{ man: 'e4', at: 2.95 }] }) });

  /* ================= STRONG FLOOD ================= */
  /* after the motion: e0 (the solo, now in the slot on the short side) the shallow cross (on to the far numbers: the
     play's fix in yoff.py), e1 the tight end post, e2 (the back of the stack, now in the slot) the corner,
     in, up and out, e3 the front of the stack the vertical clear out, k0 the back in to block.
     Man numbering after the motion, right to left: #1 e3, #2 e2, #3 e1, #4 k0, #5 e0. */
  S('strong-flood', { cov: 'c4', cam: DEEP, wide: 'R',
    keys: [
      /* 1 match: the clear out takes the corner, the second level safety does not know when to match on to the corner route
         and trails it by 3 to 4 yards when he breaks outside */
      { cov: 'c4', lit: ['e2'], ring: ['Deep inside left quarter'], end: 6,
        def: [{ who: 'Deep inside left quarter', man: 2, lag: 3.6 }, bites('Deep outside left quarter', 'e3', 5), bites('Quarter flat right', 'e1', 2.2)],
        throws: [{ man: 'e2', at: 3.3 }], words: [W('Vertical clear out', 21, 26, 1.4), W('3 to 4 yards of trail', 14, 20, 2.6)] },
      /* 2 the post: the corner pulls the near safety outside, the tight end gets one on one with the other safety and
         separation as he comes across the field */
      { cov: 'c4', lit: ['e1'], ring: ['Deep inside right quarter'], end: 6,
        def: [{ who: 'Deep inside left quarter', man: 2, lag: 3 }, { who: 'Deep inside right quarter', man: 3, lag: 4.4 }, bites('Deep outside left quarter', 'e3', 5), sits('3-receiver hook', 1, 7, 2.6, 1.4)],
        throws: [{ man: 'e1', at: 3.35 }], words: [W('One on one with a safety', -6, 25, 1.6), W('As he comes across the field', 4, 15, 2.6)] },
      /* 3 man: the solo receiver's shallow cross runs away from his man and gets separation as he comes across */
      { cov: 'c1', lit: ['e0'], ring: ['Man lock on #5'], end: 6,
        def: [{ who: 'Man lock on #5', lag: 2.6 }, bites('3-receiver hook', 'e1', 4)],
        throws: [{ man: 'e0', at: 3.25 }], words: [W('Man coverage', -2, 14, .4), W('He is going to get separation', 2, 4, 2.6)] },
    ],
    adj: [pre({ lit: ['e2', 'e3'], words: [W('Stack to the wide side of the field', 14, -6)] })],
    run: { cov: 'c4', lit: ['e2'], end: 6,
      def: [{ who: 'Deep inside left quarter', man: 2, lag: 3.6 }, bites('Deep outside left quarter', 'e3', 5), bites('Quarter flat right', 'e1', 2.2)], throws: [{ man: 'e2', at: 3.3 }] } });
})();
