/* story.js: Story round 1, the deep dive three ways. Each option is { dur, build(), draw(t) }: build lays the scene,
   draw(t) poses the entrance at time t (the scrubber drives it), alive(now) keeps the world moving at rest. */
{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const Q = new URLSearchParams(location.search), STATIC = Q.get('static') === '1';
const NETW = (() => { let w = window; try { while (w !== w.parent) { w = w.parent; if (w.__net) return w; } } catch (e) {} return null; })();   // the network's own window, never the page around it (on Squarespace window.top is Squarespace, 2026-12-13)
const EMBED = Q.get('embed') === '1'; if (EMBED) document.documentElement.classList.add('embed');
const V = /^[abc]$/.test(Q.get('v')) ? Q.get('v') : EMBED ? 'c' : 'a';
/* in the site (or ?yt=1) Play puts the YouTube player in the screen; the published board cannot frame YouTube, so it plays a clip */
const YT = EMBED || Q.get('yt') === '1';
const stage = $('#stage'), scene = $('#scene');
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), prog = (t, a, d) => clamp((t - a) / d, 0, 1);
const eOut = k => 1 - Math.pow(1 - k, 3), eIO = k => k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
const backOut = (k, s = 1.4) => 1 + (s + 1) * Math.pow(k - 1, 3) + s * Math.pow(k - 1, 2);
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* the video: his deep dive (YouTube Studio: MSU Phenom Deep Dive, 2:40) */
const VID = { title: 'MSU PHENOM DEEP DIVE', len: '2:40', url: 'https://youtu.be/ut3el7ZR0AI', id: 'ut3el7ZR0AI' };
const HELP_SCR = YT ? `The deep dive, ${VID.len}, by King Reggie.` : `The deep dive, ${VID.len}. In the site this screen is the YouTube player; on this board the button plays a clip of the footage.`;
const scrHTML = () => `<div class="scr" data-help="${HELP_SCR}"><img class="poster" src="vendor/poster.jpg" alt="MSU Phenom Deep Dive: Kamario Taylor on RPO Read Bubble">` +
  `<video src="vendor/clip.mp4" muted loop playsinline preload="none"></video><i class="glint"></i>` +
  `<button class="play" type="button" aria-label="Play the deep dive"><b>PLAY</b><i class="glint"></i></button></div>`;

/* ================= A The Big Screen ================= */
const STARS = Array.from({ length: 240 }, (_, i) => ({ x: Math.random() * 1920, y: Math.random() * 760, r: .6 + Math.random() * 1.8, p: Math.random() * 6.3, s: .4 + Math.random() * 1.6 }));
function sky(now) {
  const c = $('#sky').getContext('2d'); c.clearRect(0, 0, 1920, 1080);
  for (const s of STARS) { c.globalAlpha = .35 + .65 * (.5 + .5 * Math.sin(now / 1000 * s.s + s.p)); c.fillStyle = '#fff'; c.beginPath(); c.arc(s.x, s.y, s.r, 0, 7); c.fill(); }
  c.globalAlpha = 1;
}
const OPT = {};
OPT.a = {
  dur: 2.6,
  build() {
    scene.innerHTML = `<div class="a-floor"></div>${[260, 960, 1460].map((x, i) => `<div class="a-beam" style="left:${x}px;opacity:${[.8, .45, .7][i]}"></div>`).join('')}
      <div class="a-tv">${scrHTML()}</div>
      <div class="a-nb" data-help="The name bar from the TV wall, always moving: the area, the video, its length.">
        <div class="ic"></div><div class="tx"><span class="k">THE STORY</span><span class="t">${VID.title}</span></div><span class="tm">${VID.len}</span><i class="sheen"></i></div>
      <img class="a-kt" src="vendor/kt.png" alt="Kamario Taylor" data-help="Kamario Taylor lifted out beside the screen. He steps aside when the video plays.">`;
  },
  draw(t) {
    // the Story TV leaves its place on the wall (glass centre about 275, 500, 470 wide) and fills the middle
    const tv = $('.a-tv'), k = eOut(prog(t, 0, .95)), s0 = 470 / 1080;
    tv.style.transform = `translate(${((275 - 1040) * (1 - k)).toFixed(1)}px,${((500 - 462) * (1 - k)).toFixed(1)}px) scale(${(s0 + (1 - s0) * k).toFixed(4)})`;
    const kn = eOut(prog(t, 1.0, .55)); $('.a-nb').style.clipPath = `inset(0 ${(100 - kn * 100).toFixed(1)}% 0 0)`;
    const kt = $('.a-kt'), kk = prog(t, 1.3, .8), ke = backOut(kk, 1.2);
    if (!kt.classList.contains('away')) {
      kt.style.opacity = Math.min(1, kk * 3).toFixed(3);
      kt.style.transform = `translateY(${(140 * (1 - ke)).toFixed(1)}px) scale(${(.92 + .08 * ke).toFixed(4)})`;
      kt.style.filter = `drop-shadow(${(18 * kk).toFixed(1)}px ${(24 * kk).toFixed(1)}px ${(22 * kk).toFixed(1)}px rgb(0 0 0/.55)) brightness(${(.4 + .6 * eOut(kk)).toFixed(3)})`;
    }
    $('.play').style.setProperty('--pk', backOut(prog(t, 1.9, .45), 1.6).toFixed(4));
  },
  alive(now) { sky(now); const sh = $('.a-nb .sheen'); if (sh) sh.style.transform = `translateX(${((now / 1000 * 300) % 1500 - 220).toFixed(1)}px)`; },
};

