// Miltä koulu näyttää: rakentaa kartasta 3D-huoneen Juhlapelin palikkasarjalla. Säännöt ovat tiedostossa saannot.js.
import {Sarja, arpa} from './palikat.js';
import {C, LATTIA, SEINA, MATALA, KORKEA, KAAPPI} from './saannot.js';
// lattian kaksi väriä, seinä, paneeli, huonekalu, korostus, lamput
const TYYLIT = {
  koti: {l: ['#d9a566', '#cf9858'], s: '#ffe2b0', p: '#f0b96a', h: '#b06a34', k: '#2277ea', lamppu: '#ffe0a0', pinta: 'lauta'},
  luokka: {l: ['#d3dcc4', '#bccbb0'], s: '#a9cbe4', p: '#6f9cc4', h: '#b57a40', k: '#c94f3a', lamppu: '#ffe2ae', pinta: 'sileä'},
  kirjasto: {l: ['#8a5a36', '#7f5230'], s: '#a8d0ac', p: '#5f9474', h: '#6b3f24', k: '#d8a63a', lamppu: '#ffd08a', pinta: 'lauta'},
  labra: {l: ['#a9b9bd', '#93a5ab'], s: '#a4d6dc', p: '#5fa0ac', h: '#dfe7ea', k: '#6fdc4a', lamppu: '#d6ffe6', pinta: 'sileä'},
  ruokala: {l: ['#c9b58c', '#a98f68'], s: '#ffc9a4', p: '#d8805c', h: '#d8dde4', k: '#e8a02a', lamppu: '#ffdca0', pinta: 'sileä'},
  musiikki: {l: ['#b8788e', '#aa6c82'], s: '#c0aee8', p: '#8672bc', h: '#2a2a36', k: '#ffc928', lamppu: '#ffc8e8', pinta: 'kangas'},
  kuvis: {l: ['#b0a48e', '#a3967f'], s: '#cdbcf0', p: '#927ec8', h: '#c9954e', k: '#e23fd2', lamppu: '#fff0c8', pinta: 'lauta'},
  sali: {l: ['#c98f4a', '#c18743'], s: '#a8c4ec', p: '#c23030', h: '#d9722c', k: '#ffffff', lamppu: '#ffeac0', pinta: 'lauta'},
  kellari: {l: ['#a4a8b4', '#969aa8'], s: '#b0b6c6', p: '#7c8498', h: '#7a5a3c', k: '#9aa04a', lamppu: '#ffb060', pinta: 'kivi'},
  rehtori: {l: ['#b04a58', '#a2404e'], s: '#e0bcc4', p: '#a06a78', h: '#5a2f1c', k: '#e0b040', lamppu: '#ffb890', pinta: 'kangas'}
};
const KIRJAT = ['#c23030', '#2a59b8', '#3fae3a', '#ffc928', '#8a3aa0', '#e07a2a', '#e6e0cc', '#2d7f8c'];
function hylly(k, y, r, tyyli) { // korkea hylly, 3 riviä kirjoja tai laatikoita
  k.b(2.94, 3.7, 1.7, y.h, 0, 0, 0, {t: 'lauta'}); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) { k.b(2.62, .92, .1, '#1d1620', 0, .3 + j * 1.12, s * .83); let x = -1.18; while (x < 1.1) { const w = .18 + r() * .2; if (r() < .9) k.b(w, .5 + r() * .34, .14, tyyli === 'kellari' ? ['#8a7a5a', '#6d7480', '#54606d'][r() * 3 | 0] : KIRJAT[r() * 8 | 0], x + w / 2, .32 + j * 1.12, s * .88, {r: .02}); x += w + .03; } }
  if (r() < .4) k.b(.7, .5, .6, KIRJAT[r() * 8 | 0], r() - .5, 3.7, 0);
}
function matala(k, y, r, tyyli, m) { // pulpetti, laboratoriopöytä, ruokapöytä, rumpu… Korkeus aina 1,5
  const top = (c, t = 'lauta') => { k.b(2.72, .2, 2, c, 0, 1.28, 0, {t}); };
  if (m === 'D') { k.b(2.98, 1.3, 1.8, y.h, 0, 0, 0, {t: 'lauta'}); k.b(3, .2, 2.1, y.k, 0, 1.3, 0); k.b(.8, .3, .6, '#f2efe6', .5, 1.5, .2); k.p(.22, '#e4283c', -.8, 1.7, .3); return; }
  if (tyyli === 'sali') { if (r() < .5) { for (let i = 0; i < 3; i++) k.b(2.6 - i * .2, .48, 1.9 - i * .14, i === 2 ? '#e8ddc6' : y.h, 0, i * .5, 0, {t: i === 2 ? 'kangas' : 'lauta'}); } else { k.b(2.7, .75, 2.1, '#2a59b8', 0, 0, 0, {t: 'kangas'}); k.b(2.7, .73, 2.1, '#c23030', 0, .77, 0, {t: 'kangas'}); } return; }
  if (tyyli === 'kellari') { k.b(1.5, 1.5, 1.5, y.h, -.5, 0, 0, {t: 'lauta'}); k.b(1.1, 1.1, 1.2, '#8a6a44', .8, 0, .2, {t: 'lauta', ry: .2}); return; }
  if (tyyli === 'koti') { k.b(2.7, .9, 2, '#c94f3a', 0, 0, 0, {t: 'kangas', r: .15}); k.b(2.7, 1, .5, '#b0402e', 0, .5, -.8, {t: 'kangas', r: .15}); return; }
  if (tyyli === 'musiikki' && r() < .55) { if (r() < .5) { k.l(1, 1, 1.2, '#c22b35', 0, .1, 0, {n: 14}); k.l(1.05, 1.05, .12, '#f2efe6', 0, 1.3, 0, {n: 14}); k.l(1.06, 1.06, .1, '#ffc928', 0, .1, 0, {n: 14}); } else { k.b(2.8, 1.4, 1.5, '#1b1b24', 0, 0, 0); k.b(2.5, .1, .5, '#ffffff', 0, 1, .8); for (let i = 0; i < 9; i++) k.b(.12, .08, .3, '#111', -1.1 + i * .27, 1.1, .72); } return; }
  for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(.18, 1.3, .18, '#4a4f5c', a * 1.15, 0, b * .78);
  k.b(2.5, .5, .12, y.p, 0, .75, .82); k.b(2.5, .5, .12, y.p, 0, .75, -.82); top(tyyli === 'labra' || tyyli === 'ruokala' ? y.h : y.h, tyyli === 'labra' || tyyli === 'ruokala' ? 'sileä' : 'lauta');
  const n = r();
  if (tyyli === 'labra') { const c = ['#6fdc4a', '#e23fd2', '#3fc8f0', '#ffb02a'][r() * 4 | 0]; k.l(.1, .34, .5, c, n - .5, 1.48, .2, {t: 'valo'}); k.l(.09, .09, .3, '#dff', n - .5, 1.95, .2); if (n < .5) k.valo(n - .5, 1.8, .2, c, 2.2); k.b(.7, .1, .5, '#fff', -.8, 1.48, -.3); }
  else if (tyyli === 'ruokala') { k.b(.9, .08, .7, '#e8a02a', n - .6, 1.48, .1); k.l(.3, .22, .16, '#fff', n - .6, 1.55, .1); k.l(.24, .24, .06, '#8fb04a', n - .6, 1.68, .1); if (n > .5) k.l(.13, .13, .4, '#3f8ff5', -.9, 1.48, .4); }
  else if (tyyli === 'kuvis') { for (let i = 0; i < 4; i++) k.l(.15, .15, .3, KIRJAT[(r() * 8) | 0], -.9 + i * .4, 1.48, -.4); k.b(.9, .06, .7, '#fff', .3, 1.48, .3); k.b(.3, .04, .3, KIRJAT[r() * 8 | 0], .2, 1.55, .3); }
  else { if (n < .75) k.b(.62, .1, .8, KIRJAT[r() * 8 | 0], n - .5, 1.48, .1, {ry: n}); if (r() < .5) k.b(.5, .06, .7, '#f6f4ec', -.7, 1.48, -.2, {ry: -.2}); if (r() < .4) k.b(.08, .08, .5, '#ffc928', .8, 1.48, .2, {ry: 1}); }
}
function jaakaappi(k) { k.b(2.3, 4, 2, '#eef3f8', 0, 0, 0, {r: .12}); k.b(2.32, .08, 2.02, '#b9c6d6', 0, 2.5, 0); for (const y of [1.3, 2.9]) k.b(.12, .7, .14, '#8593a8', -.85, y, 1.06); for (const [x, y, c] of [[.3, 3.2, '#ff5a6a'], [.7, 2.9, '#ffd21f'], [.2, 1.7, '#3fae3a']]) k.b(.3, .3, .06, c, x, y, 1.02); }
function tiski(k, i) { k.b(3, 1.35, 2.2, '#7ec8c0', 0, 0, 0, {r: .04}); for (const s of [-1, 1]) { k.b(1.3, 1, .08, '#93d8d0', s * .72, .16, 1.1); k.b(.4, .09, .1, '#ffffff', s * .72, .95, 1.16); } k.b(3.02, .16, 2.3, '#fff6e6', 0, 1.34, 0, {r: .03}); if (i % 4 === 3) { for (const [x, z] of [[-.6, -.4], [.6, -.4], [-.6, .5], [.6, .5]]) k.l(.36, .36, .06, '#2a2f3c', x, 1.5, z, {n: 12}); k.l(.42, .4, .5, '#e4283c', .6, 1.54, -.4, {n: 14}); } else if (i % 4 === 0) { k.b(1.4, .06, 1.1, '#9fb0c2', 0, 1.48, 0); k.b(.12, .8, .12, '#c9d2dc', 0, 1.5, -.75); k.b(.12, .1, .5, '#c9d2dc', 0, 2.25, -.55); } else { k.p(.26, '#ff8a2a', -.5, 1.72, .1); k.p(.26, '#e4283c', -.05, 1.72, -.1); k.p(.26, '#6fce3c', -.2, 1.72, .4); if (i % 2) { k.b(.7, .7, .5, '#ff7a8a', .8, 1.5, -.2, {r: .1}); } } }
export function kaappi(k, c = '#4a78a8') { k.b(2.2, 3.9, 1.9, c, 0, 0, 0); for (const s of [-1, 1]) { k.b(.98, 3.6, .1, '#5d8cbd', s * .52, .16, .95); for (let i = 0; i < 3; i++) k.b(.6, .08, .06, '#23344c', s * .52, 3.1 - i * .2, 1.01); k.b(.12, .34, .12, '#ffc928', s * .16, 1.8, 1.02); } k.b(.9, .5, .06, '#ffffff', 0, 2.2, 1.02); }
const tuoliMalli = (k, v) => { for (const a of [-1, 1]) for (const b of [-1, 1]) k.b(.12, .7, .12, '#4a4f5c', a * .5, 0, b * .45); k.b(1.3, .16, 1.2, v, 0, .62, 0, {t: 'lauta'}); k.b(1.3, 1, .16, v, 0, .9, -.62 * -1, {t: 'lauta'}); };
const sanky = (k, v) => { k.b(2.7, .6, 2.6, '#8a5a36', 0, 0, 0, {t: 'lauta'}); k.b(2.5, .4, 2.4, '#ffffff', 0, .5, 0, {t: 'kangas', r: .12}); k.b(1.7, .3, 2.44, v, .5, .72, 0, {t: 'kangas', r: .1}); k.b(.7, .3, 1.5, '#dfeaff', -.85, .85, 0, {t: 'kangas', r: .12}); k.b(.2, 1.7, 2.6, '#6f4526', -1.4, 0, 0, {t: 'lauta'}); };

