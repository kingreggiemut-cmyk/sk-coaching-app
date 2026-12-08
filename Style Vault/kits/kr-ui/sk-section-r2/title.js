/* title.js: the play screen title, round 6 (his note 2026-12-06: drop THE PLAY 2 OF 4 from the rail, put that part
   in the title, and redesign the title so it looks really good; three options from the Style Vault).
   Every option carries the same words: the team, the scheme (The Wide Zone Offense), the play name, the set and where
   the play sits in it (Base Offense, play 2 of 4), and the formation.

     A  Game ticket      Vault: Tear Ticket (paper-r1/ticket.js) and Matchup VS B, Game ticket (gameday-r6/parts/vs-b.js):
                         cream card stock ticket, notches and a perforation, the stub carries PLAY 2 OF 4. Deals in like
                         paper (4 percent overshoot), the stub number stamps a beat later.
     B  Felt pennant     Vault: Felt pennants (lib/pennant.js, the real generator, classic style, team logo and word) and
                         the kraft tape name strip (gameday-r3 panel). The pennant swings in from its pins on a damped
                         spring; the play name is set in varsity felt letters; the scheme and the set ride two tape strips.
     C  Sticker sheet    Vault: The sticker (lib/sticker.js, die cut vinyl logo) and Kisscut sticker sheet (paper-r1/kisscut.js):
                         the logo, the play name on one long vinyl strip and two small stickers slap on one after another.

   KRTitle.build(host, d) -> element. d = { kind, team, ink, logo, scheme, play, set, num, of, formation, still } */
