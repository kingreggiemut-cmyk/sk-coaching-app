/* hp-data.js: History & Personnel for the Rams Wide Zone (Los Angeles Rams, Madden 27, the Rams book), built 2026-12-13.
   His direction (2026-12-13): not the 2026 Rams. The Rams under Sean McVay: the 2017 hire, the 2018 Super Bowl run out of
   three receiver sets, the 2021 title with Stafford, and what they run now (13 personnel up, duo). Positions name who plays
   the spot in this offense across that run, not a 2026 depth chart.
   Same three pages as the Phenom desk (what the offense is, the positions, the facts). Quotes are his words, word for word,
   from Wide Zone Offense/Rams Transcript 1.txt (T1) and Rams WZ Transcript 2.txt (T2). Every "lit on" names a real play id
   and a real read label in Rams Play Breakdown/data.js.

   SOURCES (two each; never on screen). R# = a SAFE line in Wide Zone Offense/Rams Research.md (its links are there).
   - McVay path, Washington 2010 to 2016 under Mike Shanahan then Jay Gruden, OC 2014 to 2016: R2 (Wikipedia; therams.com bio)
   - Hired Jan 12 2017 at 30, youngest head coach in modern NFL history: R3 (Wikipedia; therams.com bio)
   - 2017: 11-5, first NFC West title since 2003, AP Coach of the Year: R9 (Wikipedia; therams.com; NFL.com)
   - 99-62 regular season through Week 13 of 2026: R5 (now 99-63 through Week 14, see DEEP DIVE below). 10-6 in the playoffs, through the 2025 postseason: R6 (nflverse; Wikipedia)
   - 2018: 13-3, 527 points, 2nd in the NFL: statscrew.com/football/stats/t-LAN/y-2018; therams.com "regular season in review
     ... weeks 9 to 17"; USA Today recap. 32.9 a game = 527 / 16.
   - 2018: led the NFL in 11 personnel: Sharp Football Stats (89%), The Ringer Jan 10 2019 (90%), Sports Info Solutions via
     FiveThirtyEight (95%), ESPN Barnwell May 2026 ("just under 91%"). Every provider has them 1st; the percentages disagree,
     so NO percentage is shown, only "the most in the NFL".
   - Super Bowl LIII: Patriots 13, Rams 3: R8 (Wikipedia; nflverse)
   - Woods 2018 86 catches, 1,219 yds; Cooks 80, 1,204 yds; first Rams pair over 1,000 since 2006: therams.com "Cooks shines";
     clutchpoints.com; nfl.com "Brandin Cooks, Robert Woods lead rolling Rams WR corps"
   - Goff 2018: 4,688 yds, 32 TD: ESPN Rams blog (after disappointing Super Bowl); StatMuse "jared goff 2018 season"
   - Gurley 2017 AP Offensive Player of the Year: cbssports.com; therams.com (todd-gurley-named-ap-offensive-player-of-the-year)
   - Stafford trade agreed Jan 30 2021: Goff, two first round picks (2022, 2023) and a 2021 third: cbssports.com; Fox Sports/AP;
     ESPN (Schefter)
   - Stafford 2021: 4,886 yds, 41 TD, still the Rams single season yards record: R37 (nflverse; StatMuse; Fox Sports)
   - Super Bowl LVI: Rams 23, Bengals 20, Feb 13 2022: R7. At SoFi Stadium, the second team to win a Super Bowl at home: NPR;
     NBC News. Stafford 26 of 40, 283 yds, 3 TD: R38 (CBS Sports; Wikipedia)
   - Kupp 2021: 145 catches, 1,947 yds, 16 TD, the receiving triple crown; Super Bowl LVI MVP, go ahead TD with 1:25 left:
     nfl.com (Kupp named 2021 AP OPOY; Kupp named Super Bowl LVI MVP); thescore.com 2296046; ESPN
   - Higbee missed Super Bowl LVI (MCL sprain in the NFC Championship, placed on IR): ESPN; SI; thescore.com; NFL.com
   - Whitworth: Rams left tackle 2017 to 2021, retired Mar 2022 after the title, 2021 Walter Payton Man of the Year: ESPN;
     NFL.com; Fox Sports/AP
   - Nacua 2023 rookie records: 105 catches, 1,486 yds: nfl.com (sets new rookie record); Fox Sports; Wikipedia
   - Nacua 2025: 129 catches, led the NFL: R30 (ESPN; therams.com)
   - Kyren Williams: 2022 fifth round pick; 2023 1,144 rush yds in 12 games, Pro Bowl: Wikipedia; therams.com; CBS Sports.
     2025: 1,252 rush yds, 10 TD: R28 (ESPN); therams.com player page; CBS Sports player page (259-1,252-10)
   - Adams 2025: 14 TD catches, led the NFL: R31 (ESPN; therams.com; PFF)
   - Higbee 2026: 34 catches, 351 yds through Week 13: R33 (now 37, 388 through Week 14, see DEEP DIVE) (ESPN; therams.com). Parkinson and Allen in 12 and 13 personnel: R34, R35
   - 13 personnel 30.5%, 1st, 2025: R17 (therams.com; Sumer). 42%, 1st, 2026 through Week 13: R25 (NFL.com NGS; Sumer) (now 41% through Week 14)
   - 2025: 518 points, 30.5 a game, 1st: R14. 394.6 yards a game, 1st: R15. 12-5: R12. Stafford MVP, 46 TD: R26, R27
   - 2026 through Week 13: 7-5: R19. 372.1 yards a game, 7th: R23
   - Built on outside zone, now leaning on duo: Research.md Conflict 8 safe wording (therams.com Feb 4 2026; ESPN Barnwell)
   DEEP DIVE 2026-12-14 (full list in src/hp-sources.md): the Rams lost at San Francisco 27-12 in Week 14 (Dec 13), so the
   2026 lines move to THROUGH WEEK 14: 7-6 (ESPN team stats; Wikipedia 2026 season; NFL.com NGS game log), McVay 99-63 in the
   regular season (92-57 through 2025, local nflverse, plus 7-6), 13 personnel 41%, 1st (NFL.com NGS 41%, 1st; Sumer 40.72%,
   1st, Cardinals 2nd at 31.36%), Higbee 37 catches, 388 yds (ESPN; therams.com stats). 2017: 478 points, 1st, after 224 and
   last in 2016 (local nflverse games.csv; therams.com "Rams historic turnaround"; ESPN "worst to first").
   LEFT OFF: any 2018 11 personnel percentage (providers 89 to 95), the under center rate, play action and motion rates
   (Conflicts 5 to 7), Gurley's 2018 touchdown count (one source), Higbee's draft round (not found twice), every UNVERIFIED line.
   No jersey numbers. No em dashes. */
