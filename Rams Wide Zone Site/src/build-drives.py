"""Copies the Vault's Drives screen (Style Vault/kits/kr-ui/sk-drives-r2, his look 2026-12-07) forward into the Rams Wide
Zone Site as screens/drives, pointed at Rams Play Breakdown and the Vault libs by path, and turned from the Vault's
Mississippi State board into the Rams (Madden 27): the team, the install's four sections as the sheet filters, the
starter scripts from the Rams plays, the save key rams-drives. Run it again after the Vault copy changes; the screen
itself is never hand edited here.
The starter scripts (seedPlan): the Opening Script is the order he called them in his first game (Rams WZ Transcript 2:
HB Stretch, Mtn Insert Zone Wk, Cheat PA Boot Lt Flat, then Mtn Return, "our go to man beater"), with Mtn Slot Option
as the counter off the insert motion; the Red Zone Script leads with RPO Alert Bubble ("really like RPO bubbles in the
red zone") and Mtn Slot Option (the free release in the red zone); the Two-Minute Script is his end of half drive
(Mtn Mesh Rail, Portland Y-Wheel) with Mtn Return Flood Stick, the play that works against man or zone."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'Style Vault', 'kits', 'kr-ui', 'sk-drives-r2')
OUT = os.path.join(R, 'Rams Wide Zone Site', 'screens', 'drives')
os.makedirs(OUT, exist_ok=True)

def sub(s, pairs, name):
    for o, n in pairs:
        assert s.count(o) >= 1, (name, o)
        s = s.replace(o, n)
    return s

SEED_OLD = """    { id: 'dr-open', title: 'Opening Script', slot: 'opening', main: [node('rpo-alert-power'), node('pa-slot-cross'), node('rpo-glance-post'), node('empty-bubble-screen', [node('empty-fk-bubble-post')])] },
    { id: 'dr-rz', title: 'Red Zone Script', slot: 'redZone', main: [node('empty-bubble-screen', [node('empty-bubble-spot')]), node('duo'), node('rpo-alert-qb-draw')] },
    { id: 'dr-2min', title: 'Two-Minute Script', slot: 'twoMinute', main: [node('stick-z-comeback', [node('strong-flood')]), node('pa-choice-comebacks', [node('pa-choice-vert-comebacks')]), node('deep-choice', [], [node('empty-bubble-spot')])] },"""
SEED_NEW = """    { id: 'dr-open', title: 'Opening Script', slot: 'opening', main: [node('hb-stretch'), node('mtn-insert-zone-wk', [node('mtn-slot-option')]), node('cheat-pa-boot-lt-flat'), node('mtn-return')] },
    { id: 'dr-rz', title: 'Red Zone Script', slot: 'redZone', main: [node('rpo-alert-bubble'), node('mtn-slot-option'), node('hb-stretch')] },
    { id: 'dr-2min', title: 'Two-Minute Script', slot: 'twoMinute', main: [node('mtn-mesh-rail'), node('portland-y-wheel'), node('mtn-return-flood-stick')] },"""

js = open(os.path.join(SRC, 'drives.js'), encoding='utf-8').read()
js = sub(js, [
    ("/* drives.js: Drives round 2 (his ask 2026-12-07): A Up the field, on the real field. Mississippi State (the Phenom\n   Offense): the 18 plays and their art from Play Breakdown Test/data.js (copied to vendor/), the starter scripts from\n   the Phenom call sheet and the game plan.",
     "/* drives.js: Drives round 2 (his ask 2026-12-07): A Up the field, on the real field. Rams Wide Zone (the Rams book,\n   Madden 27; copied from the Vault by src/build-drives.py): the plays and their art from Rams Play Breakdown/data.js,\n   the starter scripts from his Rams games."),
    ("const TEAM = { key: 'msstate', city: 'Mississippi State', name: 'Bulldogs', word: 'BULLDOGS', primary: '#702e3e', secondary: '#c2c5c8', logo: 'vendor/lg-msstate.png' };",
     "const TEAM = { key: 'rams', city: 'Los Angeles', name: 'Rams', word: 'RAMS', primary: '#003594', secondary: '#FFA300', logo: '../../img/lg-rams.png' };"),
    ("const CATS = [['all', 'ALL'], ['Base', 'BASE'], ['Veer N Shoot', 'VEER N SHOOT'], ['Explosive Offense', 'EXPLOSIVE'], ['Scheme Kings', 'SCHEME KINGS']];",
     "const CATS = [['all', 'ALL'], ['Base', 'BASE'], ['The Motion Series', 'MOTION'], ['Explosive Deep Shots', 'DEEP SHOTS'], ['Scheme Kings', 'SCHEME KINGS']];"),
    ("/* the starter scripts: the Opening Script is scheme.js seedDrives run on the Phenom call sheet (run, pass, run, pass,\n   the first pair's off call as the counter); Red Zone and Two-Minute from the game plan's answers and the sheet's pairs */",
     "/* the starter scripts (src/build-drives.py): the Opening Script is the order he called them in his first Rams game,\n   Red Zone leads with the RPO bubble, Two-Minute is his end of half drive */"),
    (SEED_OLD, SEED_NEW),
    ('data-help="BACK|Back to the Mississippi State network."', 'data-help="BACK|Back to the Rams Wide Zone network."'),
    ("toast('Back to the Mississippi State network')", "toast('Back to the Rams Wide Zone network')"),
    ("the printed\n   Bulldogs field, no players)", "the printed\n   Rams field, no players)"),
    ("import('../lib/grounds/ground-stage.js')", "import('../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js')"),
    ("const raw = { name: 'Bulldogs', city: 'Mississippi State', short: 'MSU', league: 'College', logo: 'lg-msstate.png',",
     "const raw = { name: 'Rams', city: 'Los Angeles', short: 'LAR', league: 'NFL', logo: 'lg-rams.png',"),
    ("prep(raw, 'vendor/')", "prep(raw, '../../img/')"),
    ("(Q.get('field') || '../../../../Play Breakdown Test/index.html')", "(Q.get('field') || '../../../Rams Play Breakdown/index.html')"),
    ("const KEY = Q.get('key') || 'sk-drives-r2';", "const KEY = Q.get('key') || 'rams-drives';"),
    ("the printed Bulldogs field", "the printed Rams field"),
    ("Mississippi State plays and art (Play Breakdown Test data.js, sk-cards.js)", "Rams plays and art (Rams Play Breakdown data.js, sk-cards.js)"),
    ("Play Breakdown Test", "Rams Play Breakdown"),
], 'drives.js')
for bad in ('msstate', 'Mississippi', 'Bulldog', 'Phenom', '702e3e', 'c2c5c8', 'MSU'):
    assert bad not in js, ('drives.js still says', bad)
open(os.path.join(OUT, 'drives.js'), 'w', encoding='utf-8').write(js)
open(os.path.join(OUT, 'drives.css'), 'w', encoding='utf-8').write(open(os.path.join(SRC, 'drives.css'), encoding='utf-8').read())

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
html = sub(html, [
    ("<title>Drives round 2: up the field, stickers on the real field (Mississippi State)</title>", "<title>Rams Wide Zone: Drives</title>"),
    ("<!-- Drives round 2", "<!-- Rams Wide Zone Drives: copied forward from the Vault's sk-drives-r2 by src/build-drives.py. In the network it runs\n     with ?embed=1 (no test bar, Back goes to the wall). Drives round 2"),
    ("(Play Breakdown Test ?drive,", "(Rams Play Breakdown ?drive,"),
    ('href="vendor/tokens.css"', 'href="../../../Rams Play Breakdown/vendor/tokens.css"'),
    ('src="vendor/paper.js"', 'src="../../../Rams Play Breakdown/vendor/paper.js"'),
    ('src="vendor/shine.js"', 'src="../../../Rams Play Breakdown/vendor/shine.js"'),
    ('src="../lib/', 'src="../../../Style Vault/kits/kr-ui/lib/'),
    ('src="../gameday-r3/', 'src="../../../Style Vault/kits/kr-ui/gameday-r3/'),
    ('src="vendor/data.js"', 'src="../../../Rams Play Breakdown/data.js"'),
    ('src="vendor/sk-cards.js"', 'src="../../../Rams Play Breakdown/engine/sk-cards.js"'),
    ('src="vendor/geo.js"', 'src="../../../Rams Play Breakdown/engine/geo.js"'),
    ("SCHEME KINGS: DRIVES ROUND 2, UP THE FIELD (MISSISSIPPI STATE)", "RAMS WIDE ZONE: DRIVES"),
], 'index.html')
assert 'vendor/' not in html.replace('Rams Play Breakdown/vendor/', ''), 'a vendor path left'
for bad in ('msstate', 'Mississippi', 'MISSISSIPPI', 'Bulldog', 'Phenom', 'PHENOM'):
    assert bad not in html, ('index.html still says', bad)
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', OUT)
