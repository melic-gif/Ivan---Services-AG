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

  // Mietparkplätze
  parkPrice: 1000,          // Kaufpreis pro Parkplatz
  parkRent: 150,            // Miete pro Tag (nur wenn sauber)
  parkCleanEvery: [2, 4],   // nach so vielen Tagen wird der Platz dreckig

  // Grundlohn pro Auftrag (dazu kommt Trinkgeld)
  pay: { pizza: 90, car: 345, door: 405 },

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
  { key: 'lampe',   name: 'Alte Lampe',   min: 45,  max: 105,  color: 0xf2c14e, titles: ['Vintage-Lampe, top Zustand', 'Lampe', 'Ding mit Licht'] },
  { key: 'velo',    name: 'Velo',         min: 270, max: 495, color: 0x3b82c4, titles: ['Velo, 21 Gänge, frisch geölt', 'velo zu verkaufen', 'Fahrzeug ohne Motor'] },
  { key: 'zwerg',   name: 'Gartenzwerg',  min: 15,  max: 45,  color: 0xd64545, titles: ['Original Gartenzwerg, handbemalt', 'Zwerg', 'Kleiner Mann mit Mütze'] },
  { key: 'gitarre', name: 'Gitarre',      min: 210, max: 390, color: 0xa0522d, titles: ['Akustikgitarre inkl. Tasche', 'Gitarre billig', 'Musik-Holzding'] },
  { key: 'tv',      name: 'Fernseher',    min: 180, max: 360, color: 0x333344, titles: ['Flachbild-TV 40 Zoll, wie neu', 'TV', 'Kiste mit Bild'] },
  { key: 'sessel',  name: 'Sessel',       min: 90,  max: 210,  color: 0x7a5c99, titles: ['Bequemer Lesesessel', 'Sessel gebraucht', 'Sitzmöbel (riecht etwas)'] },
  { key: 'konsole', name: 'Spielkonsole', min: 255, max: 450, color: 0x222222, titles: ['Spielkonsole mit 2 Controllern', 'Konsole', 'Gamebox irgendwas'] },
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
// size = wie gross die Uhr an Ivans Arm ist, sparkle = glitzert im Spiel
const WATCHES = [
  { key: 'tikko',   name: 'Tikko Plastik',      price: 200,    size: 1.0,  sparkle: false },
  { key: 'sport',   name: 'Sport-Chrono',       price: 1500,   size: 1.12, sparkle: false },
  { key: 'taucher', name: 'Taucheruhr',         price: 6000,   size: 1.25, sparkle: false },
  { key: 'krone',   name: 'Goldene Krone',      price: 25000,  size: 1.4,  sparkle: true },
  { key: 'diamant', name: 'Diamant Royale',     price: 90000,  size: 1.55, sparkle: true },
  { key: 'platin',  name: 'Platin Meisterwerk', price: 250000, size: 1.7,  sparkle: true },
];

// Kleider, die Ivan tragen kann ('weste' hat er schon)
const CLOTHES = [
  { key: 'weste',   name: 'Hemd & Weste', price: 0 },
  { key: 'trainer', name: 'Trainer',      price: 900 },
  { key: 'hawaii',  name: 'Hawaiihemd',   price: 1800 },
  { key: 'leder',   name: 'Lederjacke',   price: 7500 },
  { key: 'anzug',   name: 'Massanzug',    price: 15000 },
  { key: 'pelz',    name: 'Pelzmantel',   price: 45000 },
  { key: 'gold',    name: 'Goldanzug',    price: 120000 },
];
const OUTFIT_COMMENTS = {
  trainer: ['Sportlich heute, Ivan!', 'Gehst du nachher joggen?'],
  hawaii: ['Ferienstimmung, Ivan?', 'Aloha, Ivan!'],
  leder: ['Cooler Look, Ivan!', 'Wie ein Rockstar!'],
  anzug: ['Schicker Anzug, Ivan!', 'Hast du heute eine Hochzeit?'],
  pelz: ['Wow, ein Pelzmantel!', 'Ivan, ist dir kalt? Haha!'],
  gold: ['Ivan, du glänzt ja!', 'Ich brauche eine Sonnenbrille!'],
};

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
// Axel der Franzose (Stammkunde)
const AXEL_HELLO = ['Bonjour Ivan, mon ami!', 'Salut Ivan! C\'est moi, Axel!', 'Ivan! Ça va, mon ami?'];
const AXEL_HAPPY = ['Merci Ivan, à demain!', 'Formidable, mon ami!', 'Tu es le meilleur, Ivan!'];
const AXEL_ANGRY = ['Oh là là, Ivan… trop lent!', 'Ivan, mon ami… vraiment?'];
const AXEL_LUX = ['Très chic, Ivan!', 'Ooh, la montre! Magnifique!', 'Ivan, tu es une star!'];

