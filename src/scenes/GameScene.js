// ============================================================
//  Hauptspiel: eine zusammenhängende Welt (Draufsicht)
//  Laden mit Theke, Ofen, Arbeitstisch, Laptop | Werkstatt |
//  Ivans Parkplatz | Trottoir | Strasse | Häuser
// ============================================================

const L = {
  hudH: 46,
  // Laden (Aussenmasse) und Wände
  shop: { x: 20, y: 50, w: 440, h: 252 },
  inside: { x1: 28, x2: 452, y1: 58, y2: 294 },
  counter: { x: 40, y: 268, w: 200, h: 26 },
  counterSpot: { x: 140, y: 250 },
  prep: { x: 36, y: 64, w: 84, h: 50 },
  prepSpot: { x: 78, y: 136 },
  oven: { x: 150, y: 60, w: 112, h: 56 },
  ovenSpot: { x: 206, y: 138 },
  ovenSlots: [{ x: 182, y: 86 }, { x: 230, y: 86 }],
  laptop: { x: 336, y: 64, w: 100, h: 50 },
  laptopSpot: { x: 386, y: 136 },
  boxPos: { x: 302, y: 88 },
  doorIn: { x: 400, y: 274 },
  doorOut: { x: 400, y: 324 },
  // Werkstatt
  bays: [{ cx: 528, cy: 150 }, { cx: 644, cy: 150 }],
  baySpotY: 254,
  // Ivans Parkplatz für Luxusautos
  luxSlots: [{ x: 752, y: 112 }, { x: 832, y: 112 }, { x: 912, y: 112 }, { x: 752, y: 234 }, { x: 832, y: 234 }, { x: 912, y: 234 }],
  // Trottoir & Strasse
  queueY: 328,
  queueX: [210, 165, 120, 75],
  benchX: [262, 302, 342],
  roadMid: 388,
  // Häuser auf der anderen Strassenseite
  houses: [{ cx: 120, color: 0xb5523b }, { cx: 360, color: 0x5b7db1 }, { cx: 600, color: 0x7a9e59 }, { cx: 840, color: 0x9c6644 }],
  houseY: 448, houseW: 180, houseH: 92, houseSpotY: 434,
};

class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  create() {
    this.sv = Save.data;
    this.day = this.sv.day;
    this.pmult = Math.max(0.6, 1 - (this.day - 1) * 0.04);   // Geduld wird mit jedem Tag kürzer
    this.elapsed = 0;
    this.ended = false;
    this.pendingEnd = false;
    this.busy = false;
    this.carry = null;          // { type: 'raw' | 'baked', order }
    this.orders = [];           // alle aktiven Aufträge
    this.people = [];           // sichtbare Kunden (auch die, die gerade gehen)
    this.queue = [];            // Kunden an der Theke (noch nicht angenommen)
    this.bench = [null, null, null];
    this.oven = [null, null];
    this.bays = [null, null];
    this.unlisted = [];         // Online-Gegenstände, die noch inseriert werden müssen
    this.listings = [];         // laufende Inserate
    this.messages = [];         // Käufer-Nachrichten
    this.stats = { earned: 0, happy: 0, angry: 0, burnt: 0, open: 0, lateSales: 0, served: { pizza: 0, car: 0, door: 0, online: 0 } };
    this.spawnIn = 1.2;
    this.nextId = 1;
    this.path = [];
    this.onArrive = null;
    this.stuckT = 0;
    this.lastPos = { x: 0, y: 0 };
    this.warnT = 0;
    this.smokeT = 0;
    this.usedKeyboard = false;

    this.drawWorld();
    this.createColliders();
    this.createStations();
    this.createHouses();
    this.parkLuxuryCars();
    this.createIvan();
    this.createHUD();
    this.setupInput();

