# Builds data.js for the Rams Play Breakdown page (2026-12-13): the Rams Wide Zone offense, Madden 27, the Rams book.
# A copy of Play Breakdown Test/src/build-data.py (the Phenom Offense) switched to Madden: cards, formations and blocking
# from scheme-database/madden, read only. The plays live in src/plays/<group>.py, one file per formation group.
# Reads and setups: his breakdowns, Wide Zone Offense/Rams Transcript 1.txt (all 18 plays); the games, Rams WZ Transcript 2.txt.
# His board (the Scheme Notebook, Wide Zone Rams PB): Base Offense, Motion, Explosive Shots, Scheme Kings.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(os.path.join(HERE, '..'))
DB = os.path.abspath(os.path.join(OUT, '../scheme-database/madden'))
sl = lambda t: re.sub(r'[^a-z0-9]+', '', str(t or '').lower())

# the plays live one file per formation group: src/plays/<group>.py, each a PLAYS list. Card art from
# scheme-database/madden/cards/<card>.json, read only (a group can span two card files: under center = Trips Close + Trips).
GROUPS = [('uc', ['singleback__tripsclose', 'singleback__trips']), ('bunch', ['shotgun__bunchte']),
          ('dstack', ['shotgun__doublesstackclose']), ('yoff', ['shotgun__yofftrioclose'])]
PLAYS = []
for g, cardfs in GROUPS:
    f = os.path.join(HERE, 'plays', g + '.py')
    if not os.path.exists(f): continue
    ns = {}; exec(open(f, encoding='utf-8').read(), ns)
    card = {}
    for cf in cardfs: card.update(json.load(open(DB + '/cards/' + cf + '.json', encoding='utf-8')))
    for p in ns['PLAYS']: p['geo'] = card.get(p['slug']); p['group'] = g; PLAYS.append(p)
FORMS = json.load(open(DB + '/formations.json', encoding='utf-8'))
D = {'key': 'rams', 'name': 'Rams Wide Zone', 'series': 'The Rams Wide Zone', 'tagline': 'The Los Angeles Rams, the Rams book.',
     'c1': '#003594', 'c3': '#FFA300', 'logo': 'rams', 'book': 'Rams', 'coach': 'Sean McVay', 'game': 'Madden 27',
     # his board (Scheme Notebook, Wide Zone Rams PB, 2026-12-13), the section names from his own words: "our base offense",
     # "motion mesh rail, which is part of our motion series" (game 1), "one play touchdown" (his shots); Scheme Kings = the site only nine
     'sets': [ {'key': 'Base', 'name': 'Base Offense', 'plays': ['hb-stretch', 'mtn-insert-zone-wk', 'cheat-pa-boot-lt-flat', 'rpo-alert-bubble', 'z-out']},
               {'key': 'MTN', 'name': 'The Motion Series', 'plays': ['mtn-mesh-rail', 'mtn-return']},
               {'key': 'EXP', 'name': 'Explosive Deep Shots', 'plays': ['portland-y-wheel', 'mtn-y-corner-z-choice']},
               {'key': 'SK', 'name': 'Scheme Kings', 'plays': ['mtn-mid-zone', 'slot-option', 'mtn-return-flood-stick', 'hb-duo', 'flood-seam', 'mtn-inside-zone', 'mtn-rpo-alert-swing', 'mtn-mesh-z-rail', 'mtn-slot-option']} ],
     'formations': [], 'plays': PLAYS,
     'film': {'body': '#003594', 'trim': '#FFA300', 'ink': '#FFFFFF', 'look': {'word': '#FFD100', 'stroke': '#141414', 'ring': '#FFD100', 'los': '#E4E1DC'}},
     'sheet': None,
     'FORMS': {k: v for k, v in FORMS.items() if k in [c for _, cs in GROUPS for c in cs]},
     'BLK': json.load(open(DB + '/blocking.json', encoding='utf-8'))}
