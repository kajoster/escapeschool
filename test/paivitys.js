// Uusi versio tulee näkyviin itsestään, vaikka palvelin antaa tiedostoille 10 minuutin välimuistin kuten GitHub Pages. Aja: node test/paivitys.js
const {chromium} = require('playwright'), http = require('node:http'), fs = require('node:fs'), path = require('node:path'), assert = require('node:assert/strict'), juuri = path.join(__dirname, '..');
let v = 1, haut = 0; const TYYPIT = {'.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.json': 'application/json', '.webmanifest': 'application/json'};
const s = http.createServer((q, a) => {
  const n = decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html'), f = path.join(juuri, n); if (!f.startsWith(juuri) || !fs.existsSync(f)) { a.writeHead(404); return a.end(); }
  haut++; const e = `"${v}-${n.length}"`, h = {etag: e, 'cache-control': 'max-age=600', 'content-type': TYYPIT[path.extname(n)] || 'application/octet-stream'}; if (q.headers['if-none-match'] === e) { a.writeHead(304, h); return a.end(); }
  let d = fs.readFileSync(f); if (n === '/js/tasot.js') d = String(d).replace('Good morning!', `Versio ${v}`); a.writeHead(200, h); a.end(d);
});
(async () => {
  await new Promise(r => s.listen(8124, r)); const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']}), x = await b.newContext({viewport: {width: 420, height: 270}}); let p = await x.newPage(), lataukset = 0; const laske = p => p.on('load', () => lataukset++), nimi = p => p.evaluate(async () => (await import('./js/tasot.js')).TASOT[0].nimi), odota = async (p, t) => { for (let i = 0; i < 80; i++) { if (await nimi(p).catch(() => '') === t) return; await new Promise(r => setTimeout(r, 250)); } }, valmis = p => p.waitForFunction(() => window.__koulu); laske(p);
  await p.goto('http://localhost:8124/'); await valmis(p); await p.waitForTimeout(2500); assert.equal(lataukset, 1, 'ilman uutta versiota ei ladata'); assert.equal(await nimi(p), 'Versio 1');
  v = 2; await p.close(); p = await x.newPage(); laske(p); lataukset = 0; await p.goto('http://localhost:8124/'); await odota(p, 'Versio 2'); await valmis(p); assert.equal(await nimi(p), 'Versio 2'); await p.waitForTimeout(3000); assert.equal(lataukset, 2, 'yksi uudelleenlataus'); console.log('avattaessa uusi versio ok');
  // sivu jää auki: kesken pelin ei ladata, alkuvalikossa ladataan
  await p.evaluate(() => sessionStorage.removeItem('escape-paivitys')); await p.waitForFunction(() => performance.now() > 21500, null, {timeout: 40000}); await p.click('#pelaa'); v = 3; await p.evaluate(() => document.dispatchEvent(new Event('visibilitychange'))); await p.waitForTimeout(3000); assert.equal(lataukset, 2, 'ei kesken pelin'); await p.evaluate(() => __koulu.lopetaPuhe()); await p.click('#valikko'); await p.click('text=QUIT'); await odota(p, 'Versio 3'); await valmis(p); assert.equal(await nimi(p), 'Versio 3'); console.log('auki jäänyt sivu päivittyy alkuvalikossa ok');
  await b.close(); s.close(); console.log('paivitys ok, hakuja', haut);
})().catch(e => { console.error(String(e.stack).slice(0, 900)); process.exit(1); });
