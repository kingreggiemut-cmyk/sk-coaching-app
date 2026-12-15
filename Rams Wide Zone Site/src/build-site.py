# Builds the Rams Wide Zone site's data (2026-12-13, from the Phenom Offense site's own builder). Read only from:
#   Rams Play Breakdown/data.js (window.INSTALL: the Rams plays, the 4 sections, the formations, the card geometry)
#   Style Vault/kits/kr-ui/sk-rotunda-r3/data.js (ROT.pins: the 32 Madden logos that spin past on the climb; a Madden
#   scheme flies the Madden pins, a college scheme the college books)
# Writes:
#   data/net-data.js    window.NET (the network wall: the install, the plays, the call sheet cells) + window.NET_GEO
#   data/sheet-data.js  window.SHEET (the call sheet, same shape as sk-sheet-r1/sheet-data.js, store key 'rams')
# The recommended sheet is mine, built from his words in the two Rams transcripts (Wide Zone Offense/Rams Transcript 1.txt,
# Rams WZ Transcript 2.txt); the section lines, the pairs and the principles are his phrases from those transcripts.
# No X-Factor section: no player picked yet. Plays the breakdown data does not have yet are left off with a warning;
# run this again when Rams Play Breakdown/data.js fills in.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
ROOT = os.path.dirname(SITE)
def js_obj(path):
    t = open(path, encoding='utf-8').read()
    return json.loads(t[t.index('{'):t.rindex('}') + 1]) if t.count('window.') == 1 else None
I = js_obj(os.path.join(ROOT, 'Rams Play Breakdown', 'data.js'))
rt = open(os.path.join(ROOT, 'Style Vault', 'kits', 'kr-ui', 'sk-rotunda-r3', 'data.js'), encoding='utf-8').read().split('\nwindow.ROT_GEO')[0]
ROT = json.loads(rt[rt.index('{'):rt.rindex('}') + 1])
P = {p['id']: p for p in I['plays']}
want = [i for s in I['sets'] for i in s['plays']]
order = [i for i in want if i in P]
missing = [i for i in want if i not in P]
if missing: print('WARNING: not in Rams Play Breakdown/data.js yet, left off:', missing)

# ---------------- the call sheet ----------------
plays = {i: {'name': P[i]['name'], 'formation': P[i]['formation'], 'type': P[i]['type'], 'tags': P[i].get('tags') or []} for i in order}
passes = [i for i in order if P[i]['type'] != 'Run Game']
# section ids are the sheet screen's own (screens/sheet/sheet.js); manOrZone takes the 3rd & Long panel for the Rams
SECS = [
  ('formations', 'FORMATIONS', len(I['formations']) or 3, 'formations', 'I wanted to give a good mix, a lot of shotgun, but some really nice under center runs as well.', None),
  ('run', 'RUN GAME', 5, 'plays', 'We start with the run, and Stretch goes to either side: just count where we have the numbers advantage.', [i for i in order if P[i]['type'] == 'Run Game']),
  ('pass', 'PASS GAME', 5, 'plays', 'This whole scheme is kind of built around motion, guys coming all around the field causing confusion.', passes),
  ('beatMan', 'BEAT MAN', 3, 'plays', 'If he is running a lot of man, we go to our go to man beater.', passes),
  ('beatZone', 'BEAT ZONE', 3, 'plays', 'Cover 3 is the most common scheme you are going to face, so I always like to include one pure Cover 3 beater.', passes),
  ('bombs', 'DEEP SHOTS', 3, 'plays', 'It is a way that you can just bomb it really easily for big plays.', passes),
  ('manOrZone', 'MAN OR ZONE', 3, 'plays', 'It does not matter if they are man or zone: you read it post snap, and it works equally well versus both.', passes),
  ('redZone', 'RED ZONE', 3, 'plays', 'I really like RPO bubbles in the red zone, they force them to respect it.', order[:]),
  ('constraints', 'PAIRS', 2, 'constraints', 'The same motion on both: these two plays really work in unison.', None),
]
secs = []
for sid, label, n, kind, info, opts in SECS:
    o = {'id': sid, 'label': label, 'n': n, 'kind': kind, 'info': info}
    if opts is not None: o['options'] = opts
    secs.append(o)
REC = {'formations': [f['name'] for f in I['formations']],
       # the panel holds five calls (seven ran off the sheet, 2026-12-13): the five runs; the two RPOs stay options here,
       # RPO Alert Bubble is on the Red Zone and Mtn RPO Alert Swing leads the first pair
       'run': ['hb-stretch', 'mtn-insert-zone-wk', 'mtn-inside-zone', 'mtn-mid-zone', 'hb-duo'],
       'pass': ['mtn-mesh-rail', 'cheat-pa-boot-lt-flat', 'mtn-mesh-z-rail', 'mtn-y-corner-z-choice', 'z-out'],
       'beatMan': ['mtn-return', 'mtn-mesh-rail', 'portland-y-wheel'],          # Mtn Return: "our go to man beater"
       'beatZone': ['slot-option', 'flood-seam', 'z-out'],                         # Slot Option: "one pure cover three beater"
       'bombs': ['portland-y-wheel', 'slot-option', 'mtn-y-corner-z-choice'],     # "one play touchdown" (Portland vs match, Slot Option vs cover three)
       'manOrZone': ['mtn-return-flood-stick'],                                   # "works equally well versus both"
       'redZone': ['rpo-alert-bubble', 'mtn-slot-option'],                        # "really like RPO bubbles in the red zone"; Mtn Slot Option gets a free release in the red zone
       'constraints': [0, 1]}
