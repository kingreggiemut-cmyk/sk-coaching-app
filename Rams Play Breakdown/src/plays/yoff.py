# src/plays/yoff.py: the Shotgun Y Off Trio Close plays (card shotgun__yofftrioclose). Read by src/build-data.py.
# Each play: id, name, formation, type, subtype, pillar, tags, slug (the card's slug), reads [{label, at, text}],
# adjustments, adjustOps, screen {setup, short, pair, key, turf, tags, cam}. His words only (memory setup-means-the-setup).
# Source: Wide Zone Offense/Rams Transcript 1.txt (his breakdowns), timestamps per play below. His board's hot routes:
# src/notebook-art.json (man index on the card: 2 = the middle of the trips at 9, 3 = the solo at -9, 5 = the tight end).
# The card has the trips on the right: the wide side on the right (wide 'R'), no flip on any play here.
PLAYS = [
  # ---------------- The Motion Series ----------------
  # Mtn Mesh Rail: 00:39:17 to 00:44:23. Keys: e0 the solo receiver (his streak), e1 the running back (the wheel to the
  # right), e2 the tight end (Drag_Hitch: the drag across, sits down against zone), e3 the middle of the trips (his post),
  # e4 the outside of the trips (the auto motion all the way across, then the wheel up the short side sideline).
  { 'id': 'mtn-mesh-rail', 'name': 'Mtn Mesh Rail', 'formation': 'Y Off Trio Close', 'type': 'Pass Game', 'subtype': 'Motion', 'pillar': 'The Motion Series',
    'tags': ['motion', 'wheel', 'vs-cover-2', 'vs-man', 'vs-match'], 'slug': 'mtnmeshrail-shotgun-yofftrioclose', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trio Close', 'runSide': None,
    'whenToUse': 'This is maybe the best overall play in the scheme, just one of the best plays you will use all year, because it is very, very tough to stop and gives us options everywhere. These cheat motion wheels are just some of the best routes in the game, and against man we have the drag, the post and the running back wheel.',
    'reads': [
      { 'label': 'The Wheel', 'at': ['e4'],
        'text': 'The auto motion comes all the way across the field and wheels up the sideline. Against Cover 2 the streak holds the deep blue defender in the middle, so you can wait and throw it deeper in along the sideline for a walk in touchdown, and if you aim it a little more to the sideline, it is even more open.' },
      { 'label': 'Back Shoulder', 'at': ['e4'],
        'text': 'You can also quick throw the wheel almost as a back shoulder while he is only getting to about ten yards, so you do not have to wait till he gets further down the field. If the flat defender is staying too far inside, throw it in along the sideline and pick up the first down.' },
      { 'label': 'Running Back Wheel', 'at': ['e1'],
        'text': 'A lot of times people running heavy man blitzes like to guard the running back out of the backfield with their user. But if they get confused by the motion and the crossers coming in, all of their man players get caught inside, and the running back just becomes our hot wheeling up the field, so drop it in.' },
      { 'label': 'The Post', 'at': ['e3'],
        'text': 'Against Cover 2 match, the defender who matches the post has to play man on our slot receiver, and he is just going to run away from him in the middle of the field, so fire in that post. The post is a great option against zone too, especially if the user gets pulled out by the wheel or pulled down by the drag.' },
      { 'label': 'The Tight End', 'at': ['e2'],
        'text': 'Our last option is the tight end. If everything is covered deep, check it down to him, because against zone he sits down and against man he keeps going out to the sideline.' } ],
    'adjustments': ['Trips to the wide side of the field', 'Solo receiver on the short side on a streak', 'Middle player on the trip side on a post'],
    # the post is his board's own drawing (notebook man 2: up to 11.5, then in to the middle)
    'adjustOps': [None, { 'man': 'e0', 'route': [[0, 1], [0, 45]] }, { 'man': 'e3', 'route': [[0, 1], [-0.5, 11.5], [-12.5, 17.5]] }],
    'fix': [], 'videoUrl': 'https://youtu.be/fif2M4cu-d4',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the wide side of the field', 'show': 'wide', 'lit': ['e2', 'e3', 'e4'] },
                           { 't': 'Solo receiver on a streak', 'show': 'route', 'man': 'e0', 'word': 'STREAK', 'f': .3, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Middle player on a post', 'show': 'route', 'man': 'e3', 'word': 'POST', 'f': .8, 'dx': 1.2, 'dy': 1.2, 'side': 1 } ],
                'pair': 'Pairs with Mtn Inside Zone, basically the same motion, so they do not know if it is run or pass.', 'key': 'e4',
                'turf': { 'call': [ { 'man': 'e4', 'word': 'WHEEL', 'f': .45, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'STREAK', 'f': .3, 'dx': 1.4, 'dy': 0, 'side': 1 },
                                    { 'man': 'e3', 'word': 'POST', 'f': .8, 'dx': 1.2, 'dy': 1.2, 'side': 1 }, { 'man': 'e1', 'word': 'RUNNING BACK WHEEL', 'f': .45, 'dx': 1.4, 'dy': 0, 'side': 1 },
                                    { 'man': 'e2', 'word': 'DRAG', 'f': .5, 'dx': 0, 'dy': -1.2, 'side': -1 } ],
                          'r2': [ { 'depth': 10, 'x0': -26, 'x1': -9, 'word': '10 YARDS' } ] },
                'cam': { 'r5': 'wide' },
                'tags': { 'r1': { 'on': 'e4', 'word': 'GET UP THE SIDELINE', 'side': 1 }, 'r2': { 'on': 'ring', 'word': 'TOO FAR INSIDE' },
                          'r3': { 'on': 'ring', 'word': 'BECOMES OUR HOT' }, 'r4': { 'on': 'e3', 'word': 'RUN AWAY FROM HIM', 'side': 1 },
                          'r5': { 'on': 'e2', 'word': 'SIT DOWN', 'side': -1 } } } },

  # ---------------- Explosive Deep Shots ----------------
  # Mtn Y-Corner Z-Choice: 00:53:05 to the end. Keys: e0 the solo receiver (the slot fade, his word, outside the tight end
  # once he motions over), e1 the running back (the flat), e2 the tight end (the auto motion over, stemmed deeper: the seam),
  # e3 the middle of the trips (his streak: the wide side seam), e4 the outside of the trips (the option route, in or out).
  { 'id': 'mtn-y-corner-z-choice', 'name': 'Mtn Y-Corner Z-Choice', 'formation': 'Y Off Trio Close', 'type': 'Pass Game', 'subtype': 'Shot Play', 'pillar': 'Explosive Deep Shots',
    'tags': ['motion', 'seam', 'vs-cover-3', 'vs-cover-2'], 'slug': 'mtnycornerzchoice-shotgun-yofftrioclose', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trio Close', 'runSide': None,
    'whenToUse': 'We stem the tight end deeper on his auto motion, so he turns basically into a seam route, and that is what I want on this play. Against a Cover 3 look he goes right down the seam, and even against a Cover 2 with split high safeties, we can pass it up over top of the linebacker for the score.',
    'reads': [
      { 'label': 'Up the Seam', 'at': ['e2'],
        'text': 'When we motion the tight end over, he attacks the seam, and against a Cover 3 look he just goes right down it. The safety plays the middle of the field, the slot fade pulls the corner out, and we fire that right up the seam.' },
      { 'label': 'Over the Linebacker', 'at': ['e2'],
        'text': 'Even if it is not Cover 3, the tight end is still going to get vertical. Against a Cover 2 with the split high safeties, if the linebacker is staying shallow with the safeties back, pass it up over top of the linebacker into that hole, high point that football and we are in for the score.' },
      { 'label': 'The Slot Fade', 'at': ['e0'],
        'text': 'If they are running some sort of Cover 2 where we can throw it back shoulder, the tight end we motioned over holds those guys in the middle of the field. Now we can quick throw the slot fade as he breaks to the outside and drop it in right there.' },
      { 'label': 'The Wide Side Seam', 'at': ['e3'],
        'text': 'When the tight end comes over, we can attack the other seam with our slot, so now we are basically making the safety pick a side. If they match the tight end vertical but nobody matches the seam on the wide side, throw it up the middle of the field.' },
      { 'label': 'The Checkdowns', 'at': ['e4', 'e1'],
        'text': 'If we are getting quick pressure, or they are getting back under our vertical routes, we can throw the hitch on the option route, breaking in or out, or get it out to the running back in the flat and let him make plays in the open field.' } ],
    'adjustments': ['Trips to the wide side of the field', 'Tight end stemmed deeper down the field', 'Middle player on the wide side on a streak'],
    # tight end: his note 12-14, stemmed up to about the 10 yard line (25 deep) before the corner, basically a seam; man 2 straight up the field
    'adjustOps': [None, { 'man': 'e2', 'route': [[0, 1], [-0.4, 24.6], [-7.6, 32]] }, { 'man': 'e3', 'route': [[0, 1], [-0.5, 45]] }],
    # the card keeps the back's flat behind the line: it gets past it (routes go deep)
    'fix': [{ 'man': 'e1', 'route': [[-0.9, 0.5], [-2.6, 1.5], [-7, 4.6], [-12, 8], [-17, 10], [-22, 11]] },
            { 'man': 'e0', 'route': [[-1.6, 0.8], [-4, 2.4], [-6.4, 8], [-9.6, 18], [-11.6, 30]] },
            { 'man': 'e4', 'route': [[-1.6, 1.6], [-2.6, 4.2], [-2.6, 11.8], [-2.2, 10.5]] }], 'videoUrl': 'https://youtu.be/AQBtyYCM7UE',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the wide side of the field', 'show': 'wide', 'lit': ['e2', 'e3', 'e4'] },
                           { 't': 'Stem the tight end deeper down the field', 'show': 'route', 'man': 'e2', 'word': 'SEAM ROUTE', 'f': .5, 'dx': 1.4, 'dy': 0, 'side': 1 },
                           { 't': 'Middle player on a streak', 'show': 'route', 'man': 'e3', 'word': 'STREAK', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 } ],
                'pair': '', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'SEAM', 'f': .5, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e3', 'word': 'STREAK', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 },
                                    { 'man': 'e0', 'word': 'SLOT FADE', 'f': .5, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e4', 'word': 'OPTION ROUTE', 'f': 1, 'dx': 1.4, 'dy': 0, 'side': 1 },
                                    { 'man': 'e1', 'word': 'FLAT', 'f': 1, 'dx': 0, 'dy': -1.2, 'side': -1 } ] },
                'cam': { 'r5': 'wide' },
                'tags': { 'r1': { 'on': 'e2', 'word': 'RIGHT UP THE SEAM', 'side': 1, 'dy': 4 }, 'r2': { 'on': 'ring', 'word': 'STAYING SHALLOW' },
                          'r3': { 'on': 'e0', 'word': 'BACK SHOULDER', 'side': -1 }, 'r4': { 'on': 'ring', 'word': 'PICK A SIDE' },
                          'r5': { 'on': 'e1', 'word': 'IN THE OPEN FIELD', 'side': -1 } } } },

  # ---------------- Scheme Kings (site only) ----------------
  # Mtn Inside Zone: 00:08:14 to 00:09:42. Keys: e0 the running back (the carrier), e1 the outside of the trips (the cheat
  # motion across the field, then out to the short side), k0 the solo receiver, k1 the tight end, k2 the middle of the trips.
  { 'id': 'mtn-inside-zone', 'name': 'Mtn Inside Zone', 'formation': 'Y Off Trio Close', 'type': 'Run Game', 'subtype': 'Inside Zone', 'pillar': 'Scheme Kings',
    'tags': ['run', 'inside-zone', 'motion'], 'slug': 'mtninsidezone-shotgun-yofftrioclose', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trio Close', 'runSide': 'L', 'bscheme': 'BTInsideZone',
    'whenToUse': 'This is basically the same motion as Mtn Mesh Rail, and when we use it a lot, they do not know if it is run or pass. We get guys leaving the box and the user flowing out to take that wheel, and then when we run the ball, everybody gets pinned inside and we get these big runs up the middle.',
    'reads': [
      { 'label': 'Guys Leaving the Box', 'at': ['e0'],
        'text': 'Our outside receiver motions across the field on the cheat motion, and players start leaving the box to go with him. Then when we run the ball everybody gets pinned inside, so hand it off up the middle, put our foot in the ground and we can go untouched for the score.' },
      { 'label': 'The User', 'at': ['e0'],
        'text': 'We run the wheel off this motion a few times, so now when the user sees it, he leaves the box to take that wheel. He should be plugging the gap, but he is out of position, so our receiver has time to come across and peel him off and there is a ton of room up the middle of the field.' } ],
    'adjustments': [], 'adjustOps': [], 'fix': [], 'videoUrl': 'https://youtu.be/8J0TdoWMItc',
    # no setup beyond the side: the cheat motion is the play's own
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the wide side of the field', 'show': 'wide', 'lit': ['k1', 'k2', 'e1'] } ],
                'pair': 'Pairs with Mtn Mesh Rail, basically the same motion, so they do not know if it is run or pass.', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'UP THE MIDDLE', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'LEAVING THE BOX' }, 'r2': { 'on': 'ring', 'word': 'OUT OF POSITION' } } } },

  # Mtn RPO Alert Swing: 00:09:42 to 00:12:00. Keys: e0 the running back (the run), e1 the outside of the trips (the
  # motion up and around the quarterback, then the bubble back out to the wide side), k0 the solo receiver, k1 the tight
  # end, k2 the middle of the trips (the bubble's blocker).
  { 'id': 'mtn-rpo-alert-swing', 'name': 'Mtn RPO Alert Swing', 'formation': 'Y Off Trio Close', 'type': 'Run Game', 'subtype': 'RPO', 'pillar': 'Scheme Kings',
    'tags': ['rpo', 'run', 'bubble', 'motion'], 'slug': 'mtnrpoalertswing-shotgun-yofftrioclose', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trio Close', 'runSide': 'L', 'bscheme': 'BTInsideZone',
    'whenToUse': 'Our outside receiver goes up and around the quarterback and does a bubble out the other way, the same motion as Mtn Mesh Z Rail, so we are just using a ton of eye candy. They do not know, should I follow this wheel, should I stay in the box on the run, or should I go out to the bubble?',
    'reads': [
      { 'label': 'Hand It Off', 'at': ['e0'],
        'text': 'When we snap the ball we are just looking, are these guys jumping out here, are we getting 2 or 3 guys out on the bubble? If the user is vacating and they have the numbers advantage out there, hand it off behind him, and look at what that motion does, a hole about ten yards wide.' },
      { 'label': 'Throw the Bubble', 'at': ['e1'],
        'text': 'If they are staying inside, the bubble gets open on the outside. So if we see a one on one block out there with everybody else caught inside, just flip it out to the bubble, make a guy miss and turn it up field.' } ],
    'adjustments': [], 'adjustOps': [], 'fix': [], 'videoUrl': 'https://youtu.be/kdhMs8HQQtQ',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the wide side of the field', 'show': 'wide', 'lit': ['k1', 'k2', 'e1'] } ],
                'pair': 'Pairs with Mtn Mesh Z Rail, the exact same motion, but now he wheels up the field.', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'HAND IT OFF', 'f': 1, 'dx': -1.4, 'dy': .6, 'side': -1 }, { 'man': 'e1', 'word': 'BUBBLE', 'f': 1, 'dx': 1.2, 'dy': -1.2, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'USER VACATING' }, 'r2': { 'on': 'ring', 'word': 'STAYING INSIDE' } } } },

  # Mtn Mesh Z Rail: 00:12:00 to 00:14:37. Keys: k0 the running back (in to block), e0 the solo receiver (his post),
  # e1 the tight end (Drag_Hitch: the drag underneath), e2 the middle of the trips (his streak), e3 the outside of the
  # trips (the auto motion around the quarterback, the same as the RPO swing, then the wheel up the short side sideline).
  { 'id': 'mtn-mesh-z-rail', 'name': 'Mtn Mesh Z Rail', 'formation': 'Y Off Trio Close', 'type': 'Pass Game', 'subtype': 'Motion', 'pillar': 'Scheme Kings',
    'tags': ['motion', 'wheel', 'vs-zone', 'vs-man'], 'slug': 'mtnmeshzrail-shotgun-yofftrioclose', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trio Close', 'runSide': None,
    'whenToUse': 'This is the same motion as Mtn RPO Alert Swing, so these two plays really work in unison, and they do not know, is it the RPO or is this guy wheeling up the field? The streak pulls the deep blue defenders back and we drop the wheel in along the sideline, and it works really well against man coverage too.',
    'reads': [
      { 'label': 'The Wheel', 'at': ['e3'],
        'text': 'After the auto motion he is going to wheel up the sideline, and the streak pulls all the deep blue defenders back. We can just wait until the wheel gets in behind them and drop it in along the sideline right there.' },
      { 'label': 'Man Defender Inside', 'at': ['e3'],
        'text': 'Against man the defender follows him inside, but when he shoots back out, a lot of the time the defender will not follow him back out the other way. Your eyes are already on the wheel, so if you see that man defender inside, just whip it out there right away and we have one on one with the safety.' },
      { 'label': 'The Post', 'at': ['e0'],
        'text': 'If the wheel is not there, we have two other really good options, the drag underneath with the post over the top. If the linebacker stays shallow on the drag, we can throw that post up over his head.' },
      { 'label': 'The Drag', 'at': ['e1'],
        'text': 'If the wheel is not there and the linebackers are all playing back, it is the inverse, so we can throw the drag underneath them as our checkdown option.' } ],
    'adjustments': ['Trips to the short side of the field', 'Inside player on the trip side on a streak', 'Backside solo receiver on a post'],
    # the post is his Mtn Mesh Rail post off his board, turned the other way (he names no depth here)
    'adjustOps': [None, { 'man': 'e2', 'route': [[0, 1], [0, 45]] }, { 'man': 'e0', 'route': [[0, 1], [0.5, 11.5], [12.5, 17.5]] }],
    'fix': [], 'videoUrl': 'https://youtu.be/m6pFER_1LZE',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the short side of the field', 'show': 'wide', 'lit': ['e1', 'e2', 'e3'] },
                           { 't': 'Inside player on a streak', 'show': 'route', 'man': 'e2', 'word': 'STREAK', 'f': .3, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Backside solo receiver on a post', 'show': 'route', 'man': 'e0', 'word': 'POST', 'f': .8, 'dx': -1.2, 'dy': 1.2, 'side': -1 } ],
                'pair': 'Pairs with Mtn RPO Alert Swing, the same motion, so these two plays really work in unison.', 'key': 'e3',
                'turf': { 'call': [ { 'man': 'e3', 'word': 'WHEEL', 'f': .5, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e2', 'word': 'STREAK', 'f': .3, 'dx': -1.6, 'dy': 0, 'side': -1 },
                                    { 'man': 'e0', 'word': 'POST', 'f': .8, 'dx': -1.2, 'dy': 1.2, 'side': -1 }, { 'man': 'e1', 'word': 'DRAG', 'f': .5, 'dx': 0, 'dy': -1.2, 'side': -1 } ] },
                'cam': { 'r4': 'wide' },
                'tags': { 'r1': { 'on': 'ring', 'word': 'IN BEHIND THE DEEP BLUE' }, 'r2': { 'on': 'ring', 'word': 'WHIP IT OUT' },
                          'r3': { 'on': 'ring', 'word': 'STAYS SHALLOW' }, 'r4': { 'on': 'e1', 'word': 'CHECKDOWN OPTION', 'side': -1 } } } },
]
