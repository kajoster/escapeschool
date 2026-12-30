// Opettajat: pyöreät päät, punaiset silmät ja karttakeppi. Opettaja
// napauttaa sitä omaan kämmeneensä luokan edessä. Asennot sprite-arkilla: 0–1 seisoo ja kirjoittaa taululle, 2–7 kävelee,
// 8 huomasi, 9–14 napauttaa keppiä kämmeneen, 15 hämillään tai syö, 16–21 jahtaa tai taluttaa.
import * as T from '../vendor/three.min.js';
import {kopioi, liikuta} from './palikat.js';
import {asento} from './spritet.js';
const IHO = '#f2c9a0', KALPEA = '#ffe0c4', HARMAA = '#c98f68';
// tukka: nuttura, kalju, pysty, pitka, kihara, lippis, hattu, kruunu. lasit, viikset, viitta = lisukkeita.
export const OPET = [
  {nimi: 'Mr. Grimm', takki: '#3a3f5c', housut: '#23263c', iho: IHO, tukka: 'kalju', tv: '#2a2a33', solmio: '#c22b35', viikset: 1},
  {nimi: 'Miss Minus', takki: '#6a2c58', housut: '#33203a', iho: KALPEA, tukka: 'nuttura', tv: '#5a5f73', lasit: 1, hame: 1},
  {nimi: 'Mrs. Shush', takki: '#2f5a4a', housut: '#1d3a33', iho: IHO, tukka: 'nuttura', tv: '#b9b9c6', lasit: 1, hame: 1},
  {nimi: 'Mr. Dust', takki: '#6b5a3c', housut: '#3a3226', iho: HARMAA, tukka: 'pitka', tv: '#8b8792', solmio: '#3c4a2c'},
  {nimi: 'Dr. Fizzle', takki: '#e6ebf2', housut: '#4b5672', iho: KALPEA, tukka: 'pysty', tv: '#7bd34a', lasit: 1},
  {nimi: 'Mr. Creak', takki: '#4d5a6e', housut: '#2c3442', iho: HARMAA, tukka: 'hattu', tv: '#1d212c'},
  {nimi: 'Madam Cabbage', takki: '#dfe8dc', housut: '#7a9a5a', iho: IHO, tukka: 'kokki', tv: '#ffffff', hame: 1},
  {nimi: 'Mr. Gravy', takki: '#8a4a2c', housut: '#4a2a1e', iho: IHO, tukka: 'kalju', tv: '#5a3320', viikset: 1},
  {nimi: 'Maestro Doom', takki: '#1f1f2b', housut: '#15151e', iho: KALPEA, tukka: 'kihara', tv: '#e8e4da', solmio: '#ffffff', viitta: '#7a1626'},
  {nimi: 'Miss Sharp', takki: '#8a2438', housut: '#4a1422', iho: IHO, tukka: 'pitka', tv: '#1a1a22', hame: 1},
  {nimi: 'Miss Splash', takki: '#2d7f8c', housut: '#1d4a58', iho: KALPEA, tukka: 'kihara', tv: '#d8512a', lasit: 1, hame: 1},
  {nimi: 'Mr. Easel', takki: '#c07a2a', housut: '#54381f', iho: IHO, tukka: 'hattu', tv: '#7a1f2f', viikset: 1},
  {nimi: 'Coach Thunder', takki: '#c23030', housut: '#23262f', iho: IHO, tukka: 'lippis', tv: '#23262f'},
  {nimi: 'Coach Whistle', takki: '#2a59b8', housut: '#1d2433', iho: '#b98660', tukka: 'lippis', tv: '#f0c02a'},
  {nimi: 'Mr. Shadow', takki: '#4a5478', housut: '#2c3350', iho: HARMAA, tukka: 'hattu', tv: '#39415f', viitta: '#2f3654'},
  {nimi: 'Mrs. Cobweb', takki: '#514a66', housut: '#2d2940', iho: HARMAA, tukka: 'pitka', tv: '#d9d9e6', hame: 1},
  {nimi: 'Principal Dread', takki: '#17171f', housut: '#101018', iho: KALPEA, tukka: 'kruunu', tv: '#26262e', solmio: '#d01f2c', viitta: '#8a1020', viikset: 1},
  {nimi: 'Miss Ironside', takki: '#5a5f6b', housut: '#33363f', iho: KALPEA, tukka: 'nuttura', tv: '#1f2027', lasit: 1, hame: 1},
  {nimi: 'Mr. Frost', takki: '#4a6f92', housut: '#26384c', iho: HARMAA, tukka: 'pysty', tv: '#e8f2fa', solmio: '#1d2c44'},
  // vanhemmat, ensin kiltteinä ja sitten samat vihaisina (sama järjestys)
  ...[0, 1].flatMap(vihainen => [{nimi: 'Mom', takki: '#ff7ab0', housut: '#5a6ad8', iho: vihainen ? '#ff9a78' : '#ffd0a0', tukka: 'pitka', tv: '#a8582a', hame: 1, koti: 1, vihainen}, {nimi: 'Dad', takki: '#4fb0e8', housut: '#7a5a3c', iho: vihainen ? '#ff9070' : '#f2c090', tukka: 'pysty', tv: '#5a3a22', viikset: 1, koti: 1, vihainen}].map(q => ({...q, avain: q.nimi + vihainen})))
];
export const SILMAT = {y: 3.76, z: .74, x: .27}; // mistä silmien hehku lähtee
const PUNA = '#ff2a2a', MUSTA = '#2a2430', PALLO = {n: 18};
// Pyöreä pää. Tukka on hieman isompi pallo taaempana, ja sen päälle tulevat lisukkeet.
const tukka = (k, v, r = .8, y = .84, z = -.17) => k.p(r, v, 0, y, z, {...PALLO, t: 'tussi'});
function paa(k, A) {
  k.p(.76, A.iho, 0, .7, 0, PALLO);
  for (const s of [-1, 1]) { k.p(.19, '#ffffff', s * SILMAT.x, .74, .62, {n: 12}); k.b(.18, .2, .1, A.koti ? MUSTA : PUNA, s * SILMAT.x, .74, .76, A.koti ? {} : {t: 'valo'}); k.b(.4, A.vihainen ? .15 : .1, .14, A.viikset ? A.tv : MUSTA, s * .28, A.koti && !A.vihainen ? 1.14 : 1.04, .6, {rz: s * (A.vihainen ? .5 : A.koti ? -.12 : .2)}); if (A.lasit) k.o(.24, .035, MUSTA, s * .28, .74, .82); k.p(.14, A.iho, s * .76, .66, 0, {n: 8}); }
  k.p(.13, A.iho, 0, .54, .78, {n: 10}); if (A.viikset) k.b(.66, .14, .14, A.tv, 0, .33, .72); else if (A.vihainen) k.b(.4, .2, .1, '#7a1626', 0, .24, .66); else k.b(.36, .07, .08, A.koti ? '#c22b35' : MUSTA, 0, .3, .68); if (A.koti && !A.vihainen) for (const s of [-1, 1]) k.b(.09, .12, .08, A.viikset ? A.tv : '#c22b35', s * (A.viikset ? .36 : .2), .36, .69);
  const v = A.tv, t = {t: 'tussi'};
  if (A.tukka === 'kalju') { for (const s of [-1, 1]) k.p(.3, v, s * .56, .72, -.26, {n: 10, t: 'tussi'}); k.p(.5, v, 0, .62, -.42, {n: 12, t: 'tussi'}); }
  else if (A.tukka === 'nuttura') { tukka(k, v); k.p(.36, v, 0, 1.68, -.3, {n: 12, t: 'tussi'}); }
  else if (A.tukka === 'pitka') { tukka(k, v); for (const s of [-1, 1]) k.b(.26, 1.1, .6, v, s * .68, -.2, -.2, {...t, r: .1}); k.b(1.3, 1.2, .3, v, 0, -.3, -.6, {...t, r: .12}); }
  else if (A.tukka === 'pysty') { tukka(k, v); for (const [x, z, r] of [[-.45, .1, .5], [0, .15, 0], [.45, .1, -.5], [-.25, -.4, .3], [.3, -.4, -.3]]) k.b(.3, .56, .3, v, x, 1.36, z, {...t, rz: r, k: .5}); }
  else if (A.tukka === 'kihara') for (const [x, y, z] of [[-.5, 1.2, .2], [0, 1.4, .2], [.5, 1.2, .2], [-.72, .8, -.1], [.72, .8, -.1], [-.4, 1.3, -.35], [.4, 1.3, -.35], [0, .9, -.6], [-.5, .5, -.5], [.5, .5, -.5]]) k.p(.34, v, x, y, z, {n: 10, t: 'tussi'});
  else if (A.tukka === 'lippis') { tukka(k, A.takki, .82, .9, -.08); k.b(1, .1, .4, v, 0, 1.36, .66, {r: .04}); k.p(.12, v, 0, 1.72, -.08, {n: 8}); }
  else if (A.tukka === 'hattu') { tukka(k, v, .78, .76, -.16); k.l(1.02, 1.02, .12, v, 0, 1.18, 0, {n: 18}); k.l(.58, .7, .62, v, 0, 1.28, 0, {n: 18}); k.l(.71, .72, .16, A.takki, 0, 1.3, 0, {n: 18}); }
  else if (A.tukka === 'kokki') { k.l(.68, .68, .36, v, 0, 1.16, -.04, {n: 18}); for (const [x, z] of [[-.4, 0], [.4, 0], [0, .3], [0, -.4], [0, 0]]) k.p(.44, v, x, 1.7, z, {n: 12}); }
  else { tukka(k, v); for (const s of [-1, 1]) k.p(.34, v, s * .5, 1.44, 0, {n: 10, t: 'tussi'}); }
}
export const opettaja = {
  luo(A) {
    const g = new T.Group(), runko = new T.Group(), n = A.avain || A.nimi; g.add(runko);
    const jalka = s => { const q = kopioi('oj' + n + s, k => { k.b(.42, 1.36, .44, A.housut, 0, -1.36, 0, {t: 'tussi'}); k.b(.48, .22, .74, MUSTA, 0, -1.42, .12); }); q.position.set(s * .27, 1.42, 0); return q; }, vj = jalka(-1), oj = jalka(1);
    const keho = kopioi('ov' + n, k => { k.b(1.3, 1.66, .8, A.takki, 0, 1.3, 0, {t: 'tussi', k: .9}); if (A.hame) k.b(1.36, .84, .94, A.housut, 0, .72, 0, {t: 'tussi', k: .84}); else k.b(1.32, .4, .84, A.takki, 0, 1.06, 0, {t: 'tussi'}); k.b(.4, .5, .1, '#f2efe6', 0, 2.42, .37); if (A.solmio) k.b(.2, .9, .1, A.solmio, 0, 1.86, .43); for (const y of [1.5, 1.85]) k.b(.1, .1, .08, '#d8b23a', .3, y, .4); if (A.viitta) { k.b(1.7, 2.3, .16, A.viitta, 0, .6, -.5, {t: 'tussi', k: .8}); for (const s of [-1, 1]) k.b(.3, .7, .5, A.viitta, s * .46, 2.75, -.15, {rz: s * .3}); } });
    const p = kopioi('op' + n, k => paa(k, A)); p.position.y = 3.02;
    const kasi = s => { const q = kopioi('ok' + n + s, k => { k.b(.36, 1.12, .38, A.takki, 0, -1.02, 0, {t: 'tussi'}); k.b(.32, .34, .34, A.iho, 0, -1.34, 0); }); q.position.set(s * .8, 2.8, 0); return q; }, va = kasi(-1), oi = kasi(1);
    const keppi = kopioi('keppi', k => { k.b(.13, 2.7, .13, '#c98a3c', 0, -.3, 0); k.b(.2, .3, .2, '#e4283c', 0, 2.3, 0); k.b(.19, .4, .19, '#5a3318', 0, -.35, 0); });
    keppi.visible = !A.koti; runko.add(vj, oj, keho, p, va, oi, keppi); return Object.assign(g, {runko, vj, oj, keho, paa: p, va, oi, keppi, palloY: 4.6});
  },
  liikuta(h, i) {
    let y = 0, vino = 0, ny = 0, a = 0, b = 0, sa = .1, sb = -.1, j = 0, pv = 0, pz = 0; const K = h.keppi; K.rotation.set(0, 0, 0);
    if (i < 2) { y = i * .05; a = .05; b = -.5; K.position.set(.84, 1.6, .7); K.rotation.set(.3, 0, 0); if (i) pz = .06; } // keppi pystyssä kädessä
    else if (i < 8) { const f = (i - 2) / 6 * 6.283; j = Math.sin(f) * .6; y = Math.abs(Math.cos(f)) * .1; a = Math.sin(f) * .5; b = -.55; K.position.set(.84, 1.6, .74 + y); K.rotation.set(.35, 0, -.1); }
    else if (i === 8) { y = .12; pv = -.1; a = -.5; sa = .7; b = -1.6; K.position.set(.8, 2.8, 1.25); K.rotation.set(1.45, 0, 0); } // osoittaa: SINÄ!
    else if (i < 15) { const n = [1, .75, .3, 0, .12, .6][i - 9]; a = -1.15; sa = -.42; b = -1.05 - n * .25; sb = .06; K.position.set(.76, 2.15 + n * .4, 1.12); K.rotation.set(.1, 0, 1.42 - n * .85); pv = .08; y = n * .04; } // napauttaa kepillä omaan kämmeneen
    else if (i === 15) { a = -2.3; sa = -.35; b = .1; pz = .22; K.position.set(.86, 1.5, .1); K.rotation.set(-.4, 0, -.2); }
    else { const f = (i - 16) / 6 * 6.283; j = Math.sin(f) * .95; y = Math.abs(Math.cos(f)) * .22; vino = .2; a = -1.35 + Math.sin(f) * .2; sa = -.05; b = -1; K.position.set(.84, 2.1, 1.1); K.rotation.set(-.15, 0, -.2); pv = -.15; }
    h.runko.position.y = y; h.runko.rotation.set(vino, ny, 0); h.vj.rotation.x = j; h.oj.rotation.x = -j; h.va.rotation.set(a, 0, -sa); h.oi.rotation.set(b, 0, -sb); h.paa.rotation.set(pv, 0, pz);
  }
};
// tekoälykaverin hopeinen robottireppu, jossa on antenni
export const ROBOREPPU = {id: 'robo', f: k => { k.b(1.04, 1.08, .5, '#b9c6d6', 0, .8, -.62); k.b(.7, .4, .12, '#1c2140', 0, 1.1, -.9); for (const s of [-1, 1]) k.b(.16, .16, .1, '#3cffd0', s * .18, 1.22, -.95, {t: 'valo'}); k.b(.1, 2.7, .1, "#8593a8", .4, 1.8, -.8); k.p(.26, "#3cffd0", .4, 4.6, -.8, {t: 'valo'}); }};
// koulureppu oppilaan selkään
export const REPPU = v => ({id: 'koulu' + v, f: k => { k.b(.98, 1.02, .46, v, 0, .82, -.62, {t: 'kangas', r: .12}); k.b(.7, .44, .16, '#ffffff', 0, .92, -.9, {t: 'kangas'}); k.b(.3, .12, .1, '#1c2140', 0, 1.84, -.6); }});

