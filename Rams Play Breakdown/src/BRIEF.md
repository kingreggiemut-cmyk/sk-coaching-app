# Building the Rams play breakdowns (brief for the builders, 2026-12-13)

The Rams Play Breakdown page (`Rams Play Breakdown/index.html`, drawn by `field.js`) is a copy of the Phenom Offense
page (`Play Breakdown Test/`), switched to **Madden 27**. It breaks down one play at a time: The Call, Setup, one step
per read (the play runs, freezes on the read with words on the grass), Full Play.

**Read first, in full:** `Play Breakdown Test/src/BRIEF.md` (the Phenom brief). Every rule in it applies here, except
the differences listed below. The finished Phenom plays are your reference for the shape of everything:
`Play Breakdown Test/src/plays/{yoff,wide,dstack,bunch}.py` and `Play Breakdown Test/engine/staging*.js`.

## The source: his words
- His breakdowns: `Wide Zone Offense/Rams Transcript 1.txt` (every play, timestamps below). Read your plays' lines
  yourself, word for word. The transcript is speech to text: "motion" is often written "mtn", "Z lb" / "LB route" is the
  out route on Z Out, "cheap" is "cheat", "table route" is the running back's flat or swing route, "deep blue defender"
  is the deep zone player, "user" is the defender the other player controls.
- His games: `Wide Zone Offense/Rams WZ Transcript 2.txt` (how he calls them live; a few extra lines, e.g. "if you
  don't need to block your running back, you actually want to send all five out").
- His board's hot routes: `Rams Play Breakdown/src/notebook-art.json` (from his Scheme Notebook: `hot` = route names by
  man index on the card, `custom` = drawn routes in card offsets). Use them to match his setup; his transcript wins.

## Differences from the Phenom brief
- **Madden cards:** `scheme-database/madden/cards/<family>__<set>.json` (read only). Formations and blocking from
  `scheme-database/madden/`. The build reads them (`src/build-data.py`), you do not.
- **NFL hashes:** the staging helper `S` (engine/staging.js) adds `hash: 3.08` and `wide: 'R'` to every play. The ball
  starts on the LEFT hash, the wide side is on the RIGHT. If his setup puts a group to the wide side and the card draws
  it on the left, mirror the play with a first adjustOp `{'flip': True}` and say so. "To the short side" = left.
- **Helpers:** do not copy them. At the top of your staging file:
  `const { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz } = window.RAMS_ST;` (see engine/staging.js).
- **Run blocking (`bscheme`)**, names the engine knows (intro-field.js TABLE_OF): BTOutsideZone (Stretch), BTInsideZone
  (inside zone, insert zone, mid zone, the RPO runs), BTDuo, BTPower, BTCounter, BTTrap, BTIso. Without one, linemen
  do not block a run scheme.
- **Players:** a Madden NFL nickel defense on the same shells (c0 to c4) as the Phenom plays. Defender names in the
  Phenom brief and `engine/staging.js`.
- **Section (`pillar`) names:** 'Base' (Base Offense), 'The Motion Series', 'Explosive Deep Shots' (was One Play Touchdowns, his rename 12-14), 'Scheme Kings'.
- **Formation names** (must match exactly): 'Trips Close' and 'Trips' (libFamily 'Singleback'), 'Bunch TE',
  'Doubles Stack Close', 'Y Off Trio Close' (libFamily 'Shotgun'). libSet = the same name.
- `videoUrl: None` on every play (no breakdown videos yet; the screen says it is coming).
- `pair`: only pairs HE names (examples below), else ''.

