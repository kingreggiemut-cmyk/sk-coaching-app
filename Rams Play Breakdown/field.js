/* The play screen FIELD, round 2 (2026-12-06; round 1 stays in sk-play-field-r1), in the papercraft world.
   ROUND 2: the camera comes down to 33.5 deg (more of the end zone and the stands, the skyline whole against a printed
   night sky); parallax (the camera rig turns a hair about the middle of the play on pointer move plus a slow uneven idle
   drift, so the pieces behind slide by depth while the field holds; off in ?static=1, reduced motion, or the bar's
   Parallax button); the stadium moved into stadium-generic.js as named slots (sky, rim, bowl, pressBox, wall, sideline,
   endPieces, board, towers, pennants, extra) with stepped tiers (risers with card thickness, two crowd rows cut along
   their heads, aisle notches), a press box, corners that wrap into a low sideline wall and the team benches, a framed
   board on legs with the mark big and one short word. Round 1's text follows.
 His ask: the field made with the paper skill, one
   cohesive thing with its background; not a real stadium but stands popped up in the distance, out of focus, a video
   board, things like that, always in the team we are doing. A template first (later maybe each real stadium). Niners first.

   PAPER SPEC (the papercraft skill, section 3)
   BRIEF    a football field printed in ink on card, lying on a printed ground; a stadium folded up out of card in the
            distance (stands, video board, light towers, pennants, goal post), team colours from one spec. Calm: the play
            is the hero, the world is the stage. Must not: sponsors, real stadium, fog fades, numbers (round 2 adds a printed card night sky behind the bowl).
   SUBJECT  the play (Jet PA Sprint RT against Cover 3) running on a printed card field; the twist: the whole stadium
            is a pop-up book in the team's ink and refolds for any team.
   STOCK    heavy cream cardstock for every piece, quiet fibre; the field is deep green ink flooded on the card with the
            lines and numbers knocked out so the cream card shows through.
   PALETTE  field ink #2C5634 (the routes' ground: gold #FCCF00 on it measures above 3:1), card cream #EEE5CF (lines),
            ground kraft grey #7A6E5E / #6A5F51, riser concrete #9A9184, the team's primary and secondary as the lead
            family on stands, wall, end zone and board; shadow tint warm umber #3A2414; haze #B9AE9C.
   LIGHT    one warm key from the upper left (azimuth about 55 deg off the camera axis, 45 deg up, a little toward us),
            frontal fill about 1/3, umber shadows; light tower panes and the board screen glow softly.
   LENS     fov 24, pitch 33.5 down (round 2; round 1 was 38), one long sharp band over the whole play (LOS minus 11 to the deep thirds, plus
            25), blur growing over the end zone into the stands (max about 11 px at 1080); no blur on the play.
   FORMAT   1920x1080 stage, the play framed right of the rail (x 700 to 1880); face cam box x 1590+, y 0 to 210 holds no UI.
   GROUND   kraft grey concourse card with soft washes; the field card (with thickness and a cut edge) lies on it.
   LAYOUT   leading line: the field itself running away from us; landmark: the end zone stand with the video board;
            the bowl wraps round both far corners in angled sections; light towers frame the corners.
   MOTION   hinges only. The stadium rises once on load, nearest first, 8 to 12 percent overshoot, settled by about 1.5 s;
            then still, one small life at a time (a pennant swings, a lamp bank flares, the board glints), never uniform.
   TYPES    layered parallel cards (the stand tiers), single cards (wall, board, towers, pennants, goal post), the
            printed page (field and ground).
   SOUND    none.
   BANNED   sponsors, real stadium marks, fog over the field end, glossy plastic, a sticker halo round the cards, em dashes.
   QA       49ers The Call, 49ers Read 2 frozen, 49ers Full Play mid throw, Seahawks Read 1, Michigan The Call, the
            entrance at 0.5 s; deep routes on the field, face cam box empty of UI.

   THE ENGINE (kept, unchanged, engine/): skOffFilm.simFor gives every step of the play (frames at 30 fps: o offense
   [x, y], d defense, ball [x, y, z]; FX the hash; snap, moment, lit, ring, words, throws). This file only draws it, through
   the same three.js camera as the field. */
import * as THREE from 'three';
import * as P2 from './lib/papercraft/paperkit-2d.js';
import * as Chips from './chips.js';   // the players (sk-play-players-r3): the varsity name plates, chips.js
import { paperTextures, paperMaterial, makeCard, hinge, paperLights, enableSoftShadows, PaperPost } from './lib/papercraft/paperkit-3d.js';
import GENERIC from './stadium-generic.js';
/* the stadium registry: TEAMS[key].stadium names one; a team specific stadium file (built on GENERIC's slots, see the
   interface comment in stadium-generic.js) gets imported and added here */
const STADIUMS = { generic: GENERIC };

const $ = s => document.querySelector(s);
const Q = new URLSearchParams(location.search);
/* THE NETWORK (Phenom 2026-12-07, the Rams copy 2026-12-13): ?embed=1 runs this page inside the network (Rams Wide Zone Site/index.html): no test bar,
   the whole window, NETWORK and INSTALL set the network's route, a Next play tool walks the install, and Add to call
   sheet writes the saved sheet (Rams Wide Zone Site/sheet-store.js). &in=plays: opened from All Plays, Next stays here. */
const EMBED = Q.get('embed') === '1', NESTED = Q.get('in') === 'plays';
if (EMBED) document.documentElement.classList.add('embed');
/* ?bare: the field alone in a window for Attack It (sk-attack-r2, the network's screens/attack): no rail, title,
   card or bar. ?look=<read> adds THE LOOK (that read before the snap). ?px0 ?px1 ?near ?far aim the camera rig into the
   window. ?settled skips the entrance. */
/* ?drive: the field alone under the drive builder (sk-drives-r2): no play is drawn and the builder sets the shot
   (__field.view), so the calls it sticks on the turf go through this same camera (__field.P). */
