/* packs-madden.js: the Madden 27 Scheme Room (2026-12-14, his ask: "we can basically use the same one, we switch Madden 27 at
   the top"). The same rack, the same opening and cards as College Football; index.html?game=madden loads this file instead
   of packs.js. Four packs in his order: Wide Zone, Young Guns, the Seahawks defense, the custom offense.
   Sources (nothing invented):
     The schemes, names, colours, eras, plays and sections: scheme-database/madden/schemes/index.json (live data: series
     widezone, younggun, seahawks; schemes niners, patriots, commanders, bears, seahawks, seahawks-coverages, custom27,
     counts.plays and install.pillars). Rams: Rams Play Breakdown/data.js (18 plays, 4 sections, his transcripts).
     COMING SOON: Dolphins (widezone series, soon) and Dime (seahawks series, soon). Dolphins box: McDaniel and Tyreek Hill,
     2022 to 2025 (the series pitch) = 4 seasons. Dime box: six defensive backs (the dime package, the series pitch).
     Photos: Stafford, Purdy (49ers) and Tyreek Hill (Dolphins) are his assets (Wide Zone Offense/Assets/Matthew Stafford.webp,
     Brock Purdy Card.webp, Tyreek Hill Card.webp, 12-14); the rest are the database's own art
     (scheme-database/madden/art), copied into img/ as m_*.webp; logos from scheme-database/madden/logos.
   href on a card = where one click goes (the Rams card opens the Rams Wide Zone Site with its climb). */
