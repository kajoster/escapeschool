// Escape School: pelin kulku, ohjaus, kamera, moninpeli ja valikot. Rakenne on sama kuin Juhlapelissä (js/main.js).
// Säännöt ovat tiedostossa saannot.js, huoneet tiedostossa tasot.js ja ulkonäkö tiedostoissa koulu.js ja hahmot.js.
import * as T from '../vendor/three.min.js';
import {TASOT, VIIMEINEN, KOTI} from './tasot.js';
import * as P from './saannot.js';
import {ASUT, PALLOT, hehkuKorkeus, hehkuVoima, purku} from './palikat.js';
import {rakenna, ESINEET} from './koulu.js';
import * as B from './botit.js';
import {OPET, opettaja, OPPILAS, oppilas, REPPU, ROBOREPPU, SILMAT} from './hahmot.js';
import {VARUSTEET, VALINEET, PIERUT} from './kauppa.js';
import {arkki, Joukko, asentoNyt, muotokuva, vapautaMuut, savy, varjoSuunta, CP, SP} from './spritet.js';
import {valo, salama, paivitaValot, valoja, U as VU} from './valot.js';
import {kuvaa, ilma, valotus} from './kuvaus.js';
import * as N from './nayttamo.js';
import * as H from './hiukkaset.js';
import {net, host, join, leave, broadcast, toHost, toPlayer, toHostFast, toPlayerFast, silence, katkaise, PELAAJIA} from './verkko.js';
import {cleanCode} from './sanat.js';
import {unlock, sleep, sound, fart, sfx, setTune, huuto} from './aanet.js';
const SIVU = /^https?:$/.test(location.protocol) ? location.origin + location.pathname : 'https://pierupojat.fi/escapeschool/';
const $ = id => document.getElementById(id), nyt = () => performance.now(), rajaa = (v, a, b) => Math.max(a, Math.min(b, v)), pyor = v => Math.round(v * 100) / 100, R = Math.random, yksi = a => a[R() * a.length | 0], hyp = Math.hypot, {kulma} = P;
const rauha = matchMedia('(prefers-reduced-motion: reduce)').matches, kosketus = matchMedia('(pointer: coarse)').matches, num = v => typeof v === 'number' && isFinite(v);

// --- Tallennus: vain tämän selaimen muistiin. l = huone, pv = monesko koulupäivä, y = käytetyt yritykset ---
const muisti = {nimi: 'Pupil', asu: 0, aani: true, musiikki: true, kolikot: 0, omat: {}, valineet: {}, valittu: 0, l: 0, pv: 0, y: 0, botit: 2, siemen: R() * 4e9 | 0};
try { Object.assign(muisti, JSON.parse(localStorage.getItem('escapeschool') || '{}')); } catch { /* ei muistia */ }
if (!(muisti.l >= 0 && muisti.l <= VIIMEINEN)) muisti.l = 0; if (![0, 1, 2, 3].includes(muisti.botit)) muisti.botit = 2;
const talleta = () => { try { localStorage.setItem('escapeschool', JSON.stringify(muisti)); } catch { /* ei muistia */ } };
sound.on = muisti.aani; sound.music = muisti.musiikki;
const on = id => !!muisti.omat[id];
const profiili = () => ({n: muisti.nimi, c: muisti.asu, k: on('turbo') ? 2 : on('kengat') ? 1 : 0, m: on('magneetti') ? 1 : 0, q: on('sukat') ? 1 : 0, s: muisti.siemen >>> 0});
const siisti = p => ({n: String(p?.n || 'Pupil').slice(0, 12), c: ASUT[p?.c] ? p.c : 0, k: [1, 2].includes(p?.k) ? p.k : 0, m: p?.m ? 1 : 0, q: p?.q ? 1 : 0, b: p?.b ? 1 : 0, s: num(p?.s) ? p.s >>> 0 : 1}); // vieraan laitteen tieto siistitään aina
function kolikoita(n) { muisti.kolikot += n; talleta(); $('kolikot').textContent = muisti.kolikot; const e = $('kolikkoNappi'); e.classList.remove('hyppy'); void e.offsetWidth; e.classList.add('hyppy'); }

// --- Näyttämö ---
const kangas = $('kuva'), piirturi = new T.WebGLRenderer({canvas: kangas, antialias: false, powerPreference: 'high-performance'});
piirturi.shadowMap.enabled = true; piirturi.shadowMap.type = T.PCFShadowMap; piirturi.shadowMap.autoUpdate = false; piirturi.toneMapping = T.NeutralToneMapping; piirturi.toneMappingExposure = 1.05; piirturi.info.autoReset = false; piirturi.setClearColor('#8fb8e8');
const kohtaus = new T.Scene(), kamera = new T.OrthographicCamera(-1, 1, 1, -1, 1, 190), aurinko = new T.DirectionalLight('#fff', 2), taivasvalo = new T.HemisphereLight('#fff', '#888', 1.5);
aurinko.castShadow = true; aurinko.shadow.mapSize.setScalar(kosketus ? 1536 : 2048); Object.assign(aurinko.shadow.camera, {left: -40, right: 40, top: 40, bottom: -40, near: 1, far: 140}); aurinko.shadow.bias = -.0006; aurinko.shadow.normalBias = .05;
kohtaus.add(aurinko, aurinko.target, taivasvalo, H.kuutiot, N.lava, N.hehkut);
let laatu = kosketus ? 1 : 0, omaLaatu = false, ppu = 30, zoom = 1.2; const puolikas = 11.5, LAADUT = [2, 1.35, 1.1, .9, .72]; // laatu säätyy itse, jos laite ei pysy perässä
function koko() { const pr = Math.min(devicePixelRatio || 1, LAADUT[laatu]); piirturi.setPixelRatio(pr); piirturi.setSize(innerWidth, innerHeight, false); valoja.max = [12, 11, 9, 7, 5][laatu]; piirturi.shadowMap.needsUpdate = true; rajaus(); }
function rajaus() { const h = innerHeight, a = innerWidth / h, hh = puolikas * zoom * (a < 1 ? 1.35 : a < 1.3 ? 1.1 : 1); kamera.top = hh; kamera.bottom = -hh; kamera.left = -hh * a; kamera.right = hh * a; kamera.updateProjectionMatrix(); ppu = h * piirturi.getPixelRatio() / (2 * hh); hehkuKorkeus.value = N.hehkuH.value = ppu; }
addEventListener('resize', () => koko());

// --- Hahmot ovat spritejä ---
const arkit = new Map(), kaytossa = new Set();
function joukko(avain, asu, tekija) { let q = arkit.get(avain); if (!q) { const a = arkki(piirturi, avain, asu, null, tekija); kaytossa.add(a.avain); q = {j: new Joukko(a, kohtaus), a}; arkit.set(avain, q); } return q; }
const KENGAT = ['', '#ff3b4e', '#ffd21f'], REPUT = ['#e4283c', '#e23fd2', '#ffd21f', '#2277ea'];
const pelaajaArkki = p => { const A = ASUT[p.c]; return joukko(`p${p.c}|${p.k}|${p.b}`, {...A, ...OPPILAS[p.c], nimi: A.nimi + p.k + (p.b ? 'b' : ''), kenka: KENGAT[p.k], selka: p.b ? ROBOREPPU : REPPU(REPUT[p.c])}, oppilas); }, openArkki = i => joukko('o' + i, OPET[i], opettaja);

// --- Huone ---
let taso = null; // {T: kartta, g: näyttämö, valot}
function vaihda(l) {
  if (taso) { kohtaus.remove(taso.g); purku(taso.g); for (const q of arkit.values()) q.j.pois(); arkit.clear(); kaytossa.clear(); } N.tyhjaa(); H.tyhjenna();
  const K = P.lueTaso(l), h = rakenna(K); taso = {T: K, t: K.t, g: h.o, valot: h.valot, X: h.X, Z: h.Z}; kohtaus.add(h.o); for (const q of [mina, ...pelaajat.values()]) q.arkki = null; for (const d of K.t.opet) { openArkki(d.k); if (d.laji === 'vanhempi') openArkki(d.k + 2); } valaistus(); koko(); keilat.forEach(k => { k.g.visible = false; });
}
function valaistus() { // valot ovat päällä: joka huone on valoisa, kellari vain vähän hämärämpi
  const t = taso.t, koti = t.aamu || t.koti, pim = t.pimeys || 0; aurinko.color.set(koti ? '#ffe2b0' : '#fff0d8'); aurinko.intensity = 2.4; taivasvalo.color.set(koti ? '#fff4e0' : '#f6f8ff'); taivasvalo.groundColor.set(koti ? '#c09a78' : '#b0a090'); taivasvalo.intensity = 1.5;
  aurinko.position.set(24, 52, 32); aurinko.target.position.set(0, 0, 0); varjoSuunta.value.set(-.35, -.45); VU.pimeys.value = pim; hehkuVoima.value = 1; savy.value.set('#ffffff');
  ilma.usvaV.value.set('#a9d4ff').convertLinearToSRGB(); ilma.sadeV.value.set('#fff0c8'); ilma.sateet.value = .16; ilma.usva.value = koti ? .1 : .04; ilma.kauko.value = .3; ilma.raja.value = Math.max(taso.X, taso.Z) + 9; valotus.value = koti ? .95 : 1;
}

// --- Pelaajat ---
const pelaajat = new Map(); // muut pelaajat: tunnus -> tila
const mina = {id: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, r: Math.PI, v: 0, ilma: false, kyyry: 0, piilo: 0, laatikko: 0, kiinni: 0, suoja: 0, tanssi: 0, lataus: 4, pn: 0, pieru: 0, p: null};
const poista = id => { pelaajat.delete(id); };
function lisaaPelaaja(id, p) { let q = pelaajat.get(id); if (!q) { q = {id, x: 0, y: 0, z: 0, r: 0, v: 0, lataus: 4, pn: undefined, pieru: 0, kiinni: 0, suoja: 3, buf: []}; pelaajat.set(id, q); } q.p = siisti(p); q.magneetti = q.p.m; q.sukat = q.p.q; q.arkki = null; return q; }
const ihmisia = () => [...pelaajat.values()].filter(q => !q.p.b).length; // muut oikeat pelaajat, ei botteja
const kaikki = () => { mina.id = oma(); return [mina, ...pelaajat.values()]; };

