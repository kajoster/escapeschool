// Pelin säännöt ilman grafiikkaa: huoneen kartta, opettajien aivot, näkeminen, äänet, avaimet ja apuvälineet.
// Isännän laite ajaa tätä. Tiedosto ei tarvitse selainta, joten test/huoneet.mjs käyttää aivan samoja sääntöjä.
// Väkivaltaa ei ole: opettaja ei koske keneenkään muuten kuin taluttamalla kiinni jääneen takaisin tuoliin.
import {TASOT} from './tasot.js';
export const C = 3, JUOKSU = 9, HIIPI = 4.6, YRITYKSIA = 10, SADE = .7;
export const LATTIA = 0, SEINA = 1, MATALA = 2, KORKEA = 3, KAAPPI = 4, PORTTI = 5;
const LAJI = {'#': SEINA, d: MATALA, D: MATALA, s: KORKEA, L: KAAPPI, g: PORTTI, o: MATALA, f: KORKEA}, hyp = Math.hypot, rajaa = (v, a, b) => Math.max(a, Math.min(b, v));
export const kulma = d => Math.atan2(Math.sin(d), Math.cos(d));

// --- Kartta ---
export function lueTaso(i) {
  const t = TASOT[i], k = t.kartta, h = k.length, w = k[0].length, T = {i, t, w, h, ruudut: new Uint8Array(w * h), merkit: k.join(''), tuolit: [], avaimet: [], kolikot: [], narisee: [], kytkimet: [], kaapit: []};
  T.X = c => (c + .5 - w / 2) * C; T.Z = r => (r + .5 - h / 2) * C; T.c = x => Math.floor(x / C + w / 2); T.r = z => Math.floor(z / C + h / 2);
  const listat = {P: T.tuolit, k: T.avaimet, c: T.kolikot, q: T.narisee, w: T.kytkimet, L: T.kaapit};
  for (let r = 0; r < h; r++) for (let c = 0; c < w; c++) { const m = k[r][c]; T.ruudut[r * w + c] = LAJI[m] || LATTIA; listat[m]?.push({c, r, x: T.X(c), z: T.Z(r)}); }
  for (const [laji, c, r] of t.esineet || []) T.avaimet.push({c, r, x: T.X(c), z: T.Z(r), laji});
  const [s, n] = t.ulos; T.ovi = s === 'z' ? {s, c: n, r: 0, x: T.X(n), z: -h / 2 * C} : {s, c: 0, r: n, x: -w / 2 * C, z: T.Z(n)};
  return T;
}
export const ruutu = (T, S, c, r) => { if (c < 0 || r < 0 || c >= T.w || r >= T.h) return SEINA; const q = T.ruudut[r * T.w + c]; return q === PORTTI && S.sw ? LATTIA : q; };
export const uusiS = T => ({k: T.avaimet.map(() => -1), c: T.kolikot.map(() => 0), sw: 0, ov: T.avaimet.length ? 0 : 1, o: []});
export const tuoli = (T, id) => T.tuolit[id % T.tuolit.length];

