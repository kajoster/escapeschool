// Tekoälykaverit: yrittävät itsekin paeta ja auttavat vähän. Ei grafiikkaa, joten test/botit.mjs ajaa samaa koodia.
// Isännän laite ohjaa botteja. Ne väistävät punaisia keiloja, hakevat osan avaimista, astuvat kytkimelle, varoittavat,
// pelastavat kiinni jääneen ja houkuttelevat opettajan pierulla pois. Viimeiset avaimet jäävät aina pelaajalle.
import {C, LATTIA, ruutu, nakee, tuoli} from './saannot.js';
export const BOTTEJA = 3, BOTTI_ID = 901, NIMET = ['Robo Pip', 'Robo Dot', 'Robo Zip'];
export const SANAT = ['DUCK!', 'Got a key!', 'A key is here!', 'This way!', "I'll save you!", 'Hey teacher! *toot*', 'Phew!', 'Gate is open!', 'Oops!', 'Take this!'];
const [KYYRYYN, SAIN, TASSA, TANNE, PELASTAN, HOUKUTUS, , PORTTI, HUPS] = SANAT.keys();
const VAUHTI = 7, HIIPII = 4.2, KIIRE = 9.6, SUUNNAT = [[1, 0], [-1, 0], [0, 1], [0, -1]], hyp = Math.hypot, R = Math.random, SEIS = 1e9;
export const uusiBotti = i => ({id: BOTTI_ID + i, nro: i, bot: 1, x: 0, y: 0, z: 0, r: Math.PI, v: 0, lataus: 4, pn: 0, pieru: 0, kiinni: 0, suoja: 3, buf: []});
export function tuoliin(T, b, mieti = 0) { const a = tuoli(T, b.id); Object.assign(b, {x: a.x + .4, y: 0, z: a.z - .3, r: Math.PI, v: 0, kiinni: 0, kyyry: 0, suoja: 3, polku: [], maali: null, tavoite: null, odotus: 0, kauan: 0, ajatus: 0, tauko: mieti + R() * 2}); }
export function huoneAlkaa(T, b) { Object.assign(b, {ulkona: 0, apuT: 0, sanoT: 0, houkutusT: 15, ikä: 0}); tuoliin(T, b, 2.5 + b.nro * 3); }
export const botinAvaimia = T => T.avaimet.length >> 1; // korkeintaan puolet avaimista

// Mitkä ruudut opettajat näkevät: 0 turvassa, 1 turvassa vain kyyryssä, 2 näkyy
export function vaarat(M) {
  const {T, S} = M, g = new Uint8Array(T.w * T.h), silmat = [];
  for (const o of M.opet) { if ('vhd'.includes(o.tila)) continue; const katsoo = o.d.laji === 'luokka' && o.tila === 't', d = {...o.d, a: o.d.a * 1.3 + (katsoo && o.vaihe ? o.d.kaari : 0)}, r = katsoo && (o.varo || o.vaihe) ? 0 : o.r; silmat.push({...o, d, r}); if (o.nakyy === 1) silmat.push({...o, d, r, x: o.x + Math.sin(r) * C, z: o.z + Math.cos(r) * C}); }
  for (let r = 0; r < T.h; r++) for (let c = 0; c < T.w; c++) { if (ruutu(T, S, c, r) !== LATTIA) continue; const p = {id: -1, x: T.X(c), z: T.Z(r), y: 0, liikkuu: 1}, m = {T, S, esineet: M.esineet}; let v = 0; for (const o of silmat) { if (hyp(o.x - p.x, o.z - p.z) < 4) v = 2; else { p.kyyry = 0; if (nakee(m, o, p)) { p.kyyry = 1; v = Math.max(v, nakee(m, o, p) ? 2 : 1); } } if (v === 2) break; } g[r * T.w + c] = v; }
  return g;
}
// Halvin reitti joka ruutuun, kun näkyvissä kulkeminen maksaa paljon
function haku(T, S, g, a, rohkea) {
  const n = T.w * T.h, d = new Float64Array(n).fill(SEIS), e = new Int32Array(n).fill(-1), jono = [a]; d[a] = 0;
  while (jono.length) { let k = 0; for (let i = 1; i < jono.length; i++) if (d[jono[i]] < d[jono[k]]) k = i; const q = jono[k]; jono[k] = jono.at(-1); jono.pop(); const c = q % T.w, r = q / T.w | 0; for (const [i, j] of SUUNNAT) { if (ruutu(T, S, c + i, r + j) !== LATTIA) continue; const u = (r + j) * T.w + c + i, h = d[q] + (rohkea ? 1 : [1, 2, 16][g[u]]); if (h < d[u]) { if (d[u] === SEIS) jono.push(u); d[u] = h; e[u] = q; } } }
  return {d, e};
}
const polku = (T, h, a, b) => { const l = []; if (h.d[b] === SEIS) return l; if (a === b) return [a]; for (let q = b; q !== a; q = h.e[q]) l.push(q); return l.reverse(); };
function paras(T, h, f) { let p = -1, pd = -SEIS; for (let i = 0; i < h.d.length; i++) if (h.d[i] < SEIS) { const v = f(i, h.d[i]); if (v > pd) { pd = v; p = i; } } return p; }