ORDER0 = [i for st in D['sets'] for i in st['plays']]
# THE INSTALL WORDS (2026-12-13): each section's eyebrow, line (what it is and how its plays work together, in his voice)
# and three checks (what the DEFENSE starts doing when it is working). Drafted from his transcripts, his to change.
WORDS = {
  'Base': ('start with the run',
           'With this scheme I wanted to give a good mix, a lot of shotgun but some really nice under center runs as well, so we start with the run, Stretch to either side of the field and the insert zone away from the motion. Then the play action boots back out off a motion that looks just like the insert, the RPO bubble gets thrown every single time we have the numbers advantage, and Z Out pulls everyone back so the out route comes right in behind them.',
           ['They overplay the stretch to the outside, and we put our foot in the ground and cut it back',
            'The user steps down to the motion side, and the insert zone runs away from it',
            'Everybody bites down on the play action, and there is a big hole in the middle for the trail route']),
  'MTN': ('motion all around the field',
          'This whole scheme is kind of built around motion, guys coming all around the field causing confusion, trying to get guys to leave where they are supposed to be and opening up holes for us to attack. Mtn Mesh Rail brings the auto motion all the way across the field and wheels him up the sideline, and Mtn Return motions the tight end out and back in on our go to man beater.',
          ['The user leaves the middle of the field to take the wheel, and the post breaks in behind him',
           'They bring a man blitz and everyone gets caught inside on the crossers, and the running back wheels up the field wide open',
           'They are in man, and the corner out off the stack gets a ton of separation']),
  'EXP': ('bomb it up over the top',
          'These are our shots, where you can just bomb it for a one play touchdown. Portland Y-Wheel is our big match beater, because the wheel mixed with the Z post leaves the two players on that side not knowing who should take what, and with the tight end on a streak instead of the wheel it is a Cover 3 bomb too. Mtn Y-Corner Z-Choice stems the tight end deeper on his motion so he turns basically into a seam route, and the slot fade and the streak pull everyone out of his way.',
          ['Against match they switch responsibilities on the wheel, and the Z post is wide open',
           'The deep blue defender is held in the middle by the streak, and we bomb it over the top',
           'The linebacker stays shallow with the safeties back, and the seam drops in behind him']),
  'SK': ('only on the site',
         'These are the nine plays you only get on the site. Mtn Mid Zone and Mtn Inside Zone use the motion to pull players out of the box, HB Duo works off its double teams, the RPO swing and Mtn Mesh Z Rail run the exact same motion, and Slot Option is our one pure Cover 3 beater. Flood Seam runs three vertical routes at Cover 3 and Cover 2, Mtn Slot Option\'s option route is great against man with a little checkdown against zone, and Mtn Return Flood Stick works against man or zone.',
         ['The motion pulls a linebacker out of the box, and there is just no one in the middle of the field for the run',
          'They jump out on the bubble and we hand it off behind them, or they stay inside and we throw it',
          'They play man, and the option routes break away for 2 to 3 yards of separation']),
}
for i, st in enumerate(D['sets']):
    e, l, c = WORDS[st['key']]; st.update({'eyebrow': e, 'line': l, 'game': {'n': i + 1, 'checks': c}})
# the five looks (one plain paragraph each, his rule), in the order the install meets them
FORMW = [
  ('Trips Close', 'We are under center with the trips close and the tight end in line, so we run Stretch to either side, count the blockers and go where we have the numbers. Then the middle slot motions in to insert behind the tight end, and off that one motion we run the zone away from him or throw him the option route.',
   ['Run it to either side', 'The insert motion', 'A free release on the option route']),
  ('Bunch TE', 'Everybody is condensed in the bunch with an in-line tight end, so the receivers are involved in the run game too. We run mid zone off the motion and the RPO bubble when we have the numbers, and then we have the Cover 3 bomb and the bunch routes that work against man or zone.',
   ['The motion pulls them out of the box', 'The numbers advantage on the bubble', 'Man or zone, it does not matter']),
  ('Trips', 'It looks just like the insert motion on the zone run, but instead of stopping he peels back out the other way, so we run the play action and boot back out, the streak clears it out and the corner route goes up over the top.',
   ['It looks like the insert run', 'Boot back out', 'The corner over the top']),
  ('Y Off Trio Close', 'We come out with the trips and the outside receiver in motion, or the tight end on the auto motion for Y-Corner Z-Choice. When he motions across the field it is the zone run or the Mesh Rail wheel, and when he goes around the quarterback and back out it is the RPO swing or the Mesh Z Rail wheel, so they do not know if it is run or pass.',
   ['Run or pass?', 'The wheel up the sideline', 'A ton of eye candy']),
  ('Doubles Stack Close', 'We have the stack to one side and the tight end close, so we run Duo up the middle off the double teams, then throw our go to man beater with the super sharp breaking corner route, the three vertical routes on Flood Seam, and the wheel and the Z post on Portland Y-Wheel.',
   ['Run with patience', 'The go to man beater', 'Three vertical routes']),
]
first = lambda t: (re.split(r'(?<=[.!?])\s', (t or '').strip()) or [''])[0]
for nm, desc, bul in FORMW:
    ps = [p for p in sorted(PLAYS, key=lambda p: ORDER0.index(p['id']) if p['id'] in ORDER0 else 99) if p['formation'] == nm]
    if not ps: continue
    D['formations'].append({'name': nm, 'lib': [ps[0]['libFamily'], ps[0]['libSet']], 'desc': desc, 'bullets': bul,
      'show': [{'play': p['id'], 'lit': (p.get('screen') or {}).get('key') or 'e2', 'step': 1, 'what': p['name'] + '. ' + first(p.get('whenToUse'))} for p in ps]})
# the plays in the order of the sections (the bar and the play numbers follow it)
ORDER = [i for st in D['sets'] for i in st['plays']]
D['plays'] = PLAYS = sorted(PLAYS, key=lambda p: ORDER.index(p['id']) if p['id'] in ORDER else 99)
miss = [p['id'] for p in PLAYS if not p['geo']]
assert not miss, 'no card art for ' + ', '.join(miss)
open(OUT + '/data.js', 'w', encoding='utf-8').write('window.INSTALL = ' + json.dumps(D, ensure_ascii=False) + ';\n')
print(len(PLAYS), 'plays:', ', '.join(p['id'] for p in PLAYS), '| forms', list(D['FORMS']))
