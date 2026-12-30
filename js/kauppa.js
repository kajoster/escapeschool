// Koulukauppa. Varusteet ostetaan kerran ja ne ovat aina päällä. Apuvälineet ovat kertakäyttöisiä.
// Mikään ei ole pakollista: test/huoneet.mjs todistaa, että jokaisesta huoneesta pääsee pois ilman näitä.
export const VARUSTEET = [
  {id: 'kengat', nimi: 'Speed Shoes', hinta: 40, kuva: '👟', vari: '#ff3b4e', teksti: 'Run 25% faster. Zoom!'},
  {id: 'sukat', nimi: 'Sneaky Socks', hinta: 35, kuva: '🧦', vari: '#8a6cf0', teksti: 'Duck-walk faster. Slime never squeaks.'},
  {id: 'pavut', nimi: 'Can of Beans', hinta: 45, kuva: '🥫', vari: '#3fae3a', teksti: 'Farts reload twice as fast.'},
  {id: 'magneetti', nimi: 'Key Magnet', hinta: 60, kuva: '🧲', vari: '#e4283c', teksti: 'Keys and coins fly to you.'},
  {id: 'turbo', nimi: 'TURBO Speed Shoes', hinta: 120, kuva: '⚡', vari: '#ffd21f', teksti: 'Run 55% faster with lightning! Nobody can catch you.'}
];
export const VALINEET = [
  {id: 'lennokki', nimi: 'Paper Plane', hinta: 6, kuva: '✈️', teksti: 'Throw it. Teachers go and look where it lands.'},
  {id: 'donitsi', nimi: 'Donut', hinta: 8, kuva: '🍩', teksti: 'No teacher can say no to a donut. They stop and eat.'},
  {id: 'kello', nimi: 'Alarm Clock', hinta: 10, kuva: '⏰', teksti: 'Rings after 3 seconds. EVERY teacher runs to it.'},
  {id: 'pilvi', nimi: 'Stink Cloud', hinta: 10, kuva: '☁️', teksti: 'Nobody can see inside the green cloud.'},
  {id: 'laatikko', nimi: 'Cardboard Box', hinta: 12, kuva: '📦', teksti: 'Hide in the box. Stand still and you are just a box.'},
  {id: 'passi', nimi: 'Hall Pass', hinta: 20, kuva: '🎫', teksti: 'Works by itself: the teacher has to let you go once.'}
];
export const PIERUT = ['#a9e07e', '#8fd05f', '#c5ee8e', '#74b94a'];