const uskaltaa = b => b.odotus > 9 || b.kauan > 30; // liian pitkä odotus: juostaan vaikka keilan läpi
function sano(M, b, i, vali = 5) { if (b.sanoT > 0) return; b.sanoT = vali; M.viesti('sano', b.id, i); }
const vie = (M, p) => M.opet.find(o => o.id === p.kiinni && o.tila === 'v');

function mieti(M, b) { // valitsee maalin ja reitin
  const {T, S} = M, g = M.vaara, a = T.r(b.z) * T.w + T.c(b.x), xz = i => [T.X(i % T.w), T.Z(i / T.w | 0)], ihmiset = M.P.filter(p => !p.bot && !p.ulkona), ru = q => q.r * T.w + q.c;
  b.kiire = 0; const jahti = M.opet.find(o => o.tila === 'j' && o.kohde === b.id);
  if (jahti) { const h = haku(T, S, g, a, 1); b.kiire = 1; b.maali = 'pako'; b.polku = polku(T, h, a, paras(T, h, (i, d) => { const [x, z] = xz(i); return hyp(x - jahti.x, z - jahti.z) - d * 1.1 - (g[i] === 2 ? 6 : 0); })); return; }
  // kiinni jäänyt kaveri: juostaan opettajan luo
  const uhri = b.apuT > 0 ? null : M.P.filter(p => p !== b && p.kiinni && vie(M, p)).sort((p, q) => (p.bot || 0) - (q.bot || 0))[0];
  if (uhri) { const o = vie(M, uhri), h = haku(T, S, g, a, 1); b.kiire = 1; b.maali = 'apu'; b.polku = polku(T, h, a, T.r(o.z) * T.w + T.c(o.x)); sano(M, b, PELASTAN); return; }
  const rohkea = uskaltaa(b), h = haku(T, S, g, a, rohkea);
  if (g[a] === 2 && !rohkea) { b.maali = 'suoja'; b.polku = polku(T, h, a, paras(T, h, (i, d) => g[i] === 2 ? -SEIS / 2 : -d)); b.kiire = 1; return; }
  if (b.tauko > 0) { b.polku = []; return; }
  const muut = M.P.filter(p => p.bot && p !== b), saaliit = S.k.filter(k => k >= BOTTI_ID).length, varattu = muut.filter(p => String(p.maali).startsWith('avain')).length, tavoita = q => h.d[ru(q)] < SEIS;
  let m = null, k = null;
  if (S.ov) { m = 'ovi'; k = T.ovi; sano(M, b, TANNE, 7); }
  else if (!S.sw && T.kytkimet.length && b.ikä > 14 && tavoita(T.kytkimet[0]) && !muut.some(p => p.maali === 'kytkin')) { m = 'kytkin'; k = T.kytkimet[0]; }
  else {
    const vapaat = T.avaimet.map((q, i) => ({q, i})).filter(({q, i}) => S.k[i] < 0 && tavoita(q) && !muut.some(p => p.maali === 'avain' + i)).sort((p, q) => h.d[ru(p.q)] - h.d[ru(q.q)]);
    if (vapaat.length && saaliit + varattu < botinAvaimia(T)) { m = 'avain' + vapaat[0].i; k = vapaat[0].q; }
    else { // omat avaimet haettu: näytetään, missä seuraava on, tai pysytään pelaajan lähellä
      const l = T.avaimet.filter((q, i) => S.k[i] < 0 && tavoita(q)), p = ihmiset[0], q = b.nro % 2 || !p ? l[b.nro % (l.length || 1)] : p; if (q) { const x = q.x, z = q.z, avain = q !== p; m = avain ? 'opas' : 'seuraa'; const i = paras(T, h, (i, d) => { const [X, Z] = xz(i), e = hyp(X - x, Z - z); return -Math.abs(e - 4.5) * 3 - d * .4 - g[i] * 9; }); k = {c: i % T.w, r: i / T.w | 0}; if (avain && hyp(b.x - x, b.z - z) < 7 && p && hyp(p.x - b.x, p.z - b.z) < 22) sano(M, b, TASSA, 11); }
    }
  }
  if (m !== b.tavoite) { b.odotus = b.kauan = 0; b.tavoite = m; } b.maali = m; b.polku = k ? polku(T, h, a, ru(k)) : [];
}

