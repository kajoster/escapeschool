// Uusi versio näkyviin heti. Selain käyttää tallessa olevia tiedostoja jopa 10 minuuttia, ja puhelimessa sivu voi olla auki päiviä.
// Siksi peli kysyy avattaessa, sivulle palattaessa ja 5 minuutin välein, onko jokin tiedosto muuttunut. Jos on, uudet haetaan ja sivu
// ladataan uudelleen, mutta vain alkuvalikossa, ei koskaan kesken pelin. Tavallinen skripti: toimii, vaikka main.js ei käynnistyisi.
(() => {
  if (!/^https?:$/.test(location.protocol)) return;
  const merkki = r => r.ok ? (r.headers.get('etag') || r.headers.get('last-modified') || '').replace(/^W\//, '') : '', sivu = location.origin + location.pathname, kansio = sivu.replace(/[^/]*$/, ''), tiedossa = new Map();
  let uusi = false, kesken = false, viimeksi = 0;
  const tiedostot = () => [...new Set([sivu, ...performance.getEntriesByType('resource').map(q => q.name.split(/[?#]/)[0]).filter(u => u.startsWith(kansio) && /\.(js|css)$/.test(u))])];
  async function tutki() {
    if (kesken || uusi || document.hidden || Date.now() - viimeksi < 20000) return; kesken = true; viimeksi = Date.now();
    try {
      const l = await Promise.all(tiedostot().map(async u => { if (!tiedossa.has(u)) tiedossa.set(u, merkki(await fetch(u, {cache: 'force-cache'}))); const m = merkki(await fetch(u, {cache: 'no-cache'})); return m && tiedossa.get(u) && m !== tiedossa.get(u); })); // no-cache päivittää samalla selaimen muistin
      uusi = l.some(Boolean);
    } catch { /* ei verkkoa: yritetään myöhemmin */ } kesken = false; lataa();
  }
  function lataa() { // ei silmukkaa: enintään kerran minuutissa
    if (!uusi || document.body.dataset.tila !== 'alku' || !document.getElementById('verho').hidden) return;
    try { if (Date.now() - (+sessionStorage.getItem('escape-paivitys') || 0) < 60000) return; sessionStorage.setItem('escape-paivitys', Date.now()); } catch { return; }
    location.reload();
  }
  addEventListener('load', () => setTimeout(tutki, 300)); addEventListener('pageshow', e => { if (e.persisted) tutki(); }); document.addEventListener('visibilitychange', tutki); setInterval(tutki, 300000); setInterval(lataa, 1000);
})();
