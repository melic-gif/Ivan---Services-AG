// ============================================================
//  Spieldaten und Einstellungen – hier kann man das Spiel tunen
// ============================================================

const GAME_W = 960;
const GAME_H = 540;
const FONT = 'Fredoka, Arial, Helvetica, sans-serif';

const CFG = {
  daySeconds: 240,          // echte Sekunden pro Spieltag (08:00–18:00)
  dayStartMin: 8 * 60,
  dayEndMin: 18 * 60,
  ivanSpeed: 190,           // Pixel pro Sekunde
  customerSpeed: 95,

  // Pizzaofen (Sekunden im Ofen)
  bakeDone: 12,             // ab hier ist die Pizza fertig (grün)
  bakeWarn: 19,             // ab hier blinkt und piept es
  bakeBurn: 24,             // ab hier verbrannt
  ovenSlots: 2,

  // Geduld der Kunden (Sekunden, wird mit jedem Tag etwas kürzer)
  queuePatience: 45,
  pizzaPatience: 110,
  carPatience: 130,
  doorPatience: 145,
  patienceLossPerDay: 0.03, // so viel weniger Geduld pro Tag (3 %)
  minPatience: 0.65,

  // Wie oft neue Kunden kommen (Sekunden)
  spawnStart: 13,           // an Tag 1 etwa alle 13 Sekunden
  spawnFasterPerDay: 0.5,   // jeden Tag 0.5 s schneller
  spawnMin: 6,              // aber nie öfter als alle 6 Sekunden

  frenchChance: 0.25,       // Anteil französischer Kunden

  // Grundlohn pro Auftrag (dazu kommt Trinkgeld)
  pay: { pizza: 40, car: 150, door: 180 },

  // Wie oft Aufträge vorkommen
  jobWeights: { pizza: 35, car: 22, door: 18, online: 25 },
};

const TOPPINGS = [
  { key: 'kaese',    name: 'Käse',     color: 0xffd34d },
  { key: 'salami',   name: 'Salami',   color: 0xb3262e },
  { key: 'pilze',    name: 'Pilze',    color: 0xcdb592 },
  { key: 'peperoni', name: 'Peperoni', color: 0x3fa34d },
  { key: 'schinken', name: 'Schinken', color: 0xf29bb0 },
  { key: 'oliven',   name: 'Oliven',   color: 0x2b2b2b },
];

const CAR_PROBLEMS = [
  { key: 'reifen',   name: 'Platter Reifen', tool: 'Luftpumpe' },
  { key: 'batterie', name: 'Batterie leer',  tool: 'Ladekabel' },
  { key: 'oel',      name: 'Kein Öl mehr',   tool: 'Ölkanne' },
];
const CAR_TOOLS = ['Luftpumpe', 'Ladekabel', 'Ölkanne'];
const CUSTOMER_CAR_COLORS = [0x3b82c4, 0xe76f51, 0x2a9d8f, 0xe9c46a, 0x8d99ae, 0x6a4c93, 0xf4a261];
const CUSTOMER_CAR_STYLES = ['sedan', 'sedan', 'suv', 'sedan', 'limo', 'sedan', 'suv'];

// Gegenstände für den Online-Verkauf.
// titles[0] = guter Titel, titles[1] = mittel, titles[2] = schlecht
const SELL_ITEMS = [
  { key: 'lampe',   name: 'Alte Lampe',   min: 20,  max: 45,  color: 0xf2c14e, titles: ['Vintage-Lampe, top Zustand', 'Lampe', 'Ding mit Licht'] },
  { key: 'velo',    name: 'Velo',         min: 120, max: 220, color: 0x3b82c4, titles: ['Velo, 21 Gänge, frisch geölt', 'velo zu verkaufen', 'Fahrzeug ohne Motor'] },
  { key: 'zwerg',   name: 'Gartenzwerg',  min: 5,   max: 18,  color: 0xd64545, titles: ['Original Gartenzwerg, handbemalt', 'Zwerg', 'Kleiner Mann mit Mütze'] },
  { key: 'gitarre', name: 'Gitarre',      min: 90,  max: 170, color: 0xa0522d, titles: ['Akustikgitarre inkl. Tasche', 'Gitarre billig', 'Musik-Holzding'] },
  { key: 'tv',      name: 'Fernseher',    min: 80,  max: 160, color: 0x333344, titles: ['Flachbild-TV 40 Zoll, wie neu', 'TV', 'Kiste mit Bild'] },
  { key: 'sessel',  name: 'Sessel',       min: 40,  max: 90,  color: 0x7a5c99, titles: ['Bequemer Lesesessel', 'Sessel gebraucht', 'Sitzmöbel (riecht etwas)'] },
  { key: 'konsole', name: 'Spielkonsole', min: 110, max: 200, color: 0x222222, titles: ['Spielkonsole mit 2 Controllern', 'Konsole', 'Gamebox irgendwas'] },
];

