# Builds the Phenom Offense site's data (2026-12-07). Read only from:
#   Play Breakdown Test/data.js (window.INSTALL: the 18 MSU plays, the 4 sections, the 4 formations, the card geometry)
#   Style Vault/kits/kr-ui/sk-rotunda-r3/data.js (ROT.sky: the college playbook logos that spin past on the climb)
# Writes:
#   data/net-data.js    window.NET (the network wall: the install, the plays, the call sheet cells) + window.NET_GEO
#   data/sheet-data.js  window.SHEET (the call sheet, same shape as sk-sheet-r1/sheet-data.js, store key 'phenom')
# The recommended sheet is mine, built from his Attack It words in the game plan (Phenom Offense Game Plan.md section 6);
# the section lines and the three principles are his phrases from the transcripts.
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
ROOT = os.path.dirname(SITE)
def js_obj(path):
    t = open(path, encoding='utf-8').read()
    return json.loads(t[t.index('{'):t.rindex('}') + 1]) if t.count('window.') == 1 else None
I = js_obj(os.path.join(ROOT, 'Play Breakdown Test', 'data.js'))
rt = open(os.path.join(ROOT, 'Style Vault', 'kits', 'kr-ui', 'sk-rotunda-r3', 'data.js'), encoding='utf-8').read().split('\nwindow.ROT_GEO')[0]
ROT = json.loads(rt[rt.index('{'):rt.rindex('}') + 1])
P = {p['id']: p for p in I['plays']}
order = [i for s in I['sets'] for i in s['plays']]

# ---------------- the call sheet ----------------
plays = {i: {'name': P[i]['name'], 'formation': P[i]['formation'], 'type': P[i]['type'], 'tags': P[i].get('tags') or []} for i in order}
passes = [i for i in order if P[i]['type'] != 'Run Game']
has = lambda *tags: [i for i in order if any(t in plays[i]['tags'] for t in tags)]
SECS = [
  ('formations', 'FORMATIONS', 4, 'formations', 'Your core looks at a glance. If a look is not up here, you do not line up in it today.', None),
  ('xfactor', 'X-FACTOR', 1, 'xfactor', 'Kamario Taylor is kind of a superhuman at quarterback. Pick the call that uses him to his full advantage.', None),
  ('run', 'RUN GAME', 5, 'plays', 'I always like to start off with a run play to get a gauge. The stacks force them to empty the box, then it is easy math.', [i for i in order if P[i]['type'] == 'Run Game']),
  ('pass', 'PASS GAME', 5, 'plays', 'The play action off the runs, the screens, and the option routes nobody else has.', passes),
  ('beatMan', 'BEAT MAN', 3, 'plays', 'When they go man, go to the man beaters.', has('vs-man')),
  ('beatZone', 'BEAT ZONE', 3, 'plays', 'Against Cover 3 and Cover 2: the zone beaters and the vertical options.', has('vs-zone', 'vs-cover-3', 'vs-cover-2')),
  ('bombs', 'ONE-PLAY TDs', 3, 'plays', 'The hidden explosives. Know them cold.', has('explosive', 'play-action', 'option-routes')),
  ('thirdLong', '3RD & LONG', 3, 'plays', 'Get it past the sticks: the corner, the option routes and the flat off the roll out.', passes),
  ('redZone', 'RED ZONE', 3, 'plays', 'The bubble on the goal line, Duo up the middle, and the HB Cross Screen untouched into the end zone.', order[:]),
  ('constraints', 'CONSTRAINTS', 2, 'constraints', 'A constraint play punishes the defense for overplaying your base play. Run one to set up the other.', None),
]
secs = []
for sid, label, n, kind, info, opts in SECS:
    o = {'id': sid, 'label': label, 'n': n, 'kind': kind, 'info': info}
    if opts is not None: o['options'] = opts
    secs.append(o)
rec = {'keyReminder': 1, 'xFactor': {'player': 'KAMARIO TAYLOR', 'play': 'rpo-alert-qb-draw'},
       'formations': [f['name'] for f in I['formations']],
       'run': ['rpo-alert-power', 'duo', 'rpo-read-bubble', 'rpo-glance-post', 'rpo-alert-qb-draw'],
       'pass': ['pa-choice-comebacks', 'stick-z-comeback', 'pa-mtn-slide', 'empty-bubble-screen', 'hb-cross-screen'],
       'beatMan': ['empty-fk-bubble-post', 'strong-flood', 'flood-swap'],
       'beatZone': ['empty-bubble-spot', 'pa-choice-vert-comebacks', 'pa-slot-cross'],
       'bombs': ['pa-deep-choice', 'deep-choice', 'pa-choice-comebacks'],
       'thirdLong': ['strong-flood', 'pa-deep-choice', 'pa-mtn-slide'],
       'redZone': ['empty-bubble-screen', 'duo', 'hb-cross-screen'],
       'constraints': [0, 1]}
