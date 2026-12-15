"""Copies the Vault's Story screen (Style Vault/kits/kr-ui/sk-story-r1, option C The Desk, his pick 2026-12-07)
forward into the Phenom Offense Site as screens/story. In the network it runs with ?embed=1&v=c: no board bar, Back
goes to the wall, and Play puts the YouTube player (MSU Phenom Deep Dive) in the screen. Run it again after the Vault
copy changes; the screen itself is never hand edited here."""
# RAMS WIDE ZONE SITE (2026-12-13): this builder came over with the copy of the Phenom Offense site and builds the
# Mississippi State Story screen. The Rams Story waits on researched Rams facts, so the wall shows it as COMING UP and nothing
# links screens/story. Do not run it as it is: it would write over the Phenom site (OUT). Point it at Rams data first.
raise SystemExit('build-story.py: the Rams Story waits on researched Rams facts; this builder still makes the Mississippi State screen')
import os, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'Style Vault', 'kits', 'kr-ui', 'sk-story-r1')
OUT = os.path.join(R, 'Phenom Offense Site', 'screens', 'story')
os.makedirs(os.path.join(OUT, 'vendor'), exist_ok=True)
for f in ['story.css', 'story.js']:
    shutil.copyfile(os.path.join(SRC, f), os.path.join(OUT, f))
# only what The Desk uses (the board's footage clip and the A cut-out stay in the Vault)
for f in ['poster.jpg', 'kt-photo.jpg', 'lebby-photo.jpg', 'ground-desk.jpg']:
    shutil.copyfile(os.path.join(SRC, 'vendor', f), os.path.join(OUT, 'vendor', f))
html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
o = '<title>Story round 1: the deep dive, three ways (Mississippi State)</title>'
assert html.count(o) == 1
html = html.replace(o, '<title>Phenom Offense: The Story</title>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', OUT)