const BUYER_NAMES = ['Anna', 'Marco', 'Sabine', 'Luca', 'Petra', 'Reto', 'Mehmet', 'Nina', 'Jonas', 'Elif'];
const BUYER_TEXTS = [
  'Hallo! Ist das noch zu haben? Ich biete {x} Fr.',
  'Letzter Preis? {x} Fr. und ich hole es heute ab.',
  'Geht auch für {x}.-?',
  'Ich gebe dir {x} Fr. bar auf die Hand.',
  'Super Inserat! {x} Fr. wäre mein Angebot.',
];

// Luxus-Shop (erfundene Marken)
const WATCHES = [
  { key: 'tikko',   name: 'Tikko Plastik',  price: 150,   color: 0x46b3e6 },
  { key: 'sport',   name: 'Sportchrono',    price: 900,   color: 0x9aa5b1 },
  { key: 'taucher', name: 'Taucher Stahl',  price: 2800,  color: 0x1f6feb },
  { key: 'krone',   name: 'Goldene Krone',  price: 8500,  color: 0xe0b23a },
  { key: 'diamant', name: 'Diamant Royale', price: 22000, color: 0xb9f2ff },
];

const CARS = [
  { key: 'cabrio',  name: 'Cabrio Sole',         price: 4500,   color: 0xf2c14e, style: 'cabrio',  len: 84 },
  { key: 'limo',    name: 'Limousine Imperator', price: 12000,  color: 0x26262e, style: 'limo',    len: 102 },
  { key: 'suv',     name: 'SUV Titan',           price: 20000,  color: 0xf5f5f5, style: 'suv',     len: 88 },
  { key: 'sport',   name: 'Sportwagen Furia',    price: 38000,  color: 0xd62828, style: 'sport',   len: 86 },
  { key: 'hyper',   name: 'Hypercar Fulmine',    price: 75000,  color: 0x2ec4b6, style: 'hyper',   len: 90 },
  { key: 'stretch', name: 'Goldene Stretchlimo', price: 120000, color: 0xe0b23a, style: 'stretch', len: 108 },
];

const FRENCH_HELLO = ['Bonjour Ivan!', 'Bonjour, ça va?', 'Salut Ivan!'];
const FRENCH_HAPPY = ['Merci beaucoup!', 'Formidable!', 'Magnifique, Ivan!', 'Au revoir!', 'Oh là là, super!'];
const FRENCH_ANGRY = ['Sacrebleu!', 'Oh là là… trop lent!', 'Mon Dieu!'];

const LUX_COMMENTS = [
  'Schöne Uhr, Ivan!',
  'Wow, ist das dein Auto da draussen?',
  'Ivan, du lebst wie ein König!',
  'Läuft gut bei dir, oder?',
  'Mit der Uhr bist du sicher nie zu spät!',
];

// Geldformat wie in der Schweiz: 1'250 Fr.
function fmtMoney(n) {
  const s = Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, "'");
  return s + ' Fr.';
}

function fmtClock(minutes) {
  const h = Math.floor(minutes / 60);
  const m = Math.floor(minutes % 60);
  return String(h).padStart(2, '0') + ':' + String(m).padStart(2, '0');
}

function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function rand(a, b) { return a + Math.random() * (b - a); }
function randInt(a, b) { return Math.floor(rand(a, b + 1)); }
function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
