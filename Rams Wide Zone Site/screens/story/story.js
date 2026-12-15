/* story.js: the Rams Story, the deep dive on the desk (copied from the Phenom Offense Site's Story, its picked option C The Desk,
   2026-12-14; options A and B were Phenom board options and are not in this copy). { dur, build(), draw(t) }: build lays the
   scene, draw(t) poses the entrance at time t (the scrubber drives it). */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), STATIC = Q.get('static') === '1';
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const V = 'c';
/* in the site (or ?yt=1) Play puts the YouTube player in the screen; the published board cannot frame YouTube, so it plays a clip */
const YT = true;   // the Rams copy is only the site screen: Play is always the YouTube player
const stage = $('#stage'), scene = $('#scene');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), prog = (t, a, d) => clamp((t - a) / d, 0, 1);
const eOut = k => 1 - Math.pow(1 - k, 3), eIO = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const backOut = (k, s = 1.4) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the video: his deep dive (Scheme Kings: Rams Wide Zone Deep Dive, 3:01, his link 2026-12-14) */
const VID = { title: 'RAMS WIDE ZONE DEEP DIVE', len: '3:01', url: 'https://youtu.be/WFCCBOgz_80', id: 'WFCCBOgz_80' };
const HELP_SCR = `The deep dive, ${VID.len}, by King Reggie.`;
const scrHTML = () => `<div class="scr" data-help="${HELP_SCR}"><img class="poster" src="vendor/poster.jpg" alt="Rams Wide Zone Deep Dive: The Wide Zone Offense, the install continues">` +
  `<video src="vendor/clip.mp4" muted loop playsinline preload="none"></video><i class="glint"></i>` +
  `<button class="play" type="button" aria-label="Play the deep dive"><b>PLAY</b><i class="glint"></i></button></div>`;

const OPT = {};

/* ================= C The Desk (sk-hp-r1 A: the ground, the team tape title, stock sheet; hp-story-r1 Curtain) ================= */
OPT.c = {
  dur: 2.3,
  build() {
    scene.innerHTML = `<div class="c-title"><span class="tp">THE STORY</span></div>
      <div class="c-sub"><b>The Rams Wide Zone.</b><i>LOS ANGELES RAMS · SEAN MCVAY · MATTHEW STAFFORD</i></div>
      <div class="pola p1" data-help="Matthew Stafford, the quarterback McVay opened the offense up with."><i class="tape"></i><img src="vendor/stafford-photo.jpg" alt="Matthew Stafford"><p>Matthew Stafford</p></div>
      <div class="c-sheet"><i class="tape"></i><i class="tape r"></i>${scrHTML()}<div class="c-cap"><div><b>${VID.title}</b><i>BY KING REGGIE</i></div><span class="stamp" data-help="The video runs ${VID.len}.">${VID.len}</span></div></div>`;
    const cu = document.createElement('div'); cu.className = 'curtain'; cu.setAttribute('aria-hidden', 'true'); $('.c-sheet .scr').insertBefore(cu, $('.c-sheet .play'));
  },
  draw(t) {
    const tk = eOut(prog(t, .1, .45)); $('.c-title').style.clipPath = `inset(-20px ${(100 - tk * 100).toFixed(1)}% -20px -20px)`;
    const sb = eOut(prog(t, .3, .4)); $('.c-sub').style.opacity = sb.toFixed(3); $('.c-sub').style.transform = `translateY(${(-16 * (1 - sb)).toFixed(1)}px)`;
    const k = eOut(prog(t, 0, .6)), sh = $('.c-sheet');
    sh.style.transform = `translateY(${(-90 * (1 - k)).toFixed(1)}px) rotate(${(-2.4 * (1 - k)).toFixed(3)}deg)`; sh.style.opacity = Math.min(1, k * 2).toFixed(3);
    $$('.pola').forEach((po, i) => { const a = .35 + i * .22, pk = backOut(prog(t, a, .55), 1.3);
      po.style.transform = `translateY(${(-120 * (1 - pk)).toFixed(1)}px) rotate(${((i ? 9 : -8) * (1 - pk)).toFixed(2)}deg)`; po.style.opacity = Math.min(1, prog(t, a, .2)).toFixed(3); });
    const sk = backOut(prog(t, 1.85, .35), 1.8), st = $('.stamp');   // the stamp comes down once the screen is clear
    st.style.transform = `rotate(-7deg) scale(${(1.6 - .6 * sk).toFixed(4)})`; st.style.opacity = prog(t, 1.85, .1).toFixed(3);
    const ck = eIO(prog(t, .95, .85)); $('.curtain').style.transform = `translateX(${(108 * ck).toFixed(2)}%) scaleX(${(1 - .7 * ck).toFixed(4)})`;
    $('.play').style.setProperty('--pk', backOut(prog(t, 1.6, .45), 1.6).toFixed(4));
  },
  alive() {},
};