// --- Maailman tila W. Isäntä laskee sen, ja muut saavat sen aina kokonaisena, joten katkos ei jätä mitään sekaisin. ---
// l = huone, pv = koulupäivä, r = juokseva numero (vaihtuu, kun huone alkaa), ph = vaihe, tl = vaiheen aika, y = käytetyt yritykset, s = huoneen tila
let W = null, tahraa = false, seurId = 1, jono = [], oliot = [], aika = 0;
const isanta = () => net.mode !== 'guest', oma = () => net.mode === 'guest' ? net.id : 0;
const uusiMaailma = (l, pv, y = 0) => ({l, pv, r: (W?.r || 0) + 1, ph: l === KOTI ? 'koti' : 'peli', tl: l === KOTI ? 24 : 0, y, s: P.uusiS(P.lueTaso(l))});
const raja = () => P.YRITYKSIA * (ihmisia() + 1); // jokainen kaveri tuo joukkueelle 10 yritystä lisää
const viesti = (n, ...a) => { jono.push([n, ...a.map(v => num(v) ? pyor(v) : v)]); tapahtuma(n, a); if (n !== 'sano') B.botinTapahtuma(M, n, a); };
const kerrat = new Map(), M = { // tätä säännöt käyttävät
  botinPieru(b) { b.pn++; puhallus(b, .7); pierunMelu(b); },
  get T() { return taso.T; }, get S() { return W.s; }, P: [], opet: [], esineet: [], tarkka: 1, vauhti: 1, viesti, muuttui() { tahraa = true; }, uusiId: () => seurId++,
  saako(k, s) { if ((kerrat.get(k) || 0) > aika) return false; kerrat.set(k, aika + s); return true; }, poistaEsine(e) { const i = M.esineet.indexOf(e); if (i >= 0) M.esineet.splice(i, 1); },
  palasi(p) { if (taso.t.aamu) { viesti('luokkaan', p.id, W.y); tahraa = true; if (net.mode === 'solo') { W.s = {...P.uusiS(taso.T), c: W.s.c}; M.opet = P.uudetOpet(taso.T, M.uusiId); kotiT = aikaN; } else { W.s.k = W.s.k.map(k => k === p.id ? -1 : k); W.s.ov = W.s.k.every(k => k >= 0) ? 1 : 0; } return; }
    // opettaja toi oppilaan tuoliin: yritys on käytetty ja huone alkaa alusta
    if (p.bot) { B.tuoliin(taso.T, p, 2); viesti('luokkaan', p.id, W.y); return; } W.y++; tahraa = true; viesti('luokkaan', p.id, W.y); if (W.y >= raja()) { W.ph = 'alusta'; W.tl = 5.5; viesti('alusta'); return; }
    if (net.mode === 'solo') { W.s = {...P.uusiS(taso.T), c: W.s.c}; M.opet = P.uudetOpet(taso.T, M.uusiId); M.esineet = []; for (const b of botit()) B.huoneAlkaa(taso.T, b); } else { W.s.k = W.s.k.map(k => k === p.id ? -1 : k); W.s.ov = W.s.k.every(k => k >= 0) ? 1 : 0; }
  }
};
let kotiT = 0;
function kierros() { // huone alkaa kaikilla laitteilla
  kotiT = aikaN;   kerrat.clear(); if (isanta()) { M.opet = P.uudetOpet(taso.T, M.uusiId); M.esineet = []; const d = Math.min(3, W.pv); M.tarkka = 1 + d * .15; M.vauhti = 1 + d * .06; tahraa = true; M.vaara = null; for (const q of pelaajat.values()) { q.kiinni = 0; q.suoja = 3; if (q.bot) B.huoneAlkaa(taso.T, q); } apuun = 0; } oliot = [];
  tuoliin(); mina.ulkona = 0; Object.assign(mina, {lataus: 4, piilo: 0, laatikko: 0}); vihjeNyt = taso.t.vihje; vihjeT = 14; hudAvain = ''; setTune(taso.t.aamu || taso.t.koti ? 'koti' : 'koulu', false);
  if (isanta() && net.mode !== 'guest' && tila === 'peli' && W.l !== KOTI) { Object.assign(muisti, {l: W.l, pv: W.pv, y: W.y}); talleta(); }
  if (tila === 'peli') { alkupuhe(); if (W.l === KOTI) kotona(); }
}
function tuoliin() { const a = P.tuoli(taso.T, oma()), n = oma() / taso.T.tuolit.length | 0; Object.assign(mina, {x: a.x + n * .5, y: 0, z: a.z - n * .4, vx: 0, vy: 0, vz: 0, r: taso.t.koti ? Math.PI / 4 : Math.PI, kiinni: 0, kyyry: 0, piilo: 0, laatikko: 0, ilma: false, tanssi: 0, suoja: 2.5}); }
const tauko = () => net.mode === 'solo' && !!(paneeli || puhe?.este) && tila === 'peli';
// Tekoälykaverit elävät isännän laitteella muiden pelaajien joukossa. Aamulla kotona niitä ei ole.
const botit = () => [...pelaajat.values()].filter(q => q.bot); let apuun = 0;
function oikeaMaara() {
  const n = tila === 'peli' && !taso.t.aamu ? Math.min(muisti.botit, B.BOTTEJA) : 0, l = botit(); if (l.length === n) return; for (const b of l.slice(n)) { poista(b.id); W.s.o = W.s.o.filter(o => o !== b.id); W.s.k = W.s.k.map(k => k === b.id ? 0 : k); }
  for (let i = l.length; i < n; i++) { const b = B.uusiBotti(i); b.p = siisti({n: B.NIMET[i], c: (muisti.asu + 1 + i) % ASUT.length, b: 1, s: 77 + i * 991}); pelaajat.set(b.id, b); B.huoneAlkaa(taso.T, b); if (W.ph === 'koti') b.tanssi = 1; } tahraa = true; hudAvain = ''; if (net.mode === 'host') broadcast({t: 'pl', pl: nimet()});
}
function isannoi(dt) {
  aika += dt; oikeaMaara();
  if (W.ph === 'peli') {
    M.P = tila === 'peli' ? kaikki().filter(p => p === mina || p.bot || p.buf.length) : []; for (const p of M.P) { p.liikkuu = p.v > .15; p.ulkona = W.s.o.includes(p.id) ? 1 : 0; } mina.magneetti = on('magneetti'); mina.sukat = on('sukat');
    for (let jaa = dt; jaa > 0 && W.ph === 'peli'; jaa -= .034) { B.botit(M, Math.min(.034, jaa)); P.askel(M, Math.min(.034, jaa)); } lahjoita();
    const ihmiset = M.P.filter(p => !p.bot), sisalla = ihmiset.filter(p => !W.s.o.includes(p.id)).length;
    if (W.ph === 'peli' && ihmiset.length > sisalla) { if (!W.tl) W.tl = 30; W.tl -= dt; if (!sisalla || W.tl <= 0) { W.ph = 'lapi'; W.tl = 2.6; tahraa = true; viesti('lapi', W.y ? 10 : 15); } }
  } else if ((W.tl -= dt) <= 0) {
    if (W.ph === 'lapi') uusiHuone(W.l + 1, W.pv); else if (W.ph === 'alusta') uusiHuone(0, W.pv); else if (W.ph === 'koti') uusiHuone(0, W.pv + 1);
  }
  oliot = [...M.opet, ...M.esineet];
}
function lahjoita() { // epäonnistumisen jälkeen lähellä oleva botti antaa kerran huoneessa apuvälineen
  if (apuun || !W.y || !taso.t.opet.length) return; for (const b of botit()) { const p = !b.kiinni && !b.ulkona && M.P.find(p => !p.bot && !p.kiinni && !p.ulkona && hyp(p.x - b.x, p.z - b.z) < 5.5); if (p && b.ikä > 4) { apuun = 1; viesti('sano', b.id, 9); viesti('lahja', p.id, R() * 3 | 0, b.id); return; } }
}
function uusiHuone(l, pv, y = 0) { W = uusiMaailma(l, pv, y); vaihda(l); kierros(); if (net.mode === 'host') laheta(); }

// --- Kertatapahtumat, jotka näkyvät ja kuuluvat kaikille ---
const kuuluu = (x, z, m = 30) => rajaa(1.1 - hyp(x - mina.x, z - mina.z) / m, 0, 1), kuka = id => kaikki().find(p => p.id === id), nimi = id => id === oma() ? 'You' : kuka(id)?.p?.n || 'A friend', openNimi = id => { const o = oliot.find(o => o.id === id); return o && taso.t.opet[o.l] ? OPET[taso.t.opet[o.l].k].nimi : 'The teacher'; };
const TAP = {
  sano: (id, i) => { const p = kuka(id); if (p && B.SANAT[i]) { p.sanoo = {i, t: aikaN}; if (hyp(p.x - mina.x, p.z - mina.z) < 24) sfx.pling(); } },
  puhui: (o, i) => { const q = oliot.find(q => q.id === o); if (q && P.PUHEET[i]) { q.sanoo = {i, t: aikaN}; sfx.pling(); } }, suuttui: () => { sfx.huomasi(); tarise(.3); ilmoita('RUN TO THE EXIT!', 1500); vihjeNyt = 'Mom and Dad are angry! Run to the EXIT!'; vihjeT = 8; },
  huomasi: (o, id) => { if (kuka(id)?.p?.b) return; sfx.huomasi(); if (id === oma()) { ilmoita('RUN!', 900); tarise(.3); } },
  nappi: (id, o) => { if (kuka(id)?.p?.b) return; sfx.kiinni(); if (id !== oma()) { ilmoita(`${nimi(id)} got caught!\nTouch them to help!`, 1800); return; } mina.kiinni = o; mina.piilo = mina.kyyry = mina.laatikko = 0; mina.kiinniT = 0; irti(); if (muisti.valineet.passi > 0 && !taso.t.aamu) { muisti.valineet.passi--; talleta(); piirraValineet(); komento('passi'); return; } ilmoita(`${openNimi(o)} got you!\nBack to ${taso.t.aamu ? 'bed' : 'your chair'}…`, 2200); },
  luokkaan: (id, y) => { if (id !== oma()) return; tuoliin(); sfx.tumps(); H.pollahdys(mina.x, .4, mina.z, '#cfd3e6', 14, 4); if (taso.t.aamu) { ilmoita('Back in bed!\nBe faster this time!', 1700); return; } const n = raja() - y; if (n > 0) ilmoita(`Try again!\n${n} ${n === 1 ? 'try' : 'tries'} left`, 1700); if (isanta()) { muisti.y = y; talleta(); } },
  pelasti: (id, a) => { sfx.vapaa(); const p = kuka(id); if (p) H.konfetti(p.x, 2, p.z, ['#ffd21f', '#3fae3a', '#fff'], 40); if (id === oma()) { mina.kiinni = 0; mina.suoja = 3; } ilmoita(id === oma() ? `${nimi(a)} saved you! RUN!` : `${nimi(a)} saved ${nimi(id)}!`, 1700); },
  passi: id => { sfx.vapaa(); if (id === oma()) { mina.kiinni = 0; mina.suoja = 3; ilmoita('HALL PASS!\nThe teacher must let you go.', 1900); } },
  avain: (i, id) => { sfx.avain(); const a = taso.T.avaimet[i]; if (!a) return; if (a.laji === 'muro') sfx.nam(); salama(a.x, a.z, '#ffc928', 1.6, 10); H.poks(a.x, 1.4, a.z, '#ffd21f', 24); const n = W.s.k.filter(k => k < 0).length - (isanta() ? 0 : 1); if (n > 0) ilmoita(a.laji === 'muro' ? 'Yum! Now grab your backpack.' : a.laji ? 'Backpack ready!' : `${n} more ${n === 1 ? 'key' : 'keys'}!`, 1300); },
  ovi: () => { sfx.ovi(); const o = taso.T.ovi; salama(o.x, o.z, '#3cff7a', 2, 14, 1.2); ilmoita(taso.t.aamu ? 'Time to go to school!' : 'The door is OPEN!\nGet out!', 1700); vihjeNyt = taso.t.aamu ? 'Walk out of the green door.' : 'Go to the green EXIT door!'; vihjeT = 12; },
  kolikko: i => { sfx.coin(); const a = taso.T.kolikot[i]; if (a) H.poks(a.x, 1.2, a.z, '#ffd21f', 10); kolikoita(1); },
  kytkin: (x, z) => { sfx.ovi(); salama(x, z, '#ffd21f', 1.6, 10); ilmoita('The gate opened!', 1300); }, narina: (x, z) => { sfx.narina(); H.pollahdys(x, .3, z, '#7ae04a', 18, 5); renkaat.push({x, z, t: 0, c: '#8fe85a', r: 15}); },
  ulos: id => { sfx.flag(); if (id === oma()) { mina.ulkona = 1; mina.kiinni = 0; if (net.mode !== 'solo') ilmoita('You are out!\nWaiting for the others…', 2200); } else ilmoita(`${nimi(id)} got out!`, 1400); H.konfetti(taso.T.ovi.x, 2, taso.T.ovi.z, ['#ffd21f', '#3fae3a', '#e23fd2', '#fff'], 40); },
  lapi: n => { sfx.win(); const l = W.l; window.tilasto?.(`huone ${l} läpi`); if (l) kolikoita(rajaa(n | 0, 0, 20)); ilmoita(!l ? 'Off to school…' : `YOU ESCAPED!\n+${rajaa(n | 0, 0, 20)} coins${n > 10 ? ' (first try!)' : ''}`, 2500); }, alusta: () => { irti(); sfx.kiinni(); ilmoita('All tries are used!\nBEEP BEEP! It is morning again.', 5200); },
  kaytti: (id, l, x, z) => { if (l === 0) sfx.swing(); else if (l === 3) { fart(1, .8, 'any'); for (let i = 0; i < 40; i++) savua(x, z); } else sfx.tumps(); }, laskeutui: (x, z) => { sfx.hihat(); renkaat.push({x, z, t: 0, c: '#ffffff', r: 26}); }, soi: (x, z) => { sfx.soi(.5 + .5 * kuuluu(x, z)); renkaat.push({x, z, t: 0, c: '#ff5a5a', r: 26}); },
  lahja: (id, v, a) => { if (id !== oma() || !VALINEET[v]) return; muisti.valineet[VALINEET[v].id] = (muisti.valineet[VALINEET[v].id] || 0) + 1; talleta(); piirraValineet(); sfx.buy(); if (a !== id) ilmoita(`${nimi(a)} gave you:\n${VALINEET[v].nimi}!`, 1800); },
  huuto: (id, i) => { const p = kuka(id); if (!p || !HUUDOT[i]) return; p.huuto = {i, t: aikaN}; huuto(i, p.p.s, id === oma() ? 1 : rajaa(kuuluu(p.x, p.z), .12, 1)); }
};
function tapahtuma(n, a) { if (!Object.hasOwn(TAP, n) || !a.every(num)) return; TAP[n](...a); }
const renkaat = []; let tarina_t = 0; const tarise = v => { if (!rauha) tarina_t = Math.max(tarina_t, v * .5); }, savua = (x, z) => { const a = R() * 6.3, r = Math.sqrt(R()) * 3.8; H.hiukka(x + Math.sin(a) * r, .4 + R() * 1.4, z + Math.cos(a) * r, 0, .5 + R(), 0, yksi(PIERUT), .7 + R() * .8, 1.4, {g: 0, k: 1, kasva: .6}); };
// Pelaajan pyynnöt isännälle: apuväline, passi, lahja
function komento(...d) { const i = KOMENNOT.indexOf(d[0]); if (isanta()) tee(mina, i, d[1]); else toHost({t: 'k', d: [i, d[1] | 0], a: omaPaketti()}); }
const KOMENNOT = ['lennokki', 'kello', 'donitsi', 'pilvi', 'passi', 'anna'];
function tee(p, i, v) { if (W.ph !== 'peli') return; const k = KOMENNOT[i]; if (i >= 0 && i < 4) P.kayta(M, k, p); else if (k === 'passi') { const o = M.opet.find(o => o.id === p.kiinni); if (o) { P.vapauta(M, o, p); viesti('passi', p.id); } } else if (k === 'anna' && VALINEET[v]) { const q = kaikki().filter(q => q !== p && !q.ulkona && !q.p.b).sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; viesti('lahja', q && hyp(q.x - p.x, q.z - p.z) < 6 ? q.id : p.id, v, p.id); } }