// ------------------------------------------------------------
//  Stammkunden – kommen jeden Tag zu festen Zeiten vorbei.
//  Neue Freunde hier eintragen (+ Aussehen in art.js mit special: '<key>').
// ------------------------------------------------------------
const REGULARS = {
  axel: {
    name: 'Axel', color: '#0055a4',
    visits: [[18, 60], [120, 190]],          // Zeitfenster (Sekunden seit Ladenöffnung)
    patience: 1.3,                           // geduldiger als andere
    pay: 1.5, payText: 'Trinkgeld von Axel!',
    jobs: { pizza: 0.5 },                    // Rest: zufällig
    toast: 'Axel der Franzose ist da! Er gibt gutes Trinkgeld.',
    hello: AXEL_HELLO, happy: AXEL_HAPPY, angry: AXEL_ANGRY, lux: AXEL_LUX,
    accept: { pizza: "Une pizza pour Axel, s'il te plaît!" },
  },
  daniele: {
    name: 'Daniele', color: '#1f2a44', icon: 'ic_shark',
    visits: [[70, 160]],
    patience: 0.85,                          // Zeit ist Geld!
    pay: 2, payText: 'Daniele zahlt doppelt!',
    jobs: { door: 0.7, car: 0.3 },
    toast: 'Daniele der Immobilienhai ist da – er zahlt doppelt, aber Zeit ist Geld!',
    hello: ['Ciao Ivan! Ich hab ein Angebot für dich!', 'Lage, Lage, Lage, Ivan!', 'Ivan, mein Freund – Zeit ist Geld!'],
    happy: ['Perfetto, Ivan!', 'Gutes Geschäft!', 'Ciao bello, bis morgen!'],
    angry: ['Zeit ist Geld, Ivan!', 'Mamma mia, so langsam!'],
    lux: ['Schöne Uhr – fast so schön wie meine!', 'Mit dem Look verkaufst du jede Villa!', 'Ivan, willst du eine Villa kaufen?'],
    accept: {
      door: 'Meine Mietwohnung braucht eine neue Tür – subito!',
      car: 'Mein Wagen muss laufen, ich hab gleich eine Besichtigung!',
      pizza: 'Eine Pizza zum Mitnehmen – schnell, bitte!',
      online: 'Verkauf das für mich – aber zum besten Preis!',
    },
  },
  boesch: {
    name: 'Bösch', color: '#c62828', icon: 'ic_swiss',
    visits: [[40, 100], [150, 210]],
    patience: 1.1,
    pay: 1.5, payText: 'Bösch rundet grosszügig auf!',
    jobs: { online: 0.5, pizza: 0.3 },
    toast: 'Bösch ist da!',
    hello: ['Hoi Ivan!', 'Sali Ivan, alles klar?', 'Ivan! Wie lauft s Gschäft?'],
    happy: ['Merci vielmal, Ivan!', 'Top, bis morn!', 'Super gmacht!'],
    angry: ['Ivan, hopp, hopp!', 'Das goht jo ewig!'],
    lux: ['Wow Ivan, du bisch jo en Star!', 'Schöni Uhr, Ivan!', 'Mit dem Outfit bisch de Chef!'],
    accept: {
      online: 'Chasch das für mich online verchaufe?',
      pizza: 'E Pizza bitte, ich ha Hunger!',
      car: 'Mis Auto macht komischi Grüsch…',
      door: 'Mini Tür klemmt scho wieder!',
    },
  },
  barbara: {
    name: 'Barbara', color: '#b71c1c', icon: 'ic_edelweiss',
    visits: [[30, 90], [160, 215]],
    patience: 1.0,
    pay: 1.4, payText: 'Barbara zahlt aufs Rappen genau – plus Trinkgeld!',
    jobs: { door: 0.4, online: 0.3 },
    toast: 'Barbara, die legendäre Eidgenossin, ist da!',
    hello: ['Grüezi Ivan!', 'Wo ist Simon?', 'Hoi Ivan – hesch de Simon gseh?'],
    happy: ['Merci vielmal, Ivan!', 'Tipptopp!', 'So, jetzt gaht s uf!'],
    angry: ['Es gaht nöd uf!', 'Wo ist Simon?!', 'Das gaht eifach nöd uf!'],
    lux: ['Schöni Uhr – aber gaht d Rechnig uf?', 'Ivan, wo ist Simon?', 'Tipptopp gchleidet, Ivan!'],
    accept: {
      door: 'Mini Tür… es gaht nöd uf!',
      online: 'Chasch das verchaufe? Aber d Rechnig mues ufgah!',
      pizza: 'E Pizza bitte. Und – wo ist Simon?',
      car: 'Mis Auto spinnt. Und de Simon isch au nöd do!',
    },
  },
};

const LUX_COMMENTS = [
  'Schöne Uhr, Ivan!',
  'Wow, ist das dein Auto da draussen?',
  'Ivan, du lebst wie ein König!',
  'Läuft gut bei dir, oder?',
  'Mit der Uhr bist du sicher nie zu spät!',
];

