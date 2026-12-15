# src/plays/uc.py: the under center plays (cards singleback__tripsclose and singleback__trips). Read by src/build-data.py.
# His breakdowns: Wide Zone Offense/Rams Transcript 1.txt (Mtn Insert Zone Wk 00:24:22, HB Stretch 00:26:30, Cheat PA Boot
# Lt Flat 00:28:40, Mtn Slot Option 00:14:37); his games: Rams WZ Transcript 2.txt. His words only (memory setup-means-the-setup).
# The cards draw the trips on the LEFT and the tight end on the right. The ball is on the left hash (the wide side on the
# right), so "trips to the wide side" is a flip (the first op); Cheat PA Boot Lt Flat has the trips to the short side: no flip.
PLAYS = [
  # Mtn Insert Zone Wk: 00:24:22 to 00:26:30. Keys on this card: e0 the running back (the only route), k0 the outside
  # receiver, k1 the middle slot (the auto motion: insert behind the tight end and the tackle, away from the trip side),
  # k2 the inside receiver, k3 the tight end. Flipped: the trips on the right, the insert on the left, the zone runs right.
  { 'id': 'mtn-insert-zone-wk', 'name': 'Mtn Insert Zone Wk', 'formation': 'Trips Close', 'type': 'Run Game', 'subtype': 'Inside Zone', 'pillar': 'Base',
    'tags': ['run', 'inside-zone', 'motion', 'cutback'], 'slug': 'mtninsertzonewk-singleback-tripsclose', 'libFamily': 'Singleback', 'libSet': 'Trips Close', 'runSide': 'R', 'bscheme': 'BTInsideZone',
    'whenToUse': 'At the snap your middle slot comes down to insert in behind the tight end and the tackle, and we run inside zone opposite of the motion side, back to the original trip side. You can line the trips up to either side, and the motion either gets a guy to follow or the user stepping that way, so it brings you another blocker in the box.',
    'reads': [
      { 'label': 'Look for the Hole', 'at': ['e0'],
        'text': 'We are running inside zone away from the motion, so aim between the guard and the tackle and just look for the hole. The guard is getting to the second level, so put your foot in the ground, get downhill, make a guy miss in the hole and take it to the house.' },
      { 'label': 'The Cutback', 'at': ['e0'],
        'text': 'Because we bring him over to insert, he can block the end, and that lets our tight end get to the second level and grab a linebacker on the backside, which limits the flow when we run inside zone away. We still aim for the same hole, but if you see a nice cutback, take it, put your foot in the ground and get downhill.' },
      { 'label': 'The User Steps Down', 'at': ['e0'],
        'text': 'If the user steps down to the motion side, even just holding for half a second, we get the double team on the D tackle. That lets our guard peel off the double team and pick him up, and now we are out into the hole one on one with the safety.' } ],
    'adjustments': ['Trips to the short side or wide side'],
    # either side works (his words); we show it with the trips to the wide side: the card has them on the left, so flip it
    'adjustOps': [ { 'flip': True } ], 'fix': [], 'videoUrl': 'https://youtu.be/RkLGMKv5oI8',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the short side or wide side', 'show': 'wide', 'lit': ['k0', 'k1', 'k2'] } ],
                'pair': 'Pairs with Mtn Slot Option, the same motion, and Cheat PA Boot Lt Flat, which looks really similar, but instead of him stopping he peels back out the other way.', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'INSIDE ZONE', 'f': 1, 'dx': 1.4, 'dy': .4, 'side': 1 } ] },
                'tags': { 'r1': { 'on': 'e0', 'word': 'LOOK FOR THE HOLE', 'side': 1 },
                          'r2': [ { 'on': 'k3', 'word': 'GRAB A LINEBACKER' }, { 'on': 'e0', 'word': 'GET DOWNHILL', 'side': -1 } ],
                          'r3': { 'on': 'ring', 'word': 'THE USER STEPS DOWN' } } } },

  # HB Stretch: 00:26:30 to 00:28:40. Keys: e0 the running back, k0 k1 k2 the trips, k3 the tight end. Flipped: the trips
  # to the wide side (right), the stretch to the tight end side (left): "the tight end kicks out this edge defender", "the
  # back heel of the left tackle" (and his game: "overloading the trip side, we have to stretch, dialed up left").
  { 'id': 'hb-stretch', 'name': 'HB Stretch', 'formation': 'Trips Close', 'type': 'Run Game', 'subtype': 'Outside Zone', 'pillar': 'Base',
    'tags': ['run', 'outside-zone', 'cutback'], 'slug': 'hbstretch-singleback-tripsclose', 'libFamily': 'Singleback', 'libSet': 'Trips Close', 'runSide': 'L', 'bscheme': 'BTOutsideZone',
    'whenToUse': 'The great thing with this run is our ability to run it to either side, to the tight end side or flipped to our trip side, so we just count the blockers, take it wherever we have the numbers advantage and get up field.',
    'reads': [
      { 'label': 'Numbers Advantage', 'at': ['e0'],
        'text': 'I like to just take the center and split this field in half, count our blockers on each side, and see where we have the numbers advantage. When they only have really two guys in the box and a safety and a corner to one side, I like our numbers there, and you can flip it to the trip side as well.' },
      { 'label': 'Get the Edge', 'at': ['e0'],
        'text': 'Here we are able to get the edge, so we seal everyone inside, turn it to the outside and get up field for like a 40 yard pickup. When the edge is there, you can bounce that.' },
      { 'label': 'Aim for the Back Heel', 'at': ['e0'],
        'text': 'I like to aim for the back heel of the tackle you are running to, then read it, because you do not always want to bounce it. The tight end kicks out the edge defender, so we do not bounce it around him, and the guard and tackle double team and peel to the second level for a really nice gap, one on one with a safety.' },
      { 'label': 'Cut It Back', 'at': ['e0'],
        'text': 'If they over pursue to the outside and the user really overplays to this side, what we want to do is put our foot in the ground and cut this back. He overplays, we cut it back, and we pick up like 9 to 10 yards.' } ],
    'adjustments': ['Trips to the wide side of the field'],
    'adjustOps': [ { 'flip': True } ], 'fix': [], 'videoUrl': 'https://youtu.be/ldqLIuocdY4',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the wide side of the field', 'show': 'wide', 'lit': ['k0', 'k1', 'k2'] } ],
                'pair': '', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'STRETCH', 'f': 1, 'dx': -1.4, 'dy': .4, 'side': -1 } ] },
                'tags': { 'r1': { 'on': 'ring', 'word': 'TWO GUYS IN THE BOX' }, 'r2': { 'on': 'e0', 'word': 'GET THE EDGE', 'side': -1 },
                          'r3': [ { 'on': 'e0', 'word': 'AIM FOR THE BACK HEEL', 'side': 1 }, { 'on': 'k3', 'word': 'KICKS OUT THE EDGE', 'side': -1 } ],
                          'r4': [ { 'on': 'ring', 'word': 'HE OVERPLAYS' }, { 'on': 'e0', 'word': 'CUT IT BACK', 'side': 1 } ] } } },

  # Cheat PA Boot Lt Flat: 00:28:40 to 00:32:22. Keys on this card: e0 the outside receiver (the corner: stems inside, then
  # breaks to the corner), e1 the middle player (the cheat motion: in behind the tight end like the insert, then peels back
  # out to the flat), e2 the tight end (his trail route), k0 the inside player (blocking on the card: his streak), k1 the
  # running back (the play action). The trips are on the left on the card: the short side, as he sets it up. No flip.
  { 'id': 'cheat-pa-boot-lt-flat', 'name': 'Cheat PA Boot Lt Flat', 'formation': 'Trips', 'type': 'Pass Game', 'subtype': 'Play Action', 'pillar': 'Base',
    'tags': ['play-action', 'boot', 'motion', 'vs-cover-2', 'vs-cover-3'], 'slug': 'cheatpabootltflat-singleback-trips', 'libFamily': 'Singleback', 'libSet': 'Trips', 'runSide': None,
    'whenToUse': 'It kind of looks like our insert play, but instead of him stopping he peels back out the other way, and we run a play action and boot back out. The streak is our clear out route, our go to route is the outside receiver on the corner route, and we have the trail route and the flat behind it.',
    'reads': [
      { 'label': 'The Corner Route', 'at': ['e0'],
        'text': 'Our go to route is the outside receiver on a corner route, where he stems inside, then breaks to the corner. All we want to do is wait long enough for the streak, because even against Cover 3 the streak pulls that deep defender back, and now we can throw that corner route up over the top.' },
      { 'label': 'Against Cover 2', 'at': ['e0'],
        'text': 'This is even better against Cover 2, because the deep half has to take that streak. And because the corner route stems inside first, he avoids the jam from the Cover 2 corner and gets up over the top of him, so unless he is sinking like 25 yards, you can just drop it in along the sideline.' },
      { 'label': 'The Trail Route', 'at': ['e2'],
        'text': 'After the play action, if we get everybody biting down, the user and the linebackers, we have a big hole in the middle. That is where I like to throw that trail route over the middle of the field.' },
      { 'label': 'The Checkdown', 'at': ['e1'],
        'text': 'After the roll out, if we are getting crazy pressure, or they are in zone and everybody is dropping deep underneath our vertical routes, we can check it down to that cheat motion player as he shoots back out into the flat.' } ],
    'adjustments': ['Trips to the short side of the field', 'Inside player on the trip side on a streak', 'Tight end on a trail route'],
    # the streak (the game's Streak hot route), the trail (the game's Y-Trail, over the middle toward the boot side, run on along
    # its own angle to about 16: routes go deep)
    'adjustOps': [ None, { 'man': 'k0', 'route': [[0, 1], [0, 45]] }, { 'man': 'e2', 'route': [[2.6, 1.5], [-12, 16.1]] } ],
    # the card's flat stays behind the line: it gets past it (routes go deep)
    'fix': [ { 'man': 'e1', 'route': [[-0.5, 0.2], [-3, 1], [-12, 3.6], [-21, 5.6]] } ], 'videoUrl': 'https://youtu.be/GGtaZWGxSKc',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the short side of the field', 'show': 'wide', 'lit': ['e0', 'e1', 'k0'] },
                           { 't': 'Inside player on the trip side on a streak', 'show': 'route', 'man': 'k0', 'word': 'STREAK', 'f': .3, 'dx': 1.4, 'dy': 0, 'side': 1 },
                           { 't': 'Tight end on a trail route', 'show': 'route', 'man': 'e2', 'word': 'TRAIL ROUTE', 'f': .8, 'dx': 1.2, 'dy': 0, 'side': 1 } ],
                'pair': 'Pairs with Mtn Insert Zone Wk, because it looks really similar, but instead of him stopping he peels back out the other way.', 'key': 'e0',
                'turf': { 'call': [ { 'man': 'e0', 'word': 'CORNER', 'f': .85, 'dx': 1.2, 'dy': 0, 'side': 1 }, { 'man': 'k0', 'word': 'STREAK', 'f': .3, 'dx': 1.4, 'dy': 0, 'side': 1 },
                                    { 'man': 'e2', 'word': 'TRAIL ROUTE', 'f': .8, 'dx': 1.2, 'dy': 0, 'side': 1 }, { 'man': 'e1', 'word': 'FLAT', 'f': 1, 'dx': 0, 'dy': 1.4, 'side': -1 } ] },
                'tags': { 'r1': [ { 'on': 'ring', 'word': 'PULL THAT GUY BACK' }, { 'on': 'e0', 'word': 'UP OVER THE TOP', 'side': -1 } ],
                          # the jam is on the outside receiver's corner route (his note 2026-12-14), not the streak
                          'r2': { 'on': 'e0', 'word': 'AVOID THE JAM', 'side': -1 },
                          'r3': [ { 'on': 'ring', 'word': 'BITING DOWN' }, { 'on': 'e2', 'word': 'BIG HOLE IN THE MIDDLE' } ], 'r4': { 'on': 'e1', 'word': 'CHECK IT DOWN', 'side': -1 } } } },

  # ---------------- Scheme Kings (site only) ----------------
  # Mtn Slot Option: 00:14:37 to 00:18:20. Keys on this card: e0 the outside receiver (his post), e1 the middle slot (the
  # insert motion, the option route: Hitch_In_Out, out is the main branch, in is branch 0), e2 the inside receiver (the speed
  # out: stems inside, breaks outside), e3 the running back (the swing), e4 the tight end (out and up: breaks out, then back
  # in). Flipped: the trips on the right, the insert and the tight end on the left.
  { 'id': 'mtn-slot-option', 'name': 'Mtn Slot Option', 'formation': 'Trips Close', 'type': 'Pass Game', 'subtype': 'Option Route', 'pillar': 'Scheme Kings',
    'tags': ['option-routes', 'motion', 'vs-man', 'red-zone'], 'slug': 'mtnslotoption-singleback-tripsclose', 'libFamily': 'Singleback', 'libSet': 'Trips Close', 'runSide': None,
    'whenToUse': 'The same motion as Mtn Insert Zone Wk, but now he is on an option route, and you know I love option routes, they are great versus man and give you little checkdowns versus zone. In the red zone they cannot press him, and the out and up, the speed out and the swing pass give us more really good options.',
    'reads': [
      { 'label': 'Break Inside', 'at': ['e1'],
        'text': 'That option route is the first place I like to look. Against man he gets upfield and can go inside or outside, and here he breaks inside with 2 to 3 yards of separation, so nice and easy, fire that in.' },
      { 'label': 'Free Release', 'at': ['e1'],
        'text': 'In the red zone a lot of people like to play press across the board, but because we motion him in behind into the insert spot, they cannot press him. He gets a free release off the ball, breaks outside with 2 to 3 yards of separation, and we throw it in for the score.' },
      { 'label': 'Check Up', 'at': ['e1'],
        'text': 'If they run zone and everybody drops back, he is not going to run inside or out, he is just going to check up and sit down. Drop that in for the easy first down.' },
      { 'label': 'The Out and Up', 'at': ['e4'],
        'text': 'I really like this tight end out and up, where he breaks out and then breaks back in. If you get this guy in an outside shade he has no shot, and it works really well against Cover 2 man as well, because they widen out and leave the middle of the field open, so you can just fire that in right there.' },
      { 'label': 'The Speed Out', 'at': ['e2'],
        'text': 'Then we have this kind of unique speed out route, where he stems inside, then breaks to the outside, and this route does very, very good. Here he is one on one with the safety and breaks outside for five yards of separation, so fire that in and walk into the end zone.' },
      { 'label': 'The Swing Pass', 'at': ['e3'],
        'text': 'If it is a man blitz we block our running back, but if they are in zone and we did not block him because we did not think it was a blitz, the running back is another checkdown option for us on the swing pass. Check it down, make a guy miss and pick up the first down.' } ],
    'adjustments': ['Trips to the wide side of the field', 'Outside receiver on the trip side on a post', 'Bringing a blitz? Block your running back'],
    # the post: up 12, then in toward the middle (card frame, the receiver on the left: in is +x; the flip mirrors it)
    'adjustOps': [ { 'flip': True }, { 'man': 'e0', 'route': [[0, 1], [0, 12], [6.5, 23]] }, None ], 'fix': [], 'videoUrl': 'https://youtu.be/tVw3ntKS0ig',
    'screen': { 'setup': '',
                'short': [ { 't': 'Trips to the wide side of the field', 'show': 'wide', 'lit': ['e0', 'e1', 'e2'] },
                           { 't': 'Outside receiver on the trip side on a post', 'show': 'route', 'man': 'e0', 'word': 'POST', 'f': .6, 'dx': 1.4, 'dy': 0, 'side': 1 },
                           { 't': 'Bringing a blitz? Block your running back', 'show': 'man', 'man': 'e3', 'word': 'BLOCK YOUR RUNNING BACK', 'dx': 0, 'dy': -2.2, 'side': 1 } ],
                'pair': 'Pairs with Mtn Insert Zone Wk, the same motion, so these plays play off each other.', 'key': 'e1',
                'turf': { 'call': [ { 'man': 'e1', 'word': 'OPTION ROUTE', 'f': .6, 'dx': 1.2, 'dy': 0, 'side': 1 }, { 'man': 'e4', 'word': 'OUT AND UP', 'f': .8, 'dx': -1.2, 'dy': 0, 'side': -1 },
                                    { 'man': 'e2', 'word': 'SPEED OUT', 'f': 1, 'dx': 1.2, 'dy': 0, 'side': 1 }, { 'man': 'e3', 'word': 'SWING', 'f': 1, 'dx': -1.2, 'dy': 0, 'side': -1 } ] },
                'tags': { 'r1': { 'on': 'e1', 'word': 'BREAK INSIDE', 'side': 1 }, 'r2': { 'on': 'e1', 'word': 'FREE RELEASE', 'side': -1 }, 'r3': { 'on': 'e1', 'word': 'CHECK UP', 'side': -1 },
                          'r4': { 'on': 'ring', 'word': 'OUTSIDE SHADE' }, 'r5': { 'on': 'e2', 'word': 'BREAK OUTSIDE', 'side': 1 }, 'r6': { 'on': 'e3', 'word': 'THE SWING PASS', 'side': -1 } } } },
]
