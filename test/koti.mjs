// Aamu kotona: äiti ja isä odottavat 10 s ja juoksevat sitten perään. Testi juoksee tavallisella vauhdilla ilman varusteita. Aja: node test/koti.mjs
import assert from 'node:assert/strict';
import * as P from '../js/saannot.js';
function aamu(viive, taydet = 1) { // lähtee sängystä viiveen jälkeen. Palauttaa [pääsikö, aika, puheet, jäikö kiinni]
  const T = P.lueTaso(0), p = {id: 0, x: T.tuolit[0].x, y: 0, z: T.tuolit[0].z, r: 0, v: 0, suoja: 2.5}, puheet = []; let id = 1, kiinni = 0, t = 0;
  const M = {T, S: P.uusiS(T), P: [p], opet: P.uudetOpet(T, () => id++), esineet: [], tarkka: 1, vauhti: 1, viesti(n, a, b) { if (n === 'puhui') puheet.push([+t.toFixed(1), b]); if (n === 'nappi') kiinni = t; }, muuttui() {}, saako: () => 1, uusiId: () => id++, palasi() {}, poistaEsine() {}};
  for (; t < 40 && !p.ulkona && !kiinni; t += 1 / 60) {
    if (t > viive && taydet) { const k = M.S.k.findIndex(k => k < 0), a = k < 0 ? T.ovi : T.avaimet[k], l = P.reitti(T, M.S, p.x, p.z, k < 0 ? T.X(a.c) : a.x, k < 0 ? T.Z(a.r) : a.z), [x, z] = l[0] || [a.x, a.z], d = Math.hypot(x - p.x, z - p.z) || 1, s = Math.min(d, 9 / 60); p.x += (x - p.x) / d * s; p.z += (z - p.z) / d * s; }
    P.askel(M, 1 / 60);
  } return [!!p.ulkona, t, puheet, kiinni];
}
const tulos = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 12].map(v => [v, ...aamu(v)]); for (const [v, ulos, t, , k] of tulos) console.log(`lähtö ${v} s: ${ulos ? 'ulkona' : 'kiinni'} ${t.toFixed(1)} s`);
assert.ok(tulos[0][1] && tulos[0][2] < 10, 'ehtii ennen kuin vanhemmat suuttuvat'); assert.ok(tulos.some(q => q[1] && q[2] > 10.5), 'takaa-ajosta voi selvitä'); assert.ok(tulos[3][1], 'pieni viivyttely ei haittaa');
const [ulos, t, puheet, kiinni] = aamu(0, 0); assert.ok(!ulos && kiinni > 10 && kiinni < 20); assert.deepEqual(puheet.slice(0, 2).map(q => q[1]), [0, 1]); assert.ok(puheet.some(q => q[1] === 2 && q[0] >= 9.9 && q[0] < 10.2)); console.log('koti ok, paikallaan pysyvä kiinni', kiinni.toFixed(1), 's');
