# src/plays/bunch.py: the Shotgun Bunch TE plays (card shotgun__bunchte). Read by src/build-data.py. Same shape as
# Play Breakdown Test/src/plays/bunch.py. Staging: engine/staging-bunch.js.
# The card draws the bunch on the LEFT (the short side, the ball on the left hash): the inside man (x -6.7, off the line),
# the point man (x -8.7, on the line), the outside man (x -10.7, off the line); the tight end in line on the right (x 5);
# the back at x 2.9. Card keys (keyMen in engine/geo.js): route runners e0.. left to right, blockers k0.. left to right.
# His words only (memory setup-means-the-setup). Source: Wide Zone Offense/Rams Transcript 1.txt (T1, his breakdowns) and
# Rams WZ Transcript 2.txt (T2, the games). "Z lb" / "LB route" in T1 is the out route; "deep blue defender" is the deep
# zone player; "table route" is the running back's flat route (he also calls it "our flat route", T1 00:20:44).
PLAYS = [
  # ---- RPO ALERT BUBBLE (T1 00:32:22 to 00:34:52). Card: e0 the inside bunch man (the bubble), e1 the back (inside run to
  #      the left, the bunch side), k0 the outside man and k1 the point man (lead blocks for the bubble), k2 the tight end.
  #      Flipped (his note 2026-12-14): "come out with your bunch to the wide side of the field", so the bunch is on the right.
  { 'id': 'rpo-alert-bubble', 'name': 'RPO Alert Bubble', 'formation': 'Bunch TE', 'type': 'Run Game', 'subtype': 'RPO', 'pillar': 'Base',
    'tags': ['rpo', 'run', 'screen', 'red-zone'], 'slug': 'rpoalertbubble-shotgun-bunchte', 'libFamily': 'Shotgun', 'libSet': 'Bunch TE', 'runSide': 'L', 'bscheme': 'BTInsideZone',
    'whenToUse': 'This RPO is a really easy read. Everybody is condensed in the bunch and you basically have two options, so just keep your eyes on that bubble right at the snap, and if you have the numbers advantage, throw it every single time. If they stay out there, your eyes come off it and we hand it off on the inside run.',
    'reads': [
      { 'label': 'Numbers Advantage', 'at': ['e0', 'k0', 'k1'],
        'text': 'Outside the hash we have one, two, three and they only have two defenders, so we already have the numbers advantage pre snap. If no one jumps out after the snap, don\'t even think about it, just throw that bubble right away and we have two blockers on two defenders.' },
      { 'label': 'The Inside Run', 'at': ['e1'],
        'text': 'If it is one, two, three against one, two, three pre snap, it is even, so I am not thinking bubble. And if they stay out there after the snap, my eyes come off it right away, the double team comes off to take the middle linebacker and we have a huge gap to put our foot in the ground.' },
      { 'label': 'Eyes on the User', 'at': ['e1'],
        'text': 'Here we kind of have the numbers advantage pre snap, but the user is kind of creeping. So my eyes go on the user, and when I see him jump out there, my eyes come off the bubble and we hand this ball off up the field.' } ],
    'adjustments': ['Bunch to the wide side of the field'], 'adjustOps': [ { 'flip': True } ], 'fix': [], 'videoUrl': 'https://youtu.be/IeUIXr9H_eU',
    'screen': { 'setup': '', 'short': [ { 't': 'Bunch to the wide side of the field', 'show': 'wide', 'lit': ['e0', 'k0', 'k1'] } ],
                'pair': '', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'BUBBLE', 'f': 1, 'dx': -1.4, 'dy': -2.2, 'side': -1 }, { 'man': 'e1', 'word': 'INSIDE RUN', 'f': 1, 'dx': 1.4, 'dy': -1.6, 'side': 1 } ] },
                # r1 shows the count (his note 2026-12-14: "show that we have a 3-on-2 on the outside")
                'tags': { 'r1': { 'count': { 'o': ['e0', 'k0', 'k1'], 'd': ['Deep left third (bail)', 'Curl to flat right'] }, 'word': '3 ON 2' },
                          'r2': [ { 'on': 'ring', 'word': 'THEY STAY OUT THERE' }, { 'on': 'e1', 'word': 'A HUGE GAP' } ],
                          'r3': [ { 'on': 'ring', 'word': 'EYES ON THE USER' }, { 'on': 'e1', 'word': 'HAND IT OFF' } ] } } },

  # ---- Z OUT (T1 00:34:52 to 00:39:17). Card: e0 the outside bunch man (the inside seam: "this guy is going to go in and up
  #      the seam"), e1 the point man (the slot fade), e2 the inside man (the out route), e3 the back, e4 the tight end.
  #      His setup: bunch to the short side (the card's side, no flip), tight end on a streak, the back up and out to the bunch
  #      side (his board's custom route, notebook-art.json). The fix: the card breaks the out at 14; he says "about 15, 18
  #      yards" against zone and "like 18 to 20 yards" against man, so it breaks at 18.
  { 'id': 'z-out', 'name': 'Z Out', 'formation': 'Bunch TE', 'type': 'Pass Game', 'subtype': 'Zone Beater', 'pillar': 'Base',
    'tags': ['vs-cover-2', 'vs-cover-3', 'vs-cover-4', 'vs-man'], 'slug': 'zout-shotgun-bunchte', 'libFamily': 'Shotgun', 'libSet': 'Bunch TE', 'runSide': None,
    'whenToUse': 'Our key on this play is the bunch, with this unique inside stem route, a slot fade and an out route breaking underneath it. The tight end is really just there to pull guys back and hold the safeties in the middle of the field, and we can hit all three of those routes together, which makes it really, really difficult on the defense.',
    'reads': [
      { 'label': 'The Slot Fade', 'at': ['e1'],
        'text': 'Two deep safeties pre snap could be a Cover 2, so that is where we go to the slot fade. The safety has to stay in the middle of the field because of the seam route, and because the slot fade starts condensed and goes out, the corner never gets hands on him and he gets a free release up into that hole outside the safety.' },
      { 'label': 'The Out Route', 'at': ['e2'],
        'text': 'If the slot fade is not there, because it is Cover 3, Cover 4, or Cover 2 and he is covered, the slot fade and the inside breaking seam route pull all the deep blue defenders back. Then at about 15, 18 yards the out route comes right in behind them against zone, and you can just fire that in.' },
      { 'label': 'Versus Man', 'at': ['e2'],
        'text': 'This route also works against man. The slot fade and the streak are not the best options against man, but the out route breaks off at like 18 to 20 yards, and you can just fire that in as he breaks.' },
      { 'label': 'The Inside Seam', 'at': ['e0'],
        'text': 'Our third option goes in and up the seam. If at the snap we see the corner bailing to the deep third and the safety late rotating over, or playing too far over the tight end going up the opposite seam, we fire the seam ball right up the inside seam route.' },
      { 'label': 'The Tight End Seam', 'at': ['e4'],
        'text': 'We can also attack the other seam with the tight end. If the safety is over playing the inside seam and the linebacker is more inside, the tight end rolling up the seam is wide open, and you can go to him right there as well.' },
      { 'label': 'Checkdown Option', 'at': ['e3'],
        'text': 'If they are bringing a blitz or it is man coverage and you see quick pressure, or it is zone and everybody is dropping back, we have the running back on that out route coming across the field as our checkdown option. Fire it in, make a guy miss and turn it up the field.' } ],
    'adjustments': ['Bunch to the short side of the field', 'Tight end on a streak', 'Running back on an out route to the bunch side'],
    'adjustOps': [None, { 'man': 'e4', 'route': [[0, 1], [0, 45]] }, { 'man': 'e3', 'route': [[0.4, 1.2], [2.5, 8], [-19.5, 8.5]] }],
    # the slot fade (his note 2026-12-14): an outside release first, then it fades up toward the sideline and gets further out
    'fix': [{ 'man': 'e2', 'route': [[0, 0.5], [0, 20.2], [-12, 20.2]] }, { 'man': 'e1', 'route': [[-1.6, 0.8], [-4, 2.4], [-6.4, 8], [-9.6, 18], [-11.6, 30]] }], 'videoUrl': 'https://youtu.be/4rEG7Ut0D7k',
    'screen': { 'setup': '',
                'short': [ { 't': 'Bunch to the short side of the field', 'show': 'wide', 'lit': ['e0', 'e1', 'e2'] },
                           { 't': 'Tight end on a streak', 'show': 'route', 'man': 'e4', 'word': 'STREAK', 'f': .35, 'dx': 1.4, 'dy': 0, 'side': 1 },
                           { 't': 'Running back on an out route', 'show': 'route', 'man': 'e3', 'word': 'OUT ROUTE', 'f': .6, 'dx': 0, 'dy': 1.4, 'side': 1 } ],
                'pair': '', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'SLOT FADE', 'f': .6, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e2', 'word': 'OUT ROUTE', 'f': .9, 'dx': 0, 'dy': 1.4, 'side': 1 },
                                    { 'man': 'e0', 'word': 'INSIDE SEAM', 'f': .5, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e4', 'word': 'STREAK', 'f': .4, 'dx': 1.4, 'dy': 0, 'side': 1 } ],
                          'r2': [ { 'depth': 18, 'x0': -24, 'x1': -4, 'word': '15 TO 18 YARDS' } ], 'r3': [ { 'depth': 18, 'x0': -24, 'x1': -4, 'word': '18 TO 20 YARDS' } ] },
                'cam': { 'r6': 'wide' },
                'tags': { 'r1': { 'on': 'e1', 'word': 'FREE RELEASE', 'side': -1 }, 'r2': { 'def': 'Curl to flat left (creep)', 'word': 'RIGHT IN BEHIND THEM' },
                          'r3': { 'on': 'e2', 'word': 'AS HE BREAKS' }, 'r4': { 'on': 'ring', 'word': 'LATE ROTATING OVER' },
                          'r5': { 'on': 'ring', 'word': 'THE SAFETY IS OVERPLAYING' }, 'r6': { 'on': 'e3', 'word': 'MAKE A GUY MISS' } } } },

  # ---- MTN MID ZONE (T1 00:00:11 to 00:02:01). Card: e0 the inside bunch man (the motion out, then a release up the field),
  #      e1 the back (mid zone), k0 the outside man and k1 the point man (stalk blocks), k2 the tight end (in line).
  #      Flipped: he puts the bunch to the wide side (the card draws it on the left, the short side).
  { 'id': 'mtn-mid-zone', 'name': 'Mtn Mid Zone', 'formation': 'Bunch TE', 'type': 'Run Game', 'subtype': 'Inside Zone', 'pillar': 'Scheme Kings',
    'tags': ['run', 'inside-zone', 'motion'], 'slug': 'mtnmidzone-shotgun-bunchte', 'libFamily': 'Shotgun', 'libSet': 'Bunch TE', 'runSide': 'R', 'bscheme': 'BTInsideZone',
    'whenToUse': 'A lot of this offense is going to have motion, and with the run game the motion either helps disguise if it is run or pass, buys you people in the run game, or helps pull people out of the box. It is really nice to incorporate with the rest of our bunch tight end stuff, and a great way to run the ball.',
    'reads': [
      { 'label': 'Right Up the Gut', 'at': ['e1'],
        'text': 'We start in this bunch look, and once I motion this guy out, you are going to see players start to leave the box. The linebacker leaves and opens up the hole in the middle of the field, so all of a sudden there is just no one there, and with a pancake block we get 9 to 10 yards right up the gut.' },
      { 'label': 'Cut It Back', 'at': ['e1'],
        'text': 'Sometimes he just widens out a bit and we do not get everybody leaving the box, but we still get multiple safeties back pre snap. So hand it off, we get the double team, cut it back up, put our foot in the ground and pick up like 12 yards.' },
      { 'label': 'Second Level', 'at': ['e1', 'k1'],
        'text': 'We have an in-line tight end and the receivers are condensed, so they are involved in the run game as well. Motion that guy out and our receiver comes in and blocks the linebacker at the second level, so we can put our foot in the ground again and get up field for the big pickup.' } ],
    'adjustments': ['Bunch to the wide side of the field'],
    'adjustOps': [{ 'flip': True }],
    'fix': [], 'videoUrl': 'https://youtu.be/5XxmG0lmtiE',
    'screen': { 'setup': '',
                'short': [ { 't': 'Bunch to the wide side of the field', 'show': 'wide', 'lit': ['e0', 'k0', 'k1'] } ],
                'pair': '', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'MID ZONE', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'THE LINEBACKER LEAVES' }, 'r2': { 'on': 'ring', 'word': 'MULTIPLE SAFETIES BACK' }, 'r3': { 'on': 'ring', 'word': 'SECOND LEVEL' } } } },

  # ---- SLOT OPTION (T1 00:02:01 to 00:03:59). Card: e0 the outside bunch man (the post), e1 the point man (the option
  #      route: the little hitch, inside against man), e2 the inside man (the streak, his setup), e3 the back (the flat),
  #      k0 the tight end (the corner route, his setup). Flipped: the bunch to the wide side, the tight end on the short side.
  #      The fix: the card gives the option man only a 5 yard stem (the engine would run it on to 30 as a streak); he calls it
  #      "this little hitch", so it is a hitch that sits down at 5. The back's flat (the card's ends behind the line) gets 2
  #      yards past the line (routes go deep).
  { 'id': 'slot-option', 'name': 'Slot Option', 'formation': 'Bunch TE', 'type': 'Pass Game', 'subtype': 'Cover 3 Beater', 'pillar': 'Scheme Kings',
    'tags': ['vs-cover-3', 'shot', 'option-routes'], 'slug': 'slotoption-shotgun-bunchte', 'libFamily': 'Shotgun', 'libSet': 'Bunch TE', 'runSide': None,
    'whenToUse': 'This is just a really, really good Cover 3 beater. Cover 3 is the most common scheme you are going to face, so I always like to include one pure Cover 3 beater, and if people are playing in it, it is a way you can just bomb it really easily for big plays.',
    'reads': [
      { 'label': 'One Play Touchdown', 'at': ['e0'],
        'text': 'This is a classic Cover 3 beater. As we drop back, the streak holds the deep blue defender in the middle of the field and the corner route pulls down the deep blue defender on the short side, so now we can just bomb the post up over the top and let it fly one on one.' },
      { 'label': 'The Little Hitch', 'at': ['e1'],
        'text': 'If it is not open down the field, we have this little hitch, and against zone he is going to sit down, so it is a really good checkdown.' },
      { 'label': 'The Option Route', 'at': ['e1'],
        'text': 'The nice thing is he is on an option route, so against man he will actually option to the inside and get nice separation as well.' },
      { 'label': 'The Running Back', 'at': ['e3'],
        'text': 'We also have the running back in the flat, and along with the hitch, he is our go to checkdown.' } ],
    'adjustments': ['Bunch to the wide side of the field', 'Tight end on the short side on a corner out', 'Inside player on the bunch side on a streak'],
    'adjustOps': [{ 'flip': True }, { 'man': 'k0', 'route': [[0, 1], [0, 11], [7, 18.5]] }, { 'man': 'e2', 'route': [[0, 1], [0, 45]] }],
    'fix': [{ 'man': 'e1', 'route': [[0, 6], [0.4, 5.2]] }, { 'man': 'e3', 'route': [[3, 3], [9, 6.5], [14.5, 8]] }, { 'man': 'e0', 'route': [[0, 1], [0, 17.2], [20, 31.5]] }], 'videoUrl': 'https://youtu.be/pORunMzCIVY',
    'screen': { 'setup': '',
                'short': [ { 't': 'Bunch to the wide side of the field', 'show': 'wide', 'lit': ['e0', 'e1', 'e2'] },
                           { 't': 'Tight end on a corner out', 'show': 'route', 'man': 'k0', 'word': 'CORNER OUT', 'f': .8, 'dx': -1.4, 'dy': 0, 'side': -1 },
                           { 't': 'Inside player on a streak', 'show': 'route', 'man': 'e2', 'word': 'STREAK', 'f': .35, 'dx': -1.4, 'dy': 0, 'side': -1 } ],
                'pair': '', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'POST', 'f': .8, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e2', 'word': 'STREAK', 'f': .45, 'dx': 1.4, 'dy': 0, 'side': 1 },
                                    { 'man': 'k0', 'word': 'CORNER ROUTE', 'f': .8, 'dx': -1.4, 'dy': 0, 'side': -1 }, { 'man': 'e1', 'word': 'OPTION ROUTE', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'UP OVER THE TOP' }, 'r2': { 'on': 'e1', 'word': 'SIT DOWN', 'dy': 2 },
                          'r3': { 'on': 'e1', 'word': 'OPTION TO THE INSIDE', 'side': -1, 'dy': 2 }, 'r4': { 'on': 'e3', 'word': 'IN THE FLAT', 'side': -1, 'dy': 2 } } } },

  # ---- MTN RETURN FLOOD STICK (T1 00:18:20 to 00:24:22; game one T2 "a play that works versus man and zone"). Card: e0 the
  #      outside bunch man (the quick out), e1 the point man (the streak, his setup and his board's custom route), e2 the
  #      inside man (motion out, motion back in, then the motion route: in, then breaks out), e3 the back (the flat route,
  #      to the right), e4 the tight end (the option route, Hitch_Out). The bunch on the short side: the card's own side.
  { 'id': 'mtn-return-flood-stick', 'name': 'Mtn Return Flood Stick', 'formation': 'Bunch TE', 'type': 'Pass Game', 'subtype': 'Man or Zone', 'pillar': 'Scheme Kings',
    'tags': ['vs-man', 'vs-zone', 'motion', 'option-routes', 'flood'], 'slug': 'mtnreturnfloodstick-shotgun-bunchte', 'libFamily': 'Shotgun', 'libSet': 'Bunch TE', 'runSide': None,
    'whenToUse': 'This is a play call that works really well versus man or zone, so you do not have to guess right what he is in. On the bunch side it is basically flood, where we read the flat defender, and on the other side we have the running back\'s flat route and an option route from our tight end.',
    'reads': [
      { 'label': 'The Quick Out', 'at': ['e0'],
        'text': 'We focus on the bunch side first, so we are just reading, where is the flat defender, where is the coverage, what are they doing? If they are in off coverage we can throw this quick out, and if it is man coverage it can get open versus man as well.' },
      { 'label': 'The Motion Route', 'at': ['e2'],
        'text': 'He motions out, then motions back in, so against man he gets a free release, and against zone he is basically running a corner route and we read the flat defender. If the flat plays down, he gets up over the top and we drop it in right there, and against man he goes in and breaks out, so we can take the quick out or wait for that motion route to cut back to the outside.' },
      { 'label': 'The Option Route', 'at': ['e4'],
        'text': 'Our tight end is on an option route, so he sits down against zone, but against man he breaks out from his man with 2 to 3 yards of separation, so drop that in right there and pick up the first down.' },
      { 'label': 'The Flat Route', 'at': ['e3'],
        'text': 'If they are in off zone and everyone is playing back, throw it to the running back. Or in a heavy blitzing zero man look, that linebacker has to get out of the box and actually get to the running back in time, and when he gets caught inside we pick up like 15 to 20 yards.' } ],
    'adjustments': ['Bunch to the short side of the field', 'Inside point player on a streak'],
    'adjustOps': [None, { 'man': 'e1', 'route': [[0, 0.5], [-0.5, 20]] }],
    'fix': [{ 'man': 'e2', 'route': [[2.8, 2.8], [3.4, 14.5], [-5, 24]] }, { 'man': 'e4', 'opt': 'Hitch_Out', 'stem': 11 }], 'videoUrl': 'https://youtu.be/y4a6ZWn0ySY',
    'screen': { 'setup': '',
                'short': [ { 't': 'Bunch to the short side of the field', 'show': 'wide', 'lit': ['e0', 'e1', 'e2'] },
                           { 't': 'Inside point player on a streak', 'show': 'route', 'man': 'e1', 'word': 'STREAK', 'f': .35, 'dx': 1.4, 'dy': 0, 'side': 1 } ],
                'pair': '', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'QUICK OUT', 'f': 1, 'dx': 0, 'dy': 1.4, 'side': -1 }, { 'man': 'e2', 'word': 'MOTION ROUTE', 'f': .9, 'dx': 0, 'dy': 1.4, 'side': 1 },
                                    { 'man': 'e1', 'word': 'STREAK', 'f': .4, 'dx': 1.4, 'dy': 0, 'side': 1 }, { 'man': 'e4', 'word': 'OPTION ROUTE', 'f': 1, 'dx': 1.4, 'dy': .6, 'side': 1 },
                                    { 'man': 'e3', 'word': 'FLAT ROUTE', 'f': .8, 'dx': 0, 'dy': -1.4, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'IN OFF COVERAGE' }, 'r2': { 'on': 'ring', 'word': 'THE FLAT PLAYS DOWN' },
                          'r3': { 'on': 'e4', 'word': 'BREAKS TO THE OUTSIDE', 'dy': 2 }, 'r4': { 'on': 'ring', 'word': 'CAUGHT INSIDE' } } } },
]