// ------------------------------------------------------------
// Tagesaufgaben: jeden Tag 3 zufällige – je schwerer, desto mehr Geld (reward)
//   count: geschafft, sobald der Zähler das Ziel erreicht (Geld sofort)
//   clean: darf den ganzen Tag nicht passieren – Abrechnung am Feierabend
//   n(day): Ziel, wird mit den Tagen etwas grösser
//   group: aus einer Gruppe kommt pro Tag höchstens eine Aufgabe
// ------------------------------------------------------------
//   level: 1 = leicht, 2 = mittel, 3 = schwer
const TASK_LEVELS = {
  1: { name: 'Leicht', color: 0x66bb6a, css: '#2e7d32' },
  2: { name: 'Mittel', color: 0xffa726, css: '#e65100' },
  3: { name: 'Schwer', color: 0xe53935, css: '#c62828' },
};
const DAILY_TASKS = [
  { key: 'noBurn', kind: 'clean', level: 2, reward: 5000, icon: 'ic_burnt', group: 'ofen',
    text: 'Keine Pizza anbrennen lassen', need: 'Pizzas ausliefern',
    n: (d) => Math.min(6, 3 + Math.floor((d - 1) / 3)), prog: (s) => s.served.pizza,
    fail: (s) => s.burnt > 0, failText: 'Eine Pizza ist verbrannt' },
  { key: 'noAngry', kind: 'clean', level: 3, reward: 8000, icon: 'ic_anger', group: 'kunden',
    text: 'Kein Kunde geht wütend nach Hause', need: 'zufriedene Kunden',
    n: (d) => Math.min(10, 5 + Math.floor((d - 1) / 2)), prog: (s) => s.happy,
    fail: (s) => s.angry > 0, failText: 'Ein Kunde ist wütend gegangen' },
  { key: 'pizza', kind: 'count', level: 2, reward: 3500, icon: 'ic_pizza', group: 'pizza',
    text: '{n} Pizzas ausliefern', n: (d) => Math.min(10, 5 + Math.floor((d - 1) / 2)), prog: (s) => s.served.pizza },
  { key: 'perfect', kind: 'count', level: 2, reward: 4000, icon: 'ic_pizza', group: 'ofen',
    text: '{n} Pizzas perfekt aus dem Ofen holen (bevor es piepst)', n: (d) => Math.min(6, 3 + Math.floor((d - 1) / 3)), prog: (s) => s.perfect },
  { key: 'car', kind: 'count', level: 1, reward: 2000, icon: 'ic_car',
    text: '{n} Autos reparieren', n: (d) => Math.min(5, 2 + Math.floor((d - 1) / 3)), prog: (s) => s.served.car },
  { key: 'door', kind: 'count', level: 1, reward: 2500, icon: 'ic_door',
    text: '{n} Türen einbauen', n: (d) => Math.min(4, 2 + Math.floor((d - 1) / 4)), prog: (s) => s.served.door },
  { key: 'online', kind: 'count', level: 1, reward: 2000, icon: 'ic_laptop',
    text: '{n} Sachen online verkaufen', n: (d) => (d < 4 ? 2 : 3), prog: (s) => s.served.online },
  { key: 'streak', kind: 'count', level: 3, reward: 6000, icon: 'ic_heart', group: 'kunden',
    text: '{n} zufriedene Kunden hintereinander (keiner wütend dazwischen)', n: (d) => Math.min(10, 5 + Math.floor((d - 1) / 2)), prog: (s) => s.bestStreak },
  { key: 'allround', kind: 'count', level: 2, reward: 4000, icon: 'ic_tool',
    text: 'Alleskönner: Pizza, Auto, Tür und Online je mind. 1×', n: () => 4,
    prog: (s) => ['pizza', 'car', 'door', 'online'].filter((k) => s.served[k] > 0).length },
  { key: 'earn', kind: 'count', level: 2, reward: 4000, icon: 'ic_coin', money: true,
    text: 'Mit Aufträgen {n} verdienen', n: (d) => Math.min(6000, 2000 + (d - 1) * 250), prog: (s) => s.earned - s.taskBonus },
  { key: 'regular', kind: 'count', level: 1, reward: 3000, icon: 'ic_star',
    text: '{n} Stammkunden (★) glücklich machen', n: (d) => (d < 3 ? 2 : 3), prog: (s) => s.regServed },
  { key: 'french', kind: 'count', level: 1, reward: 2000, icon: 'ic_fr',
    text: '{n} Franzosen bedienen – Bonjour!', n: (d) => (d < 3 ? 2 : 3), prog: (s) => s.frenchServed },
  { key: 'clean', kind: 'count', level: 1, reward: 2000, icon: 'ic_broom',
    text: 'Alle dreckigen Parkplätze putzen', n: (d, g) => g.dirtyAtStart, prog: (s) => s.cleaned,
    cond: (g) => g.dirtyAtStart > 0 },
];

function taskText(tk) {
  return tk.def.text.replace('{n}', tk.def.money ? fmtMoney(tk.n) : tk.n);
}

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