window.HP = {
  team: 'Los Angeles Rams', coach: 'Sean McVay', qb: 'Matthew Stafford',
  offense: {
    tab: 'What the offense is',
    head: 'THE RAMS WIDE ZONE',
    line: 'Sean McVay\'s offense is built on motion, the stretch run and the boot that comes off it.',
    say: 'It\'s a lot of shotgun, but I wanted to make sure we had some under center stuff as well.',
    parts: [
      { k: 'motion', name: 'Motion all over the field', short: 'MOTION',
        why: 'We use the same motion for the run, the RPO and the pass, so they never know which one is coming, and once players start leaving the box to chase it, we attack the hole they left behind.',
        quote: 'This whole scheme is kind of built around motion, guys coming all around the field causing confusion.',
        play: 'mtn-mesh-rail', see: 'The auto motion comes all the way across the field and wheels up the sideline, and once we run it a few times the user leaves the middle to take the wheel, so Mtn Inside Zone runs the same motion and hands it off right where he left.',
        calls: ['mtn-mesh-rail', 'mtn-inside-zone', 'mtn-mesh-z-rail', 'mtn-rpo-alert-swing'] },
      { k: 'stretch', name: 'The stretch to either side', short: 'THE STRETCH',
        why: 'This is the wide zone run, so we split the field at the center, run it to the side where we have the numbers, then aim for the back heel of the tackle and read it, because you do not always want to bounce it.',
        quote: 'Great thing with this run is our ability to run to either side.',
        play: 'hb-stretch', see: 'If they overplay to the outside, put your foot in the ground and cut it back, and HB Duo is the downhill run, where we let the double teams hit inside and then explode up the middle.',
        calls: ['hb-stretch', 'hb-duo', 'mtn-mid-zone'] },
      { k: 'boot', name: 'The boot off the run', short: 'THE BOOT',
        why: 'The cheat motion looks just like our insert run before it peels back out the other way, so everybody bites down on the run fake and the trail route opens up behind them, while the streak clears out the deep defender for the corner route.',
        quote: 'We are going to run a play action and boot back out.',
        play: 'cheat-pa-boot-lt-flat', see: 'Wait long enough for the streak to pull the deep defender back and then throw the corner route up over the top, and it all comes off Mtn Insert Zone Wk, the same motion where he does not stop.',
        calls: ['cheat-pa-boot-lt-flat', 'mtn-insert-zone-wk', 'mtn-slot-option'] },
    ],
  },
  positions: {
    tab: 'The positions',
    list: [
      { pos: 'Quarterback', ab: 'QB', name: 'Matthew Stafford', yr: '',
        what: 'Jared Goff took it to the 2018 Super Bowl and Stafford has run it since 2021, selling the run under center, booting out and reading the RPO.',
        job: [['Sell the fake', 'The cheat motion looks like the insert run, so boot back out and wait for the streak to pull the deep defender back.'],
          ['Count the bubble', 'Outside the hash, if it is still three on two after the snap, throw it every single time, and if they stay out there, your eyes come off it and you hand it off.'],
          ['Find the man beater', 'When they are in man, go to Mtn Return and scan from the corner route all the way across the field to the return route.']],
        facts: [['4,886', 'Yards, 2021'], ['46', 'TD passes, 2025'], ['MVP', '2025']], src: '2021 and 2025',
        play: 'cheat-pa-boot-lt-flat', on: 'The Corner Route: boot out, wait for the streak, then throw it over the top.', calls: ['cheat-pa-boot-lt-flat', 'rpo-alert-bubble', 'mtn-return'] },
      { pos: 'Running back', ab: 'RB', name: 'Kyren Williams', yr: '',
        what: 'Todd Gurley was the 2017 Offensive Player of the Year here, and since 2023 Kyren Williams has run it, reading the stretch and running duo with patience.',
        job: [['Aim for the back heel', 'On the stretch, aim for the back heel of the tackle and read it, because you do not always want to bounce it.'],
          ['Let the doubles hit', 'On duo, run with a little patience and let the double teams get to the second level, then explode.'],
          ['Wheel out of the backfield', 'Against a man blitz their players get caught inside on the crossers, and the running back wheels up wide open.']],
        facts: [['1,252', 'Rush yards, 2025'], ['1,144', 'In 12 games, 2023'], ['10', 'Rush TDs, 2025']], src: '2023 and 2025',
        play: 'hb-stretch', on: 'Cut It Back: if they overplay the outside, put your foot in the ground.', calls: ['hb-stretch', 'hb-duo', 'mtn-mesh-rail'] },
      { pos: 'Slot receiver', ab: 'SLOT', name: 'Puka Nacua', yr: '',
        what: 'Cooper Kupp was the Super Bowl LVI MVP from this spot and then Puka Nacua took it over, motioning into the insert spot and winning the option route.',
        job: [['Win the option route', 'Against man he gets upfield and breaks in or out with 2 to 3 yards of separation, and against zone he sits down.'],
          ['Take the free release', 'In the insert spot behind the tight end they cannot press him, so in the red zone he gets a free release off the ball.'],
          ['Run the post', 'On Mtn Mesh Rail, against Cover 2 match the defender on the post has to play man on the slot, and the slot runs away from him into the middle of the field.']],
        facts: [['1,947', 'Kupp yards, 2021'], ['129', 'Catches, 2025'], ['1,715', 'Yards, 2025']], src: '2021 and 2025',
        play: 'mtn-slot-option', on: 'Free Release: motioned into the insert spot, nobody can press him.', calls: ['mtn-slot-option', 'mtn-mesh-rail', 'z-out'] },
      { pos: 'Outside receiver', ab: 'WR', name: 'Davante Adams', yr: '',
        what: 'Robert Woods and Brandin Cooks had it in 2018 and Davante Adams came in 2025, stemming the corner route and running the post that splits match.',
        job: [['Stem it inside', 'On the boot the corner route stems inside first, so the Cover 2 corner never gets the jam.'],
          ['Split the match', 'On Portland Y-Wheel the two players on that side swap on the wheel, and the Z post breaks inside them.'],
          ['Win one on one', 'Against man the corner route off the stack is a super sharp breaker, so it gets a ton of separation.']],
        facts: [['14', 'TDs, 2025, 1st'], ['1,219', 'Woods yards, 2018'], ['1,204', 'Cooks yards, 2018']], src: '2018 and 2025',
        play: 'portland-y-wheel', on: 'The Z Post: 4, 5, 6 yards of separation against match.', calls: ['portland-y-wheel', 'cheat-pa-boot-lt-flat', 'mtn-return'] },
      { pos: 'Tight end', ab: 'TE', name: 'Tyler Higbee', yr: '',
        what: 'Tyler Higbee is the Y, with Colby Parkinson and Davis Allen joining him in 13 personnel, and the job is to kick out the edge and then get up the seam.',
        job: [['Kick out the edge', 'On the stretch the tight end kicks out the edge defender, so the back does not bounce it around him.'],
          ['Motion and go up the seam', 'On Flood Seam he motions across, and against Cover 3 the slot fade holds the corner, the streak holds the safety and he is wide open up the seam.'],
          ['Return route', 'On Mtn Return he motions out, breaks to the outside, then back in with nice separation.']],
        facts: [['41%', '13 personnel, 1st'], ['37', 'Higbee catches'], ['388', 'Higbee yards']], src: '2026 through Week 14',
        play: 'flood-seam', on: 'The Seam: the linebacker stays shallow, so throw it up.', calls: ['flood-seam', 'mtn-y-corner-z-choice', 'hb-stretch'] },
      { pos: 'The line', ab: 'OL', name: 'The offensive line', yr: '',
        what: 'Andrew Whitworth was the left tackle through the 2021 title, and the job is to seal everyone inside on the stretch and double the interior on duo.',
        job: [['Seal it inside', 'On the stretch we seal everyone inside, and the guard and tackle double team and then peel off to the second level.'],
          ['Double the interior', 'Duo doubles the interior players, then works off the double teams to the linebackers.'],
          ['Get to the second level', 'On the insert zone the guard gets to the second level, and the back puts his foot in the ground.']],
        facts: [['30.5', 'Points a game, 1st'], ['394.6', 'Yards a game, 1st'], ['12-5', 'Record']], src: 'the team, 2025',
        play: 'hb-duo', on: 'Let the Double Teams Hit: the line doubles inside, then climbs to the linebackers.', calls: ['hb-duo', 'hb-stretch', 'mtn-insert-zone-wk'] },
    ],
  },
  facts: {
    tab: 'The facts',
    split: { head: 'Three receivers, then three tight ends', with: { label: '2018', rec: '13-3', ppg: '32.9', pts: 527, games: 16 }, without: { label: '2025', rec: '12-5', ppg: '30.5', pts: 518, games: 17 },
      note: 'In 2018 they ran more three receiver sets than any team in the NFL and finished 2nd in points, and in 2025 they had three tight ends out on 30.5% of their snaps, the most in the NFL, and finished 1st.' },
    nums: [['1st', 'Points, 2025'], ['1st', 'Yards, 2025'], ['99-63', 'McVay regular season, to Week 14 of 2026'], ['10-6', 'McVay playoffs, through 2025']],
    path: [
      ['2010', 'Washington', 'McVay starts under Mike Shanahan, and Jay Gruden makes him the OC from 2014 to 2016.'],
      ['2017', 'The hire', 'Hired at 30, the modern NFL\'s youngest head coach, he goes 11-5 and is AP Coach of the Year.'],
      ['2018', 'Three receivers', 'They line up in three receivers more than anybody in the NFL and go 13-3, and then New England holds them to 3 points in the Super Bowl.'],
      ['2021', 'Stafford', 'Stafford throws for 4,886 yards and 41 TDs, and they win Super Bowl LVI 23-20 at SoFi.'],
      ['2025', 'The top offense', 'They lead the NFL with 518 points, 30.5 a game, and Stafford is MVP with 46 TD passes.'],
      ['2026', 'Three tight ends, to Week 14', 'They are in 13 personnel on 41% of snaps, the NFL\'s most, and the run game leans on duo.'],
    ],
  },
};