// Näkeekö pisteestä toiseen? Korkeat esineet peittävät aina, matalat vain kyyryssä olevan.
export function esteeton(T, S, x0, z0, x1, z1, kyyry) {
  const d = hyp(x1 - x0, z1 - z0), n = Math.ceil(d / .3), cc = T.c(x1), rr = T.r(z1);
  for (let i = 1; i < n; i++) { const k = i / n, c = T.c(x0 + (x1 - x0) * k), r = T.r(z0 + (z1 - z0) * k), q = ruutu(T, S, c, r); if (q === LATTIA) continue; if (q !== MATALA) return false; if (kyyry && !(c === cc && r === rr)) return false; }
  return true;
}
// Keilan reuna yhteen suuntaan: [mihin asti näkee kyyryssä olevan, mihin asti seisovan]
export function sade(T, S, x, z, a, n) {
  const s = Math.sin(a) * .25, c = Math.cos(a) * .25; let m = 0; for (let d = .25; d < n; d += .25) { x += s; z += c; const q = ruutu(T, S, T.c(x), T.r(z)); if (q === LATTIA) continue; if (q !== MATALA) return [m || d, d]; if (!m) m = d; }
  return [m || n, n];
}
// Lyhin reitti ruudusta toiseen lattiaa pitkin. Jos maali on pulpetin päällä, mennään sen viereen.
export function reitti(T, S, x0, z0, x1, z1) {
  const {w, h} = T, a = rajaa(T.r(z0), 0, h - 1) * w + rajaa(T.c(x0), 0, w - 1), b = rajaa(T.r(z1), 0, h - 1) * w + rajaa(T.c(x1), 0, w - 1), tuli = new Int32Array(w * h).fill(-1), jono = [a]; tuli[a] = a; let paras = a, pd = 1e9;
  for (let i = 0; i < jono.length; i++) { const q = jono[i], c = q % w, r = q / w | 0, d = hyp(c - b % w, r - (b / w | 0)); if (d < pd) { pd = d; paras = q; } if (q === b) break; for (const [e, f] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const u = (r + f) * w + c + e; if (ruutu(T, S, c + e, r + f) === LATTIA && tuli[u] < 0) { tuli[u] = q; jono.push(u); } } }
  const l = []; for (let q = paras; q !== a; q = tuli[q]) l.push([T.X(q % w), T.Z(q / w | 0)]); return l.reverse();
}

// --- Opettajat ---
// tila: t = työssä, j = jahtaa, v = vie luokkaan, m = menee katsomaan ääntä, k = katselee ympärilleen, d = syö donitsia, h = hämillään
export const TYO = 0, KAVELEE = 1, JAHTAA = 2, VIE = 3, TUTKII = 4, SYO = 5, HAMILLAAN = 6, TAULU = 7; // näkyvä tila muille laitteille
export function uudetOpet(T, uusiId) {
  return T.t.opet.map((d, l) => { const [c, r] = d.laji === 'kierto' ? d.reitti[0] : [d.c, d.r]; return {id: uusiId(), l, d, x: T.X(c), y: 0, z: T.Z(r), r: d.laji === 'luokka' ? Math.PI : d.kk ? d.kk[0] : 0, f: 0, tila: 't', t: 0, i: 0, vaihe: 0, ep: {}, polku: null, nakyy: TYO}; });
}
const kaanny = (o, a, dt, v = 6) => { const d = kulma(a - o.r); o.r += rajaa(d, -v * dt, v * dt); return Math.abs(d) < .15; };
function kulje(M, o, x, z, v, dt) { // true = perillä
  const av = M.T.c(x) + '/' + M.T.r(z) + '/' + M.S.sw; if (o.pa !== av || !o.polku) { o.pa = av; o.polku = reitti(M.T, M.S, o.x, o.z, x, z); }
  let jaa = v * dt; while (jaa > 0 && o.polku.length) { const [X, Z] = o.polku[0], d = hyp(X - o.x, Z - o.z); if (d < 1e-6) { o.polku.shift(); continue; } kaanny(o, Math.atan2(X - o.x, Z - o.z), dt, 8); if (d <= jaa) { o.x = X; o.z = Z; jaa -= d; o.polku.shift(); } else { o.x += (X - o.x) / d * jaa; o.z += (Z - o.z) / d * jaa; jaa = 0; } }
  return !o.polku.length;
}
const vaihda = (o, tila, t = 0) => { o.tila = tila; o.t = t; o.polku = null; };
export const pilvessa = (M, p) => M.esineet.some(e => e.l === ESINE.pilvi && hyp(e.x - p.x, e.z - p.z) < 4.2);
export function nakee(M, o, p) {
  if (o.d.laji === 'vanhempi' || p.kiinni || p.ulkona || p.suoja > 0 || (p.piilo && p.nahty !== o.id) || (p.laatikko && !p.liikkuu) || pilvessa(M, p)) return 0;
  const dx = p.x - o.x, dz = p.z - o.z, d = hyp(dx, dz), n = o.d.n; if (d > n) return 0; const lahella = d < 1.9; if (!lahella && Math.abs(kulma(Math.atan2(dx, dz) - o.r)) > o.d.a) return 0;
  const kyyry = p.kyyry && !(p.y > .6); if (!esteeton(M.T, M.S, o.x, o.z, p.x, p.z, kyyry)) return 0; return (lahella ? 6 : 3.4 - 2.4 * d / n) * (kyyry ? .7 : 1) * (p.bot ? .6 : 1);
}
export function melu(M, x, z, r) { let n = 0; for (const o of M.opet) if (o.d.laji !== 'vanhempi' && 'tmk'.includes(o.tila) && hyp(o.x - x, o.z - z) < r) { vaihda(o, 'm'); o.kx = x; o.kz = z; n++; } return n; }

