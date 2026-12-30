// Huoneet. Yksi merkki on yksi ruutu (3 × 3 palikkaa). Ylhäällä on taulun seinä (-z) ja vasemmalla ikkunaseinä (-x).
//   .  lattia            d  pulpetti (matala: sen taakse voi kyyristyä ja sen päälle voi hypätä)
//   s  hylly (korkea)    L  pukukaappi, jonka sisään voi piiloutua
//   #  väliseinä         g  portti, jonka kytkin w avaa
//   D  opettajanpöytä, kotona ruokapöytä    o  keittiön tiski (matala)    f  jääkaappi (korkea)
//   P  oma tuoli         k  avain        c  kolikko        q  nariseva kohta (hiljaa vain kyyryssä)
// ulos: ovi seinässä, ['z', sarake] = taulun seinä, ['x', rivi] = ikkunaseinä.
// opet: laji 'luokka' = seisoo taulun edessä: s = [kirjoittaa taululle, katsoo luokkaa] sekunteina, kaari = kuinka laajalti katsoo
//       laji 'kierto' = kulkee reittiä [sarake, rivi, tauko, suunta], laji 'vartio' = kääntyilee paikallaan suunnasta toiseen (kk, s)
//       laji 'vanhempi' = äiti tai isä kotona: odottaa s sekuntia ja juoksee sitten lähimmän lapsen perään
//       n = näkee näin kauas, a = näkökulman puolikas, v = kävely, j = juoksu (pelaaja juoksee 9)
// Kun muutat huonetta, aja node test/huoneet.mjs: se todistaa, että huoneesta pääsee pois ilman mitään varusteita ja kenenkään näkemättä.
const A = 0, O = Math.PI / 2, Y = Math.PI, V = -Math.PI / 2; // suunnat: alas (kohti pulpetteja), oikealle, ylös (taulua kohti), vasemmalle
export const TASOT = [
  {id: 'morning', nimi: 'Good morning!', aamu: 1, tyyli: 'koti', kartta: [
    'ss..#foooo..#...',
    'P...#.......#...',
    'P......DD.....s.',
    'P.c.#..DD.c.#...',
    '....#.......#.c.',
    '##.####..####...',
    '................',
    'c...#....c..#..s',
    'd.....dd.....c..',
    'd...#.......#..s',
    'dd..#ss...ss#...'], ulos: ['z', 14], esineet: [['muro', 7, 2], ['reppu', 14, 5]],
    // Äiti ja isä odottavat s sekuntia. Sitten he suuttuvat ja juoksevat perään nopeudella j.
    opet: [{k: 19, laji: 'vanhempi', c: 9, r: 1, s: 10, kk: [A], v: 3.4, j: 8.3}, {k: 20, laji: 'vanhempi', c: 8, r: 9, s: 10, kk: [A], v: 3.4, j: 7.9}],
    alku: ['Good morning, Sweetie! Your breakfast is on the table.', 'Now you need to go to school. You have 10 seconds!'], vihje: 'Eat breakfast, grab your backpack and run to the EXIT!'},

  {id: 'detention', nimi: 'Detention', tyyli: 'luokka', pimeys: .08, kartta: [
    '............',
    '....DD......',
    '............',
    '.d.d.d.d.dc.',
    '............',
    '.dcd.d.d.d..',
    '............',
    '.d.d.d.d.d.c',
    '....P.P.P.k.'], ulos: ['x', 2],
    opet: [{k: 0, laji: 'luokka', c: 6, r: 0, s: [5, 4], kaari: .35, n: 21, a: .5, v: 3.2, j: 6.6}],
    alku: ['You are LATE. Detention! Nobody leaves my classroom. NOBODY.'], vihje: 'Move when the teacher writes on the board. DUCK behind a desk when the teacher turns around!'},

  {id: 'math', nimi: 'Math Class', tyyli: 'luokka', pimeys: .08, kartta: [
    '.c...........',
    '.dd.dd.dd.dd.',
    '.............',
    '.dd.dd.dd.dd.',
    'k...........c',
    '.dd.dd.dd.dd.',
    '.......c.....',
    '.dd.dL.dd.dd.',
    '...........k.',
    'P.P.P.P..c...'], ulos: ['z', 11],
    opet: [{k: 1, laji: 'kierto', reitti: [[6, 0, 2, A], [12, 0], [12, 4], [6, 4, 1.5, V], [0, 4], [0, 0]], n: 15, a: .52, v: 3.6, j: 6.9}],
    alku: ['I count my pupils every minute. If one is missing... I will FIND you.'], vihje: 'Two keys this time. Stay behind the teacher!'},

  {id: 'library', nimi: 'The Library', tyyli: 'kirjasto', pimeys: .08, kartta: [
    '..c...........',
    '.sssss.sssss..',
    '......k.......',
    '.sss.sssss.ss.',
    '..........c...',
    'ss.ssss.ssss..',
    '.....L........',
    '.ssss.sss.sss.',
    'k........c....',
    '.ss.sssss.dd..',
    'P.P.P.P..c....'], ulos: ['z', 1],
    opet: [{k: 2, laji: 'kierto', reitti: [[13, 2], [6, 2, 1, V], [0, 2], [0, 4], [13, 4]], n: 14, a: .5, v: 3.6, j: 7.1}, {k: 3, laji: 'kierto', reitti: [[0, 6, 1, O], [13, 6, 1.5, V], [13, 8], [0, 8]], n: 14, a: .5, v: 3.4, j: 7}],
    alku: ['Shhhh! I can hear a pencil drop. Even your FARTS.'], vihje: 'Teachers walk to every noise. A fart in one corner is a free pass in the other!'},

  {id: 'science', nimi: 'Science Lab', tyyli: 'labra', pimeys: .08, kartta: [
    '.............',
    '..DD.........',
    'c...q...q...k',
    '.dd.dd.dd.dd.',
    '...q......q..',
    '.dd.dd.dd.dd.',
    'q.....cq.....',
    '.dd.dd.dd.dd.',
    '..q......q..c',
    'L.dd.ss.dd..L',
    'k.........c..',
    'P.P.P.P......'], ulos: ['x', 0],
    opet: [{k: 4, laji: 'luokka', c: 6, r: 0, s: [4.6, 4], kaari: .5, n: 21, a: .5, v: 3.4, j: 7.2}, {k: 5, laji: 'kierto', reitti: [[0, 4, 1, O], [12, 4, 1, V], [12, 6], [0, 6]], n: 13, a: .5, v: 3.3, j: 7.1}],
    alku: ['Do not step in the slime. It SQUEAKS. And then I know where you are.'], vihje: 'Green slime squeaks when you run. DUCK to cross it quietly.'},

  {id: 'canteen', nimi: 'The Canteen', tyyli: 'ruokala', pimeys: .08, kartta: [
    'k......c.......',
    '.dddd.dddd.ddd.',
    '...............',
    '.dddd.dddd.ddd.',
    '.......c.......',
    '.ss.dddd.dd.ss.',
    '...............',
    '.dddd.dddd.ddd.',
    'c.............k',
    '.dddL.dddd.ddd.',
    '......c........',
    'P.P.P.P.k......'], ulos: ['z', 14],
    opet: [{k: 6, laji: 'kierto', reitti: [[0, 2], [14, 2, 1, V], [14, 4], [0, 4, 1, O]], n: 14, a: .5, v: 3.9, j: 7.3}, {k: 7, laji: 'kierto', reitti: [[14, 6, 1, V], [0, 6, 1, O], [0, 8], [14, 8]], n: 14, a: .5, v: 3.9, j: 7.3}],
    alku: ['Today we have cabbage soup. Tomorrow: cabbage soup. FOREVER.'], vihje: 'Three keys and two teachers. Watch both red cones!'},

  {id: 'music', nimi: 'Music Room', tyyli: 'musiikki', pimeys: .08, kartta: [
    '..............',
    '......DD....k.',
    '.q..........q.',
    '..dd.dd.dd.d..',
    'c....q........',
    '.dd.dd.dd.dd..',
    '........q...c.',
    '.sss.#....sss.',
    '.k...#.L......',
    '.sss.#....ss..',
    '...q.....q..c.',
    'P.P.P.P.......'], ulos: ['x', 1],
    opet: [{k: 8, laji: 'luokka', c: 7, r: 0, s: [4.2, 4], kaari: .6, n: 20, a: .5, v: 3.6, j: 7.5}, {k: 9, laji: 'kierto', reitti: [[0, 6], [13, 6, 1.2, V], [13, 4], [0, 4, 1.2, O]], n: 14, a: .52, v: 3.8, j: 7.5}],
    alku: ['Tap. Tap. Tap. Do you hear my pointer? It is counting YOUR steps.'], vihje: 'Listen to the tapping. When it stops, the teacher is on the move.'},

  {id: 'art', nimi: 'Art Room', tyyli: 'kuvis', pimeys: .08, kartta: [
    '......#.......',
    '.k....g...c...',
    '......#.......',
    '.dd.d.#.dd.dd.',
    '......#......k',
    '.d.dd.#.dd.dd.',
    'c.....#.......',
    '.dd.d.####g###',
    '..............',
    '.ss.L.dd.dd.d.',
    'k........c....',
    'P.P.P.P.....cw'], ulos: ['z', 12],
    opet: [{k: 10, laji: 'kierto', reitti: [[7, 0, 1, A], [13, 0], [13, 4], [7, 4, 1, A], [7, 2]], n: 14, a: .52, v: 3.8, j: 7.7}, {k: 11, laji: 'kierto', reitti: [[0, 4, 1, A], [5, 4], [5, 6, 1, A], [0, 6]], n: 13, a: .52, v: 3.4, j: 7.6}, {k: 0, laji: 'vartio', c: 13, r: 8, kk: [V, A, V, Y], s: 2.6, n: 15, a: .45, v: 3.6, j: 7.6}],
    alku: ['A masterpiece needs a frame. YOU need a locked gate.'], vihje: 'Step on the yellow switch to open the gates.'},

  {id: 'gym', nimi: 'The Gym', tyyli: 'sali', pimeys: .08, kartta: [
    'k......c......k',
    '..d..d...d..d..',
    '...............',
    '.d..dd.d.dd..d.',
    '...............',
    '..dd..d.d..dd..',
    'c.............c',
    '.d.dd..d..dd.d.',
    '...............',
    '..d..dd.dd..d..',
    '.......k.......',
    '.dd.dL...Ld.dd.',
    '...............',
    'P.P.P.P.....c..'], ulos: ['x', 0],
    opet: [{k: 12, laji: 'kierto', reitti: [[0, 2], [14, 2, .8, V], [14, 6], [0, 6, .8, O]], n: 15, a: .5, v: 4.6, j: 8}, {k: 13, laji: 'kierto', reitti: [[14, 8], [0, 8, .8, O], [0, 4], [14, 4, .8, V]], n: 15, a: .5, v: 4.6, j: 8}],
    alku: ['Faster! FASTER! Oh, you want to run? I am the FASTEST teacher in the school.'], vihje: 'Coaches are fast. Use the boxes and jump over them!'},

  {id: 'basement', nimi: 'The Basement', tyyli: 'kellari', pimeys: .25, kartta: [
    '..k..#.....c..k',
    '.ss..#..ss.ss..',
    '.....#.........',
    '.ss.....ss.ss.L',
    '.....#...q.....',
    '#.####.##.###.#',
    '..q......c.....',
    '.sss.ss.ss.sss.',
    'c...........q..',
    '.ss.sssLss.sss.',
    '.......q.......',
    '.ss.ss.ss.ss.k.',
    'P.P.P.P...c....'], ulos: ['z', 7],
    opet: [{k: 14, laji: 'kierto', reitti: [[0, 6], [14, 6, 1, V], [14, 8], [0, 8, 1, O]], n: 13, a: .5, v: 3.9, j: 8}, {k: 15, laji: 'kierto', reitti: [[6, 0, 1, A], [6, 4], [14, 4], [14, 2], [10, 2, 1, V], [10, 0]], n: 13, a: .5, v: 3.7, j: 8}, {k: 5, laji: 'kierto', reitti: [[0, 0, 1, A], [4, 0], [4, 4, 1, V], [0, 4]], n: 12, a: .5, v: 3.4, j: 7.9}],
    alku: ['I put new light bulbs everywhere. Now I can see EVERYTHING.'], vihje: 'Three teachers! Watch their red cones and move when they walk away.'},

  {id: 'principal', nimi: "The Principal's Office", tyyli: 'rehtori', pimeys: .08, kartta: [
    '..............k.',
    '.....DDD........',
    '...d.....d..ss..',
    '.d..dd.dd..d....',
    '..............c.',
    '####.##g##.#####',
    'c.......q......k',
    '.ss.dd.ss.dd.ss.',
    '................',
    '.dd.ssLss.dd.dd.',
    '.w......c......c',
    '.ss.dd.##.dd.ss.',
    'k...q.....q.....',
    'P.P.P.P......c..'], ulos: ['x', 0],
    opet: [{k: 16, laji: 'luokka', c: 7, r: 0, s: [4.2, 4], kaari: .7, n: 21, a: .5, v: 3.8, j: 8.4}, {k: 17, laji: 'kierto', reitti: [[0, 6, 1, O], [15, 6, 1, V], [15, 8], [0, 8]], n: 14, a: .5, v: 4.2, j: 8.2}, {k: 18, laji: 'kierto', reitti: [[15, 10, 1, V], [0, 10, 1, O], [0, 8], [15, 8]], n: 14, a: .5, v: 4.1, j: 8.2}],
    alku: ['So. You came all this way. I am the PRINCIPAL. This school has never lost a pupil.'], vihje: 'The last room! Find the keys and run home!'},

  {id: 'home', nimi: 'Home!', koti: 1, tyyli: 'koti', kartta: [
    'ss..#foo...s', 'd...#.DD....', '....#.DD....', 'd...#.......', '....#.......', '.....P.P.P..', 'd...#..ss...', 'd...#.......'], ulos: ['z', 9], opet: [{k: 19, laji: 'vanhempi', c: 8, r: 3, s: 99, kk: [A], v: 3, j: 8}, {k: 20, laji: 'vanhempi', c: 10, r: 3, s: 99, kk: [A], v: 3, j: 8}], alku: ['Welcome home, Sweetie! You made it! No more detention... until tomorrow.'], vihje: 'You escaped the school!'}
];
export const VIIMEINEN = TASOT.length - 2, KOTI = TASOT.length - 1; // viimeinen huone ja loppukohtaus