/* ================= shared: play, glints, help, the clock ================= */
const O = OPT[V];
stage.className = 'v-' + V;
function wirePlay() {
  const scr = $('.scr'), vid = $('video', scr), kt = $('.a-kt');
  const go = on => {
    scr.classList.toggle('playing', on);
    if (YT) { if (on && !$('iframe', scr)) { const f = document.createElement('iframe');
        f.src = `https://www.youtube-nocookie.com/embed/${VID.id}?autoplay=1&rel=0&modestbranding=1&playsinline=1`;
        f.title = 'Rams Wide Zone Deep Dive'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
        f.className = 'yt'; scr.appendChild(f); } }
    else if (on) { vid.preload = 'auto'; vid.play().catch(() => {}); } else vid.pause();
    if (kt) kt.classList.toggle('away', on);
  };
  $('.play', scr).onclick = e => { e.stopPropagation(); go(true); };
  scr.onclick = () => { if (!YT && scr.classList.contains('playing')) go(false); };
}
let nextGlint = performance.now() + 2600;
function glint(now) {   // a sweep across the glass at its own random gaps (never uniform)
  if (STATIC || RM || now < nextGlint) return;
  nextGlint = now + 4200 + Math.random() * 5200;
  const gs = $$('.glint'); if (!gs.length || T < O.dur || $('.scr.playing')) return; const g = gs[Math.floor(Math.random() * gs.length)];
  g.animate([{ transform: 'translateX(-140%) skewX(-12deg)' }, { transform: 'translateX(560%) skewX(-12deg)' }], { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.4,0,.2,1)' });
}

/* help: opens only after the pointer rests 1 s on the item, closes when it leaves */
const help = $('#help'); let hT = 0, hEl = null, hx = 0, hy = 0;
addEventListener('pointermove', e => { hx = e.clientX; hy = e.clientY; });
document.addEventListener('pointerover', e => {
  const el = e.target.closest('[data-help]'); if (el === hEl) return;
  clearTimeout(hT); help.hidden = true; hEl = el; if (!el) return;
  hT = setTimeout(() => { help.textContent = el.dataset.help; help.hidden = false;
    const r = help.getBoundingClientRect(); help.style.left = Math.min(innerWidth - r.width - 12, hx + 16) + 'px'; help.style.top = Math.min(innerHeight - r.height - 12, hy + 18) + 'px'; }, 1000);
});
document.addEventListener('pointerout', e => { if (hEl && !hEl.contains(e.relatedTarget)) { clearTimeout(hT); help.hidden = true; hEl = null; } });

function fit() {
  const bh = $('#bar').offsetHeight, w = innerWidth, h = innerHeight - bh, s = Math.min(w / 1920, h / 1080);
  $('#wrap').style.bottom = bh + 'px';
  stage.style.transform = `translate(${((w - 1920 * s) / 2).toFixed(1)}px,${((h - 1080 * s) / 2).toFixed(1)}px) scale(${s.toFixed(5)})`;
}
addEventListener('resize', fit);
/* Back: in the site it returns to the TV wall (the Drives pattern) */
$('#back').onclick = () => { if (NETW) NETW.location.hash = ''; };

/* the kraft tape tooth, drawn once to a PNG (an SVG noise tile exports black through html-to-image) */
function kraft() {
  const c = document.createElement('canvas'); c.width = c.height = 120; const x = c.getContext('2d'), im = x.createImageData(120, 120);
  for (let i = 0; i < im.data.length; i += 4) { const v = 100 + Math.random() * 120; im.data[i] = im.data[i + 1] = im.data[i + 2] = v; im.data[i + 3] = 46; }
  x.putImageData(im, 0, 0); stage.style.setProperty('--kraft-png', `url(${c.toDataURL()})`);
}

/* the clock and the scrubber */
let T = STATIC ? O.dur : clamp(+(Q.get('t') || 0), 0, O.dur), playing = !STATIC && !Q.get('t'), last = performance.now();
const sc = $('#sc'), pp = $('#pp'), tc = $('#tc');
sc.max = O.dur;
const ui = () => { sc.value = T; tc.textContent = T.toFixed(1) + ' s'; pp.innerHTML = playing ? '&#10073;&#10073;' : '&#9654;'; };
pp.onclick = () => { if (!playing && T >= O.dur - .001) T = 0; playing = !playing; last = performance.now(); ui(); };
sc.oninput = () => { playing = false; T = +sc.value; O.draw(T); ui(); };
function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  if (playing) { T += dt; if (T >= O.dur) { T = O.dur; playing = false; } O.draw(T); ui(); }
  if (!STATIC) { O.alive(now); glint(now); }
  requestAnimationFrame(frame);
}

