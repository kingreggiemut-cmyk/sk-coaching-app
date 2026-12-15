/* engine/staging.js for the Rams Play Breakdown page: the shared staging helpers for the Rams Wide Zone offense
   (Madden 27, the Rams book) on the film board (offense-film.js), 2026-12-13. Copied from the Phenom Offense staging
   (Play Breakdown Test/engine/staging.js); the plays live one file per formation group:
     staging-uc.js      Singleback Trips Close + Singleback Trips (under center)
     staging-bunch.js   Shotgun Bunch TE
     staging-dstack.js  Shotgun Doubles Stack Close
     staging-yoff.js    Shotgun Y Off Trio Close
   Every read sets the defense up to DO what his words say, and every word on the field is a phrase he says
   (Wide Zone Offense/Rams Transcript 1.txt, his breakdowns; Rams WZ Transcript 2.txt, the games).
   NFL hashes: every play gets hash 3.08 (18 ft 6 in apart) and starts on the LEFT hash, so the wide side is on the right
   (wide 'R'). Both are defaults here; a play can still set its own.
   The shells, named from the defense's side ('Deep right third (bail)' is the corner on OUR left):
     c3 'Hook to curl left' 'Hook to curl right' 'Curl to flat right' (our right) 'Curl to flat left (creep)' (our left)
        'Deep right third (bail)' 'Deep left third (bail)' 'Deep middle third'
     c2 'Curl left' 'Middle read (lurk)' 'Curl right' 'Cloud flat left' 'Cloud flat right' 'Deep right half' 'Deep left half'
     c4 'Quarter flat left' '3-receiver hook' 'Quarter flat right' and the four deep quarters. Check others with
     node src/audit.js <id> --defense. No em dashes. */
(function () {
  if (!window.skOffFilm) return;
  const S = (id, spec) => skOffFilm.stage('rams', id, Object.assign({ hash: 3.08, wide: 'R' }, spec));
  const WIDE = [-26, -9, 26, 22], DEEP = [-26, -8, 26, 30];
  const pre = (o) => Object.assign({ pre: 1 }, o);
  const W = (t, x, y, at) => ({ t, x, y, at: at == null ? .4 : at });
  const bites = (who, on, until) => ({ who, chase: on, until: until == null ? 2.6 : until });
  const at = (who, x, y, more) => Object.assign({ who, x, y }, more || {});
  const sits = (who, x, y, rx, ry) => ({ who, zone: [x, y, rx || 3, ry || 1.6] });
  /* plays back: holds his spot (a chase that ends before the snap sends him to his zone and keeps him off the run fit) */
  const holds = (who, x, y, rx, ry) => ({ who, chase: 'qb', until: 0, zone: [x, y, rx || 3, ry || 2] });
  const lag = (who, l) => ({ who, lag: l });
  const blitz = (who) => ({ who, rush: true });
  /* the group files take these: const { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz } = window.RAMS_ST; */
  window.RAMS_ST = { S, WIDE, DEEP, pre, W, bites, at, sits, holds, lag, blitz };
})();
