# src/plays/yoff.py: the Shotgun Y Off Trips Stack plays (card shotgun__yofftripsstack). Read by src/build-data.py.
# Each play: id, name, formation, type, subtype, pillar, tags, slug (the card's slug), reads [{label, at, text}],
# adjustments, adjustOps, screen {setup, short, pair, key, turf, tags, cam}. His words only (memory setup-means-the-setup).
PLAYS = [
  { 'id': 'rpo-alert-power', 'name': 'RPO Alert Power', 'formation': 'Y Off Trips Stack', 'type': 'Run Game', 'subtype': 'RPO', 'pillar': 'Base',
    'tags': ['rpo', 'run', 'screen'], 'slug': 'rpoalertpower-shotgun-yofftripsstack', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trips Stack', 'runSide': 'R', 'bscheme': 'BTPower',
    'whenToUse': 'Three options on one call: the stack screen on the outside, the power run right up the middle with the puller coming across, and the backside slant. It attacks three levels of the field at once, and most of the time it is going to be the run.',
    'reads': [
      { 'label': 'Numbers Advantage', 'at': ['e2', 'k1'],
        'text': 'Look out to the edge at the start. If we have a two on one out there, throw the stack screen to the outside, one on one, make a guy miss and pick up 12 to 15 yards.' },
      { 'label': 'The Power Run', 'at': ['e1'],
        'text': 'They have two guys out there, so look to the run. If the safeties are staying more back, the puller comes across and the power run opens right up the middle: a hole the size of a Mack truck.' },
      { 'label': 'The Backside Slant', 'at': ['e0'],
        'text': 'If the linebackers fire down on the run and everybody in the middle comes downhill, hold it and throw that backside slant glance route. If a defender jumps out under the slant, hand the ball off.' } ],
    'adjustments': [], 'adjustOps': [], 'fix': [], 'videoUrl': 'https://youtu.be/ASMXIUaIM1I',
    # setup = only how the play is set up (his word 2026-12-06: "the stack wide side of the field. That is it.")
    'screen': { 'setup': '',
                'short': [ { 't': 'Stack to the wide side of the field', 'show': 'wide', 'lit': ['e2', 'k1'] } ],
                'pair': 'Pairs with RPO Glance Post out of Bunch Trio Open.', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'SCREEN', 'f': 1, 'dx': -1.4, 'dy': -2.2, 'side': -1 }, { 'man': 'e0', 'word': 'SLANT', 'f': .85, 'dx': 1.2, 'dy': 1.2, 'side': 1 }, { 'man': 'e1', 'word': 'POWER', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'TWO ON ONE' }, 'r2': { 'on': 'ring', 'word': 'STAYING MORE BACK?' }, 'r3': { 'on': 'ring', 'word': 'FIRE DOWN?' } } } },
  { 'id': 'pa-choice-comebacks', 'name': 'PA Choice Comebacks', 'formation': 'Y Off Trips Stack', 'type': 'Pass Game', 'subtype': 'Play Action', 'pillar': 'Veer N Shoot',
    'tags': ['play-action', 'option-routes', 'vs-cover-2', 'vs-cover-3'], 'slug': 'pachoicecomebacks-shotgun-yofftripsstack', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trips Stack', 'runSide': None,
    'whenToUse': 'Two option routes that are not in normal veer and shoot playbooks. The tight end option is wide open basically every time against Cover 3, and against two high the stack option splits the safeties for walk in touchdowns.',
    'reads': [
      # his order 2026-12-07: over the middle, the same throw later behind the flat defender, the hitch, split the safeties, the checkdown
      { 'label': 'Over the Middle', 'at': ['e2'],
        'text': 'Against Cover 3 the tight end option breaks up the seam almost on a post route. If the linebackers bite down on the play action, fire it early over the middle of the field: unless the linebackers get under it, it is wide open basically every time.' },
      { 'label': 'Behind the Flat Defender', 'at': ['e2'],
        'text': 'The same throw, later. Against two high the tight end stems it a little flatter. If the linebackers get deeper under him and the flat defender stays at ten yards, wait until he gets up along the sideline deeper than the flat defender, about 20 yards, and drop it in.' },
      { 'label': 'The Hitch', 'at': ['e4'],
        'text': 'Against a single high look the middle of the field is closed, so the stack option goes up the seam and hitches up, sitting down in the middle of the field. Read the linebackers: if they play up on the tight end, throw the hitch.' },
      { 'label': 'Split the Safeties', 'at': ['e4'],
        'text': 'Against two high the stack option does not sit down, he continues vertical. The tight end\'s deep over holds the short side safety down, and he splits these two safeties for walk in touchdowns.' },
      { 'label': 'The Checkdown', 'at': ['e1'],
        'text': 'If everything is covered deeper and you do not like the look of it, check it down to the running back on his option route.' } ],
    'adjustments': ['Stack to the wide side of the field', 'Outside player in the stack: stem the comeback two times', 'Solo receiver on a streak', 'Running back on an option route'],
    # the comeback stemmed up two notches (his word 2026-12-06: "it needs to actually go deeper"): breaks at 20, back to 17.5
    'adjustOps': [None, { 'man': 'e3', 'route': [[1.1, 1.6], [1.1, 22.7], [3.6, 20.3]] }, { 'man': 'e0', 'route': [[-0.7, 0.7], [-0.7, 45]] }, None],
    'fix': [], 'videoUrl': 'https://youtu.be/x7s-lYC6vGc',
    'screen': { 'setup': 'Come out with our stack to the wide side of the field. Stem the comeback two times so it goes deeper, put the solo receiver on a streak as a clear out, and leave the play action, or put the running back on an option route as a checkdown.',
                'pair': 'Pairs with PA Choice Vert Comebacks out of Bunch Trio Open.', 'key': 'e2',
                # each setup item plays out on the field in turn: 'wide' shades the short side, 'route' draws the new route over the card's
                'short': [ { 't': 'Stack to the wide side', 'show': 'wide', 'lit': ['e3', 'e4'] },
                           { 't': 'Comeback stemmed two times', 'show': 'route', 'man': 'e3', 'word': 'COMEBACK', 'f': .55, 'dx': 1.4, 'dy': 0, 'side': 1 },
                           { 't': 'Solo receiver on a streak', 'show': 'route', 'man': 'e0', 'word': 'STREAK', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 },
                           { 't': 'Running back on an option route', 'show': 'route', 'man': 'e1',
                             # the card only has the play action fake for the back: his option route underneath ("as a check down underneath"),
                             # drawn as yards from where he lines up: up through the line to about 4 yards and sit, dashed branches in and out
                             'draw': [[0, 0], [-0.5, 4], [-0.8, 10.6]], 'alts': [[[-0.8, 10.6], [-5, 11]], [[-0.8, 10.6], [3.6, 11]]] } ],
                'turf': { 'r2': [ { 'depth': 20, 'x0': -26, 'x1': -9, 'word': '20 YDS' } ] },
                'cam': { 'r5': 'wide' },   # the checkdown stays zoomed out on the whole field (his note 2026-12-07)
                'tags': { 'r1': { 'on': 'e2', 'word': 'OVER THE MIDDLE', 'side': -1, 'dy': 6.5 }, 'r2': { 'on': 'ring', 'word': 'AT TEN YARDS' }, 'r3': { 'on': 'e4', 'word': 'HITCH UP', 'side': -1 }, 'r4': { 'on': 'e4', 'word': 'SPLIT THESE TWO SAFETIES', 'side': -1, 'dy': 6 }, 'r5': { 'on': 'e1', 'word': 'CHECK IT DOWN', 'side': -1, 'dy': 3.2 } } } },

  # ---------------- Scheme Kings (site only), 2026-12-07 ----------------
  # Duo: Miss ST Transcript 1 00:33:03 to 00:34:36. Keys on this card: e0 the running back (the only one with a route),
  # k0 the solo receiver, k1 the tight end, k2 the back of the stack, k3 the front of the stack (all blocking).
  { 'id': 'duo', 'name': 'Duo', 'formation': 'Y Off Trips Stack', 'type': 'Run Game', 'subtype': 'Duo', 'pillar': 'Scheme Kings',
    'tags': ['run', 'downhill', 'double-teams'], 'slug': 'duo-shotgun-yofftripsstack', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trips Stack', 'runSide': 'R', 'bscheme': 'BTDuo',
    'whenToUse': 'A quick hitting run game: double teams at the point of attack, get to the second level and get downhill right away. Use it especially when they are keeping their safeties back and respecting what you are doing in the spread passing game.',
    'reads': [
      { 'label': 'Double Teams', 'at': ['e0'],
        'text': 'We get double teams at the point of attack and really just move these defensive linemen off the ball, then work to the second level. It is super quick hitting: you are getting downhill right away, make a guy miss in the hole and you are up 10, 12 yards before they know what hit them.' },
      { 'label': 'Safeties Out of the Box', 'at': ['e0'],
        'text': 'Our stack looks and the vertical pass game force them to empty the box and keep their safeties back. With the in-line tight end we have six blockers plus our running back, so now we outnumber you in the run game.' } ],
    'adjustments': [], 'adjustOps': [], 'fix': [], 'videoUrl': 'https://youtu.be/6Um7I1JB_ss',
    # no setup in his duo clip: the formation side only, the stack to the wide side as on every play out of this set
    'screen': { 'setup': '',
                'short': [ { 't': 'Stack to the wide side of the field', 'show': 'wide', 'lit': ['k2', 'k3'] } ],
                'pair': '', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'DUO', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'DOUBLE TEAM' }, 'r2': { 'on': 'ring', 'word': 'SAFETIES OUT OF THE BOX' } } } },

  # Stick Z Comeback: 00:34:36 to 00:38:15. Keys: e0 the solo receiver (motioned in, the streak), e1 the running back
  # (the flat), e2 the tight end (the stick, a Hitch_Out option), e3 the back of the stack (motions inside with him, the
  # comeback from the slot), e4 the front of the stack (the post). The motions are the game's own menu (M3right for the
  # solo, M2right for the back of the stack: both end in the slot at 10.5).
  { 'id': 'stick-z-comeback', 'name': 'Stick Z Comeback', 'formation': 'Y Off Trips Stack', 'type': 'Pass Game', 'subtype': 'Quick Game', 'pillar': 'Scheme Kings',
    'tags': ['option-routes', 'motion', 'vs-man', 'vs-zone'], 'slug': 'stickzcomeback-shotgun-yofftripsstack', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trips Stack', 'runSide': None,
    'whenToUse': 'A way to actually hit vertical shots while the stick route and the running back attack underneath. And the comeback from the slot is really unique, because you almost never see a comeback from a slot alignment.',
    'reads': [
      { 'label': 'The Stick Route', 'at': ['e2'],
        'text': 'The stick route is the first route we look to, and it is an option route. Against zone coverage he hooks up at five, six yards and sits down; against man he breaks out to the outside with about 4 or 5 yards of separation.' },
      { 'label': 'The Vertical Shot', 'at': ['e4'],
        'text': 'The player we motioned in is a clear out on his streak, pulling guys back. Then we have the post coming in behind it, right in front of that safety, and we fire in that post.' },
      { 'label': 'Comeback From the Slot', 'at': ['e3'],
        'text': 'The post comes over the top and the comeback breaks back outside. If the linebacker stays on the stick and the flat defender comes down on the running back, the comeback comes into the hole right in between them: drop it in as he breaks back.' },
      { 'label': 'The Checkdown', 'at': ['e1'],
        'text': 'If at the snap everyone is getting back and playing deep, underneath the stick, the post and the comeback, the running back is open in the flat. You do not need to think about it: get it out there, put it into a playmaker\'s hands.' } ],
    'adjustments': ['Stack to the wide side of the field', 'Motion the outside receiver on the short side in', 'The back of the stack comes inside with him', 'Motion player on a streak'],
    'adjustOps': [None, { 'man': 'e0', 'mpath': [[-13.4, -0.8], [-10.5, -0.8]] }, { 'man': 'e3', 'mpath': [[13.4, -2.5], [10.5, -2.2]] }, { 'man': 'e0', 'route': [[0, 1], [0, 45]] }],
    # the card's flat stays behind the line: it gets past it (routes go deep)
    # the comeback from the slot breaks at 16 to 17 and comes back to the outside (his note 2026-12-07: "15, 17 yards")
    'fix': [{ 'man': 'e1', 'route': [[0.9, 0.5], [2.6, 1.5], [7, 3.8], [12, 6.8], [17, 8.4], [21.5, 9.2]] }, { 'man': 'e3', 'route': [[1.1, 1.6], [1.1, 18.8], [4.4, 16.2]] }], 'videoUrl': 'https://youtu.be/9fuHlSyteuk',
    'screen': { 'setup': '',
                'short': [ { 't': 'Stack to the wide side of the field', 'show': 'wide', 'lit': ['e3', 'e4'] },
                           { 't': 'Motion the short side outside receiver in', 'show': 'motion', 'man': 'e0', 'word': 'MOTION HIM IN', 'dx': 0, 'dy': -2.2, 'side': 1 },
                           { 't': 'Back of the stack comes inside with him', 'show': 'motion', 'man': 'e3', 'word': 'GET RID OF THAT STACK', 'dx': 0, 'dy': -2.6, 'side': -1 },
                           { 't': 'Motion player on a streak', 'show': 'route', 'man': 'e0', 'word': 'STREAK', 'f': .3, 'dx': -1.4, 'dy': 0, 'side': -1 } ],
                'pair': 'Pairs with Strong Flood out of Y Off Trips Stack.', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'STICK', 'f': 1, 'dx': -1.2, 'dy': 1.2, 'side': -1 }, { 'man': 'e4', 'word': 'POST', 'f': .7, 'dx': 1.2, 'dy': 0, 'side': 1 },
                                    { 'man': 'e3', 'word': 'COMEBACK', 'f': .5, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'STREAK', 'f': .3, 'dx': -1.4, 'dy': 0, 'side': -1 } ] },
                'cam': { 'r4': 'wide' },
                'tags': { 'r1': { 'on': 'e2', 'word': 'SIT DOWN', 'side': -1 }, 'r2': { 'on': 'e4', 'word': 'COMING IN BEHIND IT', 'side': -1, 'dy': 4 }, 'r3': { 'on': 'e3', 'word': 'DROP IT INTO THAT HOLE', 'side': 1 }, 'r4': { 'on': 'e1', 'word': 'JUST GET IT OUT THERE', 'side': 1 } } } },

  # PA Mtn Slide: 00:38:15 to 00:40:44. An auto roll out. Keys: e0 the solo receiver (the backside shallow cross),
  # e1 the running back (the play action), e2 the tight end (the auto motion across, then the flat), e3 the back of the
  # stack (his streak), e4 the front of the stack (the corner, the C route under the streak).
  { 'id': 'pa-mtn-slide', 'name': 'PA Mtn Slide', 'formation': 'Y Off Trips Stack', 'type': 'Pass Game', 'subtype': 'Play Action', 'pillar': 'Scheme Kings',
    'tags': ['play-action', 'roll-out', 'motion', 'vs-stunts'], 'slug': 'pamtnslide-shotgun-yofftripsstack', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trips Stack', 'runSide': None,
    'whenToUse': 'An auto roll out play: a really good way to get your QB out on the edge, it makes it really easy to throw into windows and it makes you a running threat. Really good if you are playing someone who loves to do stunts: they are going to stunt inside and we are just going to roll right out.',
    'reads': [
      { 'label': 'The Corner Route', 'at': ['e4'],
        'text': 'We have the streak, then the C route coming in under the streak. If the flat defender gets pulled down to the tight end on the auto motion in the flat, we just hit this corner route as he breaks. Rolling out shortens that throw and makes it a really easy throw to make.' },
      { 'label': 'Backside Shallow Cross', 'at': ['e0'],
        'text': 'As we get out of the pocket we have the shallow cross coming from the backside. If the linebackers are leaving, getting pulled down on our play action, throw the shallow cross first and drop it in for a 17 to 18 yard gain.' },
      { 'label': 'The Flat Option', 'at': ['e2'],
        'text': 'The auto motion tight end is our flat option. If everybody is playing back, getting underneath all of our vertical stuff, drop it into the tight end, or take off with the QB and use the tight end as a blocker.' } ],
    'adjustments': ['Stack to the wide side of the field', 'Back of the stack on a streak'],
    'adjustOps': [None, { 'man': 'e3', 'route': [[0.4, 1.2], [0.4, 45]] }],
    # the card stops the shallow cross in the middle (runs on to the far numbers) and keeps the TE flat behind the line (gets past it)
    # the corner breaks at about 13 (his note 2026-12-07: "needs to be deeper")
    'fix': [{ 'man': 'e0', 'route': [[2.7, 7.5], [14.5, 9.6], [35.2, 11.4]] }, { 'man': 'e2', 'route': [[6, 0.1], [11, 1.9], [15.5, 4.3], [22.5, 5.9]] }, { 'man': 'e4', 'route': [[-2.8, 2.8], [-2.8, 13.6], [4.6, 21.8]] }], 'videoUrl': 'https://youtu.be/6CCO1Mlx9vk',
    'screen': { 'setup': '',
                'short': [ { 't': 'Stack to the wide side of the field', 'show': 'wide', 'lit': ['e3', 'e4'] },
                           { 't': 'Back of the stack on a streak', 'show': 'route', 'man': 'e3', 'word': 'STREAK', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 } ],
                'pair': '', 'key': 'e4',
                'turf': { 'call': [ { 'man': 'e4', 'word': 'CORNER', 'f': .85, 'dx': -1.2, 'dy': 1.2, 'side': -1 }, { 'man': 'e3', 'word': 'STREAK', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 },
                                    { 'man': 'e0', 'word': 'SHALLOW CROSS', 'f': .5, 'dx': 0, 'dy': 1.4, 'side': 1 }, { 'man': 'e2', 'word': 'FLAT', 'f': 1, 'dx': 1.2, 'dy': 0, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'PULLED DOWN' }, 'r2': { 'on': 'ring', 'word': 'LINEBACKERS LEAVING?' }, 'r3': { 'on': 'e2', 'word': 'OUR FLAT OPTION', 'side': 1 } } } },

  # Strong Flood: 00:54:59 to 00:58:19. Keys on THIS card (the back is in to block): k0 the running back, e0 the solo
  # receiver (motioned in, the shallow cross), e1 the tight end (the post, his word 2026-12-06), e2 the back of the stack
  # (motions inside with him, the corner: in, up and out), e3 the front of the stack (the vertical clear out).
  { 'id': 'strong-flood', 'name': 'Strong Flood', 'formation': 'Y Off Trips Stack', 'type': 'Pass Game', 'subtype': 'Man Beater', 'pillar': 'Scheme Kings',
    'tags': ['vs-man', 'vs-match', 'motion', 'flood'], 'slug': 'strongflood-shotgun-yofftripsstack', 'libFamily': 'Shotgun', 'libSet': 'Y Off Trips Stack', 'runSide': None,
    'whenToUse': 'Our second go to man beater: if they are running man coverage, go to this. It is also very good against match, so think of it as a man and match way to attack.',
    'reads': [
      { 'label': 'The Corner Route', 'at': ['e2'],
        'text': 'Against match it is really hard for the second level safety to know when to match on to this corner: the receiver goes in, up and then out. By the time he breaks outside the safety is in 3 to 4 yards of trail, and you already have 4 to 5 yards of separation.' },
      { 'label': 'The Tight End Post', 'at': ['e1'],
        'text': 'The post is here specifically for match. Not only does it help get the slot receiver open, he gets one on one with a safety, and if he has separation as he comes across the field, you can throw that against match too.' },
      { 'label': 'The Shallow Cross', 'at': ['e0'],
        'text': 'The solo receiver shallow cross is a really good option against man: as he comes across he is going to get separation. If it is zone and everyone is playing back underneath our vertical routes, you can throw this as well.' } ],
    'adjustments': ['Stack to the wide side of the field', 'Motion the solo receiver on the short side in', 'The back of the stack comes inside with him', 'Tight end on a post'],
    'adjustOps': [None, { 'man': 'e0', 'mpath': [[-13.4, -0.8], [-10.5, -0.8]] }, { 'man': 'e2', 'mpath': [[13.4, -2.5], [10.5, -2.2]] }, { 'man': 'e1', 'route': [[0.3, 1.5], [0.3, 12.5], [-5, 23]] }],
    # the card stops the shallow cross in the middle: it runs on to the far numbers
    'fix': [{ 'man': 'e0', 'route': [[2.7, 7.5], [14.5, 9.6], [29.5, 12]] }], 'videoUrl': 'https://youtu.be/mUdc5UxnnK0',
    'screen': { 'setup': '',
                'short': [ { 't': 'Stack to the wide side of the field', 'show': 'wide', 'lit': ['e2', 'e3'] },
                           { 't': 'Motion the solo receiver in', 'show': 'motion', 'man': 'e0', 'word': 'MOTION HIM IN', 'dx': 0, 'dy': -2.2, 'side': 1 },
                           { 't': 'Back of the stack comes inside with him', 'show': 'motion', 'man': 'e2', 'word': 'BOTH PLAYERS COME IN', 'dx': 0, 'dy': -2.6, 'side': -1 },
                           { 't': 'Tight end on a post', 'show': 'route', 'man': 'e1', 'word': 'POST', 'f': .75, 'dx': -1.4, 'dy': 0, 'side': -1 } ],
                'pair': 'Pairs with Stick Z Comeback out of Y Off Trips Stack.', 'key': 'e2',
                'turf': { 'call': [ { 'man': 'e2', 'word': 'CORNER', 'f': .85, 'dx': 1.2, 'dy': 0, 'side': 1 }, { 'man': 'e1', 'word': 'POST', 'f': .75, 'dx': -1.4, 'dy': 0, 'side': -1 },
                                    { 'man': 'e3', 'word': 'CLEAR OUT', 'f': .3, 'dx': 1.6, 'dy': 0, 'side': 1 }, { 'man': 'e0', 'word': 'SHALLOW CROSS', 'f': .5, 'dx': 0, 'dy': 1.4, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': '3 TO 4 YARDS OF TRAIL' }, 'r2': { 'on': 'e1', 'word': 'ONE ON ONE', 'side': -1, 'dy': 4 }, 'r3': { 'on': 'e0', 'word': 'GET SEPARATION', 'side': 1 } } } },
]