export function botit(M, dt) { // yksi askel kaikille boteille, ennen sääntöjen askelta
  const L = M.P.filter(p => p.bot); if (!L.length) return; const {T} = M; M.vaaraT = (M.vaaraT || 0) - dt; if (M.vaaraT <= 0 || M.vaara?.length !== T.w * T.h) { M.vaaraT = .2; M.vaara = vaarat(M); }
  for (const b of L) {
    for (const k of ['apuT', 'sanoT', 'houkutusT', 'tauko']) b[k] -= dt; b.ikä += dt; b.kauan += dt; b.pieru = Math.max(0, b.pieru - dt * 3); if (b.ulkona) continue;
    if (b.kiinni) { const o = M.opet.find(o => o.id === b.kiinni); if (!o) { b.kiinni = 0; continue; } const k = Math.min(1, dt * 9); b.x += (o.x - Math.sin(o.r) * 1.7 - b.x) * k; b.z += (o.z - Math.cos(o.r) * 1.7 - b.z) * k; b.r = o.r; b.v = .8; b.kyyry = 0; b.polku = []; b.oli = 1; continue; }
    if (b.oli) { b.oli = 0; b.ajatus = 0; } if (ruutu(T, M.S, T.c(b.x), T.r(b.z)) !== LATTIA) palaaLattialle(M, b);
    if ((b.ajatus -= dt) <= 0) { b.ajatus = .25; mieti(M, b); auta(M, b); }
    liiku(M, b, dt);
  }
}
function palaaLattialle(M, b) { let p = null, pd = SEIS; for (let r = 0; r < M.T.h; r++) for (let c = 0; c < M.T.w; c++) if (ruutu(M.T, M.S, c, r) === LATTIA) { const d = hyp(M.T.X(c) - b.x, M.T.Z(r) - b.z); if (d < pd) { pd = d; p = [M.T.X(c), M.T.Z(r)]; } } if (p) [b.x, b.z] = p; b.polku = []; }
function auta(M, b) {
  const p = M.P.find(p => !p.bot && !p.ulkona && !p.kiinni && hyp(p.x - b.x, p.z - b.z) < 20); if (!p) return;
  for (const o of M.opet) { if (!'tmk'.includes(o.tila)) continue; const ep = o.ep[p.id] || 0; // varoitus ja houkutus
    if (!p.kyyry && !p.piilo && (ep > .15 || (o.varo && hyp(o.x - p.x, o.z - p.z) < o.d.n))) sano(M, b, KYYRYYN);
    if (ep > .4 && b.houkutusT <= 0 && hyp(o.x - b.x, o.z - b.z) < 15) { b.houkutusT = 25; b.sanoT = 0; sano(M, b, HOUKUTUS); M.botinPieru(b); } }
}
function liiku(M, b, dt) {
  const {T, S} = M, g = M.vaara, a = T.r(b.z) * T.w + T.c(b.x), n = b.polku[0]; b.v = 0; b.kyyry = g[a] === 1 && !b.kiire ? 1 : 0; if (n === undefined) return;
  if (!b.kiire && g[n] === 2 && g[a] < 2 && !uskaltaa(b)) { b.odotus += dt; return; } // odotetaan, että keila menee ohi
  const c = n % T.w, r = n / T.w | 0, x = T.X(c), z = T.Z(r); if (ruutu(T, S, c, r) !== LATTIA) { b.polku = []; return; }
  const lima = T.narisee.some(q => hyp(q.x - b.x, q.z - b.z) < 2.6 || hyp(q.x - x, q.z - z) < .1); b.kyyry = !b.kiire && (g[n] === 1 || g[a] === 1 || lima) ? 1 : 0;
  const v = b.kiire ? (b.maali === 'apu' ? KIIRE : 7.7) : b.kyyry ? HIIPII : VAUHTI, d = hyp(x - b.x, z - b.z), s = Math.min(d, v * dt); if (d > 1e-4) { b.x += (x - b.x) / d * s; b.z += (z - b.z) / d * s; const u = Math.atan2(x - b.x, z - b.z); if (d > .05) b.r += Math.atan2(Math.sin(u - b.r), Math.cos(u - b.r)) * Math.min(1, dt * 12); }
  b.v = 1; if (d - s < .06) { b.polku.shift(); if (!b.polku.length && !b.kiire) b.odotus = 0; }
}
// Mitä botti tekee, kun säännöt kertovat tapahtumasta
export function botinTapahtuma(M, n, a) {
  const b = i => M.P.find(p => p.bot && p.id === i);
  if (n === 'avain') { const q = b(a[1]); if (q) { q.tauko = 4 + R() * 5; q.sanoT = 0; sano(M, q, SAIN); } } else if (n === 'kytkin') { const q = M.P.find(p => p.bot && p.maali === 'kytkin'); if (q) { q.tauko = 2; sano(M, q, PORTTI); } } else if (n === 'huomasi') { const q = b(a[1]); if (q) { q.sanoT = 0; q.ajatus = 0; sano(M, q, HUPS); } }
}