// --- Oma liike lasketaan heti tällä laitteella, joten ohjaus ei viivästy huonollakaan yhteydellä ---
const napit = {}, ohja = {x: 0, z: 0}; let puskuri = 0, maalla = 0, tahde = 0, jalki = 0;
const maa = (x, z) => P.ruutu(taso.T, W.s, taso.T.c(x), taso.T.r(z)) === P.MATALA ? 1.5 : 0, nopeus = () => P.JUOKSU * (on('turbo') ? 1.55 : on('kengat') ? 1.25 : 1);
function tormaa(o) { // huonekalut ovat ruudun kokoisia. Matalan päälle pääsee hyppäämällä.
  const K = taso.T, s = P.SADE, c0 = K.c(o.x), r0 = K.r(o.z); for (let r = r0 - 1; r <= r0 + 1; r++) for (let c = c0 - 1; c <= c0 + 1; c++) { if (c < 0 || r < 0 || c >= K.w || r >= K.h) continue; const q = P.ruutu(K, W.s, c, r); if (q === P.LATTIA || (q === P.MATALA && o.y >= 1.1)) continue; const h = 1.38, X = K.X(c), Z = K.Z(r), nx = rajaa(o.x, X - h, X + h), nz = rajaa(o.z, Z - h, Z + h), dx = o.x - nx, dz = o.z - nz, d = hyp(dx, dz); if (d >= s) continue;
    if (d > 1e-4) { o.x = nx + dx / d * s; o.z = nz + dz / d * s; } else { const a = o.x - X, b = o.z - Z; if (Math.abs(a) > Math.abs(b)) o.x = X + Math.sign(a || 1) * (h + s); else o.z = Z + Math.sign(b || 1) * (h + s); } }
  o.x = rajaa(o.x, -taso.X + s, taso.X - s); o.z = rajaa(o.z, -taso.Z + s, taso.Z - s);
}
function liiku(dt) {
  mina.suoja = Math.max(0, isanta() && W.ph === 'peli' ? mina.suoja : mina.suoja - dt); if (mina.laatikko > 0) { mina.laatikko -= dt; if (mina.laatikko <= 0) { mina.laatikko = 0; H.pollahdys(mina.x, 1, mina.z, '#c08a4a', 20); } }
  if (mina.kiinni) { // opettaja taluttaa: kuljetaan perässä
    const o = oliot.find(o => o.id === mina.kiinni), s = o && (isanta() ? o : toista(o)); mina.kiinniT += dt; if (!s || mina.kiinniT > 9) { if (!isanta()) mina.kiinni = 0; return; } const k = Math.min(1, dt * 9), x = s.x - Math.sin(s.r) * 1.7, z = s.z - Math.cos(s.r) * 1.7, vx = x - mina.x, vz = z - mina.z; mina.x += vx * k; mina.z += vz * k; mina.y = Math.max(0, mina.y - dt * 8); mina.r = s.r; mina.v = .8; mina.vx = mina.vz = 0; return;
  }
  let x = ohja.x + (napit.oikea ? 1 : 0) - (napit.vasen ? 1 : 0), z = ohja.z + (napit.alas ? 1 : 0) - (napit.ylos ? 1 : 0); const l = hyp(x, z); if (l > 1) { x /= l; z /= l; } if (paneeli || puhe?.este || mina.ulkona || W.ph === 'alusta' || W.ph === 'lapi') x = z = 0; if (mina.piilo) { if (hyp(x, z) > .5 && aikaN - mina.piiloT > .5) piiloon(); x = z = 0; }
  const X = (x + z) * Math.SQRT1_2, Z = (z - x) * Math.SQRT1_2, v = Math.min(1, hyp(x, z)), nop = mina.laatikko ? 3.6 : mina.kyyry ? P.HIIPI * (on('sukat') ? 1.4 : 1) : nopeus(), k = 1 - Math.exp(-dt * (mina.ilma ? 5 : 12));
  mina.vx += (X * nop - mina.vx) * k; mina.vz += (Z * nop - mina.vz) * k; if (v > .1) { mina.r += kulma(Math.atan2(X, Z) - mina.r) * Math.min(1, dt * 13); mina.tanssi = 0; } mina.v = Math.min(1, hyp(mina.vx, mina.vz) / nop);
  puskuri -= dt; maalla -= dt; if (puskuri > 0 && maalla > 0 && !mina.piilo) { mina.vy = 10.4; puskuri = maalla = 0; mina.kyyry = mina.tanssi = 0; sfx.jump(); }
  mina.vy -= 25 * dt; mina.x += mina.vx * dt; mina.z += mina.vz * dt; const vanha = mina.y; mina.y += mina.vy * dt; tormaa(mina); const m = maa(mina.x, mina.z), pohja = vanha >= m - .45 ? m : 0; if (mina.y <= pohja && mina.vy <= 0) { if (mina.ilma && mina.vy < -8) sfx.tumps(); mina.y = pohja; mina.vy = 0; mina.ilma = false; maalla = .1; } else mina.ilma = mina.y > pohja + .05;
  if (mina.lataus < 4 && (tahde += dt * .5 * (on('pavut') ? 2 : 1)) >= 1) { tahde = 0; mina.lataus++; }
}
function pieraise() { if (tila !== 'peli' || paneeli || mina.kiinni || mina.piilo || mina.ulkona || W.ph === 'alusta') return; if (mina.lataus < 1) { sfx.no(); return; } mina.lataus--; mina.pn++; mina.tanssi = mina.kyyry = 0; mina.vy = mina.ilma ? Math.max(mina.vy, 0) * .3 + 9 : 11.6; mina.y += .02; mina.ilma = true; maalla = 0; puhallus(mina, 1); pierunMelu(mina); }
const pierunMelu = q => { if (isanta() && W.ph === 'peli') P.melu(M, q.x, q.z, 16); };
function puhallus(q, vol) { q.pieru = 1; const s = Math.sin(q.r), c = Math.cos(q.r); H.pieru(q.x - s * .7, q.y + 1.2, q.z - c * .7, -s, -c, 26, PIERUT); fart(.25 + R() * .6, vol); renkaat.push({x: q.x, z: q.z, t: 0, c: '#a9e07e', r: 16}); }
const kaapilla = () => taso.T.kaapit.some(k => hyp(k.x - mina.x, k.z - mina.z) < 3.3) && mina.y < .5;
function piiloon() { mina.piilo = mina.piilo ? 0 : 1; mina.piiloT = aikaN; mina.kyyry = 0; mina.vx = mina.vz = 0; sfx.tumps(); }
function toiminto() { if (tila !== 'peli' || paneeli || mina.kiinni || mina.ulkona) return; if (W.ph === 'koti') { mina.tanssi = mina.tanssi ? 0 : 1; return; } if (mina.piilo || (kaapilla() && !mina.ilma)) { piiloon(); return; } if (mina.ilma) return; mina.tanssi = 0; mina.kyyry = mina.kyyry ? 0 : 1; if (mina.kyyry) sfx.kuiske(); }
const valineita = () => VALINEET.map((v, i) => ({...v, i, n: muisti.valineet[v.id] || 0})).filter(v => v.n > 0);
function valittu() { const l = valineita().filter(v => v.id !== 'passi'); return l.find(v => v.i === muisti.valittu) || l[0]; }
function kaytaValine() { if (tila !== 'peli' || paneeli || mina.kiinni || mina.piilo || mina.ulkona || W.ph !== 'peli') return; const v = valittu(); if (!v) { ilmoita('No tools!\nBuy some in the shop.', 1300); sfx.no(); return; } if (v.id === 'laatikko') { if (mina.laatikko) return; mina.laatikko = 12; mina.kyyry = 0; sfx.tumps(); } else { if (oliot.length > taso.t.opet.length + 10) return; komento(v.id); } muisti.valineet[v.id]--; talleta(); piirraValineet(); }
const lahikaveri = () => net.mode !== 'solo' && [...pelaajat.values()].some(q => !q.ulkona && !q.p.b && hyp(q.x - mina.x, q.z - mina.z) < 4.5);
function annaValine() { const v = valittu(); if (!v || !lahikaveri() || W.ph !== 'peli') return; muisti.valineet[v.id]--; talleta(); piirraValineet(); ilmoita(`You gave: ${v.nimi}`, 1200); komento('anna', v.i); }
const HUUDOT = [['Hi!', '♪'], ['Come!', '!'], ['Wow!', '★'], ['Thanks', '♥'], ['Help!', '?'], ['Hihi', '☺']]; let huutoT = 0;
function huuda(i) { if (nyt() - huutoT < 350) return; huutoT = nyt(); $('huudot').hidden = true; if (isanta()) viesti('huuto', 0, i); else { toHost({t: 'h', i}); tapahtuma('huuto', [oma(), i]); } }