const DRIVE = Q.has('drive');
let VIEW = null, BOARD_TXT = null;   // the drive builder's shot and the script name on the video board
const BARE = Q.has('bare') || DRIVE;
if (BARE) document.documentElement.classList.add('bare');
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const GO = h => { if (NETW) { NETW.location.hash = h; return true; } return false; };
const STATIC = Q.has('static') || matchMedia('(prefers-reduced-motion: reduce)').matches;
const stage = $('#stage'), UI = $('#ui');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), lerp = (a, b, t) => a + (b - a) * t;
const ease = t => 1 - Math.pow(1 - clamp(t, 0, 1), 3);
const esc = s => String(s == null ? '' : s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

/* ================= 1. THE TEAM SPEC: everything team specific lives here, nothing else names a team ================= */
const TEAMS = {
  rams: { key: 'rams', name: 'Rams', city: 'Los Angeles', kicker: 'Los Angeles Rams', short: 'LAR', word: 'RAMS', boardWord: 'RAMS HOUSE', league: 'NFL', stadium: 'generic',
    logo: 'lg-rams.png', primary: '#003594', secondary: '#FFA300', accent: '#FFFFFF', wordInk: '#FFD100', wordEdge: '#F3F1EA',
    seats: ['#003594', '#003594', '#FFA300', '#003594', '#00266b'], wall: '#003594', wallInk: '#FFD100' },
  msstate: { key: 'msstate', name: 'Mississippi State', city: 'Starkville', kicker: 'Mississippi State Bulldogs', short: 'MSU', word: 'BULLDOGS', boardWord: 'HAIL STATE', league: 'College', stadium: 'generic',
    logo: 'lg-msstate.png', primary: '#702e3e', secondary: '#c2c5c8', accent: '#FFFFFF', wordInk: '#F3F1EA', wordEdge: '#c2c5c8',
    seats: ['#702e3e', '#702e3e', '#c2c5c8', '#702e3e', '#5a2230'], wall: '#702e3e', wallInk: '#F3F1EA' },
  '49ers': { key: '49ers', name: '49ers', city: 'San Francisco', kicker: 'San Francisco 49ers', short: 'SF', word: '49ERS', boardWord: 'NINERS', league: 'NFL', stadium: 'generic',
    logo: 'lg-49ers.png', primary: '#AA0000', secondary: '#B3995D', accent: '#FFFFFF', wordInk: '#F3E9D2', wordEdge: '#B3995D',
    seats: ['#AA0000', '#AA0000', '#B3995D', '#AA0000', '#8A1414'], wall: '#B3995D', wallInk: '#AA0000' },
  seahawks: { key: 'seahawks', name: 'Seahawks', city: 'Seattle', kicker: 'Seattle Seahawks', short: 'SEA', word: 'SEAHAWKS', boardWord: 'HAWKS', league: 'NFL', stadium: 'generic',
    logo: 'lg-seahawks.png', primary: '#002244', secondary: '#69BE28', accent: '#A5ACAF', wordInk: '#F3F1EA', wordEdge: '#69BE28',
    seats: ['#002244', '#002244', '#A5ACAF', '#002244', '#69BE28'], wall: '#002244', wallInk: '#69BE28' },
  michigan: { key: 'michigan', name: 'Wolverines', city: 'Michigan', kicker: 'Michigan Wolverines', short: 'MICH', word: 'MICHIGAN', boardWord: 'GO BLUE', league: 'College', stadium: 'generic',
    logo: 'lg-michigan.png', primary: '#00274C', secondary: '#FFCB05', accent: '#FFFFFF', wordInk: '#FFCB05', wordEdge: '#F3F1EA',
    seats: ['#00274C', '#00274C', '#FFCB05', '#00274C', '#00274C'], wall: '#00274C', wallInk: '#FFCB05' },
};
const TEAM_ORDER = ['rams'];
let TEAM = TEAMS[Q.get('team')] || TEAMS.rams;
const ROUTE = { gold: '#FCCF00', red: '#FF0000', blue: '#00CEFF' };   // his baseline route colours (memory baseline-route-colors)
const INK = { field: '#284732', fieldB: '#2D4F37', line: '#EEE5CF', ground: '#736A5D', groundB: '#645B50', riser: '#9A9184', shadow: '#3A2414', haze: '#B9AE9C' };

/* ================= 2. THE PLAY, from the site's own data and engine (as sk-play-r2) ================= */
const I = window.INSTALL;
const GEO = Object.fromEntries(I.plays.filter(p => p.geo).map(p => [p.slug, p.geo]));
const G = skGeo({ plays: I.plays }, GEO, I.FORMS), FP = G.fieldPlays(new Set(I.plays.map(p => p.id)));
/* route depth rules (routes go deep, his rule 2026-12-06): engine/deepen.js */
const { deepen: deepen0, FORK_MIN, OPT_SHAPE, YDEEP } = window.skDeepen;
/* ?goal=N: the red zone (his ask 2026-12-14, Attack It's red zone answers): the goal line N yards ahead of the ball. The field
   and the stadium slide up to it (world group), there is no first down line (goal to go), and every route ends at the end line */
const GOAL = +Q.get('goal') || 0, ENDY = GOAL ? GOAL + 10 : 0, WSHIFT = GOAL ? 35 - GOAL : 0;
function endCap(pts) {
  if (!ENDY || !pts) return pts; const out = [];
  for (let i = 0; i < pts.length; i++) { const p = pts[i]; if (p[1] <= ENDY - .5) { out.push(p); continue; }
    const a = pts[i - 1]; if (a && a[1] < ENDY - .5) { const u = (ENDY - .5 - a[1]) / (p[1] - a[1]); out.push([a[0] + (p[0] - a[0]) * u, ENDY - .5]); } break; }
  return out.length >= 2 ? out : pts.slice(0, 2);
}
function deepen(P) { deepen0(P); if (ENDY) for (const m of (P && P.men) || []) { if (m.r) m.r = endCap(m.r); if (m.alts) m.alts = m.alts.map(endCap); } return P; }
/* the play in front of us: set here at load and again by loadPlay (section 8) when another play is picked. The stadium
   stays: every play sits on the same hash, so FX (the middle of the field) never changes and the world is built once. */
let ID, PLAY, P0, SET, NUM, OF, sims, nKeys, ST;
const DEEP = new Set();
function setPlay(id) {
  ID = I.plays.some(p => p.id === id) ? id : I.plays[0].id;
  PLAY = I.plays.find(p => p.id === ID); P0 = FP[ID]; if (!DEEP.has(ID)) { deepen(P0); DEEP.add(ID); }
  SET = I.sets.find(s => Array.isArray(s.plays) && s.plays.includes(ID)) || I.sets[0];
  NUM = Array.isArray(SET.plays) ? SET.plays.indexOf(ID) + 1 : 1; OF = Array.isArray(SET.plays) ? SET.plays.length : 1;
  sims = {}; nKeys = (PLAY.reads || []).length;
  ST = [{ k: 'call', n: 'c', pre: true, title: 'The Call' }, { k: 'setup', n: 'c', pre: true, title: 'Setup' }];
  (PLAY.reads || []).forEach((r, i) => ST.push({ k: 'r' + (i + 1), n: i + 1, read: i, title: r.label }));
  ST.push({ k: 'full', n: nKeys + 1, title: 'Full Play' });
  const lk = +Q.get('look'); if (lk && lk <= nKeys) ST.push({ k: 'look', n: lk, read: lk - 1, pre: true, title: 'The look' });
}
setPlay(Q.get('play'));
/* 'c' is the call and the setup: read 2's scene with no reroutes, so the routes are the play's own with their option branches */
const simOf = n => sims[n] || (sims[n] = n === 'c' ? skOffFilm.simFor(I.key, ID, 2, P0, I.BLK, true) : skOffFilm.simFor(I.key, ID, n, P0, I.BLK));
const FX = (simOf(2) || {}).FX || 0;          // the middle of the field, from the ball (the engine's hash)

/* ================= 3. ONE CAMERA, ONE LAMP, ONE LENS (papercraft kit, lib/papercraft) ================= */
const S = 0.75;                                // world units per yard (the kit's defaults are tuned for this scale)
const FIELD_T = 0.22;                          // the field card's thickness: its top is where the play runs
const W3 = (X, Y, h = FIELD_T) => new THREE.Vector3((X - FX) * S, h, -Y * S);
const canvas3 = $('#scene');
const renderer = new THREE.WebGLRenderer({ canvas: canvas3, antialias: false, powerPreference: 'high-performance', preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(1920, 1080, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.BasicShadowMap;
const scene = new THREE.Scene(); scene.background = new THREE.Color(INK.groundB);
const CAM = { fov: +Q.get('fov') || 24, pitch: +Q.get('pitch') || 33.5, near: 8, far: 400 };
const camera = new THREE.PerspectiveCamera(CAM.fov, 1920 / 1080, CAM.near, CAM.far);
const paper = paperTextures(renderer, { color: '#f7f0e2', seed: 4, unitsPerTile: 5, fibres: 1.5, mottle: 0.08, normalStrength: 3 });
const FOCUS = W3(FX + 4, 9, FIELD_T), LENS_AT = W3(FX + 4, 13, FIELD_T);
const lights = paperLights(scene, { target: W3(FX, 22, 0), key: '#ffdcb2', keyIntensity: 3.0, keyDir: [-0.8, 0.95, 0.55], fill: '#f2dcc2', fillIntensity: 1.0,
  sky: '#fff0da', ground: '#9c8a70', skyIntensity: 0.45, shadowExtent: 60, mapSize: 4096, distance: 120 });
enableSoftShadows(lights.key, { softness: 0.26, maxPenumbra: 1.4 });
/* no lens blur (his note 2026-12-07: take the blur off the sides and the end zone): the whole field and the stands stay sharp */
const LENS = { focusBand: 0.46, ramp: 0.24, maxBlur: 0, chroma: 0, nearGain: 0.2, farGain: 0.85, depthWeight: 0.3, ao: 1.0, aoRadius: 1.4, aoBias: 0.07, aoTint: '#5a3a22',
  exposure: 0.84, saturation: 0.88, contrast: 1.08, greenDesat: 0.05, shadowTint: '#3a2414', haze: INK.haze, hazeStart: 34, hazeEnd: 110, hazeAmount: 0.22,
  vignette: 0.06, vignetteColor: '#1e140c', falloff: 0.07, grain: 0.01, sharpen: 0.25 };
const post = new PaperPost(renderer, scene, camera, LENS);
post.setSize(1920, 1080);
post.focus.copy(LENS_AT);

/* THE CAMERA RIG (round 2, his note 2026-12-06: "too zoomed out", "more moving with what's happening on the screen").
   Behind the offense and high, same lens. A shot is a box on the field in yards {x0, x1, y0, y1}: the fit puts x0..x1
   across the play area right of the rail (PX0..PX1), the near edge y0 on NEARPX, and pulls back if y1 would run past
   FARPX. shotAt() (section 6) names the box for every moment of a step, smoothed over time, and the rig refits to it. */
const PX0 = +Q.get('px0') || 770, PX1 = +Q.get('px1') || 1866, NEARPX = +Q.get('near') || 1040, FARPX = +Q.get('far') || 250;
/* LIFT (his note 2026-12-08: "the play is way too at the bottom of the field ... way less open space at the top"): a wide
   shot is fitted by its width, so the height has room to spare; the box no longer sits on the bottom edge, it rises by
   LIFT of the spare room (.5 = dead centre between FARPX and NEARPX). ?lift= tries another. */
const LIFT = Q.get('lift') != null ? +Q.get('lift') : .4;
const CS = { tx: FOCUS.x, tz: FOCUS.z, d: 90, off: 0 };
const _p = new THREE.Vector3();
function placeCam(tx, tz, d, offX) {
  const pit = THREE.MathUtils.degToRad(CAM.pitch), t = new THREE.Vector3(tx, 0, tz);
  camera.position.set(t.x, Math.sin(pit) * d, tz + Math.cos(pit) * d); camera.lookAt(t);
  camera.setViewOffset(1920, 1080, offX, 0, 1920, 1080); camera.updateProjectionMatrix(); camera.updateMatrixWorld();
}
const sy = (Y, X = FX) => { _p.copy(W3(X, Y)).project(camera); return (1 - _p.y) / 2 * 1080; };
const sx = (X, Y) => { _p.copy(W3(X, Y)).project(camera); return (_p.x + 1) / 2 * 1920; };
function fitShot(b, iters) {
  let { tz, d, off } = CS; const cx = (b.x0 + b.x1) / 2, tx = (cx - FX) * S, yw = clamp(0, b.y0, b.y1);
  for (let i = 0; i < iters; i++) {
    placeCam(tx, tz, d, off);
    const w = sx(b.x1, yw) - sx(b.x0, yw), h = sy(b.y0, cx) - sy(b.y1, cx);
    d *= Math.pow(Math.max(w / (PX1 - PX0), h / (NEARPX - FARPX)), 0.7);
    placeCam(tx, tz, d, off);
    const near = NEARPX - Math.max(0, (NEARPX - FARPX) - (sy(b.y0, cx) - sy(b.y1, cx))) * LIFT;
    tz += (sy(b.y0, cx) - near) * 0.01 * d / 60;
    placeCam(tx, tz, d, off);
    off += ((sx(b.x0, yw) + sx(b.x1, yw)) / 2 - (PX0 + PX1) / 2) * 0.9;
  }
  placeCam(tx, tz, d, off); Object.assign(CS, { tx, tz, d, off });
}
lights.key.target.updateMatrixWorld();
renderer.shadowMap.autoUpdate = false; renderer.shadowMap.needsUpdate = true;   // shadows redraw only when a card moves

/* PARALLAX: the camera rig turns a hair about a pivot in the middle of the play (so the field and the routes barely
   move, a few px at most) while the pop-up pieces behind slide against it, each by its own depth (the sky most, then
   the top tiers, the board, the wall least). The pointer over the stage leads it, eased and damped; a very slow idle
   drift from uneven sines keeps it breathing. Zero in ?static=1, reduced motion, or with Parallax off. */
const BASE = { pos: camera.position.clone(), quat: camera.quaternion.clone() };
const PIVOT = W3(FX + 4, 12, 0);
/* set the rig on a shot: the fit, then the parallax base, its pivot and the lens focus follow it */
let shotNow = null;
/* the camera sits back further than the shot box (his note 2026-12-13: "we're getting too zoomed in... zoom out a little bit
   as our baseline"): every shot is fitted 22% bigger around its own middle, so the aim never moves */
const ZOOM = 1.22, zoomed = b => { const cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, hw = (b.x1 - b.x0) / 2 * ZOOM, hh = (b.y1 - b.y0) / 2 * ZOOM; return { x0: cx - hw, x1: cx + hw, y0: cy - hh, y1: cy + hh }; };
function setShot(b, iters) {
  fitShot(DRIVE ? b : zoomed(b), iters); shotNow = DRIVE ? Object.assign({}, b) : b;   // the drive builder keeps a copy: after a snap b is the spring's own box, which then moves in place
  BASE.pos.copy(camera.position); BASE.quat.copy(camera.quaternion);
  const cx = (b.x0 + b.x1) / 2, my = b.y0 + (b.y1 - b.y0) * .5;
  PIVOT.copy(W3(cx, my, 0)); post.focus.copy(W3(cx, my));
}
const shotMoved = b => !shotNow || ['x0', 'x1', 'y0', 'y1'].some(k => Math.abs(b[k] - shotNow[k]) > .01);
const PAR = { on: !STATIC && Q.get('parallax') !== '0', yaw: 0, pitch: 0, tx: 0, ty: 0, clock: 0, applied: [9, 9] };
const PAR_YAW = 0.011, PAR_PITCH = 0.005;         // radians at the stage edge: about 10 px on the top tiers, 4 or less on the field
const _e = new THREE.Euler(), _qa = new THREE.Quaternion(), _v = new THREE.Vector3();
function parallaxStep(dt) {
  if (PAR.on) PAR.clock += dt;
  const c = PAR.clock, drift = PAR.on ? [0.32 * Math.sin(c * 0.13) + 0.22 * Math.sin(c * 0.071 + 1.3), 0.3 * Math.sin(c * 0.09 + 0.4) + 0.2 * Math.sin(c * 0.047 + 2.1)] : [0, 0];
  const gy = PAR.on ? clamp(PAR.tx * 0.85 + drift[0] * 0.3, -1, 1) : 0, gp = PAR.on ? clamp(PAR.ty * 0.85 + drift[1] * 0.3, -1, 1) : 0;
  const k = 1 - Math.exp(-dt * 2.4);                // damped ease toward the target
  PAR.yaw += (gy - PAR.yaw) * k; PAR.pitch += (gp - PAR.pitch) * k;
  /* render only when the stands would move about a fifth of a pixel or more */
  if (Math.abs(PAR.yaw - PAR.applied[0]) * PAR_YAW * 900 > 0.2 || Math.abs(PAR.pitch - PAR.applied[1]) * PAR_PITCH * 900 > 0.2) needPar = true;
}
function applyCam() {
  PAR.applied = [PAR.yaw, PAR.pitch];
  _e.set(-PAR.pitch * PAR_PITCH, -PAR.yaw * PAR_YAW, 0, 'YXZ'); _qa.setFromEuler(_e);
  _v.copy(BASE.pos).sub(PIVOT).applyQuaternion(_qa).add(PIVOT);
  camera.position.copy(_v); camera.quaternion.copy(_qa).multiply(BASE.quat); camera.updateMatrixWorld();
}
/* the drift on its own moves the stands a few px a second: it redraws on the sky's beat (about 11 a second); while the
   pointer steers it, every frame up to 30 (the speed check 2026-12-08) */
let needPar = false;
stage.addEventListener('pointermove', e => { PAR.ptrAt = performance.now(); const r = stage.getBoundingClientRect(); PAR.tx = clamp(((e.clientX - r.left) / r.width) * 2 - 1, -1, 1); PAR.ty = clamp(((e.clientY - r.top) / r.height) * 2 - 1, -1, 1); });
stage.addEventListener('pointerleave', () => { PAR.tx = 0; PAR.ty = 0; });

/* screen point of a yard position on the field top: [x, y, px per yard] (players, routes, the cone all use this) */
const _q = new THREE.Vector3();
const FOC = 540 / Math.tan(THREE.MathUtils.degToRad(CAM.fov / 2));
function P(X, Y, h = FIELD_T) {
  _q.copy(W3(X, Y, h)); const depth = -_q.clone().applyMatrix4(camera.matrixWorldInverse).z; _q.project(camera);
  return [(_q.x + 1) / 2 * 1920, (1 - _q.y) / 2 * 1080, S * FOC / depth];
}

/* ================= 4. THE WORLD: printed ground, printed field card, the pop-up stadium ================= */
const imgCache = {};
const loadImg = src => imgCache[src] || (imgCache[src] = new Promise(res => { const im = new Image(); im.onload = () => res(im); im.onerror = () => res(null); im.src = src; }));
let world = null, hinges = [], actors = [], ambient = [], LIVE = false, worldDone = null;
const R = seed => { let s = (seed * 2654435761) >>> 0 || 7; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };
const shade = (c, k) => P2.shade(c, k), mix = (a, b, t) => P2.mix(a, b, t);
const lum = hex => { const [r, g, b] = P2.toRGB(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
/* a team colour that has to read on the dark stands or the field: lifted a step if it is near black (navy teams) */
const lifted = hex => lum(hex) < 0.03 ? mix(hex, '#5d7aa3', 0.28) : hex;

function canvasTex(c, { flipY = true, repeat = null } = {}) {
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = renderer.capabilities.getMaxAnisotropy(); t.flipY = flipY;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(...repeat); }
  return t;
}
/* the paper's own fibre multiplied into a big print (so the field and the ground are the same stock as every card) */
let fibrePat = null;
function fibre(g, W, H, a = 0.5, scale = 1) {
  if (!fibrePat) fibrePat = P2.paperSheet({ size: 512, color: '#f3ead9', seed: 7, fibres: 1.2, mottle: 0.07 });
  g.save(); g.globalCompositeOperation = 'multiply'; g.globalAlpha = a; const pat = g.createPattern(fibrePat, 'repeat');
  if (scale !== 1 && pat.setTransform) pat.setTransform(new DOMMatrix().scale(scale)); g.fillStyle = pat; g.fillRect(0, 0, W, H); g.restore();
}
function blotches(g, W, H, r, n, col, size, a) {
  for (let i = 0; i < n; i++) { const x = r() * W, y = r() * H, s = size * (0.5 + r()); const gr = g.createRadialGradient(x, y, 0, x, y, s);
    gr.addColorStop(0, P2.rgba(col, a)); gr.addColorStop(1, P2.rgba(col, 0)); g.fillStyle = gr; g.fillRect(x - s, y - s, s * 2, s * 2); }
}

/* --- the printed field: deep green ink flooded on the card, lines and numbers knocked out to the cream stock --- */
const FLD = { x0: FX - 30, x1: FX + 30, y0: -27, y1: 47.5, ppy: 30 };
async function fieldPrint(team) {
  const W = Math.round((FLD.x1 - FLD.x0) * FLD.ppy), H = Math.round((FLD.y1 - FLD.y0) * FLD.ppy), u = FLD.ppy;
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = R(31);
  const px = X => (X - FLD.x0) * u, py = Y => (FLD.y1 - Y) * u;
  const L0 = FX - 26.67, R0 = FX + 26.67, HX = Math.abs(FX) || 6.67, NUMX = team.league === 'NFL' ? 14.4 : 17.4;   // NFL numbers: tops 12 yd in from the sideline (college 9)
  g.fillStyle = INK.field; g.fillRect(0, 0, W, H);
  /* ink density: five yard bands printed a touch apart (the mown stripes, as ink), and uneven ink in soft blotches */
  for (let y = -30; y < 35; y += 10) { g.fillStyle = 'rgba(58,96,66,.5)'; g.fillRect(px(L0), py(y + 5), px(R0) - px(L0), 5 * u); }
  blotches(g, W, H, r, 140, '#18301d', 90, .24); blotches(g, W, H, r, 90, '#4a6e50', 70, .12);
  /* the end zone: the stadium's endZone slot prints it (team ink and the word), then uneven ink over it */
  const stad = stadiumOf(team);
  if (stad.endZone) stad.endZone(ctxFor(team, null), g, { x: px(L0), y: py(45), w: px(R0) - px(L0), h: 10 * u });
  g.save(); g.beginPath(); g.rect(px(L0), py(45), px(R0) - px(L0), 10 * u); g.clip(); blotches(g, W, H, r, 60, shade(team.primary, -0.4), 80, .25); g.restore();
  /* lines: the knocked out cream with a hair of misregistration (a dark ink edge on one side) */
  const line = (x0, y0, x1, y1, w, a = .95) => { g.fillStyle = 'rgba(20,40,24,.35)'; g.fillRect(Math.min(x0, x1) + 1.5, Math.min(y0, y1) + 1.5, Math.abs(x1 - x0) || w, Math.abs(y1 - y0) || w);
    g.fillStyle = P2.rgba(INK.line, a); g.fillRect(Math.min(x0, x1), Math.min(y0, y1), Math.abs(x1 - x0) || w, Math.abs(y1 - y0) || w); };
  for (let y = -25; y <= 35; y += 5) line(px(L0), py(y) - u * .09, px(R0), py(y) - u * .09, u * (y === 35 ? .26 : .18), y === 35 ? 1 : .9);
  for (let y = -26; y <= 34; y++) { if (y % 5 === 0) continue;
    /* the hashes sit where the engine put the ball: the NFL's are 18 ft 6 in apart, 3.08 yd either side of the middle
       (Madden, the Rams 2026-12-13; college was 6.67). The ball always starts on the left one: ball x 0, FX +3.08 */
    for (const hx of [-HX, HX]) line(px(FX + hx - .33), py(y) - u * .07, px(FX + hx + .33), py(y) - u * .07, u * .14, .85);
    for (const s of [-1, 1]) line(px(FX + s * 26.67) - (s > 0 ? u * .66 : 0), py(y) - u * .07, px(FX + s * 26.67) + (s < 0 ? u * .66 : 0), py(y) - u * .07, u * .14, .85); }
  /* the border: the white boundary outside the sidelines and the end line, two yards of cream card */
  for (const s of [-1, 1]) { const xa = px(FX + s * 26.67), xb = px(FX + s * 28.67); g.fillStyle = P2.rgba(INK.line, .96); g.fillRect(Math.min(xa, xb), py(45 + 2), Math.abs(xb - xa), H); }
  g.fillStyle = P2.rgba(INK.line, .96); g.fillRect(px(FX - 28.67), py(47), px(FX + 28.67) - px(FX - 28.67), 2 * u);
  /* numbers: tops toward the sidelines, with the little arrows pointing to the nearer goal (LOS is their 35) */
  for (let y = -25; y <= 25; y += 10) { const yl = 35 - y, n = yl > 50 ? 100 - yl : yl; if (n <= 0) continue;   // y 0 = their 35: 40, 30, 20, 10 going away
    for (const s of [-1, 1]) { g.save(); g.translate(px(FX + s * NUMX), py(y)); g.rotate(s < 0 ? Math.PI / 2 : -Math.PI / 2);
      g.font = `400 ${u * 2.15}px Graduate`; g.textAlign = 'center'; g.textBaseline = 'middle'; const txt = String(n).split('').join(' ');
      g.fillStyle = 'rgba(20,40,24,.35)'; g.fillText(txt, 2, 2); g.fillStyle = P2.rgba(INK.line, .9); g.fillText(txt, 0, 0);
      if (n !== 50) { const toFar = yl < 50, dir = (s < 0 ? -1 : 1) * (toFar ? 1 : -1), w = g.measureText(txt).width / 2 + u * .55;
        g.beginPath(); g.moveTo(dir * (w + u * .5), 0); g.lineTo(dir * w, -u * .28); g.lineTo(dir * w, u * .28); g.closePath(); g.fill(); }
      g.restore(); } }
  /* the team mark at midfield, printed flat in the ink */
  const lg = await loadImg('vendor/' + team.logo);
  if (lg) { const h = 7 * u, w = h * lg.width / lg.height; g.save(); g.globalAlpha = .9; g.drawImage(lg, px(FX) - w / 2, py(-15) - h / 2, w, h); g.restore(); }
  fibre(g, W, H, .45, 1.4);
  return c;
}
/* --- the printed ground: kraft grey card with soft washes and the paper's fibre --- */
function groundPrint(team) {
  const W = 1024, H = 1024, c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'), r = R(57);
  g.fillStyle = INK.ground; g.fillRect(0, 0, W, H);
  blotches(g, W, H, r, 70, INK.groundB, 120, .5); blotches(g, W, H, r, 40, '#8c816f', 90, .35);
  fibre(g, W, H, .35, 1);
  return c;
}
const GROUND = { x0: -120, x1: 120, z0: -150, z1: 60 };   // world units
function groundSheet(team) {
  /* the ground print scaled over the whole sheet; the stadium's groundPrint slot adds footings and the team areas */
  const c = document.createElement('canvas'), ppu = 8; c.width = (GROUND.x1 - GROUND.x0) * ppu; c.height = (GROUND.z1 - GROUND.z0) * ppu;
  const g = c.getContext('2d'); const X = x => (x - GROUND.x0) * ppu, Z = z => (z - GROUND.z0) * ppu;
  g.drawImage(groundPrint(team), 0, 0, c.width, c.height);
  const stad = stadiumOf(team);
  if (stad.groundPrint) stad.groundPrint(ctxFor(team, null), g, xy => X((xy - FX) * S), yy => Z(-yy * S));
  fibre(g, c.width, c.height, .25, 1);
  return c;
}
/* --- the pop-up pieces (makeCard + hinge from the kit): each a printed card standing on a fold --- */
function addCard(pts, paint, { x, z, y = 0, yaw = 0, delay = 0, ppu = 22, effects = 1, seed = 1, size = 0.5, rest = 0, glow = 0.35, back = 'kraft', key = null, thickness = 0.1 }) {
  const card = makeCard(pts, { paint, paper, pxPerUnit: ppu, seed, effects, thickness, edgeWidth: Math.min(0.12, 0.05 + thickness * 0.2), glow,
    contact: { amount: 0.14, height: 0.5, color: INK.shadow }, back });
  const h = hinge(card, { at: new THREE.Vector3(x, y, z), yaw, open: STATIC ? 1 : 0, size, delay, rest });
  h.card = card; h.key = key; h.baseDelay = delay; world.add(h.group); hinges.push(h);
  if (LIVE) h.set(1, Math.max(0, delay - entT));   // printed after the entrance began: it pops up on its own cue, or now if that has passed
  return h;
}
/* a crowd strip's cut outline: heads as lobes along the top edge, notched down at the aisle steps */
function crowdOutline(w, h, r, { offset = 0, sec = 6.2, aisle = 0.5, spacing = 0.48 } = {}) {
  const pts = [[-w / 2, 0], [w / 2, 0], [w / 2, h - 0.1]], heads = [], base = h - 0.1, notch = Math.max(0.15, h * 0.42);
  const aisleAt = x => { const u = ((x + w / 2 + offset) % sec + sec) % sec; return u < aisle; };
  let inA = false;
  for (let x = w / 2 - spacing / 2; x > -w / 2 + spacing / 2; x -= spacing * (0.9 + r() * 0.2)) {
    const a = aisleAt(x);
    if (a !== inA) { pts.push([x + spacing / 2, inA ? notch : base]); pts.push([x + spacing / 2, a ? notch : base]); inA = a; }
    if (a) continue;
    if (r() < 0.1) continue;
    const hr = 0.16 + r() * 0.06; heads.push([x, base + hr * 0.75, hr]);
    for (let k = 0; k <= 6; k++) { const an = k / 6 * Math.PI; pts.push([x + Math.cos(an) * hr, base + Math.sin(an) * hr * 1.5]); }
  }
  if (inA) { pts.push([-w / 2, notch]); } else pts.push([-w / 2, base]);
  return { pts, heads };
}
/* the stadium for a team, and what its slots get (the interface is written up in stadium-generic.js) */
const stadiumOf = team => STADIUMS[team.stadium] || GENERIC;
function ctxFor(team, logo) {
  return { THREE, team, logo, S, FX, FIELD_T, X: xy => (xy - FX) * S, Z: yy => -yy * S, add: addCard,
    actor: (kind, h, o = {}) => (kind === 'drift' || kind === 'twinkle' ? ambient : actors).push({ kind, h, ...o }), lift: lifted, shade, mix, lum, R, P2,
    material: o => paperMaterial(o), breath: () => null,
    ink: { riser: INK.riser, shadow: INK.shadow, concrete: '#bdb4a4' }, crowd: crowdOutline };
}
/* live: the field and the ground go up first and the page starts; the stadium keeps printing slot by slot (a frame
   between pieces) and each piece pops up as it is ready (his ask 2026-12-07). worldDone settles when it is all up. */
async function buildWorld(team, live = false) {
  if (world) { scene.remove(world); world.traverse(o => { if (o.geometry) o.geometry.dispose(); const m = o.material; (Array.isArray(m) ? m : m ? [m] : []).forEach(mm => { mm.map && mm.map.dispose(); mm.emissiveMap && mm.emissiveMap.dispose(); mm.dispose(); }); }); }
  world = new THREE.Group(); world.position.z = WSHIFT * S; scene.add(world); hinges = []; actors = []; ambient = [];
  const lg = await loadImg('vendor/' + team.logo);

  /* the ground sheet */
  const gTex = canvasTex(groundSheet(team));
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(GROUND.x1 - GROUND.x0, GROUND.z1 - GROUND.z0), paperMaterial({ map: gTex, normalMap: paper.normalMap, normalScale: 0.25 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set((GROUND.x0 + GROUND.x1) / 2, 0, (GROUND.z0 + GROUND.z1) / 2); ground.receiveShadow = true; world.add(ground);

  /* the field card: a slab of card with its print on top and the cream core showing at its cut edges */
  const fTex = canvasTex(await fieldPrint(team));
  const fw = (FLD.x1 - FLD.x0) * S, fd = (FLD.y1 - FLD.y0) * S;
  const core = paperMaterial({ color: '#e3d6ba', map: paper.map, normalMap: paper.normalMap, normalScale: 0.3 });
  const top = paperMaterial({ map: fTex, normalMap: paper.normalMap, normalScale: 0.5 });
  const slab = new THREE.Mesh(new THREE.BoxGeometry(fw, FIELD_T, fd), [core, core, core, core, core, core]);
  slab.position.set(((FLD.x0 + FLD.x1) / 2 - FX) * S, FIELD_T / 2, -(FLD.y0 + FLD.y1) / 2 * S); slab.castShadow = slab.receiveShadow = true; world.add(slab);
  const face = new THREE.Mesh(new THREE.PlaneGeometry(fw, fd), top); face.rotation.x = -Math.PI / 2; face.position.set(slab.position.x, FIELD_T + 0.002, slab.position.z); face.receiveShadow = true; world.add(face);

  /* the stadium: its slots in order (stadium-generic.js), each a set of pop-up cards */
  const stad = stadiumOf(team), ctx = ctxFor(team, lg), frame = () => new Promise(r => requestAnimationFrame(() => r()));
  if (live) ctx.breath = frame;
  LIVE = live;
  const rest = (async () => {
    for (const slot of ['sky', 'rim', 'bowl', 'pressBox', 'wall', 'sideline', 'endPieces', 'board', 'towers', 'pennants', 'extra']) if (typeof stad[slot] === 'function') { await stad[slot](ctx); if (live) await frame(); }
    LIVE = false; if (renderer.shadowMap) renderer.shadowMap.needsUpdate = true; need3D = true; stadiumReady();
  })();
  if (live) { worldDone = rest; return world; }
  await rest; return world;
}

/* ================= 5. THE ENTRANCE and the idle life (hinge motion only; renders the 3D only when something moves) ================= */
let entT = STATIC ? 99 : 0, entFrozen = false, need3D = true, idle = null, idleNext = 2.5, idleLast = null, simClock = 0;
const ENT_END = 2.6, PLAY_AT = 1.9;   // the stadium is up by about 2.2 s; the play starts once the near pieces settle
function restartEntrance() {
  entT = 0; hinges.forEach(h => { h.reset(0); h.set(1, h.baseDelay); }); need3D = true;
}
function settleAll() { hinges.forEach(h => { h.reset(1); }); entT = 99; need3D = true; }
function stepWorld(dt) {
  let moving = false, shade = false;
  if (entT < ENT_END) { entT += dt; moving = true; shade = true; }
  hinges.forEach(h => { if (h.pending || (h.spring && !h.spring.atRest)) { moving = true; if (!idle || h !== idle.a.h) shade = true; } h.update(dt); });
  /* idle life: one small thing at a time, at uneven gaps */
  if (!STATIC && entT >= ENT_END) {
    simClock += dt;
    if (!idle && simClock >= idleNext && actors.length) {
      let a; do { a = actors[Math.floor(idleRnd() * actors.length)]; } while (actors.length > 1 && a === idleLast);
      idle = { a, t: 0, len: a.kind === 'sway' ? 2.4 : 1.6 }; idleLast = a;
    }
    if (idle) {
      idle.t += dt; const k = idle.t / idle.len, a = idle.a; idleDirty = true;   // the idle life redraws on a 22 fps beat (tick)
      if (a.kind === 'sway') a.h.sway = 0.16 * Math.sin(idle.t * 7.5) * Math.exp(-idle.t * 1.6);
      else a.h.card.userData.setGlow(a.base + (a.peak - a.base) * Math.sin(Math.PI * clamp(k, 0, 1)) ** 2);
      if (a.kind === 'sway' && performance.now() - shadeAt > 100) shade = true;   // a sway's shadow follows at about 10 a second
      if (idle.t >= idle.len) { if (a.kind === 'sway') { a.h.sway = 0; shade = true; } else a.h.card.userData.setGlow(a.base); a.h.update(0); idle = null; simClock = 0; idleNext = 2.8 + idleRnd() * 4.5; }
    }
  }
  /* the soft shadows are the dearest part of a frame: redrawn only when a shape moves, never for a glow (the speed check 2026-12-08) */
  if (moving) need3D = true;
  if (shade) { renderer.shadowMap.needsUpdate = true; shadeAt = performance.now(); }
}
const idleRnd = R(77);
let shadeAt = 0, idleDirty = false;

/* ---------- the stadium's life, the cheap way (his ask 2026-12-07): nothing is repainted and the shadows are not redrawn
   for any of it, only cards move and one texture slides ---------- */
/* THE CROWD: whole crowd strips rock on their folds and hop: a small stir at the snap, a bigger pop on the catch or a
   run that gets 7 yards. A function of the play clock, so a still or a scrub shows the same crowd. */
let CROWD = [];
const bump = (u, A) => u <= 0 || u > 2.6 ? 0 : A * Math.sin(u * Math.PI * 2.6) * Math.exp(-u * 1.8);
const hop = (u, A) => u <= 0 || u > 2.6 ? 0 : A * Math.abs(Math.sin(u * Math.PI * 2.2)) * Math.exp(-u * 1.5);
function popAt(s) {
  if (s._pop != null) return s._pop;
  const c = catchAt(s); if (c < 1e8) return (s._pop = c);
  const j0 = Math.round(s.snap * 30), j = s.frames.findIndex((F, i) => i > j0 && F.ball && F.ball[1] >= 7);
  return (s._pop = j >= 0 ? j / 30 : 1e9);
}
function crowdStep() {
  if (!CROWD.length || STATIC) return;
  const Sx = ST[step]; let a = -1, b = -1;
  if (!Sx.pre) { const s = simOf(Sx.n), x = simTime(Sx, t), p = popAt(s); a = x - s.snap; b = p < 1e8 ? x - p : -1; }
  let any = false;
  for (const h of CROWD) {
    const sway = -(bump(a - h.cd, .035) + bump(b - h.pd, .14)) * h.amp, lift = hop(b - h.pd, .22) * h.amp;
    if (Math.abs(sway - h.cs) < 1e-4 && Math.abs(lift - h.cl) < 1e-4) continue;
    h.cs = sway; h.cl = lift; h.sway = sway; h.group.position.y = h.y0 + lift; h.update(0); any = true;
  }
  if (any) need3D = true;
}
/* THE VIDEO BOARD: a live screen over the board's word area: the play's name on the call, the setup and the full play,
   the read's name on a read. Its print changes only when the step or the play does (a quick dip and back up). */
let BOARD = null;
function boardInit() {
  const h = hinges.find(q => q.key === 'board'); BOARD = null; if (!h || !h.screen) return;
  const sc = h.screen, W = sc.x1 - sc.x0, H = sc.y1 - sc.y0, c = document.createElement('canvas'); c.width = 1024; c.height = Math.round(1024 * H / W);
  const tex = canvasTex(c), mesh = new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex }));
  mesh.position.set((sc.x0 + sc.x1) / 2, (sc.y0 + sc.y1) / 2, sc.z); h.card.add(mesh);
  BOARD = { h, sc, c, tex, mesh, key: null, k: 1 };
}
function boardShow() {
  if (!BOARD) return; const Sx = ST[step], key = ID + '|' + Sx.k + '|' + BOARD_TXT; if (key === BOARD.key) return; BOARD.key = key;
  const { c, sc } = BOARD, g = c.getContext('2d'), W = c.width, H = c.height;
  const kick = DRIVE ? 'THE SCRIPT' : Sx.read != null ? `READ ${Sx.read + 1}` : Sx.k === 'call' ? 'THE CALL' : Sx.k === 'setup' ? 'SETUP' : 'FULL PLAY';
  const main = (DRIVE ? BOARD_TXT || 'DRIVES' : Sx.read != null ? Sx.title : PLAY.name).toUpperCase();
  const gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, sc.bg[1]); gr.addColorStop(1, sc.bg[0]); g.fillStyle = gr; g.fillRect(0, 0, W, H);
  g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `800 ${Math.round(H * .15)}px "Barlow Condensed"`; g.fillStyle = sc.ink2; g.fillText(kick, W / 2, H * .17);
  /* the name as big as it fits: one line, or two when that is bigger */
  const room = W * .92, top = H * .3, tall = H * .66, fit = lines => { let fs = tall / lines.length / 1.02; g.font = `400 ${fs}px Anton`; const wd = Math.max(...lines.map(l => g.measureText(l).width)); return wd > room ? fs * room / wd : fs; };
  const words = main.split(' '); let best = [[main], fit([main])];
  for (let i = 1; i < words.length; i++) { const L = [words.slice(0, i).join(' '), words.slice(i).join(' ')], f = fit(L); if (f > best[1] * 1.08) best = [L, f]; }
  const [lines, fs] = best; g.font = `400 ${fs}px Anton`; g.lineJoin = 'round'; g.lineWidth = fs * .08; g.strokeStyle = sc.edge; g.fillStyle = sc.ink;
  lines.forEach((l, i) => { const y = top + tall / 2 + (i - (lines.length - 1) / 2) * fs * 1.02; g.strokeText(l, W / 2, y); g.fillText(l, W / 2, y); });
  BOARD.tex.needsUpdate = true; BOARD.k = STATIC ? 1 : 0; need3D = true;
}
function boardStep(dt) { if (!BOARD || BOARD.k >= 1) return; BOARD.k = Math.min(1, BOARD.k + dt / .3); BOARD.mesh.material.color.setScalar(.3 + .7 * ease(BOARD.k)); need3D = true; }
/* THE SKY: the cloud sheet slides and the stars twinkle, a few times a second at most */
let ambLast = -1e9;
function ambientStep(now) {
  if (STATIC || !ambient.length || now - ambLast < 90) return; ambLast = now; const c = now / 1000;
  for (const a of ambient) { if (a.kind === 'drift') a.tex.offset.x = (c * a.speed) % 1; else a.mat.uniforms.uT.value = c; }
  need3D = true;
}
/* when the whole stadium is up: the crowd strips get their beat, the board gets its screen */
function stadiumReady() {
  const r = R(91); CROWD = hinges.filter(h => h.key === 'crowd');
  CROWD.forEach(h => { h.y0 = h.group.position.y; h.cd = r() * .35; h.pd = Math.min(.5, Math.abs(h.group.position.x) / 60 * .5) + r() * .12; h.amp = .8 + r() * .4; h.cs = 0; h.cl = 0; });
  boardInit(); boardShow();
}

/* ================= 6. THE PLAY ON THE FIELD: routes, cone, zones, ring, discs (r2's drawing, through the 3D camera) ================= */
const fx = $('#fx'), g2 = fx.getContext('2d');
let step = 0, t = 0, paused = false;
const HOLD = Sx => (Sx.n === nKeys + 1 ? 1 : 1.6);
/* THE SETUP, played out (his note 2026-12-06: "When we click on the box, do we show that thing actually happening?").
   The setup is only how the play is set up (memory setup-means-the-setup). Each item in screen.short plays in turn on the
   field: its box ticks, the camera frames it, and it happens: 'wide' shades the short side and prints WIDE SIDE with the
   players it names lit; 'route' takes the man's card route (the play with no adjustments) and draws his new one over it;
   'motion' draws the man's motion on as its box ticks; 'man' lights and frames a man (an alignment, like the back's side). */
let ITEMS = [], ITEM_OF = {}, MOT_OF = {};
function setItems() {
  ITEMS = ((PLAY.screen || {}).short || PLAY.adjustments || []).map(it => typeof it === 'string' ? { t: it } : it);
  ITEM_OF = {}; MOT_OF = {}; ITEMS.forEach((it, i) => { if (it.show === 'route' && it.man) ITEM_OF[it.man] = i; if (it.show === 'motion' && it.man) MOT_OF[it.man] = i; });
}
setItems();
const IT0 = .5, ITL = 2.4, itemStart = i => IT0 + i * ITL;
const itemNow = tt => { for (let i = ITEMS.length - 1; i >= 0; i--) if (tt >= itemStart(i)) return tt < itemStart(i) + ITL ? i : -1; return -1; };
function dur(Sx) { const s = simOf(Sx.n); if (Sx.pre) return Sx.k === 'setup' ? Math.max(s.snap + .6, itemStart(ITEMS.length) + 1.2) : s.snap + 1.4; return s.end + HOLD(Sx) + .6; }
function simTime(Sx, tt) { const s = simOf(Sx.n); if (Sx.pre) return Math.min(tt, s.snap - .04); if (s.moment == null) return tt; const h = HOLD(Sx); return tt < s.moment ? tt : tt < s.moment + h ? s.moment : tt - h; }
/* the engine steps at 30 a second: players and the ball are blended between its frames so they glide on any screen */
const lerp2 = (A, B, k) => A && B ? A.map((p, i) => B[i] ? p.map((v, j) => typeof v === 'number' && typeof B[i][j] === 'number' ? v + (B[i][j] - v) * k : v) : p) : A;
function frameAt(s, x) {
  const n = s.frames.length - 1, f = clamp(x * 30, 0, n), i = Math.floor(f), k = f - i, A = s.frames[i], B = s.frames[Math.min(n, i + 1)];
  if (k < 1e-3 || A === B) return A;
  return Object.assign({}, A, { o: lerp2(A.o, B.o, k), d: lerp2(A.d, B.d, k), ball: A.ball && B.ball ? A.ball.map((v, j) => v + (B.ball[j] - v) * k) : A.ball });
}
function path(g, pts) { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); }
function routeOf(m, s) { const b = s && s.R && s.R.branch ? s.R.branch[m.k] : null;
  if (b == null || !m.alts || !m.alts[b] || !m.tip) return m.r; const j = m.r.findIndex(q => q[0] === m.tip[0] && q[1] === m.tip[1]); return j < 0 ? m.r : m.r.slice(0, j + 1).concat(m.alts[b].slice(1)); }
/* the card routes before his adjustments (the same play with adjustOps left off), for the setup to draw over */
let simBase;
function baseMan(k) {
  if (simBase === undefined) { try { const G0 = skGeo({ plays: I.plays.map(p => Object.assign({}, p, { adjustOps: (p.adjustOps || []).filter(o => o && o.flip) })) }, GEO, I.FORMS);   /* the card before his changes, on the same side (a flip stays) */
    simBase = skOffFilm.simFor(I.key, ID, 2, deepen(G0.fieldPlays(new Set([ID]))[ID]), I.BLK, true); } catch (e) { simBase = null; } }
  return simBase ? simBase.p.men.find(m => m.k === k) : null;
}
/* the route a setup item ends on: the card route with his adjustments, or his own drawing ('draw', yards from where the man lines up) */
function itemRoute(it, m) {
  if (!it.draw || !m || !m.r) return { r: m && m.r, alts: m && m.alts };
  const o = m.r[0], sh = q => q.map(p => [o[0] + p[0], o[1] + p[1]]);
  return { r: sh(it.draw), alts: (it.alts || []).map(sh) };
}

/* ---------- the shots: the box the camera frames at every moment of a step ---------- */
const SIDE_L = FX - 26.67, SIDE_R = FX + 26.67;
const offAt = (s, F, k) => { const i = s.p.men.findIndex(m => m.k === k); return i >= 0 ? F.o[i] : null; };
/* a defender by shell name: 'Hook to curl left' is the first of that name, 'Rush#2' names the second of a repeated one */
const defIdx = (s, nm) => s.names.findIndex(n => n === nm || n.startsWith(nm + '#'));
const defAt = (s, F, nm) => { const i = defIdx(s, nm); return i >= 0 ? F.d[i] : null; };
const qbOf = s => Math.max(0, s.p.men.findIndex(m => m.pos === 'QB'));
function boxOf(pts, padX, padN, padF, minW, minH) {
  pts = pts.filter(Boolean); const X = pts.map(p => p[0]), Y = pts.map(p => p[1]);
  let x0 = Math.min(...X) - padX, x1 = Math.max(...X) + padX, y0 = Math.min(...Y) - padN, y1 = Math.max(...Y) + padF;
  if (x1 - x0 < minW) { const c = (x0 + x1) / 2; x0 = c - minW / 2; x1 = c + minW / 2; }
  if (x0 < SIDE_L - 3) { x1 += SIDE_L - 3 - x0; x0 = SIDE_L - 3; } if (x1 > SIDE_R + 3) { x0 -= x1 - SIDE_R - 3; x1 = SIDE_R + 3; }
  if (y1 - y0 < (minH || 14)) y1 = y0 + (minH || 14);
  return { x0, x1, y0, y1 };
}
/* the base shot: the formation at the snap, edge to edge with a few yards of grass, the near row at the bottom */
const fbOf = () => { const s = simOf(2), o = s.frames[0].o, X = o.map(p => p[0]), Y = o.map(p => p[1]);
  /* the key route (red) stays in the frame up to 10 yards (his note 2026-12-07: the bubble went off the screen) */
  const s1 = simOf(1), ki = s1 ? s1.p.men.findIndex(m => m.k === (PLAY.screen || {}).key) : -1;
  if (ki >= 0) s1.frames.forEach(F => { if (F.o[ki][1] <= 10) X.push(F.o[ki][0]); });
  return { x0: Math.min(...X) - 3, x1: Math.max(...X) + 3, y0: Math.min(...Y) - 2.5, y1: 13 }; };
let FB = fbOf();
function itemShot(i) {
  const it = ITEMS[i], s = simOf('c'), F = s.frames[0];
  if (it.show === 'wide') return { x0: Math.max(FB.x0, -3), x1: SIDE_R + 2, y0: FB.y0, y1: 13 };
  if (it.show === 'route' && it.man) { const m = s.p.men.find(q => q.k === it.man), b = baseMan(it.man), st = offAt(s, F, it.man), nr = itemRoute(it, m);
    const pts = [st].concat(nr.r || [], b && b.r || [], (nr.alts || []).flat()).filter(p => p && p[1] < 24);
    const bx = boxOf(pts, 4, 2.5, 3, 24); bx.y0 = Math.min(bx.y0, FB.y0); return bx; }
  if (it.show === 'motion' && it.man) { const m = s.p.men.find(q => q.k === it.man); if (m && m.mot) { const bx = boxOf(m.mot, 6, 2.5, 6, 24); bx.y0 = Math.min(bx.y0, FB.y0); return bx; } }
  if (it.show === 'man' && it.man) { const st = offAt(s, F, it.man); if (st) { const bx = boxOf([st], 8, 2.5, 8, 26); bx.y0 = Math.min(bx.y0, FB.y0); return bx; } }
  return FB;
}
const sm = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
/* the key defenders the shot keeps: picked once per step at the freeze (those on the read's side), so nobody pops in or out */
const RING_NEAR = {};
function ringNear(Sx, s) {
  if (RING_NEAR[Sx.k]) return RING_NEAR[Sx.k]; if (Sx.k === 'full') return (RING_NEAR[Sx.k] = []);
  const F = frameAt(s, s.moment != null ? s.moment : s.snap + 1), thr = s.R.throws && s.R.throws[0], t0 = thr ? offAt(s, F, thr.man) : null;
  const pts = t0 ? [t0] : s.lit.map(k => offAt(s, F, k)).filter(Boolean), cx = pts.length ? pts.reduce((a, p) => a + p[0], 0) / pts.length : 0;
  const dx = n => { const p = defAt(s, F, n); return p ? Math.abs(p[0] - cx) : 99; }, near = s.ring.filter(n => dx(n) < 16);
  /* none that close: still frame the nearest one, the read is about him (Empty Bubble Spot r2, the linebackers jumping down) */
  return (RING_NEAR[Sx.k] = near.length || !s.ring.length ? near : [s.ring.slice().sort((a, b) => dx(a) - dx(b))[0]].filter(n => dx(n) < 99));
}
const mixBox = (a, b, k) => k <= 0 ? a : k >= 1 ? b : { x0: lerp(a.x0, b.x0, k), x1: lerp(a.x1, b.x1, k), y0: lerp(a.y0, b.y0, k), y1: lerp(a.y1, b.y1, k) };
/* every change of shot is a smooth blend in time (no jumps), so the camera glides: the setup goes item to item, a read
   goes formation, read developing, push in at the freeze, back out and follow the ball */
function rawShot(Sx, tt) {
  const s = simOf(Sx.n);
  if (DRIVE && VIEW) return VIEW;
  if (DRIVE) return wideShot(Sx, s);   /* the drive builder: the whole play, sideline to sideline, the camera holds still. Attack It's window uses the play screen's own camera (his note 2026-12-14: "way too zoomed out... stay at the same camera angle as we normally are") */
  if (Sx.k === 'setup') { let b = FB; ITEMS.forEach((it, j) => { b = mixBox(b, itemShot(j), sm((tt - itemStart(j)) / .8)); });
    const end = ITEMS.some(it => it.show === 'wide') ? Object.assign({}, FB, { x1: Math.max(FB.x1, SIDE_R) }) : FB;
    return ITEMS.length ? mixBox(b, end, sm((tt - itemStart(ITEMS.length)) / .8)) : FB; }
  if (Sx.pre) return FB;
  if ((PLAY.screen && PLAY.screen.cam || {})[Sx.k] === 'wide') return wideShot(Sx, s);
  const x = simTime(Sx, tt), F = frameAt(s, x);
  const qb = F.o[qbOf(s)], ball = F.ball || qb, thr = s.R.throws && s.R.throws[0], tgt = thr ? offAt(s, F, thr.man) : null;
  const lit = s.lit.map(k => offAt(s, F, k)).filter(Boolean), focus = tgt ? [tgt] : lit, fx0 = focus.length ? focus.reduce((a, p) => a + p[0], 0) / focus.length : qb[0];
  const ring = ringNear(Sx, s).map(n => defAt(s, F, n)).filter(Boolean);   // the key defenders on the read's side
  const tDec = thr ? thr.at : s.R.hand ? s.R.hand.at : 99;
  /* a run (his note 2026-12-14: "always starting on run plays zoomed out, but once we get into the play we can zoom in closer
     and look at what's happening with the blocking"): the formation at the snap, then the camera drops in on the line and
     the blocking, then rides with the ball carrier, centred on him */
  if (!thr && s.R.run) { const ci = s.p.men.findIndex(m => m.k === s.R.run.who), car = ci >= 0 ? F.o[ci] : ball, ol = s.p.men.map((m, i) => m.role === 'ol' ? F.o[i] : null).filter(Boolean);
    const tH = s.R.hand ? s.R.hand.at : s.snap + .3;
    let r = mixBox(FB, boxOf(ol.concat([car]), 2.5, 3, 4, 16, 11), sm((x - s.snap - .1) / .7));
    r = mixBox(r, boxOf([car].concat(ring.filter(p => Math.hypot(p[0] - car[0], p[1] - car[1]) < 7)), 5, 3.5, 7, 17, 12), sm((x - tH - .5) / .9));
    let kf = 0;
    if (Sx.k !== 'full' && s.moment != null) { const h = HOLD(Sx); kf = sm((tt - s.moment) / .6) * (1 - sm((tt - s.moment - h) / .6));
      if (kf > 0) r = mixBox(r, boxOf([car].concat(ring, tagPts(Sx, s, F, ring)), 2, 2.5, 2, 16, 11), kf); }   /* at the freeze: the read, its defender and its words */
    /* centred on the ball carrier; at the freeze, on the read and its words */
    const cx = lerp(car[0], (r.x0 + r.x1) / 2, kf), hw = Math.max(cx - r.x0, r.x1 - cx);   /* centred on the ball carrier, so the field never sits to one side */
    return Object.assign({}, r, { x0: cx - hw, x1: cx + hw }); }
  let b = mixBox(FB, boxOf([qb].concat(lit, ring), 4, 3, 4, 28), sm((x - s.snap - .05) / .8));                 // the read develops
  b = mixBox(b, boxOf([ball].concat(tgt ? [tgt] : [], ring), 6, 5, 8, 28), sm((x - tDec) / .8));                 // then follow the ball
  if (Sx.k !== 'full' && s.moment != null) { const h = HOLD(Sx), k = sm((tt - s.moment) / .6) * (1 - sm((tt - s.moment - h) / .6));   // the freeze: push in on the read
    if (k > 0) b = mixBox(b, boxOf(focus.concat(ring, tagPts(Sx, s, F, ring)), 5, 4, 4, 22, 16), k); }
  /* the whole formation stays across the screen (his note 2026-12-13: "the field is so cockeyed and to one side"): the shot
     can follow up the field, but never narrower than the formation's width, so the play sits in the middle and nobody is cut off */
  return Object.assign({}, b, { x0: Math.min(b.x0, FB.x0), x1: Math.max(b.x1, FB.x1) });
}
/* a read that is about the whole field (the checkdown: "you see everybody staying back", his note 2026-12-07) holds one
   shot: sideline to sideline, from the backfield to past the deepest player at the read. No push in, no follow. */
const WIDE_SHOT = {};
function wideShot(Sx, s) {
  if (WIDE_SHOT[Sx.k]) return WIDE_SHOT[Sx.k];
  /* never the whole field (his note 2026-12-14: "just don't ever be zoomed out that far... we can't see any details"):
     the backfield to the underneath defenders and the words, about as wide as the formation */
  const F = frameAt(s, s.moment != null ? s.moment : s.snap + 1.5), near = F.o.concat(F.d).filter(p => p[1] < 16);
  if (BARE) return (WIDE_SHOT[Sx.k] = { x0: SIDE_L - 1, x1: SIDE_R + 1, y0: FB.y0, y1: Math.max(FB.y1, Math.max(...F.o.concat(F.d).map(p => p[1])) + 3) });
  const b = boxOf(near.concat(tagPts(Sx, s, F, ringNear(Sx, s).map(n => defAt(s, F, n)).filter(Boolean))), 3, 3, 3, FB.x1 - FB.x0, 16);
  return (WIDE_SHOT[Sx.k] = { x0: Math.min(b.x0, FB.x0), x1: Math.max(b.x1, FB.x1), y0: Math.min(b.y0, FB.y0), y1: Math.max(b.y1, FB.y1) });
}
/* the words written at the read stay in the shot: their ends, the same way readInk places them */
function tagPts(Sx, s, F, ring) {
  const out = [];
  const avoid = [];
  for (const T of tagsOf(Sx)) { const at = T.count ? countAt(T.count, s, F) : tagAt(T, s, F, ring); if (!at) continue;
    const [x, y, al, w] = tagSpot(T, at, F, tagH(Sx), avoid, tagH(Sx) < 2), x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2;
    avoid.push([x0, x0 + w, y, y + tagH(Sx)]); out.push([x0 - 1, y - .5], [x0 + w + 1, y + 2.5], at); }
  return out;
}
/* the camera operator: a critically damped spring on the shot, so whatever the shot does the camera only ever glides
   (settles in about half a second). Stills, scrubbing and the static board take the shot exactly. */
const CAMV = { b: null, v: { x0: 0, x1: 0, y0: 0, y1: 0 }, snap: true };
function camSpring(target, dt) {
  if (CAMV.snap || !CAMV.b || STATIC || dt <= 0) { CAMV.b = Object.assign({}, target); for (const k in CAMV.v) CAMV.v[k] = 0; CAMV.snap = false; return CAMV.b; }
  const w = 6.5, h = Math.min(dt, .05);
  for (const k in CAMV.v) { const a = w * w * (target[k] - CAMV.b[k]) - 2 * w * CAMV.v[k]; CAMV.v[k] += a * h; CAMV.b[k] += CAMV.v[k] * h; }
  return Object.assign({}, CAMV.b);
}
/* the shot at time t (the same t always gives the same camera, so scrubbing and stills agree); a step change blends from
   where the camera was */
let camFrom = null;
function shotAt(Sx, tt, now) {
  const b = Object.assign({}, rawShot(Sx, tt));
  if (camFrom && !STATIC) { const k = sm((now - camFrom.at) / 900); if (k >= 1) camFrom = null; else return mixBox(camFrom.b, b, k); }
  return b;
}

/* ---------- the QB's eyes (his note 2026-12-06: the cone "needs to actually turn and go wherever the QB should be looking
   as he goes through his reads... after the throw, the passing cone needs to leave") ----------
   Each read has one look: the man the ball goes to, or on a run read the key defender. A read step walks the looks of the
   reads before it in order (each once), then lands on its own by the freeze; the Full Play walks to the read it runs. */
const lookOf = n => { const s = simOf(n); if (!s) return null; const th = s.R.throws && s.R.throws[0]; return th ? { o: th.man } : s.ring.length ? { d: s.ring[0] } : s.lit.length ? { o: s.lit[0] } : null; };
const sameLook = (a, b) => !!(a && b && a.o === b.o && a.d === b.d);
const LOOKS = {};
function looksFor(Sx) {
  if (LOOKS[Sx.k]) return LOOKS[Sx.k];
  let i = Sx.read;
  if (Sx.k === 'full') { const s = simOf(Sx.n), th = s.R.throws && s.R.throws[0]; i = nKeys - 1;
    for (let j = 0; j < nKeys; j++) { const sj = simOf(j + 1), L = lookOf(j + 1); if (th ? (L && L.o === th.man) : !(sj.R.throws && sj.R.throws.length)) { i = j; break; } } }
  const own = lookOf(i + 1), L = [];
  for (let j = 0; j < i; j++) { const l = lookOf(j + 1); if (l && !L.some(q => sameLook(q, l)) && !sameLook(l, own)) L.push(l); }
  if (own) L.push(own);
  return (LOOKS[Sx.k] = L);
}
function drawCone(g, Sx, s, x, F) {
  const thr = s.R.throws && s.R.throws[0], tEnd = thr ? thr.at : s.R.hand ? s.R.hand.at : (s.moment != null ? s.moment : s.end);
  const t0 = s.snap - .5, tDec = Math.max(t0 + .3, Math.min(tEnd, s.moment != null ? s.moment : tEnd) - .1);   // his eyes start before the snap (the numbers)
  const a = ease((x - t0 + .1) / .3) * (1 - ease((x - tEnd - .05) / .3)); if (a <= .01) return;
  const qb = F.o[qbOf(s)], pts = looksFor(Sx).map(l => l.o ? offAt(s, F, l.o) : defAt(s, F, l.d)).filter(Boolean); if (!pts.length) return;
  const angs = pts.map(p => Math.atan2(p[1] - qb[1], p[0] - qb[0])), n = angs.length;
  const f = clamp((x - t0) / ((tDec - t0) / n), 0, n - .001), i = Math.floor(f);
  const an = i < n - 1 ? lerp(angs[i], angs[i + 1], ease((f - i - .6) / .4)) : angs[n - 1];
  const half = 15 * Math.PI / 180, RR = 60;
  const p0 = P(qb[0], qb[1]), p1 = P(qb[0] + Math.cos(an - half) * RR, qb[1] + Math.sin(an - half) * RR), p2 = P(qb[0] + Math.cos(an + half) * RR, qb[1] + Math.sin(an + half) * RR);
  g.save(); path(g, FIELDQ()); g.closePath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.lineTo(p2[0], p2[1]); g.closePath();
  g.fillStyle = `rgba(10,14,8,${.34 * a})`; g.fill('evenodd'); g.restore();
}

function polyline(g, pts, col, w, alpha, arrow, dash) {
  if (!pts || pts.length < 2) return;
  const sp = pts.map(p => P(p[0], p[1]));
  g.save(); g.globalAlpha = alpha; g.lineJoin = 'round'; g.lineCap = 'round'; if (dash) g.setLineDash(dash);
  g.strokeStyle = 'rgba(14,20,10,.55)'; g.lineWidth = w + 4; path(g, sp.map(p => [p[0] + 1.5, p[1] + 2.5])); g.stroke();
  g.strokeStyle = col; g.lineWidth = w; path(g, sp); g.stroke();
  if (arrow) { const a = sp[sp.length - 2], b = sp[sp.length - 1], an = Math.atan2(b[1] - a[1], b[0] - a[0]), hh = w * 3.2;
    g.fillStyle = col; g.beginPath(); g.moveTo(b[0] + Math.cos(an) * hh * .6, b[1] + Math.sin(an) * hh * .6); g.lineTo(b[0] + Math.cos(an + 2.5) * hh, b[1] + Math.sin(an + 2.5) * hh); g.lineTo(b[0] + Math.cos(an - 2.5) * hh, b[1] + Math.sin(an - 2.5) * hh); g.closePath(); g.fill(); }
  g.restore();
}
const partial = (pts, f) => { if (f >= 1) return pts; let tot = 0; const seg = []; for (let i = 1; i < pts.length; i++) { const d = Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]); seg.push(d); tot += d; }
  let left = tot * f; const out = [pts[0]]; for (let i = 1; i < pts.length; i++) { if (left >= seg[i - 1]) { out.push(pts[i]); left -= seg[i - 1]; } else { const q = left / seg[i - 1]; out.push([lerp(pts[i - 1][0], pts[i][0], q), lerp(pts[i - 1][1], pts[i][1], q)]); break; } } return out; };
