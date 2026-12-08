# Builds data.js for the Play Breakdown Test page (2026-12-06): Mississippi State, the Phenom Offense (all 18 plays 2026-12-07).
# His ask: the r7 play screen (Style Vault/kits/kr-ui/sk-play-r7) wired in for real on localhost, one pass play and one
# run play. No scheme database install yet (his word: changes first), so the plays live here, not in scheme-database.
# Cards, position tiles and blocking tables are read from scheme-database (college, CFB 27), never written.
# Reads and setups: his breakdown, Documents/Phenom Offense/Miss ST Transcript 1.txt (RPO Alert Power 00:00:07 to 00:02:43,
# PA Choice Comebacks 00:16:35 to 00:21:51). The game plan (Phenom Offense Game Plan.md) has the full write ups.
import json, os, re
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.abspath(os.path.join(HERE, '..'))
DB = os.path.abspath(os.path.join(OUT, '../scheme-database'))
sl = lambda t: re.sub(r'[^a-z0-9]+', '', str(t or '').lower())

# the plays live one file per formation group (2026-12-07, all 18 plays of the game plan): src/plays/<group>.py, each a
# PLAYS list. Card art from scheme-database/cards/<card>.json, read only.
GROUPS = [('wide', 'shotgun__wide'), ('yoff', 'shotgun__yofftripsstack'), ('dstack', 'shotgun__doublestack'), ('bunch', 'shotgun__bunchtrioopen')]
PLAYS = []
for g, cardf in GROUPS:
    ns = {}; exec(open(os.path.join(HERE, 'plays', g + '.py'), encoding='utf-8').read(), ns)
    card = json.load(open(DB + '/cards/' + cardf + '.json', encoding='utf-8'))
    for p in ns['PLAYS']: p['geo'] = card.get(p['slug']); p['group'] = g; PLAYS.append(p)
FORMS = json.load(open(DB + '/formations.json', encoding='utf-8'))
D = {'key': 'phenom', 'name': 'Phenom Offense', 'series': 'The Phenom Offense', 'tagline': 'Mississippi State, the SMU book.',
     'c1': '#702e3e', 'c3': '#c2c5c8', 'logo': 'msstate', 'book': 'SMU', 'coach': 'Jeff Lebby',
     # the sections and their plays from the game plan (PA Seams is out, his word 2026-12-06); Scheme Kings = the site only nine
     'sets': [ {'key': 'Base', 'name': 'Base Offense', 'plays': ['rpo-alert-power', 'rpo-glance-post', 'pa-slot-cross', 'empty-bubble-screen', 'empty-fk-bubble-post']},
               {'key': 'VNS', 'name': 'Veer N Shoot', 'plays': ['rpo-read-bubble', 'pa-choice-comebacks']},
               {'key': 'EXP', 'name': 'Explosive Offense', 'plays': ['pa-deep-choice', 'deep-choice']},
               {'key': 'SK', 'name': 'Scheme Kings', 'plays': ['duo', 'stick-z-comeback', 'pa-mtn-slide', 'rpo-alert-qb-draw', 'hb-cross-screen', 'flood-swap', 'empty-bubble-spot', 'strong-flood', 'pa-choice-vert-comebacks']} ],
     'formations': [], 'plays': PLAYS,
     'film': {'body': '#702e3e', 'trim': '#c2c5c8', 'ink': '#FFFFFF', 'look': {'word': '#E4E1DC', 'stroke': '#141414', 'ring': '#E4E1DC', 'los': '#E4E1DC'}},
     'sheet': None,
     'FORMS': {k: v for k, v in FORMS.items() if k in [c for _, c in GROUPS]},
     'BLK': json.load(open(DB + '/blocking.json', encoding='utf-8'))}