// --- Nopea kaista: sijainnit 20 kertaa sekunnissa, sama tapa kuin Juhlapelissä ---
let lahetys = 0, wAika = 0;
const lippu = q => (q.ilma ? 1 : 0) | (q.kyyry ? 2 : 0) | (q.kiinni ? 4 : 0) | q.lataus << 3 | (q.piilo ? 64 : 0) | (q.laatikko ? 128 : 0) | (q.tanssi ? 256 : 0);
const paketti = (q, id) => [id, Math.round(nyt()), pyor(q.x), pyor(q.y), pyor(q.z), pyor(q.r % 6.2832), lippu(q), q.pn, pyor(Math.min(1, q.v))], omaPaketti = () => paketti(mina, oma());
function vastaan(q, a) { // a = [tunnus, kello, x, y, z, suunta, liput, pierujen määrä, vauhti]
  if (!Array.isArray(a) || a.length < 9 || !a.every(num)) return false; const T0 = a[1], d = nyt() - T0; if (q.viimeT !== undefined && T0 <= q.viimeT) return false; q.viimeT = T0;
  if (q.ero === undefined || Math.abs(d - q.ero) > 1500) { q.ero = d; q.buf = []; q.rapina = 20; } q.ero = d < q.ero ? d : q.ero + (d - q.ero) * .004; q.rapina += (d - q.ero - q.rapina) * .06;
  q.buf.push({T: T0, x: rajaa(a[2], -40, 40), y: rajaa(a[3], 0, 30), z: rajaa(a[4], -40, 40), r: a[5], f: a[6] | 0, v: rajaa(a[8], 0, 1)}); if (q.buf.length > 30) q.buf.shift();
  const uusi = q.pn !== undefined && a[7] > q.pn; q.pn = a[7]; q.raaka = a; return uusi;
}
function saapui(q, a) { if (!vastaan(q, a)) return; const s = q.buf.at(-1); puhallus({...q, x: s.x, y: s.y, z: s.z, r: s.r}, .5); q.pieru = 1; pierunMelu(s); }
function toista(q) { const b = q.buf; if (!b?.length) return null; const t = nyt() - q.ero - rajaa(60 + q.rapina * 2.2, 70, 260); while (b.length > 2 && b[1].T <= t) b.shift(); const p = b[0], n = b[1]; if (!n) return p; const k = rajaa((t - p.T) / (n.T - p.T), 0, 1.6); if (hyp(n.x - p.x, n.z - p.z) > 9) return n; return {x: p.x + (n.x - p.x) * k, y: p.y + (n.y - p.y) * k, z: p.z + (n.z - p.z) * k, r: p.r + kulma(n.r - p.r) * Math.min(1, k), f: k > .5 ? n.f : p.f, v: n.v}; }
function verkkoon(dt) {
  if (net.mode === 'solo') { jono = []; tahraa = false; return; } if (net.mode === 'host') { wAika += dt; if (jono.length) { broadcast({t: 'e', e: jono}); jono = []; } if ((tahraa && wAika > .1) || wAika > 3) { wAika = 0; tahraa = false; laheta(); } }
  lahetys += dt; if (lahetys < .05) return; lahetys = Math.min(.05, lahetys - .05); if (net.mode === 'guest') { toHostFast({t: 'p', a: omaPaketti()}); return; }
  const l = [omaPaketti()]; for (const q of pelaajat.values()) if (q.bot) l.push(paketti(q, q.id)); else if (q.raaka) l.push([q.id, ...q.raaka.slice(1)]);
  const m = {t: 's', T: Math.round(nyt()), r: W.r, p: l, o: oliot.slice(0, 30).map(q => [q.id, pyor(q.x), pyor(q.y), pyor(q.z), pyor(q.r % 6.2832), q.f | 0, q.l])}; for (const id of pelaajat.keys()) toPlayerFast(id, m);
}
const laheta = () => broadcast({t: 'w', w: W}), nimet = () => [[0, profiili()], ...[...pelaajat].map(([id, q]) => [id, q.p])];
net.on = {
  joined(id, m, k) { const q = lisaaPelaaja(id, m.p); q.kuka = k; toPlayer(id, {t: 'welcome', v: m.v, id, w: W, pl: nimet()}); broadcast({t: 'pl', pl: nimet()}, id); tahraa = true; ilmoita(`${q.p.n} joined!`, 1400); sfx.flag(); huone(); },
  left(id) { const q = pelaajat.get(id); if (!q) return; poista(id); W.s.o = W.s.o.filter(o => o !== id); W.s.k = W.s.k.map(k => k === id ? 0 : k); W.y = Math.min(W.y, raja() - 1); broadcast({t: 'pl', pl: nimet()}); tahraa = true; ilmoita(`${q.p.n} left.`, 1600); huone(); },
  fromPlayer(id, m) { const q = pelaajat.get(id); if (!q) return; if (m.t === 'p') saapui(q, m.a); else if (m.t === 'k' && Array.isArray(m.d)) { saapui(q, m.a); const s = q.buf.at(-1); if (s) { Object.assign(q, {x: s.x, z: s.z, r: s.r}); tee(q, m.d[0], m.d[1]); } } else if (m.t === 'h' && HUUDOT[m.i]) { if (aikaN - (q.huutoT ?? -9) > .3) { q.huutoT = aikaN; viesti('huuto', id, m.i | 0); } } else if (m.t === 'look') { lisaaPelaaja(id, m.p); broadcast({t: 'pl', pl: nimet()}); huone(); } },
  fromHost(m) { if (m.t === 's') lukee(m); else if (m.t === 'w') uusiTila(m.w); else if (m.t === 'pl') nimilista(m.pl); else if (m.t === 'e' && Array.isArray(m.e)) { for (const e of m.e.slice(0, 60)) if (Array.isArray(e) && typeof e[0] === 'string' && !(e[0] === 'huuto' && e[1] === net.id)) tapahtuma(e[0], e.slice(1)); } else if (m.t === 'uni') { uni = !!m.on; if (uni) ilmoita("The host's game is in the background.\nWaiting…", 4000); } },
  lost(koodi, suljettu) { if (suljettu) { yksin('The host ended the game.\nYou play on alone.'); return; } palaa(koodi); }
};
let uni = false, palaan = 0;
// Isännän laite voi olla kenen vain, joten tilasta kelpuutetaan vain oikean mallinen.
function puhdas(w) {
  if (!w || !Number.isInteger(w.l) || !TASOT[w.l] || !['peli', 'lapi', 'alusta', 'koti'].includes(w.ph) || !w.s) return null; const K = P.lueTaso(w.l), s = w.s, lista = (l, n, d) => Array.from({length: n}, (_, i) => num(l?.[i]) ? l[i] : d), n = (v, d = 0) => num(v) ? v : d;
  return {l: w.l, pv: n(w.pv), r: n(w.r), ph: w.ph, tl: n(w.tl), y: n(w.y), s: {k: lista(s.k, K.avaimet.length, -1), c: lista(s.c, K.kolikot.length, 0), sw: s.sw ? 1 : 0, ov: s.ov ? 1 : 0, o: Array.isArray(s.o) ? s.o.filter(num).slice(0, PELAAJIA + B.BOTTEJA) : []}};
}
function lukee(m) {
  if (!Array.isArray(m.p) || !Array.isArray(m.o) || m.r !== W?.r) return; for (const a of m.p) if (Array.isArray(a) && a[0] !== net.id) { const q = pelaajat.get(a[0]); if (q) saapui(q, a); }
  for (const a of m.o.slice(0, 30)) if (Array.isArray(a) && a.length > 6 && a.every(num)) { let q = oliot.find(o => o.id === a[0]); if (!q) oliot.push(q = {id: a[0], buf: [], pn: 0}); q.l = a[6]; vastaan(q, [a[0], m.T, a[1], a[2], a[3], a[4], a[5], 0, 0]); } const elossa = new Set(m.o.map(a => a?.[0])); oliot = oliot.filter(q => elossa.has(q.id));
}
function nimilista(l) { if (!Array.isArray(l)) return; const ovat = new Set(); for (const e of l.slice(0, PELAAJIA + B.BOTTEJA)) if (Array.isArray(e) && num(e[0]) && e[0] !== net.id) { ovat.add(e[0]); const q = pelaajat.get(e[0]), p = siisti(e[1]); if (!q || JSON.stringify(q.p) !== JSON.stringify(p)) lisaaPelaaja(e[0], p); } for (const id of [...pelaajat.keys()]) if (!ovat.has(id)) poista(id); huone(); hudAvain = ''; }
function uusiTila(w) { w = puhdas(w); if (!w) return; const uusi = !W || W.r !== w.r || taso.T.i !== w.l; W = w; if (uusi) { vaihda(w.l); kierros(); } hud(); }
function sisaan(m) { for (const id of [...pelaajat.keys()]) poista(id); uni = false; W = null; nimilista(m.pl); uusiTila(m.w); huone(); }
function yksin(teksti) { for (const id of [...pelaajat.keys()]) poista(id); const w = W; uusiHuone(w.l, w.pv, Math.min(w.y, P.YRITYKSIA - 1)); huone(); if (teksti) ilmoita(teksti, 2600); }
async function palaa(koodi) { // yhteys katkesi: yritetään itsestään uudelleen noin minuutin ajan
  const n = ++palaan; ilmoita('Connection lost.\nReconnecting…', 60000); for (let i = 0; i < 9; i++) { await new Promise(r => setTimeout(r, i ? 2500 + i * 700 : 700)); if (n !== palaan) return; try { const m = await join(koodi, profiili()); if (n !== palaan) return; sisaan(m); ilmoita('Back in the game!', 1500); return; } catch { /* seuraava yritys */ } }
  if (n === palaan) yksin('Could not reconnect.\nYou play on alone.');
}
function irrota() { palaan++; if (net.mode !== 'solo') { const v = net.mode === 'guest'; leave(); for (const id of [...pelaajat.keys()]) poista(id); if (v) yksin(''); } huone(); }

