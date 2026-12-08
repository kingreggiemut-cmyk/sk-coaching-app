/* phone.js: one switch for the phone layouts on every Scheme Kings screen (his ask 2026-12-08: every wired screen has to
   work on a phone, even if it means restructuring it). The desktop screens are a fixed 1920 x 1080 stage scaled to the
   window; on a phone that is a 390 x 219 strip with 4 px words, so a phone gets its own layout built from the same pieces.
   The line: under 760 px wide (Material compact and the small end of medium), or a touch screen under 500 px tall (a phone
   on its side). html gets the class "phone"; screens style and build from it.
   KRPhone.is        true on a phone
   KRPhone.on(fn)    fn(isPhone) when it flips (a tablet turned, a window dragged narrow); most screens just reload */
window.KRPhone = (function () {
  'use strict';
  const mq = matchMedia('(max-width: 760px), (pointer: coarse) and (max-height: 500px)');
  const fns = [];
  const set = () => document.documentElement.classList.toggle('phone', mq.matches);
  set();
  mq.addEventListener('change', () => { set(); fns.forEach(f => f(mq.matches)); });
  return { get is() { return mq.matches; }, on: f => { fns.push(f); } };
})();
