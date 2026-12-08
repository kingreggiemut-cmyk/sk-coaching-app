# src/plays/wide.py: the Shotgun Wide plays (card shotgun__wide). Read by src/build-data.py. Same shape as src/plays/yoff.py.
# His breakdown: Documents/Phenom Offense/Miss ST Transcript 1.txt (PA Slot Cross T1 02:20, RPO Read Bubble T1 12:16,
# PA Deep Choice T1 21:51). His words only (memory setup-means-the-setup). Staging: engine/staging-wide.js.
PLAYS = [
  { 'id': 'rpo-read-bubble', 'name': 'RPO Read Bubble', 'formation': 'Wide', 'type': 'Run Game', 'subtype': 'RPO', 'pillar': 'Veer N Shoot',
    'tags': ['rpo', 'read-option', 'screen'], 'slug': 'rporeadbubble-shotgun-wide', 'libFamily': 'Shotgun', 'libSet': 'Wide', 'runSide': 'L', 'bscheme': 'BTInsideZone',
    'whenToUse': 'A true veer and shoot formation: the splits are super wide, so it over exaggerates the defenders\' responsibilities of leaving the box and makes it super obvious and easy to read if they are going to let your RPOs get open. The bubble, the read option keep or give, and the little hitch on the short side.',
    'reads': [
      { 'label': 'The Bubble', 'at': ['e2'],
        'text': 'The read defender with the red icon is part of the read option, so he has to come down and play the quarterback. Keep your eyes on him: if he jumps down, it is a two on one on the outside, throw the bubble. If they load the box and do not respect it, you can throw this every single time.' },
      { 'label': 'Keep It', 'at': ['qb'],
        'text': 'If they line up and take the bubble away, we still have a normal read option, so read the end. He crashes, everyone crashes inside: keep it with our QB and get to the edge. Slide after about 20 yards so you do not take any QB hits.' },
      { 'label': 'Hand It Off', 'at': ['e1'],
        'text': 'If the end is not crashing down on the running back, he is going to play the QB, with the linebacker stepping that way. Hand it off, going out the other way, and we are taking two players out of the play.' },
      { 'label': 'The Little Hitch', 'at': ['e0'],
        'text': 'If you see it pre snap on the short side of the field, a two on one, it works the same way. This player blitzes, this player plays back, the outside receiver is there to seal: throw the little hitch and turn down the sideline.' } ],
    'adjustments': ['Bubble to the wide side'], 'adjustOps': [None], 'fix': [], 'videoUrl': 'https://youtu.be/IRsJ4BWQ4yQ',
    'screen': { 'setup': '',
                'short': [ { 't': 'Bubble to the wide side', 'show': 'wide', 'lit': ['e2', 'k1'] } ],
                'pair': '', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'BUBBLE', 'f': 1, 'dx': -1.4, 'dy': -2.2, 'side': -1 }, { 'man': 'e1', 'word': 'READ OPTION', 'f': 1, 'dx': -1.2, 'dy': -1.4, 'side': -1 }, { 'man': 'e0', 'word': 'HITCH', 'f': .6, 'dx': -1.4, 'dy': 0, 'side': -1 } ],
                          'r2': [ { 'depth': 20, 'x0': 0, 'x1': 16, 'word': '20 YDS' } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'JUMPS DOWN' }, 'r2': { 'on': 'ring', 'word': 'HE CRASHES' }, 'r3': { 'on': 'ring', 'word': 'PLAY THE QB' }, 'r4': { 'on': 'ring', 'word': 'TWO ON ONE' } } } },

  { 'id': 'pa-slot-cross', 'name': 'PA Slot Cross', 'formation': 'Wide', 'type': 'Pass Game', 'subtype': 'Play Action', 'pillar': 'Base',
    'tags': ['play-action', 'zone-beater', 'vs-cover-3', 'vs-cover-4', 'vs-cover-2'], 'slug': 'paslotcross-shotgun-wide', 'libFamily': 'Shotgun', 'libSet': 'Wide', 'runSide': None,
    'whenToUse': 'The wheel, the drag and the clear out, with a backside post and a deep crosser. The running back wheel is the go to route: whether it is Cover 3, Cover 4 or Cover 2, the motion clears out the deep defenders and the wheel gets vertical up the field.',
    'reads': [
      { 'label': 'The Wheel', 'at': ['e2'],
        'text': 'Motion the outside receiver in and he does a great job of clearing out the deep defenders. The wheel gets vertical up the field: as soon as he passes the flat defender, drop the ball up over his head. Against man, the player covering him has to come all the way across the field.' },
      { 'label': 'The Deep Crosser', 'at': ['e1'],
        'text': 'The motion also clears out the deep defenders in the middle of the field, so the deep crosser from the slot attacks vertical down the middle. If you see a hole in the middle, throw the crosser about 30 yards deep down the field.' },
      { 'label': 'The Backside Post', 'at': ['e0'],
        'text': 'The streak clears all these players out and the post breaks into the middle of the field. Against match coverage it is one on one with the deep post, with crazy separation.' },
      { 'label': 'The Drag', 'at': ['e3'],
        'text': 'If everybody is playing back, underneath our vertical routes, we have the drag just underneath. Look down the field, nothing is open, come to the drag.' } ],
    'adjustments': ['Running back to the short side of the field', 'Outside receiver on the short side: motion him in and put him on a streak', 'Running back on a wheel route', 'Slot receiver on the short side on a drag'],
    # the card draws the short side on the right: the flip puts it on the left (the ball on the left hash, the wide side on
    # the right). The ops after it are in the card's own frame (adjustGeo mirrors them): the motion in to 9 (the notebook's
    # M4left), the wheel up the sideline (runs on to 30), the drag 4 yards up first, then across to the far numbers.
    'adjustOps': [ { 'flip': True }, { 'man': 'e4', 'mpath': [[9, -0.8]] },
                   { 'man': 'e2', 'route': [[0.5, 0.3], [7, 2.6], [13, 4.6], [16, 7.5], [17, 13]] },
                   { 'man': 'e3', 'route': [[-0.6, 2.2], [-3, 5.6], [-33.5, 6.4]] } ],
    'fix': [], 'videoUrl': 'https://youtu.be/Y9lJhU7FPLM',
    'screen': { 'setup': '',
                'short': [ { 't': 'Running back to the short side', 'show': 'man', 'man': 'e2', 'word': 'SHORT SIDE', 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Outside receiver: motion him in, streak', 'show': 'motion', 'man': 'e4', 'word': 'MOTION HIM IN', 'f': 1, 'dx': -.5, 'dy': -3.6, 'side': -1 },
                           { 't': 'Running back on a wheel', 'show': 'route', 'man': 'e2', 'word': 'WHEEL', 'f': .55, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Slot receiver on a drag', 'show': 'route', 'man': 'e3', 'word': 'DRAG', 'f': .35, 'dx': 0, 'dy': 1.4, 'side': 1 } ],
                'pair': '', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'WHEEL', 'f': .6, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e3', 'word': 'DRAG', 'f': .45, 'dx': 0, 'dy': 1.4, 'side': 1 },
                                    { 'man': 'e1', 'word': 'DEEP CROSSER', 'f': .45, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e0', 'word': 'POST', 'f': .45, 'dx': 1.4, 'dy': 0, 'side': 1 } ],
                          'r2': [ { 'depth': 30, 'x0': -18, 'x1': 2, 'word': '30 YDS' } ] },
                'cam': { 'r4': 'wide' },   # the drag: look down the field, nothing open, then the drag (the whole field)
                'tags': { 'r1': { 'on': 'ring', 'word': 'OVER HIS HEAD' }, 'r2': { 'on': 'ring', 'word': 'A HOLE IN THE MIDDLE' }, 'r3': { 'on': 'e0', 'word': 'ONE ON ONE', 'side': -1 }, 'r4': { 'on': 'ring', 'word': 'PLAYING BACK' } } } },

  { 'id': 'pa-deep-choice', 'name': 'PA Deep Choice', 'formation': 'Wide', 'type': 'Pass Game', 'subtype': 'Play Action', 'pillar': 'Explosive Offense',
    'tags': ['play-action', 'option-routes', 'vs-cover-2', 'vs-cover-3', 'vs-match'], 'slug': 'padeepchoice-shotgun-wide', 'libFamily': 'Shotgun', 'libSet': 'Wide', 'runSide': None,
    'whenToUse': 'All about hidden explosives: an excellent explosive shot. The streak and the slot fade play off each other for hole shots against Cover 2 and Cover 3, and against two high and match the option route breaks back inside over the middle of the field.',
    'reads': [
      { 'label': 'The Slot Streak', 'at': ['e1'],
        'text': 'The streak is going to pull everyone back and the slot fade gets in behind them. Is the flat playing down? Is the flat not there? Are they bringing a blitz? Throw it quick, or wait until he clears in behind the flat defender and drop it as a back shoulder up along the sideline.' },
      { 'label': 'Over the Top', 'at': ['e0'],
        'text': 'The slot fade and the streak play off each other. Against a Cover 2 match look the safety turns his hips and runs with the fade, and the middle read is going to settle, so the middle of the field is open: throw it up over the top, and lead it more inside.' },
      { 'label': 'The Option Route', 'at': ['e4'],
        'text': 'Against two high and match, the wide slot clears everyone out and the defenders get run off. The option route breaks back inside on the post over the middle of the field, one on one, and you can fire it in.' },
      { 'label': 'The Swing', 'at': ['e2'],
        'text': 'If everything is covered deep and everybody is playing way back, we have the running back swing one on one. Make a player miss.' } ],
    'adjustments': ['Running back to the wide side of the field', 'Outside receiver on the short side: motion him in on a streak', 'Slot receiver on the wide side on a fade', 'Running back swing to the short side'],
    # the motion in to 9 (the notebook's M3right), the streak from there, the notebook's fade for the wide slot (to the
    # numbers, runs on to 30), the swing behind the QB to the short side flat, a couple of yards past the line
    'adjustOps': [ None, { 'man': 'e0', 'mpath': [[-9, -0.8]], 'route': [[0, 0.6], [0, 30]] },
                   { 'man': 'e3', 'route': [[2, 2.5], [6, 8], [7.5, 30]] },
                   { 'man': 'e2', 'route': [[-1.5, -1], [-5, -1.6], [-10, -0.8], [-14.5, 1.5], [-18, 5], [-20.4, 8.5]] } ],
    # the slot (e1) is a streak, a one step fade, drawn straight up (his note 2026-12-08; the card's fade bowed 9 yards outside)
    'fix': [{ 'man': 'e1', 'route': [[-0.4, 1.2], [-0.6, 30]] }], 'videoUrl': 'https://youtu.be/nBsLJdAA5Uc',
    'screen': { 'setup': '',
                'short': [ { 't': 'Running back to the wide side', 'show': 'wide', 'lit': ['e2'] },
                           { 't': 'Short side outside receiver: motion him in', 'show': 'motion', 'man': 'e0', 'word': 'MOTION HIM IN', 'f': 1, 'dx': -.5, 'dy': -3.6, 'side': -1 },
                           { 't': 'On a streak', 'show': 'route', 'man': 'e0', 'word': 'STREAK', 'f': .45, 'dx': 1.4, 'dy': 0, 'side': 1 },
                           { 't': 'Wide side slot on a fade', 'show': 'route', 'man': 'e3', 'word': 'FADE', 'f': .45, 'dx': -1.4, 'dy': 0, 'side': -1 },
                           { 't': 'Running back swing to the short side', 'show': 'route', 'man': 'e2', 'word': 'SWING', 'f': .5, 'dx': 0, 'dy': -1.6, 'side': 1 } ],
                'pair': 'Pairs with Deep Choice out of Double Stack.', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'STREAK', 'f': .5, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'STREAK', 'f': .45, 'dx': 1.4, 'dy': 0, 'side': 1 },
                                    { 'man': 'e4', 'word': 'OPTION ROUTE', 'f': .6, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e2', 'word': 'SWING', 'f': .5, 'dx': 0, 'dy': -1.6, 'side': 1 } ] },
                'cam': { 'r4': 'wide' },   # the swing: everything covered deep (the whole field)
                'tags': { 'r1': { 'on': 'ring', 'word': 'FLAT PLAYING DOWN?' }, 'r2': { 'on': 'ring', 'word': 'GOING TO SETTLE' }, 'r3': { 'on': 'e4', 'word': 'BREAK BACK INSIDE', 'side': -1 }, 'r4': { 'on': 'ring', 'word': 'PLAYING WAY BACK' } } } },
]