// --- Ohjaus: samat näppäimet ja napit kuin Juhlapelissä, lisäksi R = apuväline, T = vaihda välinettä, G = anna kaverille ---
const NAPPAIMET = {ArrowUp: 'ylos', KeyW: 'ylos', ArrowDown: 'alas', KeyS: 'alas', ArrowLeft: 'vasen', KeyA: 'vasen', ArrowRight: 'oikea', KeyD: 'oikea', Space: 'hyppy', KeyF: 'pieru', KeyE: 'teko', Enter: 'teko', KeyR: 'valine', KeyT: 'vaihda', KeyG: 'anna'};
const irti = () => { for (const k in napit) napit[k] = false; ohja.x = ohja.z = 0; sormet.clear(); const q = $('tatti'); q.firstChild.style.transform = q.style.left = q.style.top = q.style.bottom = ''; };
function vaihdaValine() { const l = valineita().filter(v => v.id !== 'passi'); if (!l.length) return; const v = valittu(); muisti.valittu = l[(l.indexOf(l.find(q => q.i === v.i)) + 1) % l.length].i; talleta(); piirraValineet(); }
const teko = k => { if (puhe?.este && k !== 'pieru') { seuraavaRivi(); return; } if (k === 'hyppy') { if (mina.piilo) piiloon(); else if (mina.ilma && maalla <= 0) pieraise(); else puskuri = .14; } if (k === 'pieru') pieraise(); if (k === 'teko') toiminto(); if (k === 'valine') kaytaValine(); if (k === 'vaihda') vaihdaValine(); if (k === 'anna') annaValine(); };
addEventListener('keydown', e => { unlock(); if (e.target.matches?.('input')) return; if (e.key === 'Escape') { if (paneeli) sulje(); else if (tila === 'peli') avaaValikko(); return; } if (tila !== 'peli' || paneeli) return; if (/^Digit[1-6]$/.test(e.code)) return huuda(+e.code.slice(5) - 1); if (e.code === 'KeyQ') return huuda(0); if (e.code === 'KeyK') return avaaKauppa(); const k = NAPPAIMET[e.code]; if (!k || e.ctrlKey || e.metaKey) return; if (k === 'teko' && e.code === 'Enter' && document.activeElement?.matches('button')) return; e.preventDefault(); document.activeElement?.blur?.(); if (!napit[k]) { napit[k] = true; if (!e.repeat) teko(k); } });
addEventListener('keyup', e => { const k = NAPPAIMET[e.code]; if (k) napit[k] = false; });
addEventListener('blur', () => irti()); for (const t of ['pointerdown', 'pointerup', 'touchend']) addEventListener(t, unlock, {passive: true});
const sormet = new Map(); // vasen puoli ohjaa, toinen sormi tai rulla zoomaa
kangas.addEventListener('pointerdown', e => { if (tila !== 'peli') return; $('huudot').hidden = true; try { kangas.setPointerCapture(e.pointerId); } catch { /* ei haittaa */ } const ohjaa = e.pointerType !== 'mouse' && e.clientX < innerWidth * .55 && ![...sormet.values()].some(s => s.ohjaa); sormet.set(e.pointerId, {ohjaa, x: e.clientX, y: e.clientY}); if (ohjaa) { const t = $('tatti'), r = 60; t.style.left = `${rajaa(e.clientX - r, 4, innerWidth)}px`; t.style.top = `${rajaa(e.clientY - r, 4, innerHeight - 124)}px`; t.style.bottom = 'auto'; } });
kangas.addEventListener('pointermove', e => { const s = sormet.get(e.pointerId); if (!s) return; const dx = e.clientX - s.x, dy = e.clientY - s.y; if (s.ohjaa) { const l = hyp(dx, dy), k = l > 50 ? 50 / l : 1; ohja.x = Math.abs(dx) < 6 ? 0 : dx * k / 50; ohja.z = Math.abs(dy) < 6 ? 0 : dy * k / 50; $('tatti').firstChild.style.transform = `translate(${dx * k}px,${dy * k}px)`; } else if (e.pointerType !== 'mouse') { omaZoom = rajaa(omaZoom + dy * .003, .55, 1.6); s.x = e.clientX; s.y = e.clientY; } });
for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) kangas.addEventListener(t, e => { const s = sormet.get(e.pointerId); sormet.delete(e.pointerId); if (s?.ohjaa) { ohja.x = ohja.z = 0; const q = $('tatti'); q.firstChild.style.transform = q.style.left = q.style.top = q.style.bottom = ''; } });
let omaZoom = 1; kangas.addEventListener('wheel', e => { omaZoom = rajaa(omaZoom + Math.sign(e.deltaY) * .06, .55, 1.6); }, {passive: true});
for (const b of document.querySelectorAll('#ohjain button[data-n]')) b.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); teko(b.dataset.n); });
{ const b = $('aani'); let t = 0; b.addEventListener('pointerdown', e => { e.preventDefault(); unlock(); if (!$('huudot').hidden) { $('huudot').hidden = true; t = -1; return; } t = setTimeout(() => { $('huudot').hidden = false; t = 0; }, 320); }); for (const q of ['pointerup', 'pointercancel']) b.addEventListener(q, () => { if (t > 0) { clearTimeout(t); huuda(0); } t = 0; }); }
document.addEventListener('contextmenu', e => { if (!e.target.closest('input,a,.koodi')) e.preventDefault(); }); for (const t of ['gesturestart', 'dblclick']) document.addEventListener(t, e => e.preventDefault());

// --- Koko ruutu, asennus ja näytön hereillä pito ---
const kokona = () => document.fullscreenElement || document.webkitFullscreenElement, app = () => matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone, osaaKoko = document.fullscreenEnabled || document.webkitFullscreenEnabled;
async function kokoRuutu() {
  if (!osaaKoko) { avaa('koko', 'FULL SCREEN', el('p', {textContent: 'On iPhone the game opens in full screen when you add it to your Home Screen:'}), el('p', {textContent: '1. Open the page in Safari and tap Share.'}), el('p', {textContent: '2. Choose Add to Home Screen.'}), el('p', {textContent: '3. Open Escape School from the new icon.'})); return; }
  try { if (kokona()) await (document.exitFullscreen || document.webkitExitFullscreen).call(document); else { const d = document.documentElement; await (d.requestFullscreen || d.webkitRequestFullscreen).call(d, {navigationUI: 'hide'}); } } catch { /* selain ei antanut lupaa */ }
}
const kokoNappi = () => { for (const b of document.querySelectorAll('.koko')) { b.textContent = kokona() ? 'Small screen' : 'Full screen'; b.hidden = !kokona() && !!app(); b.onclick = kokoRuutu; } };
for (const t of ['fullscreenchange', 'webkitfullscreenchange']) document.addEventListener(t, () => { kokoNappi(); koko(); });
let asennus; addEventListener('beforeinstallprompt', e => { e.preventDefault(); asennus = e; $('asenna').hidden = false; }); $('asenna').onclick = () => { asennus?.prompt(); $('asenna').hidden = true; };
let hereilla; async function valvo() { try { if (tila === 'peli' && !document.hidden && (!hereilla || hereilla.released)) hereilla = await navigator.wakeLock?.request('screen'); } catch { /* ei lupaa */ } }
document.addEventListener('visibilitychange', () => { irti(); sleep(document.hidden); valvo(); edellinen = nyt(); if (net.mode === 'host') broadcast({t: 'uni', on: document.hidden}); });
setInterval(() => { if (document.hidden && net.mode === 'host' && tila === 'peli') { paivitaKaverit(1); for (let i = 0; i < 10; i++) isannoi(.1); lahetys = 1; verkkoon(1); } }, 1000); // taustalla selain ei piirrä, mutta isäntä pitää pelin käynnissä

// --- Valikot ---
let tila = 'alku', paneeli = null, puhe = null;
const el = (tag, o = {}, ...l) => { const e = Object.assign(document.createElement(tag), o); e.append(...l); return e; };
function avaa(n, otsikko, ...l) { const y = paneeli === n ? $('pSisus').scrollTop : 0; paneeli = n; irti(); $('pOtsikko').textContent = otsikko; $('pSisus').replaceChildren(...l); $('verho').hidden = false; $('pSisus').scrollTop = y; }
function sulje() { paneeli = null; $('verho').hidden = true; edellinen = nyt(); }
$('pSulje').onclick = sulje; $('verho').onclick = e => { if (e.target === $('verho')) sulje(); };
let ilmAjastin; function ilmoita(t, ms = 1500) { const i = $('ilmoitus'); i.textContent = t; i.classList.add('on'); clearTimeout(ilmAjastin); ilmAjastin = setTimeout(() => i.classList.remove('on'), ms); }
const aikaNyt = () => nyt() / 1000;
function puhu(rivit) { const o = taso.t.opet[0]; puhe = {rivit, i: 0, este: net.mode === 'solo', t: aikaNyt()}; $('pNimi').textContent = o ? OPET[o.k].nimi : muisti.nimi; try { $('pKuva').replaceChildren(muotokuva(piirturi, o ? openArkki(o.k).a : pelaajaArkki(siisti(profiili())).a)); } catch { $('pKuva').replaceChildren(); } $('puhe').hidden = false; document.body.classList.toggle('puhuu', puhe.este); piirraPuhe(); }
const alkupuhe = () => puhu(taso.t.alku);
function piirraPuhe() { $('pTeksti').textContent = puhe.rivit[puhe.i]; puhe.t = aikaNyt(); if (taso.t.opet.length && !taso.t.aamu && !taso.t.koti) sfx.kepi(); else sfx.pling(); }
function seuraavaRivi() { if (!puhe || aikaNyt() - puhe.t < .25) return; if (++puhe.i >= puhe.rivit.length) lopetaPuhe(); else piirraPuhe(); }
function lopetaPuhe() { puhe = null; $('puhe').hidden = true; document.body.classList.remove('puhuu'); }
$('puhe').onclick = seuraavaRivi;

function avaaKauppa() {
  const osta = (hinta, f) => () => { if (muisti.kolikot < hinta) return; muisti.kolikot -= hinta; f(); talleta(); $('kolikot').textContent = muisti.kolikot; sfx.buy(); muuttui(); piirraValineet(); avaaKauppa(); };
  const kortti = (t, omistaa, alarivi, f) => el('button', {className: 'tuote' + (omistaa ? ' paalla' : ''), disabled: !omistaa && muisti.kolikot < t.hinta, onclick: omistaa ? null : osta(t.hinta, f)}, el('i', {textContent: t.kuva}), el('b', {textContent: t.nimi}), el('span', {textContent: t.teksti}), el('small', {textContent: alarivi}));
  avaa('kauppa', 'SCHOOL SHOP', el('div', {className: 'kassa'}, el('b', {textContent: muisti.kolikot}), el('span', {textContent: 'coins. Find more in the rooms, and get a bonus for every escape.'})),
    el('h3', {textContent: 'Gear: buy once, keep forever'}), el('div', {className: 'hylly'}, ...VARUSTEET.map(t => kortti(t, on(t.id), on(t.id) ? 'Yours!' : `${t.hinta} coins`, () => { muisti.omat[t.id] = 1; }))),
    el('h3', {textContent: 'Tools: use once'}), el('div', {className: 'hylly'}, ...VALINEET.map(t => kortti(t, false, `${t.hinta} coins · you have ${muisti.valineet[t.id] || 0}`, () => { muisti.valineet[t.id] = Math.min(99, (muisti.valineet[t.id] || 0) + 1); }))),
    el('p', {textContent: 'You can escape every room without any of these. It is just harder!'}));
}
function piirraValineet() { const v = valittu(); $('tyokalut').replaceChildren(...valineita().map(q => { const b = el('button', {className: q.i === v?.i ? 'kelt' : '', onclick: () => { if (q.id === 'passi') { ilmoita('The Hall Pass works by itself\nwhen a teacher catches you.', 1800); return; } muisti.valittu = q.i; talleta(); piirraValineet(); }}, el('i', {textContent: q.kuva}), el('small', {textContent: q.n})); b.setAttribute('aria-label', `${q.nimi} ${q.n}`); return b; })); $('valine').textContent = v ? v.kuva : 'TOOL'; $('valine').classList.toggle('kuvake', !!v); }

