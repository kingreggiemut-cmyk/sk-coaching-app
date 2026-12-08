"""Copies the Vault's Board screen (Style Vault/kits/kr-ui/sk-board-r1, option A The Scout Wall, his pick 2026-12-07)
forward into the Phenom Offense Site as screens/board. In the network it runs with ?embed=1&v=a: no board bar, Back
goes to the wall. The framed cork stays fixed, the plays and string pan and zoom, the network sky sits behind it.
Its save is localStorage phenom-board (the Board TV on the wall reads it too). Run it again after the Vault copy
changes; the screen itself is never hand edited here."""
import os, shutil
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'Style Vault', 'kits', 'kr-ui', 'sk-board-r1')
OUT = os.path.join(R, 'Phenom Offense Site', 'screens', 'board')
if os.path.isdir(os.path.join(OUT, 'vendor', 'cards')):
    shutil.rmtree(os.path.join(OUT, 'vendor', 'cards'))
os.makedirs(os.path.join(OUT, 'vendor'), exist_ok=True)
for f in ['board.css', 'board.js']:
    shutil.copyfile(os.path.join(SRC, f), os.path.join(OUT, f))
# only what The Scout Wall uses (the desk and wall photos for B and C stay in the Vault)
for f in ['plays.js', 'cork.js', 'grounds-b.js', 'sky.js', 'polaroid.js', 'sticker.js', 'lg-msstate.png']:
    shutil.copyfile(os.path.join(SRC, 'vendor', f), os.path.join(OUT, 'vendor', f))
shutil.copytree(os.path.join(SRC, 'vendor', 'cards'), os.path.join(OUT, 'vendor', 'cards'))
html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
o = '<title>Board round 1: the pinboard, three ways (Mississippi State)</title>'
assert html.count(o) == 1, 'title changed in the Vault copy'
html = html.replace(o, '<title>Phenom Offense: The Board</title>')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', OUT)