    this.toast(`Tag ${this.day} – der Laden ist offen!`);
    this.events.once('shutdown', () => { this.tweens.killAll(); this.time.removeAllEvents(); });
  }

  // ============================================================
  //  Welt zeichnen
  // ============================================================
  drawWorld() {
    const g = this.add.graphics().setDepth(0);
    // Wiese als Hintergrund
    g.fillStyle(0x8fbf6a, 1); g.fillRect(0, 46, GAME_W, GAME_H - 46);

    // Ladenboden (Holz)
    g.fillStyle(0xd9b98c, 1); g.fillRect(20, 50, 440, 252);
    g.lineStyle(1, 0xc4a271, 1);
    for (let x = 28; x < 452; x += 32) g.lineBetween(x, 58, x, 294);
    for (let y = 58; y < 294; y += 32) g.lineBetween(28, y, 452, y);

    // Ladenwände
    g.fillStyle(0x5a4636, 1);
    g.fillRect(20, 50, 440, 8);            // oben
    g.fillRect(20, 50, 8, 252);            // links
    g.fillRect(452, 50, 8, 252);           // rechts
    g.fillRect(20, 294, 350, 8);           // unten links
    g.fillRect(430, 294, 30, 8);           // unten rechts
    // Türmatte
    g.fillStyle(0x7a5c3a, 1); g.fillRect(372, 284, 56, 10);

    // Logo auf dem Boden
    UI.text(this, 240, 196, 'IVANS ALLES-SERVICE', 22, '#000000', { fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0.12).setDepth(1);

    // Theke
    g.fillStyle(0x8b5a2b, 1); g.fillRect(L.counter.x, L.counter.y, L.counter.w, L.counter.h);
    g.fillStyle(0xa9713d, 1); g.fillRect(L.counter.x, L.counter.y, L.counter.w, 6);
    g.lineStyle(2, 0x4e3218, 1); g.strokeRect(L.counter.x, L.counter.y, L.counter.w, L.counter.h);
    UI.text(this, L.counter.x + L.counter.w / 2, L.counter.y + 15, 'THEKE', 12, '#f4e1c1', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(2);

    // Werkstatt-Platz
    g.fillStyle(0x6b6b6b, 1); g.fillRect(466, 50, 238, 252);
    g.lineStyle(3, 0xffffff, 0.85);
    L.bays.forEach((b) => {
      g.lineBetween(b.cx - 48, 66, b.cx - 48, 232);
      g.lineBetween(b.cx + 48, 66, b.cx + 48, 232);
      g.lineBetween(b.cx - 48, 66, b.cx + 48, 66);
    });
    UI.text(this, 586, 286, 'WERKSTATT', 13, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5).setAlpha(0.8).setDepth(1);

    // Ivans Parkplatz
    g.fillStyle(0x474747, 1); g.fillRect(708, 50, 252, 252);
    g.lineStyle(3, 0xe0b23a, 0.9);
    [712, 792, 872, 952].forEach((x) => { g.lineBetween(x, 58, x, 166); g.lineBetween(x, 180, x, 290); });
    UI.text(this, 832, 173, 'IVANS PARKPLATZ', 12, '#e0b23a', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(1);

    // Trottoir
    g.fillStyle(0xc9c9c9, 1); g.fillRect(0, 302, GAME_W, 50);
    g.lineStyle(1, 0xb0b0b0, 1);
    for (let x = 0; x < GAME_W; x += 40) g.lineBetween(x, 302, x, 352);
    // Abholbank
    g.fillStyle(0x8b5a2b, 1); g.fillRoundedRect(244, 338, 118, 9, 3);
    UI.text(this, 302, 350, 'Abholung', 10, '#555555').setOrigin(0.5, 0).setDepth(1);

    // Strasse
    g.fillStyle(0x3f3f3f, 1); g.fillRect(0, 352, GAME_W, 72);
    g.fillStyle(0xffffff, 0.9);
    for (let x = 0; x < GAME_W; x += 44) g.fillRect(x + 8, 386, 24, 4);
    // Fussgängerstreifen vor der Ladentür
    g.fillStyle(0x3f3f3f, 1); g.fillRect(376, 354, 48, 68);
    g.fillStyle(0xffffff, 0.95);
    for (let y = 356; y < 420; y += 12) g.fillRect(378, y, 44, 7);

    // Trottoir gegenüber
    g.fillStyle(0xc9c9c9, 1); g.fillRect(0, 424, GAME_W, 24);
  }

  createColliders() {
    const rects = [
      [20, 50, 440, 8], [20, 50, 8, 252], [452, 50, 8, 252],
      [20, 294, 350, 8], [430, 294, 30, 8],
      [L.counter.x, L.counter.y - 2, L.counter.w, L.counter.h + 2],
      [L.prep.x, L.prep.y, L.prep.w, L.prep.h],
      [L.oven.x, L.oven.y, L.oven.w, L.oven.h],
      [L.laptop.x, L.laptop.y, L.laptop.w, L.laptop.h],
      [L.boxPos.x - 16, L.boxPos.y - 16, 32, 32],
    ];
    L.houses.forEach((h) => rects.push([h.cx - L.houseW / 2, L.houseY, L.houseW, L.houseH]));
    this.walls = rects.map(([x, y, w, h]) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false);
      this.physics.add.existing(r, true);
      return r;
    });
    this.physics.world.setBounds(0, 48, GAME_W, GAME_H - 48);
  }

  // Zone, die man antippen kann
  stationZone(x, y, w, h, id) {
    const z = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    z.setData('station', id);
    return z;
  }

  createStations() {
    const g = this.add.graphics().setDepth(2);
    // Arbeitstisch
    g.fillStyle(0xbfc5cc, 1); g.fillRoundedRect(L.prep.x, L.prep.y, L.prep.w, L.prep.h, 4);
    g.lineStyle(2, 0x6c757d, 1); g.strokeRoundedRect(L.prep.x, L.prep.y, L.prep.w, L.prep.h, 4);
    g.fillStyle(0xd9a05b, 1); g.fillCircle(L.prep.x + 30, L.prep.y + 25, 15);
    g.fillStyle(0xd9442b, 1); g.fillCircle(L.prep.x + 30, L.prep.y + 25, 11);
    g.fillStyle(0xffd34d, 1); g.fillCircle(L.prep.x + 64, L.prep.y + 16, 6);
    g.fillStyle(0xb3262e, 1); g.fillCircle(L.prep.x + 66, L.prep.y + 34, 6);
    UI.text(this, L.prep.x + L.prep.w / 2, L.prep.y + L.prep.h + 3, 'Pizza belegen', 11, '#3b2a1a', { fontStyle: 'bold' }).setOrigin(0.5, 0).setDepth(2);

    // Ofen
    g.fillStyle(0xa0522d, 1); g.fillRoundedRect(L.oven.x, L.oven.y, L.oven.w, L.oven.h, 6);
    g.lineStyle(2, 0x5a2d16, 1); g.strokeRoundedRect(L.oven.x, L.oven.y, L.oven.w, L.oven.h, 6);
    g.lineStyle(1, 0x7a3e1f, 1);
    for (let y = L.oven.y + 10; y < L.oven.y + L.oven.h; y += 10) g.lineBetween(L.oven.x + 2, y, L.oven.x + L.oven.w - 2, y);
    g.fillStyle(0x2b1a10, 1); g.fillRoundedRect(L.oven.x + 10, L.oven.y + 8, L.oven.w - 20, 38, 14);
    g.fillStyle(0xff7b00, 0.35); g.fillRoundedRect(L.oven.x + 14, L.oven.y + 30, L.oven.w - 28, 12, 6);
    UI.text(this, L.oven.x + L.oven.w / 2, L.oven.y + L.oven.h + 3, 'Ofen', 11, '#3b2a1a', { fontStyle: 'bold' }).setOrigin(0.5, 0).setDepth(2);

    // Pizzas im Ofen + Balken
    this.ovenImgs = L.ovenSlots.map((s) => this.add.image(s.x, s.y, 'ic_raw').setDepth(3).setVisible(false));
    this.ovenBars = L.ovenSlots.map((s) => {
      const b = UI.bar(this, s.x - 18, s.y + 18, 36, 6);
      b.bg.setDepth(4); b.fill.setDepth(4); b.setVisible(false);
      return b;
    });

    // Laptop-Tisch
    g.fillStyle(0x9c6b3e, 1); g.fillRoundedRect(L.laptop.x, L.laptop.y, L.laptop.w, L.laptop.h, 4);
    g.lineStyle(2, 0x5e3b1c, 1); g.strokeRoundedRect(L.laptop.x, L.laptop.y, L.laptop.w, L.laptop.h, 4);
    this.add.image(L.laptop.x + 50, L.laptop.y + 24, 'ic_laptop').setScale(1.5).setDepth(3);
    UI.text(this, L.laptop.x + L.laptop.w / 2, L.laptop.y + L.laptop.h + 3, 'Laptop', 11, '#3b2a1a', { fontStyle: 'bold' }).setOrigin(0.5, 0).setDepth(2);
    // Nachrichten-Hinweis
    this.laptopAlert = this.add.container(L.laptop.x + L.laptop.w - 6, L.laptop.y + 6).setDepth(6).setVisible(false);
    const ac = this.add.circle(0, 0, 10, 0xe53935).setStrokeStyle(2, 0xffffff);
    const at = UI.text(this, 0, 0, '!', 15, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5);
    this.laptopAlert.add([ac, at]);
    this.tweens.add({ targets: this.laptopAlert, scale: 1.25, duration: 400, yoyo: true, repeat: -1 });

    // Kiste mit Online-Sachen
    this.boxImg = this.add.image(L.boxPos.x, L.boxPos.y, 'ic_box').setScale(1.2).setDepth(3);
    this.boxText = UI.text(this, L.boxPos.x, L.boxPos.y + 18, '', 11, '#3b2a1a', { fontStyle: 'bold' }).setOrigin(0.5, 0).setDepth(3);

    // Antippbare Zonen
    this.stationZone(L.counter.x, L.counter.y - 30, L.counter.w, L.counter.h + 30, 'counter');
    this.stationZone(L.prep.x, L.prep.y, L.prep.w, L.prep.h + 16, 'prep');
    this.stationZone(L.oven.x, L.oven.y, L.oven.w, L.oven.h + 16, 'oven');
    this.stationZone(L.boxPos.x - 18, L.laptop.y, L.laptop.x + L.laptop.w - (L.boxPos.x - 18), L.laptop.h + 16, 'laptop');
    L.bays.forEach((b, i) => this.stationZone(b.cx - 48, 66, 96, 200, 'bay' + i));

    // Tastatur-Hinweis
    this.hint = UI.text(this, 0, 0, '[E]', 13, '#ffffff', { fontStyle: 'bold', backgroundColor: '#1f2430', padding: { x: 4, y: 1 } })
      .setOrigin(0.5).setDepth(8000).setVisible(false);
  }

  createHouses() {
    const g = this.add.graphics().setDepth(2);
    this.houses = L.houses.map((h, i) => {
      const x = h.cx - L.houseW / 2, y = L.houseY;
      // Dach
      g.fillStyle(h.color, 1); g.fillRect(x, y, L.houseW, L.houseH);
      const dark = Phaser.Display.Color.IntegerToColor(h.color).darken(18).color;
      g.fillStyle(dark, 1); g.fillRect(x, y + L.houseH / 2 - 2, L.houseW, 4);
      g.lineStyle(2, 0x2b2b2b, 0.8); g.strokeRect(x, y, L.houseW, L.houseH);
      // Kamin
      g.fillStyle(0x6d4c41, 1); g.fillRect(x + L.houseW - 36, y + 12, 14, 14);
      UI.text(this, h.cx + 52, y + 64, 'Nr. ' + (i + 1), 12, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(3);
      // Tür (oben, zur Strasse)
      const door = this.add.rectangle(h.cx, y + 4, 30, 9, 0x4e342e).setStrokeStyle(1, 0x000000).setDepth(3);
      this.stationZone(x, y - 14, L.houseW, L.houseH + 14, 'house' + i);
      return { idx: i, num: i + 1, cx: h.cx, job: null, marker: null, door };
    });
  }

  parkLuxuryCars() {
    const cars = this.sv.cars;
    if (!cars.length) {
      UI.text(this, 832, 112, 'Hier parkieren\nbald deine\nLuxusautos', 13, '#bdbdbd', { align: 'center', fontStyle: 'italic' }).setOrigin(0.5).setDepth(1);
      return;
    }
    cars.slice(0, L.luxSlots.length).forEach((key, i) => {
      const s = L.luxSlots[i];
      this.add.image(s.x, s.y, 'lux_' + key).setAngle(-90).setDepth(s.y);
    });
  }

  createIvan() {
    this.ivan = this.physics.add.image(140, 196, 'ivan');
    this.ivan.body.setCircle(11, 6, 5);
    this.ivan.setCollideWorldBounds(true);
    this.physics.add.collider(this.ivan, this.walls);
    this.ivanName = UI.text(this, 0, 0, 'Ivan', 11, '#ffffff', { fontStyle: 'bold', stroke: '#000000', strokeThickness: 3 }).setOrigin(0.5);
    this.carryIcon = this.add.image(0, 0, 'ic_pizza').setVisible(false);
    const w = WATCHES.find((x) => x.key === this.sv.watch);
    this.watchDot = this.add.circle(0, 0, 3.4, w ? w.color : 0xffffff).setStrokeStyle(1.5, 0x222222).setVisible(!!w);
  }

  // ============================================================
  //  HUD (oben)
  // ============================================================
  createHUD() {
    const D = 10000;
    this.add.rectangle(0, 0, GAME_W, 46, 0x1f2430).setOrigin(0).setDepth(D);
    this.hudDay = UI.text(this, 12, 4, 'Tag ' + this.day, 14, '#ffd166', { fontStyle: 'bold' }).setDepth(D);
    this.hudClock = UI.text(this, 12, 22, '08:00', 17, '#ffffff', { fontStyle: 'bold' }).setDepth(D);

    this.add.image(96, 23, 'ic_coin').setDepth(D);
    this.hudMoney = UI.text(this, 112, 12, '', 18, '#ffe066', { fontStyle: 'bold' }).setDepth(D);

    UI.text(this, 250, 14, 'Ofen', 14, '#bbbbbb', { fontStyle: 'bold' }).setDepth(D);
    this.hudOven = [0, 1].map((i) => {
      const x = 300 + i * 78;
      const icon = this.add.image(x, 23, 'ic_raw').setDepth(D).setScale(0.9);
      const bar = UI.bar(this, x + 16, 23, 44, 10);
      bar.bg.setDepth(D); bar.fill.setDepth(D);
      return { icon, bar };
    });

    this.add.image(476, 23, 'ic_laptop').setDepth(D);
    this.hudMsgBadge = this.add.circle(491, 12, 8, 0xe53935).setDepth(D);
    this.hudMsg = UI.text(this, 491, 12, '0', 11, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(D);
    this.add.image(522, 23, 'ic_box').setDepth(D);
    this.hudBox = UI.text(this, 538, 14, '0', 15, '#ffffff', { fontStyle: 'bold' }).setDepth(D);

    UI.text(this, 580, 14, 'Hände:', 14, '#bbbbbb', { fontStyle: 'bold' }).setDepth(D);
    this.hudCarry = this.add.image(650, 23, 'ic_pizza').setDepth(D).setVisible(false);
    this.hudCarryTxt = UI.text(this, 636, 14, 'frei', 14, '#ffffff').setDepth(D);

    const w = WATCHES.find((x) => x.key === this.sv.watch);
    if (w) {
      this.add.image(700, 23, 'ic_watch').setDepth(D).setTint(w.color);
      UI.text(this, 716, 15, w.name, 12, '#e0b23a', { fontStyle: 'bold' }).setDepth(D);
    }

    this.pauseBtn = UI.button(this, 920, 23, 56, 32, 'II', () => this.openPause(), { color: 0x90a4ae, size: 16 }).setDepth(D + 1);

    // Meldungen in der Mitte oben
    this.toastText = UI.text(this, GAME_W / 2, 62, '', 16, '#ffffff', {
      fontStyle: 'bold', backgroundColor: '#1f2430', padding: { x: 10, y: 5 }, align: 'center',
    }).setOrigin(0.5, 0).setDepth(9500).setAlpha(0);
  }

  toast(msg) {
    this.toastText.setText(msg).setAlpha(1);
    if (this.toastTween) this.toastTween.stop();
    this.toastTween = this.tweens.add({ targets: this.toastText, alpha: 0, delay: 2200, duration: 500 });
  }

  // ============================================================
  //  Eingabe & Laufen
  // ============================================================
  setupInput() {
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = this.input.keyboard.addKeys('W,A,S,D,E,SPACE');
    this.input.keyboard.on('keydown', () => { this.usedKeyboard = true; });
    this.input.keyboard.on('keydown-E', () => this.tryInteractNear());
    this.input.keyboard.on('keydown-SPACE', () => this.tryInteractNear());
    this.input.keyboard.on('keydown-ESC', () => this.openPause());
    this.input.on('pointerdown', (p, over) => this.onPointer(p, over));
  }

  onPointer(p, over) {
    if (this.busy || this.ended || p.y < L.hudH) return;
    const hit = over.find((o) => o.getData && (o.getData('station') || o.getData('order')));
    if (hit) {
      const st = hit.getData('station');
      if (st) {
        const spot = this.stationSpot(st);
        this.walkTo(spot.x, spot.y, () => this.interact(st));
        return;
      }
      const order = hit.getData('order');
      if (order) {
        this.walkTo(L.counterSpot.x, L.counterSpot.y, () => this.interact('counter', order));
        return;
      }
    }
    this.walkTo(p.worldX, Math.max(60, p.worldY), null);
  }

  isInside(x, y) {
    return x > L.inside.x1 && x < L.inside.x2 && y > L.inside.y1 && y < L.inside.y2;
  }

  walkTo(x, y, cb) {
    const iv = this.ivan;
    const path = [];
    const from = this.isInside(iv.x, iv.y);
    const to = this.isInside(x, y);
    if (from && !to) path.push({ ...L.doorIn }, { ...L.doorOut });
    if (!from && to) path.push({ ...L.doorOut }, { ...L.doorIn });
    path.push({ x, y });
    this.path = path;
    this.onArrive = cb;
    this.stuckT = 0;
    this.lastPos = { x: iv.x, y: iv.y };
  }

  stationSpot(id) {
    if (id === 'counter') return L.counterSpot;
    if (id === 'prep') return L.prepSpot;
    if (id === 'oven') return L.ovenSpot;
    if (id === 'laptop') return L.laptopSpot;
    if (id.startsWith('bay')) { const b = L.bays[+id.slice(3)]; return { x: b.cx, y: L.baySpotY }; }
    if (id.startsWith('house')) { const h = this.houses[+id.slice(5)]; return { x: h.cx, y: L.houseSpotY }; }
    return { x: this.ivan.x, y: this.ivan.y };
  }

  allStations() {
    return ['counter', 'prep', 'oven', 'laptop', 'bay0', 'bay1', 'house0', 'house1', 'house2', 'house3'];
  }

  nearestStation(r) {
    let best = null, bd = r;
    for (const id of this.allStations()) {
      const s = this.stationSpot(id);
      const d = Phaser.Math.Distance.Between(this.ivan.x, this.ivan.y, s.x, s.y);
      if (d < bd) { bd = d; best = id; }
    }
    return best;
  }

  tryInteractNear() {
    if (this.busy || this.ended) return;
    const st = this.nearestStation(48);
    if (st) this.interact(st);
    else this.toast('Hier gibt es nichts zu tun – geh näher ran.');
  }

  updateIvan(dt) {
    const iv = this.ivan;
    const speed = CFG.ivanSpeed;
    if (this.busy || this.ended) {
      iv.setVelocity(0);
    } else {
      let vx = 0, vy = 0;
      const k = this.keys, c = this.cursors;
      if (c.left.isDown || k.A.isDown) vx -= 1;
      if (c.right.isDown || k.D.isDown) vx += 1;
      if (c.up.isDown || k.W.isDown) vy -= 1;
      if (c.down.isDown || k.S.isDown) vy += 1;
      if (vx || vy) {
        this.path = []; this.onArrive = null;
        const len = Math.hypot(vx, vy);
        iv.setVelocity(vx / len * speed, vy / len * speed);
      } else if (this.path.length) {
        const t = this.path[0];
        const dx = t.x - iv.x, dy = t.y - iv.y;
        const d = Math.hypot(dx, dy);
        if (d <= Math.max(6, speed * dt)) {
          iv.body.reset(t.x, t.y);
          this.path.shift();
          if (!this.path.length) {
            const cb = this.onArrive; this.onArrive = null;
            if (cb) cb();
          }
        } else {
          iv.setVelocity(dx / d * speed, dy / d * speed);
          this.stuckT += dt;
          if (this.stuckT > 0.35) {
            const moved = Math.hypot(iv.x - this.lastPos.x, iv.y - this.lastPos.y);
            if (moved < 3) {
              const fin = this.path[this.path.length - 1];
              const df = Math.hypot(fin.x - iv.x, fin.y - iv.y);
              const cb = this.onArrive;
              this.path = []; this.onArrive = null; iv.setVelocity(0);
              if (cb && df < 44) cb();
            }
            this.stuckT = 0;
            this.lastPos = { x: iv.x, y: iv.y };
          }
        }
      } else {
        iv.setVelocity(0);
      }
    }
    const v = iv.body.velocity;
    if (v.length() > 5) iv.rotation = Math.atan2(v.y, v.x);
    iv.setDepth(iv.y);
    this.ivanName.setPosition(iv.x, iv.y + 22).setDepth(iv.y + 1);
    this.carryIcon.setPosition(iv.x, iv.y - 26).setDepth(iv.y + 2);
    // Uhr am linken Handgelenk
    const ox = 2, oy = -12;
    const cos = Math.cos(iv.rotation), sin = Math.sin(iv.rotation);
    this.watchDot.setPosition(iv.x + ox * cos - oy * sin, iv.y + ox * sin + oy * cos).setDepth(iv.y + 1);

    // [E]-Hinweis für Tastatur
    if (this.usedKeyboard && !this.busy) {
      const st = this.nearestStation(48);
      if (st) {
        const s = this.stationSpot(st);
        this.hint.setPosition(s.x, s.y + 24).setVisible(true);
      } else this.hint.setVisible(false);
    } else this.hint.setVisible(false);
  }

  setCarry(c) {
    this.carry = c;
    if (!c) { this.carryIcon.setVisible(false); return; }
    this.carryIcon.setTexture(c.type === 'raw' ? 'ic_raw' : 'ic_pizza').setVisible(true);
  }

  // ============================================================
  //  Kunden
  // ============================================================
  pickJobType() {
    const w = CFG.jobWeights;
    const total = w.pizza + w.car + w.door + w.online;
    let r = Math.random() * total;
    for (const k of ['pizza', 'car', 'door', 'online']) { r -= w[k]; if (r <= 0) return k; }
    return 'pizza';
  }

  spawnCustomer() {
    const type = this.pickJobType();
    const order = { id: this.nextId++, type, state: 'queue', working: false };
    order.patienceMax = CFG.queuePatience * this.pmult;
    order.patience = order.patienceMax;
    if (type === 'pizza') order.toppings = shuffle(TOPPINGS).slice(0, randInt(1, 3));
    if (type === 'car') { order.problem = pick(CAR_PROBLEMS); order.carIdx = randInt(0, CUSTOMER_CAR_COLORS.length - 1); }
    if (type === 'online') order.item = pick(SELL_ITEMS);

    const iconKey = { pizza: 'ic_pizza', car: 'ic_car', door: 'ic_door', online: 'ic_box' }[type];
    const c = this.add.container(-30, L.queueY);
    const body = this.add.image(0, 0, 'person' + randInt(0, 7));
    const bubble = this.add.image(0, -50, 'bubble');
    const icon = this.add.image(0, -54, iconKey).setScale(0.95);
    c.add([body, bubble, icon]);
    const bar = UI.bar(this, -18, -21, 36, 6, c);
    c.setSize(40, 100);
    c.setInteractive({ useHandCursor: true });
    c.setData('order', order);
    order.cust = c;
    order.custBody = body;
    order.custBubble = [bubble, icon];
    order.custBar = bar;
    order.ty = L.queueY;
    this.orders.push(order);
    this.people.push(order);
    this.queue.push(order);
    this.layoutQueue();
  }

  layoutQueue() {
    this.queue.forEach((o, i) => { o.tx = L.queueX[i]; o.ty = L.queueY; });
  }

  speech(container, text, color = '#1d1d1d') {
    const t = UI.text(this, 0, -84, text, 12, color, {
      fontStyle: 'bold', backgroundColor: '#ffffff', padding: { x: 5, y: 3 },
    }).setOrigin(0.5);
    container.add(t);
    this.time.delayedCall(1900, () => { if (t.active) t.destroy(); });
  }

  customerLeave(o, happy, say) {
    o.leaving = true;
    o.tx = -60;
    o.ty = 344;
    o.custBubble.forEach((b) => b.setVisible(false));
    o.custBar.setVisible(false);
    o.cust.disableInteractive();
    if (say) this.speech(o.cust, say, happy ? '#2e7d32' : '#c62828');
  }

  updateCustomers(dt) {
    for (let i = this.people.length - 1; i >= 0; i--) {
      const o = this.people[i];
      const c = o.cust;
      const dx = o.tx - c.x, dy = o.ty - c.y;
      const d = Math.hypot(dx, dy);
      const step = CFG.customerSpeed * dt;
      if (d > step) {
        c.x += dx / d * step;
        c.y += dy / d * step;
        o.custBody.rotation = Math.atan2(dy, dx);
      } else {
        c.x = o.tx; c.y = o.ty;
        if (o.leaving) { c.destroy(); this.people.splice(i, 1); continue; }
        o.custBody.angle = -90;
      }
      c.setDepth(c.y + 1);
    }
  }

  luxuryComment(o) {
    const pool = [];
    if (this.sv.watch) pool.push('Schöne Uhr, Ivan!', 'Mit der Uhr bist du nie zu spät!');
    if (this.sv.cars.length) pool.push('Wow, ist das dein Auto da draussen?', 'Ivan, du fährst ja wie ein König!');
    if (!pool.length || Math.random() > 0.35) return;
    pool.push('Läuft gut bei dir, oder?');
    this.speech(o.cust, pick(pool), '#6a4c93');
  }

  // ============================================================
  //  Interaktionen
  // ============================================================
  interact(id, specific) {
    if (this.busy || this.ended) return;
    if (id === 'counter') return this.useCounter(specific);
    if (id === 'prep') return this.usePrep();
    if (id === 'oven') return this.useOven();
    if (id === 'laptop') return this.useLaptop();
    if (id.startsWith('bay')) return this.useCar(+id.slice(3));
    if (id.startsWith('house')) return this.useHouse(+id.slice(5));
  }

  useCounter(specific) {
    if (this.carry && this.carry.type === 'baked') return this.servePizza();
    if (specific && specific.state !== 'queue') {
      if (specific.type === 'pizza') return this.toast('Wartet auf die Pizza.');
      return;
    }
    const order = specific || this.queue[0];
    if (!order) return this.toast('Gerade wartet niemand an der Theke.');
    this.acceptOrder(order);
  }

  acceptOrder(o) {
    if (o.type === 'pizza') {
      const slot = this.bench.indexOf(null);
      if (slot < 0) return this.toast('Die Abholbank ist voll – zuerst Pizzas abgeben!');
      this.bench[slot] = o;
      o.benchSlot = slot;
      o.tx = L.benchX[slot];
      o.ty = L.queueY;
      o.state = 'needPrep';
      o.patienceMax = CFG.pizzaPatience * this.pmult;
      o.patience = o.patienceMax;
      this.toast('Pizza mit ' + o.toppings.map((t) => t.name).join(', ') + ' – ab zum Arbeitstisch!');
    } else if (o.type === 'car') {
      const b = this.bays.indexOf(null);
      if (b < 0) return this.toast('Die Werkstatt ist voll!');
      this.bays[b] = o;
      o.bay = b;
      o.state = 'carArriving';
      o.patienceMax = CFG.carPatience * this.pmult;
      o.patience = o.patienceMax;
      this.spawnCar(o, b);
      this.customerLeave(o, true, 'Bis später, Ivan!');
      this.toast('Ein Auto kommt in die Werkstatt – finde heraus, was kaputt ist!');
    } else if (o.type === 'door') {
      const free = this.houses.filter((h) => !h.job);
      if (!free.length) return this.toast('Alle Häuser haben schon einen Auftrag.');
      const h = pick(free);
      h.job = o;
      o.house = h;
      o.state = 'waitInstall';
      o.patienceMax = CFG.doorPatience * this.pmult;
      o.patience = o.patienceMax;
      this.showHouseMarker(h);
      this.customerLeave(o, true, 'Danke, Ivan!');
      this.toast(`Neue Tür für Haus Nr. ${h.num} – über die Strasse!`);
    } else if (o.type === 'online') {
      o.state = 'unlisted';
      this.unlisted.push(o);
      this.customerLeave(o, true, 'Verkauf es gut!');
      this.toast(`${o.item.name} bekommen – am Laptop inserieren!`);
    }
    Sfx.ok(this);
    const qi = this.queue.indexOf(o);
    if (qi >= 0) this.queue.splice(qi, 1);
    this.layoutQueue();
    this.luxuryComment(o);
  }

  completeOrder(o, amount, x, y) {
    o.state = 'done';
    this.stats.earned += amount;
    this.stats.happy++;
    this.stats.served[o.type]++;
    const i = this.orders.indexOf(o);
    if (i >= 0) this.orders.splice(i, 1);
    UI.floatText(this, x, y, '+' + fmtMoney(amount), '#ffe066', 20);
    Sfx.cash(this);
  }

  failOrder(o) {
    this.stats.angry++;
    Sfx.bad(this);
    const st = o.state;
    if (st === 'queue') {
      const qi = this.queue.indexOf(o);
      if (qi >= 0) this.queue.splice(qi, 1);
      this.layoutQueue();
      this.customerLeave(o, false, 'Zu langsam!');
    } else if (o.type === 'pizza') {
      this.bench[o.benchSlot] = null;
      this.customerLeave(o, false, 'Wo bleibt meine Pizza?!');
    } else if (o.type === 'car') {
      UI.floatText(this, o.car.x, o.car.y - 40, 'Hup! Hup!', '#ff8a80');
      this.carLeave(o, false);
    } else if (o.type === 'door') {
      UI.floatText(this, o.house.cx, L.houseY + 30, 'Kunde verärgert!', '#ff8a80');
      this.clearHouseMarker(o.house);
    }
    o.state = 'cancelled';
    const i = this.orders.indexOf(o);
    if (i >= 0) this.orders.splice(i, 1);
  }

  // Minispiel öffnen – das Spiel läuft im Hintergrund weiter!
  openMini(key, order, payload, onDone) {
    this.busy = true;
    if (order) order.working = true;
    this.path = []; this.onArrive = null;
    this.ivan.setVelocity(0);
    this.scene.launch(key, Object.assign({}, payload, {
      day: this.day,
      onDone: (res) => { this.busy = false; if (order) order.working = false; onDone(res); },
      onCancel: () => { this.busy = false; if (order) order.working = false; this.toast('Abgebrochen – später weitermachen.'); },
    }));
  }

  // ---------- Pizza ----------
  usePrep() {
    if (this.carry) return this.toast('Hände voll! Zuerst abgeben.');
    const o = this.orders.find((x) => x.type === 'pizza' && x.state === 'needPrep');
    if (!o) return this.toast('Keine Pizza-Bestellung offen.');
    this.openMini('PizzaPrep', o, { toppings: o.toppings }, () => {
      o.state = 'prepared';
      this.setCarry({ type: 'raw', order: o });
      this.toast('Ab in den Ofen damit!');
    });
  }

  useOven() {
    if (this.carry && this.carry.type === 'raw') {
      if (this.carry.order.state === 'cancelled') {
        this.setCarry(null);
        return this.toast('Der Kunde ist schon weg – Pizza weggeworfen.');
      }
      const s = this.oven.indexOf(null);
      if (s < 0) return this.toast('Der Ofen ist voll!');
      this.oven[s] = { order: this.carry.order, t: 0, burnt: false };
      this.carry.order.state = 'baking';
      this.setCarry(null);
      Sfx.ok(this);
      return this.toast('Pizza im Ofen – behalte sie im Auge!');
    }
    if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
    let best = -1;
    this.oven.forEach((sl, i) => {
      if (sl && !sl.burnt && sl.t >= CFG.bakeDone && (best < 0 || sl.t > this.oven[best].t)) best = i;
    });
    if (best >= 0) {
      const o = this.oven[best].order;
      this.oven[best] = null;
      if (o.state === 'cancelled') return this.toast('Der Kunde ist schon weg – Ivan isst die Pizza selbst.');
      o.state = 'ready';
      this.setCarry({ type: 'baked', order: o });
      Sfx.ok(this);
      return this.toast('Perfekt gebacken! Jetzt an der Theke abgeben.');
    }
    const bi = this.oven.findIndex((sl) => sl && sl.burnt);
    if (bi >= 0) { this.oven[bi] = null; return this.toast('Verbrannte Pizza entsorgt.'); }
    const baking = this.oven.filter(Boolean);
    if (baking.length) {
      const t = Math.max(...baking.map((s) => s.t));
      return this.toast(`Noch nicht fertig – noch ${Math.ceil(CFG.bakeDone - t)} Sekunden.`);
    }
    this.toast('Der Ofen ist leer.');
  }

  servePizza() {
    const o = this.carry.order;
    this.setCarry(null);
    if (o.state === 'cancelled') return this.toast('Der Kunde ist schon weg…');
    const ratio = o.patience / o.patienceMax;
    const amount = CFG.pay.pizza + Math.round(CFG.pay.pizza * 0.5 * ratio);
    this.bench[o.benchSlot] = null;
    this.completeOrder(o, amount, o.cust.x, o.cust.y - 70);
    this.customerLeave(o, true, 'Mmmh, danke!');
  }

  updateOven(dt) {
    let warn = false, burning = false;
    this.oven.forEach((sl, i) => {
      const img = this.ovenImgs[i], bar = this.ovenBars[i];
      const hud = this.hudOven[i];
      if (!sl) {
        img.setVisible(false); bar.setVisible(false);
        hud.icon.setTexture('ic_raw').setAlpha(0.25); hud.bar.set(0, 0x555555);
        return;
      }
      sl.t += dt;
      if (!sl.burnt && sl.t >= CFG.bakeBurn) {
        sl.burnt = true;
        this.stats.burnt++;
        Sfx.bad(this);
        UI.floatText(this, L.oven.x + L.oven.w / 2, L.oven.y + 20, 'Verbrannt!', '#ff5252');
        this.toast('Pizza verbrannt! Neu belegen und wegräumen.');
        if (sl.order.state !== 'cancelled') sl.order.state = 'needPrep';
      }
      const st = this.ovenState(sl);
      img.setVisible(true).setTexture(st.tex);
      bar.setVisible(true); bar.set(st.ratio, st.color);
      hud.icon.setTexture(st.tex).setAlpha(1); hud.bar.set(st.ratio, st.color);
      if (st.warn) warn = true;
      if (sl.burnt) burning = true;
    });
    // Warnton
    this.warnT -= dt;
    if (warn && this.warnT <= 0) { Sfx.beep(this); this.warnT = 0.5; }
    // Rauch
    this.smokeT -= dt;
    if (burning && this.smokeT <= 0) {
      this.smokeT = 0.25;
      const s = this.add.image(L.oven.x + rand(30, 80), L.oven.y + 20, 'smoke').setDepth(7).setAlpha(0.8);
      this.tweens.add({ targets: s, y: s.y - 40, x: s.x + rand(-10, 10), alpha: 0, scale: 2, duration: 1200, onComplete: () => s.destroy() });
    }
  }

  ovenState(sl) {
    if (sl.burnt) return { tex: 'ic_burnt', ratio: 1, color: 0x222222, warn: false };
    if (sl.t < CFG.bakeDone) return { tex: 'ic_raw', ratio: sl.t / CFG.bakeDone, color: 0xf0a030, warn: false };
    if (sl.t < CFG.bakeWarn) return { tex: 'ic_pizza', ratio: 1, color: 0x4caf50, warn: false };
    const blink = Math.floor(this.elapsed * 6) % 2 === 0;
    return { tex: 'ic_pizza', ratio: 1, color: blink ? 0xf44336 : 0x4caf50, warn: true };
  }

  // ---------- Auto ----------
  spawnCar(o, b) {
    const bay = L.bays[b];
    const c = this.add.container(-60, L.roadMid);
    const img = this.add.image(0, 0, 'ccar' + o.carIdx);
    const icon = this.add.image(0, -62, 'ic_tool').setVisible(false);
    c.add([img, icon]);
    const bar = UI.bar(this, -20, -46, 40, 6, c);
    bar.setVisible(false);
    c.setSize(60, 90);
    c.setInteractive({ useHandCursor: true });
    c.setData('station', 'bay' + b);
    c.setDepth(L.roadMid);
    o.car = c; o.carImg = img; o.carBar = bar; o.carIcon = icon;
    this.tweens.add({ targets: icon, y: -68, duration: 500, yoyo: true, repeat: -1 });
    this.tweens.chain({
      tweens: [
        { targets: c, x: bay.cx, duration: (bay.cx + 60) / 260 * 1000, ease: 'Sine.easeOut' },
        { targets: img, angle: -90, duration: 300 },
        { targets: c, y: bay.cy, duration: 900, ease: 'Sine.easeInOut', onUpdate: () => c.setDepth(c.y) },
      ],
      onComplete: () => {
        if (o.state === 'carArriving') { o.state = 'waitRepair'; icon.setVisible(true); bar.setVisible(true); }
      },
    });
  }

  carLeave(o, happy) {
    const c = o.car;
    this.bays[o.bay] = null;
    o.carBar.setVisible(false);
    o.carIcon.setVisible(false);
    c.disableInteractive();
    if (!happy) Sfx.horn(this);
    this.tweens.chain({
      tweens: [
        { targets: c, y: L.roadMid, duration: 800, ease: 'Sine.easeInOut' },
        { targets: o.carImg, angle: 0, duration: 300 },
        { targets: c, x: GAME_W + 80, duration: (GAME_W + 80 - c.x) / 300 * 1000, ease: 'Sine.easeIn' },
      ],
      onComplete: () => c.destroy(),
    });
  }

  useCar(b) {
    const o = this.bays[b];
    if (!o) return this.toast('Hier steht kein Auto.');
    if (o.state !== 'waitRepair') return this.toast('Das Auto kommt gleich…');
    if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
    this.openMini('CarRepair', o, { problem: o.problem, carColor: CUSTOMER_CAR_COLORS[o.carIdx] }, (res) => {
      const ratio = o.patience / o.patienceMax;
      const amount = Math.round(CFG.pay.car * (0.7 + 0.3 * res.quality) + CFG.pay.car * 0.3 * ratio);
      this.completeOrder(o, amount, o.car.x, o.car.y - 50);
      this.carLeave(o, true);
    });
  }

  // ---------- Tür ----------
  showHouseMarker(h) {
    const m = this.add.container(h.cx - 40, L.houseY + 46).setDepth(600);
    const bubble = this.add.image(0, 0, 'bubble');
    const icon = this.add.image(0, -4, 'ic_door');
    m.add([bubble, icon]);
    const bar = UI.bar(this, -20, 30, 40, 6, m);
    h.marker = m;
    h.markerBar = bar;
    h.markerTween = this.tweens.add({ targets: m, y: m.y - 5, duration: 450, yoyo: true, repeat: -1 });
    h.door.setFillStyle(0xffd166);
    h.doorTween = this.tweens.add({ targets: h.door, alpha: 0.35, duration: 400, yoyo: true, repeat: -1 });
  }

  clearHouseMarker(h) {
    if (h.markerTween) h.markerTween.stop();
    if (h.doorTween) h.doorTween.stop();
    if (h.marker) h.marker.destroy();
    h.marker = null;
    h.job = null;
    h.door.setAlpha(1).setFillStyle(0x4e342e);
  }

  useHouse(i) {
    const h = this.houses[i];
    if (!h.job) return this.toast(`Haus Nr. ${h.num} braucht gerade nichts.`);
    if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
    const o = h.job;
    this.openMini('DoorInstall', o, { houseNum: h.num }, (res) => {
      const ratio = o.patience / o.patienceMax;
      const amount = Math.round(CFG.pay.door * (0.7 + 0.3 * res.quality) + CFG.pay.door * 0.3 * ratio);
      this.completeOrder(o, amount, h.cx, L.houseY - 10);
      this.clearHouseMarker(h);
      h.door.setFillStyle(0xb5651d);
      UI.floatText(this, h.cx, L.houseY + 30, 'Neue Tür!', '#ffffff', 14);
    });
  }

  // ---------- Online-Verkauf ----------
  useLaptop() {
    if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
    if (this.messages.length) {
      const m = this.messages[0];
      this.openMini('Laptop', null, { mode: 'offer', message: m }, (res) => this.handleOffer(m, res));
      return;
    }
    if (this.unlisted.length) {
      const o = this.unlisted[0];
      this.openMini('Laptop', null, { mode: 'list', item: o.item }, (res) => {
        const i = this.unlisted.indexOf(o);
        if (i >= 0) this.unlisted.splice(i, 1);
        this.createListing(o, res);
      });
      return;
    }
    if (this.listings.length) return this.toast(`${this.listings.length} Inserat(e) online – warte auf Nachrichten.`);
    this.toast('Keine neuen Nachrichten.');
  }

  createListing(o, res) {
    const item = o.item;
    const l = {
      order: o, item, price: res.price,
      value: randInt(item.min, item.max),
      f: 0.6 + 0.4 * res.photoQ + 0.4 * res.titleQ,
      waiting: false,
    };
    l.next = this.offerDelay(l);
    o.state = 'listed';
    this.listings.push(l);
    this.toast(`${item.name} für ${fmtMoney(res.price)} inseriert – warte auf Käufer!`);
  }

  offerDelay(l) {
    let d = rand(7, 13) / l.f;
    if (l.price > l.value * 1.3) d *= 1.6;
    return d;
  }

  updateListings(dt) {
    for (const l of this.listings) {
      if (l.waiting) continue;
      l.next -= dt;
      if (l.next > 0) continue;
      let base = Math.min(l.price, l.value * rand(0.8, 1.05));
      if (l.price <= l.value && Math.random() < 0.4) base = l.price;
      const offer = Math.max(1, Math.round(base));
      const buyer = pick(BUYER_NAMES);
      this.messages.push({ listing: l, buyer, offer, text: pick(BUYER_TEXTS).replace('{x}', offer) });
      l.waiting = true;
      Sfx.ding(this);
      this.toast(`Neue Nachricht von ${buyer} am Laptop!`);
    }
  }

  handleOffer(m, res) {
    const mi = this.messages.indexOf(m);
    if (mi >= 0) this.messages.splice(mi, 1);
    const l = m.listing;
    if (res.action === 'sold') {
      const li = this.listings.indexOf(l);
      if (li >= 0) this.listings.splice(li, 1);
      this.completeOrder(l.order, res.amount, L.laptop.x + 50, L.laptop.y + 20);
      this.toast(`${l.item.name} verkauft an ${m.buyer}!`);
    } else {
      l.waiting = false;
      l.next = this.offerDelay(l);
    }
  }

  // ============================================================
  //  Geduld, Tagesablauf, HUD
  // ============================================================
  updatePatience(dt) {
    for (const o of this.orders.slice()) {
      if (o.working) continue;
      let bar = null;
      if (o.state === 'queue') bar = o.custBar;
      else if (o.type === 'pizza' && ['needPrep', 'prepared', 'baking', 'ready'].includes(o.state)) bar = o.custBar;
      else if (o.type === 'car' && o.state === 'waitRepair') bar = o.carBar;
      else if (o.type === 'door' && o.state === 'waitInstall') bar = o.house.markerBar;
      if (!bar) continue;
      o.patience -= dt;
      bar.set(o.patience / o.patienceMax);
      if (o.patience <= 0) this.failOrder(o);
    }
  }

  updateHUD() {
    const minutes = CFG.dayStartMin + Math.min(1, this.elapsed / CFG.daySeconds) * (CFG.dayEndMin - CFG.dayStartMin);
    this.hudClock.setText(fmtClock(minutes));
    this.hudMoney.setText(fmtMoney(this.sv.money + this.stats.earned));
    const nm = this.messages.length;
    this.hudMsg.setText(String(nm));
    this.hudMsgBadge.setVisible(nm > 0); this.hudMsg.setVisible(nm > 0);
    this.laptopAlert.setVisible(nm > 0 || this.unlisted.length > 0);
    this.hudBox.setText(String(this.unlisted.length));
    this.boxText.setText(this.unlisted.length ? this.unlisted.length + ' zu inserieren' : '');
    this.boxImg.setAlpha(this.unlisted.length ? 1 : 0.4);
    if (this.carry) {
      this.hudCarry.setTexture(this.carry.type === 'raw' ? 'ic_raw' : 'ic_pizza').setVisible(true);
      this.hudCarryTxt.setVisible(false);
    } else {
      this.hudCarry.setVisible(false);
      this.hudCarryTxt.setVisible(true);
    }
  }

  update(time, delta) {
    if (this.ended) return;
    const dt = Math.min(delta / 1000, 0.1);
    this.elapsed += dt;

    if (!this.pendingEnd && this.elapsed >= CFG.daySeconds) {
      this.pendingEnd = true;
      this.toast('18:00 – Feierabend!');
    }
    if (this.pendingEnd && !this.busy) { this.endDay(); return; }

    if (!this.pendingEnd) {
      this.spawnIn -= dt;
      if (this.spawnIn <= 0) {
        const interval = Math.max(4.5, 10 - (this.day - 1) * 0.7);
        this.spawnIn = interval * rand(0.7, 1.3);
        if (this.queue.length < L.queueX.length) this.spawnCustomer();
      }
    }

    this.updateIvan(dt);
    this.updateCustomers(dt);
    this.updatePatience(dt);
    this.updateOven(dt);
    this.updateListings(dt);
    this.updateHUD();
  }

  endDay() {
    this.ended = true;
    this.ivan.setVelocity(0);
    this.physics.pause();
    // Inserate, die noch laufen, werden nach Feierabend günstiger verkauft
    let late = 0;
    this.listings.forEach((l) => { late += Math.round(Math.min(l.price, l.value) * 0.6); });
    const open = this.orders.filter((o) => !['done', 'cancelled', 'listed'].includes(o.state)).length;
    this.stats.lateSales = late;
    this.stats.earned += late;
    this.stats.open = open;

    const sv = this.sv;
    sv.money += this.stats.earned;
    sv.totalEarned += this.stats.earned;
    sv.bestDay = Math.max(sv.bestDay, this.stats.earned);
    const finishedDay = this.day;
    sv.day += 1;
    Save.save();

    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0).setOrigin(0).setDepth(20000);
    this.tweens.add({ targets: shade, fillAlpha: 0.6, duration: 900 });
    UI.text(this, GAME_W / 2, GAME_H / 2, 'Feierabend!', 48, '#ffd166', { fontStyle: 'bold', stroke: '#000', strokeThickness: 6 })
      .setOrigin(0.5).setDepth(20001);
    Sfx.done(this);
    this.time.delayedCall(1600, () => this.scene.start('Summary', { day: finishedDay, stats: this.stats }));
  }

  openPause() {
    if (this.busy || this.ended) return;
    this.scene.pause();
    this.scene.launch('Pause');
  }
}