function nimikentta() { return el('label', {}, 'Your name in the game (make up a nickname)', el('input', {id: 'nimi', maxLength: 12, value: muisti.nimi, autocomplete: 'off', oninput() { muisti.nimi = this.value.trim() || 'Pupil'; talleta(); }, onchange: muuttui})); }
function muuttui() { mina.p = siisti(profiili()); mina.arkki = null; if (net.mode === 'guest') toHost({t: 'look', p: profiili()}); else if (net.mode === 'host') broadcast({t: 'pl', pl: nimet()}); hudAvain = ''; hud(); }
function varit() { return ASUT.map((a, i) => { const b = el('button', {className: 'vari', textContent: muisti.asu === i ? '✓' : '', onclick() { muisti.asu = i; talleta(); muuttui(); piirraVarit(); if (paneeli === 'valikko') avaaValikko(); fart(.2, .7, 'short'); }}); b.style.background = a.paa; b.setAttribute('aria-label', a.nimi); b.setAttribute('aria-pressed', muisti.asu === i); return b; }); }
const piirraVarit = () => $('varit').replaceChildren(...varit());
function avaaValikko() {
  const kytkin = (k, s, t) => el('button', {textContent: `${t}: ${muisti[k] ? 'on' : 'off'}`, onclick() { muisti[k] = !muisti[k]; sound[s] = muisti[k]; talleta(); avaaValikko(); }}), v = el('div', {className: 'rivi'}, ...varit()); for (const b of v.children) b.style.flex = '0 0 48px'; const koodilla = net.mode !== 'solo', ai = el('button', {id: 'aiKaverit', textContent: `AI friends: ${muisti.botit || 'off'}`, onclick() { muisti.botit = (muisti.botit + 1) % (B.BOTTEJA + 1); talleta(); avaaValikko(); }});
  avaa('valikko', 'MENU', el('button', {className: 'iso kelt', textContent: 'KEEP PLAYING', onclick: sulje}), el('div', {className: 'rivi'}, el('button', {className: 'koko'}), kytkin('aani', 'on', 'Sounds'), kytkin('musiikki', 'music', 'Music'), ...(isanta() ? [ai] : [])), el('div', {className: 'rivi'}, el('button', {className: 'pink', textContent: koodilla ? 'INVITE FRIENDS' : 'PLAY WITH FRIENDS', onclick: () => koodilla ? avaaHuone() : avaaKaverit()}), el('button', {textContent: 'SHOP', onclick: avaaKauppa}), el('button', {textContent: 'QUIT', onclick: lopeta})), ...(koodilla ? [nimikentta()] : []), v, ...ohjeet()); kokoNappi();
}
const ohjeet = () => [el('p', {textContent: 'Find the keys, then get out of the green door. If a teacher sees you, the red light turns brighter: DUCK behind something low, go behind something tall, or hide in a blue locker. If you are caught, the teacher walks you back to your chair and the room starts over. After 10 tries it is morning again and you start from the beginning, but you keep your coins and gear.'}), el('p', {textContent: 'A fart gives you a big jump, but teachers come to see who did it. With friends: touch a caught friend to set them free, and give them tools.'}), el('p', {textContent: 'Your AI friends try to escape too. They warn you, fetch some of the keys, lure teachers away and run to save you. The last key is always yours to find! Choose how many there are in the menu: 0 to 3.'}), el('p', {textContent: 'Keys: arrows or WASD move, Space jumps, F farts, E ducks and hides, R uses a tool, T changes the tool, G gives it to a friend, Q and 1–6 talk, K opens the shop, mouse wheel zooms.'})];
function qr(t) { const q = window.qrcode(0, 'M'); q.addData(t); q.make(); const d = el('div', {className: 'qr'}); d.innerHTML = q.createSvgTag({cellSize: 4, margin: 12, scalable: true}); d.setAttribute('role', 'img'); d.setAttribute('aria-label', 'QR code'); return d; }
function avaaKaverit(koodi = '') {
  const virhe = el('p', {className: 'virhe'}), kentta = el('input', {id: 'koodi', placeholder: 'FUNNY TIGER', maxLength: 30, value: koodi, autocomplete: 'off', autocapitalize: 'characters', spellcheck: false}); virhe.setAttribute('role', 'alert'); kentta.setAttribute('aria-label', 'Game code');
  const tyo = async (b, sana, f, sitten) => { virhe.textContent = ''; const v = b.textContent; luo.disabled = mene.disabled = true; b.textContent = sana; irrota(); try { const r = await f(); if (paneeli !== 'kaverit') { leave(); huone(); return; } sitten(r); } catch (e) { virhe.textContent = e.message; } luo.disabled = mene.disabled = false; b.textContent = v; };
  const luo = el('button', {className: 'iso kelt', textContent: 'START A GAME', onclick() { tyo(luo, 'STARTING…', () => host(), () => { if (tila === 'alku') aloita(); lopetaPuhe(); huone(); avaaHuone(); }); }});
  const mene = el('button', {className: 'iso pink', textContent: 'JOIN', onclick() { tyo(mene, 'JOINING…', () => join(kentta.value, profiili()), m => { if (tila === 'alku') aloita(true); sisaan(m); sulje(); ilmoita('Welcome to detention!', 1800); }); }}); kentta.onkeydown = e => { if (e.key === 'Enter') mene.click(); };
  avaa('kaverit', 'PLAY WITH FRIENDS', el('p', {textContent: `Up to ${PELAAJIA} players can escape together. Only friends with the code can join.`}), nimikentta(), luo, el('h3', {textContent: 'Did you get a code?'}), kentta, mene, virhe);
}
const pinggi = () => net.ping ? `Delay to the host ${net.ping} ms, ${{direct: 'direct connection', relay: 'through a relay (slower)'}[net.route] || 'finding a route'}.` : '';
function avaaHuone() {
  if (net.mode === 'solo') { sulje(); return; } const l = `${SIVU}#j-${net.code.toLowerCase().replace(' ', '-')}`, k = el('button', {textContent: 'COPY LINK', onclick() { navigator.clipboard?.writeText(l).then(() => { k.textContent = 'COPIED!'; }, () => { k.textContent = l; }); }});
  avaa('huone', 'GAME CODE', el('p', {textContent: 'Tell your friend these two words or show the QR code:'}), el('div', {className: 'koodi', textContent: net.code}), qr(l), k, el('p', {textContent: `Players ${ihmisia() + 1}/${PELAAJIA}: ${[muisti.nimi, ...[...pelaajat.values()].filter(q => !q.p.b).map(q => q.p.n)].join(', ')}`}), el('p', {textContent: net.mode === 'host' ? 'You are the host. Keep the game open, or it ends for everyone.' : pinggi()}), el('button', {className: 'iso kelt', textContent: 'PLAY!', onclick: sulje}));
}
const huoneTeksti = () => `${net.code} · ${ihmisia() + 1}/${PELAAJIA}${net.ping ? ` · ${net.ping} ms` : ''}`;
function huone() { const b = $('huone'); b.hidden = net.mode === 'solo'; b.textContent = huoneTeksti(); if (paneeli === 'huone') avaaHuone(); }
setInterval(() => { if (net.mode === 'guest') { $('huone').textContent = huoneTeksti(); if (silence() > 4000 && !uni) ilmoita('Bad connection…', 1500); } if (net.mode === 'host' && W) try { sessionStorage.setItem('escape-host', JSON.stringify({koodi: net.code, l: W.l, pv: W.pv, y: W.y, aika: Date.now()})); } catch { /* ei muistia */ } }, 1000);

let hudAvain = '', vihjeNyt = '', vihjeT = 0, vihjeOli = null, napTeksti = '';
function hud() {
  if (!W || !taso || !mina.p) return; const S = W.s, on_ = S.k.filter(k => k >= 0).length, n = S.k.length, v = mina.piilo ? 'You are hiding. Move or press the button to come out.' : vihjeT > 0 ? vihjeNyt : ''; if (v !== vihjeOli) { vihjeOli = v; $('vihje').textContent = v; }
  const s = W.ph === 'koti' ? 'DANCE' : mina.piilo ? 'OUT' : kaapilla() ? 'HIDE' : mina.kyyry ? 'STAND' : 'DUCK'; if (s !== napTeksti) { napTeksti = s; $('teko').textContent = s; } $('anna').hidden = !(valittu() && lahikaveri());
  const aamu = taso.t.aamu ? Math.max(0, Math.ceil(isanta() ? Math.min(...M.opet.map(o => o.tila === 'j' ? 0 : o.odota ?? 10)) : 10 - (aikaN - kotiT))) : null;
  const l = kaikki().map(p => [p.p?.n, p.p?.c, S.o.includes(p.id) ? 'OUT' : p.kiinni ? 'CAUGHT' : S.k.filter(k => k === p.id).length || '']), k = JSON.stringify([aamu, W.l, W.pv, on_, S.ov, W.y, l]); if (k === hudAvain) return; hudAvain = k;
  $('mNimi').textContent = taso.t.aamu || taso.t.koti ? taso.t.nimi : `Room ${W.l} · ${taso.t.nimi}${W.pv ? ` · Day ${W.pv + 1}` : ''}`; $('mPalkki').hidden = !n; $('mPalkki').firstChild.style.width = `${n ? on_ / n * 100 : 0}%`; $('mPalkki').classList.toggle('auki', !!S.ov); $('mLuku').textContent = S.ov ? 'DOOR OPEN!' : taso.t.aamu ? `Ready ${on_}/${n}` : `KEYS ${on_}/${n}`; $('mPalkki').setAttribute('aria-valuenow', on_); $('mPalkki').setAttribute('aria-valuemax', n);
  const y = raja() - W.y; $('yritykset').hidden = !taso.t.opet.length || !!taso.t.koti; $('yritykset').textContent = aamu === null ? `${y} ${y === 1 ? 'try' : 'tries'} left` : aamu ? `${aamu} s to leave` : 'RUN!'; $('yritykset').classList.toggle('vahan', aamu === null ? y <= 3 : aamu <= 3);
  $('pisteet').hidden = l.length < 2; $('pisteet').replaceChildren(...l.map(([p, c, t]) => { const e = el('li', {}, el('span', {textContent: p}), el('b', {textContent: typeof t === 'number' ? '🔑'.repeat(t) : t})); e.style.setProperty('--c', ASUT[c || 0].paa); return e; }));
}
function piirraAlku() { $('pelaa').textContent = muisti.l ? 'CONTINUE' : 'PLAY!'; $('uusi').hidden = !(muisti.l || muisti.pv); $('alkuTieto').replaceChildren(el('b', {textContent: muisti.l ? `Room ${muisti.l}: ${TASOT[muisti.l].nimi}` : 'Can you escape detention?'}), muisti.l ? `${P.YRITYKSIA - muisti.y} tries left${muisti.pv ? `, day ${muisti.pv + 1}` : ''}` : 'Find the keys. Duck. Do not get caught.'); $('kolikot').textContent = muisti.kolikot; }
function aloita(vieras) { window.tilasto?.(net.mode === 'solo' ? 'yksin' : 'kavereiden kanssa'); tila = 'peli'; document.body.dataset.tila = 'peli'; mina.p = siisti(profiili()); unlock(); valvo(); edellinen = nyt(); if (!vieras) uusiHuone(muisti.l, muisti.pv, Math.min(muisti.y, P.YRITYKSIA - 1)); huone(); piirraValineet(); }
function lopeta() { if (net.mode === 'host' && W.l !== KOTI) { muisti.y = Math.min(muisti.y, P.YRITYKSIA - 1); talleta(); } palaan++; leave(); try { sessionStorage.removeItem('escape-host'); } catch { /* ei muistia */ } for (const id of [...pelaajat.keys()]) poista(id); lopetaPuhe(); sulje(); tila = 'alku'; document.body.dataset.tila = 'alku'; $('jatka').hidden = true; huone(); esittely(); piirraAlku(); hereilla?.release?.().catch(() => {}); hereilla = null; $('ilmoitus').classList.remove('on'); document.body.classList.remove('vaara'); }
function esittely() { W = uusiMaailma(1, 0); vaihda(1); kierros(); Object.assign(M.opet[0], {vaihe: 1, va: -20, r: .6}); } // alkuvalikon takana opettaja napauttaa karttakeppiä
$('pelaa').onclick = () => aloita(); $('uusi').onclick = () => { Object.assign(muisti, {l: 0, pv: 0, y: 0}); talleta(); aloita(); }; $('kaverit').onclick = () => avaaKaverit(); $('ohjeet').onclick = () => avaa('ohjeet', 'HOW TO PLAY', ...ohjeet()); $('valikko').onclick = avaaValikko; $('huone').onclick = avaaHuone; $('kolikkoNappi').onclick = avaaKauppa; $('anna').onclick = annaValine;
for (const [i, [n, m]] of HUUDOT.entries()) $('huudot').append(el('button', {onclick: () => huuda(i)}, el('b', {textContent: m}), el('small', {textContent: n})));
function kotona() { sfx.win(); ilmoita('YOU ARE FREE!\nYou escaped the whole school!', 5000); window.tilasto?.('koko koulu läpi'); mina.tanssi = 1; }

