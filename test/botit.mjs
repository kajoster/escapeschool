// Tekoälykaverit ilman selainta: pysyvät lattialla, jättävät viimeiset avaimet pelaajalle eivätkä juutu. Aja: node test/botit.mjs
import assert from 'node:assert/strict';
import {TASOT, VIIMEINEN} from '../js/tasot.js';
import * as P from '../js/saannot.js';
import * as B from '../js/botit.js';
let pelastuksia = 0;
for (let i = 1; i <= VIIMEINEN; i++) {
  const T = P.lueTaso(i), laske = {}, lkm = (n, a) => { laske[n] = (laske[n] || 0) + 1; B.botinTapahtuma(M, n, a); }, h = {id: 0, x: T.tuolit[0].x, y: 0, z: T.tuolit[0].z, r: 0, kyyry: 1, suoja: 1e9}, L = [0, 1].map(B.uusiBotti); let ulkona = 0, vieras = null, id = 1;
  const M = {T, S: P.uusiS(T), P: [h, ...L], opet: P.uudetOpet(T, () => id++), esineet: [], tarkka: 1, vauhti: 1, viesti: (n, ...a) => lkm(n, a), muuttui() {}, uusiId: () => id++, saako: () => 1, poistaEsine() {}, botinPieru() {}, palasi(p) { assert.ok(p.bot); B.tuoliin(T, p, 2); }};
  L.forEach(b => B.huoneAlkaa(T, b));
  const aja = s => { for (let t = 0; t < s; t += 1 / 30) { B.botit(M, 1 / 30); for (const p of M.P) p.liikkuu = p.v > .15; P.askel(M, 1 / 30); for (const b of L) if (!b.kiinni && P.ruutu(T, M.S, T.c(b.x), T.r(b.z)) !== P.LATTIA) vieras ??= [b.x, b.z]; } };
  aja(150); assert.equal(vieras, null, `${TASOT[i].id}: botti huonekalun sisällä`); const omat = M.S.k.filter(k => k >= B.BOTTI_ID).length, kiinni = laske.nappi || 0;
  assert.equal(omat, B.botinAvaimia(T), `${TASOT[i].id}: botit hakivat ${omat} avainta`); assert.ok(M.S.k.some(k => k < 0)); if (T.kytkimet.length) assert.ok(M.S.sw, 'portti auki');
  // pelaaja jää kiinni bottien lähellä: joku tulee apuun
  for (let y = 0; y < 6 && !L.some(b => b.kiinni); y++) { const b = L[0], o = M.opet[0]; b.apuT = 0; h.suoja = 0; Object.assign(h, {x: b.x, z: b.z, kiinni: o.id}); Object.assign(o, {x: b.x + 1, z: b.z, tila: 'v', kohde: 0, t: 0, vv: 8.5, polku: null}); const n = laske.pelasti || 0; aja(.3); if ((laske.pelasti || 0) > n) { pelastuksia++; break; } h.kiinni = 0; } h.suoja = 1e9; h.kiinni = 0;
  M.S.k.forEach((k, n) => { if (k < 0) M.S.k[n] = 0; }); M.S.ov = 1; for (ulkona = 0; ulkona < 200 && M.S.o.length < 2; ulkona++) aja(1); assert.equal(M.S.o.length, 2, `${TASOT[i].id}: botit pääsivät ulos`);
  console.log(`huone ${String(i).padStart(2)} ${TASOT[i].id.padEnd(10)} avaimia ${omat}/${T.avaimet.length}, kiinni ${kiinni} kertaa 150 s aikana, ulkona ${ulkona} s oven auettua`);
}
assert.ok(pelastuksia >= 5, 'pelastuksia ' + pelastuksia); console.log('botit ok, pelastuksia', pelastuksia);