/* the board bar */
const BUILT = 'The Desk, the Phenom Story\u2019s picked option C in Rams colours: the Rams desk ground from History & Personnel, the title on team tape, the cream line under it, the screen on a stock sheet held with kraft tape, a Rams blue curtain pulled off the screen, the rubber stamp with the length, and his Matthew Stafford polaroid';
$('#built').innerHTML = `<b>Built from:</b> ${BUILT}. Shared: the H&amp;P and Drives frame (taped BACK, help after 1 second), the poster is his own frame from the video (its YouTube thumbnail), the face cam box top right stays empty. The board plays a clip of his footage in the screen; in the site the screen is the YouTube player for ${VID.url}.`;

$('#dl').onclick = async () => {
  const btn = $('#dl'); btn.textContent = 'Saving...';
  try {
    if (window._fontCSS == null) {   // the Google fonts go in by hand (html-to-image cannot read a cross site sheet)
      try { const link = $('link[href*="fonts.googleapis.com/css2"]'), css = await (await fetch(link.href)).text();
        const blocks = css.split('/* ').filter(b => b.startsWith('latin */')).map(b => b.slice(9));
        window._fontCSS = (await Promise.all(blocks.map(async b => { const m = b.match(/url\((https:[^)]+)\)/); if (!m) return b;
          const blob = await (await fetch(m[1])).blob(); const du = await new Promise(r => { const fr = new FileReader(); fr.onload = () => r(fr.result); fr.readAsDataURL(blob); });
          return b.replace(m[1], du); }))).join('\n');
      } catch (e) { window._fontCSS = ''; }
    }
    stage.classList.add('snapping');
    const cv = await htmlToImage.toCanvas(stage, { width: 1920, height: 1080, pixelRatio: 1, style: { transform: 'none' }, fontEmbedCSS: window._fontCSS || undefined, filter: n => n.tagName !== 'VIDEO' && n.tagName !== 'IFRAME' }).finally(() => stage.classList.remove('snapping'));
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')), NAME = 'rams-story.png';
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  } finally { btn.textContent = 'Download PNG'; }
};

(async function boot() {
  await Promise.all(['400 100px Anton', '800 40px "Barlow Condensed"', '500 40px Barlow', '400 40px "Permanent Marker"'].map(f => document.fonts.load(f).catch(() => {})));
  kraft(); O.build(); wirePlay(); fit(); O.draw(T); ui();
  requestAnimationFrame(frame);
})();
}