ORDER0 = [i for st in D['sets'] for i in st['plays']]
# THE INSTALL WORDS for the Phenom site (2026-12-07, his ask: wire the network, the Install screens, All Plays and the
# call sheet). Each section: the eyebrow, the line (what it is and how its plays work together, in his voice) and the
# three checks (what the DEFENSE starts doing when it is working). Drafted from his transcripts and the game plan
# (Documents/Phenom Offense/Phenom Offense Game Plan.md), checked by the football checker, his to change.
WORDS = {
  'Base': ('make them empty the box',
           'This is our base offense, the plays we use to set up everything else we do. The stacks and the wide splits are designed to force them to empty the box, and then it is just easy math: if we have the numbers outside we throw the screen, if the numbers are inside we run it, and if the linebackers fire down on the run we throw it behind them.',
           ['They take a player out of the box to cover the stack, and the run has a hole the size of a mack truck',
            'The linebackers fire down on the run, and the backside slant is open behind them',
            'They do not match the triple stack, and we have three on two on the outside every time']),
  'VNS': ('wide splits, then the choice routes',
          'Out of gun wide this is a true veer and shoot formation, and the splits are so wide that it is super obvious and easy to read if they leave the box. It comes in two parts: the read option with our quarterback, and the option routes that are not in normal veer and shoot playbooks.',
          ['The read defender jumps down on the run, and the bubble is a two on one on the outside',
           'The end crashes inside, and our quarterback keeps it and gets to the edge',
           'Against Cover 3 the tight end option breaks up the seam almost on a post route, and against two high the stack option splits the safeties']),
  'EXP': ('hidden explosives',
          'This section is all about hidden explosives. The streaks pull everyone back, the slot fade gets in behind them, the streak beats them over the top, and against two high and match the option route breaks inside on the post with the middle of the field open.',
          ['The streak pulls everyone back, and the slot fade is open in the hole behind the flat',
           'Against Cover 2 the middle read settles and does not run with the streak, and we throw it up over the top',
           'Against match they do not know who they have to take, and the back of the stack gets isolated']),
  'SK': ('only on the site',
         'These are the nine plays you only get on the site. Duo gets downhill right away with double teams at the point of attack, the choice comebacks out of bunch are the same setup basically but out of a different formation, the auto motion brings the back of the stack inside, and the man beaters and zone beaters give you an answer for whatever they line up in.',
         ['They keep their safeties back respecting the spread passing game, and Duo gets downhill with six blockers plus the running back',
          'They play man, and we go to Empty Fk Bubble Post or Strong Flood; they play zone, and we go to Empty Bubble Spot or PA Choice Vert Comebacks',
          'The flat defender gets pulled down to the auto motion, and the corner route is open behind him']),
}
for i, st in enumerate(D['sets']):
    e, l, c = WORDS[st['key']]; st.update({'eyebrow': e, 'line': l, 'game': {'n': i + 1, 'checks': c}})
# the four looks (one plain paragraph each, his rule), in the order the install meets them; show = each call out of the
# look, its first read, his own first line about the play
FORMW = [
  ('Wide', 'A true veer and shoot formation: the splits are super wide, so it is super obvious and easy to read if they leave the box. The read option bubble, the slot cross off the motion and the hidden explosive shot all come out of the same picture.',
   ['The splits make the read easy', 'The read option with our quarterback', 'Hidden explosive shots']),
  ('Y Off Trips Stack', 'The stack to the wide side and an in-line tight end. Three options on one call with the power RPO, Duo with six blockers plus the running back, and the auto motion that brings the solo receiver in and the back of the stack inside with him.',
   ['Three options on one call', 'Six blockers plus the running back', 'The auto motion brings the stack inside']),
  ('Double Stack', 'The triple stack, the veer and shoot on steroids: get everybody out of the box, and if they do not match our personnel we throw it every time. Keep these in your audibles and you can cycle through them and have an answer basically versus anything you face.',
   ['Easy math on the outside', 'Cycle through for an answer', 'A man beater and a zone beater']),
  ('Bunch Trio Open', 'The bunch forces them to keep three players out there, so we have a really nice box count. The QB draw, the cross screen away from the flow, the glance post RPO and the choice routes all come out of the same look.',
   ['They have to match the bunch', 'The QB draw and the screen', 'Choice routes out of bunch']),
]
first = lambda t: (re.split(r'(?<=[.!?])\s', (t or '').strip()) or [''])[0]
for nm, desc, bul in FORMW:
    ps = [p for p in sorted(PLAYS, key=lambda p: ORDER0.index(p['id']) if p['id'] in ORDER0 else 99) if p['formation'] == nm]
    D['formations'].append({'name': nm, 'lib': [ps[0]['libFamily'], ps[0]['libSet']], 'desc': desc, 'bullets': bul,
      'show': [{'play': p['id'], 'lit': (p.get('screen') or {}).get('key') or 'e2', 'step': 1, 'what': p['name'] + '. ' + first(p.get('whenToUse'))} for p in ps]})
# the plays in the order of the sections (the bar and the play numbers follow it)
ORDER = [i for st in D['sets'] for i in st['plays']]
D['plays'] = PLAYS = sorted(PLAYS, key=lambda p: ORDER.index(p['id']) if p['id'] in ORDER else 99)
miss = [p['id'] for p in PLAYS if not p['geo']]
assert not miss, 'no card art for ' + ', '.join(miss)
open(OUT + '/data.js', 'w', encoding='utf-8').write('window.INSTALL = ' + json.dumps(D, ensure_ascii=False) + ';\n')
print(len(PLAYS), 'plays:', ', '.join(p['id'] for p in PLAYS), '| forms', list(D['FORMS']))