/* ================= B Through the Word (hp-spot-r1 Word: die cut letters in real 3D, doors, the break through) ================= */
OPT.b = {
  dur: 2.9,
  build() {
    scene.innerHTML = `<div class="b-floor"></div><div class="b-world"><div class="b-w"></div></div>
      <div class="fold" data-help="The title on the Fold (hp-type-r1), the coloured one: the video and its length."><div class="f1">THE STORY</div><div class="f2"><b>${VID.title}</b><i>${VID.len} · KING REGGIE</i></div></div>`;
    const w = $('.b-w'), word = 'PHENOM', track = 16;
    const cx = document.createElement('canvas').getContext('2d'); cx.font = '400 100px Anton';
    const ws = [...word].map(ch => cx.measureText(ch).width / 100), asc = cx.measureText('H').actualBoundingBoxAscent / 100;
    const em = Math.min(620, (1600 - track * (word.length - 1)) / ws.reduce((a, b) => a + b, 0));
    const base = 900, capH = em * asc;
    cx.font = `400 ${em.toFixed(1)}px Anton`; const fm = cx.measureText('H'), FA = fm.fontBoundingBoxAscent, FD = fm.fontBoundingBoxDescent;
    const LH = capH + 16, BL = (LH - (FA + FD)) / 2 + FA, spanTop = (LH - 8) - BL;
    const total = ws.reduce((a, b) => a + b * em, 0) + track * (word.length - 1);
    let lx = 960 - total / 2;
    this.LT = [...word].map((ch, i) => {
      const el = document.createElement('div'); el.className = 'ltr'; el.setAttribute('aria-hidden', 'true');
      const sp = `font-size:${em.toFixed(1)}px;line-height:${LH.toFixed(1)}px;height:${LH.toFixed(1)}px;top:${spanTop.toFixed(1)}px`;
      el.innerHTML = Array.from({ length: 7 }, (_, j) => `<span class="side${j > 4 ? ' lt' : ''}" data-audit-ignore style="${sp};transform:translateZ(${-14 + j * 2}px)">${ch}</span>`).join('') + `<span class="face" style="${sp}">${ch}</span>`;
      const lw = ws[i] * em;
      el.style.cssText = `left:${lx.toFixed(1)}px;top:${(base - LH + 8).toFixed(1)}px;width:${lw.toFixed(1)}px;height:${LH.toFixed(1)}px`;
      w.appendChild(el); const o = { el, x: lx + lw / 2, w: lw }; lx += lw + track; return o;
    });
    const sc = document.createElement('div'); sc.className = 'b-scr'; sc.innerHTML = scrHTML(); w.appendChild(sc);
    $('.b-world').setAttribute('role', 'img'); $('.b-world').setAttribute('aria-label', word);
  },
  draw(t) {
    const GAP = 2.5;   // between E and N: the middle of PHENOM
    const ik = prog(t, 1.2, .6), ie = backOut(ik, 1.5), ib = eOut(ik);
    this.LT.forEach((l, i) => {
      const k = prog(t, .05 + i * .07, .7), e = backOut(k, 1.1), d = i - GAP;
      let door = '';
      if (d === -.5) door = ` translateX(${(-l.w / 2).toFixed(1)}px) rotateY(${(48 * ie).toFixed(2)}deg) translateX(${(l.w / 2).toFixed(1)}px)`;
      else if (d === .5) door = ` translateX(${(l.w / 2).toFixed(1)}px) rotateY(${(-48 * ie).toFixed(2)}deg) translateX(${(-l.w / 2).toFixed(1)}px)`;
      else door = ` translateX(${(Math.sign(d) * 30 / Math.abs(d) * ib).toFixed(1)}px)`;
      l.el.style.opacity = Math.min(1, k * 3).toFixed(3);
      l.el.style.transform = `translateY(${(180 * (1 - e)).toFixed(1)}px) rotateX(${(-40 * (1 - e)).toFixed(2)}deg)${door}`;
    });
    // the screen comes up from behind the word through the open doors and lands over it
    const sk = prog(t, 1.25, .9), se = backOut(sk, 1.15), sc = $('.b-scr');
    sc.style.opacity = Math.min(1, sk * 4).toFixed(3);
    sc.style.transform = `translateY(${(260 * (1 - eOut(sk))).toFixed(1)}px) translateZ(${(-900 + 1060 * se).toFixed(1)}px)`;
    const f1 = prog(t, 1.9, .3), f2 = backOut(prog(t, 2.1, .6), 1.3);
    $('.fold .f1').style.clipPath = `inset(0 ${(100 - eOut(f1) * 100).toFixed(1)}% 0 0)`;
    $('.fold .f2').style.transform = `rotateY(${(-100 * (1 - f2)).toFixed(2)}deg)`;
    $('.fold .f2').style.opacity = prog(t, 2.1, .1).toFixed(3);
    $('.play').style.setProperty('--pk', backOut(prog(t, 2.35, .45), 1.6).toFixed(4));
  },
  alive(now) {   // the word breathes: a slow sway, never still
    if (STATIC || RM) return; const w = $('.b-w'); if (!w) return;
    w.style.transform = `rotateX(${(-3 + Math.sin(now / 2300) * .8).toFixed(3)}deg) rotateY(${(Math.sin(now / 3100) * 1.6).toFixed(3)}deg)`;
  },
};