function ellipse(g, x, y, rx, ry, fill, stroke, lw) {
  const pts = []; for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; pts.push(P(x + Math.cos(a) * rx, y + Math.sin(a) * ry)); }
  path(g, pts); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 3; g.stroke(); }
}
const zoneCol = lb => /deep|third|half/i.test(lb) && !/flat/i.test(lb) ? ['rgba(54,120,230,.26)', 'rgba(120,170,255,.6)'] : /flat/i.test(lb) ? ['rgba(30,190,180,.24)', 'rgba(90,230,220,.6)'] : ['rgba(235,205,60,.2)', 'rgba(250,225,110,.55)'];
/* a zone rides with its defender: whenever he is outside it and moving away, it slides so he stays on its edge (a safety
   pulled back drags his third back, a flat defender pulled down drags the flat down). Scanned frame by frame from the
   snap, so a still and a scrub give the same picture. */
function zoneOff(s, i, x) {
  const C = s._zo || (s._zo = {});
  if (!C[i]) { const z = s.zd[i], j0 = Math.max(0, Math.round(s.snap * 30)), out = []; let ox = 0, oy = 0, eP = null;
    s.frames.forEach((f, j) => { if (j > j0 && f.d[i]) { const qx = f.d[i][0] - z[0] - ox, qy = f.d[i][1] - z[1] - oy, e = Math.hypot(qx / z[2], qy / z[3]);
        if (e > 1 && eP != null && e > eP) { const k = 1 - 1 / e; ox += qx * k; oy += qy * k; eP = 1; } else eP = e; }
      out.push([ox, oy]); });
    C[i] = out; }
  const A = C[i]; return A[Math.max(0, Math.min(A.length - 1, Math.floor(x * 30)))] || [0, 0];
}
/* who each man defender has: #1 is our widest player on the right, as the engine numbers them */
/* the moment the ball is caught on this step (seconds), or never (a run, an incompletion) */
function catchAt(s) {
  if (s._tc != null) return s._tc;
  const th = (s.R.throws || []).map(t => t.man), j = th.length ? s.frames.findIndex(f => f.caught && f.caught.some(k => th.includes(k))) : -1;
  return (s._tc = j >= 0 ? j / 30 : 1e9);
}
function markOf(s) {
  if (s._mk) return s._mk;
  const el = s.p.men.filter(m => m.role !== 'ol' && m.role !== 'qb').map(m => ({ m, x: m.mot ? m.mot[m.mot.length - 1][0] : m.x })).sort((a, b) => b.x - a.x);
  return (s._mk = s.shell.map(d => d.man != null && el[d.man - 1] ? s.p.men.indexOf(el[d.man - 1].m) : null));
}
const FIELDQ = () => [P(FX - 28.67, -30 - WSHIFT), P(FX + 28.67, -30 - WSHIFT), P(FX + 28.67, 45 - WSHIFT), P(FX - 28.67, 45 - WSHIFT)];
/* the chips: one per player, rebuilt when the design or the team changes */
let DESIGN = Chips.DESIGNS[Q.get('d')] ? Q.get('d') : 'b', chipsO = [], chipsD = [];
Chips.world({ field: INK.field, shadow: INK.shadow, loop: '#FFF4D6' });
function buildChips() { const s = simOf(2);
  chipsO = s.p.men.map(m => Chips.make(DESIGN, 'o', m.pos || 'OL', TEAM));
  chipsD = s.pos.map(p => Chips.make(DESIGN, 'd', p, TEAM)); Chips.warm(chipsO.concat(chipsD)); }
