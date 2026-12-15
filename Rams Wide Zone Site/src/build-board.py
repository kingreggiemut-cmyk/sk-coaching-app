"""Copies the Vault's Board screen (Style Vault/kits/kr-ui/sk-board-r1, option A The Scout Wall, his pick 2026-12-07)
forward into the Rams Wide Zone Site as screens/board, turned from the Vault's Mississippi State board into the Rams
(Madden 27). In the network it runs with ?embed=1&v=a: no board bar, Back goes to the wall. The framed cork stays fixed,
the plays and string pan and zoom, the network sky sits behind it. Its save is localStorage rams-board (the Board TV on
the wall reads it too). Run it again after the Vault copy changes; the screen itself is never hand edited here.
The plays (vendor/plays.js) and their cards (vendor/cards/<id>.svg, sk-cards.js drawCard of the play with his setup
applied, as the phone draws it) come from Rams Play Breakdown/data.js, not the Vault's Phenom plays.
The seed (the board opens mid use), the Rams plays he names for each tag (Wide Zone Offense/Rams Transcript 1.txt,
Rams WZ Transcript 2.txt):
  Vs Man       Mtn Return ("our go to man beater"), Mtn Mesh Rail (the drag, the post and the running back wheel versus
               man), Portland Y-Wheel (the corner route and the option route versus man)
  Vs Zone      Slot Option ("one pure cover three beater"), Flood Seam (the seam versus cover three and cover two)
  Vs the Blitz Mtn Mesh Rail (the running back wheel "becomes our hot" against heavy man blitzers), Mtn Return Flood
               Stick (the table route to the running back against a heavy blitzing man look)
  Money Downs  Mtn Return (his call on third and seven), Mtn Return Flood Stick (third and 16, fourth and four)"""
import json, os, shutil, subprocess
R = os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
SRC = os.path.join(R, 'Style Vault', 'kits', 'kr-ui', 'sk-board-r1')
OUT = os.path.join(R, 'Rams Wide Zone Site', 'screens', 'board')
PB = os.path.join(R, 'Rams Play Breakdown')
if os.path.isdir(os.path.join(OUT, 'vendor', 'cards')):
    shutil.rmtree(os.path.join(OUT, 'vendor', 'cards'))
os.makedirs(os.path.join(OUT, 'vendor', 'cards'), exist_ok=True)

def sub(s, pairs, name):
    for o, n in pairs:
        assert s.count(o) >= 1, (name, o)
        s = s.replace(o, n)
    return s
def clean(s, name):
    for bad in ('msstate', 'Mississippi', 'Bulldog', 'Phenom', 'PHENOM', '702e3e', 'c2c5c8'):
        assert bad not in s, (name, 'still says', bad)
    return s

SEED_OLD = """/* the seed: his Attack It answers from the Phenom game plan (Man; Cover 3; Zero man and blitz; third and short, third and long) */
const SEED = { man: ['empty-fk-bubble-post', 'strong-flood', 'flood-swap'], zone: ['empty-bubble-spot', 'pa-choice-comebacks'],
  blitz: ['empty-bubble-screen', 'pa-slot-cross'], money: ['stick-z-comeback', 'pa-deep-choice'] };"""
SEED_NEW = """/* the seed: the Rams plays he names for each (src/build-board.py lists his words) */
const SEED = { man: ['mtn-return', 'mtn-mesh-rail', 'portland-y-wheel'], zone: ['slot-option', 'flood-seam'],
  blitz: ['mtn-mesh-rail', 'mtn-return-flood-stick'], money: ['mtn-return', 'mtn-return-flood-stick'] };"""
js = open(os.path.join(SRC, 'board.js'), encoding='utf-8').read()
js = clean(sub(js, [
    ("the Vault. The board keeps its own save (localStorage phenom-board,", "the Vault. The board keeps its own save (localStorage rams-board,"),
    ("// in the Phenom Offense Site", "// in the Rams Wide Zone Site"),
    (SEED_OLD, SEED_NEW),
    ("const KEY = 'phenom-board';", "const KEY = 'rams-board';"),
    ("sticker('vendor/lg-msstate.png',", "sticker('vendor/lg-rams.png',"),
    ("'<div class=\"hubtape\">PHENOM OFFENSE</div>'", "'<div class=\"hubtape\">RAMS WIDE ZONE</div>'"),
    ("{ c1: '#702e3e', c3: '#c2c5c8', still: STATIC || RM }", "{ c1: '#003594', c3: '#FFA300', still: STATIC || RM }"),
    ("ground.cork({ primary: '#702e3e', secondary: '#c2c5c8' }", "ground.cork({ primary: '#003594', secondary: '#FFA300' }"),
    ('<img src="vendor/lg-msstate.png" alt="Mississippi State" draggable="false"><b>PHENOM OFFENSE</b>', '<img src="vendor/lg-rams.png" alt="Los Angeles Rams" draggable="false"><b>RAMS WIDE ZONE</b>'),
    ("'<b>PHENOM OFFENSE</b>'", "'<b>RAMS WIDE ZONE</b>'"),
    ("'The Phenom Offense: every tag hangs off it.'", "'Rams Wide Zone: every tag hangs off it.'"),
    ("{ label: id, c: '#702e3e' }", "{ label: id, c: '#003594' }"),
], 'board.js'), 'board.js')
open(os.path.join(OUT, 'board.js'), 'w', encoding='utf-8').write(js)
css = open(os.path.join(SRC, 'board.css'), encoding='utf-8').read()
css = clean(sub(css, [
    ("COLOUR and TYPE: Mississippi State maroon #702e3e and cream;", "COLOUR and TYPE: Rams royal blue #003594 and cream;"),
    (":root{--team:#702e3e;", ":root{--team:#003594;"),
    ("/* in the Phenom Offense Site (?embed=1): no board bar */", "/* in the Rams Wide Zone Site (?embed=1): no board bar */"),
], 'board.css'), 'board.css')
open(os.path.join(OUT, 'board.css'), 'w', encoding='utf-8').write(css)
# only what The Scout Wall uses (the desk and wall photos for B and C stay in the Vault)
for f in ['cork.js', 'grounds-b.js', 'polaroid.js', 'sticker.js']:
    shutil.copyfile(os.path.join(SRC, 'vendor', f), os.path.join(OUT, 'vendor', f))
