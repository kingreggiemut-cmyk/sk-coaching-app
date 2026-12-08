"""Copies the Vault's Drives screen (Style Vault/kits/kr-ui/sk-drives-r2, his look 2026-12-07) forward into the Phenom
Offense Site as screens/drives, pointed at Play Breakdown Test and the Vault libs by path. Run it again after the Vault
copy changes; the screen itself is never hand edited here."""
import os
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'Style Vault', 'kits', 'kr-ui', 'sk-drives-r2')
OUT = os.path.join(R, 'Phenom Offense Site', 'screens', 'drives')
os.makedirs(OUT, exist_ok=True)

def sub(s, pairs, name):
    for o, n in pairs:
        assert s.count(o) >= 1, (name, o)
        s = s.replace(o, n)
    return s

js = open(os.path.join(SRC, 'drives.js'), encoding='utf-8').read()
js = sub(js, [
    ("logo: 'vendor/lg-msstate.png'", "logo: '../../img/lg-msstate.png'"),
    ("import('../lib/grounds/ground-stage.js')", "import('../../../Style Vault/kits/kr-ui/lib/grounds/ground-stage.js')"),
    ("prep(raw, 'vendor/')", "prep(raw, '../../img/')"),
    ("(Q.get('field') || '../../../../Play Breakdown Test/index.html')", "(Q.get('field') || '../../../Play Breakdown Test/index.html')"),
    ("const KEY = Q.get('key') || 'sk-drives-r2';", "const KEY = Q.get('key') || 'phenom-drives';"),
], 'drives.js')
open(os.path.join(OUT, 'drives.js'), 'w', encoding='utf-8').write(js)
open(os.path.join(OUT, 'drives.css'), 'w', encoding='utf-8').write(open(os.path.join(SRC, 'drives.css'), encoding='utf-8').read())

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
html = sub(html, [
    ("<title>Drives round 2: up the field, stickers on the real field (Mississippi State)</title>", "<title>Phenom Offense: Drives</title>"),
    ("<!-- Drives round 2", "<!-- Phenom Offense Drives: copied forward from the Vault's sk-drives-r2 by src/build-drives.py. In the network it runs\n     with ?embed=1 (no test bar, Back goes to the wall). Drives round 2"),
    ('href="vendor/tokens.css"', 'href="../../../Play Breakdown Test/vendor/tokens.css"'),
    ('src="vendor/paper.js"', 'src="../../../Play Breakdown Test/vendor/paper.js"'),
    ('src="vendor/shine.js"', 'src="../../../Play Breakdown Test/vendor/shine.js"'),
    ('src="../lib/', 'src="../../../Style Vault/kits/kr-ui/lib/'),
    ('src="../gameday-r3/', 'src="../../../Style Vault/kits/kr-ui/gameday-r3/'),
    ('src="vendor/data.js"', 'src="../../../Play Breakdown Test/data.js"'),
    ('src="vendor/sk-cards.js"', 'src="../../../Play Breakdown Test/engine/sk-cards.js"'),
    ('src="vendor/geo.js"', 'src="../../../Play Breakdown Test/engine/geo.js"'),
    ("SCHEME KINGS: DRIVES ROUND 2, UP THE FIELD (MISSISSIPPI STATE)", "PHENOM OFFENSE: DRIVES"),
], 'index.html')
assert 'vendor/' not in html.replace('Play Breakdown Test/vendor/', ''), 'a vendor path left'
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', OUT)
