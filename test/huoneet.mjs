// Todistaa, että jokaisesta huoneesta pääsee pois ilman mitään apuvälineitä ja kenenkään näkemättä.
// Opettajat kulkevat oikeilla säännöillä, ja haku etsii ruutu ruudulta reitin, jolla oppilas on joka hetki turvassa
// (myös kolmasosasekunnin liian aikaisin tai myöhään). Aja: node test/huoneet.mjs
import assert from 'node:assert/strict';
import {TASOT, VIIMEINEN} from '../js/tasot.js';
import * as P from '../js/saannot.js';
const DT = 1 / 3, KESTO = 170, N = Math.round(KESTO / DT);
for (let pv = 0; pv < 4; pv++) for (let i = 0; i <= VIIMEINEN; i++) { // päivästä toiseen opettajat nopeutuvat, neljännestä eteenpäin vauhti pysyy
  const T = P.lueTaso(i), {w, h} = T, nimi = TASOT[i].id; for (const r of TASOT[i].kartta) assert.equal(r.length, w, `${nimi}: rivin pituus`);
  assert.ok(T.tuolit.length >= 3 && T.kolikot.length >= 2, nimi); for (const d of T.t.opet) for (const [c, r] of d.reitti || [[d.c, d.r]]) assert.equal(P.ruutu(T, {sw: 0}, c, r), P.LATTIA, `${nimi}: opettaja esineen sisällä ${c},${r}`);
  let paras = null;
  // kytkimet: ensin suljettu, sitten auki. Opettajien reitit eivät riipu portista, joten yksi tallenne riittää.
  const M = {T, S: P.uusiS(T), P: [], opet: P.uudetOpet(T, () => 1), esineet: [], tarkka: 1, vauhti: 1 + pv * .06, viesti() {}, muuttui() {}, saako: () => 1}, kuvat = [];
  for (let n = 0; n < N; n++) { kuvat.push(M.opet.map(o => ({x: o.x, z: o.z, r: o.r, d: o.d, id: 1}))); for (let k = 0; k < 10; k++) P.askel(M, DT / 10); }
  const muisti = new Map(), nahty = (n, c, r, ky, sw) => { const a = ((n * h + r) * w + c) * 4 + (ky ? 1 : 0) + (sw ? 2 : 0); let v = muisti.get(a); if (v === undefined) { const S = {sw}, p = {x: T.X(c), z: T.Z(r), y: 0, kyyry: ky}; v = (kuvat[Math.min(n, N - 1)]).some(o => Math.hypot(o.x - p.x, o.z - p.z) < 2.6 || P.nakee({T, S, esineet: []}, o, p) > 0); muisti.set(a, v); } return v; };
  const turva = (n, c, r, ky, sw) => !nahty(Math.max(0, n - 1), c, r, ky, sw) && !nahty(n, c, r, ky, sw) && !nahty(n + 1, c, r, ky, sw);
  const kaikki = (1 << T.avaimet.length) - 1, alku = T.tuolit[0], ota = (c, r, m) => { T.avaimet.forEach((a, k) => { if (a.laji ? Math.hypot(a.c - c, a.r - r) <= 1 : a.c === c && a.r === r) m |= 1 << k; /* aamupala ja reppu yltävät viereiseen ruutuun */ }); return m; }, avain = (c, r, m, sw) => (((m << 1) + sw) * h + r) * w + c;
  let nyt = Array.from({length: N + 3}, () => new Map()); nyt[0].set(avain(alku.c, alku.r, 0, 0), [alku.c, alku.r, 0, 0]);
  haku: for (let n = 0; n < N; n++) for (const [, [c, r, m, sw]] of nyt[n]) {
    if (m === kaikki && c === T.ovi.c && r === T.ovi.r) { paras = n * DT; break haku; }
    for (const [e, f] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) { const C = c + e, R = r + f; if (P.ruutu(T, {sw}, C, R) !== P.LATTIA) continue; const mm = ota(C, R, m), s2 = sw || (T.kytkimet.some(k => k.c === C && k.r === R) ? 1 : 0), q = T.narisee.some(k => k.c === C && k.r === R), lisaa = k => { const a = avain(C, R, mm, s2); if (!nyt[n + k].has(a)) nyt[n + k].set(a, [C, R, mm, s2]); };
      if (!q && turva(n + 1, C, R, false, sw)) lisaa(1); if (e || f ? turva(n + 1, C, R, true, sw) && turva(n + 1, c, r, true, sw) && turva(n + 2, C, R, true, sw) : turva(n + 1, c, r, true, sw)) lisaa(e || f ? 2 : 1); }
  }
  console.log(`päivä ${pv + 1} huone ${String(i).padStart(2)} ${nimi.padEnd(10)} ${paras === null ? 'EI LÄPÄISTÄVISSÄ (' + new Set([...nyt[N - 1].values()].map(q => q[2])).size + ' avainyhdistelmää, ' + nyt[N - 1].size + ')' : paras.toFixed(0) + ' s näkymättömänä'}`); if (paras === null) process.exitCode = 1;
}
