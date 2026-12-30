// Opettajat: pitkät ja kalpeat, punaiset hehkuvat silmät ja karttakeppi. Keppi on vain pelottavan näköinen: opettaja
// napauttaa sitä omaan kämmeneensä luokan edessä. Asennot sprite-arkilla: 0–1 seisoo ja kirjoittaa taululle, 2–7 kävelee,
// 8 huomasi, 9–14 napauttaa keppiä kämmeneen, 15 hämillään tai syö, 16–21 jahtaa tai taluttaa.
import * as T from '../vendor/three.min.js';
import {kopioi} from './palikat.js';
const IHO = '#e9d3bd', KALPEA = '#d8dcc4', HARMAA = '#c9c3cc';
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
  {nimi: 'Mr. Shadow', takki: '#262a3a', housut: '#171a26', iho: HARMAA, tukka: 'hattu', tv: '#0f1119', viitta: '#1a1d2b'},
  {nimi: 'Mrs. Cobweb', takki: '#514a66', housut: '#2d2940', iho: HARMAA, tukka: 'pitka', tv: '#d9d9e6', hame: 1},
  {nimi: 'Principal Dread', takki: '#17171f', housut: '#101018', iho: KALPEA, tukka: 'kruunu', tv: '#26262e', solmio: '#d01f2c', viitta: '#8a1020', viikset: 1},
  {nimi: 'Miss Ironside', takki: '#5a5f6b', housut: '#33363f', iho: KALPEA, tukka: 'nuttura', tv: '#1f2027', lasit: 1, hame: 1},
  {nimi: 'Mr. Frost', takki: '#4a6f92', housut: '#26384c', iho: HARMAA, tukka: 'pysty', tv: '#e8f2fa', solmio: '#1d2c44'}
];
export const SILMAT = {y: 3.8, z: .62, x: .27}; // mistä silmien hehku lähtee
const PUNA = '#ff1212', MUSTA = '#191722';
function paa(k, A) {
  k.b(1.24, 1.42, 1.12, A.iho, 0, 0, 0, {t: 'tussi', r: .16, k: .94});
  for (const s of [-1, 1]) { k.b(.4, .3, .1, '#3a1420', s * SILMAT.x, .62, .53); k.b(.24, .2, .1, PUNA, s * SILMAT.x, .67, .58, {t: 'valo'}); k.b(.5, .13, .16, A.viikset ? A.tv : MUSTA, s * .3, .94, .56, {rz: s * .38}); if (A.lasit) { k.b(.52, .07, .06, MUSTA, s * .3, .98, .64); k.b(.52, .07, .06, MUSTA, s * .3, .53, .64); k.b(.07, .5, .06, MUSTA, s * .56, .53, .64); } }
  k.b(.2, .3, .26, A.iho, 0, .4, .6); k.b(.64, .09, .08, MUSTA, 0, .2, .56); for (const s of [-1, 1]) k.b(.09, .16, .08, MUSTA, s * .33, .1, .56); if (A.viikset) k.b(.74, .15, .14, A.tv, 0, .3, .6);
  const v = A.tv, t = {t: 'tussi'};
  if (A.tukka === 'kalju') { for (const s of [-1, 1]) k.b(.2, .5, .8, v, s * .62, .62, -.12, t); k.b(1.2, .5, .2, v, 0, .62, -.56, t); }
  else if (A.tukka === 'nuttura') { k.b(1.34, .4, 1.22, v, 0, 1.2, -.03, t); k.b(1.34, .9, .3, v, 0, .5, -.5, t); k.b(.7, .56, .66, v, 0, 1.5, -.18, t); }
  else if (A.tukka === 'pitka') { k.b(1.36, .34, 1.22, v, 0, 1.24, -.03, t); for (const s of [-1, 1]) k.b(.24, 1.5, .9, v, s * .68, -.1, -.14, t); k.b(1.36, 1.6, .28, v, 0, -.2, -.56, t); }
  else if (A.tukka === 'pysty') { k.b(1.3, .24, 1.16, v, 0, 1.28, 0, t); for (const [x, z, r] of [[-.45, .2, .5], [0, .25, 0], [.45, .2, -.5], [-.25, -.3, .3], [.3, -.3, -.3]]) k.b(.3, .66, .3, v, x, 1.36, z, {...t, rz: r, k: .5}); }
  else if (A.tukka === 'kihara') { for (const [x, y, z] of [[-.5, 1.2, .2], [0, 1.36, .1], [.5, 1.2, .2], [-.66, .8, -.1], [.66, .8, -.1], [-.4, 1.2, -.4], [.4, 1.2, -.4], [0, .8, -.6], [-.5, .5, -.5], [.5, .5, -.5]]) k.b(.6, .52, .56, v, x, y, z, {...t, r: .18}); }
  else if (A.tukka === 'lippis') { k.b(1.34, .42, 1.24, A.takki, 0, 1.24, 0, t); k.b(1.1, .12, .4, v, 0, 1.3, .7); k.b(.24, .2, .24, '#ffffff', .5, -.12, .5); }
  else if (A.tukka === 'hattu') { k.b(1.9, .14, 1.8, v, 0, 1.22, 0); k.b(1.2, .72, 1.1, v, 0, 1.3, 0, {...t, k: .86}); k.b(1.22, .16, 1.12, A.takki, 0, 1.34, 0); }
  else if (A.tukka === 'kokki') { k.b(1.3, .34, 1.2, v, 0, 1.2, 0); k.b(1.56, .62, 1.46, v, 0, 1.46, 0, {t: 'tussi', r: .2}); }
  else { k.b(1.32, .4, 1.2, v, 0, 1.2, -.02, t); for (const s of [-1, 1]) k.b(.34, .74, .34, v, s * .46, 1.38, -.05, {...t, rz: -s * .3, k: .3}); }
}
export const opettaja = {
  luo(A) {
    const g = new T.Group(), runko = new T.Group(), n = A.nimi; g.add(runko);
    const jalka = s => { const q = kopioi('oj' + n + s, k => { k.b(.42, 1.36, .44, A.housut, 0, -1.36, 0, {t: 'tussi'}); k.b(.48, .22, .74, MUSTA, 0, -1.42, .12); }); q.position.set(s * .27, 1.42, 0); return q; }, vj = jalka(-1), oj = jalka(1);
    const keho = kopioi('ov' + n, k => { k.b(1.3, 1.66, .8, A.takki, 0, 1.3, 0, {t: 'tussi', k: .9}); if (A.hame) k.b(1.36, .84, .94, A.housut, 0, .72, 0, {t: 'tussi', k: .84}); else k.b(1.32, .4, .84, A.takki, 0, 1.06, 0, {t: 'tussi'}); k.b(.4, .5, .1, '#f2efe6', 0, 2.42, .37); if (A.solmio) k.b(.2, .9, .1, A.solmio, 0, 1.86, .43); for (const y of [1.5, 1.85]) k.b(.1, .1, .08, '#d8b23a', .3, y, .4); if (A.viitta) { k.b(1.7, 2.3, .16, A.viitta, 0, .6, -.5, {t: 'tussi', k: .8}); for (const s of [-1, 1]) k.b(.3, .7, .5, A.viitta, s * .46, 2.75, -.15, {rz: s * .3}); } });
    const p = kopioi('op' + n, k => paa(k, A)); p.position.y = 3.02;
    const kasi = s => { const q = kopioi('ok' + n + s, k => { k.b(.36, 1.12, .38, A.takki, 0, -1.02, 0, {t: 'tussi'}); k.b(.32, .34, .34, A.iho, 0, -1.34, 0); }); q.position.set(s * .8, 2.8, 0); return q; }, va = kasi(-1), oi = kasi(1);
    const keppi = kopioi('keppi', k => { k.b(.13, 2.7, .13, '#c98a3c', 0, -.3, 0); k.b(.2, .3, .2, '#e4283c', 0, 2.3, 0); k.b(.19, .4, .19, '#5a3318', 0, -.35, 0); });
    runko.add(vj, oj, keho, p, va, oi, keppi); return Object.assign(g, {runko, vj, oj, keho, paa: p, va, oi, keppi, palloY: 4.6});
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
// koulureppu oppilaan selkään
export const REPPU = v => ({id: 'koulu' + v, f: k => { k.b(.98, 1.02, .46, v, 0, .82, -.62, {t: 'kangas', r: .12}); k.b(.7, .44, .16, '#ffffff', 0, .92, -.9, {t: 'kangas'}); k.b(.3, .12, .1, '#1c2140', 0, 1.84, -.6); }});