function render2D() {
  const Sx = ST[step], s = simOf(Sx.n), g = g2;
  g.clearRect(0, 0, 1920, 1080);
  if (DRIVE) return;
  g.save(); path(g, FIELDQ()); g.closePath(); g.clip();
  const x = simTime(Sx, t), F = frameAt(s, x), after = x >= s.snap, holding = !Sx.pre && s.moment != null && t >= s.moment && t < s.moment + HOLD(Sx);
  const lit = new Set(Sx.k === 'call' ? [] : s.lit);
  const ringIdx = new Set(Sx.pre ? [] : s.ring.map(rn => defIdx(s, rn)).filter(i => i >= 0));
  const tgt = s.R.throws && s.R.throws[0] ? s.R.throws[0].man : null;
  /* the game's own line art: the line of scrimmage a thin white dashed line, the first down line a hatched yellow band */
  if (!GOAL) { const a = P(FX - 26.67, 10), b = P(FX + 26.67, 10), c = P(FX + 26.67, 10.35), d = P(FX - 26.67, 10.35);
    g.save(); path(g, [a, b, c, d]); g.closePath(); g.fillStyle = 'rgba(236,206,74,.42)'; g.fill(); g.clip();
    g.strokeStyle = 'rgba(30,24,6,.45)'; g.lineWidth = 2; g.beginPath(); for (let X = FX - 27; X < FX + 27; X += .55) { const p0 = P(X, 10), p1 = P(X + .35, 10.35); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); } g.stroke(); g.restore();
  }
  {
    const l0 = P(FX - 26.67, 0), l1 = P(FX + 26.67, 0); g.save(); g.setLineDash([16, 11]); g.strokeStyle = 'rgba(255,255,255,.92)'; g.lineWidth = 2.6; g.beginPath(); g.moveTo(l0[0], l0[1]); g.lineTo(l1[0], l1[1]); g.stroke(); g.restore(); }
  /* the coverage (his rules 2026-12-07): on a read the whole shell shows faint before the snap (you can see it is Cover 3),
     at the snap everything fades but the ringed defenders' zones, which go bright and ride with them. Man defenders get a
     short line to their man. The call, the setup and the full play show none of it. */
  const runRead = !(s.R.throws && s.R.throws.length);   /* a read where nobody throws it: no zones, no man lines, no passing cone (his note 2026-12-13) */
  if (!Sx.pre && Sx.k !== 'full' && !runRead) { const u = clamp((x - s.snap) / .35, 0, 1), mk = markOf(s), gone = clamp((x - catchAt(s)) / .4, 0, 1);   /* zones and man lines go away once the ball is caught (his note 2026-12-07) */
    s.shell.forEach((d, i) => { const ring = ringIdx.has(i), a = (ring ? .35 + .65 * u : .35 * (1 - u)) * (1 - gone); if (a <= .01) return;
      const z = s.zd && s.zd[i];
      if (z) { const o = zoneOff(s, i, x), c = zoneCol(d.lb); g.globalAlpha = a; ellipse(g, z[0] + o[0], z[1] + o[1], z[2], z[3], c[0], c[1], 2.5); g.globalAlpha = 1; }
      else if (d.man != null && mk[i] != null) { const p = F.d[i], q = F.o[mk[i]]; if (!p || !q) return; const A = P(p[0], p[1]), B = P(lerp(p[0], q[0], .8), lerp(p[1], q[1], .8));
        g.save(); g.globalAlpha = a; g.setLineDash([12, 9]); g.lineCap = 'round'; g.lineWidth = 3.4; g.strokeStyle = 'rgba(255,244,222,.85)'; g.beginPath(); g.moveTo(A[0], A[1]); g.lineTo(B[0], B[1]); g.stroke(); g.restore(); } }); }
  /* the QB vision cone, a fade printed on the turf: it walks his reads, then leaves once the ball is thrown or handed off */
  if (!Sx.pre && !runRead) drawCone(g, Sx, s, x, F);
  /* a run read shows who each blocker is going after: an arrow to his man before the snap, a dashed one on to the backer he climbs to */
  if (!Sx.pre && runRead && s.blocks && s.blocks.length) blockArrows(g, s, x, F);
  /* Setup 'wide': the short side goes into shade, the wide side stays lit with WIDE SIDE printed on it */
  const SU = Sx.k === 'setup', wi = SU ? ITEMS.findIndex(it => it.show === 'wide') : -1;
  if (wi >= 0) { const u = t - itemStart(wi), a = ease(u / .6) * (u > ITL ? .5 : 1);
    if (a > .01) { const bx = (F.ball || [0])[0], q = [P(SIDE_L - 3, -30), P(bx, -30), P(bx, 45), P(SIDE_L - 3, 45)];
      g.save(); path(g, q); g.closePath(); g.fillStyle = `rgba(10,14,8,${.42 * a})`; g.fill();
      const l0 = P(bx, -14), l1 = P(bx, 30); g.setLineDash([18, 12]); g.lineWidth = 4; g.globalAlpha = a; g.strokeStyle = INK.line; g.beginPath(); g.moveTo(l0[0], l0[1]); g.lineTo(l1[0], l1[1]); g.stroke(); g.restore();
      turfText(g, 'WIDE SIDE', (bx + SIDE_R) / 2 + 5, -8.2, 2.3, a, 'center', ease((u - .3) / .6), true); } }
  /* routes: the call draws them on, the reads keep them faint and light the read */
  const rp = Sx.k === 'call' ? ease((t - .2) / 1.4) : 1;
  const iNow = SU ? itemNow(t) : -1, suLit = new Set(iNow >= 0 ? [].concat(ITEMS[iNow].lit || [], ITEMS[iNow].man || []) : []);
  s.p.men.forEach(m => {
    if (rp <= 0.002) return;
    if (m.mot) { const mi = SU ? MOT_OF[m.k] : undefined;
      if (mi == null) polyline(g, partial(m.mot, rp), ROUTE.blue, 5, Sx.pre ? 1 : after ? .25 : .9, true);
      else { const u = t - itemStart(mi); if (u > .2) polyline(g, partial(m.mot, ease((u - .2) / 1.2)), ROUTE.blue, iNow === mi ? 7 : 5, 1, u > 1.4); } }
    if (m.bk && (m.role === 'ol' || m.role === 'blk') && !(!Sx.pre && runRead && s.blocks && s.blocks.some(q => s.p.men[q[0]] === m))) blockMark(g, m, Sx.pre ? rp * (SU ? .55 : .9) : .55 * (1 - clamp((x - s.snap) / .4, 0, 1)));
    /* a quarterback run with no card route (the QB draw): his carry in red on the call and setup, only to a few yards past
       the line (his note 2026-12-07: a run is not a 30 yard route) */
    if (Sx.pre && m.role === 'qb' && !(m.r && m.r.length > 1) && s.R.run && s.R.run.who === 'qb' && !s.R.run.afterCatch && /Run/.test(PLAY.type || '')) {
      const rp0 = s.R.run.path, cut = [[m.x, m.y]]; for (let i = 0; i < rp0.length; i++) { const q = rp0[i]; if (q[1] <= m.y + .3) continue; const pq = cut[cut.length - 1];
        if (q[1] >= 4) { const k = (4 - pq[1]) / (q[1] - pq[1]); cut.push([pq[0] + (q[0] - pq[0]) * k, 4]); break; } cut.push(q); }
      polyline(g, partial(cut, rp), ROUTE.red, 7, SU ? .38 : 1, true); }
    if (!m.r || m.role === 'ol') return;
    const key = Sx.pre ? m.k === KEY : m.k === tgt, back = m.pos === 'RB';
    const col = key ? ROUTE.red : back ? ROUTE.blue : ROUTE.gold, on = Sx.pre || key || lit.has(m.k);
    const ii = SU ? ITEM_OF[m.k] : undefined;
    if (ii != null) {   // Setup: his card route first, then the new one draws over it as its box ticks
      const it = ITEMS[ii], nr = itemRoute(it, m), bm = it.draw ? m : baseMan(m.k), u = t - itemStart(ii), same = !bm || JSON.stringify(bm.r) === JSON.stringify(nr.r), dr = ease((u - .35) / 1.1), mine = iNow === ii;
      if (u < .35) { polyline(g, (bm || m).r, col, 5, .38, true); return; }
      if (!same) polyline(g, bm.r, '#EEE5CF', 4, .7 * (1 - ease((u - .6) / .9)), true, [10, 9]);
      polyline(g, partial(nr.r, dr), col, 7, mine || iNow < 0 ? 1 : .6, dr > .97);
      if (nr.alts) nr.alts.forEach(al => polyline(g, partial(al, dr), col, 3.5, mine || iNow < 0 ? .85 : .5, dr > .97, [10, 9]));
      return;
    }
    const dim = SU && !suLit.has(m.k) && iNow >= 0;
    polyline(g, partial(Sx.pre ? m.r : routeOf(m, s), rp), col, key ? 7 : 5, SU ? (dim ? .3 : .38) : on ? (after ? .55 : 1) : .3, true);
    if (Sx.pre && m.alts) m.alts.forEach(al => polyline(g, partial(al, rp), col, 3.5, SU ? .38 : .85, true, [10, 9]));   // the option branches, dashed (the database's way)
  });
  WORDS_TAKEN = [];
  if (SU) setupWords(g, s);
  if (Sx.read == null) turfPrint(g, Sx, s, ringIdx, F);   /* a read's words print over the players (below) */
  g.restore();
  void holding;
  /* the players: the chips (chips.js). States from the engine: lit and faded come in after the snap on a read, the
     loop draws on as the play stops, the ball carrier is whoever has the ball in hand (before the snap, the center) */
  const isRead = Sx.read != null, smooth = u => { u = clamp(u, 0, 1); return u * u * (3 - 2 * u); };
  const kOn = isRead ? smooth((x - s.snap - .25) / .55) : 0, loopP = isRead && s.moment != null ? clamp((t - (s.moment - .25)) / .55, 0, 1) : 0;
  let carrier = null;
  if (F.ball) { const bz = F.ball[2] || 0; if (!after || bz < 1.75) { let best = 1.2;
    const near = (arr, side) => arr.forEach((o, k) => { const d = Math.hypot(o[0] - F.ball[0], o[1] - F.ball[1]); if (d < best) { best = d; carrier = side + k; } });
    near(F.o, 'o'); if (after) near(F.d, 'd'); } }
  const qbK = s.p.men.findIndex(m => m.pos === 'QB'), litSet = new Set(isRead ? s.lit : []);
  const suK = SU && iNow >= 0 ? smooth((t - itemStart(iNow)) / .5) : 0;
  chipsO.forEach((c, k) => { const o = F.o[k], inRead = litSet.has(s.p.men[k].k), car = carrier === 'o' + k;
    c.set({ lit: inRead ? kOn : suLit.has(s.p.men[k].k) ? suK : 0, faded: isRead && !inRead && k !== qbK && !car ? kOn : 0, carrier: car, key: 0 }); Chips.place(c, o[0], o[1], P); });
  chipsD.forEach((c, i) => { const o = F.d[i], key = ringIdx.has(i);
    c.set({ lit: 0, faded: isRead && !key ? kOn : 0, carrier: carrier === 'd' + i, key: key ? 1 : 0, keyP: loopP, seed: i + 1 }); Chips.place(c, o[0], o[1], P); });
  Chips.draw(g, chipsO.concat(chipsD), P);
  /* the coaching points print over the players, so a word is never hidden behind a chip (his note 2026-12-14: "the words
     here are getting cut off") */
  g.save(); path(g, FIELDQ()); g.closePath(); g.clip(); if (Sx.read != null) { WORDS_TAKEN = []; turfPrint(g, Sx, s, ringIdx, F); } readInk(g, Sx, s, ringIdx, F); g.restore();
  /* the ball in the air (in hand it rides the carrier's chip) */
  if (F.ball && after && !carrier) { const b = P(F.ball[0], F.ball[1]), lift = (F.ball[2] || 0) * b[2], k = b[2] / 30;
    g.fillStyle = 'rgba(18,10,4,.4)'; g.beginPath(); g.ellipse(b[0] + 3, b[1] + 2, 9 * k, 4.5 * k, 0, 0, 7); g.fill();
    g.fillStyle = '#7a3e1c'; g.beginPath(); g.ellipse(b[0], b[1] - lift - 6 * k, 11 * k, 6.5 * k, -.4, 0, 7); g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(b[0] - 3 * k, b[1] - lift - 7 * k); g.lineTo(b[0] + 3 * k, b[1] - lift - 5 * k); g.stroke(); }
  const D = dur(Sx); $('#t').value = Math.round(t / D * 1000); $('#tv').textContent = t.toFixed(1) + ' s';
  if (SU) syncItems(t);
}
/* a block mark, the database's way (his note 2026-12-07: show who is blocking, on runs, RPOs and screens): a stem and a
   bar, long on a run block, short on a pass set; a player who releases to block (a lead block, a screen, a puller) gets his
   path to it, solid for a puller, dashed for the rest */
