# Builds the Rams Wide Zone Attack It data (2026-12-13, from the Phenom site's builder; deep dive 2026-12-14). Reads
# Rams Play Breakdown/data.js (window.INSTALL: the 18 Rams plays and their reads, in his words) and never writes there.
# The groups are the standing ones (sk-scheme-build 2b). Each answer opens one of his staged reads, staged in the
# question's coverage (Cover 3 = c3, Cover 2 = c2, Man = c1, Match = c4, Zero = c0; checked against
# Rams Play Breakdown/engine/staging-*.js, key k = read k). The read's label is the answer's label unless one is given;
# 'why' is the answer's copy, in his voice from his own words for that read (Wide Zone Offense/Rams Transcript 1.txt, the
# breakdowns; Rams WZ Transcript 2.txt, the games), written to stand on its own (the read texts lean on the read before
# them: "also", "if the wheel is not there"). Set it up is the play's own adjustments (his setup), or the play's short
# list when it has none; DO overrides one play where the plain adjustment would contradict a Careful line.
# src 'yours' = he tied that call to that question in his own words, 'mine' = picked from his reads.
# Careful (avoid) lines are his warnings. Dropped: Get the QB involved (no QB run or QB call in the Rams book).
# Spread: all 18 plays answer at least once, none more than 3 times, no read answers two questions.
# Writes data/attack-data.js: window.ATTACK = {threats: [{id, group, name, q, cov, avoid, answers: [{call, read, kind, src,
# front, name, label, why, do}]}]}, the same shape as the 49ers Attack It (sk-attack-r2/attack-data.js).
import json, os
from collections import Counter
HERE = os.path.dirname(os.path.abspath(__file__))
SITE = os.path.dirname(HERE)
ROOT = os.path.dirname(SITE)
t = open(os.path.join(ROOT, 'Rams Play Breakdown', 'data.js'), encoding='utf-8').read()
I = json.loads(t[t.index('{'):t.rindex('}') + 1])
P = {p['id']: p for p in I['plays']}

def A(call, read, kind, src, why=None, label=None):
    return {'call': call, 'read': read, 'kind': kind, 'src': src, 'why': why, 'label': label}

# Mtn Return: his setup is "usually block it if you think they're going to be bringing" pressure (Transcript 1
# 00:45:18); the plain "Block the running back" sat under the Man question's Careful line telling you to send all five.
DO = {'mtn-return': 'Stack to the wide side of the field. Tight end to the short side. Outside receiver on the short side on a post. Bringing pressure? Block the running back.'}