// --- Opettajien näkökeilat: kirkas osa näkee kaikki, haalea osa vain seisovat ---
const KN = 34, keilat = [];
function keila(i) {
  if (keilat[i]) return keilat[i]; const g = new T.Group(), osat = [0, 1].map(j => { const b = new T.BufferGeometry(), p = new T.BufferAttribute(new Float32Array((KN + 2) * 3), 3), ix = []; p.setUsage(T.DynamicDrawUsage); for (let k = 0; k < KN; k++) ix.push(0, k + 1, k + 2); b.setAttribute('position', p); b.setIndex(ix); const m = new T.Mesh(b, new T.MeshBasicMaterial({transparent: true, depthWrite: false, side: T.DoubleSide, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -3})); m.frustumCulled = false; m.renderOrder = 1; g.add(m); return {p, m, j}; }); kohtaus.add(g); return keilat[i] = {g, osat};
}
function piirraKeila(i, s, d, ep, jahtaa) {
  const k = keila(i); k.g.visible = true; for (const o of k.osat) o.p.setXYZ(0, s.x, .11 + o.j * .02, s.z);
  for (let q = 0; q <= KN; q++) { const a = s.r - d.a + d.a * 2 * q / KN, [m, h] = P.sade(taso.T, W.s, s.x, s.z, a, d.n), x = Math.sin(a), z = Math.cos(a); k.osat[0].p.setXYZ(q + 1, s.x + x * h, .11, s.z + z * h); k.osat[1].p.setXYZ(q + 1, s.x + x * m, .13, s.z + z * m); }
  const c = jahtaa ? '#ff1020' : ep > .3 ? '#ff7a1a' : '#ff4a3a'; for (const o of k.osat) { o.p.needsUpdate = true; o.m.material.color.set(c); o.m.material.opacity = (o.j ? .2 : .13) + ep * .16 + (jahtaa ? .12 : 0); }
}