// Äiti ja isä: ensin kiltti kehotus, sitten kiire. Kiinni jäänyt viedään takaisin sänkyyn, eikä se vie yritystä.
export const PUHEET = ['Sweetie, now you need to go to school!', 'Hurry up, Sweetie!', 'GO TO SCHOOL! NOW!', 'You will be LATE!', 'Have a nice day, Sweetie!'];
function vanhempi(M, o, dt) {
  const {T, S} = M, d = o.d, l = M.P.filter(p => !p.bot && !p.kiinni && !p.ulkona).sort((a, b) => hyp(a.x - o.x, a.z - o.z) - hyp(b.x - o.x, b.z - o.z)), p = l[0], sano = i => M.viesti('puhui', o.id, i); o.odota ??= d.s; o.sanoT = (o.sanoT ?? 0) - dt;
  if (o.tila === 't') {
    const vanha = o.odota; o.odota -= dt; if (hyp(o.x - T.X(d.c), o.z - T.Z(d.r)) > .1) { o.nakyy = KAVELEE; kulje(M, o, T.X(d.c), T.Z(d.r), d.v * 1.5, dt); } else { o.nakyy = TYO; if (p) kaanny(o, Math.atan2(p.x - o.x, p.z - o.z), dt, 4); }
    const ohi = s => vanha > d.s - s && o.odota <= d.s - s; if (o.l === 0 && ohi(.4)) sano(0); if (o.l === 1 && ohi(5)) sano(1); if (o.odota <= 0 && p) { vaihda(o, 'j'); sano(2); o.sanoT = 3; if (o.l === 0) M.viesti('suuttui'); }
  } else { // juoksee lähimmän perään
    o.nakyy = JAHTAA; if (!p) { vaihda(o, 't'); o.odota = d.s; o.nakyy = KAVELEE; } else {
      const e = hyp(p.x - o.x, p.z - o.z); if (o.sanoT <= 0) { o.sanoT = 3.5; sano(o.l ? 3 : 2); }
      if (e < 5 && ruutu(T, S, T.c(p.x), T.r(p.z)) === LATTIA && esteeton(T, S, o.x, o.z, p.x, p.z, 1)) { o.polku = null; o.pa = ''; kaanny(o, Math.atan2(p.x - o.x, p.z - o.z), dt, 9); const k = Math.min(e, d.j * dt) / (e || 1); o.x += (p.x - o.x) * k; o.z += (p.z - o.z) * k; } else kulje(M, o, p.x, p.z, d.j, dt);
      if (e < (p.y > .6 ? 3.2 : 1.6) && !(p.suoja > 0)) { p.kiinni = o.id; o.kohde = p.id; vaihda(o, 'v'); const t = tuoli(T, p.id); o.vv = Math.max(8.5, reitti(T, S, o.x, o.z, t.x, t.z).length * C / 3.4); o.odota = d.s; M.viesti('nappi', p.id, o.id); }
    }
  }
  o.f = o.nakyy;
}
function opettaja(M, o, dt) {
  if (o.d.laji === 'vanhempi' && 'tj'.includes(o.tila)) return vanhempi(M, o, dt);
  const {T, S} = M, d = o.d; o.t += dt; let ep = 0;
  if ('tmkj'.includes(o.tila)) for (const p of M.P) { // epäilys kasvaa, kun oppilas on keilassa
    const n = nakee(M, o, p); let e = o.ep[p.id] || 0; e = n ? Math.min(1, e + n * M.tarkka * dt) : Math.max(0, e - dt * .55); o.ep[p.id] = e; ep = Math.max(ep, e);
    if (n && e >= 1 && o.tila !== 'j') { vaihda(o, 'j'); o.kohde = p.id; o.ohi = 0; o.kx = p.x; o.kz = p.z; M.nahty = 1; M.viesti('huomasi', o.id, p.id); }
  }
  if (o.tila !== 'v' && o.tila !== 'h') for (const e of M.esineet) if (e.l === ESINE.donitsi && hyp(e.x - o.x, e.z - o.z) < 9 && !e.syoja) { e.syoja = o.id; vaihda(o, 'd'); o.kx = e.x; o.kz = e.z; o.ruoka = e.id; o.ep = {}; }
  const K = o.tila; o.varo = 0;
  if (K === 't') {
    if (d.laji === 'kierto') { const [c, r, tauko = 0, suunta] = d.reitti[o.i]; o.nakyy = KAVELEE; if (ep > .3) { o.nakyy = TUTKII; } else if (o.vaihe) { o.nakyy = TYO; o.va = (o.va || 0) + dt; kaanny(o, (suunta ?? o.r) + (suunta === undefined ? 0 : Math.sin(o.va * 2) * .3), dt, 3.5); if (o.va > tauko) { o.vaihe = 0; o.va = 0; o.i = (o.i + 1) % d.reitti.length; o.polku = null; } } else if (kulje(M, o, T.X(c), T.Z(r), d.v * M.vauhti, dt)) { if (tauko) { o.vaihe = 1; o.va = 0; } else { o.i = (o.i + 1) % d.reitti.length; o.polku = null; } } }
    else if (hyp(o.x - T.X(d.c), o.z - T.Z(d.r)) > .1) { o.nakyy = KAVELEE; kulje(M, o, T.X(d.c), T.Z(d.r), d.v, dt); o.vaihe = 0; o.va = 0; }
    else { o.va = (o.va || 0) + dt; if (d.laji === 'luokka') { if (!o.vaihe) { o.nakyy = TAULU; kaanny(o, Math.PI, dt); o.varo = o.va > d.s[0] - .9 ? 1 : 0; if (o.va > d.s[0]) { o.vaihe = 1; o.va = 0; } } else { o.nakyy = TYO; kaanny(o, Math.sin(o.va * 1.5) * d.kaari, dt, 7); if (o.va > d.s[1] && ep < .3) { o.vaihe = 0; o.va = 0; } } } else { o.nakyy = TYO; kaanny(o, d.kk[o.vaihe], dt, 3); if (o.va > d.s && ep < .3) { o.va = 0; o.vaihe = (o.vaihe + 1) % d.kk.length; } } }
  } else if (K === 'j') {
    const p = M.P.find(p => p.id === o.kohde), n = p && nakee(M, o, p); o.nakyy = JAHTAA;
    if (!p || p.kiinni || p.ulkona) return vaihda(o, 'k');
    if (n || (o.ohi < .5 && !p.piilo)) { o.kx = p.x; o.kz = p.z; o.ohi = n ? 0 : o.ohi + dt; } else o.ohi += dt; if (p.piilo && o.ohi < .4) p.nahty = o.id; // näki, mihin kaappiin menit
    const e = hyp(p.x - o.x, p.z - o.z), suora = e < 5 && ruutu(T, S, T.c(p.x), T.r(p.z)) === LATTIA && esteeton(T, S, o.x, o.z, p.x, p.z, 1);
    if (suora && n) { o.polku = null; o.pa = ''; kaanny(o, Math.atan2(p.x - o.x, p.z - o.z), dt, 9); const k = Math.min(e, d.j * M.vauhti * dt) / (e || 1); o.x += (p.x - o.x) * k; o.z += (p.z - o.z) * k; } else if (kulje(M, o, o.kx, o.kz, d.j * M.vauhti, dt) && !n && o.ohi > .5) { p.nahty = 0; vaihda(o, 'k'); }
    if (e < (p.y > .6 || p.piilo ? 3.2 : 1.6) && (n || e < 1.6) && !(p.piilo && p.nahty !== o.id)) { p.kiinni = o.id; p.nahty = 0; o.kohde = p.id; vaihda(o, 'v'); const t = tuoli(T, p.id), l = reitti(T, S, o.x, o.z, t.x, t.z).length * C; o.vv = Math.max(8.5, l / 3.4); o.ep = {}; M.viesti('nappi', p.id, o.id); }
  } else if (K === 'v') { // taluttaa takaisin tuoliin
    o.nakyy = VIE; const p = M.P.find(p => p.id === o.kohde), t = tuoli(T, o.kohde); if (!p || p.kiinni !== o.id) return vaihda(o, 'h');
    const auttaja = M.P.find(q => q !== p && !q.kiinni && !q.ulkona && !q.piilo && !(q.bot && q.apuT > 0) && hyp(q.x - o.x, q.z - o.z) < 2.7); // kaveri pelastaa!
    if (auttaja) { if (auttaja.bot) auttaja.apuT = 30; vapauta(M, o, p); M.viesti('pelasti', p.id, auttaja.id); return; }
    if (kulje(M, o, t.x, t.z, o.vv, dt) || o.t > 7) { p.kiinni = 0; p.suoja = 2.5; vaihda(o, 'h'); M.palasi(p); }
  } else if (K === 'm') { o.nakyy = KAVELEE; if (ep > .3) o.nakyy = TUTKII; else if (kulje(M, o, o.kx, o.kz, d.v * 1.45 * M.vauhti, dt)) vaihda(o, 'k'); }
  else if (K === 'k') { o.nakyy = TUTKII; o.r += Math.sin(o.t * 2.6) * 2.1 * dt; if (o.t > 2.6) { vaihda(o, 't'); o.vaihe = 0; o.va = 0; } }
  else if (K === 'd') { const e = M.esineet.find(e => e.id === o.ruoka); o.nakyy = SYO; if (!e) return vaihda(o, 'k'); if (kulje(M, o, o.kx, o.kz, 6, dt)) { o.syo = (o.syo || 0) + dt; if (o.syo > 8) { o.syo = 0; M.poistaEsine(e); vaihda(o, 't'); } } else { o.syo = 0; o.nakyy = KAVELEE; } }
  else if (K === 'h') { o.nakyy = HAMILLAAN; o.r += dt * 2.4; if (o.t > 2.4) { vaihda(o, 't'); o.vaihe = 0; o.va = 0; } }
  o.f = o.nakyy | (Math.round(Math.min(1, ep) * 7) << 3) | o.varo << 6;
}
export function vapauta(M, o, p) { p.kiinni = 0; p.suoja = 3; vaihda(o, 'h'); }