for k, v in rec.items():
    if isinstance(v, list) and k not in ('formations', 'constraints'):
        bad = [i for i in v if i not in plays]; assert not bad, (k, bad)
pairs = [{'base': 'empty-bubble-screen', 'off': 'empty-fk-bubble-post', 'note': 'these guys will overshoot and play way too shallow, get super aggressive on this'},
         {'base': 'empty-bubble-screen', 'off': 'empty-bubble-spot', 'note': 'they think it is a screen pass and they jump down on the bubble, now we have the dig breaking back in'},
         {'base': 'rpo-alert-power', 'off': 'rpo-glance-post', 'note': 'same play, same concept, just one out of trips, one out of bunch'},
         {'base': 'pa-choice-comebacks', 'off': 'pa-choice-vert-comebacks', 'note': 'the same setup basically, but out of a different formation'},
         {'base': 'stick-z-comeback', 'off': 'strong-flood', 'note': 'the auto motion: it is going to be the same thing as Stick Z Comeback'},
         ]
principles = [
  {'title': 'MAKE THEM EMPTY THE BOX', 'blurb': 'The stacks and the wide splits are designed to force them to empty the box, and then it is just easy math.',
   'detail': 'Three on two on the outside, throw it. The numbers are inside, run it. Once you really understand how to run the ball out of spread and veer and shoot formations, running just becomes very, very simple.'},
  {'title': 'A SUPERHUMAN AT QUARTERBACK', 'blurb': 'Kamario Taylor is kind of a superhuman at quarterback. The auto roll out makes you a running threat and lets you utilize your mobile QB.',
   'detail': 'The read option keep, the QB draw and the auto roll out on PA Mtn Slide all put the ball in his hands, to his full advantage.'},
  {'title': 'OPTION ROUTES NOBODY ELSE HAS', 'blurb': 'This SMU playbook has some really unique, really dynamic option plays that are really not in a ton of other books.',
   'detail': 'The choice comebacks, the vertical options and the deep choice: the receiver reads the coverage and the route changes with it.'}]
sheet = {'key': 'phenom', 'team': 'Mississippi State', 'title': 'PHENOM PLAY CALL SHEET', 'name': 'Mississippi State Phenom Offense',
         'checks': [p['title'] for p in principles], 'principles': principles, 'sections': secs, 'plays': plays, 'order': order,
         'recommended': rec, 'pairs': pairs, 'notes': {}, 'roster': [{'name': 'KAMARIO TAYLOR', 'role': 'qb'}],
         'formations': [{'name': f['name'], 'bullet': (f.get('bullets') or [''])[0]} for f in I['formations']]}
open(os.path.join(SITE, 'data', 'sheet-data.js'), 'w', encoding='utf-8').write(
    '/* built by src/build-site.py from Play Breakdown Test/data.js; do not edit */\nwindow.SHEET = ' + json.dumps(sheet, ensure_ascii=False) + ';\n')

# ---------------- the network wall ----------------
net = {'key': I['key'], 'name': I['name'], 'team': 'Mississippi State', 'c1': I['c1'], 'c3': I['c3'], 'book': I['book'],
       'install': [{'key': s['key'], 'name': s['name'], 'n': len(s['plays']), 'plays': [P[i]['name'] for i in s['plays']]} for s in I['sets']],
       'plays': [{'id': i, 'name': P[i]['name'], 'slug': P[i]['slug'], 'formation': P[i]['formation']} for i in order],
       'sheet': [{'label': s['label'], 'n': s['n']} for s in secs], 'xfactor': {'player': 'Kamario Taylor', 'play': P[rec['xFactor']['play']]['name']},
       'formations': rec['formations'], 'sky': ROT['sky']}
geo = {P[i]['slug']: P[i]['geo'] for i in order if P[i].get('geo')}
open(os.path.join(SITE, 'data', 'net-data.js'), 'w', encoding='utf-8').write(
    '/* built by src/build-site.py; do not edit */\nwindow.NET = ' + json.dumps(net, ensure_ascii=False) + ';\nwindow.NET_GEO = ' + json.dumps(geo, separators=(',', ':')) + ';\n')
print('sheet', len(secs), 'sections', len(plays), 'plays', [(s['id'], len(s.get('options', []))) for s in secs])
print('net install', [(s['name'], s['n']) for s in net['install']], 'geo', len(geo), 'sky', len(net['sky']))