function blockArrows(g, s, x, F) {
  const a = 1 - ease((x - s.snap - .35) / .5); if (a <= .01) return;
  const arrow = (A, B, dash, w, al) => { const L = Math.hypot(B[0] - A[0], B[1] - A[1]); if (L < .6) return; const ux = (B[0] - A[0]) / L, uy = (B[1] - A[1]) / L;
    const e = [B[0] - ux * .75, B[1] - uy * .75], s0 = [A[0] + ux * .55, A[1] + uy * .55], hl = .7, h1 = [e[0] - ux * hl - uy * hl * .6, e[1] - uy * hl + ux * hl * .6], h2 = [e[0] - ux * hl + uy * hl * .6, e[1] - uy * hl - ux * hl * .6];
    const q = [s0, e].map(p => P(p[0], p[1])), hq = [h1, e, h2].map(p => P(p[0], p[1]));
    g.save(); g.globalAlpha = al; g.lineCap = 'round'; g.lineJoin = 'round';
    [['rgba(14,26,16,.5)', w + 2.5, 2, 3], ['#F4EFE2', w, 0, 0]].forEach(([c, lw, ox, oy]) => { g.strokeStyle = c; g.lineWidth = lw; g.setLineDash(dash || []);
      g.beginPath(); g.moveTo(q[0][0] + ox, q[0][1] + oy); g.lineTo(q[1][0] + ox, q[1][1] + oy); g.stroke(); g.setLineDash([]);
      g.beginPath(); hq.forEach((p, i) => i ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.stroke(); });
    g.restore(); };
  for (const [i, L] of s.blocks) { const o = F.o[i], d0 = F.d[L[0]]; if (!o || !d0) continue;
    arrow(o, d0, null, 3.6, .95 * a);
    if (L[1] != null && F.d[L[1]]) arrow(d0, F.d[L[1]], [9, 8], 3, .8 * a); }
}
function blockMark(g, m, a) {
  if (a <= .01) return;
  const s0 = m.mot ? m.mot[m.mot.length - 1] : [m.x, m.y], path = m.rel && m.rel.length ? [s0].concat(m.rel) : null, e = path ? path[path.length - 1] : s0;
  let ux = 0, uy = 1; if (path) { const q = path[path.length - 2], L = Math.hypot(e[0] - q[0], e[1] - q[1]); if (L > .3) { ux = (e[0] - q[0]) / L; uy = (e[1] - q[1]) / L; } }
  const ln = m.bk === 'r' ? 1.9 : 1.1, tip = [e[0] + ux * ln, e[1] + uy * ln], b0 = [tip[0] - uy * .75, tip[1] + ux * .75], b1 = [tip[0] + uy * .75, tip[1] - ux * .75];
  const seg = (pts, dash, w) => { const q = pts.map(p => P(p[0], p[1]));
    g.save(); g.lineCap = 'round'; g.lineJoin = 'round'; g.globalAlpha = a; g.setLineDash(dash || []);
    g.strokeStyle = 'rgba(14,26,16,.45)'; g.lineWidth = w + 2; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0] + 2, p[1] + 3) : g.moveTo(p[0] + 2, p[1] + 3)); g.stroke();
    g.strokeStyle = '#F4EFE2'; g.lineWidth = w; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore(); };
  if (path) seg(path, m.pull ? null : [12, 9], 4);
  seg([e, tip], null, 4); seg([b0, b1], null, 4.5);
}
/* a word on the grass stays whole inside the sidelines (his note 2026-12-07: SLOT FADE and OPTION were cut off): when it
   does not fit on its side of the route it goes to the other side, then it is slid in */