sky = open(os.path.join(SRC, 'vendor', 'sky.js'), encoding='utf-8').read()
sky = clean(sub(sky, [("(Phenom Offense Site net.js, drawSky + drawStars)", "(the site's net.js, drawSky + drawStars)"),
                      ("const SC1 = o.c1 || '#702e3e', SC2 = o.c3 || '#c2c5c8';", "const SC1 = o.c1 || '#003594', SC2 = o.c3 || '#FFA300';")], 'sky.js'), 'sky.js')
open(os.path.join(OUT, 'vendor', 'sky.js'), 'w', encoding='utf-8').write(sky)
if os.path.exists(os.path.join(OUT, 'vendor', 'lg-msstate.png')): os.remove(os.path.join(OUT, 'vendor', 'lg-msstate.png'))
shutil.copyfile(os.path.join(PB, 'vendor', 'lg-rams.png'), os.path.join(OUT, 'vendor', 'lg-rams.png'))

# the Rams plays and their cards, drawn by the breakdown's own card engine (node)
t = open(os.path.join(PB, 'data.js'), encoding='utf-8').read()
I = json.loads(t[t.index('{'):t.rindex('}') + 1])
order = [i for s in I['sets'] for i in s['plays']]
P = {p['id']: p for p in I['plays']}
plays = [{'id': i, 'name': P[i]['name'], 'formation': P[i]['formation']} for i in order if i in P]
seed = [x for l in [['mtn-return', 'mtn-mesh-rail', 'portland-y-wheel'], ['slot-option', 'flood-seam'], ['mtn-mesh-rail', 'mtn-return-flood-stick'], ['mtn-return', 'mtn-return-flood-stick']] for x in l]
assert all(i in P for i in seed), ('the seed waits on plays', [i for i in seed if i not in P])
open(os.path.join(OUT, 'vendor', 'plays.js'), 'w', encoding='utf-8').write('window.PLAYS=' + json.dumps(plays, ensure_ascii=False, separators=(',', ':')) + ';\n')
NODE = r"""
const fs = require('fs'), vm = require('vm'), path = require('path');
const [pb, out] = process.argv.slice(1);
const ctx = { console }; ctx.window = ctx; vm.createContext(ctx);
for (const f of ['data.js', 'engine/sk-cards.js', 'engine/geo.js']) vm.runInContext(fs.readFileSync(path.join(pb, f), 'utf8'), ctx, { filename: f });
vm.runInContext(`(() => { const I = window.INSTALL, GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
  const G = skGeo({ plays: I.plays }, GEO, I.FORMS);
  window.__cards = I.plays.filter(p => p.geo).map(p => [p.id, drawCard(G.adjustGeo(p.geo, [].concat(p.fix || [], p.adjustOps || []).filter(Boolean)))]); })()`, ctx);
let n = 0;
for (const [id, svg] of ctx.__cards) { let s = svg; if (!/xmlns=/.test(s.slice(0, 200))) s = s.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"'); fs.writeFileSync(path.join(out, id + '.svg'), s); n++; }
console.log(n + ' cards');
"""
r = subprocess.run(['node', '-e', NODE, PB, os.path.join(OUT, 'vendor', 'cards')], capture_output=True, text=True)
print(r.stdout.strip(), r.stderr.strip()[:2000])
assert r.returncode == 0, 'card drawing failed'
missing = [p['id'] for p in plays if not os.path.exists(os.path.join(OUT, 'vendor', 'cards', p['id'] + '.svg'))]
assert not missing, ('no card for', missing)

html = open(os.path.join(SRC, 'index.html'), encoding='utf-8').read()
html = clean(sub(html, [
    ('<title>Board round 1: the pinboard, three ways (Mississippi State)</title>', '<title>Rams Wide Zone: The Board</title>'),
    ('<!-- Board round 1 (Scheme Kings, the Phenom Offense Site):', '<!-- Board round 1 (Scheme Kings, the Rams Wide Zone Site; copied from the Vault by src/build-board.py):'),
    ('Seeded with his Attack It answers (Phenom game plan): the board opens mid use.', 'Seeded with the Rams plays he names for each tag (src/build-board.py): the board opens mid use.'),
    ('data-help="Back to the Mississippi State TV wall."', 'data-help="Back to the Rams Wide Zone TV wall."'),
], 'index.html'), 'index.html')
open(os.path.join(OUT, 'index.html'), 'w', encoding='utf-8').write(html)
print('ok', OUT, len(plays), 'plays')