export function rakenna(T, yo = true) {
  const k = new Sarja(), t = T.t, y = TYYLIT[t.tyyli], r = arpa(T.i * 77 + 5), {w, h} = T, X = w * C / 2, Z = h * C / 2, valot = [], koti = t.tyyli === 'koti';
  k.b(w * C + 1.4, 1.6, h * C + 1.4, y.p, 0, -1.72, 0, {r: 0}); // jalusta
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) k.b(C, .24, C, y.l[(i + j) & 1], T.X(i), -.24, T.Z(j), {t: y.pinta, r: 0});
  if (t.tyyli === 'sali') { for (const s of [-1, 1]) k.b(.24, .03, h * C - 4, '#ffffff', s * (X - 2), 0, 0, {r: 0}); k.b(w * C - 4, .03, .24, '#ffffff', 0, 0, 0, {r: 0}); k.o(4, .13, '#ffffff', 0, .02, 0, {rx: Math.PI / 2}); }
  // seinät: takana korkeat, edessä vain matala reunus, jotta huoneeseen näkee
  const H = 6, o = T.ovi, pala = (a, b, f) => { if (b - a > .05) f(a, b); }, zs = (a, b) => { k.b(b - a, H, .5, y.s, (a + b) / 2, 0, -Z - .25, {t: 'tiili', r: 0}); k.b(b - a, 1.5, .62, y.p, (a + b) / 2, 0, -Z - .2, {t: 'lauta', r: 0}); k.b(b - a, .2, .72, '#e8dcc0', (a + b) / 2, 1.5, -Z - .2, {r: 0}); }, xs = (a, b) => { k.b(.5, H, b - a, y.s, -X - .25, 0, (a + b) / 2, {t: 'tiili', r: 0}); k.b(.62, 1.5, b - a, y.p, -X - .2, 0, (a + b) / 2, {t: 'lauta', r: 0}); k.b(.72, .2, b - a, '#e8dcc0', -X - .2, 1.5, (a + b) / 2, {r: 0}); };
  if (o.s === 'z') { pala(-X, o.x - 1.4, zs); pala(o.x + 1.4, X, zs); k.b(2.8, H - 4.4, .5, y.s, o.x, 4.4, -Z - .25, {t: 'tiili', r: 0}); xs(-Z - .5, Z); } else { pala(-Z, o.z - 1.4, xs); pala(o.z + 1.4, Z, xs); k.b(.5, H - 4.4, 2.8, y.s, -X - .25, 4.4, o.z, {t: 'tiili', r: 0}); zs(-X - .5, X); }
  k.b(w * C + 1, .34, .4, y.p, 0, 0, Z + .2, {t: 'lauta'}); k.b(.4, .34, h * C + 1, y.p, X + .2, 0, 0, {t: 'lauta'});
  // ovenkarmi ja EXIT-kyltti
  k.s(o.x, 0, o.z, o.s === 'z' ? 0 : Math.PI / 2, 1, k => { for (const s of [-1, 1]) k.b(.3, 4.5, .9, '#f2e6c8', s * 1.5, 0, -.1); k.b(3.3, .36, .9, '#f2e6c8', 0, 4.4, -.1); k.b(2.8, 4.4, .1, '#0c0d18', 0, 0, -.5); });
  // taulut ja julisteet taulun seinälle, ikkunat vasemmalle seinälle
  const vapaa = (s, a, r) => !(o.s === s && Math.abs((s === 'z' ? o.x : o.z) - a) < r + 2);
  const op = t.opet.find(q => q.laji === 'luokka'), bx = op ? T.X(op.c) : 0;
  if (!koti && t.tyyli !== 'sali' && t.tyyli !== 'kellari' && vapaa('z', bx, 4)) { k.b(8.4, 2.9, .2, '#8a5a36', bx, 2, -Z + .1, {t: 'lauta'}); k.b(8, 2.5, .14, '#1f4a3a', bx, 2.2, -Z + .18, {t: 'kangas'}); for (let i = 0; i < 4; i++) { let x = bx - 3.5; while (x < bx + 2.4) { const l = .3 + r() * .9; k.b(l, .1, .04, '#dfeee2', x + l / 2, 4.2 - i * .5, -Z + .27, {r: 0}); x += l + .25; } } k.b(7, .14, .4, '#8a5a36', bx, 1.98, -Z + .3); }
  for (let i = 0; i < w; i++) { const x = T.X(i); if (r() < .45 && vapaa('z', x, 1.5) && (Math.abs(x - bx) > 5.6 || t.tyyli === 'sali')) { const c = KIRJAT[r() * 8 | 0]; k.b(1.5, 1.9, .1, '#f6f0dc', x, 2.4, -Z + .08); k.b(1.2, 1.1, .06, c, x, 3, -Z + .14); k.b(.5, .5, .06, KIRJAT[r() * 8 | 0], x + r() * .4 - .2, 3.2, -Z + .18); } }
  for (let j = 0; j < h; j += 2) { const z = T.Z(j) + 1.5; if (z > Z - 2 || !vapaa('x', z, 1.6) || t.tyyli === 'kellari' && j % 4) continue; k.b(.2, 2.7, 2.9, '#f2e6c8', -X + .04, 2.1, z); k.b(.14, 2.3, 2.5, '#bfe8ff', -X + .12, 2.3, z, {t: 'valo'}); k.b(.18, 2.3, .14, '#f2e6c8', -X + .14, 2.3, z); k.b(.18, .14, 2.5, '#f2e6c8', -X + .14, 3.4, z); if (j % 4 === 0) valot.push([-X + 3, z, 7, '#ffe9b8', koti ? .5 : .3]); }
  // kello seinällä
  if (vapaa('x', -Z + 1.5, 1)) { k.l(.8, .8, .16, '#1c2140', -X + .1, 5, -Z + 1.6, {n: 14, rz: Math.PI / 2}); k.l(.66, .66, .2, '#fff', -X + .12, 5.0, -Z + 1.6, {n: 14, rz: Math.PI / 2}); }
  // huonekalut
  const m = (c, r) => c < 0 || r < 0 || c >= w || r >= h ? '' : T.merkit[r * w + c];
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const q = T.ruudut[j * w + i], x = T.X(i), z = T.Z(j), e = m(i, j); if (e === 'g' || q === LATTIA) continue;
    if (q === SEINA) { k.b(C, koti ? 2.3 : 3.9, m(i, j - 1) === '#' || m(i, j + 1) === '#' || m(i, j + 1) === 'g' || m(i, j - 1) === 'g' ? C : 1.4, y.s, x, 0, z, {t: 'tiili', r: 0}); k.b(C + .04, .3, m(i, j - 1) === '#' || m(i, j + 1) === '#' ? C + .04 : 1.7, '#e8dcc0', x, koti ? 2.3 : 3.9, z, {r: 0}); continue; }
    k.s(x, 0, z, 0, 1, k => { if (e === 'f') jaakaappi(k); else if (e === 'o') tiski(k, i); else if (q === KORKEA) hylly(k, koti ? {...y, h: '#8a5a36'} : y, r, t.tyyli); else if (q === KAAPPI) kaappi(k); else if (e === 'D' && koti) { for (const a of [-1, 1]) k.b(.24, 1.3, .24, '#6f4526', a * 1.1, 0, 0); k.b(2.98, .2, 2.98, '#d08a44', 0, 1.3, 0, {t: 'lauta', r: 0}); } else matala(k, y, r, t.tyyli, e); });
  }
  T.tuolit.forEach((a, i) => k.s(a.x, 0, a.z, 0, 1, k => koti && !t.koti ? sanky(k, ['#2277ea', '#e23fd2', '#3fae3a'][i % 3]) : t.koti ? 0 : tuoliMalli(k, KIRJAT[i % 4])));
  for (const a of T.narisee) { k.l(1.15, 1.2, .07, '#62c93a', a.x, 0, a.z, {n: 11}); k.l(.5, .55, .12, '#8fe85a', a.x + .3, 0, a.z - .2, {n: 9}); k.l(.3, .34, .09, '#62c93a', a.x - 1, 0, a.z + .8, {n: 8}); }
  for (const a of T.kytkimet) k.b(2.2, .1, 2.2, '#1c2140', a.x, 0, a.z);
  // lamput roikkuvat rivissä
  const nl = Math.max(2, Math.round(w / 5)); for (let i = 0; i < nl; i++) for (const s of h > 9 ? [-.5, .5] : [0]) valot.push([(i + .5) / nl * w * C - X, s * Z, 9.5, y.lamppu, koti ? .3 : .28]);
  return {o: k.tee(), valot, y, X, Z, H};
}
// Esineet, jotka liikkuvat tai katoavat. Näitä pyydetään joka kuvassa näyttämöltä (nayttamo.js).
export const ESINEET = {
  avain: k => { k.o(.42, .13, '#ffc928', 0, 1.1, 0); k.b(.2, 1, .2, '#ffc928', 0, -.2, 0); k.b(.42, .18, .2, '#ffc928', .22, -.2, 0); k.b(.32, .18, .2, '#ffc928', .18, .12, 0); },
  kolikko: k => { k.l(.46, .46, .14, '#ffc928', 0, 0, 0, {n: 14, rx: Math.PI / 2}); k.b(.14, .44, .18, '#e09a10', 0, -.15, 0); },
  muro: k => { k.l(.6, .36, .4, '#3f8ff5', 0, 0, 0, {n: 12}); k.l(.54, .54, .1, '#fff', 0, .34, 0, {n: 12}); for (let i = 0; i < 7; i++) k.o(.1, .05, ['#ffc928', '#e4283c', '#3fae3a'][i % 3], Math.sin(i * 2.2) * .3, .48, Math.cos(i * 2.2) * .3, {rx: 1.57}); k.b(.08, .7, .1, '#c9d2dc', .45, .3, 0, {rz: -.5}); },
  reppu: k => { k.b(1.1, 1.3, .7, '#e4283c', 0, 0, 0, {t: 'kangas', r: .16}); k.b(.8, .55, .2, '#ffd21f', 0, .15, .4, {t: 'kangas'}); k.b(.4, .14, .14, '#1c2140', 0, 1.28, 0); },
  ovi: k => { k.b(2.6, 4.3, .24, '#8a4a2c', 0, 0, 0, {t: 'lauta'}); k.b(1.1, 1.2, .1, '#ffe9a8', 0, 2.6, .12); k.b(.26, .26, .3, '#ffc928', .95, 2, .16); k.b(.6, .6, .16, '#9aa2b4', .8, 1, .16); },
  oviauki: k => { k.b(2.6, 4.3, .24, '#8a4a2c', 1.3, 0, 0, {t: 'lauta'}); k.b(.26, .26, .3, '#ffc928', 2.3, 2, .16); },
  exit1: k => { k.b(2.1, .8, .2, '#8a1420', 0, 0, 0); k.b(1.9, .6, .1, '#ff3040', 0, .1, .1, {t: 'valo'}); }, exit2: k => { k.b(2.1, .8, .2, '#145a2a', 0, 0, 0); k.b(1.9, .6, .1, '#3cff7a', 0, .1, .1, {t: 'valo'}); },
  portti: k => { for (let i = 0; i < 6; i++) k.b(.18, 3.5, .18, '#ffc928', 0, 0, -1.25 + i * .5); for (const y of [.5, 2.9]) k.b(.24, .22, 3, '#e09a10', 0, y, 0); },
  porttiz: k => { for (let i = 0; i < 6; i++) k.b(.18, 3.5, .18, '#ffc928', -1.25 + i * .5, 0, 0); for (const y of [.5, 2.9]) k.b(3, .22, .24, '#e09a10', 0, y, 0); },
  nappi: k => k.b(1.6, .3, 1.6, '#ffd21f', 0, 0, 0, {r: .1}),
  lennokki: k => { k.b(.2, .3, 1.7, '#fff', 0, 0, 0); for (const s of [-1, 1]) k.b(.8, .07, 1.5, '#eef3ff', s * .4, .26, -.1, {rz: s * .24, ry: s * .3}); },
  kello: k => { k.l(.62, .62, .4, '#e4283c', 0, .3, 0, {n: 14, rx: Math.PI / 2}); k.l(.5, .5, .46, '#fff', 0, .28, .02, {n: 14, rx: Math.PI / 2}); k.b(.08, .4, .1, '#1c2140', 0, .5, .26); k.b(.3, .08, .1, '#1c2140', .12, .48, .26); for (const s of [-1, 1]) { k.p(.24, '#ffc928', s * .4, 1.12, 0); k.b(.14, .3, .14, '#1c2140', s * .34, 0, 0); } },
  donitsi: k => { k.l(.8, .8, .06, '#fff', 0, 0, 0, {n: 14}); k.o(.46, .24, '#d99a4a', 0, .26, 0, {rx: Math.PI / 2}); k.o(.46, .2, '#ff7ac4', 0, .36, 0, {rx: Math.PI / 2}); for (let i = 0; i < 9; i++) k.b(.12, .06, .05, ['#fff', '#ffd21f', '#3f8ff5'][i % 3], Math.sin(i * .7) * .46, .54, Math.cos(i * .7) * .46, {ry: i}); },
  laatikko: k => { k.b(2.1, 2.3, 2.1, '#c08a4a', 0, .1, 0, {t: 'kangas', r: .04}); k.b(2.14, .24, .5, '#e0c08a', 0, 2.2, 0); k.b(.5, 1, .06, '#e0c08a', 0, 1.4, 1.06); for (const s of [-1, 1]) { k.b(.24, .16, .06, '#1c2140', s * .4, 1.2, 1.06); } }
};
