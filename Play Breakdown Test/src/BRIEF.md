# Building a play breakdown on the Play Breakdown Test page (brief for the builders, 2026-12-07)

The page (`Play Breakdown Test/index.html`, drawn by `field.js`) breaks down one play at a time: The Call, Setup, one
step per read (the play runs, freezes on the read with words on the grass, the QB vision cone walks the reads), Full
Play. Two plays are finished and are the reference: **RPO Alert Power** and **PA Choice Comebacks** (data in
`src/plays/yoff.py`, staging in `engine/staging.js`). Copy their shape exactly.

Everything is for Reggie (King Reggie), a football creator. The source of every read is **his breakdown transcript**:
`C:\Users\zachb\Documents\Phenom Offense\Miss ST Transcript 1.txt` (timestamps per play are in the game plan), and the
game plan `C:\Users\zachb\Documents\Phenom Offense\Phenom Offense Game Plan.md` section 4 (his reads per play, already
pulled from the transcript). Read the transcript lines for your plays yourself; the game plan is a summary.

## Files you own (edit nothing else)
- `src/plays/<group>.py`: a `PLAYS` list of play dicts (same keys as yoff.py). Keep it valid Python at every save:
  other builders run the build at the same time and it execs every group file.
- `engine/staging-<group>.js`: the defense and timing for each read, `S('<play-id>', {...})` as in staging.js. Copy the
  helper functions (`pre`, `W`, `bites`, `at`, `sits`, `holds`) to the top of your file.
- Do NOT edit field.js, engine/deepen.js, engine/staging.js, build-data.py, index.html. If you need a change there
  (for example an option route forking deeper, see FORK_MIN in engine/deepen.js), say so in your report.

## Build and check (node only, no Chrome: Premiere is open on his machine)
- `python src/build-data.py` (from `Play Breakdown Test/`) writes data.js. It asserts every play has card art.
  If it fails on another group's file, wait a few seconds and run it again.
- `node src/audit.js <play-id> --defense` runs the real engine: every man's route (card coords), each read's throw,
  catch spot and time, nearest defender, the ring defenders' spots at snap > moment > end, and every defender.
  `node src/audit.js` alone gives one block per play. Use it after every change. No browser, no screenshots.

