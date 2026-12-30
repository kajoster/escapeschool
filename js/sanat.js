// Pelin koodi on kaksi helppoa englannin sanaa, esimerkiksi FUNNY TIGER.
// Koodin saa kirjoittaa isolla tai pienellä, yhteen tai erikseen, ja yksi kirjoitusvirhe sanassa annetaan anteeksi.
export const EKAT = 'FUNNY HAPPY SILLY LUCKY SUNNY SLEEPY HUNGRY JUMPY SNEAKY FLUFFY FUZZY CRAZY LAZY NOISY QUIET TINY GIANT LITTLE SUPER MEGA TURBO GOLDEN SILVER PURPLE ORANGE YELLOW GREEN PINK BLUE BLACK WHITE BROWN RAINBOW MAGIC SECRET BRAVE CLEVER SMART FAST SLOW SWEET SALTY SPICY FROZEN STICKY BOUNCY DANCING SINGING FLYING RUNNING LAUGHING COSMIC ELECTRIC STRIPED SPOTTED WOBBLY GRUMPY FANCY MIGHTY FARTING'.split(' ');
export const TOKAT = 'TIGER LION BEAR WOLF MOUSE HORSE DONKEY MONKEY PANDA KOALA ZEBRA GIRAFFE CAMEL RABBIT TURTLE LIZARD FROG DOLPHIN WHALE SHARK OCTOPUS PENGUIN PARROT CHICKEN DUCK GOOSE EAGLE SPIDER BEETLE SNAIL PANCAKE COOKIE DONUT BANANA APPLE MELON LEMON TOMATO POTATO CARROT PICKLE NOODLE PIZZA BURGER CHEESE WAFFLE MUFFIN PUDDING POPCORN PENCIL CRAYON ERASER BACKPACK LOCKER RULER TEACHER WINDOW PILLOW BLANKET SPOON KETTLE BUCKET HAMMER ROCKET ROBOT SCOOTER TRACTOR TRAIN BOAT PLANET COMET CLOUD THUNDER MOUNTAIN ISLAND CACTUS MUSHROOM FLOWER PIRATE KNIGHT WIZARD DRAGON GOBLIN NINJA CLOWN QUEEN GUITAR TRUMPET DRUM BALLOON SOCK BUTTON MITTEN HELMET'.split(' ');
const lahella = (a, b) => { if (Math.abs(a.length - b.length) > 1) return false; let i = 0; while (i < a.length && a[i] === b[i]) i++; const [x, y] = [a.slice(i), b.slice(i)]; return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1); };
const etsi = (l, s) => { if (l.includes(s)) return s; const k = l.filter(w => lahella(w, s)); return k.length === 1 ? k[0] : ''; };
export const arvoKoodi = () => { const [a, b] = crypto.getRandomValues(new Uint32Array(2)); return `${EKAT[a % EKAT.length]} ${TOKAT[b % TOKAT.length]}`; };
export function cleanCode(raw) { // -> 'FUNNY TIGER' tai '' jos koodia ei tunneta
  const s = String(raw).slice(0, 60).toUpperCase().normalize('NFD').replace(/[^A-Z]+/g, m => /[\s\-_+.,%\d]/.test(m) ? ' ' : '').trim(), o = s.split(' ');
  if (o.length === 2) { const a = etsi(EKAT, o[0]), b = etsi(TOKAT, o[1]); if (a && b) return `${a} ${b}`; }
  const y = o.join(''); for (const a of EKAT) if (y.startsWith(a)) { const b = etsi(TOKAT, y.slice(a.length)); if (b) return `${a} ${b}`; } return '';
}
