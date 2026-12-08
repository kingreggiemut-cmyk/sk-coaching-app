/* sk-packs-r2/packs.js (2026-12-07): round 1's data, with his round 2 words: the title is THE SCHEME ROOM (kicker COLLEGE
   FOOTBALL 27); the Scheme Kings patch is gone from Alabama, Veer N Shoot and Phenom (each pack has its own emblem now,
   rack/emblems.js; Custom's emblem is built around the Scheme Kings mark), so the patch and ground fields are gone too.
   sk-packs-r1/packs.js: the Schemes home base, round 1 (2026-12-07). Every College Football 27 scheme group on the
   playbook database as one pack (his plan: the new main way into the Schemes section). The same content in all three options.
   Sources:
     The schemes, names, colours, eras, plays counts, sections and playbooks: scheme-database/schemes/index.json (live data).
     The Veer N Shoot series (three teams, the AUBURN book): index.json series. Photos: scheme-database/art (the live polaroids
     and the series cut outs). The Phenom content: ../sk-picker-r1/data.js (sourced, football check PASS 12-07), his game images.
   Pack outsides (round 2): each pack its own print, rack/prints.js, colours and logos from the fields below. */
window.PACKS = {
  game: 'COLLEGE FOOTBALL 27',
  title: 'THE SCHEME ROOM',
  kicker: 'COLLEGE FOOTBALL 27',
  packs: [
    { key: 'alabama', title: 'ALABAMA', sub: 'DEFENSE', side: 'D', book: 'VIRGINIA PLAYBOOK', bookLogo: 'img/lg_bama2.png',
      body: '#9E1B32', band: '#FFFFFF', ink: '#FFFFFF', bandInk: '#9E1B32', logos: [],
      cards: [
        { key: 'alabama425', name: 'Alabama 4-2-5 Defense', short: '4-2-5', school: 'ALABAMA', c1: '#9E1B32', c2: '#828A8F', logo: 'img/lg_bama2.png', photo: 'img/bama425.webp', era: 'Late Saban', state: 'ready', boxes: [['12', 'PLAYS'], ['3', 'SECTIONS']], sections: ['The Base', 'The Pressure', 'The Disguise'] },
        { key: 'alabamamatch', name: 'Alabama Match Coverage', short: 'MATCH', school: 'ALABAMA', c1: '#9E1B32', c2: '#828A8F', logo: 'img/lg_bama2.png', photo: 'img/bamamatch.webp', era: 'The rules', state: 'ready', boxes: [['5', 'PLAYS'], ['3', 'SECTIONS']], sections: ['The Rules', 'The Formations', 'The Adjustments'] },
        { key: 'alabama34', name: 'Alabama 3-4 Defense', short: '3-4', school: 'ALABAMA', c1: '#9E1B32', c2: '#828A8F', logo: 'img/lg_bama2.png', photo: 'img/bama34.webp', era: 'Early Saban, 2007 to 2012', state: 'ready', boxes: [['14', 'PLAYS'], ['4', 'SECTIONS']], sections: ['3-4 Tite', '335 Over Flex', 'Load Dbl Mug', 'Scheme Kings'] } ] },
    { key: 'veernshoot', title: 'VEER N SHOOT', sub: 'OFFENSE', side: 'O', book: 'AUBURN PLAYBOOK', bookLogo: 'img/lg_auburn.png',
      body: '#16181D', band: '#FFB81C', ink: '#FFB81C', bandInk: '#16181D', logos: ['img/lg_baylor.png', 'img/lg_olemiss.png', 'img/lg_tenn.png'],
      cards: [
        { key: 'baylor', name: 'Baylor Veer N Shoot', short: 'BAYLOR', school: 'BAYLOR', c1: '#154734', c2: '#FFB81C', logo: 'img/lg_baylor.png', photo: 'img/rg3.webp', era: 'Briles, RG3 era', state: 'ready', boxes: [['18', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Spread Offense', 'Veer N Shoot Essentials', 'Explosive QB Offense', 'Scheme Kings'] },
        { key: 'olemiss', name: 'Ole Miss Veer N Shoot', short: 'OLE MISS', school: 'OLE MISS', c1: '#CE202F', c2: '#12284B', logo: 'img/lg_olemiss.png', photo: 'img/chambliss.webp', era: 'Kiffin, Chambliss era', state: 'ready', boxes: [['18', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Offense', 'Explosive Chambliss QB', 'Veer N Shoot', 'Scheme Kings'] },
        { key: 'tennessee', name: 'Tennessee Veer N Shoot', short: 'TENNESSEE', school: 'TENNESSEE', c1: '#FF8200', c2: '#FFFFFF', logo: 'img/lg_tenn.png', photo: 'img/hooker.webp', era: 'Heupel, Hooker era', state: 'ready', boxes: [['20', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Offense', 'Veer N Shoot Essentials', 'Swing Series', 'Scheme Kings'] } ] },
    { key: 'custom', title: 'CUSTOM', sub: 'OFFENSE', side: 'O', book: 'FLORIDA INTERNATIONAL PLAYBOOK', face: 'FIU PLAYBOOK' /* the pack print only: the full name squeezed to nothing on the foil */, bookLogo: 'img/lg_fiu.webp',
      body: '#1E54B7', band: '#F3B222', ink: '#FFFFFF', bandInk: '#0B1A3F', logos: [],
      cards: [
        { key: 'cfbcustom', name: 'Custom Offense', short: 'CUSTOM', school: 'SCHEME KINGS', c1: '#1E54B7', c2: '#0B1A3F', logo: 'img/sk.png', photo: 'img/custom.webp', era: 'Built from scratch', state: 'ready', boxes: [['17', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Offense', 'Man Beaters', 'Vertical Pass Game', 'Scheme Kings'] } ] },
    { key: 'phenom', title: 'THE PHENOM OFFENSE', sub: 'OFFENSE', side: 'O', book: 'SMU PLAYBOOK', bookLogo: 'img/lg_smu.png', isNew: true,
      body: '#13254A', band: '#F3B222', ink: '#F3B222', bandInk: '#13254A', logos: ['img/lg_bama.png', 'img/lg_msu.png', 'img/lg_mia.png'],
      /* the opening: the approved round 1 code in ../sk-picker-r1/a (pack.js, the tear, the V4 cards, the dossier) */
      cards: 'PICK' /* = window.PICK.schemes from pick-data.js (a copy of ../sk-picker-r1/data.js): Russell and Toney COMING SOON, Taylor INSTALL READY */ },
  ],
};