(function (root) {
  'use strict';
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  const INK = '#221c16', SOFT = '#62574a';
  function css() {
    if (document.getElementById('tt-css')) return;
    const s = document.createElement('style'); s.id = 'tt-css';
    s.textContent = `
.tt{position:absolute;left:0;top:0;pointer-events:none;color:${INK}}
.tt *{box-sizing:border-box}
/* ---------- A: the game ticket ---------- */
.tt-a{width:800px;height:222px;filter:drop-shadow(1px 2px 1px rgb(70 52 30/.38)) drop-shadow(6px 12px 14px rgb(20 12 4/.38));transform:rotate(-1.2deg);transform-origin:20% 50%}
.tt-a .tk{position:absolute;inset:0;clip-path:var(--clip);background:radial-gradient(120% 140% at 15% 0%,#fffaf0,#f3ecdd 55%,#e9dec7),var(--fibre,none);background-size:auto,200px;background-blend-mode:multiply}
.tt-a .band{position:absolute;left:0;top:0;bottom:0;width:16px;background:var(--ink)}
.tt-a .perf{position:absolute;left:613px;top:22px;bottom:22px;width:6px;background:radial-gradient(circle,rgb(60 46 30/.55) 2.4px,transparent 2.9px) 0 0/6px 13px repeat-y}
.tt-a .body{position:absolute;left:38px;top:18px;width:560px}
.tt-a .k{display:flex;align-items:center;gap:12px;font:800 28px/1 var(--kr-font-label,"Barlow Condensed");letter-spacing:.1em;color:${SOFT};white-space:nowrap}
.tt-a .k img{height:38px;width:auto}
.tt-a .nm{margin-top:14px;font:400 80px/1 Anton,sans-serif;text-transform:uppercase;color:var(--ink);white-space:nowrap;letter-spacing:.005em}
.tt-a .ln{margin-top:16px;padding-top:8px;border-top:2px solid rgb(34 28 22/.25);font:700 28px/1 var(--kr-font-label,"Barlow Condensed");letter-spacing:.05em;text-transform:uppercase;white-space:nowrap}
.tt-a .ln span{color:${SOFT}}
.tt-a .stub{position:absolute;left:622px;top:0;width:178px;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}
.tt-a .stub b{font:800 28px/1 var(--kr-font-label,"Barlow Condensed");letter-spacing:.16em;color:${SOFT}}
.tt-a .stub .no{font:400 96px/.95 Anton,sans-serif;color:var(--ink)}
.tt-a .stub i{font:800 28px/1 var(--kr-font-label,"Barlow Condensed");font-style:normal;letter-spacing:.12em}
.tt-a .tape{position:absolute;right:-26px;top:-14px;width:104px;height:30px;transform:rotate(22deg);background:var(--kraft-tex,none),var(--kr-kraft,#c9a77a);opacity:.95;box-shadow:1px 2px 2px rgb(30 20 10/.25)}
.tt-a.go{animation:tt-deal .62s both cubic-bezier(.2,.8,.3,1)}
.tt-a.go .stub .no{animation:tt-stamp .32s .5s both cubic-bezier(.3,1.5,.5,1)}
.tt-a.go .tape{animation:tt-slap .28s .66s both cubic-bezier(.3,1.5,.5,1)}
@keyframes tt-deal{0%{opacity:0;transform:translate(-40px,-120px) rotate(-9deg)}70%{opacity:1;transform:translate(3px,5px) rotate(-.6deg)}100%{transform:rotate(-1.2deg)}}
@keyframes tt-stamp{0%{opacity:0;transform:scale(1.6) rotate(-8deg)}100%{opacity:1;transform:none}}
@keyframes tt-slap{0%{opacity:0;transform:rotate(40deg) scale(1.4)}100%{opacity:.95;transform:rotate(22deg)}}
/* ---------- B: the felt pennant and varsity letters ---------- */
.tt-b{width:1120px;height:236px}
.tt-b .pn{position:absolute;left:-6px;top:22px;transform-origin:14px 50%;filter:drop-shadow(3px 7px 6px rgb(20 12 4/.45))}
.tt-b .pn svg{display:block;overflow:visible}
.tt-b .side{position:absolute;left:372px;top:6px}
.tt-b .strip{display:inline-block;padding:8px 18px 6px;background:var(--kraft-tex,none),var(--kr-kraft,#c9a77a);font:800 28px/1 var(--kr-font-label,"Barlow Condensed");letter-spacing:.1em;color:#241d17;transform:rotate(-1.5deg);
  clip-path:polygon(0 8%,3% 0,97% 5%,100% 0,99% 50%,100% 100%,96% 94%,4% 100%,0 92%,1% 50%);filter:drop-shadow(1px 2px 1px rgb(20 10 4/.35))}
.tt-b .var{display:block;margin:16px 0 10px;font:400 92px/1 Anton,sans-serif;text-transform:uppercase;white-space:nowrap;letter-spacing:.01em;color:var(--ink);
  filter:drop-shadow(0 4px 0 var(--ink2)) drop-shadow(3px 8px 6px rgb(10 6 2/.45))}
.tt-b .var span{display:inline-block;-webkit-text-stroke:12px #F6EFDF;paint-order:stroke fill;letter-spacing:.03em}
.tt-b .strip.s2{background:#F6EFDF;color:var(--ink);transform:rotate(1deg);margin-left:12px}
.tt-b.go .pn{animation:tt-swing 1.1s both}
.tt-b.go .strip{animation:tt-slap2 .3s calc(.25s + var(--i,0) * .5s) both cubic-bezier(.3,1.5,.5,1)}
.tt-b.go .var span{animation:tt-letter .32s calc(.4s + var(--j) * .035s) both cubic-bezier(.3,1.5,.5,1)}
@keyframes tt-swing{0%{opacity:0;transform:rotate(58deg)}12%{opacity:1}45%{transform:rotate(-11deg)}68%{transform:rotate(4deg)}85%{transform:rotate(-1.5deg)}100%{transform:rotate(0)}}
@keyframes tt-slap2{0%{opacity:0;transform:translateY(-14px) rotate(-7deg) scale(1.3)}100%{opacity:1}}
@keyframes tt-letter{0%{opacity:0;transform:translateY(-24px) scale(1.3)}100%{opacity:1;transform:none}}
/* ---------- C, round 7 (his pick, then his note): ONE main sticker (the logo and the play name on one die cut vinyl
   pill), smaller and quieter; the scheme, the set and the place in the set are little accent stickers stuck on its
   edges, telling you more about it. ---------- */
.tt-c{width:900px;height:150px}
.tt-c .main{position:absolute;left:4px;top:30px;display:flex;align-items:center;gap:14px;padding:7px 26px 7px 7px;border-radius:48px;
  background:linear-gradient(165deg,rgb(255 255 255/.2),rgb(255 255 255/0) 42%,rgb(0 0 0/.14)),var(--ink);
  box-shadow:0 0 0 7px #FBF8F1,2px 5px 0 7px rgb(0 0 0/.14),5px 12px 14px 5px rgb(10 6 2/.38);transform:rotate(-1.2deg);transform-origin:10% 50%}
.tt-c .disc{flex:none;width:72px;height:72px;border-radius:50%;background:radial-gradient(circle at 35% 30%,#fffdf6,#f1e9d6);display:grid;place-items:center;box-shadow:inset 0 0 0 2px rgb(0 0 0/.08)}
.tt-c .disc img{max-width:56px;max-height:46px}
.tt-c .nm{font:400 56px/1 Anton,sans-serif;text-transform:uppercase;white-space:nowrap;color:#FBF6EA;letter-spacing:.01em;padding-top:2px}
.tt-c .ac{position:absolute;padding:3px 11px 2px;border-radius:7px;font:800 28px/1 var(--kr-font-label,"Barlow Condensed");letter-spacing:.06em;text-transform:uppercase;white-space:nowrap;
  box-shadow:0 0 0 5px #FBF8F1,2px 4px 6px 3px rgb(10 6 2/.3);z-index:2}
.tt-c .ac.a1{left:92px;top:-8px;background:#F6EFDF;color:var(--ink);transform:rotate(-3deg)}
.tt-c .ac.a2{top:112px;background:#2A2D31;color:#F6F2E8;transform:rotate(2deg)}
.tt-c .ac.a3{top:110px;background:var(--kraft-tex,none),var(--kr-kraft,#c9a77a);color:#241d17;transform:rotate(-2deg)}
.tt-c.go .main{animation:tt-stk .32s .1s both cubic-bezier(.3,1.6,.5,1)}
.tt-c.go .ac{animation:tt-acc .26s calc(.42s + var(--i,0) * .12s) both cubic-bezier(.3,1.7,.5,1)}
@keyframes tt-stk{0%{opacity:0;scale:1.35}60%{opacity:1;scale:.97}100%{scale:1}}
@keyframes tt-acc{0%{opacity:0;scale:1.6;translate:0 -10px}100%{opacity:1;scale:1;translate:0 0}}
.tt.still,.tt.still *{animation:none!important}
@media (prefers-reduced-motion:reduce){.tt,.tt *{animation:none!important}}
`;
    document.head.appendChild(s);
  }
  /* the ticket outline: rounded corners, a half round notch top and bottom at the perforation */
  function ticketClip(W, H, PX, NR, r) {
    return `path('M${r} 0 L${PX - NR} 0 A${NR} ${NR} 0 0 0 ${PX + NR} 0 L${W - r} 0 Q${W} 0 ${W} ${r} L${W} ${H - r} Q${W} ${H} ${W - r} ${H} L${PX + NR} ${H} A${NR} ${NR} 0 0 0 ${PX - NR} ${H} L${r} ${H} Q0 ${H} 0 ${H - r} L0 ${r} Q0 0 ${r} 0 Z')`;
  }
  function fitWidth(el, max, min) { let fs = parseFloat(getComputedStyle(el).fontSize); while (el.scrollWidth > max && fs > min) { fs -= 2; el.style.fontSize = fs + 'px'; } }

  function build(host, d) {
    css();
    const el = document.createElement('div');
    el.className = `tt tt-${d.kind}`;
    el.style.setProperty('--ink', d.ink); el.style.setProperty('--ink2', d.ink2 || d.ink);
    if (d.kind === 'a') {
      el.style.setProperty('--clip', ticketClip(800, 222, 616, 16, 14));
      el.innerHTML = `<div class="tk"><span class="band"></span><span class="perf"></span>
        <div class="body"><div class="k"><img src="${esc(d.logo)}" alt="">${esc(d.scheme)}</div>
          <div class="nm">${esc(d.play)}</div>
          <div class="ln">${esc(d.set)} <span>/ ${esc(d.formation)}</span></div></div>
        <div class="stub"><b>PLAY</b><span class="no">${d.num}</span><i>OF ${d.of}</i></div></div><span class="tape"></span>`;
      host.appendChild(el); fitWidth(el.querySelector('.nm'), 560, 56);
    } else if (d.kind === 'b') {
      const letters = [...String(d.play).toUpperCase()].map((c, j) => c === ' ' ? '<span style="--j:' + j + '">&nbsp;</span>' : `<span style="--j:${j}">${esc(c)}</span>`).join('');
      el.innerHTML = `<div class="pn"></div><div class="side"><span class="strip" style="--i:0">${esc(d.scheme)}</span>
        <b class="var">${letters}</b><span class="strip s2" style="--i:1">${esc(d.set)}, PLAY ${d.num} OF ${d.of}</span></div>`;
      host.appendChild(el);
      if (root.pennant) { const t = Object.assign({ pennantLogo: 'tone' }, d.team, { logoSrc: d.logo, logoAR: d.logoAR || 1.4 });
        try { el.querySelector('.pn').innerHTML = root.pennant(t, { style: 'classic', size: 380, pin: 'pins', tipPin: false }); } catch (e) { console.warn(e); } }
    } else {
      el.innerHTML = `<span class="main"><span class="disc"><img src="${esc(d.logo)}" alt=""></span><span class="nm">${esc(d.play)}</span></span>
        <span class="ac a1" style="--i:0">${esc(d.scheme)}</span><span class="ac a2" style="--i:1">${esc(d.a2 || d.set)}</span><span class="ac a3" style="--i:2">${d.a3 ? esc(d.a3) : `PLAY ${d.num} OF ${d.of}`}</span>`;
      host.appendChild(el);
      const m = el.querySelector('.main'), a2 = el.querySelector('.a2'), a3 = el.querySelector('.a3'), right = m.offsetLeft + m.offsetWidth;
      a3.style.left = (right - a3.offsetWidth + 6) + 'px'; a2.style.left = (right - a3.offsetWidth - a2.offsetWidth - 14) + 'px';
    }
    if (d.still) el.classList.add('still'); else { void el.offsetWidth; el.classList.add('go'); }
    return el;
  }
  root.KRTitle = { build, KINDS: { a: 'Game ticket', b: 'Felt pennant', c: 'Sticker sheet' },
    BUILT: { a: 'Tear Ticket (paper-r1/ticket.js) + Matchup VS B game ticket (gameday-r6/parts/vs-b.js)', b: 'Felt pennants (lib/pennant.js, classic) + kraft tape name strip (gameday-r3 panel)', c: 'The sticker (lib/sticker.js die cut) + Kisscut sticker sheet (paper-r1/kisscut.js)' } };
})(window);