/* the yard x at which the field leaves the camera's frame at depth Y (right edge 1880 px, left edge the notes card) */
function visX(Y, right) { let a = FX - 40, b = FX + 40; const edge = right ? 1880 : PX0 + 10;
  for (let i = 0; i < 18; i++) { const m = (a + b) / 2; if ((P(m, Y)[0] < edge) === right) a = m; else b = m; } return (a + b) / 2; }
function fitWord(g, txt, X, hYd, anchor, px, Y) {
  g.save(); g.font = '400 100px Anton'; const w = g.measureText(txt).width * hYd / 100 + .4; g.restore();
  /* inside the sidelines AND inside the frame (his Slot Option call: SPEED OUT ran off the right edge) */
  const L = Y == null ? SIDE_L + .6 : Math.max(SIDE_L + .6, visX(Y + hYd / 2, false)), R = Y == null ? SIDE_R - .6 : Math.min(SIDE_R - .6, visX(Y + hYd / 2, true));
  if (anchor === 'right' && X - w < L && px != null) { const X2 = 2 * px - X; if (X2 + w <= R) return { X: X2, anchor: 'left' }; }
  if (anchor === 'left' && X + w > R && px != null) { const X2 = 2 * px - X; if (X2 - w >= L) return { X: X2, anchor: 'right' }; }
  if (anchor === 'right') return { X: clamp(X, L + w, R), anchor };
  if (anchor === 'left') return { X: clamp(X, L, R - w), anchor };
  return { X: clamp(X, L + w / 2, R - w / 2), anchor };
}
/* a word on the grass is never under a player (his note 2026-12-13: INSIDE ZONE under the right tackle and the slot):
   it slides up or down the field to the nearest spot with no chip standing on it */
/* route names already printed this frame: a word never lands on another one (his note 2026-12-14, Flood Seam: SEAM,
   DRAG WHEEL and STREAK on top of each other: "we never should have our words clipping each other through any of the plays") */
let WORDS_TAKEN = [];
function clearY(g, txt, X, Y, hYd, anchor, F) {
  g.save(); g.font = '400 100px Anton'; const w = g.measureText(txt).width * hYd / 100; g.restore();
  const x0 = anchor === 'right' ? X - w : anchor === 'center' ? X - w / 2 : X, all = F ? F.o.concat(F.d) : [];
  const hits = y => all.reduce((n, p) => n + (p[0] > x0 - 1.1 && p[0] < x0 + w + 1.1 && p[1] > y - 2.4 && p[1] < y + hYd + .9 ? 1 : 0), 0)
    + 5 * WORDS_TAKEN.filter(b => x0 < b[1] + .8 && x0 + w > b[0] - .8 && y < b[3] + .7 && y + hYd > b[2] - .7).length;
  let best = Y, bn = hits(Y);
  if (bn) for (const d of [1.2, -1.2, 2.4, -2.4, 3.6, -3.6, 4.8, -4.8, 6, -6, 7.2, -7.2, 8.4, -8.4]) { const n = hits(Y + d); if (n < bn) { bn = n; best = Y + d; if (!n) break; } }
  WORDS_TAKEN.push([x0, x0 + w, best, best + hYd]);
  return best;
}
/* the words a setup item prints beside its man (his route names), written on as his new route draws */
function setupWords(g, s) {
  ITEMS.forEach((it, i) => { if (!it.word || !it.man) return; const u = t - itemStart(i); if (u < .9) return;
    const m = s.p.men.find(q => q.k === it.man), src = it.show === 'motion' ? m && m.mot : it.show === 'man' ? (m && m.r ? [m.r[0]] : s.frames && s.frames[0] && s.p.men.indexOf(m) >= 0 ? [s.frames[0].o[s.p.men.indexOf(m)]] : null) :   /* a blocker has no route: print beside where he lines up (Mtn Return's BLOCK, 2026-12-13) */ m && m.r && itemRoute(it, m).r; if (!src) return;
    const pp = src.length > 1 ? partial(src, it.f == null ? 1 : it.f) : src, p = pp[pp.length - 1];
    const fw = fitWord(g, it.word, p[0] + (it.dx || 0), 1.7, (it.side || 1) > 0 ? 'left' : 'right', p[0], p[1] + (it.dy || 0));
    turfText(g, it.word, fw.X, clearY(g, it.word, fw.X, p[1] + (it.dy || 0), 1.7, fw.anchor, s.frames && s.frames[0]), 1.7, 1, fw.anchor, ease((u - .9) / .5)); });
}
/* the boxes on the card tick as their item plays, the playing one is marked */
let itemsKey = null;
function syncItems(tt) {
  const k = ITEMS.map((_, i) => (tt >= itemStart(i) + .15 ? 1 : 0) + (itemNow(tt) === i ? 2 : 0)).join(''); if (k === itemsKey) return;
  const lis = document.querySelectorAll('#pop .is-setup .pc-list li'); if (!lis.length) return; itemsKey = k;
  lis.forEach((li, i) => { li.classList.toggle('on', k[i] !== '0'); li.classList.toggle('now', k[i] >= '2'); });
}

/* ================= 7. THE TITLE, THE RAIL AND WHAT COMES OUT OF IT (round 4) =================
   His pick (2026-12-06): Option 3 of sk-play-ideas/INFO-IDEAS.md. Four homes for information, one job each:
     A  the card out of the rail   his words for the step (the reading); one card, it slides out of the rail
     B  turf print                 route names and a depth, flat on the field in its own cream ink; two at most
     C  the sticker at the read    one die cut sticker over the player the read is about, the trigger only; slaps
                                   on when the play freezes on the read, peels off when it runs on
     D  the marker loop            round the key defender (chips.js)
   The rail is the shared Tab Snap part (lib/nav/tabsnap.js, copied to vendor/): Home block (Network, Install), the
   play stamp, the rows in his teaching order (The Call, Setup, Reads 1 to 4, Full Play) and the Tools block (Pause,
   Film, Call Sheet). Every word in a card is his, from the play data or his transcript (Wide Zone Offense/Plays
   transcripts.txt 12:54 to 14:51), cut to fit; the sticker words are short cuts of his and wait on his yes. */
const TS = window.TabSnap;
const IC = (k, fills, lines) => `<svg class="ic ic-${k}" viewBox="0 0 32 32" aria-hidden="true"><g class="p2" transform="translate(1.1 .9)">${fills}</g><g class="p1">${lines}</g></svg>`;
Object.assign(TS.ICON, {
  ins: IC('ins', '<rect x="6" y="4" width="21" height="25" rx="2"/>', '<rect x="6" y="4" width="21" height="25" rx="2"/><path class="bn-pg" d="M11 4v25"/><path d="M3 9.5h5M3 16.5h5M3 23.5h5"/><path d="M15 11h8M15 16h8M15 21h5"/>'),
  play: IC('play', '<rect x="4" y="4" width="24" height="24" rx="2.5"/>', '<rect x="4" y="4" width="24" height="24" rx="2.5"/><circle cx="10" cy="22" r="2.2"/><path class="cl-rt" d="M10 19.5V12l10-4" pathLength="100"/><path d="m17 6 3.6 1.8-1.6 3.6"/>'),
  call: IC('call', '<circle cx="9" cy="22" r="2.4"/>', '<path d="M5 26.5h22"/><circle cx="9" cy="22" r="2.4"/><path class="cl-rt" d="M9 19.5c0-6 2-9 6-11s7-2 11-1" pathLength="100"/><path d="m22.5 4.5 3.8 2.3-2.4 3.6"/>'),
  setup: IC('setup', '<rect x="6" y="5" width="20" height="24" rx="2"/>', '<rect x="6" y="5" width="20" height="24" rx="2"/><path d="M12 5V3h8v2"/><circle cx="11" cy="23" r="1.9"/><circle cx="16" cy="23" r="1.9"/><circle cx="21" cy="23" r="1.9"/><path class="su-rt" d="M11 20.5V10M21 20.5V14l3-3.5" pathLength="100"/>'),
  full: IC('full', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><path class="fp-tri" d="M13 10.5 22 16l-9 5.5Z"/>'),
  pause: IC('pause', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><rect x="11" y="10" width="3.6" height="12" rx="1"/><rect x="17.4" y="10" width="3.6" height="12" rx="1"/>'),
  resume: IC('resume', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><path d="M13 10.5 22 16l-9 5.5Z"/>'),
  film: IC('film', '<rect x="6" y="9" width="20" height="12" rx="1"/>', '<rect x="3" y="6" width="26" height="18" rx="3"/><rect x="6" y="9" width="20" height="12" rx="1"/><path d="M14 11.5 19.5 15 14 18.5Z"/><path d="M10 28h12"/>'),
  next: IC('next', '<circle cx="16" cy="16" r="12.5"/>', '<circle cx="16" cy="16" r="12.5"/><path d="M10 16h11"/><path d="m17 11 5 5-5 5"/>'),
  sheet: IC('sheet', '<rect x="6" y="4" width="20" height="25" rx="2"/>', '<rect x="6" y="4" width="20" height="25" rx="2"/><path d="M10 10h12M10 15h12M10 20h6"/><path class="sh-tk" d="m17 22 3 3 6-7" pathLength="100"/>'),
});

/* ---------- the words: one entry per step, his phrases (data first, the transcript where the data is silent) ---------- */
let SCR, HOT, KEY, COPY, TAGS;
function setWords() {
  SCR = PLAY.screen || {};                                                          // the words for this play (src/build-data.py)
  HOT = new Set((PLAY.adjustOps || []).filter(Boolean).map(a => a.man));        // the hot routes from his setup
  KEY = SCR.key || 'e2';                                                         // the first read, red before the snap
  COPY = {
    call: { tag: 'THE CALL', title: 'When to call it', body: PLAY.whenToUse, pair: SCR.pair || '', btns: true },
    setup: { tag: 'SETUP', title: PLAY.formation, body: SCR.setup || '', list: ITEMS.map(it => it.t) },
    full: { tag: 'FULL PLAY', title: 'Snap to whistle', body: '', btns: true },
  };
  (PLAY.reads || []).forEach((r, i) => { COPY['r' + (i + 1)] = { tag: 'READ ' + (i + 1), title: r.label, body: r.text }; });
  /* the words written on the grass at the read: who they stand on and the words (short cuts of his, flagged for his yes) */
  TAGS = SCR.tags || {};
}
setWords();
/* the turf print per step: route words beside a man (a point f along his route, nudged dx dy yards), or a depth line
   {depth, x0, x1, word} with x0 x1 from the middle of the field */
function turfFor(k, s) {
  const m = id => s.p.men.find(q => q.k === id), at = (r, f) => { const p = partial(r, f); return p[p.length - 1]; };
  return ((SCR.turf || {})[k] || []).map(it => {
    if (it.depth != null) return { depth: it.depth, x0: FX + it.x0, x1: FX + it.x1, word: it.word };
    const q = m(it.man); if (!q || !q.r) return null; const p = at(q.r, it.f == null ? 1 : it.f);
    return { word: it.word, X: p[0] + (it.dx || 0), Y: p[1] + (it.dy || 0), side: it.side || 1, px: p[0] };
  }).filter(Boolean);
}

/* ---------- B: turf print, flat on the field through the camera, inked in like a stamp ---------- */
function turfText(g, txt, X, Y, hYd, a, anchor = 'center', rev = 1, brush = false) {
  const o = P(X, Y), ex = P(X + 1, Y), ey = P(X, Y + 1), k = hYd / 100;     // 100 canvas units = hYd yards
  g.save(); g.setTransform((ex[0] - o[0]) * k, (ex[1] - o[1]) * k, -(ey[0] - o[0]) * k, -(ey[1] - o[1]) * k, o[0], o[1]);
  g.font = '400 100px Anton'; g.textAlign = anchor; g.textBaseline = 'alphabetic'; g.globalAlpha = a;
  const w = g.measureText(txt).width, x0 = anchor === 'right' ? -w : anchor === 'center' ? -w / 2 : 0;
  if (rev < 1) { g.beginPath(); g.rect(x0 - 12, -130, (w + 24) * rev, 200); g.clip(); }   // written on left to right
  g.fillStyle = 'rgba(14,26,16,.5)'; g.fillText(txt, 4, 4); g.fillStyle = INK.line; g.fillText(txt, 0, 0);
  if (brush) { g.lineCap = 'round'; g.strokeStyle = 'rgba(14,26,16,.45)'; g.lineWidth = 9; g.beginPath(); g.moveTo(x0 + 4, 26); g.quadraticCurveTo(x0 + w * .5, 34, x0 + w, 22); g.stroke();
    g.strokeStyle = INK.line; g.lineWidth = 9; g.beginPath(); g.moveTo(x0, 22); g.quadraticCurveTo(x0 + w * .5, 30, x0 + w - 4, 18); g.stroke(); }
  g.restore();
}
function turfPrint(g, Sx, s, ringIdx, F) {
  const items = turfFor(Sx.k, s); if (!items.length) return;
  const t0 = Sx.k === 'setup' ? 1.5 : Sx.pre ? .2 : Math.max(.2, (s.moment || s.snap) - .4);
  let a = STATIC && !Q.get('t') ? 1 : clamp((t - t0) / .3, 0, 1);
  /* a read's words on the grass belong to the freeze (his note 2026-12-14: players ran over 15, 18 YARDS): in with the
     freeze, out as the play runs on */
  if (Sx.read != null && s.moment != null && !(STATIC && !Q.get('t'))) { const h = HOLD(Sx), u = t - s.moment; a = u < -.4 ? 0 : u > h ? 1 - clamp((u - h) / .35, 0, 1) : clamp((u + .4) / .3, 0, 1); }
  if (a <= 0) return;
  for (const it of items) {
    if (it.depth != null) {   // the depth line: a dashed cream rule across the flat side, the yards printed on it
      const p0 = P(it.x0, it.depth), p1 = P(it.x1, it.depth);
      g.save(); g.globalAlpha = .85 * a; g.setLineDash([18, 12]); g.lineWidth = 4; g.strokeStyle = 'rgba(14,26,16,.5)'; g.beginPath(); g.moveTo(p0[0] + 2, p0[1] + 3); g.lineTo(p1[0] + 2, p1[1] + 3); g.stroke();
      g.strokeStyle = INK.line; g.beginPath(); g.moveTo(p0[0], p0[1]); g.lineTo(p1[0], p1[1]); g.stroke(); g.restore();
      let bx = (it.x0 + it.x1) / 2, bn = 99; g.save(); g.font = '400 100px Anton'; const ww = g.measureText(it.word).width * 1.9 / 100; g.restore();
      for (let X = it.x0 + ww / 2; X <= it.x1 - ww / 2; X += .5) { const n = F.o.concat(F.d).filter(p => Math.abs(p[0] - X) < ww / 2 + 1.2 && p[1] > it.depth - 2.2 && p[1] < it.depth + 3.4).length; if (n < bn) { bn = n; bx = X; } }
      turfText(g, it.word, fitWord(g, it.word, bx, 1.9, 'center').X, it.depth + .5, 1.9, a);
    } else { const fw = fitWord(g, it.word, it.X, 1.7, it.side > 0 ? 'left' : 'right', it.px, it.Y); turfText(g, it.word, fw.X, clearY(g, it.word, fw.X, it.Y, 1.7, fw.anchor, F), 1.7, a, fw.anchor); }
  }
}

/* ---------- C: the read, written on the grass beside the player it is about (his note, round 5: on the ground, not a
   bubble over his head). It writes on left to right with a brush underline when the play freezes on the read and fades
   back into the grass when the play runs on. Under the plates, in the field's own cream ink, through the camera. ---------- */
function readInk(g, Sx, s, ringIdx, F) {
  const TT = tagsOf(Sx); if (!TT.length || s.moment == null) return;
  const h = HOLD(Sx), u = STATIC && !Q.get('t') ? .8 : t - s.moment; if (u < -0.02 || u > h + .35) return;
  const rev = ease(clamp(u / .5, 0, 1)), a = u > h ? 1 - clamp((u - h) / .35, 0, 1) : 1, hy = tagH(Sx);
  /* the ringed defender nearest the middle of the shot (the first ring can be off camera) */
  const off = i => { const q = P(F.d[i][0], F.d[i][1]); return Math.abs(q[0] - 1100) / 960 + Math.abs(q[1] - 560) / 540; };
  const ri = [...ringIdx].sort((p, q) => off(p) - off(q))[0], ring = ri != null ? [F.d[ri]] : [];
  const avoid = [];   /* two coaching points on one read never land on each other */
  for (const T of TT) {
    if (T.count) countInk(g, T.count, s, F, a, rev);
    const at = T.count ? countAt(T.count, s, F) : tagAt(T, s, F, ring); if (!at) continue;
    const sp = tagSpot(T, at, F, hy, avoid), Y = sp[1], x0 = sp[2] === 'left' ? sp[0] : sp[2] === 'right' ? sp[0] - sp[3] : sp[0] - sp[3] / 2;
    avoid.push([x0, x0 + sp[3], Y, Y + hy]);
    turfText(g, T.word, sp[0], Y, hy, a, sp[2], rev, true);
    if (!T.count) pointAt(g, [sp[0], Y, sp[2], sp[3]], hy, at, a * ease((u - .35) / .35));
  }
}
/* the tags of a step: one, or a list (a coaching point on our player and one on the defender it is about) */
const tagsOf = Sx => { const T = (PLAY.screen && PLAY.screen.tags || {})[Sx.k]; return !T ? [] : Array.isArray(T) ? T : [T]; };
function tagAt(T, s, F, ring) {
  if (T.on === 'ring') return ring[0] || null;
  if (T.def) { const i = defIdx(s, T.def); return i >= 0 ? F.d[i] : null; }
  const k = s.p.men.findIndex(m => m.k === T.on); return k >= 0 ? F.o[k] : null;
}
/* a coaching point points at the player it is about (his note 2026-12-14: "almost an arrow pointing at who we're talking
   about"): a short brush arrow from the edge of the words to the chip */
function pointAt(g, sp, hy, at, a) {
  if (a <= .01) return;
  const [x, y, al, w] = sp, x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2, x1 = x0 + w;
  const nx = clamp(at[0], x0 + .4, x1 - .4), ny = clamp(at[1], y - .3, y + hy + .2), L = Math.hypot(at[0] - nx, at[1] - ny); if (L < 2.2) return;
  const ux = (at[0] - nx) / L, uy = (at[1] - ny) / L, A = [nx + ux * .5, ny + uy * .5], B = [at[0] - ux * 1.25, at[1] - uy * 1.25];
  const hl = .75, h1 = [B[0] - ux * hl - uy * hl * .62, B[1] - uy * hl + ux * hl * .62], h2 = [B[0] - ux * hl + uy * hl * .62, B[1] - uy * hl - ux * hl * .62];
  const q = [A, B].map(p => P(p[0], p[1])), hq = [h1, B, h2].map(p => P(p[0], p[1]));
  g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.lineJoin = 'round';
  [['rgba(14,26,16,.5)', 7, 3, 4], [INK.line, 5, 0, 0]].forEach(([c, lw, ox, oy]) => { g.strokeStyle = c; g.lineWidth = lw;
    g.beginPath(); g.moveTo(q[0][0] + ox, q[0][1] + oy); g.lineTo(q[1][0] + ox, q[1][1] + oy); g.stroke();
    g.beginPath(); hq.forEach((p, i) => i ? g.lineTo(p[0] + ox, p[1] + oy) : g.moveTo(p[0] + ox, p[1] + oy)); g.stroke(); });
  g.restore();
}
/* a count (his note 2026-12-14 on RPO Alert Bubble: "show that we have a 3-on-2 on the outside"): a loop round our players
   with their number, a loop round theirs with theirs, and the words between them */
const countPts = (C, s, F) => ({ o: (C.o || []).map(k => { const i = s.p.men.findIndex(m => m.k === k); return i >= 0 ? F.o[i] : null; }).filter(Boolean),
  d: (C.d || []).map(n => { const i = defIdx(s, n); return i >= 0 ? F.d[i] : null; }).filter(Boolean) });
function countAt(C, s, F) { const c = countPts(C, s, F), all = c.o.concat(c.d); if (!all.length) return null;
  return [all.reduce((m, p) => m + p[0], 0) / all.length, Math.min(...all.map(p => p[1]))]; }
function countInk(g, C, s, F, a, rev) {
  const c = countPts(C, s, F);
  [[c.o, TEAM.wordInk || '#FFD100', -1], [c.d, '#F4EFE2', 1]].forEach(([pts, col, up]) => { if (!pts.length) return;
    const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), cx = (Math.min(...X) + Math.max(...X)) / 2, cy = (Math.min(...Y) + Math.max(...Y)) / 2 + .4;
    const rx = (Math.max(...X) - Math.min(...X)) / 2 + 1.9, ry = (Math.max(...Y) - Math.min(...Y)) / 2 + 1.6, n = 40, q = [];
    for (let i = 0; i <= n * rev; i++) { const th = Math.PI / 2 + i / n * Math.PI * 2; q.push(P(cx + Math.cos(th) * rx, cy + Math.sin(th) * ry)); }
    g.save(); g.globalAlpha = a; g.lineCap = 'round'; g.setLineDash([16, 10]);
    g.strokeStyle = 'rgba(14,26,16,.5)'; g.lineWidth = 7; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0] + 3, p[1] + 4) : g.moveTo(p[0] + 3, p[1] + 4)); g.stroke();
    g.strokeStyle = col; g.lineWidth = 5; g.beginPath(); q.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.stroke(); g.restore();
    /* ours counted under our loop, theirs over theirs, so the two numbers never sit between the loops */
    turfText(g, String(pts.length), cx + (up > 0 ? 0 : rx + .6), up > 0 ? cy + ry + .5 : cy - 1.6, 3.4, a * clamp(rev * 2 - 1, 0, 1), up > 0 ? 'center' : 'left'); });
}
/* where a read's words go: the patch of open grass next to the player they are about with the fewest players on it,
   inside the sidelines. Our player: his side first (the tag's side/dx/dy), then the other side, above, below. A
   defender: past him, in front, either side. (2026-12-07: with 18 plays, words were landing on chips) */