## The play dict
- `id` (kebab, the ids below), `name` (the book's name), `formation`, `type` ('Run Game' | 'Pass Game' | 'Screen'),
  `subtype`, `pillar` (its section), `tags`, `slug` (the card slug below), `libFamily` 'Shotgun', `libSet`,
  `runSide` ('R'/'L' for runs, else None), `bscheme` (runs: the blocking scheme name from scheme-database/blocking.json
  that matches the play, e.g. 'BTPower'; without it linemen do not pull), `whenToUse` (two sentences, his words),
  `reads` [{label, at: [card keys], text}], `adjustments` (list of plain strings), `adjustOps`, `fix: []`,
  `videoUrl: None`, `screen`.
- `reads`: in HIS order, labels short and from his words (2 to 4 words), text 2 or 3 sentences that say what he says:
  the trigger and the throw ("if they do X, we go to Y"). Never invent a read he does not give.
- `adjustOps`: the card changes his setup makes, one per adjustment (None when nothing changes). Ops (engine/geo.js
  adjustGeo): `{'man': key, 'route': [[x, y], ...]}` (card offsets from where the man lines up, first point near 0,0;
  see the comeback in yoff.py), `{'man': key, 'mpath': [[x, y], ...]}` (a motion, field spots), `{'man': key, 'at': [x, y]}`
  (moves his alignment), `{'flip': True}` (mirrors the whole play), `{'man': key, 'opt': name}`.
- `screen`:
  - `setup: ''`, and `short`: the setup items, ONLY how the play is set up (side, motion, hot routes, route changes),
    each one played out on the field (memory rule "setup means the setup"). Kinds: `{'t', 'show': 'wide', 'lit': [...]}`
    (shades the short side, prints WIDE SIDE), `{'t', 'show': 'route', 'man', 'word', 'f', 'dx', 'dy', 'side'}` (draws the
    card route, then his new one over it), `{'t', 'show': 'motion', 'man', 'word'}` (draws the man's motion),
    `{'t', 'show': 'man', 'man', 'word'}` (lights and frames a man, e.g. the back's side). If he gives no adjustments,
    the setup is just the formation side he names.
  - `pair` (the play it pairs with, from the game plan families), `key` (the card key of the first read, drawn red).
  - `turf`: words printed on the grass. `call`: [{man, word, f, dx, dy, side}] on The Call (one per main route, his
    names for them). Per read `rN`: [{depth, x0, x1, word}] a depth line (only when he names a depth).
  - `tags`: one per read, `rN: {'on': man key | 'ring', 'word', 'side': -1 to print left, 'dx', 'dy'}`. CAPITALS,
    a short exact phrase of his (at most about 22 letters), never a paraphrase.
  - `cam`: `{'rN': 'wide'}` holds a whole field shot for a read about the whole field (the checkdown in PA Choice Comebacks).

## The staging (engine/staging-<group>.js)
- `S(id, { cov, cam, wide: 'R', keys: [one per read], adj: [pre({...})], run: {...} })`. Read the header of
  `engine/staging.js` and `engine/offense-film.js` lines 1 to 60 for every field: `cov` (c0 c1 c2 c3 c4 c2m), `lit`,
  `ring` (defender names), `def` (defender changes), `throws: [{man, at}]`, `hand: {to, at}`, `run: {who, path}`,
  `fake`, `drop`, `branch: {man: index}` (which option branch), `reroute: {man: points}`, `move`, `moveAt`, `ppa`, `end`,
  `words` (W(...), not drawn here, but keep his phrases), `hold`.
- Defender names are the shell names, listed in the staging.js header (c3, c2, c4). c3 order on the field: DE DT DT DE
  LB LB NB CB S S CB = 'Hook to curl left' and 'Hook to curl right' are the LBs, 'Curl to flat right' the nickel,
  'Curl to flat left (creep)' and 'Deep middle third' the safeties, the bail thirds the corners. Check others with
  `--defense`. Defender x and zone values in staging are CARD coordinates (ball in the middle); the engine maps them
  onto the hash. The audit prints FIELD coordinates (ball at x 0, middle of the field at x 6.67).
- **The hash: every play starts on the LEFT hash** (his rule). That means the wide side is always on the right:
  `wide: 'R'` on every play. If a card draws the play's wide side on the left (PA Slot Cross has the short side on the
  right), mirror it with a `{'flip': True}` first op and say so in your report.
- **Make the defense DO what his words say** on each read (sk-scheme-build: if he says the linebackers stay shallow,
  they sit shallow; if a player bites, he chases; if the safeties play back, they backpedal). Ring the defenders his
  read is about. The thrown receiver must be caught, open the way his words say (check the nearest defender at the
  catch), and thrown at the moment the read makes sense (a hitch is thrown after he turns back, a sit route after he
  sits, the clear out clears first).
- Runs: the carrier's path and the hand off (see `power()` in staging.js); zone defenders pursue any run unless held
  (`holds`). A QB keep or draw: `run: {who: 'qb', path}` with no hand.
- Screens: linemen out in front with `move: {ol0..ol4: paths}` and `moveAt`.

## Standing rules (his, all of them matter)
- Every word on screen is his (labels, tags, grass words): lift his phrase, never invent one. No em dashes anywhere.
  Say "players", never "men".
- **Routes go deep** (his rule): no route ends short. Up-field routes run on to 30 (deepen.js does it), a comeback
  breaks where he says, crossers run across to the far numbers, drags get 3 to 4 yards up first, a flat from the back
  gets past the line. Check every route's depth in the audit against his words before you finish.
- Option routes: show the branch the read uses (`branch`), and the other branches dashed before the snap (automatic).
- If a read needs a route the card does not have, use `reroute` on that read and say so in the report.

## Report back (short)
Per play: the reads (label + one line), what the setup items are, each read's audit line (throw, catch spot and time,
nearest defender), anything you could not match to his words, anything that needs a change outside your files.