# kind words are the database's (attack-it.js KC): Shot, Man beater, Pass, RPO, Run, QB run, Screen
# (group, name, question, coverage key or None, careful line or None, [answers])
Q = [
  ('Coverages', 'Cover 3', 'How do I attack Cover 3?', 'c3', None, [
    A('slot-option', 1, 'Shot', 'yours',
      'Cover 3 is the most common scheme you are going to face, so I always like to have one pure Cover 3 beater, and this is it. As we drop back, the streak holds the deep blue defender in the middle of the field and the corner route pulls down the deep blue defender on the short side, so now we can just bomb the post up over the top and let it fly one on one.'),
    A('portland-y-wheel', 2, 'Shot', 'yours',
      'Against Cover 3 we put the tight end on a streak instead of the wheel, and now he holds the deep blue defender in the middle of the field. The deep blue defender on the short side gets held down by the corner route, so we can fire the post up over the top for a one play touchdown.'),
    A('mtn-y-corner-z-choice', 1, 'Shot', 'yours',
      'We stem the tight end deeper on his auto motion, so he turns basically into a seam route, and against a Cover 3 look he just goes right down it. The safety plays the middle of the field and the slot fade pulls the corner out, so we fire that right up the seam.')]),
  ('Coverages', 'Cover 2', 'How do I attack Cover 2?', 'c2', None, [
    A('cheat-pa-boot-lt-flat', 2, 'Pass', 'yours',
      'This is even better against Cover 2, because when we boot out, the deep half has to take that streak. Our go to route is the corner route, and because he stems inside first, he avoids the jam from the Cover 2 corner and gets up over the top of him, so unless that corner is sinking like 25 yards, you can just drop it in along the sideline.',
      'The Corner Route'),
    A('z-out', 1, 'Shot', 'yours',
      'Two deep safeties pre snap could be a Cover 2, and that is where we go to the slot fade. The seam route keeps the safety in the middle of the field, and because the slot fade starts condensed and goes out, the corner never gets hands on him, so he gets a free release up into that hole outside the safety.'),
    A('mtn-y-corner-z-choice', 3, 'Pass', 'yours',
      'The tight end we motioned over holds those guys in the middle of the field, so if they are running some sort of Cover 2 where we can throw it back shoulder, we quick throw the slot fade as he breaks to the outside and drop it in right there.')]),
  ('Coverages', 'Man', 'How do I attack man?', 'c1',
   'Unless they are bringing a blitz, send all five out: if you block your running back and the linebacker is not blitzing, he sits in the middle and robs the middle of the field.', [
    A('mtn-return', 2, 'Man beater', 'yours',
      'This is our go to man beater, and from the back of the stack he breaks in, then breaks out. We get some really natural pick plays off the stack, and because he breaks in first, he gets a ton of separation as he breaks to the outside, so drop it in.'),
    A('mtn-slot-option', 1, 'Man beater', 'yours',
      'You know I love option routes, they are great versus man, and this one is the first place I like to look. He gets upfield and can go inside or outside, and here he breaks inside with 2 to 3 yards of separation, so nice and easy, fire that in.'),
    A('mtn-return-flood-stick', 3, 'Man beater', 'yours',
      'This play works versus man and works versus zone, so you do not have to guess right what he is in. Our tight end is on an option route, so he sits down against zone, but against man he breaks out from his man with 2 to 3 yards of separation, so drop that in right there and pick up the first down.')]),
  ('Coverages', 'Match', 'How do I attack match?', 'c4',
   'Make sure he is really in match: if it is a drop version of match, or he is just shading, he is not actually playing match.', [
    A('portland-y-wheel', 1, 'Shot', 'yours',
      'This is our big match beater, and the reason why is the wheel mixed with the Z post. The two players on that side have a really hard time diagnosing who should take what, so when the tight end wheels up field they switch responsibilities, and by the time one comes in to take the Z post, the Z is already breaking inside with 4, 5, 6 yards of separation.')]),
  ('Coverages', 'Zero man and blitz', 'How do I attack zero man and the blitz?', 'c0', None, [
    A('mtn-mesh-rail', 3, 'Man beater', 'yours',
      'A lot of people running heavy man blitzes like to guard the running back out of the backfield with their user, but they get confused by the motion and the crossers coming in. All of their man players get caught inside, and the running back just becomes our hot wheeling up the field, so drop it in for a walk in touchdown.'),
    A('mtn-return-flood-stick', 4, 'Pass', 'yours',
      'In a heavy blitzing zero man look, that linebacker has to get out of the box and actually get to the running back in time. When he gets caught inside, we throw that quick flat route to the running back and pick up like 15 to 20 yards.'),
    A('mtn-return', 3, 'Shot', 'mine',
      'If they do not have anybody in the middle of the field, we have the deep post attacking the middle. He is going to be one on one, so as he breaks into the middle with 3 to 4 yards of separation, fire it in right there.')]),
  ('How to', 'Two safeties deep', 'How do I beat two safeties deep?', None, None, [
    A('portland-y-wheel', 3, 'Shot', 'yours',
      'Against Cover 2, if they have no vert hook, you can split the safeties with the Z post. And against Cover 2 man, when the post breaks with separation, both safeties get pulled outside and the middle of the field is completely wide open, so drop it right there.'),
    A('mtn-y-corner-z-choice', 2, 'Shot', 'yours',
      'Even if it is not Cover 3, the tight end is still going to get vertical. Against a Cover 2 with the split high safeties, if the linebacker is staying shallow with the safeties back, pass it up over top of him into that hole, high point that football and we are in for the score.'),
    A('flood-seam', 2, 'Shot', 'yours',
      'The slot fade and the streak get vertical and pull those deep safeties out, so against Cover 2 we are just reading the middle of the field with the tight end we motioned over. If their linebackers are not getting depth on him, you can just fire that right down the middle of the field.')]),
  ('How to', 'One safety deep', 'How do I beat one safety deep?', None, None, [
    A('cheat-pa-boot-lt-flat', 1, 'Pass', 'yours',
      'Our go to route is the outside receiver on a corner route, where he stems inside, then breaks to the corner. Even against Cover 3 the streak pulls that deep defender back, so all we want to do is wait long enough for the streak, and now we can throw that corner route up over the top.'),
    A('hb-duo', 1, 'Run', 'yours',
      'When he sits in single high against our shotgun looks, we can run duo right at him. We are doubling the interior players, then working off the double teams and getting to the linebackers, so run with a little bit of patience and let these double teams hit.'),
    A('z-out', 4, 'Shot', 'mine',
      'The inside stem route goes in and up the seam. If at the snap we see the corner bailing to the deep third and the safety late rotating over, or playing too far over the tight end going up the opposite seam, we fire the seam ball right up the inside seam route.')]),
  ('How to', 'Explosive play', 'How do I hit an explosive play?', None,
   'Hunting a big play, be careful not to get too aggressive and throw a bad pick.', [
    A('mtn-mesh-rail', 1, 'Shot', 'yours',
      'When I want to try to hit a big play, I go to this one, because these cheat motion wheels are just some of the best routes in the game. The auto motion comes all the way across the field and wheels up the sideline, the streak pulls the deep blue defender back, and you can wait and throw it deeper in along the sideline for a walk in touchdown.'),
    A('flood-seam', 1, 'Shot', 'mine',
      'We motion the tight end across the field, and now we have three vertical routes all working. Against Cover 3 the slot fade holds the corner and the streak holds the safety in the middle of the field, so the tight end we motioned over gets wide open down the seam, the linebacker stays shallow, and you can just throw that up.'),
    A('mtn-inside-zone', 1, 'Run', 'mine',
      'This is the same motion as Mtn Mesh Rail, so they do not know if it is run or pass. Our outside receiver motions across the field and players start leaving the box to go with him, then when we run the ball everybody gets pinned inside, so hand it off up the middle, put our foot in the ground and we can go untouched for the score.')]),
  ('How to', 'Move the chains', 'How do I move the chains?', None, None, [
    A('mtn-slot-option', 3, 'Pass', 'yours',
      'The option route gives you little checkdowns versus zone. If they run zone and everybody drops back, he is not going to run inside or out, he is just going to check up and sit down, so drop that in for the easy first down.'),
    A('mtn-mid-zone', 3, 'Run', 'mine',
      'We have an in-line tight end and the receivers are condensed, so they are involved in the run game as well. Motion that guy out and our receiver comes in and blocks the linebacker at the second level, so we can put our foot in the ground and get up field for the big pickup.'),
    A('mtn-mesh-z-rail', 4, 'Pass', 'mine',
      'If the wheel is not there, we have the drag underneath with the post over the top. When the linebackers are all playing back, we throw the drag underneath them as our checkdown option.')]),
  ('How to', 'Playmaker in space', 'How do I get a playmaker in space?', None, None, [
    A('mtn-rpo-alert-swing', 2, 'RPO', 'mine',
      'Our outside receiver goes up and around the quarterback and does a bubble out the other way, the same motion as Mtn Mesh Z Rail, so they do not know if they should follow the wheel, stay in the box on the run or go out to the bubble. If they are staying inside and we see a one on one block out there with everybody else caught inside, just flip it out to the bubble, make a guy miss and turn it up field.'),
    A('mtn-mesh-z-rail', 2, 'Pass', 'mine',
      'Against man the defender follows him inside, but when he shoots back out, a lot of the time the defender will not follow him back out the other way. Your eyes are already on the wheel, so if you see that man defender inside, just whip it out there right away, and now we have one on one with the safety, so make a guy miss and get in for the score.'),
    A('mtn-return-flood-stick', 2, 'Pass', 'mine',
      'He motions out, then motions back in, so against zone he is basically running a corner route and we read the flat defender. If the flat plays down, he gets up over the top and we drop it in right there, then he makes a guy miss, turns up field and picks up a big play.')]),
  ('Game situations', 'First and ten', 'What do I call on first and ten?', None,
   'Stretch is not just about bouncing it: if he is overplaying to the outside, read it out and cut it back inside.', [
    A('hb-stretch', 1, 'Run', 'yours',
      'We like to start with the run, and the great thing with stretch is we can run it to either side. I like to just take the center and split this field in half, count our blockers on each side and see where we have the numbers advantage, and when he is keeping guys out of the box, with really only two in the box on one side, plus a safety and a corner, I like our numbers there.'),
    A('mtn-mid-zone', 1, 'Run', 'mine',
      'The motion either helps disguise if it is run or pass or helps pull people out of the box. Once I motion this guy out of the bunch, players start to leave the box, the linebacker leaves and opens up the hole in the middle of the field, and with a pancake block we get 9 to 10 yards right up the gut.'),
    A('cheat-pa-boot-lt-flat', 3, 'Pass', 'mine',
      'Once the run game is going, this kind of looks like our insert play, but instead of him stopping he peels back out the other way and we boot out. After the play action, if we get everybody biting down, the user and the linebackers, we have a big hole in the middle, and that is where I like to throw that trail route.')]),
  ('Game situations', 'Third and short', 'What do I call on third and short?', None, None, [
    A('mtn-insert-zone-wk', 1, 'Run', 'yours',
      'Third and one, so let\'s run the ball again. We are running inside zone away from the motion, so aim between the guard and the tackle and just look for the hole, and with the guard getting to the second level, put your foot in the ground and get downhill.'),
    A('mtn-mesh-rail', 5, 'Pass', 'yours',
      'Third and three, so we got to be a little careful here: we go to gun and take the checkdown. If everything is covered deep, check it down to the tight end, because against zone he sits down and against man he keeps going out to the sideline.'),
    A('hb-duo', 2, 'Run', 'mine',
      'Duo is downhill blocks right up the middle. We double team here and he works up to the second level, so buy time, let him actually get there, read off those blocks and then explode up the middle of the field into the open.')]),
  ('Game situations', 'Third and long', 'What do I call on third and long?', None, None, [
    A('mtn-return', 1, 'Man beater', 'yours',
      'Third and seven and he is running a lot of man, so we go to our go to man beater and get up over the top on the corner route. The corner route on the stack is a super sharp breaker, so it gets a ton of separation, and even against two man under with a safety over the top, we can pass this back and keep it away from that safety.'),
    A('z-out', 2, 'Pass', 'mine',
      'The slot fade and the inside breaking seam route pull all the deep blue defenders back, then at about 15, 18 yards the out route comes right in behind them against zone, and you can just fire that in.'),
    A('flood-seam', 3, 'Shot', 'mine',
      'Against Cover 2 the slot fade gets up behind the flat defender, and the safety on that side has to split the difference between the tight end seam and the slot fade. If the slot fade is open, drop it in along the sideline, like we did on fourth and 12 for a huge pickup.')]),
  ('Game situations', 'Red zone', 'What do I call in the red zone?', None, None, [
    A('rpo-alert-bubble', 1, 'RPO', 'yours',
      'I really like RPO bubbles in the red zone, because they force them to respect it. Outside the hash we have one, two, three and they only have two defenders, so if no one jumps out after the snap, don\'t even think about it, just throw that bubble right away with two blockers on two defenders.'),
    A('mtn-slot-option', 2, 'Man beater', 'yours',
      'In the red zone a lot of people like to play press across the board, but because we motion him in behind into the insert spot, they cannot press him. He gets a free release off the ball and breaks outside with 2 to 3 yards of separation, and we throw it in for the score.')]),
]