## The plays (id, name, card slug, his transcript range in Rams Transcript 1)
Under center, group `uc` (`src/plays/uc.py`, `engine/staging-uc.js`):
- mtn-insert-zone-wk, Mtn Insert Zone Wk, mtninsertzonewk-singleback-tripsclose, 00:24:22 to 00:26:30 (Base)
- hb-stretch, HB Stretch, hbstretch-singleback-tripsclose, 00:26:30 to 00:28:40 (Base) (replace the test stub in uc.py)
- cheat-pa-boot-lt-flat, Cheat PA Boot Lt Flat, cheatpabootltflat-singleback-trips, 00:28:40 to 00:32:22 (Base, formation 'Trips')
- mtn-slot-option, Mtn Slot Option, mtnslotoption-singleback-tripsclose, 00:14:37 to 00:18:20 (Scheme Kings)
Bunch TE, group `bunch`:
- rpo-alert-bubble, RPO Alert Bubble, rpoalertbubble-shotgun-bunchte, 00:32:22 to 00:34:52 (Base)
- z-out, Z Out, zout-shotgun-bunchte, 00:34:52 to 00:39:17 (Base)
- mtn-mid-zone, Mtn Mid Zone, mtnmidzone-shotgun-bunchte, 00:00:11 to 00:02:01 (Scheme Kings)
- slot-option, Slot Option, slotoption-shotgun-bunchte, 00:02:01 to 00:03:59 (Scheme Kings)
- mtn-return-flood-stick, Mtn Return Flood Stick, mtnreturnfloodstick-shotgun-bunchte, 00:18:20 to 00:24:22 (Scheme Kings)
Doubles Stack Close, group `dstack`:
- mtn-return, Mtn Return, mtnreturn-shotgun-doublesstackclose, 00:45:18 to 00:49:07 (The Motion Series)
- portland-y-wheel, Portland Y-Wheel, portlandywheel-shotgun-doublesstackclose, 00:49:07 to 00:53:05 (Explosive Deep Shots)
- hb-duo, HB Duo, hbduo-shotgun-doublesstackclose, 00:03:59 to 00:05:05 (Scheme Kings)
- flood-seam, Flood Seam, floodseam-shotgun-doublesstackclose, 00:05:05 to 00:08:14 (Scheme Kings)
Y Off Trio Close, group `yoff`:
- mtn-mesh-rail, Mtn Mesh Rail, mtnmeshrail-shotgun-yofftrioclose, 00:39:17 to 00:44:23 (The Motion Series)
- mtn-y-corner-z-choice, Mtn Y-Corner Z-Choice, mtnycornerzchoice-shotgun-yofftrioclose, 00:53:05 to the end (Explosive Deep Shots)
- mtn-inside-zone, Mtn Inside Zone, mtninsidezone-shotgun-yofftrioclose, 00:08:14 to 00:09:42 (Scheme Kings)
- mtn-rpo-alert-swing, Mtn RPO Alert Swing, mtnrpoalertswing-shotgun-yofftrioclose, 00:09:42 to 00:12:00 (Scheme Kings)
- mtn-mesh-z-rail, Mtn Mesh Z Rail, mtnmeshzrail-shotgun-yofftrioclose, 00:12:00 to 00:14:37 (Scheme Kings)

Pairs he names (use his words for the pair line): Mtn RPO Alert Swing and Mtn Mesh Z Rail ("the same motion", "these
two plays really work in unison"); Mtn Inside Zone and Mtn Mesh Rail (the same cheat motion); Mtn Slot Option and
Mtn Insert Zone Wk (the same insert motion); Cheat PA Boot Lt Flat and Mtn Insert Zone Wk ("really similar to the
motion insert zone week", play action boot back out).

Two setups on one play: Portland Y-Wheel (his "against any coverage except cover three" setup is the main one: front
of the stack on the short side on a corner out; against Cover 3 the tight end goes on a streak instead of the wheel).
Show the Cover 3 change as its own setup item and stage the Cover 3 read with that route (`reroute`), and say so.

## Build and check (node only, no Chrome)
- From `Rams Play Breakdown/`: `python src/build-data.py` then `node src/audit.js <play-id> --defense`. Other builders
  run the build at the same time: keep your .py valid at every save, and if the build fails on another group's file,
  wait a few seconds and run it again.
- Every throw caught, open the way his words say (nearest defender at the catch), thrown when the read makes sense.
- Every route's depth checked against his words (routes go deep, see the Phenom brief). The audit prints them.
- Runs: the carrier goes where his words say (cutback, bounce, up the middle), the line blocks the scheme.

## Files you own (edit nothing else)
`src/plays/<group>.py` and `engine/staging-<group>.js` for your group only. If you need a change anywhere else (field.js,
deepen.js, staging.js, build-data.py), say so in your report instead.

## Report back (short)
Per play: the reads (label + one line), the setup items, each read's audit line (throw, catch spot and time, nearest
defender), anything you could not match to his words or flipped, anything that needs a change outside your files.
