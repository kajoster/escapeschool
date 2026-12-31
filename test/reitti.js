// Yhdistyvätkö pelit, kun wifi ei päästä laitteita juttelemaan suoraan? Tarvitsee PeerServerin portissa 9100 ja http-palvelimen portissa 8123 (ks. selain.js).
// Viestipalvelu käynnistyy tästä: npm i aedes ws
const {chromium, devices} = require('playwright'), assert = require('assert'), {Aedes} = require('aedes'), {WebSocketServer, createWebSocketStream} = require('ws');
(async () => {
  const mqtt = await Aedes.createBroker(), wss = new WebSocketServer({port: 9200}); wss.on('connection', w => mqtt.handle(createWebSocketStream(w)));
  let viesteja = 0, selkoa = 0, hukkaa = 0; mqtt.on('publish', (p, c) => { if (c) { viesteja++; if (/welcome|join|Kaveri/.test(p.payload.toString('latin1'))) selkoa++; } });
  mqtt.authorizeForward = (c, p) => Math.random() < hukkaa ? null : p; // hukkaa = osa viesteistä katoaa matkalla
  const b = await chromium.launch({args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--disable-background-timer-throttling', '--disable-renderer-backgrounding']}), {defaultBrowserType, ...puhelin} = devices['Pixel 7'];
  const sivu = async (poikki, vara = true) => { // poikki = suora reitti ei aukea, vara = viestipalvelu vastaa
    const x = await b.newContext(puhelin), p = await x.newPage(); p.on('pageerror', e => { console.error(e.stack); process.exitCode = 1; });
    await p.addInitScript(([poikki, vara]) => {
      window.KOULU_PEER = {host: 'localhost', port: 9100, path: '/', secure: false, config: {iceServers: []}}; window.KOULU_VARA = vara ? ['ws://localhost:9299', 'ws://localhost:9200'] : ['ws://localhost:9299']; // 9299 ei vastaa
      if (poikki) RTCPeerConnection.prototype.addIceCandidate = () => Promise.resolve();
    }, [poikki, vara]);
    await p.goto('http://localhost:8123/'); await p.waitForFunction(() => window.__koulu); await p.evaluate(() => __koulu.asetaLaatu(4)); return p;
  };
  const sulje = async () => { for (const x of b.contexts()) await x.close(); };
  const isanta = async (...e) => { const h = await sivu(...e); await h.tap('#kaverit'); await h.tap('text=START A GAME'); await h.waitForSelector('.koodi'); return [h, await h.textContent('.koodi')]; };
  const liity = async (p, k) => { await p.tap('#kaverit'); await p.fill('#koodi', k); await p.tap('text="JOIN"'); };
  const mukana = (p, ms) => p.waitForFunction(() => __koulu.net.mode === 'guest' && __koulu.pelaajat.size === 1, null, {timeout: ms}), virhe = (p, re, ms) => p.waitForFunction(re => new RegExp(re).test(document.querySelector('.virhe')?.textContent), re, {timeout: ms});
  { const [h, k] = await isanta(false), g = await sivu(false); await liity(g, k); await mukana(g, 6000); await g.waitForFunction(() => __koulu.net.route === 'direct'); await g.waitForTimeout(6000); assert.equal(viesteja, 0); console.log('ok suora reitti, varareittiä ei avata'); }
  for (const h0 of [0, .3]) {
    await sulje(); hukkaa = h0; viesteja = 0; const [h, k] = await isanta(true), g = await sivu(true), alku = Date.now(); await liity(g, k); await mukana(g, 25000); const aika = Date.now() - alku;
    assert.equal(await h.evaluate(() => __koulu.pelaajat.size), 1); assert.equal(await g.evaluate(() => __koulu.net.route), 'relay'); await h.tap('#pSulje');
    const missa = () => h.evaluate(() => { const q = [...__koulu.pelaajat.values()][0]; return [q.x, q.z]; }), a = await missa(); await g.keyboard.down('ArrowUp'); await g.waitForTimeout(700); await g.keyboard.up('ArrowUp'); await g.keyboard.down('ArrowRight'); await g.waitForTimeout(700); await g.keyboard.up('ArrowRight'); await g.waitForTimeout(1500);
    const c = await missa(); assert(Math.hypot(c[0] - a[0], c[1] - a[1]) > .3, `isäntä ei näe liikettä ${a} ${c}`); const v0 = viesteja; await g.waitForTimeout(5000);
    assert.equal(await g.evaluate(() => __koulu.net.mode), 'guest'); assert.equal(selkoa, 0); console.log(`ok varareitti (hukka ${h0}): mukana ${aika} ms, viive ${await g.evaluate(() => __koulu.net.ping)} ms, ${(viesteja - v0) / 5} viestiä/s`);
    await h.close(); hukkaa = 0;
  }
  await sulje(); { const [h, k] = await isanta(true), g = await sivu(true); await liity(g, k); await mukana(g, 25000); await g.close(); await h.waitForFunction(() => __koulu.pelaajat.size === 0, null, {timeout: 25000}); console.log('ok lähtenyt kaveri poistuu'); }
  await sulje(); { const [, k] = await isanta(true, false), g = await sivu(true, false); await liity(g, k); await virhe(g, 'could not connect to each other', 30000); console.log('ok virheilmoitus:', await g.textContent('.virhe')); }
  await sulje(); { // isäntä käy lähettämässä koodin toisessa sovelluksessa ja palaa
    const [h, k] = await isanta(false), nakyy = v => h.evaluate(v => { Object.defineProperty(document, 'hidden', {configurable: true, value: !v}); document.dispatchEvent(new Event('visibilitychange')); }, v);
    await nakyy(false); await h.waitForTimeout(8500); await nakyy(true); const g = await sivu(false); await liity(g, k); await mukana(g, 20000); console.log('ok isäntä palasi, koodi toimii yhä');
  }
  await sulje(); { const g = await sivu(false); await liity(g, 'FUNNY TIGER'); await virhe(g, 'No game found', 20000); console.log('ok koodia ei löydy'); }
  await b.close(); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