// --- Apuvälineet, jotka jäävät huoneeseen ---
export const ESINE = {lennokki: 100, kello: 101, donitsi: 102, pilvi: 103};
export function kayta(M, laji, p) {
  if (M.esineet.length > 11 || p.kiinni || p.ulkona) return; const s = Math.sin(p.r), c = Math.cos(p.r), e = {id: M.uusiId(), l: ESINE[laji], x: p.x, y: 0, z: p.z, r: p.r, f: 0, t: 0};
  if (laji === 'lennokki') { e.vx = s * 15; e.vz = c * 15; e.y = 2.6; } if (laji === 'donitsi') for (const k of [2, 1, 0]) if (ruutu(M.T, M.S, M.T.c(p.x + s * k), M.T.r(p.z + c * k)) === LATTIA) { e.x = p.x + s * k; e.z = p.z + c * k; break; }
  M.esineet.push(e); M.viesti('kaytti', p.id, ESINE[laji] - 100, e.x, e.z);
}
function esine(M, e, dt) {
  e.t += dt;
  if (e.l === ESINE.lennokki) { if (!e.f) { const x = e.x + e.vx * dt, z = e.z + e.vz * dt, q = ruutu(M.T, M.S, M.T.c(x), M.T.r(z)); if ((q !== LATTIA && q !== MATALA) || e.t > 1.5) { e.f = 1; e.t = 0; e.y = .3; M.viesti('laskeutui', e.x, e.z); melu(M, e.x, e.z, 26); } else { e.x = x; e.z = z; e.y = 2.6 + Math.sin(e.t * 7) * .3; } } else if (e.t > 6) M.poistaEsine(e); }
  else if (e.l === ESINE.kello) { e.f = e.t > 3 ? 1 : 0; if (e.t > 3 && Math.floor(e.t) !== Math.floor(e.t - dt)) { M.viesti('soi', e.x, e.z); melu(M, e.x, e.z, 60); } if (e.t > 9) M.poistaEsine(e); }
  else if (e.l === ESINE.pilvi) { e.f = Math.min(7, e.t | 0); if (e.t > 9) M.poistaEsine(e); }
  else if (e.t > 40) M.poistaEsine(e);
}

