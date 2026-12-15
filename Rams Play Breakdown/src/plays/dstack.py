# src/plays/dstack.py: the Shotgun Doubles Stack Close plays (card shotgun__doublesstackclose). Read by src/build-data.py.
# Same shape as Play Breakdown Test/src/plays/dstack.py. Reads from his breakdown (Wide Zone Offense/Rams Transcript 1.txt):
# HB Duo 00:03:59 to 00:05:05, Flood Seam 00:05:05 to 00:08:14, Mtn Return 00:45:18 to 00:49:07, Portland Y-Wheel 00:49:07
# to 00:53:05; his games (Rams WZ Transcript 2.txt) for the duo look and the Mtn Return calls.
# Card keys (keyed on the card before any flip, left to right): e0 the back of the stack (-12), e1 the front of the stack
# (-10), e2 the running back (right of the QB), e3 the tight end (5, close), e4 the solo receiver outside him (10).
# On the card the stack is on the LEFT (the short side on the left hash) and the tight end on the right (the wide side).
# HB Duo keys: e0 the back, k0 k1 the stack, k2 the tight end, k3 the solo receiver (all blocking).
# His words only (memory setup-means-the-setup). No em dashes.
PLAYS = [
  # Mtn Return: T1 00:45:18. "Come out with our kind of stack look here to the wide side of the field. Our tight end to the
  # short side." The card draws the stack on the left (the short side), so the play is mirrored (flip) to put it on the wide
  # side. Then "block our running back" and "take the outside receiver on the short side and put him on a post".
  { 'id': 'mtn-return', 'name': 'Mtn Return', 'formation': 'Doubles Stack Close', 'type': 'Pass Game', 'subtype': 'Man Beater', 'pillar': 'The Motion Series',
    'tags': ['vs-man', 'motion', 'stack'], 'slug': 'mtnreturn-shotgun-doublesstackclose', 'libFamily': 'Shotgun', 'libSet': 'Doubles Stack Close', 'runSide': None,
    'whenToUse': 'This is our go to man beater, and on the stack we have a super sharp breaking corner route and a really unique inside breaking stem back out route, and these two routes together are very, very good. I like to block the running back most of the time, especially if you think they are bringing pressure.',
    'reads': [
      { 'label': 'The Corner Route', 'at': ['e1'],
        'text': 'I like to look to the stack on the wide side of the field first. The corner route is a super sharp breaker, so it gets a ton of separation, and even against two man under with a safety over the top, we can pass this back and keep it away from that safety.' },
      { 'label': 'The Out Route', 'at': ['e0'],
        'text': 'From the back of the stack we also have the out route, where he breaks in, then breaks out. We get some really natural pick plays, and because he breaks in first, he gets a ton of separation as he breaks to the outside.' },
      { 'label': 'The Deep Post', 'at': ['e4'],
        'text': 'If they don\'t have anybody in the middle of the field, we have the deep post attacking the middle. He is going to be one on one, so as he breaks into the middle with 3 to 4 yards of separation, fire it in right there.' },
      { 'label': 'The Return Route', 'at': ['e3'],
        'text': 'Lastly for beating man coverage, we have the return route from the tight end that motions out. He breaks to the outside, then breaks back in with nice separation, so this play lets you scan all the way across the field.' },
      { 'label': 'The Checkdown', 'at': ['e2'],
        'text': 'Sometimes we leave the running back out, so he can be a safety valve and a quick release versus pressure, or a checkdown underneath if you are unsure if it is man or zone. Here they are not keeping anyone in the flat, so just check it down and get some easy yards.' } ],
    'adjustments': ['Stack to the wide side of the field', 'Tight end to the short side', 'Block the running back', 'Outside receiver on the short side on a post'],
    # the flip puts the stack on the wide side (right); the back blocks; the short side outside receiver (e4, now on the left)
    # goes up to 11 and breaks to the middle on a post (ops in card coordinates, the flip mirrors them)
    'adjustOps': [{ 'flip': True }, None, { 'man': 'e2', 'block': True }, { 'man': 'e4', 'route': [[0, 1.2], [0, 11], [-9, 20]] }],
    # the back of the stack's in then out breaks on the line on the card: up past the line first (routes go deep), in to 4, out
    'fix': [{ 'man': 'e0', 'route': [[1.2, 3], [2.4, 6], [-11, 6.4]] }], 'videoUrl': 'https://youtu.be/oxXkGnh_4Hc',
    'screen': { 'setup': '',
                'short': [ { 't': 'Stack to the wide side of the field', 'show': 'wide', 'lit': ['e0', 'e1'] },
                           { 't': 'Tight end to the short side', 'show': 'man', 'man': 'e3', 'word': 'SHORT SIDE' },
                           { 't': 'Block the running back', 'show': 'man', 'man': 'e2', 'word': 'BLOCK' },
                           { 't': 'Outside receiver on the short side on a post', 'show': 'route', 'man': 'e4', 'word': 'POST', 'f': .7, 'dx': -1.6, 'dy': 0, 'side': -1 } ],
                'pair': '', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'CORNER', 'f': .8, 'dx': 1.6, 'dy': 0, 'side': 1 }, { 'man': 'e0', 'word': 'OUT', 'f': .8, 'dx': 0, 'dy': -1.3, 'side': 1 },
                                    { 'man': 'e4', 'word': 'POST', 'f': .7, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e3', 'word': 'RETURN', 'f': .6, 'dx': 0, 'dy': 1.3, 'side': -1 } ] },
                'cam': { 'r5': 'wide' },
                'tags': { 'r1': { 'on': 'e1', 'word': 'SUPER SHARP BREAKER', 'dy': 3 }, 'r2': { 'on': 'e0', 'word': 'BREAKS TO THE OUTSIDE', 'dy': 2.5 },
                          'r3': { 'on': 'e4', 'word': 'ONE ON ONE', 'side': -1, 'dy': 3 }, 'r4': { 'on': 'e3', 'word': 'BREAK BACK IN', 'side': -1, 'dy': 2.5 },
                          'r5': { 'on': 'e2', 'word': 'EASY YARDS', 'side': -1, 'dy': 2.5 } } } },

  # Portland Y-Wheel: T1 00:49:07. "Come out with our tight end to the wide side of the field" (the card has him on the
  # right: no flip). "Against any coverage except cover three": the front of the stack on the short side on a corner out
  # (his board's drawing, notebook-art). "If they are running cover three ... instead of leaving this tight end on a wheel
  # against cover three, put him on a streak": its own setup item, drawn over the wheel, and staged on read 2 (reroute).
  { 'id': 'portland-y-wheel', 'name': 'Portland Y-Wheel', 'formation': 'Doubles Stack Close', 'type': 'Pass Game', 'subtype': 'Match Beater', 'pillar': 'Explosive Deep Shots',
    'tags': ['vs-match', 'vs-cover-4', 'vs-cover-3', 'vs-man', 'explosive', 'wheel'], 'slug': 'portlandywheel-shotgun-doublesstackclose', 'libFamily': 'Shotgun', 'libSet': 'Doubles Stack Close', 'runSide': None,
    'whenToUse': 'This is an excellent one play touchdown against match, really, really good, and the reason why is the wheel mixed with the Z post. Against Cover 3 we put the tight end on a streak instead of the wheel and bomb it, and against man we have the corner route and the option route, plus the running back as a checkdown.',
    'reads': [
      { 'label': 'The Z Post', 'at': ['e4'],
        'text': 'Against match, the two players on that side have a really hard time diagnosing who should take what. The tight end wheels up field and they switch responsibilities, and by the time one comes in to take the Z post he is breaking inside, so he gets 4, 5, 6 yards of separation.' },
      { 'label': 'Bomb Cover 3', 'at': ['e4'],
        'text': 'Against Cover 3, the tight end on a streak holds the deep blue defender in the middle of the field. The deep blue defender on the short side gets held down by the corner route, and now we can fire the post up over the top for a one play touchdown.' },
      { 'label': 'Split the Safeties', 'at': ['e4'],
        'text': 'It can also work against Cover 2, and if they have no vert hook you can split the safeties. Against Cover 2 man, when the post breaks with separation both safeties get pulled outside and the middle of the field is completely wide open, so drop it right there.' },
      { 'label': 'The Corner Route', 'at': ['e1'],
        'text': 'If they run any sort of man coverage, we have the corner route and the option route on the short side. The corner route breaks out, so against man we can go one on one with it and fire that up for a big pickup.' },
      { 'label': 'The Option Route', 'at': ['e0'],
        'text': 'Here they run man coverage, everyone is manned up and the corner route is taken away. But now our option route breaks to the inside, to the middle of the field, and we can fire that in.' },
      { 'label': 'The Checkdown', 'at': ['e2'],
        'text': 'If everything is covered deep, we have two checkdowns on this play, the running back in the flat and the option route, who just hooks up against zone. Here we go to the running back out in the flat, a really nice checkdown.' } ],
    'adjustments': ['Tight end to the wide side of the field', 'Front of the stack on the short side on a corner out', 'Against Cover 3: the tight end on a streak'],
    # his corner out (the board's drawing): up to about 10 and out to the corner at about 15. The Cover 3 streak is not an
    # op (the card keeps the wheel on every other read): it is drawn on the setup ('draw') and staged on read 2 (reroute)
    'adjustOps': [None, { 'man': 'e1', 'route': [[0.3, 1.2], [0.5, 11], [-12.5, 16.5]] }, None],
    # the back's flat ends on the line on the card: out to the flat past the line (routes go deep)
    'fix': [{ 'man': 'e2', 'route': [[5.4, 4.6], [9.4, 7.8], [18.3, 9]] }, { 'man': 'e0', 'opt': 'Curl_Dig', 'stem': 9 }], 'videoUrl': 'https://youtu.be/6-PJo4_P9UY',
    'screen': { 'setup': '',
                'short': [ { 't': 'Tight end to the wide side of the field', 'show': 'wide', 'lit': ['e3', 'e4'] },
                           { 't': 'Front of the stack on the short side on a corner out', 'show': 'route', 'man': 'e1', 'word': 'CORNER OUT', 'f': .8, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Against Cover 3: the tight end on a streak', 'show': 'route', 'man': 'e3', 'word': 'STREAK', 'f': .5, 'dx': 1.6, 'dy': 0, 'side': 1,
                             'draw': [[0, 0], [0, 1.5], [0, 32]] } ],
                'pair': '', 'key': 'e4',
                'turf': { 'call': [ { 'man': 'e4', 'word': 'Z POST', 'f': .8, 'dx': 1.6, 'dy': 0, 'side': 1 }, { 'man': 'e3', 'word': 'WHEEL', 'f': .6, 'dx': 1.6, 'dy': 0, 'side': 1 },
                                    { 'man': 'e1', 'word': 'CORNER OUT', 'f': .8, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'OPTION', 'f': 1, 'dx': -1.6, 'dy': 0, 'side': -1 } ] },
                'cam': { 'r6': 'wide' },
                'tags': { 'r1': { 'on': 'ring', 'word': 'THEY SWITCH' }, 'r2': { 'on': 'ring', 'word': 'HELD IN THE MIDDLE' },
                          'r3': { 'on': 'ring', 'word': 'SPLIT THE SAFETIES' }, 'r4': { 'on': 'e1', 'word': 'ONE ON ONE', 'side': -1, 'dy': 3 },
                          'r5': { 'on': 'e0', 'word': 'BREAKS TO THE INSIDE', 'dy': 2.5 }, 'r6': { 'on': 'e2', 'word': 'OUT IN THE FLAT', 'dy': 2.5 } } } },

  # HB Duo: T1 00:03:59. No setup in his duo clip; in his game (T2 46:47) he runs it out of the Portland look ("we can run
  # the ball out of this look"): the tight end to the wide side of the field, as drawn on the card.
  { 'id': 'hb-duo', 'name': 'HB Duo', 'formation': 'Doubles Stack Close', 'type': 'Run Game', 'subtype': 'Duo', 'pillar': 'Scheme Kings',
    'tags': ['run', 'downhill', 'double-teams'], 'slug': 'hbduo-shotgun-doublesstackclose', 'libFamily': 'Shotgun', 'libSet': 'Doubles Stack Close', 'runSide': 'R', 'bscheme': 'BTDuo',
    'whenToUse': 'The nice part about this run is just the downhill blocks right up the middle, and it comes out of the same look as Portland Y-Wheel, so when he sits in single high against our shotgun looks, we can run duo right at him.',
    'reads': [
      { 'label': 'Let the Double Teams Hit', 'at': ['e0'],
        'text': 'The way duo works is we are doubling the interior players, then working off the double teams and getting to the linebackers. It is somewhat quick hitting, but you actually do want to run with a little bit of patience and let these double teams hit.' },
      { 'label': 'Explode Up the Middle', 'at': ['e0'],
        'text': 'I like to read my blocking as it opens up in front of me, so double team here, and he is going to work up to the second level. Buy time, let him actually get there, read off those blocks and then explode up the middle of the field into the open.' } ],
    'adjustments': [], 'adjustOps': [], 'fix': [], 'videoUrl': 'https://youtu.be/PYyeF12Ya8c',
    'screen': { 'setup': '',
                'short': [ { 't': 'Tight end to the wide side of the field', 'show': 'wide', 'lit': ['k2', 'k3'] } ],
                'pair': '', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'DUO', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'RUN WITH PATIENCE' }, 'r2': { 'on': 'ring', 'word': 'EXPLODE UP THE MIDDLE' } } } },

  # Flood Seam: T1 00:05:05. "Come out [with the] tight end to the wide side of the field" (as on the card: no flip). "Take
  # your tight end, motion across the field and put him on a streak" (his board: the motion ends 10 yards over, inside the
  # stack). "Take our solo receiver ... the outside receiver on the wide side ... put him on a streak as well." "Take your
  # running back and put him on an out route to the same side that you motioned your tight end" (his board's drawing).
  # On the short side: the tight end's seam, the slot fade (the front of the stack) and the drag wheel (the back of the stack).
  { 'id': 'flood-seam', 'name': 'Flood Seam', 'formation': 'Doubles Stack Close', 'type': 'Pass Game', 'subtype': 'Zone Beater', 'pillar': 'Scheme Kings',
    'tags': ['vs-cover-3', 'vs-cover-2', 'vs-zone', 'motion', 'explosive'], 'slug': 'floodseam-shotgun-doublesstackclose', 'libFamily': 'Shotgun', 'libSet': 'Doubles Stack Close', 'runSide': None,
    'whenToUse': 'We motion the tight end across the field, and now we have three vertical routes all working, the slot fade, the streak and the tight end up the seam. It beats Cover 3 and it can also work versus Cover 2, and as long as you have time, the drag wheel and the running back in the flat are underneath.',
    'reads': [
      { 'label': 'The Seam', 'at': ['e3'],
        'text': 'Against Cover 3 the slot fade does a great job of holding the corner, and the streak holds the safety in the middle of the field. So the tight end we motioned over is just going to get wide open down the seam, the linebacker stays shallow, and you can just throw that up.' },
      { 'label': 'Read the Middle', 'at': ['e3'],
        'text': 'It can also work versus Cover 2, because the slot fade and the streak get vertical and pull those deep safeties out. If their linebackers in the middle of the field are not getting depth on that tight end, you can just fire that right down the middle of the field.' },
      { 'label': 'The Slot Fade', 'at': ['e1'],
        'text': 'Against Cover 2 the slot fade can also get open, because he gets up behind the flat defender and the safety on that side has to split the difference between the tight end seam and the slot fade. If he is open, drop it in along the sideline for a huge pickup.' },
      { 'label': 'The Drag Wheel', 'at': ['e0'],
        'text': 'The three vertical routes pull everyone back, and the drag wheel is going to drag and then wheel up, so he gets in behind these linebackers and there is a huge hole to drop the ball in over their heads. As long as you have time to let this route develop, it is such a great secondary read.' },
      { 'label': 'The Checkdown', 'at': ['e2'],
        'text': 'Against man coverage, or against zone where everybody is playing back and getting run off, the checkdown is the running back in the flat. Throw it to him and we pick up nine, ten yards underneath.' } ],
    'adjustments': ['Tight end to the wide side of the field', 'Motion the tight end across the field', 'Tight end on a streak', 'Solo receiver on a streak', 'Running back on an out route to the motion side'],
    # e3 motions across behind the line to the slot inside the stack (his board: 10 yards over), then a streak; e4 a streak
    # (the card has a fade to the corner); e2 out to the motion side (his board: up past the line, then out)
    'adjustOps': [None, { 'man': 'e3', 'mpath': [[2.5, -3.2], [-3, -3.2], [-5, -2.2]] }, { 'man': 'e3', 'route': [[0, 1.5], [0, 32]] },
                  { 'man': 'e4', 'route': [[0, 1.5], [0, 31]] }, { 'man': 'e2', 'route': [[1, 8.5], [-18.5, 9.5]] }],
    'fix': [{ 'man': 'e1', 'route': [[-1.6, 0.8], [-4, 2.4], [-6.4, 8], [-9.6, 18], [-11.6, 30]] }, { 'man': 'e0', 'route': [[0.3, 2], [0.5, 6.6], [9, 7], [11.4, 9.6], [12.4, 30]] }], 'videoUrl': 'https://youtu.be/XbS1mIDpN_E',
    'screen': { 'setup': '',
                'short': [ { 't': 'Tight end to the wide side of the field', 'show': 'wide', 'lit': ['e3', 'e4'] },
                           { 't': 'Motion the tight end across the field', 'show': 'motion', 'man': 'e3', 'word': 'MOTION' },
                           { 't': 'Tight end on a streak', 'show': 'route', 'man': 'e3', 'word': 'STREAK', 'f': .45, 'dx': 1.6, 'dy': 0, 'side': 1 },
                           { 't': 'Solo receiver on a streak', 'show': 'route', 'man': 'e4', 'word': 'STREAK', 'f': .45, 'dx': -1.6, 'dy': 0, 'side': -1 },
                           { 't': 'Running back on an out route to the motion side', 'show': 'route', 'man': 'e2', 'word': 'OUT', 'f': .8, 'dx': 0, 'dy': 1.3, 'side': -1 } ],
                'pair': '', 'key': 'e3',
                'turf': { 'call': [ { 'man': 'e3', 'word': 'SEAM', 'f': .45, 'dx': 1.6, 'dy': 0, 'side': 1 }, { 'man': 'e1', 'word': 'SLOT FADE', 'f': .7, 'dx': -1.6, 'dy': 0, 'side': -1 },
                                    { 'man': 'e4', 'word': 'STREAK', 'f': .45, 'dx': -1.6, 'dy': 0, 'side': -1 }, { 'man': 'e0', 'word': 'DRAG WHEEL', 'f': .5, 'dx': 1.6, 'dy': 0, 'side': 1 },
                                    { 'man': 'e2', 'word': 'OUT', 'f': .8, 'dx': 0, 'dy': 1.3, 'side': -1 } ] },
                'cam': { 'r5': 'wide' },
                'tags': { 'r1': { 'on': 'ring', 'word': 'LINEBACKER STAYS SHALLOW' }, 'r2': { 'on': 'ring', 'word': 'NOT GETTING DEPTH' },
                          'r3': { 'on': 'ring', 'word': 'SPLIT THE DIFFERENCE' }, 'r4': { 'on': 'e0', 'word': 'HUGE HOLE', 'dy': 2.5 },
                          'r5': { 'on': 'e2', 'word': 'CHECKDOWN', 'side': -1, 'dy': 2.5 } } } },
]
