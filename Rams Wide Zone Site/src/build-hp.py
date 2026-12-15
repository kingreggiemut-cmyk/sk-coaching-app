"""Copies the Vault's History & Personnel screen (Style Vault/kits/kr-ui/sk-hp-r1, option A The Desk, his pick 2026-12-07)
forward into the Phenom Offense Site as screens/hp, pointed at Rams Play Breakdown and the Vault libs by path. Run it
again after the Vault copy changes; the screen itself is never hand edited here."""
# RAMS WIDE ZONE SITE (2026-12-13): this builder came over with the copy of the Phenom Offense site and builds the
# Mississippi State History & Personnel screen. The Rams History & Personnel waits on researched Rams facts, so the wall shows it as COMING UP and nothing
# links screens/hp. Do not run it as it is: it would write over the Phenom site (OUT). Point it at Rams data first.
raise SystemExit('build-hp.py: the Rams History & Personnel waits on researched Rams facts; this builder still makes the Mississippi State screen')
import os, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'Style Vault', 'kits', 'kr-ui', 'sk-hp-r1')
OUT = os.path.join(R, 'Phenom Offense Site', 'screens', 'hp')
os.makedirs(OUT, exist_ok=True)
VAULT = '../../../Style Vault/kits/kr-ui/'
PBT = '../../../Rams Play Breakdown/'

def sub(s, pairs, name):
    for o, n in pairs:
        assert s.count(o) >= 1, (name, o)
        s = s.replace(o, n)
    return s

js = open(os.path.join(SRC, 'hp.js'), encoding='utf-8').read()
js = sub(js, [
    ("const ctx = { team: TEAM, img: 'vendor/', STATIC: true };", "const ctx = { team: TEAM, img: '../../img/', STATIC: true };"),
    ("const LOGO = 'vendor/lg-msstate.png';", "const LOGO = '../../img/lg-msstate.png';"),
    ("const GROUND_STAGE = '../lib/grounds/ground-stage.js', GROUND_PIC = `vendor/ground-${V}.jpg`;",
     "const GROUND_STAGE = '" + VAULT + "lib/grounds/ground-stage.js', GROUND_PIC = 'ground-a.jpg';"),
    ("window.ground.prep(Object.assign({}, TEAM), 'vendor/')", "window.ground.prep(Object.assign({}, TEAM), '../../img/')"),
], 'hp.js')
assert "'vendor/" not in js and '`vendor/' not in js, 'a vendor path left in hp.js'
open(os.path.join(OUT, 'hp.js'), 'w', encoding='utf-8').write(js)
for f in ['hp.css', 'hp-data.js', 'vs-c.js']:
    shutil.copyfile(os.path.join(SRC, f), os.path.join(OUT, f))
shutil.copyfile(os.path.join(SRC, 'vendor', 'ground-a.jpg'), os.path.join(OUT, 'ground-a.jpg'))

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
html = sub(html, [
    ("<title>History &amp; Personnel round 1: three ways (Mississippi State)</title>", "<title>Phenom Offense: History &amp; Personnel</title>"),
    ("<!-- History & Personnel round 1", "<!-- Phenom Offense History & Personnel: option A The Desk, copied forward from the Vault's sk-hp-r1 by\n     src/build-hp.py. In the network it runs with ?embed=1 (no board bar, Back goes to the wall). History & Personnel round 1"),
    ('href="vendor/tokens.css"', 'href="' + PBT + 'vendor/tokens.css"'),
    ('href="../lib/', 'href="' + VAULT + 'lib/'),
    ('src="vendor/paper.js"', 'src="' + PBT + 'vendor/paper.js"'),
    ('src="vendor/shine.js"', 'src="' + PBT + 'vendor/shine.js"'),
    ('src="../lib/', 'src="' + VAULT + 'lib/'),
    ('src="../gameday-r3/', 'src="' + VAULT + 'gameday-r3/'),
    ('src="vendor/data.js"', 'src="' + PBT + 'data.js"'),
    ('src="vendor/sk-cards.js"', 'src="' + PBT + 'engine/sk-cards.js"'),
    ('src="vendor/geo.js"', 'src="' + PBT + 'engine/geo.js"'),
    ("SCHEME KINGS: HISTORY &amp; PERSONNEL ROUND 1 (MISSISSIPPI STATE)", "PHENOM OFFENSE: HISTORY &amp; PERSONNEL"),
], 'index.html')
assert 'vendor/' not in html.replace('Rams Play Breakdown/vendor/', ''), 'a vendor path left'
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', OUT)