// --- Yksi askel. M = {T, S, P, opet, esineet, tarkka, vauhti, viesti, palasi, poistaEsine, uusiId, saako} ---
export function askel(M, dt) {
  const {T, S} = M;
  for (const p of M.P) { if (p.suoja > 0) p.suoja -= dt; if (!p.piilo) p.nahty = 0; }
  for (const o of M.opet) opettaja(M, o, dt); for (const e of [...M.esineet]) esine(M, e, dt);
  for (const p of M.P) {
    if (p.kiinni || p.ulkona || p.piilo) continue; const r = p.magneetti ? 5.5 : 1.7, lahi = (a, s) => hyp(a.x - p.x, a.z - p.z) < s;
    T.avaimet.forEach((a, i) => { if (S.k[i] < 0 && (!p.bot || p.maali === 'avain' + i) && lahi(a, a.laji ? 3.2 : r) && (!p.magneetti || a.laji || esteeton(T, S, p.x, p.z, a.x, a.z, 0))) { S.k[i] = p.id; M.viesti('avain', i, p.id); M.muuttui(); if (S.k.every(k => k >= 0)) { S.ov = 1; M.viesti('ovi'); } } });
    T.kolikot.forEach((a, i) => { if (!S.c[i] && !p.bot && lahi(a, r)) { S.c[i] = 1; M.viesti('kolikko', i); M.muuttui(); } });
    if (!S.sw) for (const a of T.kytkimet) if (lahi(a, 1.7)) { S.sw = 1; M.viesti('kytkin', a.x, a.z); M.muuttui(); }
    if (!p.kyyry && !p.sukat && p.liikkuu && !(p.y > .3)) T.narisee.forEach((a, i) => { if (lahi(a, 1.5) && M.saako('q' + i, 1.6)) { M.viesti('narina', a.x, a.z); melu(M, a.x, a.z, 15); } });
    if (S.ov && (!p.bot || p.maali === 'ovi') && lahi(T.ovi, 2.1)) { p.ulkona = 1; S.o.push(p.id); M.viesti('ulos', p.id); M.muuttui(); }
  }
}