/* on a whole field shot the words print bigger so they still read */
/* on a run the camera comes in close on the blocking, so its words print smaller on the grass and read the same size on screen */
const tagH = Sx => { if (((PLAY.screen && PLAY.screen.cam) || {})[Sx.k] === 'wide') return 3.2; const s = simOf(Sx.n); return s && s.R.run && !(s.R.throws && s.R.throws.length) ? 1.5 : 2.1; };
/* free: pick the spot on football alone (no player under the words) and let the camera widen to it; a run's camera is
   built from these spots, so the words never get squeezed onto the ball carrier to stay inside a tight shot */
function tagSpot(T, at, F, hy = 2.1, avoid = [], free = false) {
  const w = T.word.length * 1.05 * hy / 2.1, all = F.o.concat(F.d);
  const hits = ([x, y, al]) => { const x0 = al === 'left' ? x : al === 'right' ? x - w : x - w / 2; let n = 0;
    for (const p of all) { if (Math.abs(p[0] - at[0]) < .3 && Math.abs(p[1] - at[1]) < .3) continue;
      if (p[0] > x0 - 1.5 && p[0] < x0 + w + 1.5 && p[1] > y - 2.9 && p[1] < y + 2.8) n++; }   /* a chip stands up the screen from his spot */
    if (x0 < SIDE_L + .8 || x0 + w > SIDE_R - .8) n += 9;
    for (const b of avoid) if (x0 < b[1] + 1 && x0 + w > b[0] - 1 && y < b[3] + .8 && y + hy > b[2] - .8) n += 9;
    /* between two clear spots, the one over the formation wins: a word hanging out past it widens the shot (Slot Option
       read 2 went sideline to sideline, his note 2026-12-14: "don't ever be zoomed out that far") */
    n += Math.min(.9, (Math.max(0, FB.x0 - x0) + Math.max(0, x0 + w - FB.x1)) / 12);
    if (free) return n;
    const a = P(x0, y), b = P(x0 + w, y + hy);   /* and inside the camera's frame, out of the face cam box (words were cut at the right edge) */
    if (Math.min(a[0], b[0]) < PX0 - 30 || Math.max(a[0], b[0]) > 1890 || Math.min(a[1], b[1]) < 40 || Math.max(a[1], b[1]) > 1050 || (Math.max(a[0], b[0]) > 1590 && Math.min(a[1], b[1]) < 210)) n += 9;
    return n; };
  let spots;
  if (T.on === 'ring' || T.def || T.count) spots = [[at[0], at[1] - 3.6, 'center'], [at[0] - 1, at[1] - 3.6, 'left'], [at[0] + 1, at[1] - 3.6, 'right'], [at[0], at[1] - 6.2, 'center'], [at[0] + 2.6, at[1] - 4.6, 'left'], [at[0] - 2.6, at[1] - 4.6, 'right'], [at[0], at[1] + 4.2, 'center'], [at[0] + 3.2, at[1] + 1.2, 'left'], [at[0] - 3.2, at[1] + 1.2, 'right'], [at[0], at[1] + 6.4, 'center'], [at[0] + 2.2, at[1] - .9, 'left'], [at[0] - 2.2, at[1] - .9, 'right'], [at[0], at[1] + 7, 'center'], [at[0], at[1] - 6, 'center'], [at[0] + 2.2, at[1] + 3.5, 'left'], [at[0] - 2.2, at[1] + 3.5, 'right']];
  else { const right = T.side === -1 || at[0] > FX + 26.65, dx = T.dx || 0, dy = T.dy || 0;
    spots = [[at[0] + (right ? -1.9 : 1.9) + dx, at[1] - 1.1 + dy, right ? 'right' : 'left'], [at[0] + (right ? 1.9 : -1.9) - dx, at[1] - 1.1 + dy, right ? 'left' : 'right'],
      [at[0], at[1] + 3.4, 'center'], [at[0], at[1] - 3.8, 'center'], [at[0], at[1] + 6.5, 'center'], [at[0] + (right ? -1.9 : 1.9), at[1] + 3.4, right ? 'right' : 'left'], [at[0] + (right ? 1.9 : -1.9), at[1] + 3.4, right ? 'left' : 'right'], [at[0], at[1] - 7, 'center']];
    /* a run: the camera is in close, so the words sit centred under or over the player and the shot stays tight */
    if (hy < 2) spots = [[at[0], at[1] - 3, 'center'], [at[0], at[1] + 3.2, 'center'], [at[0], at[1] - 5.4, 'center'], [at[0], at[1] + 5.6, 'center']].concat(spots); }
  if (hy < 2 && (T.on === 'ring' || T.def)) spots = [[at[0], at[1] - 3, 'center'], [at[0], at[1] + 3.2, 'center'], [at[0], at[1] - 5.4, 'center'], [at[0], at[1] + 5.6, 'center']].concat(spots);
  return spots.reduce((m, sp) => hits(sp) < hits(m) ? sp : m, spots[0]).concat([w]);
}

/* ---------- the rail ---------- */
let rail = null;
function railRows() {
  return ST.map(Sx => Sx.read != null
    ? { id: Sx.k, kind: 'pos', code: 'READ', n: Sx.read + 1, lead: { none: true, name: Sx.title, line: '' } }
    : Sx.k === 'call' ? { id: 'call', icon: 'call', short: 'THE CALL', word: 'The Call', sub: 'When to call it, every route' }
    : Sx.k === 'setup' ? { id: 'setup', icon: 'setup', short: 'SETUP', word: 'Setup', sub: HOT.size ? `${PLAY.formation}, ${HOT.size} hot routes` : PLAY.formation }
    : { id: 'full', icon: 'full', short: 'FULL PLAY', word: 'Full Play', sub: 'Snap to whistle' });
}
function buildRail() {
  const host = $('#railhost'); host.innerHTML = '';
  if (window.KRPaper) { stage.style.setProperty('--fibre', KRPaper.tex.FIBRE); stage.style.setProperty('--kraft-tex', KRPaper.tex.KRAFT); }
  rail = TS.create(host, { stage, still: STATIC,
    home: [{ id: 'network', icon: 'net', short: 'NETWORK', word: 'The Network', sub: 'Every area', help: 'The Network|Back to the wall: every area of the ' + I.name + '.' },
           { id: 'install', icon: 'ins', short: 'INSTALL', word: 'The Install', sub: `${SET.name}, ${OF} plays`, help: `The Install|${SET.name}: ${OF} plays, this is play ${NUM}.` }],
    area: { name: PLAY.name.toUpperCase(), slim: 'THE PLAY', icon: 'play', fact: `${SET.name}, play ${NUM} of ${OF}`, sfact: `${NUM} OF ${OF}`, rows: railRows(),
      tools: [...(EMBED ? [nextTool()] : []), { id: 'pause', icon: 'pause', short: 'PAUSE', word: 'Pause', sub: '', help: 'Pause|Stops the play where it is. Space does the same.' },
              { id: 'sheet', icon: 'sheet', short: 'SHEET', word: 'Add to call sheet', sub: '', help: 'Call sheet|Puts this play on your call sheet.' },
              { id: 'film', icon: 'film', short: 'WATCH FULL BREAKDOWN', word: 'Watch the full breakdown', sub: '', help: 'The full breakdown|The video where this play is taught, start to finish.' }] },
    colour: RAIL_INK, accent: railWash(),
    onRow: id => { const i = ST.findIndex(Sx => Sx.k === id); if (i === step) { toggleCard(); return; } go(i); },
    onTool: id => { if (id === 'next') nextPlay(); else if (id === 'pause') setPaused(!paused); else if (id === 'film') showFilm(); else addToSheet(); },
    onOut: k => { if (EMBED && GO(k === 'install' ? 'install/' + (I.sets.indexOf(SET) + 1) : '')) return; rail.toast(k === 'install' ? `Back to the Install: ${SET.name}` : 'Kings Network: not on this board'); },
    onOpen: v => $('#pop').classList.toggle('hid', v) });
  railInk();
  const nR = ST.filter(Sx => Sx.read != null).length;   // a play with more reads: the read rows get shorter so the rail still fits
  host.style.setProperty('--readH', Math.max(44, 64 - Math.max(0, nR - 4) * 9) + 'px');
}