/* ================= C The Desk (sk-hp-r1 A: the ground, the team tape title, stock sheet; hp-story-r1 Curtain) ================= */
OPT.c = {
  dur: 2.3,
  build() {
    scene.innerHTML = `<div class="c-title"><span class="tp">THE STORY</span></div>
      <div class="c-sub"><b>The Phenom Offense.</b><i>MISSISSIPPI STATE · JEFF LEBBY · KAMARIO TAYLOR</i></div>
      <div class="pola p1" data-help="Kamario Taylor, the quarterback the offense was built around."><i class="tape"></i><img src="vendor/kt-photo.jpg" alt="Kamario Taylor"><p>Kamario Taylor</p></div>
      <div class="pola p2" data-help="Jeff Lebby, the head coach who brought the offense to Mississippi State."><i class="tape"></i><img src="vendor/lebby-photo.jpg" alt="Jeff Lebby"><p>Jeff Lebby</p></div>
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
        f.title = 'MSU Phenom Deep Dive'; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true;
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
const BUILT = {
  a: 'A The Big Screen. The TV network’s own set (sk-rotunda-r3: the flat screen and the animated name bar along the bottom) grown to full size: the Story TV leaves its place on the wall and fills the middle. Ground: the wall’s sky (sk-sky-r1 stars and beams) with the maroon floor glow. Hero: Kamario Taylor lifted out beside the screen (hp-spot-r1 Lift out, his cut-out from the deep dive kit); he steps aside when the video plays',
  b: 'B Through the Word. hp-spot-r1 Through the word: PHENOM as die cut letters in real 3D (the stacked sides), the two middle letters swing open like doors and the screen breaks through and lands over the word (your note: sit over it, never stuck between letters). Ground: the team table in maroon with a floor. Title: hp-type-r1 Fold, the coloured one, unfolding under the word',
  c: 'C The Desk. sk-hp-r1 A The Desk carried over so Story and History & Personnel feel like one room: the desk ground, the title on team tape, the cream line under it, the screen on a stock sheet held with kraft tape. Hero: hp-story-r1 Curtain, a maroon cloth pulled off the screen. Beside it the sk-hp-r1 C polaroids: the quarterback, Kamario Taylor, and the coach, Jeff Lebby (the press conference still from the deep dive kit). Improvement pass: PLAY is a die cut vinyl sticker, the length a rubber stamp that comes down once the screen is clear, the byline in team ink, the curtain without the theatre fringe',
}[V];
$('#built').innerHTML = `<b>Built from:</b> ${BUILT}. Shared: the H&amp;P and Drives frame (taped BACK, help after 1 second), the poster is his own frame from the video (its YouTube thumbnail), the face cam box top right stays empty. The board plays a clip of his footage in the screen; in the site the screen is the YouTube player for ${VID.url}.`;
$$('.opts [data-v]').forEach(b => { b.classList.toggle('on', b.dataset.v === V); b.onclick = () => { const q = new URLSearchParams(location.search); q.set('v', b.dataset.v); q.delete('t'); location.search = q; }; });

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
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')), NAME = `story-r1-${V}.png`;
    const dls = window.claude && await window.claude.use('downloads').catch(() => null);
    if (dls) await dls.save({ filename: NAME, data: blob }).catch(() => {}); else { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = NAME; a.click(); }
  } finally { btn.textContent = 'Download PNG'; }
};

(async function boot() {
  await Promise.all(['400 100px Anton', '800 40px "Barlow Condensed"', '500 40px Barlow', '400 40px "Permanent Marker"'].map(f => document.fonts.load(f).catch(() => {})));
  kraft(); O.build(); wirePlay(); fit(); O.draw(T); ui();
  if (V === 'a') sky(STATIC ? 0 : performance.now());
  if (V === 'a' && STATIC) { const sh = $('.a-nb .sheen'); if (sh) sh.style.transform = 'translateX(620px)'; }
  requestAnimationFrame(frame);
})();
}
