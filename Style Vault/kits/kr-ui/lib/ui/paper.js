/* paper.js: the shared paper textures for the Gameday world (lib clean-up, 2026-12-05).
   Before this, every Gameday part pasted its own copy of the same SVG noise helper. Now there is one.

   KRPaper.noise(baseFrequency, colorMatrix, octaves = 3, size = 200)
     returns a CSS url("data:image/svg+xml...") tile: fractal noise through a colour matrix. Same output as the old
     per-file helpers, so parts that switched to it render pixel for pixel the same.
   KRPaper.tex  the textures new work should use (the values the approved Gameday parts settled on):
     GRAIN   fine card stock grain            FIBRE  long fibres in the stock
     KRAFT   kraft tape / kraft stock grain   FLECK  light flecks in white tape
     STAMP   stamp ink with dry gaps (a mask) INK    light speckle where team ink did not take
   Use: background: KRPaper.tex.FIBRE, var(--kr-stock);  Load after tokens.css, before the parts. */
(function (root) {
  const noise = (bf, m, n = 3, sz = 200) => `url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='${sz}' height='${sz}'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='${bf}' numOctaves='${n}' stitchTiles='stitch'/><feColorMatrix values='${m}'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>")`;
  const tex = {
    GRAIN: noise('1.1', '0 0 0 0 .4  0 0 0 0 .3  0 0 0 0 .18  0 0 0 .5 -.12'),
    FIBRE: noise('.6 2.8', '0 0 0 0 .42  0 0 0 0 .36  0 0 0 0 .26  0 0 0 .45 -.12', 2),
    KRAFT: noise('.9 .18', '0 0 0 0 .32  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 -.08', 3, 160),
    FLECK: noise('1.6', '0 0 0 0 1  0 0 0 0 .97  0 0 0 0 .9  0 0 0 -7 2.6', 1, 240),
    STAMP: noise('.9', '0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 5 -1.6', 2, 240),
    INK:   noise('.85', '0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .22 -.06', 2),
  };
  root.KRPaper = { noise, tex };
})(window);