rec = {'keyReminder': 1}
for k, v in REC.items():
    if isinstance(v, list) and k not in ('formations', 'constraints'):
        gone = [i for i in v if i not in plays]
        if gone: print('WARNING: recommended', k, 'waits on', gone)
        v = [i for i in v if i in plays]
    rec[k] = v
# the pairs: only where he names them (the same motion on both plays); base first, then the one off it
PAIRS = [{'base': 'mtn-rpo-alert-swing', 'off': 'mtn-mesh-z-rail', 'note': 'the same motion: these two plays really work in unison'},
         {'base': 'mtn-mesh-rail', 'off': 'mtn-inside-zone', 'note': 'the same cheat motion: now they don\'t know if it\'s run or a pass'},
         {'base': 'mtn-insert-zone-wk', 'off': 'mtn-slot-option', 'note': 'the same insert motion: plays utilizing motion that play off each other'},
         {'base': 'mtn-insert-zone-wk', 'off': 'cheat-pa-boot-lt-flat', 'note': 'it kind of looks like our insert play, but instead of him stopping he peels back out and we boot out'}]
pairs = [p for p in PAIRS if p['base'] in plays and p['off'] in plays]
if len(pairs) < len(PAIRS): print('WARNING: pairs wait on their plays:', [(p['base'], p['off']) for p in PAIRS if p not in pairs])
rec['constraints'] = [i for i in rec['constraints'] if i < len(pairs)]
# THE PRINCIPLES: three CANDIDATES from his words, not his picks yet. He picks which go on the sheet.
principles = [
  {'title': 'THE MOTION IS EYE CANDY', 'blurb': 'We are just using a ton of eye candy. They don\'t know if it\'s run or a pass.',
   'detail': 'Motion can disguise if it\'s run or a pass, it can buy you people in the run game, or it can help pull people out of the box.'},
  {'title': 'MAN OR ZONE, IT DOES NOT MATTER', 'blurb': 'Having plays where it doesn\'t matter if they\'re man or zone, so you read it post snap and it works equally well versus both.',
   'detail': 'I have a really good man beater and a really good zone beater, but I have to guess right. A play that works equally well versus both takes the guess away.'},
  {'title': 'START WITH THE RUN', 'blurb': 'We are going to start with the run, and the great thing with Stretch is our ability to run it to either side.',
   'detail': 'Take the center and split the field in half, count the blockers, and run it where we have the numbers advantage.'}]
sheet = {'key': 'rams', 'team': 'Los Angeles Rams', 'title': 'RAMS PLAY CALL SHEET', 'name': 'Rams Wide Zone',
         'checks': [p['title'] for p in principles], 'principles': principles, 'sections': secs, 'plays': plays, 'order': order,
         'recommended': rec, 'pairs': pairs, 'notes': {}, 'roster': [],
         'formations': [{'name': f['name'], 'bullet': (f.get('bullets') or [''])[0]} for f in I['formations']]}
open(os.path.join(SITE, 'data', 'sheet-data.js'), 'w', encoding='utf-8').write(
    '/* built by src/build-site.py from Rams Play Breakdown/data.js; do not edit */\nwindow.SHEET = ' + json.dumps(sheet, ensure_ascii=False) + ';\n')

# ---------------- the network wall ----------------
sky = [{k: v for k, v in p.items() if k in ('key', 'team', 'logo', 'c1')} for p in ROT['pins']]
for s in sky:
    assert os.path.exists(os.path.join(SITE, 'img', 'lg', s['logo'])), ('copy the Madden logo into img/lg', s['logo'])
cells = []
for s in secs:
    first = (rec.get(s['id']) or [None])[0] if s['kind'] == 'plays' else None
    cells.append({'label': s['label'], 'n': s['n'], 'pick': P[first]['name'] if first else ''})
net = {'key': I['key'], 'name': I['name'], 'team': 'Los Angeles Rams', 'c1': I['c1'], 'c3': I['c3'], 'book': I['book'],
       'install': [{'key': s['key'], 'name': s['name'], 'n': len(s['plays']), 'plays': [P[i]['name'] for i in s['plays'] if i in P]} for s in I['sets']],
       'plays': [{'id': i, 'name': P[i]['name'], 'slug': P[i]['slug'], 'formation': P[i]['formation']} for i in order],
       'sheet': cells, 'formations': rec['formations'], 'sky': sky}
geo = {P[i]['slug']: P[i]['geo'] for i in order if P[i].get('geo')}
open(os.path.join(SITE, 'data', 'net-data.js'), 'w', encoding='utf-8').write(
    '/* built by src/build-site.py; do not edit */\nwindow.NET = ' + json.dumps(net, ensure_ascii=False) + ';\nwindow.NET_GEO = ' + json.dumps(geo, separators=(',', ':')) + ';\n')
print('sheet', len(secs), 'sections', len(plays), 'plays', [(s['id'], len(s.get('options', []))) for s in secs], len(pairs), 'pairs')
print('net install', [(s['name'], s['n']) for s in net['install']], 'geo', len(geo), 'sky', len(net['sky']))