/* ---------- A: the card out of the rail ---------- */
const popHost = () => $('#pop');
function cardHTML(Sx) {
  const C = COPY[Sx.k] || { tag: '', title: Sx.title, body: '' };
  const list = C.list ? `<ul class="pc-list">${C.list.map((l, i) => `<li data-act="item" data-i="${i}"><i class="bx"><svg viewBox="0 0 24 24"><path d="m5 12.5 4.5 4.5L19 7" pathLength="100"/></svg></i>${esc(l)}</li>`).join('')}</ul>` : '';
  const pair = C.pair ? `<div class="pc-pair"><span class="kt">PAIR</span>${esc(C.pair)}</div>` : '';
  const btns = C.btns ? `<div class="pc-btns"><button type="button" class="pb pb-film" data-act="film">${TS.ICON.film}Watch the full breakdown</button><button type="button" class="pb pb-sheet" data-act="sheet">${TS.ICON.sheet}Add to call sheet</button></div>` : '';
  return `<div class="pc-strip"><span>${esc(C.tag)}</span></div>
    <h3>${esc(C.title)}</h3>${C.body ? `<p>${esc(C.body)}</p>` : ''}${list}${pair}${btns}`;
}
let popKey = null, popOpen = false, swapT = 0;
function showCard(Sx, film) {
  const el = popHost(), sh = $('.pc-sheet', el), key = film ? 'film' : Sx.k;
  if (key === popKey && popOpen) return; const first = popKey == null || !popOpen; popKey = key; popOpen = true;
  const fill = () => { sh.innerHTML = film ? filmHTML() : cardHTML(Sx); itemsKey = null; sh.classList.toggle('is-setup', Sx.k === 'setup' && !film);
    [...sh.children].forEach((c, i) => c.style.setProperty('--i', i)); sh.querySelectorAll('.pb').forEach((b, i) => b.style.setProperty('--i', i)); placeCard(); };
  clearTimeout(swapT); el.classList.remove('in', 'swap', 'gone', 'dropping'); void el.offsetWidth;
  if (first || STATIC) { fill(); el.classList.add('in'); return; }
  el.classList.add('dropping');                                       // the old words drop away, then the new ones land
  swapT = setTimeout(() => { el.classList.remove('dropping'); fill(); void el.offsetWidth; el.classList.add('swap'); }, 130);
}
function toggleCard() {
  const el = popHost();
  if (popOpen) { clearTimeout(swapT); popOpen = false; el.classList.remove('in', 'swap', 'dropping'); void el.offsetWidth; el.classList.add('gone'); }
  else showCard(ST[step]);
}
/* the card sits beside the tab it came out of: its top follows the picked row, kept clear of the title and the bottom */
function placeCard() {
  const el = popHost(), row = rail && rail.el.querySelector('.rows .row.sel'); if (!row) return;
  const k = stage.getBoundingClientRect().width / 1920 || 1, y = (row.getBoundingClientRect().top - stage.getBoundingClientRect().top) / k;
  const H = $('.pc-sheet', el).offsetHeight || 300;
  el.style.top = clamp(Math.round(y - 34), 268, 1050 - H) + 'px';
}
function filmHTML() {
  return `<div class="pc-strip"><span>FULL BREAKDOWN</span></div><h3>${esc(PLAY.name)}</h3>
    <a class="pc-film" href="${esc(PLAY.videoUrl || '#')}" ${PLAY.videoUrl ? 'target="_blank" rel="noopener"' : 'onclick="return false"'}><span class="pf-scr"><span class="pf-t">${esc(PLAY.name)}</span>${TS.ICON.film}</span><span class="pf-l">${PLAY.videoUrl ? 'Opens the video in a new tab' : 'The breakdown video goes here when it is out'}</span></a>
    <div class="pc-btns"><button type="button" class="pb pb-back" data-act="back">Back to ${esc(ST[step].title)}</button></div>`;
}
function showFilm() { showCard(ST[step], true); }
function addToSheet() {
  const r = window.PhenomSheet ? PhenomSheet.add([ID]) : { added: [1], already: [], full: [] };
  rail.toast(window.PhenomSheet ? PhenomSheet.say(r) : 'On the call sheet');
  const b = $('.pb-sheet', popHost()); if (b && !r.full.length) { b.classList.add('done'); b.lastChild.textContent = 'On the call sheet'; } }
/* Next play (in the network): the next play of this section; after its last play, the next section's lead in (the
   install's order: formations, section 1, its plays, section 2...). The last play of the install goes back to the wall.
   From All Plays it is the next play in the install's order, on this page. */
const ORDER = I.sets.flatMap(s => s.plays);
function nextOf() {
  const k = SET.plays.indexOf(ID), si = I.sets.indexOf(SET);
  if (NESTED) { const n = ORDER[(ORDER.indexOf(ID) + 1) % ORDER.length]; return { id: n, word: 'Next play', sub: I.plays.find(p => p.id === n).name }; }
  if (k < SET.plays.length - 1) { const n = SET.plays[k + 1]; return { id: n, word: 'Next play', sub: I.plays.find(p => p.id === n).name }; }
  if (si < I.sets.length - 1) return { hash: 'install/' + (si + 2), word: 'Next section', sub: I.sets[si + 1].name };
  return { hash: '', word: 'Back to the network', sub: 'The install is done' };
}
function nextTool() { const n = nextOf(); return { id: 'next', icon: 'next', short: n.id ? 'NEXT PLAY' : n.hash ? 'NEXT SECTION' : 'NETWORK', word: n.word, sub: n.sub, help: `${n.word}|${n.sub}.` }; }
/* the install counter (install-steps.js): N OF 23 top right, back and next walk the install by the network's route */
function countMount() {
  if (!EMBED || NESTED || !window.PhenomSteps) return;
  let el = $('#count');
  if (!el) { el = document.createElement('div'); el.id = 'count';
    el.innerHTML = '<button type="button" class="ct-b" data-go="-1" aria-label="Back"><svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg></button><span></span><button type="button" class="ct-b" data-go="1" aria-label="Next"><svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg></button>';
    UI.appendChild(el); }
  PhenomSteps.mount(el, 'play/' + ID, GO);
}
function nextPlay() { const n = nextOf(); if (n.id) { if (!NESTED && GO('play/' + n.id)) return; loadPlay(n.id); } else GO(n.hash); }

let TITLE = ['a', 'b', 'c'].includes(Q.get('title')) ? Q.get('title') : 'c';
const logoAR = {};
async function buildTitle() {
  [...UI.querySelectorAll('.slot.h')].forEach(n => n.remove());
  stage.style.setProperty('--team', lifted(TEAM.primary)); stage.style.setProperty('--team2', TEAM.secondary);
  const src = 'vendor/' + TEAM.logo;
  if (!logoAR[src]) logoAR[src] = await new Promise(r => { const im = new Image(); im.onload = () => r(im.naturalWidth / im.naturalHeight || 1.4); im.onerror = () => r(1.4); im.src = src; });
  const h = document.createElement('div'); h.className = 'slot h'; h.style.cssText = 'left:196px;top:16px'; UI.appendChild(h);
  KRTitle.build(h, { kind: TITLE, team: TEAM, ink: lifted(TEAM.primary), ink2: mix(lifted(TEAM.primary), '#000', .45), logo: src, logoAR: logoAR[src],
    scheme: I.series.toUpperCase(), play: PLAY.name, set: SET.name.toUpperCase(), num: NUM, of: OF, formation: ((PLAY.libFamily ? PLAY.libFamily + ' ' : '') + PLAY.formation).toUpperCase(), still: STATIC });
}
const RAIL_INK = '#2A2622';
const railWash = () => mix(lifted(TEAM.primary), '#F6EEDC', .62);
function railInk() { const h = $('#railhost'); h.style.setProperty('--area', RAIL_INK); h.style.setProperty('--p2', railWash()); h.style.setProperty('--sel', lifted(TEAM.primary)); }

/* ================= 8. THE CLOCK AND THE BOARD BAR ================= */
function setPaused(v) { paused = v; $('#play').textContent = paused ? 'Play' : 'Pause';
  if (rail) rail.setTool('pause', { icon: paused ? 'resume' : 'pause', short: paused ? 'PLAY' : 'PAUSE' }); }
function go(i) { step = clamp(i, 0, ST.length - 1); t = 0; setPaused(STATIC); if (rail) rail.select(ST[step].k, true); showCard(ST[step]); placeCard(); boardShow(); syncBar(); }
let last = 0, last3D = -99;
function tick(now) {
  const dt = last ? Math.min(.05, (now - last) / 1000) : 0; last = now;
  if (!entFrozen) stepWorld(dt);
  parallaxStep(dt);
  const Sx = ST[step], D = dur(Sx);
  if (!paused && !STATIC && entT >= PLAY_AT) t = Math.min(D, t + dt);
  crowdStep(); boardStep(dt); ambientStep(now);
  const b = camSpring(shotAt(Sx, t, now), dt), moving = shotMoved(b); if (moving) { setShot(b, DRIVE ? 60 : 14); need3D = true; }   // the camera follows the shot, every frame while it moves
  if (needPar && now - last3D >= (now - (PAR.ptrAt || -1e9) < 1500 ? 31 : 90)) need3D = true;
  if (idleDirty && now - last3D >= 45) need3D = true;
  if (need3D && (moving || now - last3D >= 31)) { applyCam(); post.render(now / 1000); need3D = false; needPar = false; idleDirty = false; last3D = now; }   // 3D at 30 fps at most
  /* the 2D layer (players, routes, words) redraws only when what it shows changes: the step, the play clock, the play, the
     chips or the camera; once the play stops it rests (the speed check 2026-12-08), with a slow safety redraw */
  const e = camera.matrixWorld.elements, pm = camera.projectionMatrix.elements;
  const k2 = step + '|' + t + '|' + ID + '|' + DESIGN + '|' + TEAM.key + '|' + DRIVE + '|' + [e[8], e[9], e[10], e[12], e[13], e[14], pm[0], pm[5]].map(v => v.toFixed(4)).join(',');
  if (k2 !== K2D.k || chipsO !== K2D.c || now - K2D.t > 500) { render2D(); K2D.k = k2; K2D.c = chipsO; K2D.t = now; }
  const pg = (t / D).toFixed(3); if (pg !== K2D.p) { K2D.p = pg; $('#railhost').style.setProperty('--prog', pg); }
  requestAnimationFrame(tick);
}
var K2D = { k: '', c: null, t: 0, p: '' };
const BUILT = 'field: the papercraft skill (lib/papercraft: paperkit-3d makeCard with card thickness, hinge, FlapSpring, paperLights + PCSS soft shadows, PaperPost tilt shift lens; paperkit-2d printCard layers, paperSheet fibre), ' +
  'round 1 of this board (sk-play-field-r1: the field print, the team spec, the entrance and idle life), the stadium as slots in stadium-generic.js (stepped tiers, crowd rows, press box, sky, sideline wall and benches, framed board), ' +
  'pop-up stand ideas from the League Map Levi\'s pop-up (seat rows, fans, video boards); team spec: grounds-r2/photo/img/teams.json format; rail: nav-r6 Tab Snap (sk-play-r2 rail.css) in team ink; title: gameday-r3 header; routes, cone, zones, ring: sk-play-r2 (baseline route colours, QB vision cone); ' +
  'engine: the site\'s intro-field.js + offense-film.js + staging.js, unchanged.';
function syncBar() {
  document.querySelectorAll('#bar .grp button').forEach(b => b.classList.toggle('on', b.dataset.g === 'team' ? b.dataset.v === TEAM.key : b.dataset.g === 'play' ? b.dataset.v === ID : b.dataset.g === 'title' ? b.dataset.v === TITLE : b.dataset.g === 'd' ? b.dataset.v === DESIGN : +b.dataset.v === step));
  $('#play').textContent = paused ? 'Play' : 'Pause';
  $('#par').textContent = 'Parallax ' + (PAR.on ? 'on' : 'off'); $('#par').classList.toggle('on', PAR.on);
  $('#built').innerHTML = `<b>Built from:</b> title ${TITLE.toUpperCase()}: ${esc(KRTitle.BUILT[TITLE])}; players: ${esc(Chips.BUILT[DESIGN])}; chips.js. ${esc(BUILT)}`;
}
async function setTeam(key) {
  TEAM = TEAMS[key]; await buildWorld(TEAM); buildChips(); buildTitle(); railInk();
  if (STATIC) settleAll(); else { restartEntrance(); t = 0; }
  syncBar();
}
function bar() {
  const add = (gname, items) => { const host = document.querySelector(`#bar .grp[data-g="${gname}"]`); items.forEach(([v, n]) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.g = gname; b.dataset.v = v; b.textContent = n; host.appendChild(b); }); };
  add('team', TEAM_ORDER.map(k => [k, TEAMS[k].name]));
  add('play', I.plays.map(p => [p.id, p.name]));
  barSteps();
  add('title', Object.entries(KRTitle.KINDS).map(([k, n]) => [k, `${k.toUpperCase()} ${n}`]));
  document.querySelector('#bar').addEventListener('click', async e => { const b = e.target.closest('.grp button'); if (!b) return;
    if (b.dataset.g === 'play') { await loadPlay(b.dataset.v); return; }
    if (b.dataset.g === 'team') await setTeam(b.dataset.v); else if (b.dataset.g === 'title') { TITLE = b.dataset.v; await buildTitle(); } else if (b.dataset.g === 'd') { DESIGN = b.dataset.v; buildChips(); } else go(+b.dataset.v); syncBar(); });
  $('#play').onclick = () => setPaused(!paused);
  $('#replay').onclick = () => { t = 0; setPaused(false); syncBar(); };
  $('#par').onclick = () => { if (STATIC) return; PAR.on = !PAR.on; syncBar(); };
  $('#t').oninput = e => { t = (+e.target.value / 1000) * dur(ST[step]); setPaused(true); CAMV.snap = true; syncBar(); };
  addEventListener('keydown', e => { if (e.target.closest && e.target.closest('input')) return;
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { go((step + 1) % ST.length); e.preventDefault(); }
    if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { go((step - 1 + ST.length) % ST.length); e.preventDefault(); }
    if (e.key === ' ' && !(e.target.closest && e.target.closest('button,a'))) { setPaused(!paused); e.preventDefault(); } });
}
/* the step buttons on the test bar: one per step of this play */
function barSteps() { const host = document.querySelector('#bar .grp[data-g="step"]'); host.querySelectorAll('button').forEach(b => b.remove());
  ST.forEach((Sx, i) => { const b = document.createElement('button'); b.type = 'button'; b.dataset.g = 'step'; b.dataset.v = i; b.textContent = Sx.read != null ? `Read ${Sx.read + 1}` : Sx.title; host.appendChild(b); }); }
/* ANOTHER PLAY, NO RELOAD (his ask 2026-12-07): the stadium, the lights and the textures stay; only the play changes.
   The new play's sims are worked out, the players, rail, title and card are rebuilt, and the page starts on its call. */
let loading = false;
async function loadPlay(id) {
  if (id === ID || loading || !I.plays.some(p => p.id === id)) return; loading = true;
  try {
    setPlay(id); setItems(); setWords(); simBase = undefined; FB = fbOf();
    [RING_NEAR, WIDE_SHOT, LOOKS].forEach(o => { for (const k in o) delete o[k]; });
    itemsKey = null; popKey = null;
    buildChips(); if (rail) rail.destroy(); buildRail(); barSteps(); await buildTitle(); boardShow();
    const u = new URL(location.href); u.searchParams.set('play', ID); ['step', 't', 'ent'].forEach(k => u.searchParams.delete(k)); history.replaceState(null, '', u.href);
    go(0); countMount(); if (window.__field) Object.assign(window.__field, { FB, ITEMS, ST, simOf, ID });
  } finally { loading = false; }
}
function fit() { const w = innerWidth, h = innerHeight - (EMBED ? 0 : 118), k = Math.min(w / 1920, h / 1080); stage.style.transform = `scale(${k})`; }
addEventListener('resize', fit); fit();

(async function boot() {
  try { await Promise.all(['400 40px Anton', '400 40px Graduate', '700 40px Oswald', '800 30px "Barlow Condensed"', '900 40px Archivo'].map(f => document.fonts.load(f))); } catch (e) {}
  setShot(FB, 120);
  const live = !STATIC && !Q.get('t') && Q.get('ent') == null;   // a still or a frozen frame waits for the whole stadium
  await buildWorld(TEAM, live); buildChips();
  bar(); if (!BARE) { buildRail(); await buildTitle(); countMount(); }
  popHost().addEventListener('click', e => { const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'item') { t = itemStart(+b.dataset.i) + .01; setPaused(false); itemsKey = null; return; }
    if (b.dataset.act === 'film') showFilm(); else if (b.dataset.act === 'sheet') addToSheet(); else { popKey = null; showCard(ST[step]); } });
  const sq = Q.get('step'), tq = Q.get('t'), eq = Q.get('ent');
  go(sq ? Math.max(0, ST.findIndex(s => s.k === sq)) : 0);
  if (STATIC || Q.has('settled')) settleAll(); else restartEntrance();
  if (eq != null && !STATIC) { const T = +eq; for (let k = 0; k < Math.round(T * 120); k++) stepWorld(1 / 120); entFrozen = true; setPaused(true); }
  if (tq) { if (!entFrozen) settleAll(); t = tq === 'hold' ? (simOf(ST[step].n).moment || 0) + .6 : +tq; setPaused(true); entFrozen = true; }
  if (tq || STATIC) { camFrom = null; CAMV.snap = true; setShot(camSpring(shotAt(ST[step], t, 0), 0), 120); }
  if (STATIC) stage.classList.add('static');
  stage.classList.remove('loading'); syncBar(); requestAnimationFrame(tick);
  if (!STATIC && rail) { rail.el.classList.add('intro'); setTimeout(() => rail.el.classList.remove('intro'), 1600); }
  if (live) await worldDone;
  window.__field = { camera, P, FX, shotAt, tagPts, frameAt, ringNear, defAt, camSpring, CAMV, FB, looksFor, ITEMS, CS, simOf, ST, post, scene, hinges, setTeam, go, stepWorld, settleAll, PAR, parallaxStep, applyCam, loadPlay, crowdStep, get board() { return BOARD; }, get crowd() { return CROWD; }, get ambient() { return ambient; },
    view: (b, snap) => { VIEW = b; if (snap) CAMV.snap = true; },
    boardText: t => { BOARD_TXT = t; boardShow(); },
    goKey: k => go(Math.max(0, ST.findIndex(x => x.k === k))),
    snap: () => { applyCam(); post.render(performance.now() / 1000); const c = document.createElement('canvas'); c.width = 1920; c.height = 1080; const g = c.getContext('2d'); g.drawImage($('#scene'), 0, 0, 1920, 1080); g.drawImage($('#fx'), 0, 0, 1920, 1080); return c; } };
  window.__ready = true;
})().catch(e => { console.error(e); document.body.insertAdjacentHTML('beforeend', `<pre style="position:fixed;left:8px;top:8px;color:#f66;z-index:9">${esc(e.stack || e)}</pre>`); });
