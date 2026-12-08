# Builds the Phenom Offense Attack It data (2026-12-07). Read only from Play Breakdown Test/data.js (window.INSTALL: the
# 18 MSU plays and their reads, in his words). The questions, which call answers each one and the Careful lines are
# the game plan's section 6 (Documents/Phenom Offense/Phenom Offense Game Plan.md, "Attack it"). Each answer is one of
# his reads: the read's label and his text are the answer's label and why; the play's own setup is Set it up.
# Writes data/attack-data.js: window.ATTACK = {threats: [{id, group, name, q, cov, avoid, answers: [{call, read, kind,
# front, name, label, why, do}]}]}, the same shape as the 49ers Attack It (sk-attack-r2/attack-data.js).
import json, os
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
ROOT = os.path.dirname(SITE)
t = open(os.path.join(ROOT, 'Play Breakdown Test', 'data.js'), encoding='utf-8').read()
I = json.loads(t[t.index('{'):t.rindex('}') + 1])
P = {p['id']: p for p in I['plays']}

# kind words are the database's (attack-it.js KC): Shot, Man beater, Pass, RPO, Run, QB run, Screen
Q = [
  ('Coverages', 'Cover 3', 'How do I attack Cover 3?', 'c3', None,
   [('empty-bubble-spot', 1, 'Pass'), ('pa-choice-comebacks', 1, 'Pass')]),
  ('Coverages', 'Cover 2', 'How do I attack Cover 2?', 'c2', None,
   [('deep-choice', 1, 'Shot'), ('pa-choice-vert-comebacks', 3, 'Shot')]),
  ('Coverages', 'Man', 'How do I attack man?', 'c1', 'PA Choice Vert Comebacks: it is not the best play against man.',
   [('empty-fk-bubble-post', 1, 'Man beater'), ('strong-flood', 3, 'Man beater'), ('flood-swap', 1, 'Man beater')]),
  ('Coverages', 'Match', 'How do I attack match?', 'c4', None,
   [('deep-choice', 2, 'Shot'), ('strong-flood', 1, 'Pass')]),
  ('Coverages', 'Zero man and blitz', 'How do I attack zero man and the blitz?', 'c0', 'Empty Fk Bubble Post against crazy man blitzes: you can\'t block anyone extra.',
   [('empty-bubble-screen', 1, 'Screen', 'When they play man blitz and bring everyone inside, it just leaves me completely open. '), ('pa-slot-cross', 1, 'Shot')]),
  ('How to', 'Two safeties deep', 'How do I beat two safeties deep?', None, None,
   [('pa-choice-comebacks', 4, 'Shot'), ('deep-choice', 1, 'Shot')]),
  ('How to', 'One safety deep', 'How do I beat one safety deep?', None, 'Flood Swap\'s Z post with a safety in the middle of the field: the safety can drive on it.',
   [('pa-choice-comebacks', 1, 'Pass'), ('pa-choice-vert-comebacks', 4, 'Pass')]),
  ('How to', 'Explosive play', 'How do I hit an explosive play?', None, None,
   [('pa-deep-choice', 1, 'Shot'), ('pa-slot-cross', 2, 'Shot')]),
  ('How to', 'Move the chains', 'How do I move the chains?', None, None,
   [('stick-z-comeback', 1, 'Pass'), ('pa-mtn-slide', 3, 'Pass')]),
  ('How to', 'Playmaker in space', 'How do I get a playmaker in space?', None, None,
   [('hb-cross-screen', 1, 'Screen'), ('rpo-alert-power', 1, 'RPO')]),
  ('How to', 'Get the QB involved', 'How do I get the QB involved?', None, 'The QB draw off Empty Bubble Screen against a defensive tackle spy.',
   [('rpo-read-bubble', 2, 'QB run'), ('rpo-alert-qb-draw', 2, 'QB run'), ('pa-mtn-slide', 1, 'Pass')]),
  ('Game situations', 'First and ten', 'What do I call on first and ten?', None, None,
   [('rpo-alert-power', 2, 'RPO'), ('rpo-glance-post', 2, 'RPO'), ('duo', 2, 'Run')]),
  ('Game situations', 'Third and short', 'What do I call on third and short?', None, None,
   [('stick-z-comeback', 1, 'Pass')]),
  ('Game situations', 'Third and long', 'What do I call on third and long?', None, None,
   [('strong-flood', 1, 'Pass'), ('pa-deep-choice', 3, 'Shot')]),
  ('Game situations', 'Red zone', 'What do I call in the red zone?', None, None,
   [('empty-bubble-screen', 1, 'Screen'), ('duo', 1, 'Run')]),
]

def setup(p):
    sc = p.get('screen') or {}
    if sc.get('setup'): return sc['setup']
    parts = [x['t'] for x in sc.get('short') or [] if x.get('t')]
    return '. '.join(parts) + ('.' if parts else '')

threats = []
for i, (g, name, q, cov, avoid, ans) in enumerate(Q):
    A = []
    for a in ans:
        pid, rd, kind = a[:3]; lead = a[3] if len(a) > 3 else ''   # lead: his line from the game plan where the read itself does not say it
        p = P[pid]; r = p['reads'][rd - 1]
        A.append({'call': pid, 'read': rd, 'kind': kind, 'front': p['formation'], 'name': p['name'], 'label': r['label'], 'why': lead + r['text'], 'do': setup(p)})
    threats.append({'id': name.lower().replace(' ', '-'), 'group': g, 'name': name, 'q': q, 'cov': cov, 'avoid': avoid, 'answers': A})

out = os.path.join(SITE, 'data', 'attack-data.js')
open(out, 'w', encoding='utf-8').write('/* built by src/build-attack.py from Play Breakdown Test/data.js and the game plan section 6; do not edit */\nwindow.ATTACK = ' + json.dumps({'key': 'phenom', 'threats': threats}, ensure_ascii=False) + ';\n')
print(len(threats), 'questions,', sum(len(t['answers']) for t in threats), 'answers ->', out)
