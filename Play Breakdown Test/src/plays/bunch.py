# src/plays/bunch.py: the Shotgun Bunch Trio Open plays (card shotgun__bunchtrioopen). Read by src/build-data.py. Same shape as src/plays/yoff.py.
# Card keys (keyMen in engine/geo.js, left to right): e0 the solo receiver on the short side; the bunch on the right: the inside
# man (x 12, off the line), the tight end at the point (x 14, on the line), the outside man (x 16, off the line). On a run or
# screen card the bunch blockers are k-keys. His words only (memory setup-means-the-setup); sources: Miss ST Transcript 1.txt
# (T1) and Miss St Transcpt 2.txt (T2, the games) in Documents/Phenom Offense.
PLAYS = [
  # ---- RPO ALERT QB DRAW (T1 41:23 to 45:24). Card: e0 the solo (Hitch_Fade), e1 the outside bunch man (the screen),
  #      k0 the back (leads through the hole), k1 the inside bunch man and k2 the tight end (block for the screen).
  { 'id': 'rpo-alert-qb-draw', 'name': 'RPO Alert QB Draw', 'formation': 'Bunch Trio Open', 'type': 'Run Game', 'subtype': 'RPO', 'pillar': 'Scheme Kings',
    'tags': ['rpo', 'run', 'qb-run', 'screen'], 'slug': 'rpoalertqbdraw-shotgun-bunchtrioopen', 'libFamily': 'Shotgun', 'libSet': 'Bunch Trio Open', 'runSide': 'R', 'bscheme': 'BTIso',
    'whenToUse': 'We want to force them to spread to match this bunch: if they keep at least three guys out here and their safeties back, we have a really nice box count. The running back is automatically a blocker, so we have seven players involved in our run game and we actually outnumber them.',
    'reads': [
      { 'label': 'The Screen', 'at': ['e1', 'k1', 'k2'],
        'text': 'As we drop back, do we see a numbers advantage out on the edge? Three defenders on our three is even, and even is fine. But if the edge defender jumps inside it is a three on two, and now it is a must go on the edge.' },
      { 'label': 'The QB Draw', 'at': ['qb'],
        'text': 'If that is not there, step up. Guys are in pass sets because it is an RPO, so they drop back. A linebacker jumps down into the wrong hole, we go the other way.' } ],
    'adjustments': ['Bunch to the wide side of the field'], 'adjustOps': [None], 'fix': [], 'videoUrl': 'https://youtu.be/VpETXhkmIrI',
    'screen': { 'setup': '',
                'short': [ { 't': 'Bunch to the wide side of the field', 'show': 'wide', 'lit': ['e1', 'k1', 'k2'] } ],
                'pair': 'Pairs with RPO Alert Power out of Y Off Trips Stack.', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'SCREEN', 'f': 1, 'dx': 1.4, 'dy': -2.2, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'MUST GO ON THE EDGE' }, 'r2': { 'on': 'ring', 'word': 'INTO THE WRONG HOLE' } } } },

  # ---- RPO GLANCE POST (no breakdown clip: game one only, T2 01:51, 09:30, 11:55, 23:50, 36:04). The pair to RPO Alert
  #      Power ("basically the same play, same concept, just one out of trips, one out of bunch", T2 01:51; "a slightly
  #      different blocking scheme up front", T2 03:34). Card: e0 the solo on the glance, e1 the back (the give, to the left),
  #      e2 the outside bunch man (the screen), k0 the inside bunch man and k1 the tight end (block for the screen).
  { 'id': 'rpo-glance-post', 'name': 'RPO Glance Post', 'formation': 'Bunch Trio Open', 'type': 'Run Game', 'subtype': 'RPO', 'pillar': 'Base',
    'tags': ['rpo', 'run', 'screen'], 'slug': 'rpoglancepost-shotgun-bunchtrioopen', 'libFamily': 'Shotgun', 'libSet': 'Bunch Trio Open', 'runSide': 'L', 'bscheme': 'BTInsideZone',
    'whenToUse': 'RPO Alert Power out of a bunch: basically the same play, same concept, it just gives you a slightly different blocking scheme up front. I always like to start off with a run play to kind of get a gauge on what my opponent is doing.',
    'reads': [
      { 'label': 'Three on Two', 'at': ['e2', 'k0', 'k1'],
        'text': 'Look out to the edge at the start. When I go to bunch, if it looks like we have a three on two out there, throw the screen and make a block.' },
      { 'label': 'The Run', 'at': ['e1'],
        'text': 'If they keep their guys out there, look to the run. These guys are playing in pass sets because it is an RPO, and if they are staying more back it opens up the run right up the middle.' },
      { 'label': 'The Backside Glance', 'at': ['e0'],
        'text': 'If the linebackers fire down on the run and everybody in the middle comes downhill, hold it and throw that backside glance route.' } ],
    'adjustments': ['Bunch to the wide side of the field'], 'adjustOps': [None], 'fix': [], 'videoUrl': None,
    'screen': { 'setup': '',
                'short': [ { 't': 'Bunch to the wide side of the field', 'show': 'wide', 'lit': ['e2', 'k0', 'k1'] } ],
                'pair': 'Pairs with RPO Alert Power out of Y Off Trips Stack.', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'SCREEN', 'f': 1, 'dx': 1.4, 'dy': -2.2, 'side': 1 }, { 'man': 'e0', 'word': 'GLANCE', 'f': .85, 'dx': 1.2, 'dy': 1.2, 'side': 1 }, { 'man': 'e1', 'word': 'THE RUN', 'f': 1, 'dx': -2.4, 'dy': -2.8, 'side': -1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'THREE ON TWO' }, 'r2': { 'on': 'ring', 'word': 'STAYING MORE BACK?' }, 'r3': { 'on': 'ring', 'word': 'FIRE DOWN?' } } } },

  # ---- HB CROSS SCREEN (T1 45:24 to 47:37). Card: e0 the solo (dig), e1 the back (the screen, left), e2 the inside bunch
  #      man (streak), e3 the tight end (post), e4 the outside bunch man (smoke); the left tackle and left guard release left.
  { 'id': 'hb-cross-screen', 'name': 'HB Cross Screen', 'formation': 'Bunch Trio Open', 'type': 'Screen', 'subtype': 'RB Screen', 'pillar': 'Scheme Kings',
    'tags': ['screen', 'rb-screen'], 'slug': 'hbcrossscreen-shotgun-bunchtrioopen', 'libFamily': 'Shotgun', 'libSet': 'Bunch Trio Open', 'runSide': None,
    'whenToUse': 'Not a slip screen: the back goes through the offensive line and then out the back side of the formation. It kind of feels like it goes away from the flow of the defense, so it is much harder for users to key on.',
    'reads': [
      { 'label': 'Out the Back Side', 'at': ['e1'],
        'text': 'He goes through the offensive line like he is actually on a D lineman, then shoots out the back side, away from the bunch. The user does recognize it, but it is way too late: drop it in with multiple blockers out in front.' } ],
    'adjustments': [], 'adjustOps': [], 'fix': [], 'videoUrl': 'https://youtu.be/n-R8uGmwsJk',
    'screen': { 'setup': '', 'short': [],
                'pair': '', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'CROSS SCREEN', 'f': 1, 'dx': -1.4, 'dy': -2, 'side': -1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'WAY TOO LATE' } } } },

  # ---- FLOOD SWAP (T1 47:37 to 51:26). Card: e0 the solo (the backside dig), k0 the back (pass pro), e1 the inside bunch
  #      man (the inside corner out), e2 the tight end at the point (the Z post), e3 the outside bunch man (the whip).
  #      The setup shown is the man one (leave the Z post): both of his game calls were against man (T2 14:56, T2 49:53).
  { 'id': 'flood-swap', 'name': 'Flood Swap', 'formation': 'Bunch Trio Open', 'type': 'Pass Game', 'subtype': 'Man Beater', 'pillar': 'Scheme Kings',
    'tags': ['vs-man', 'vs-match', 'flood'], 'slug': 'floodswap-shotgun-bunchtrioopen', 'libFamily': 'Shotgun', 'libSet': 'Bunch Trio Open', 'runSide': None,
    'whenToUse': 'This can be a zone or man beater depending what he is in. Against man or match leave the front of the bunch on that weird inside breaking post, and never touch the backside dig or the inside corner out. Against man we can keep an extra blocker in.',
    'reads': [
      { 'label': 'The Corner Out', 'at': ['e1'],
        'text': 'This inside corner out is very good against man and really nice against match. It breaks a lot deeper than a normal corner: he gets even, breaks off from his guy, and we drop it in over the top.' },
      { 'label': 'The Whip', 'at': ['e3'],
        'text': 'The whip can be nice against man. Stock whips are not as good this year, but these deeper whips are: he goes up, whip, out, and with guys running into each other in the bunch, throw it as he breaks to the outside.' },
      { 'label': 'The Z Post', 'at': ['e2'],
        'text': 'The Z post breaks in. Especially if they have no safeties, I like this route. If they do have a safety in the middle of the field, the safety can drive on it.' },
      { 'label': 'The Dig', 'at': ['e0'],
        'text': 'Three vertical slash intermediate routes: the corner breaking out, the Z post breaking in, plus the dig. We go to the dig on first and ten and pick up the first down.' } ],
    'adjustments': ['Against man: leave the Z post'], 'adjustOps': [None], 'fix': [], 'videoUrl': 'https://youtu.be/cZHXTRaXcmo',
    'screen': { 'setup': '',
                'short': [ { 't': 'Against man: leave the Z post', 'show': 'route', 'man': 'e2', 'word': 'Z POST', 'f': .5, 'dx': -1.4, 'dy': 0, 'side': -1 } ],
                'pair': 'Pairs with Strong Flood out of Y Off Trips Stack, the other man beater.', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'CORNER OUT', 'f': .8, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e3', 'word': 'WHIP', 'f': 1, 'dx': 1.2, 'dy': -1.4, 'side': 1 },
                                    { 'man': 'e2', 'word': 'Z POST', 'f': .55, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'DIG', 'f': .7, 'dx': 0, 'dy': 1.4, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'e1', 'word': 'BREAKS OFF', 'side': -1, 'dy': 3 }, 'r2': { 'on': 'e3', 'word': 'UP, WHIP, OUT', 'side': -1, 'dy': 2 },
                          'r3': { 'on': 'ring', 'word': 'NO SAFETIES' }, 'r4': { 'on': 'e0', 'word': 'WE GO TO THE DIG', 'dy': 2 } } } },

  # ---- PA CHOICE VERT COMEBACKS (T1 58:19 to 01:02:05). Card: e0 the solo (comeback on the card, a streak in his setup),
  #      e1 the back (play action, then sits), e2 the inside bunch man (the deep crosser), e3 the tight end at the point
  #      (the vertical option, Curl_Fade), e4 the outside bunch man (the comeback). Copies PA Choice Comebacks (yoff.py).
  { 'id': 'pa-choice-vert-comebacks', 'name': 'PA Choice Vert Comebacks', 'formation': 'Bunch Trio Open', 'type': 'Pass Game', 'subtype': 'Play Action', 'pillar': 'Scheme Kings',
    'tags': ['play-action', 'option-routes', 'vs-cover-2', 'vs-cover-3'], 'slug': 'pachoicevertcomebacks-shotgun-bunchtrioopen', 'libFamily': 'Shotgun', 'libSet': 'Bunch Trio Open', 'runSide': None,
    'whenToUse': 'One of the best zone beating plays I have used all year, the same setup as PA Choice Comebacks out of a bunch look. The deep crosser does not get too flat and does not get too vertical, and the option route from the middle player splits Cover 2 and hitches up against Cover 3.',
    'reads': [
      # his order (T1 59:13 to 01:02:05): the deep crosser early, the same crosser later, the option vs Cover 2, vs Cover 3, then man
      { 'label': 'The Deep Crosser', 'at': ['e2'],
        'text': 'First I am always looking for the deep cross. The play action fake can help pull down the linebackers: if they are too shallow, throw that early if the window is there.' },
      { 'label': 'Behind the Flat Defender', 'at': ['e2'],
        'text': 'If the play action does not bait them down, wait till they clear up over the top. Unless the flat defender is sitting about 20 to 25 yards, this deep crosser is just going to get too deep for him.' },
      { 'label': 'Split Them', 'at': ['e3'],
        'text': 'Against Cover 2 the play action holds down the linebackers and the middle read reacts to the crosser, not the vertical route. One deep defender gets pulled outside, the comeback pulls the other one, and the option splits them right down the middle of the field.' },
      { 'label': 'The Hitch', 'at': ['e3'],
        'text': 'If it is single high, Cover 3, instead of continuing up the seam right at the safety he gets to about 18, 19 yards and hitches up in front of him. The safety will not drive on it and the linebackers are caught shallow.' },
      { 'label': 'The Comeback', 'at': ['e4'],
        'text': 'It is not the best play against man. If it is man, we have the comeback breaking way outside.' },
      { 'label': 'The Checkdown', 'at': ['e1'],
        'text': 'If you do not have time for it, our running back sits down after the play action fake, just as a checkdown.' } ],
    'adjustments': ['Bunch to the wide side of the field', 'Solo receiver on a streak', 'Stem the comeback up two notches'],
    # the solo's comeback becomes a streak; the comeback stemmed up two notches (same op as PA Choice Comebacks): breaks at 20, back to 17.5
    'adjustOps': [None, { 'man': 'e0', 'route': [[-0.7, 0.7], [-0.7, 45]] }, { 'man': 'e4', 'route': [[1.1, 1.6], [1.1, 22.7], [3.6, 20.3]] }],
    'fix': [], 'videoUrl': 'https://youtu.be/a6ozNbYC_Do',
    'screen': { 'setup': 'Come out with our bunch to the wide side. Put the solo receiver on the short side on a streak as a clear out, and stem the comeback up two notches so he goes deeper. And that is it.',
                'pair': 'Pairs with PA Choice Comebacks out of Y Off Trips Stack.', 'key': 'e2',
                'short': [ { 't': 'Bunch to the wide side', 'show': 'wide', 'lit': ['e2', 'e3', 'e4'] },
                           { 't': 'Solo receiver on a streak', 'show': 'route', 'man': 'e0', 'word': 'STREAK', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 },
                           { 't': 'Comeback stemmed two notches', 'show': 'route', 'man': 'e4', 'word': 'COMEBACK', 'f': .55, 'dx': 1.4, 'dy': 0, 'side': 1 } ],
                'turf': { 'r2': [ { 'depth': 20, 'x0': -26, 'x1': -9, 'word': '20 TO 25 YARDS' } ], 'r4': [ { 'depth': 18.5, 'x0': -16, 'x1': 0, 'word': '18, 19 YARDS' } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'PULL DOWN LINEBACKERS' }, 'r2': { 'on': 'e2', 'word': 'WAIT TILL THEY CLEAR', 'side': -1, 'dy': 3 },
                          'r3': { 'on': 'e3', 'word': 'RIGHT DOWN THE MIDDLE', 'side': -1, 'dy': 6 }, 'r4': { 'on': 'e3', 'word': 'HITCH UP', 'side': -1 },
                          'r5': { 'on': 'e4', 'word': 'BREAKING WAY OUTSIDE', 'side': -1, 'dy': 2 }, 'r6': { 'on': 'e1', 'word': 'SIT DOWN', 'side': -1, 'dy': 3.2 } } } },
]