def setup(p):
    if p['id'] in DO: return DO[p['id']]
    sc = p.get('screen') or {}
    if sc.get('setup'): return sc['setup']
    parts = p.get('adjustments') or [x['t'] for x in sc.get('short') or [] if x.get('t')]
    return '. '.join(parts) + ('.' if parts else '')

threats = []
for g, name, q, cov, avoid, ans in Q:
    L = []
    for a in ans:
        p = P[a['call']]; r = p['reads'][a['read'] - 1]
        L.append({'call': a['call'], 'read': a['read'], 'kind': a['kind'], 'src': a['src'], 'front': p['formation'], 'name': p['name'],
                  'label': a['label'] or r['label'], 'why': a['why'] or r['text'], 'do': setup(p), **({'goal': 12} if name == 'Red zone' else {})})   # red zone: the ball on their 12 (his ask 2026-12-14)
    threats.append({'id': name.lower().replace(' ', '-'), 'group': g, 'name': name, 'q': q, 'cov': cov, 'avoid': avoid, 'answers': L})

# the spread and the copy rules (sk-scheme-build 2b, CLAUDE.md)
use = Counter(a['call'] for t in threats for a in t['answers'])
reads = Counter((a['call'], a['read']) for t in threats for a in t['answers'])
assert set(use) == set(P), 'plays with no answer: %s' % sorted(set(P) - set(use))
assert max(use.values()) <= 3, 'a play answers more than 3 times: %s' % [k for k, v in use.items() if v > 3]
assert max(reads.values()) == 1, 'a read answers two questions: %s' % [k for k, v in reads.items() if v > 1]
blob = json.dumps(threats, ensure_ascii=False)
assert '—' not in blob and ' men ' not in blob.lower(), 'copy rule: no em dashes, players never men'

out = os.path.join(SITE, 'data', 'attack-data.js')
open(out, 'w', encoding='utf-8').write('/* built by src/build-attack.py from Rams Play Breakdown/data.js and his two Rams transcripts; do not edit */\nwindow.ATTACK = ' + json.dumps({'key': 'rams', 'threats': threats}, ensure_ascii=False) + ';\n')
print(len(threats), 'questions,', sum(len(t['answers']) for t in threats), 'answers,', len(use), 'plays ->', out)
