/* sk-picker-r1/data.js: the Phenom Offense scheme picker, round 1 (2026-12-07). The same content in all three options.
   Numbers: Video Builds/msu-deepdive/sources.md (two sources each, nothing invented).
     Keelon Russell, Alabama, 2026, 11 games: 2,696 pass yards, 22 TD (ESPN player page, Alabama athletics)
     Malachi Toney, Miami, 2026, 9 games with the ACC title game: 89 catches, 1,179 yards (ESPN player page, Miami athletics)
     Kamario Taylor, Mississippi State, 2026, six starts: 1,460 pass yards, 17 TD (ESPN, hailstate.com)
   Words: his deep dive script v2 (Documents/Phenom Offense/Phenom Deep Dive - script v2.txt) and his transcripts
   ("kind of a superhuman at quarterback"). The MSU install counts come from Play Breakdown Test/data.js.
   Photos: frames from the real highlight clips (C:/Real Football CLips), cropped. Alabama and Miami are not built yet:
   they carry COMING SOON, his word for the picker 2026-12-07. */
window.PICK = {
  title: 'THE PHENOM OFFENSE',
  kicker: 'PICK YOUR PHENOM',
  line: 'Three sophomores. Three of the best players in college football.',
  book: 'All three are built out of the same SMU playbook in College Football 27, so you can mix and match them and use them together.',
  bookShort: 'SMU PLAYBOOK',
  game: 'COLLEGE FOOTBALL 27',
  logos: { smu: 'img/lg_smu.png', cfb: 'img/cfb27.png', sk: 'img/sk.png' },
  schemes: [
    { key: 'bama', school: 'ALABAMA', team: 'CRIMSON TIDE', word: 'BAMA', c1: '#9E1B32', c2: '#FFFFFF', c3: '#828A8F', ink: '#FFFFFF',
      logo: 'img/lg_bama.png', photo: 'img/russell.jpg', pos: 'QB', first: 'KEELON', last: 'RUSSELL',
      stats: [['2,696', 'PASS YDS'], ['22', 'PASS TD']], statNote: '2026, 11 games',
      state: 'soon', stateLabel: 'COMING SOON' },
    { key: 'miami', school: 'MIAMI', team: 'HURRICANES', word: 'MIAMI', c1: '#005030', c2: '#F47321', c3: '#FFFFFF', ink: '#FFFFFF',
      logo: 'img/lg_mia.png', photo: 'img/toney.jpg', pos: 'WR', first: 'MALACHI', last: 'TONEY',
      stats: [['89', 'CATCHES'], ['1,179', 'REC YDS']], statNote: '2026, 9 games',
      state: 'soon', stateLabel: 'COMING SOON' },
    { key: 'msstate', school: 'MISSISSIPPI STATE', team: 'BULLDOGS', word: 'STATE', c1: '#702E3E', c2: '#C2C5C8', c3: '#FFFFFF', ink: '#FFFFFF',
      logo: 'img/lg_msu.png', photo: 'img/taylor.jpg', pos: 'QB', first: 'KAMARIO', last: 'TAYLOR',
      stats: [['1,460', 'PASS YDS'], ['17', 'PASS TD']], statNote: '2026, six starts',
      say: 'Kind of a superhuman at quarterback.',
      state: 'ready', stateLabel: 'INSTALL READY',
      install: { plays: 18, sections: ['Base Offense', 'Veer N Shoot', 'Explosive Offense', 'Scheme Kings'],
        formations: ['Wide', 'Y Off Trips Stack', 'Double Stack', 'Bunch Trio Open'] } },
  ],
};
