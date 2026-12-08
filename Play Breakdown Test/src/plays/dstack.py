# src/plays/dstack.py: the Shotgun Double Stack plays (card shotgun__doublestack). Read by src/build-data.py. Same shape as src/plays/yoff.py.
# Reads from his breakdown (Documents/Phenom Offense/Miss ST Transcript 1.txt): Empty Bubble Screen 00:06:03 to 00:08:51,
# Empty Fk Bubble Post 00:08:51 to 00:12:16, Deep Choice 00:25:48 to 00:30:31, Empty Bubble Spot 00:51:26 to 00:54:59.
# The Double Stack cycle (T1 08:31): "you can literally just cycle through those four plays". The Empty plays put the
# back out wide for a triple stack. Card keys, left to right: the short side stack (e0 the back, e1 or k0 the front),
# then the wide side triple stack (front, back, the back out wide). His words only (memory setup-means-the-setup).
PLAYS = [
  { 'id': 'empty-bubble-screen', 'name': 'Empty Bubble Screen', 'formation': 'Double Stack', 'type': 'Screen', 'subtype': 'Bubble Screen', 'pillar': 'Base',
    'tags': ['screen', 'qb-run', 'empty'], 'slug': 'emptybubblescreen-shotgun-doublestack', 'libFamily': 'Shotgun', 'libSet': 'Double Stack', 'runSide': None,
    'whenToUse': 'Kind of the idea of the veer and shoot on steroids: get everybody out of the box, and if they don\'t match our personnel we just throw it every time. I really like it on the goal line and in the red zone, when they play man blitz and bring everyone inside.',
    'reads': [
      { 'label': 'Easy Math', 'at': ['e1'],
        'text': 'Look outside the hash marks at the snap: we have three, they have two. If they don\'t have at least three guys out there, throw this bubble literally whenever we want. Two pick up their blocks, we are one on one on the edge, make a guy miss.' },
      { 'label': 'The QB Draw', 'at': ['qb'],
        'text': 'If he is really overplaying it, especially with his user, to take the bubble away, he leaves the box and we have a numbers advantage in the box. Everybody is in pass sets, so turn this into a QB draw: just take off.' },
      { 'label': 'The Backside Smoke', 'at': ['e0'],
        'text': 'If I don\'t like the look out there, you can throw the other smoke screen on the backside.' } ],
    'adjustments': [], 'adjustOps': [],
    # the bubble lines up right behind the back of the stack and bubbles back, out and up the field (his note 2026-12-07)
    'fix': [{ 'man': 'e1', 'at': [16, -4.6] }, { 'man': 'e1', 'route': [[2.2, -1.2], [4.4, -0.9], [5.7, 0.8], [6.1, 4.4], [5.9, 9]] }], 'videoUrl': 'https://youtu.be/a-AatI8DMB0',
    # setup: none, the back lines up outside the stack, so it is a triple stack to the wide side
    'screen': { 'setup': '',
                'short': [ { 't': 'Triple stack to the wide side', 'show': 'wide', 'lit': ['k1', 'k2', 'e1'] } ],
                'pair': 'Cycles with Empty Fk Bubble Post, Empty Bubble Spot and Deep Choice out of Double Stack.', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'BUBBLE', 'f': 1, 'dx': 1.6, 'dy': -1.6, 'side': 1 }, { 'man': 'e0', 'word': 'SMOKE', 'f': 1, 'dx': -1.4, 'dy': -1.6, 'side': -1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'THEY HAVE TWO' }, 'r2': { 'on': 'ring', 'word': 'LEAVES THE BOX' }, 'r3': { 'on': 'e0', 'word': 'THE OTHER SMOKE SCREEN', 'dy': 2.5 } } } },

  { 'id': 'empty-fk-bubble-post', 'name': 'Empty Fk Bubble Post', 'formation': 'Double Stack', 'type': 'Pass Game', 'subtype': 'Man Beater', 'pillar': 'Base',
    'tags': ['vs-man', 'empty', 'wheel'], 'slug': 'emptyfkbubblepost-shotgun-doublestack', 'libFamily': 'Shotgun', 'libSet': 'Double Stack', 'runSide': None,
    'whenToUse': 'My go to man beating play in the scheme: the fake bubble, the wheel and the out and post interact, the defenders get caught flat footed and switch responsibilities. You can\'t block anyone extra, so if they are bringing crazy man blitzes we have other ways.',
    'reads': [
      { 'label': 'The Wheel', 'at': ['e3'],
        'text': 'I always look to this wheel first, and if the wheel is there, throw it. Against man they overshoot and play way too shallow on the fake bubble, get caught flat footed and switch responsibilities, and the wheel turns up the field with ten yards of separation.' },
      { 'label': 'Out and Then Post', 'at': ['e2'],
        'text': 'Sometimes he is just going to turn and run step for step with the wheel. My eyes are already there, so look to the front of the stack: he goes out and breaks back in, really nice separation as he breaks into the middle of the field. Throw it as he breaks.' },
      { 'label': 'The Deeper Post', 'at': ['e1'],
        'text': 'If the out and back in route gets taken away, look to the back side. We have the shallow cross and the deeper post coming, and we just look to the middle of the field: which one is open. The deeper post is right there.' },
      { 'label': 'The Shallow Cross', 'at': ['e0'],
        'text': 'Plus we also have the shallow cross as he breaks in. He comes underneath and separates from man: he is your underneath option here.' } ],
    'adjustments': ['Triple stack to the wide side of the field', 'Front of the stack on the short side on a post'],
    # the short side front of the stack is on a streak on the card: a post, up to about 12 and in toward the middle
    'adjustOps': [None, { 'man': 'e1', 'route': [[-0.4, 1.2], [-0.4, 12.6], [6.4, 22.6]] }],
    # the front of the stack goes out, up to 7 or 8 yards, then a post across the middle (his note 2026-12-07: "it shouldn't shoot up")
    'fix': [{ 'man': 'e2', 'route': [[1.4, 4.3], [0.8, 8.3], [-11.8, 13.3], [-27.8, 18.3]] }], 'videoUrl': 'https://youtu.be/G-8A3DiqoDs',
    'screen': { 'setup': 'Come out with our triple stack to the wide side of the field, then take the front of the stack player on the short side and put him on a post. That is the only adjustment.',
                'short': [ { 't': 'Triple stack to the wide side', 'show': 'wide', 'lit': ['e2', 'e3', 'e4'] },
                           { 't': 'Front of the stack on the short side on a post', 'show': 'route', 'man': 'e1', 'word': 'POST', 'f': .75, 'dx': -1.6, 'dy': 0, 'side': -1 } ],
                'pair': 'Cycles with Empty Bubble Screen, Empty Bubble Spot and Deep Choice out of Double Stack.', 'key': 'e3',
                'turf': { 'call': [ { 'man': 'e3', 'word': 'WHEEL', 'f': .8, 'dx': 1.6, 'dy': 0, 'side': 1 }, { 'man': 'e2', 'word': 'OUT AND THEN POST', 'f': 0, 'dx': -1.8, 'dy': -3.6, 'side': -1 },
                                    { 'man': 'e1', 'word': 'POST', 'f': .8, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'SHALLOW CROSS', 'f': .5, 'dx': 0, 'dy': -1.4, 'side': -1 } ] },
                'cam': { 'r4': 'wide' },
                'tags': { 'r1': { 'on': 'ring', 'word': 'CAUGHT FLAT FOOTED' }, 'r2': { 'on': 'e2', 'word': 'OUT AND THEN POST', 'side': -1, 'dy': 3 },
                          'r3': { 'on': 'e1', 'word': 'THE DEEPER POST', 'dy': 3 }, 'r4': { 'on': 'e0', 'word': 'UNDERNEATH OPTION', 'dy': 2.5 } } } },

  { 'id': 'empty-bubble-spot', 'name': 'Empty Bubble Spot', 'formation': 'Double Stack', 'type': 'Pass Game', 'subtype': 'Zone Beater', 'pillar': 'Scheme Kings',
    'tags': ['vs-zone', 'vs-cover-3', 'empty', 'flood'], 'slug': 'emptybubblespot-shotgun-doublestack', 'libFamily': 'Shotgun', 'libSet': 'Double Stack', 'runSide': None,
    'whenToUse': 'Great versus Cover 3, great versus zone in general, and it can be a good option versus man. A simple kind of flood concept: the streak runs people off and the corner route breaks up over the top.',
    'reads': [
      { 'label': 'Corner Over the Top', 'at': ['e2'],
        'text': 'The streak is going to run people off and the corner route breaks up over the top: the most simple way to beat zone. Guys get cleared out, drop it in for the big pickup. Against man it breaks to the outside, one on one.' },
      { 'label': 'The Dig', 'at': ['e1'],
        'text': 'If at the snap they are overplaying to the outside with their linebackers, they think it is a screen pass and jump down on the bubble. Now we have the dig breaking back in over the middle: step into that throw.' },
      { 'label': 'The Drag Checkdown', 'at': ['e0'],
        'text': 'If everybody is playing back, getting underneath these vertical routes, our checkdown option is the drag coming across the field.' } ],
    'adjustments': ['Triple stack to the wide side of the field', 'Back of the stack on a streak', 'Back of the stack on the short side on a drag'],
    # the wide side back of the stack is on a spot route on the card: a streak; the short side back of the stack is on a
    # shallow dig on the card ("I find the timing better"): a drag, three or four yards up first, across to the far numbers
    'adjustOps': [None, { 'man': 'e3', 'route': [[0.4, 1.6], [0.4, 32.7]] }, { 'man': 'e0', 'route': [[0.6, 1], [3.2, 6.2], [35.5, 7]] }],
    # the dig breaks at 14, not 11 (his note 2026-12-07: "the dig needs to be deeper")
    'fix': [{ 'man': 'e1', 'route': [[0, 15], [12, 15]] }], 'videoUrl': 'https://youtu.be/RY41fUZ2Aqs',
    'screen': { 'setup': 'Come out with our three receiver stack to the wide side, then take the back of the stack receiver and put him on a streak. Then take the back of the stack receiver on the short side and put him on a drag.',
                'short': [ { 't': 'Triple stack to the wide side', 'show': 'wide', 'lit': ['e2', 'e3', 'e4'] },
                           { 't': 'Back of the stack on a streak', 'show': 'route', 'man': 'e3', 'word': 'STREAK', 'f': .45, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Back of the stack on the short side on a drag', 'show': 'route', 'man': 'e0', 'word': 'DRAG', 'f': .35, 'dx': 0, 'dy': -1.3, 'side': 1 } ],
                'pair': 'Cycles with Empty Bubble Screen, Empty Fk Bubble Post and Deep Choice out of Double Stack.', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'CORNER', 'f': .85, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e3', 'word': 'STREAK', 'f': .45, 'dx': -1.6, 'dy': 0, 'side': -1 },
                                    { 'man': 'e1', 'word': 'DIG', 'f': .8, 'dx': 0, 'dy': 1.3, 'side': 1 }, { 'man': 'e0', 'word': 'DRAG', 'f': .35, 'dx': 0, 'dy': -1.3, 'side': 1 }, { 'man': 'e4', 'word': 'BUBBLE', 'f': 1, 'dx': 1.6, 'dy': -1.6, 'side': 1 } ] },
                'cam': { 'r3': 'wide' },   # the checkdown stays on the whole field, like PA Choice Comebacks
                'tags': { 'r1': { 'on': 'e2', 'word': 'UP OVER THE TOP', 'side': -1, 'dy': 3 }, 'r2': { 'on': 'ring', 'word': 'JUMP DOWN' }, 'r3': { 'on': 'ring', 'word': 'EVERYBODY\'S PLAYING BACK' } } } },

  { 'id': 'deep-choice', 'name': 'Deep Choice', 'formation': 'Double Stack', 'type': 'Pass Game', 'subtype': 'Match Beater', 'pillar': 'Explosive Offense',
    'tags': ['option-routes', 'vs-match', 'vs-cover-2', 'vs-man', 'explosive'], 'slug': 'deepchoice-shotgun-doublestack', 'libFamily': 'Shotgun', 'libSet': 'Double Stack', 'runSide': None,
    'whenToUse': 'Specifically designed to attack match coverage, whether it is palms or quarters, and it can beat Cover 2, any version of Cover 2, very well. The key route is the back of the stack option route: you can basically bomb this for 30, 40 yards a play.',
    'reads': [
      { 'label': 'Into a Post', 'at': ['e4'],
        'text': 'The key route is the back of the stack option. Against Cover 2, two high, he is going to option in on into a post: middle of the field open. The hooks match the drag or the running back, the deep defenders get brought out, and you split those guys for a huge play.' },
      { 'label': 'Isolate Him', 'at': ['e4'],
        'text': 'Against match, palms or quarters, we isolate the back of the stack receiver: they don\'t really know who they have to take because they are getting so far up field. As he options over the middle he gets crazy separation, usually beats his guy by 4 or 5 yards, and there is no deep help anywhere.' },
      { 'label': 'The Corner', 'at': ['e3'],
        'text': 'Whether it is man or match, sometimes this corner route is going one on one. If you get separation as he breaks, throw it up over the top.' },
      { 'label': 'The Wheel', 'at': ['e2'],
        'text': 'Against match the running back\'s defender sometimes gets too shallow and he can get open on the wheel. If they bring a man blitz with his man coming from the opposite side of the field, throw this hard, not with air under it.' } ],
    'adjustments': ['Running back to the wide side of the field', 'Running back on a wheel route', 'Front of the stack on a corner route'],
    # the back lines up on the wide side on the card already; his wheel: out to the flat, then up the field at the wide
    # side hash (his note 2026-12-08: up near the hash, not way outside; 8.9 on the card: the field stretches past 4 yards by 1.35 on the wide side, so the turn lands on the hash, 13.3 from the ball). The front
    # of the stack is an option route on the card: a corner at about 10 (his notebook drawing) that ends as a corner, it
    # never bends back up the field (his note 2026-12-08)
    'adjustOps': [None, { 'man': 'e2', 'route': [[2.2, -0.4], [5.5, 0], [7.7, 1.3], [8.7, 3.8], [8.9, 8], [8.9, 40]] },
                  { 'man': 'e3', 'route': [[0.3, 1.5], [0.3, 10.8], [8.6, 20.8]] }],
    'fix': [], 'videoUrl': 'https://youtu.be/qRE4OTaTjVQ',
    'screen': { 'setup': 'Come out with our running back to the wide side of the field, then put the running back on a wheel route, then take the front of the stack receiver and put him on a corner route. Those are the two adjustments.',
                'short': [ { 't': 'Running back to the wide side', 'show': 'man', 'man': 'e2', 'word': 'WIDE SIDE' },
                           { 't': 'Running back on a wheel', 'show': 'route', 'man': 'e2', 'word': 'WHEEL', 'f': .4, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Front of the stack on a corner', 'show': 'route', 'man': 'e3', 'word': 'CORNER', 'f': .6, 'dx': 1.6, 'dy': 0, 'side': 1 } ],
                'pair': 'Pairs with PA Deep Choice out of Shotgun Wide.', 'key': 'e4',
                'turf': { 'call': [ { 'man': 'e4', 'word': 'OPTION', 'f': .55, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e3', 'word': 'CORNER', 'f': .6, 'dx': 1.6, 'dy': 0, 'side': 1 },
                                    { 'man': 'e2', 'word': 'WHEEL', 'f': .4, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'DRAG', 'f': .6, 'dx': 0, 'dy': -1.3, 'side': 1 } ],
                          'r3': [ { 'depth': 10, 'x0': 10, 'x1': 26, 'word': '10 YDS' } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'MIDDLE OF THE FIELD OPEN' }, 'r2': { 'on': 'e4', 'word': 'CRAZY SEPARATION', 'side': -1, 'dy': 3 },
                          'r3': { 'on': 'ring', 'word': 'ONE ON ONE' }, 'r4': { 'on': 'e2', 'word': 'THROW THIS HARD', 'dy': 3 } } } },
]
