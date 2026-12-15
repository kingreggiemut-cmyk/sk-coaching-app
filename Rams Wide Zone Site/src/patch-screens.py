# One-off: points the four copied Vault screens at the Phenom data and the network (2026-12-07). Kept for the record.
# RAMS WIDE ZONE SITE (2026-12-13): the screens in this folder are already patched and rebranded for the Rams; do not run.
raise SystemExit('patch-screens.py is a one-off record; the Rams screens are already patched')
import re
VL = "../../../Style Vault/kits/kr-ui/"
PB = "../../../Rams Play Breakdown/"
NETHELP_OLD = "{ id: 'network', icon: 'net', short: 'NETWORK', word: 'Kings Network', sub: 'Every channel', help: 'Kings Network|Every channel: Kingmaker CFB, Kingmaker Pro, Campus Kings, Scheme Kings.' }"
NETHELP_NEW = "{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of the Phenom Offense.' }"
EMB = """
/* THE PHENOM SITE (2026-12-07): in the network (index.html) the screen runs with ?embed=1: no test bar, the whole window,
   and its doors set the network's route (GO) instead of a toast. Standalone it still works as the Vault board. */
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const GO = h => { if (window.top !== window) { window.top.location.hash = h; return true; } return false; };
"""
RAW_MS = "TK === 'msstate' ? { name: 'Bulldogs', city: 'Mississippi State', short: 'MSU', league: 'College', logo: 'lg-msstate.png', primary: '#702e3e', secondary: '#c2c5c8', accent: '#FFFFFF', pennantLogo: 'tone' } : "
for d, f in [('forms', 'forms.js'), ('section', 'section.js'), ('plays', 'plays.js'), ('sheet', 'sheet.js')]:
    p = f'{d}/{f}'; s = open(p, encoding='utf-8').read()
    s = s.replace("from '../lib/grounds/ground-stage.js'", f"from '{VL}lib/grounds/ground-stage.js'")
    s = s.replace("const LIB = '../lib/img/', R7 = '../sk-play-r7/vendor/';", f"const LIB = '{VL}lib/img/', R7 = '{PB}vendor/';")
    s = s.replace("const TT = {\n", "const TT = {\n  msstate: { key: 'msstate', name: 'Bulldogs', logo: 'lg-msstate.png', primary: '#702e3e', secondary: '#c2c5c8', base: R7 },\n", 1)
    s = s.replace("const TK = TT[Q.get('team')] ? Q.get('team') : '49ers', TEAM = TT[TK];", "const TK = TT[Q.get('team')] ? Q.get('team') : 'msstate', TEAM = TT[TK];" + EMB)
    s = s.replace("const raw = TK === '49ers' ?", "const raw = " + RAW_MS + "TK === '49ers' ?")
    s = s.replace(NETHELP_OLD, NETHELP_NEW)
    s = s.replace("const w = innerWidth, h = innerHeight - 118,", "const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118),")
    s = s.replace("onOut: k => toast(k === 'install' ? 'Back to the Install' : 'Kings Network')", "onOut: k => GO(k === 'install' ? 'install' : '') || toast(k === 'install' ? 'Back to the Install' : 'Kings Network')")
    checks = ['ground-stage', 'LIB = ', 'msstate: {', 'EMBED', "const raw = TK === 'msstate'", 'The Network', 'EMBED ? 0', 'GO(k ===']
    print(p, [c for c in checks if c not in s] or 'all in')
    open(p, 'w', encoding='utf-8').write(s)
    h = open(f'{d}/index.html', encoding='utf-8').read()
    for a, b in [('"../sk-play-r7/vendor/', f'"{PB}vendor/'), ('"../sk-play-r7/engine/', f'"{PB}engine/'), ('"../sk-play-r7/rail.css"', f'"{PB}rail.css"'),
                 ('"../sk-play-r7/data.js"', f'"{PB}data.js"'), ('"../lib/', f'"{VL}lib/'), ('"../paper-r1/', f'"{VL}paper-r1/'), ('"../sk-section-r2/', f'"{VL}sk-section-r2/'),
                 ('"../sk-sheet-r1/sheet-data.js"', '"../../data/sheet-data.js"'), ('<script src="sheet-data.js"></script>', '<script src="../../data/sheet-data.js"></script>')]:
        h = h.replace(a, b)
    if '.embed #bar' not in h: h = h.replace('</head>', '<style>.embed #bar{display:none}</style>\n</head>', 1)
    print('  index refs:', sorted(set(x.split('/')[1] for x in re.findall(r'(?:src|href)="(\.\./[^"]+)"', h))))
    open(f'{d}/index.html', 'w', encoding='utf-8').write(h)