// --- Oppilaat: pyöreä pää, tukka, iso hymy, palikkavartalo sekä erilliset kädet ja jalat. Paidan väri on pelaajan väri. ---
export const OPPILAS = [
  {iho: '#ffd0a0', tv: '#7a4420', tukka: 'siili', paita: '#ffcf1f', housut: '#2a5bc0'}, {iho: '#a8683e', tv: '#231a1c', tukka: 'kihara', paita: '#3f8ff5', housut: '#39405a'},
  {iho: '#ffdcb8', tv: '#e0702a', tukka: 'lippis', paita: '#4fbf48', housut: '#6a4a34'}, {iho: '#e0a878', tv: '#4a2a5c', tukka: 'saparot', paita: '#f062c8', housut: '#5a48a8'}
];
export const oppilas = {
  luo(A) {
    const g = new T.Group(), runko = new T.Group(), n = 'opp' + A.nimi, t = {t: 'tussi', r: .08}; g.add(runko);
    const jalka = s => { const q = kopioi(n + 'j' + s, k => { k.b(.52, .92, .56, A.housut, 0, -.92, 0, t); k.b(.56, .3, .78, A.kenka || '#f4f4f8', 0, -1, .1, {r: .08}); k.b(.58, .09, .82, A.kenka ? '#ffffff' : '#3a4058', 0, -1.02, .1); }); q.position.set(s * .29, 1, 0); return q; }, vj = jalka(-1), oj = jalka(1);
    const vartalo = kopioi(n + 'v', k => { k.b(1.2, 1.16, .66, A.paita, 0, .94, 0, t); k.b(1.22, .14, .68, '#1c2140', 0, .92, 0); k.b(.44, .34, .06, '#ffffff', 0, 1.4, .33, {r: .02}); });
    const paa = kopioi(n + 'p', k => {
      k.p(.86, A.iho, 0, .78, 0, {n: 20}); for (const s of [-1, 1]) { k.b(.2, .34, .1, '#1c1a26', s * .29, .72, .77, {r: .05}); k.b(.08, .1, .06, '#ffffff', s * .29 + .04, .92, .82, {r: .01}); k.p(.11, '#ff9a8a', s * .52, .55, .64, {n: 8}); k.b(.13, .11, .1, '#1c1a26', s * .21, .43, .76, {r: .02}); }
      k.b(.36, .1, .1, '#1c1a26', 0, .36, .78, {r: .02}); const v = A.tv, h = {n: 18, t: 'tussi'};
      if (A.tukka === 'kihara') for (const [x, y, z] of [[-.5, 1.4, .3], [0, 1.56, .35], [.5, 1.4, .3], [-.8, 1, -.1], [.8, 1, -.1], [-.4, 1.55, -.3], [.4, 1.55, -.3], [0, 1.1, -.65], [-.55, .7, -.55], [.55, .7, -.55]]) k.p(.4, v, x, y, z, {n: 10, t: 'tussi'});
      else { k.p(.91, v, 0, .94, -.19, h); if (A.tukka === 'siili') for (const [x, r] of [[-.42, .4], [0, .1], [.42, -.4]]) k.b(.4, .4, .5, v, x, 1.44, .3, {t: 'tussi', rz: r, rx: .5, k: .6}); }
      if (A.tukka === 'saparot') { for (const s of [-1, 1]) { k.p(.36, v, s * .98, 1.24, -.2, {n: 12, t: 'tussi'}); k.p(.28, v, s * 1.12, .84, -.22, {n: 10, t: 'tussi'}); k.b(.16, .24, .24, '#ffd21f', s * .84, 1.2, -.16); } k.b(1, .2, .3, v, 0, 1.24, .6, {t: 'tussi', r: .08}); }
      if (A.tukka === 'lippis') { k.p(.94, A.paita, 0, 1.06, -.1, h); k.b(1.06, .12, .62, '#2277ea', 0, 1.26, .92, {r: .05}); k.p(.12, '#2277ea', 0, 2, -.1, {n: 8}); }
    }); paa.position.y = 2;
    const kasi = s => { const q = kopioi(n + 'k' + s, k => { k.b(.38, .56, .42, A.paita, 0, -.5, 0, t); k.b(.34, .5, .38, A.iho, 0, -.92, 0, {r: .1}); }); q.position.set(s * .8, 2, 0); return q; }, va = kasi(-1), oi = kasi(1);
    runko.add(vj, oj, vartalo, paa, va, oi); if (A.selka) runko.add(kopioi('s' + A.selka.id, A.selka.f)); return Object.assign(g, {runko, paa, va, oi, jalka: vj, oj, vartalo, pallot: [], palloY: 4});
  },
  liikuta(h, i) { const s = asento(i), f = s.v ? Math.sin(s.t * 11) * (s.kyyry ? .5 : .95) : 0; liikuta(h, s); h.jalka.rotation.x = s.ilmassa ? .5 : -f; h.oj.rotation.x = s.ilmassa ? -.4 : f; }
};