window.PACKS = {
  game: 'MADDEN 27',
  title: 'THE SCHEME ROOM',
  kicker: 'MADDEN 27',
  db: '../scheme-database/madden/index.html?view=books',
  packs: [
    { key: 'widezone', title: 'WIDE ZONE', sub: 'OFFENSE', side: 'O', book: 'LOS ANGELES RAMS PLAYBOOK', face: 'RAMS PLAYBOOK', bookLogo: 'img/lg_rams.png', isNew: true,
      body: '#0B2265', band: '#FFA300', ink: '#FFFFFF', bandInk: '#0B2265', logos: ['img/lg_49ers.png', 'img/lg_rams.png', 'img/lg_dolphins.png'],
      cards: [
        { key: 'rams', name: 'Rams Wide Zone Offense', short: 'RAMS', school: 'RAMS', c1: '#003594', c2: '#FFA300', logo: 'img/lg_rams.png', photo: 'img/m_rams.webp', era: 'McVay, Stafford era', state: 'ready',
          href: '../Rams%20Wide%20Zone%20Site/index.html?climb=1', boxes: [['18', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Offense', 'The Motion Series', 'Explosive Deep Shots', 'Scheme Kings'] },
        { key: 'niners', name: '49ers Wide Zone Offense', short: '49ERS', school: '49ERS', c1: '#AA0000', c2: '#B3995D', logo: 'img/lg_49ers.png', photo: 'img/m_niners.webp', era: 'Shanahan, McCaffrey era', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=niners', boxes: [['18', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Offense', 'McCaffrey Pass Game', 'Explosive Pass Game', 'Scheme Kings'] },
        { key: 'dolphins', name: 'Dolphins Wide Zone Offense', short: 'DOLPHINS', school: 'DOLPHINS', c1: '#008E97', c2: '#FC4C02', logo: 'img/lg_dolphins.png', photo: 'img/m_dolphins.webp', era: 'McDaniel, Tyreek Hill era', state: 'soon',
          boxes: [['4', 'SEASONS']], sections: [] } ] },
    { key: 'younggun', title: 'YOUNG GUNS', sub: 'OFFENSE', side: 'O', book: 'ARIZONA CARDINALS PLAYBOOK', face: 'CARDINALS PLAYBOOK', bookLogo: 'img/lg_cardinals.png',
      body: '#1A1D24', band: '#C8102E', ink: '#FFFFFF', bandInk: '#FFFFFF', logos: ['img/lg_patriots.png', 'img/lg_commanders.png', 'img/lg_bears.png'],
      cards: [
        { key: 'patriots', name: 'New England Patriots Offense', short: 'PATRIOTS', school: 'PATRIOTS', c1: '#002244', c2: '#C60C30', logo: 'img/lg_patriots.png', photo: 'img/m_patriots.webp', era: 'Vrabel, Drake Maye era', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=patriots', boxes: [['18', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Run Game and Play Action', 'Maye on the Move', 'The Deep Shots', 'Scheme Kings'] },
        { key: 'commanders', name: 'Washington Commanders Offense', short: 'COMMANDERS', school: 'COMMANDERS', c1: '#5A1414', c2: '#FFB612', logo: 'img/lg_commanders.png', photo: 'img/m_commanders.webp', era: 'Quinn, Jayden Daniels era', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=commanders', boxes: [['17', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Run Game', 'Pass Game', 'Star Plays', 'Scheme Kings'] },
        { key: 'bears', name: 'Chicago Bears Offense', short: 'BEARS', school: 'BEARS', c1: '#0B162A', c2: '#C83803', logo: 'img/lg_bears.png', photo: 'img/m_bears.webp', era: 'Ben Johnson, Caleb Williams era', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=bears', boxes: [['16', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Run Game', 'Pass Game', 'Star Plays', 'Scheme Kings'] } ] },
    { key: 'seahawksd', title: 'SEAHAWKS', sub: 'DEFENSE', side: 'D', book: 'ARIZONA CARDINALS PLAYBOOK', face: 'CARDINALS PLAYBOOK', bookLogo: 'img/lg_cardinals.png',
      body: '#002244', band: '#69BE28', ink: '#FFFFFF', bandInk: '#002244', logos: [],
      cards: [
        { key: 'seahawks', name: 'Seahawks Nickel Defense', short: 'NICKEL', school: 'SEAHAWKS', c1: '#002244', c2: '#69BE28', logo: 'img/lg_seahawks.png', photo: 'img/m_nickel.webp', era: 'Macdonald, the nickel package', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=seahawks', boxes: [['13', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Defensive Calls', 'Blitz Package', 'Sim Pressures', 'Scheme Kings'] },
        { key: 'seahawks-coverages', name: 'Seahawks Advanced Coverages', short: 'COVERAGES', school: 'SEAHAWKS', c1: '#002244', c2: '#69BE28', logo: 'img/lg_seahawks.png', photo: 'img/m_coverages.webp', era: 'Macdonald, the advanced package', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=seahawks-coverages', boxes: [['24', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Early Down Aggressive Calls', 'Advanced Coverages', 'Sim Pressures', 'Scheme Kings'] },
        { key: 'seahawks-dime', name: 'Seahawks Dime Defense', short: 'DIME', school: 'SEAHAWKS', c1: '#002244', c2: '#69BE28', logo: 'img/lg_seahawks.png', photo: 'img/m_dime.webp', era: 'Macdonald, the dime package', state: 'soon',
          boxes: [['6', 'DBS']], sections: [] } ] },
    { key: 'mcustom', title: 'CUSTOM', sub: 'OFFENSE', side: 'O', book: 'SEATTLE SEAHAWKS PLAYBOOK', face: 'SEAHAWKS PLAYBOOK', bookLogo: 'img/lg_seahawks.png',
      body: '#1E54B7', band: '#F3B222', ink: '#FFFFFF', bandInk: '#0B1A3F', logos: [],
      cards: [
        { key: 'custom27', name: 'Madden Custom Offense', short: 'CUSTOM', school: 'SCHEME KINGS', c1: '#1E54B7', c2: '#0B1A3F', logo: 'img/sk.png', photo: 'img/m_custom27.webp', era: 'Built from scratch', state: 'ready',
          href: '../scheme-database/madden/scheme.html?key=custom27', boxes: [['18', 'PLAYS'], ['4', 'SECTIONS']], sections: ['Base Offense', 'Empty Offense', 'Shot Plays', 'Scheme Kings'] } ] },
  ],
};