// --- Kuva ---
let edellinen = nyt(), aikaN = 0, kuvaN = 0, vapautus = 0, hidas = 0, mitattu = 0, sydan = 0; const kohde = new T.Vector3();
function kameraan(dt, heti) {
  const pysty = innerWidth < innerHeight; let x, z, y = 0, tahto = 1.36 * omaZoom;
  if (tila === 'alku') { const o = taso.T.t.opet[0], w = puolikas * zoom * innerWidth / innerHeight * (pysty ? 0 : .4), s = rauha ? 0 : Math.sin(aikaN * .2) * .7; x = taso.T.X(o.c) - w * .707 + s; z = taso.T.Z(o.r) + 3 + w * .707 - s; if (pysty) { x += 1; z += 1; } tahto = pysty ? .95 : .74; }
  else { const e = mina.ulkona ? taso.T.ovi : mina; const b = pysty ? .78 : .58; x = e.x * b - 1; z = e.z * b - 1; y = (e.y || 0) * .4; if (pysty) { x += 2; z += 2; } }
  const u = heti ? 1 : 1 - Math.exp(-dt * 4.2), v = zoom; if (hyp(x - kohde.x, z - kohde.z) > 26) kohde.set(x, y, z); kohde.x += (x - kohde.x) * u; kohde.y += (y - kohde.y) * u; kohde.z += (z - kohde.z) * u; zoom += (tahto - zoom) * (heti ? 1 : 1 - Math.exp(-dt * 2)); if (Math.abs(zoom - v) > .0004) rajaus();
  const h = CP * Math.SQRT1_2 * 90; tarina_t = Math.max(0, tarina_t - dt); const r = tarina_t * .8, a = (R() - .5) * r, b = (R() - .5) * r; kamera.position.set(kohde.x + h + a, kohde.y + SP * 90 + b, kohde.z + h - a); kamera.lookAt(kohde.x + a, kohde.y + b, kohde.z - a);
}
function kuvaan(ms) {
  requestAnimationFrame(kuvaan); const raaka = Math.max(0, (ms - edellinen) / 1000), dt = rajaa(raaka, 0, .05); edellinen = ms; if (!taso || !W) return; kuvaN++;
  if (!omaLaatu && raaka < .3 && !document.hidden) { hidas += raaka; if (++mitattu >= 90) { if (hidas / mitattu > .024 && laatu < LAADUT.length - 1) { laatu++; koko(); } hidas = mitattu = 0; } } piirra(dt, raaka);
}
function paivitaKaverit(dt) { for (const p of pelaajat.values()) { if (p.bot) continue; const s = toista(p); if (!s) continue; p.x = s.x; p.y = s.y; p.z = s.z; p.r = s.r; p.v = s.v; p.ilma = !!(s.f & 1); p.kyyry = s.f >> 1 & 1; if (!isanta()) p.kiinni = s.f >> 2 & 1; p.lataus = s.f >> 3 & 7; p.piilo = s.f >> 6 & 1; p.laatikko = s.f >> 7 & 1; p.tanssi = s.f >> 8 & 1; } }
function piirra(dt, raaka = dt) {
  const seis = tauko(), peli = tila === 'peli'; aikaN += dt; if (!mina.p) mina.p = siisti(profiili()); paivitaKaverit(dt); const vanha = W.r;
  if (!seis) { if (peli) liiku(dt); if (isanta()) isannoi(Math.min(.25, raaka)); vihjeT -= dt; } if (peli) { verkkoon(raaka); if (puhe && !puhe.este && aikaNyt() - puhe.t > 5) seuraavaRivi(); }
  N.uusiKuva(); for (const q of arkit.values()) q.j.tyhja(); const K = taso.T, S = W.s, pim = taso.t.pimeys || 0; if (W.r !== vanha) kameraan(0, true); for (const [x, z, r, c, i] of taso.valot) valo(x, z, r, c, i);
  // ovi, portit ja kytkimet
  const o = K.ovi, k = o.s === 'z' ? 0 : Math.PI / 2, ovi = N.malli(S.ov ? 'oviauki' : 'ovi', 0, ESINEET[S.ov ? 'oviauki' : 'ovi']); ovi.position.set(o.x - (S.ov ? 1.3 * Math.cos(k) : 0), 0, o.z + (S.ov ? 1.3 * Math.sin(k) : 0)); ovi.rotation.y = k + (S.ov ? -1.35 : 0); const kyltti = N.malli(S.ov ? 'exit2' : 'exit1', 0, ESINEET[S.ov ? 'exit2' : 'exit1']); kyltti.position.set(o.x + (o.s === 'x' ? .3 : 0), 4.75, o.z + (o.s === 'z' ? .3 : 0)); kyltti.rotation.y = k; N.hehku(o.x, 5.1, o.z, S.ov ? '#3cff7a' : '#ff3040', 5); valo(o.x + (o.s === 'x' ? 1.5 : 0), o.z + (o.s === 'z' ? 1.5 : 0), S.ov ? 9 : 5, S.ov ? '#4cff8a' : '#ff3a4a', S.ov ? 1.2 : .6);
  N.lappu('exit', 'EXIT', o.x + (o.s === 'x' ? .5 : 0), 5.15, o.z + (o.s === 'z' ? .5 : 0), '#fff', .62); if (S.ov && peli) { const u = Math.sin(aikaN * 4) * .3; N.lappu('nuoli', '▼', o.x + (o.s === 'x' ? 1.4 : 0), 7 + u, o.z + (o.s === 'z' ? 1.4 : 0), '#3cff7a', 1.5); N.rengas('ovi', o.x + (o.s === 'x' ? 1.5 : 0), o.z + (o.s === 'z' ? 1.5 : 0), 1.5 + Math.sin(aikaN * 4) * .15, '#3cff7a', .8, .1); }
  K.ruudut.forEach((q, i) => { if (q !== P.PORTTI) return; const c = i % K.w, r = i / K.w | 0, m = P.ruutu(K, S, c - 1, r) === P.SEINA || P.ruutu(K, S, c + 1, r) === P.SEINA ? 'porttiz' : 'portti', g = N.malli(m, i, ESINEET[m]); g.y = g.y ?? 0; g.y += ((S.sw ? -3.6 : 0) - g.y) * Math.min(1, dt * 3); g.position.set(K.X(c), g.y, K.Z(r)); });
  K.kytkimet.forEach((a, i) => { N.malli('nappi', i, ESINEET.nappi).position.set(a.x, S.sw ? -.15 : .06, a.z); if (!S.sw) { N.rengas('kyt' + i, a.x, a.z, 1.7 + Math.sin(aikaN * 3) * .2, '#ffd21f', .8, .12); N.hehku(a.x, .6, a.z, '#ffd21f', 4); valo(a.x, a.z, 5, '#ffd21f', .8); } });
  // avaimet ja kolikot
  if (peli) K.avaimet.forEach((a, i) => { if (S.k[i] >= 0) return; const g = N.malli(a.laji || 'avain', i, ESINEET[a.laji || 'avain']), poyta = P.ruutu(K, S, a.c, a.r) === P.MATALA ? 1.5 : 0; g.position.set(a.x, poyta + .9 + Math.sin(aikaN * 2.4 + i) * .18, a.z); g.rotation.y = aikaN * 1.6; N.hehku(a.x, poyta + 1.4, a.z, '#ffc928', 4.5); N.rengas('av' + i, a.x, a.z, 1.1, '#ffc928', .6, poyta + .1); if (i < 4) valo(a.x, a.z, 5, '#ffd060', .8); });
  if (peli) K.kolikot.forEach((a, i) => { if (S.c[i]) return; const g = N.malli('kolikko', i, ESINEET.kolikko); g.position.set(a.x, .55 + Math.sin(aikaN * 3 + i) * .1, a.z); g.rotation.y = aikaN * 3 + i; N.hehku(a.x, .8, a.z, '#ffc928', 1.8); });
  // opettajat ja apuvälineet
  let vaara = 0; keilat.forEach(k => { k.g.visible = false; }); for (const q of oliot) { const s = isanta() ? q : toista(q); if (!s) continue; if (q.l < 100) vaara = Math.max(vaara, piirraOpe(q, s)); else piirraEsine(q, s); }
  // oppilaat
  for (const p of kaikki()) {
    p.pieru = Math.max(0, (p.pieru || 0) - dt * 3); if (!peli) continue; p.ulkona = S.o.includes(p.id) ? 1 : 0; if (p.ulkona || (p !== mina && !p.bot && !p.buf.length) || !p.p) continue; if (p.piilo) { N.hehku(p.x, 2.4, p.z, '#ffffff', 1); const kp = K.kaapit.slice().sort((a, b) => hyp(a.x - p.x, a.z - p.z) - hyp(b.x - p.x, b.z - p.z))[0]; if (kp) { for (const s of [-1, 1]) N.hehku(kp.x + s * .2 + .5, 2.9, kp.z + 1 - s * .2, '#ffffff', 1.1); N.lappu('p' + p.id, p === mina ? 'YOU' : p.p.n, kp.x, 5, kp.z, '#fff', .8, .9); } continue; }
    if (p.laatikko) { const g = N.malli('laatikko', p.id, ESINEET.laatikko); g.position.set(p.x, p.y + Math.abs(Math.sin(aikaN * 9)) * .15 * p.v, p.z); g.rotation.y = p.r; if (p === mina) N.lappu('lt', String(Math.ceil(p.laatikko)), p.x, p.y + 3.4, p.z, '#ffd21f', 1); continue; }
    if (!p.arkki) p.arkki = pelaajaArkki(p.p); const m = maa(p.x, p.z), as = asentoNyt({pieru: p.pieru, ilmassa: p.ilma, kyyry: p.kyyry, v: p.v, tanssi: p.tanssi, t: aikaN * (p.p.k ? 1.3 : 1) + p.id * .37}); p.arkki.j.lisaa(p.x, p.y, p.z, p.r, as, 1, Math.min(m, p.y), p.suoja > 0 && p === mina && Math.sin(aikaN * 22) > 0 ? 1.35 : 1); if (pim) valo(p.x, p.z, 5, '#fff2d8', p === mina ? .5 : .3);
    if (p === mina && !p.kiinni) { N.rengas('mina', p.x, p.z, 1.15, p.kyyry ? '#8fd0ff' : '#ffffff', .5, m + .1); for (let i = 0; i < p.lataus; i++) { const e = (i - 1.5) * 1.1; N.lappu('pl' + i, '●', p.x + e * .36, p.y + (p.kyyry ? 3.3 : 4.6) + Math.sin(aikaN * 3 + i) * .06, p.z - e * .36, PALLOT[i], .42); } }
    if (p.p.k && p.v > .5 && !p.kyyry && !p.kiinni && (jalki = (jalki + 1) % 2)) H.hiukka(p.x + (R() - .5) * .5, p.y + .3, p.z + (R() - .5) * .5, (R() - .5), .8 + R(), (R() - .5), p.p.k > 1 ? yksi(['#ffd21f', '#fff', '#ffe98a']) : yksi(['#ff3b4e', '#ff9a6a']), .28, .7, {g: -.4, k: 1.5});
    if (p !== mina) N.lappu('n' + p.id, p.p.n, p.x, p.y + 4.9, p.z, p.p.b ? '#9dffe6' : '#fff', .8, .95); if (p.sanoo) { const t = aikaN - p.sanoo.t; if (t > 2) p.sanoo = null; else if (!p.kiinni) N.lappu('s' + p.id, B.SANAT[p.sanoo.i], p.x, p.y + 5.9 + Math.min(1, t * 6) * .5, p.z, '#ffd21f', 1.05, 1); } if (p.kiinni && p !== mina) { N.lappu('apu' + p.id, 'HELP!', p.x, p.y + 6.2, p.z, '#ff5a5a', 1.1); N.rengas('apu' + p.id, p.x, p.z, 2 + Math.sin(aikaN * 5) * .3, '#ffd21f', .9, .12); }
    if (p.huuto) { const t = aikaN - p.huuto.t; if (t > 1.4) p.huuto = null; else N.lappu('h' + p.id, HUUDOT[p.huuto.i][1], p.x, p.y + 5.6 + Math.min(1, t * 5) * .8, p.z, ASUT[p.p.c].paa, 1.7 - Math.max(0, t - 1) * 2, 1); }
  }
  for (let i = renkaat.length - 1; i >= 0; i--) { const q = renkaat[i]; q.t += dt * 1.6; if (q.t > 1) { renkaat.splice(i, 1); continue; } N.rengas('ään' + i, q.x, q.z, 1 + q.t * (q.r - 1), q.c, (1 - q.t) * .6, .14); }
  if (peli && !seis && W.ph === 'peli') { setTune(taso.t.aamu ? 'koti' : 'koulu', vaara > 1); if (vaara > 1 && (sydan -= dt) < 0) { sydan = .42; sfx.varpaat(); } } document.body.classList.toggle('vaara', peli && vaara > 1);
  if (W.ph === 'koti' && peli) { if (R() < dt * 3) H.konfetti((R() - .5) * taso.X * 1.6, 6 + R() * 3, (R() - .5) * taso.Z * 1.6, ['#ffd21f', '#e23fd2', '#3f8ff5', '#3fae3a', '#fff'], 40, 6); }
  H.paivita(dt); kameraan(dt); ilma.aika.value = aikaN; ilma.minaK.value.set(kohde.x, 0, kohde.z); paivitaValot(dt); N.valmis(); for (const q of arkit.values()) q.j.valmis(); if (peli) hud(); if ((vapautus += dt) > 4) { vapautus = 0; vapautaMuut(kaytossa); }
  piirturi.info.reset(); kuvaa(piirturi, kohtaus, kamera, innerHeight * piirturi.getPixelRatio());
}
const NAPAUTUS = .13;
function piirraVanhempi(q, s, d) {
  const f = s.f & 7, t = aikaN + q.id * .31, liikkuu = f === P.KAVELEE || f === P.VIE; openArkki(d.k + (f === P.JAHTAA ? 2 : 0)).j.lisaa(s.x, 0, s.z, s.r, f === P.JAHTAA ? 16 + (t / .075 | 0) % 6 : liikkuu ? 2 + (t / .1 | 0) % 6 : f === P.HAMILLAAN ? 15 : (t * 1.5 | 0) % 2, 1, 0, 1.05);
  if (tila !== 'peli') return 0; N.lappu('vn' + q.id, OPET[d.k].nimi, s.x, 5.5, s.z, '#ffe0f0', .85, .95); if (q.sanoo) { const u = aikaN - q.sanoo.t; if (u > 3) q.sanoo = null; else N.lappu('vs' + q.id, P.PUHEET[q.sanoo.i], s.x, 6.6 + Math.min(1, u * 6) * .3, s.z, f === P.JAHTAA ? '#ff5a4a' : '#ffd21f', 1.05, 1); }
  if (f === P.JAHTAA) { N.lappu('vm' + q.id, '!', s.x, 8.2 + Math.sin(aikaN * 9) * .15, s.z, '#ff2a3a', 1.8); if (R() < .3) H.hiukka(s.x + (R() - .5), 4.6, s.z + (R() - .5), 0, 1.6, 0, '#ffffff', .4, .5, {g: 0, k: 1, kasva: .5}); return 1.2; } return 0;
}
function piirraOpe(q, s) { // palauttaa vaaran: 0–1 kuinka lähellä, yli 1 kun jahtaa
  const d = taso.t.opet[q.l]; if (!d) return 0; if (d.laji === 'vanhempi') return piirraVanhempi(q, s, d); const A = OPET[d.k], f = s.f & 7, ep = (s.f >> 3 & 7) / 7, varo = s.f >> 6 & 1, t = aikaN + q.id * .31, L = hyp(s.x - mina.x, s.z - mina.z), peli = tila === 'peli'; let as = 0;
  if (f === P.TYO) { const n = (t / NAPAUTUS | 0) % 6; as = 9 + n; if (n === 3 && q.lyonti !== 3) sfx.kepi(peli ? rajaa(1.15 - L / 26, 0, 1) : .5); q.lyonti = n; } else if (f === P.KAVELEE || f === P.VIE) as = 2 + (t / (f === P.VIE ? .09 : .14) | 0) % 6; else if (f === P.JAHTAA) as = 16 + (t / .085 | 0) % 6; else if (f === P.TAULU) { as = (t * 5 | 0) % 2; if (R() < .1) sfx.liitu(peli ? rajaa(1 - L / 24, 0, 1) : .4); } else if (f === P.TUTKII) as = ep > .3 ? 8 : 0; else as = 15;
  openArkki(d.k).j.lisaa(s.x, 0, s.z, s.r, as, 1, 0, 1.05);
  // punaiset silmät hehkuvat, kun kasvot näkyvät
  const a = Math.round(s.r / (Math.PI / 4)) * Math.PI / 4, S = Math.sin(a), C = Math.cos(a), kohti = (S + C) * Math.SQRT1_2, hehku = f === P.JAHTAA ? 1.5 : 1; if (kohti > -.35) for (const e of [-1, 1]) N.hehku(s.x + S * SILMAT.z + C * e * SILMAT.x + .3, SILMAT.y + (f === P.JAHTAA ? -.1 : 0) + .24, s.z + C * SILMAT.z - S * e * SILMAT.x + .3, '#ff3a3a', .62 * hehku);
  if (f < P.SYO && f !== P.VIE) { piirraKeila(q.l, s, d, ep, f === P.JAHTAA); if (taso.t.pimeys > .7) for (const k of [4, 9]) valo(s.x + Math.sin(s.r) * k, s.z + Math.cos(s.r) * k, 5 + k * .4, '#ffb070', .6); } if (f === P.JAHTAA) valo(s.x, s.z, 6, '#ff8a50', .4);
  const m = f === P.JAHTAA ? ['!', '#ff2a3a', 2] : f === P.SYO ? ['♥', '#ff8ad0', 1.5] : f === P.HAMILLAAN ? ['?!', '#fff', 1.4] : ep > .1 ? ['?', '#ffb02a', 1 + ep] : varo ? ['…', '#ffd21f', 1.7] : f === P.TUTKII ? ['?', '#fff', 1.2] : null; if (m && peli) N.lappu('om' + q.id, m[0], s.x, 6.6 + Math.sin(aikaN * 8) * .1, s.z, m[1], m[2]);
  return !peli || mina.kiinni || mina.ulkona ? 0 : f === P.JAHTAA && L < 22 ? 1.2 : rajaa(1 - L / 13, 0, 1);
}
function piirraEsine(q, s) {
  const n = ['lennokki', 'kello', 'donitsi', 'pilvi'][q.l - 100]; if (!n) return; if (n === 'pilvi') { for (let i = 0; i < 2; i++) if (R() < .7) savua(s.x, s.z); N.kiekko('pilvi' + q.id, s.x, s.z, 4.2, '#7ac04a', .3, .13); return; }
  const g = N.malli(n, q.id, ESINEET[n]); g.position.set(s.x + (n === 'kello' && s.f ? Math.sin(aikaN * 60) * .08 : 0), s.y + (n === 'kello' || n === 'donitsi' ? .05 : 0), s.z); g.rotation.y = s.r + (n === 'kello' ? Math.PI / 4 - s.r : 0); N.hehku(s.x, s.y + .6, s.z, n === 'donitsi' ? '#ff9ad0' : '#ffffff', 2.4);
}

// --- Käynnistys ---
function kaynnista() {
  mina.p = siisti(profiili()); esittely(); kameraan(0, true); piirraAlku(); piirraVarit(); piirraValineet(); kokoNappi(); requestAnimationFrame(kuvaan); setTimeout(() => $('lataus').classList.add('pois'), 60);
  try { const v = JSON.parse(sessionStorage.getItem('escape-host') || 'null'); if (v && Date.now() - v.aika < 18e5 && TASOT[v.l]) { const b = $('jatka'); b.hidden = false; b.textContent = `REOPEN ${v.koodi}`; b.onclick = async () => { b.disabled = true; b.textContent = 'OPENING…'; try { await host(v.koodi); Object.assign(muisti, {l: Math.min(v.l, VIIMEINEN), pv: v.pv || 0, y: Math.min(v.y || 0, P.YRITYKSIA - 1)}); aloita(); b.hidden = true; } catch (e) { b.textContent = e.message || 'Did not work'; } b.disabled = false; }; } } catch { /* ei jatkettavaa */ }
  const linkki = () => { const m = location.hash.match(/^#j-([a-z]+-[a-z]+)$/i); if (m && net.mode === 'solo') { history.replaceState(null, '', location.pathname); avaaKaverit(cleanCode(m[1])); } }; linkki(); addEventListener('hashchange', linkki);
  window.__koulu = {katkaise, mina, pelaajat, botit, B, net, piirturi, muisti, M, ohja, teko, piirra, lopetaPuhe, uusiHuone, P, komento, annaValine, get W() { return W; }, get taso() { return taso; }, get tila() { return tila; }, get oliot() { return oliot; }, get puhe() { return puhe; }, asetaLaatu(n) { omaLaatu = true; laatu = n; koko(); }};
}
// Fontit ensin, jotta kyltit ja nimilaput piirtyvät oikealla kirjasimella.
setTimeout(() => Promise.race([document.fonts.load('40px Lilita'), new Promise(r => setTimeout(r, 1500))]).then(kaynnista, kaynnista), 30);
