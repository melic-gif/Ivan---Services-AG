// ============================================================
//  Hauptspiel – eine zusammenhängende Welt (schräg von oben)
//  oben: Häuser + Luxus-Boutique | Strasse |
//  unten: Laden (Theke, Ofen, Arbeitstisch, Laptop) | Werkstatt | Parkplatz
// ============================================================

// ---------- Wegfindung (Raster + A*) ----------
class PathGrid {
  constructor(blockers, cell = 8, padX = 9, padY = 5) {
    this.cell = cell;
    this.cols = Math.ceil(GAME_W / cell);
    this.rows = Math.ceil(GAME_H / cell);
    this.blocked = new Uint8Array(this.cols * this.rows);
    for (let cy = 0; cy < this.rows; cy++) {
      for (let cx = 0; cx < this.cols; cx++) {
        const x = cx * cell + cell / 2, y = cy * cell + cell / 2;
        let b = x < 8 || x > GAME_W - 8 || y < 200 || y > GAME_H - 4;
        for (const [bx, by, bw, bh] of blockers) {
          if (x >= bx - padX && x < bx + bw + padX && y >= by - padY && y < by + bh + padY) { b = true; break; }
        }
        this.blocked[cy * this.cols + cx] = b ? 1 : 0;
      }
    }
  }

  free(cx, cy) { return cx >= 0 && cy >= 0 && cx < this.cols && cy < this.rows && !this.blocked[cy * this.cols + cx]; }
  freeAt(x, y) { return this.free(Math.floor(x / this.cell), Math.floor(y / this.cell)); }

  nearestFree(cx, cy) {
    if (this.free(cx, cy)) return [cx, cy];
    for (let r = 1; r < 30; r++) {
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
        if (this.free(cx + dx, cy + dy)) return [cx + dx, cy + dy];
      }
    }
    return [cx, cy];
  }

  los(ax, ay, bx, by) {
    const d = Math.hypot(bx - ax, by - ay);
    const n = Math.ceil(d / (this.cell / 2));
    for (let i = 1; i < n; i++) {
      const x = ax + (bx - ax) * i / n, y = ay + (by - ay) * i / n;
      if (!this.freeAt(x, y)) return false;
    }
    return true;
  }

  find(sx, sy, tx, ty) {
    const c = this.cell, cols = this.cols;
    const [scx, scy] = this.nearestFree(Math.floor(sx / c), Math.floor(sy / c));
    const [tcx, tcy] = this.nearestFree(Math.floor(tx / c), Math.floor(ty / c));
    const goalExact = this.freeAt(tx, ty);
    const start = scy * cols + scx, goal = tcy * cols + tcx;
    const g = new Float32Array(cols * this.rows).fill(Infinity);
    const came = new Int32Array(cols * this.rows).fill(-1);
    const closed = new Uint8Array(cols * this.rows);
    const open = [start];
    g[start] = 0;
    const h = (i) => { const x = i % cols, y = (i / cols) | 0; const dx = Math.abs(x - tcx), dy = Math.abs(y - tcy); return (dx + dy) + (Math.SQRT2 - 2) * Math.min(dx, dy); };
    const f = new Float32Array(cols * this.rows).fill(Infinity);
    f[start] = h(start);
    let found = false, guard = 0;
    while (open.length && guard++ < 20000) {
      let bi = 0;
      for (let i = 1; i < open.length; i++) if (f[open[i]] < f[open[bi]]) bi = i;
      const cur = open[bi];
      open[bi] = open[open.length - 1]; open.pop();
      if (cur === goal) { found = true; break; }
      if (closed[cur]) continue;
      closed[cur] = 1;
      const x = cur % cols, y = (cur / cols) | 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        if (!dx && !dy) continue;
        const nx = x + dx, ny = y + dy;
        if (!this.free(nx, ny)) continue;
        if (dx && dy && (!this.free(x + dx, y) || !this.free(x, y + dy))) continue;
        const ni = ny * cols + nx;
        if (closed[ni]) continue;
        const ng = g[cur] + (dx && dy ? Math.SQRT2 : 1);
        if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; f[ni] = ng + h(ni); open.push(ni); }
      }
    }
    if (!found) return null;
    const cells = [];
    for (let i = goal; i !== -1; i = came[i]) cells.push(i);
    cells.reverse();
    const pts = cells.map((i) => ({ x: (i % cols) * c + c / 2, y: ((i / cols) | 0) * c + c / 2 }));
    pts[0] = { x: sx, y: sy };
    if (goalExact) pts[pts.length - 1] = { x: tx, y: ty };
    // Glätten
    const out = [pts[0]];
    let a = 0;
    while (a < pts.length - 1) {
      let b = pts.length - 1;
      while (b > a + 1 && !this.los(pts[a].x, pts[a].y, pts[b].x, pts[b].y)) b--;
      out.push(pts[b]);
      a = b;
    }
    out.shift();
    return out;
  }
}

class GameScene extends Phaser.Scene {
  constructor() { super('Game'); }

  init(data) {
    // noIntro: ohne Aufgaben-Fenster am Tagesanfang (für Tests)
    this.noIntro = !!(data && data.noIntro);
    if (data) delete data.noIntro;
  }

  create() {
    UI.cam(this);
    this.sv = Save.data;
    this.day = this.sv.day;
    this.pmult = Math.max(CFG.minPatience, 1 - (this.day - 1) * CFG.patienceLossPerDay);
    this.elapsed = 0;
    this.ended = false;
    this.pendingEnd = false;
    this.busy = false;
    this.carry = null;
    this.orders = [];
    this.people = [];
    this.queue = [];
    this.bench = [null, null, null];
    this.oven = [null, null];
    this.shelf = [];            // abgelegte rohe Pizzas auf dem Arbeitstisch (max. 2)
    this.ovenQueue = [];        // rohe Pizzas auf dem Warteblech am Ofen (max. 2), rutschen automatisch rein
    this.bays = [null, null];
    this.unlisted = [];
    this.listings = [];
    this.messages = [];
    this.labels = [];           // Sprechblasen & Namensschilder (werden so verteilt, dass nichts überlappt)
    this.stats = {
      earned: 0, happy: 0, angry: 0, burnt: 0, open: 0, lateSales: 0, served: { pizza: 0, car: 0, door: 0, online: 0 },
      perfect: 0, streak: 0, bestStreak: 0, regServed: 0, frenchServed: 0, cleaned: 0, taskBonus: 0, tasksDone: 0,
    };
    this.spawnIn = 2;
    // Stammkunden (Axel, Daniele …) kommen zu festen Zeiten vorbei
    this.regularVisits = [];
    Object.entries(REGULARS).forEach(([key, r]) => r.visits.forEach(([a, b]) => this.regularVisits.push({ key, at: rand(a, b) })));
    this.regularVisits.sort((a, b) => a.at - b.at);
    this.trafficIn = 2;
    this.nextId = 1;
    this.path = [];
    this.onArrive = null;
    this.stuckT = 0;
    this.lastPos = { x: 0, y: 0 };
    this.warnT = 0;
    this.smokeT = 0;
    this.usedKeyboard = false;
    this.walkT = 0;
    this.ivanView = 'front';
    this.ivanFlip = false;

    // Mietparkplätze: wird heute einer dreckig?
    this.sv.parking = this.sv.parking || [];
    let dirtyParks = 0;
    this.sv.parking.forEach((p) => {
      if (!p) return;
      if (!p.dirty && this.day - p.cleanDay >= p.every) p.dirty = true;
      if (p.dirty) dirtyParks++;
    });
    Save.save();
    this.dirtyAtStart = dirtyParks;
    this.setupTasks();

    this.grid = new PathGrid(BLOCKERS);
    this.buildWorld();
    this.createIvan();
    this.rebuildGrid();
    this.createHUD();
    this.setupInput();
    if (dirtyParks) this.time.delayedCall(2800, () => this.toast(`${dirtyParks} ${dirtyParks > 1 ? 'Parkplätze sind' : 'Parkplatz ist'} dreckig – putzen, sonst keine Miete!`));

    const onRes = () => this.onResume();
    this.events.on('resume', onRes);
    this.events.once('shutdown', () => this.events.off('resume', onRes));
    this.toast(`Tag ${this.day} – der Laden ist offen!`);

    this.updateOven(0);
    this.updateHUD();

    // Am Tagesanfang die Tagesaufgaben zeigen (Spiel wartet solange)
    if (!this.noIntro) {
      this.events.once('create', () => {
        this.scene.pause();
        this.scene.launch('Tasks', { intro: true });
      });
    }
  }

  // ============================================================
  //  Welt
  // ============================================================
  buildWorld() {
    UI.img(this, 0, 0, 'world_bg').setOrigin(0).setDepth(0);
    this.add.image(0, 46, 'vignette').setOrigin(0).setDisplaySize(GAME_W, GAME_H - 46).setDepth(8000);

    const st = (key, x, base, baseFrac) => UI.img(this, x, base, key).setOrigin(0.5, baseFrac).setDepth(base);
    st('st_counter', L.counter.x + L.counter.w / 2, L.counter.base, 45 / 48);
    st('st_prep', L.prep.cx, L.prep.base, 51 / 52);
    st('st_oven', L.oven.cx, L.oven.base, 77 / 78);
    st('st_laptop', L.laptop.cx, L.laptop.base, 65 / 66);
    st('deco_tools', 496, 536, 55 / 56);
    st('deco_tires', 684, 536, 39 / 42);
    st('deco_sign', 471, 312, 40 / 42);
    st('deco_plant', 440, 530, 36 / 38);

    // Pizzas im Ofen + Balken darüber
    this.ovenImgs = L.ovenSlots.map((s) => UI.img(this, s.x, s.y, 'ic_raw', 0.85).setDepth(L.oven.base + 1).setVisible(false));
    this.ovenBars = L.ovenSlots.map((s) => {
      const b = UI.bar(this, s.x - 16, 372, 32, 6);
      b.bg.setDepth(L.oven.base + 2); b.fill.setDepth(L.oven.base + 2); b.setVisible(false);
      return b;
    });

    // Warteblech am Ofen
    this.queueImgs = [-1, 1].map((d) => {
      const x = L.oven.cx + d * 50, y = L.oven.base + 4;
      const c = this.add.container(x, y).setDepth(L.oven.base + 2).setVisible(false);
      const g = this.add.graphics();
      g.fillStyle(0x000000, 0.25).fillEllipse(0, 3, 40, 10);
      g.fillStyle(0x8a9099, 1).fillRoundedRect(-18, -6, 36, 10, 3);
      g.lineStyle(1.5, 0x4a4f57, 1).strokeRoundedRect(-18, -6, 36, 10, 3);
      const pz = UI.img(this, 5, -4, 'ic_raw', 0.6).setOrigin(0.5, 0.75);
      const t = UI.text(this, 0, 8, 'wartet', 9, '#fff', { fontStyle: '700', stroke: '#3e2723', strokeThickness: 3 }).setOrigin(0.5, 0);
      c.add([g, pz, t]);
      return c;
    });

    // Abgelegte Pizzas auf dem Arbeitstisch
    this.shelfImgs = [0, 1].map((i) => UI.img(this, L.prep.cx - 16 + i * 30, L.prep.base - 38, 'ic_raw', 0.62)
      .setDepth(L.prep.base + 1).setVisible(false));

    // Laptop: Kiste mit Sachen und Nachrichten-Hinweis
    this.boxImg = UI.img(this, L.laptop.cx + 36, L.laptop.base - 40, 'ic_box', 0.8).setDepth(L.laptop.base + 1);
    this.boxText = UI.text(this, L.laptop.cx + 36, L.laptop.base - 62, '', 11, '#ffffff', { fontStyle: 'bold', backgroundColor: '#6d4c41', padding: { x: 4, y: 1 } })
      .setOrigin(0.5).setDepth(L.laptop.base + 2);
    this.laptopAlert = this.add.container(L.laptop.cx - 4, L.laptop.base - 72).setDepth(2000).setVisible(false);
    this.laptopAlert.add([
      this.add.circle(0, 0, 9, 0xe53935).setStrokeStyle(2, 0xffffff),
      UI.text(this, 0, 0, '!', 14, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5),
    ]);
    this.tweens.add({ targets: this.laptopAlert, y: this.laptopAlert.y - 4, duration: 400, yoyo: true, repeat: -1 });

    // Antippbare Zonen
    this.stationZone(30, 262, 310, 104, 'counter');
    this.stationZone(L.prep.cx - 48, 388, 96, 66, 'prep');
    this.stationZone(L.oven.cx - 60, 354, 120, 98, 'oven');
    this.stationZone(L.laptop.cx - 52, 370, 104, 84, 'laptop');
    L.bays.forEach((b, i) => this.stationZone(b.cx - 56, 354, 112, 104, 'bay' + i));

    // Häuser & Boutique
    this.houses = [];
    L.buildings.forEach((b, i) => {
      this.stationZone(b.cx - L.bW / 2, L.bTop, L.bW, 166, b.type === 'house' ? 'house' + i : b.type);
      if (b.type !== 'house') return;
      const glow = this.add.rectangle(b.cx, 169, 30, 50, 0xffd166, 0.0).setDepth(5);
      this.houses.push({ idx: i, num: i + 1, cx: b.cx, job: null, marker: null, glow, newDoor: null });
    });
    const bq = L.buildings.find((b) => b.type === 'boutique');
    const md = L.buildings.find((b) => b.type === 'mode');
    this.boutiqueSpot = { x: bq.cx + 50, y: L.doorSpotY };
    this.modeSpot = { x: md.cx + 50, y: L.doorSpotY };
    // Glitzern an der Boutique
    this.time.addEvent({
      delay: 700, loop: true, callback: () => {
        const s = UI.img(this, bq.cx - 76 + rand(4, 96), rand(132, 182), 'sparkle', rand(0.6, 1.1)).setDepth(6).setAlpha(0);
        this.tweens.add({ targets: s, alpha: 1, angle: 90, duration: 400, yoyo: true, onComplete: () => s.destroy() });
      },
    });

    // Luxusautos auf Ivans Parkplatz
    this.luxSprites = [];
    this.parkLuxuryCars();

    // Mietparkplätze am Strassenrand
    this.parkObjs = L.parkSpots.map((sp, i) => {
      this.stationZone(sp.cx - 48, 212, 96, 48, 'park' + i);
      return { i, sp, car: null, sign: null, trash: [], marker: null };
    });
    this.parkObjs.forEach((o) => this.refreshPark(o.i));

    // Abendstimmung
    this.evening = this.add.rectangle(0, 46, GAME_W, GAME_H - 46, 0xff8c42, 0).setOrigin(0).setDepth(9000);

    // Ziel-Pfeil (zeigt, wohin Ivan läuft)
    this.marker = this.add.container(0, 0).setDepth(8600).setVisible(false);
    const mg = this.add.graphics();
    mg.fillStyle(0xffd166, 1); mg.lineStyle(2, 0x3b2b22, 1);
    mg.fillTriangle(-8, -10, 8, -10, 0, 2); mg.strokeTriangle(-8, -10, 8, -10, 0, 2);
    this.marker.add(mg);
    this.markerArrow = mg;
    this.tweens.add({ targets: mg, y: -6, duration: 350, yoyo: true, repeat: -1 });

    // Tastatur-Hinweis
    this.hint = UI.text(this, 0, 0, 'E', 12, '#ffffff', { fontStyle: 'bold', backgroundColor: '#1f2430', padding: { x: 5, y: 1 } })
      .setOrigin(0.5).setDepth(8000).setVisible(false);
  }

  stationZone(x, y, w, h, id) {
    const z = this.add.zone(x, y, w, h).setOrigin(0).setInteractive({ useHandCursor: true });
    z.setData('station', id);
    return z;
  }

  parkLuxuryCars() {
    this.luxSprites.forEach((s) => s.destroy());
    this.luxSprites = [];
    const cars = this.sv.cars;
    if (!cars.length) {
      this.luxSprites.push(UI.text(this, 832, 440, 'Hier parkieren bald\ndeine Luxusautos', 13, '#9e9e9e', { align: 'center', fontStyle: 'italic' }).setOrigin(0.5).setDepth(1));
      return;
    }
    cars.slice(0, L.luxSlots.length).forEach((key, i) => {
      const s = L.luxSlots[i];
      const c = CARS.find((x) => x.key === key);
      const sc = Math.min(1, 112 / (c.len + 8));
      const img = UI.img(this, s.x, s.y, 'lux_' + key, sc).setOrigin(0.5, 0.93).setDepth(s.y);
      this.luxSprites.push(img);
    });
  }

  createIvan() {
    this.feet = this.add.zone(420, 482, 16, 8);
    this.physics.add.existing(this.feet);
    this.feet.body.setCollideWorldBounds(true);
    this.physics.world.setBounds(4, 198, GAME_W - 8, GAME_H - 200);
    this.walls = BLOCKERS.map(([x, y, w, h]) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false);
      this.physics.add.existing(r, true);
      return r;
    });
    this.physics.add.collider(this.feet, this.walls);

    this.refreshLook();
    this.ivan = UI.img(this, 0, 0, this.ivanPrefix + '_front_0').setOrigin(0.5, 1);
    this.ivanName = UI.text(this, 0, 0, 'Ivan', 10, '#ffffff', { fontStyle: 'bold', stroke: '#1f2430', strokeThickness: 3 }).setOrigin(0.5, 0);
    this.carryIcon = UI.img(this, 0, 0, 'ic_pizza', 0.9).setVisible(false);
    // teure Uhren glitzern am Handgelenk
    this.wrist = { x: 0, y: 0 };
    this.time.addEvent({
      delay: 900, loop: true, callback: () => {
        const w = WATCHES.find((q) => q.key === this.sv.watch);
        if (!w || !w.sparkle || this.busy) return;
        const sp = UI.img(this, this.wrist.x + rand(-2, 2), this.wrist.y + rand(-3, 1), 'sparkle', rand(0.7, 1.1)).setDepth(this.ivan.depth + 2).setAlpha(0);
        this.tweens.add({ targets: sp, alpha: 1, angle: 90, duration: 300, yoyo: true, onComplete: () => sp.destroy() });
      },
    });
  }

  // Ivans Aussehen (Kleider + Uhr) aktualisieren
  refreshLook() {
    this.ivanPrefix = Art.ensureIvan(this, this.sv.outfit, this.sv.watch);
  }

  // ============================================================
  //  HUD
  // ============================================================
  createHUD() {
    const D = 10000;
    const g = this.add.graphics().setDepth(D);
    g.fillGradientStyle(0x2d3447, 0x2d3447, 0x171b25, 0x171b25, 1); g.fillRect(0, 0, GAME_W, 46);
    g.fillStyle(0xe0b23a, 1); g.fillRect(0, 45, GAME_W, 2);
    g.fillStyle(0x000000, 0.25); g.fillRect(0, 47, GAME_W, 3);
    const chip = (x, w) => {
      g.fillStyle(0x1b202b, 1); g.fillRoundedRect(x, 7, w, 34, 10);
      g.fillStyle(0x2a3040, 1); g.fillRoundedRect(x, 6, w, 33, 10);
      g.lineStyle(1, 0x41495e, 1); g.strokeRoundedRect(x, 6, w, 33, 10);
    };
    chip(52, 64); chip(124, 120); chip(252, 182); chip(442, 108); chip(558, 110); chip(676, 44);

    // Ivans Gesicht
    g.fillStyle(0xe0b23a, 1); g.fillCircle(25, 23, 19);
    g.fillStyle(0x9cc98a, 1); g.fillCircle(25, 23, 17);
    const face = this.add.image(25, 25, 'ivan_face').setScale(1.05 / 3).setDepth(D);
    const mask = this.make.graphics({}, false); mask.fillCircle(25, 23, 17);
    face.setMask(mask.createGeometryMask());

    this.hudDay = UI.text(this, 84, 9, 'Tag ' + this.day, 11, '#ffd166', { fontStyle: 'bold' }).setOrigin(0.5, 0).setDepth(D);
    this.hudClock = UI.text(this, 84, 21, '08:00', 15, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5, 0).setDepth(D);

    UI.img(this, 142, 23, 'ic_coin', 0.95).setDepth(D);
    this.hudMoney = UI.text(this, 158, 13, '', 16, '#ffe066', { fontStyle: 'bold' }).setDepth(D);

    UI.text(this, 262, 15, 'Ofen', 12, '#b0bec5', { fontStyle: 'bold' }).setDepth(D);
    this.hudOven = [0, 1].map((i) => {
      const x = 310 + i * 66;
      const icon = UI.img(this, x, 23, 'ic_raw', 0.8).setDepth(D);
      const bar = UI.bar(this, x + 13, 23, 36, 9);
      bar.bg.setDepth(D); bar.fill.setDepth(D);
      return { icon, bar };
    });

    UI.img(this, 466, 23, 'ic_laptop', 0.9).setDepth(D);
    this.hudMsgBadge = this.add.circle(480, 13, 7, 0xe53935).setDepth(D);
    this.hudMsg = UI.text(this, 480, 13, '0', 10, '#ffffff', { fontStyle: 'bold' }).setOrigin(0.5).setDepth(D);
    UI.img(this, 506, 23, 'ic_box', 0.85).setDepth(D);
    this.hudBox = UI.text(this, 522, 14, '0', 14, '#ffffff', { fontStyle: 'bold' }).setDepth(D);

    // Knopf für das, was Ivan gerade in den Händen hat (antippen = hinbringen)
    this.actBtn = UI.button(this, 613, 23, 108, 32, 'Hände frei', () => this.quickAction(), { color: 0x2c3240, size: 12, textColor: '#b0bec5' }).setDepth(D + 1);
    this.actState = 'free';

    this.hudWatchIcon = UI.img(this, 698, 23, 'ic_watch', 0.95).setDepth(D);
    this.refreshHudWatch();

    // Tagesaufgaben: antippen = Liste öffnen
    const tb = this.add.container(808, 23).setDepth(D + 1);
    const tbg = this.add.graphics();
    const drawTb = (hover) => {
      tbg.clear();
      tbg.fillStyle(hover ? 0x3a4254 : 0x2c3240, 1).fillRoundedRect(-80, -17, 160, 34, 10);
      tbg.lineStyle(1.5, 0xe0b23a, 0.8).strokeRoundedRect(-80, -17, 160, 34, 10);
    };
    drawTb(false);
    this.hudTaskDots = this.add.graphics();
    tb.add([tbg, UI.img(this, -64, 0, 'ic_list', 0.9), UI.text(this, -50, -8, 'Aufgaben', 13, '#ffd166', { fontStyle: 'bold' }), this.hudTaskDots]);
    tb.setSize(160, 34).setInteractive({ useHandCursor: true })
      .on('pointerover', () => drawTb(true)).on('pointerout', () => drawTb(false))
      .on('pointerdown', (p, lx, ly, ev) => { if (ev) ev.stopPropagation(); Sfx.click(this); this.openTasks(); });
    this.hudTaskBtn = tb;
    this.taskDotKey = '';
    this.refreshTaskDots();

    this.pauseBtn = UI.button(this, 922, 23, 52, 32, 'II', () => this.openPause(), { color: 0x90a4ae, size: 15 }).setDepth(D + 1);

    // Meldung oben in der Mitte (abgerundete Pille)
    this.toastBg = this.add.graphics();
    this.toastText = UI.text(this, 0, 0, '', 14, '#ffffff', { fontStyle: '700', align: 'center', wordWrap: { width: 620 } }).setOrigin(0.5);
    this.toastBox = this.add.container(GAME_W / 2, 72, [this.toastBg, this.toastText]).setDepth(9500).setAlpha(0);
  }

  refreshHudWatch() {
    const w = WATCHES.find((x) => x.key === this.sv.watch);
    this.hudWatchIcon.setTexture(w ? 'wicon_' + w.key : 'ic_watch').setAlpha(w ? 1 : 0.3);
  }

  toast(msg) {
    this.toastText.setText(msg);
    const w = Math.ceil(this.toastText.width) + 32, h = Math.ceil(this.toastText.height) + 14;
    const g = this.toastBg;
    g.clear();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, h / 2);
    g.fillStyle(0x1f2430, 0.94).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    g.lineStyle(2, 0xe0b23a, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    this.toastBox.setY(52 + h / 2 + 6);
    if (this.toastTween) this.toastTween.stop();
    if (this.toastIn) this.toastIn.stop();
    this.toastBox.setAlpha(1).setScale(0.92);
    this.toastIn = this.tweens.add({ targets: this.toastBox, scale: 1, duration: 140, ease: 'Back.easeOut' });
    this.toastTween = this.tweens.add({ targets: this.toastBox, alpha: 0, delay: 2400 + msg.length * 12, duration: 450 });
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
    if (this.busy || this.ended || p.worldY < L.hudH) return;
    this.tapRing(p.worldX, p.worldY);
    const hit = over.find((o) => o.getData && (o.getData('station') || o.getData('order')));
    if (hit) {
      const st = hit.getData('station');
      if (st) return this.goTo(st);
      const order = hit.getData('order');
      if (order) return this.goTo('counter', order);
    }
    this.walkTo(p.worldX, p.worldY, () => this.autoAction());
  }

  // Zu einer Station laufen und sie benutzen
  goTo(st, extra) {
    const spot = this.stationSpot(st);
    this.walkTo(spot.x, spot.y, () => { this.ivanView = 'back'; this.interact(st, extra); });
    this.marker.setPosition(spot.x, spot.y - 64).setVisible(true);
  }

  // Wenn man einfach in die Nähe tippt: Pizza trotzdem abgeben / in den Ofen
  autoAction() {
    if (!this.carry) return;
    const f = this.feet;
    const near = (s) => Phaser.Math.Distance.Between(f.x, f.y, s.x, s.y) < 70;
    if (this.carry.type === 'baked' && near(L.counterSpot)) { this.ivanView = 'back'; this.interact('counter'); }
    else if (this.carry.type === 'raw' && near(L.ovenSpot)) { this.ivanView = 'back'; this.interact('oven'); }
  }

  // Abgeben-Knopf oben
  quickAction() {
    if (this.busy || this.ended) return;
    if (!this.carry) return this.toast('Ivan hat gerade nichts in den Händen.');
    if (this.carry.type === 'raw' && !this.ovenCanTake()) {
      this.toast('Ofen voll – Ivan legt die Pizza am Arbeitstisch ab.');
      return this.goTo('prep');
    }
    this.goTo(this.carry.type === 'raw' ? 'oven' : 'counter');
  }

  // Verbrannte Pizza verschwindet – der Auftrag auch, der Kunde geht wütend
  discardBurnt(i) {
    const sl = this.oven[i];
    if (!sl) return;
    this.oven[i] = null;
    for (let k = 0; k < 4; k++) {
      const sm = UI.img(this, L.oven.cx + rand(-24, 24), 400, 'smoke').setDepth(L.oven.base + 3).setAlpha(0.9);
      this.tweens.add({ targets: sm, y: sm.y - 50, alpha: 0, scale: 1.2, duration: 900, delay: k * 80, onComplete: () => sm.destroy() });
    }
    const o = sl.order;
    if (o.state !== 'cancelled' && o.state !== 'done') this.failOrder(o, 'Meine Pizza ist verbrannt!');
  }

  // Ofenplatz, an dem man tauschen kann (fertig oder verbrannt), sonst -1
  swapSlot() {
    let best = -1;
    this.oven.forEach((sl, i) => {
      if (!sl) return;
      if (sl.burnt || sl.t >= CFG.bakeDone || sl.order.state === 'cancelled') {
        if (best < 0 || sl.t > this.oven[best].t) best = i;
      }
    });
    return best;
  }

  ovenCanTake() { return this.oven.indexOf(null) >= 0 || this.swapSlot() >= 0 || this.ovenQueue.length < 2; }

  updateShelf() {
    this.shelfImgs.forEach((img, i) => img.setVisible(i < this.shelf.length));
  }

  tapRing(x, y) {
    const r = this.add.circle(x, y, 7, 0xffffff, 0.25).setStrokeStyle(2, 0xffffff, 0.9).setDepth(8500);
    this.tweens.add({ targets: r, scale: 2.6, alpha: 0, duration: 380, onComplete: () => r.destroy() });
  }

  walkTo(x, y, cb) {
    const f = this.feet;
    const path = this.grid.find(f.x, f.y, x, y);
    this.path = path || [];
    this.onArrive = cb;
    this.stuckT = 0;
    this.lastPos = { x: f.x, y: f.y };
    if (!this.path.length && cb) cb();
  }

  stationSpot(id) {
    if (id === 'counter') return L.counterSpot;
    if (id === 'prep') return L.prepSpot;
    if (id === 'oven') return L.ovenSpot;
    if (id === 'laptop') return L.laptopSpot;
    if (id === 'boutique') return this.boutiqueSpot;
    if (id === 'mode') return this.modeSpot;
    if (id.startsWith('park')) return { x: L.parkSpots[+id.slice(4)].cx, y: L.parkSpotY };
    if (id.startsWith('bay')) return { x: L.bays[+id.slice(3)].cx, y: L.baySpotY };
    if (id.startsWith('house')) return { x: L.buildings[+id.slice(5)].cx, y: L.doorSpotY };
    return { x: this.feet.x, y: this.feet.y };
  }

  allStations() {
    return ['counter', 'prep', 'oven', 'laptop', 'bay0', 'bay1', 'house0', 'house1', 'house2', 'mode', 'boutique', 'park0', 'park1', 'park2', 'park3', 'park4', 'park5'];
  }

  nearestStation(r) {
    let best = null, bd = r;
    for (const id of this.allStations()) {
      const s = this.stationSpot(id);
      const d = Phaser.Math.Distance.Between(this.feet.x, this.feet.y, s.x, s.y);
      if (d < bd) { bd = d; best = id; }
    }
    return best;
  }

  tryInteractNear() {
    if (this.busy || this.ended) return;
    const st = this.nearestStation(46);
    if (st) this.interact(st);
    else this.toast('Hier gibt es nichts zu tun – geh näher ran.');
  }

  updateIvan(dt) {
    const f = this.feet, body = f.body;
    const speed = CFG.ivanSpeed;
    if (this.busy || this.ended) {
      body.setVelocity(0);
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
        body.setVelocity(vx / len * speed, vy / len * speed);
      } else if (this.path.length) {
        const t = this.path[0];
        const dx = t.x - f.x, dy = t.y - f.y;
        const d = Math.hypot(dx, dy);
        if (d <= Math.max(5, speed * dt)) {
          body.reset(t.x, t.y);
          this.path.shift();
          if (!this.path.length) {
            const cb = this.onArrive; this.onArrive = null;
            if (cb) cb();
          }
        } else {
          body.setVelocity(dx / d * speed, dy / d * speed);
          this.stuckT += dt;
          if (this.stuckT > 0.4) {
            const moved = Math.hypot(f.x - this.lastPos.x, f.y - this.lastPos.y);
            if (moved < 3) {
              const fin = this.path[this.path.length - 1];
              const df = Math.hypot(fin.x - f.x, fin.y - f.y);
              const cb = this.onArrive;
              this.path = []; this.onArrive = null; body.setVelocity(0);
              if (cb && df < 40) cb();
            }
            this.stuckT = 0;
            this.lastPos = { x: f.x, y: f.y };
          }
        }
      } else {
        body.setVelocity(0);
      }
    }

    // Animation
    const v = body.velocity;
    const moving = v.length() > 5;
    if (moving) {
      this.walkT += dt;
      if (Math.abs(v.y) > Math.abs(v.x) * 0.8) this.ivanView = v.y < 0 ? 'back' : 'front';
      else this.ivanView = 'front';
      if (Math.abs(v.x) > 5) this.ivanFlip = v.x < 0;
    } else this.walkT = 0;
    const frame = moving ? (Math.floor(this.walkT / 0.14) % 2) + 1 : 0;
    const bob = moving ? Math.abs(Math.sin(this.walkT * 22)) * -1.2 : 0;
    const x = f.x, y = f.y + 4;
    this.ivan.setTexture(`${this.ivanPrefix}_${this.ivanView}_${frame}`).setPosition(x, y + bob).setFlipX(this.ivanFlip).setDepth(y);
    this.ivanName.setPosition(x, y + 2).setDepth(y + 1);
    this.carryIcon.setPosition(x, y - 64 + bob).setDepth(y + 3);
    const side = (this.ivanView === 'back') !== this.ivanFlip ? -1 : 1;
    this.wrist = { x: x + side * 9.1, y: y - 17 + bob };

    if (!this.path.length) this.marker.setVisible(false);

    if (this.usedKeyboard && !this.busy) {
      const st = this.nearestStation(46);
      if (st) { const s = this.stationSpot(st); this.hint.setPosition(s.x, s.y + 18).setVisible(true); }
      else this.hint.setVisible(false);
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

  spawnCustomer(opts = {}) {
    const regKey = opts.regular || null;
    const reg = regKey ? REGULARS[regKey] : null;
    let type = this.pickJobType();
    if (reg && reg.jobs) {
      let r = Math.random();
      for (const [job, p] of Object.entries(reg.jobs)) { r -= p; if (r < 0) { type = job; break; } }
    }
    // ab und zu ein Franzose; möglichst ein Gesicht, das gerade nicht schon da ist
    let look = reg ? CUSTOMER_SPECS.findIndex((x) => x.special === regKey) : 0;
    if (!reg) {
      const wantFrench = Math.random() < CFG.frenchChance;
      const used = new Set(this.people.map((o) => o.look));
      const cand = CUSTOMER_SPECS.map((_, i) => i).filter((i) => !CUSTOMER_SPECS[i].special && !!CUSTOMER_SPECS[i].french === wantFrench);
      const freeLooks = cand.filter((i) => !used.has(i));
      look = pick(freeLooks.length ? freeLooks : cand);
    }
    const order = { id: this.nextId++, type, state: 'queue', working: false, look, mood: 'happy', walkT: rand(0, 1), french: !!CUSTOMER_SPECS[look].french, reg, regKey };
    order.patienceMax = this.patienceFor(order, CFG.queuePatience);
    order.patience = order.patienceMax;
    if (type === 'pizza') order.toppings = shuffle(TOPPINGS).slice(0, randInt(1, 3));
    if (type === 'car') { order.problem = pick(CAR_PROBLEMS); order.carIdx = randInt(0, CUSTOMER_CAR_COLORS.length - 1); }
    if (type === 'online') order.item = pick(SELL_ITEMS);

    const c = this.add.container(-24, L.queueY);
    const body = UI.img(this, 0, 0, `p${order.look}_happy_0`).setOrigin(0.5, 1);
    const bubble = UI.img(this, 0, -78, 'bubble');
    let icon;
    if (type === 'online') icon = UI.img(this, 0, -86, 'item_' + order.item.key, 0.55);
    else if (type === 'car') icon = UI.img(this, 0, -86, 'ic_car', 0.9);
    else icon = UI.img(this, 0, -86, type === 'pizza' ? 'ic_pizza' : 'ic_door', 0.75);
    const anger = UI.img(this, 12, -50, 'ic_anger', 0.8).setVisible(false);
    c.add([body, bubble, icon, anger]);
    if (reg) this.addNameTag(c, reg);
    const bar = UI.bar(this, -14, -70, 28, 5, c);
    c.setSize(44, 114);
    c.setInteractive({ useHandCursor: true });
    c.input.hitArea.y = -57;
    c.setData('order', order);
    order.cust = c;
    order.custBody = body;
    order.custBubble = [bubble, icon];
    order.custBar = bar;
    order.custAnger = anger;
    order.ty = L.queueY;
    this.orders.push(order);
    this.people.push(order);
    this.queue.push(order);
    this.layoutQueue();
    if (reg) {
      this.time.delayedCall(1200, () => { if (c.active && !order.leaving) this.speech(c, pick(reg.hello), reg.color); });
      this.toast(reg.toast);
    } else if (order.french && Math.random() < 0.6) this.time.delayedCall(1500, () => { if (c.active && !order.leaving) this.speech(c, pick(FRENCH_HELLO), '#0055a4'); });
  }

  layoutQueue() {
    const n = L.queueX.length;
    this.queue.forEach((o, i) => { o.tx = i < n ? L.queueX[i] : L.queueX[n - 1] - (i - n + 1) * 40; o.ty = L.queueY; });
  }

  // ---------- Sprechblasen & Namensschilder ----------
  // Sie hängen nicht an der Figur, sondern werden jedes Bild neu verteilt:
  // überlappen zwei, rutscht die neuere nach oben. Nie über den Bildschirmrand hinaus.
  speech(owner, text, color = '#1d1d1d') {
    // pro Person nur eine Sprechblase
    this.labels.filter((l) => l.owner === owner && l.kind === 'speech').forEach((l) => { l.dead = true; });
    const t = UI.text(this, 0, 0, text, 11, color, { fontStyle: '700', align: 'center', wordWrap: { width: 150 } }).setOrigin(0.5);
    const w = Math.ceil(t.width) + 16, hb = Math.ceil(t.height) + 8;
    const border = Phaser.Display.Color.HexStringToColor(color).color;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.18).fillRoundedRect(-w / 2 + 1, -hb / 2 + 2, w, hb, 8);
    g.fillStyle(0xffffff, 1).fillRoundedRect(-w / 2, -hb / 2, w, hb, 8);
    g.lineStyle(1.5, border, 0.9).strokeRoundedRect(-w / 2, -hb / 2, w, hb, 8);
    g.fillStyle(0xffffff, 1).fillTriangle(-5, hb / 2 - 1, 5, hb / 2 - 1, 0, hb / 2 + 6);
    g.lineStyle(1.5, border, 0.9).lineBetween(-5, hb / 2, 0, hb / 2 + 6).lineBetween(0, hb / 2 + 6, 5, hb / 2);
    const obj = this.add.container(0, 0, [g, t]).setDepth(8800).setAlpha(0);
    const life = clamp(1.8 + text.length * 0.035, 2.2, 3.8);
    this.labels.push({ kind: 'speech', owner, obj, w, h: hb + 6, oy: hb / 2 + 6, baseY: -100, age: 0, life, shift: null, born: this.elapsed });
  }

  addNameTag(owner, reg) {
    const t = UI.text(this, 0, 0, reg.name, 10, '#ffffff', { fontStyle: '700' }).setOrigin(0, 0.5);
    const iconW = 12;
    const w = Math.ceil(t.width) + iconW + 14, h = 15;
    const col = Phaser.Display.Color.HexStringToColor(reg.color).color;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.25).fillRoundedRect(-w / 2 + 1, -h / 2 + 1.5, w, h, 7.5);
    g.fillStyle(col, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 7.5);
    g.lineStyle(1.2, 0xffffff, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, 7.5);
    const icon = reg.icon ? UI.img(this, -w / 2 + 5 + iconW / 2, 0, reg.icon, 0.62)
      : UI.text(this, -w / 2 + 5 + iconW / 2, 0, '★', 10, '#ffd166', { fontStyle: '700' }).setOrigin(0.5);
    t.setX(-w / 2 + 7 + iconW);
    const obj = this.add.container(0, 0, [g, icon, t]).setDepth(8700);
    this.labels.push({ kind: 'tag', owner, obj, w, h, oy: h / 2, baseY: -101, shift: null, born: -1 });
  }

  updateLabels(dt) {
    this.labels = this.labels.filter((l) => {
      if (l.kind === 'speech') l.age += dt;
      const gone = l.dead || !l.owner.active || (l.kind === 'speech' && l.age >= l.life);
      if (gone) l.obj.destroy();
      return !gone;
    });
    // Namensschilder zuerst (ruhig), dann Sprechblasen in der Reihenfolge, in der sie kamen
    const order = this.labels.slice().sort((a, b) => (a.kind === b.kind ? a.born - b.born : a.kind === 'tag' ? -1 : 1));
    const placed = [];
    for (const l of order) {
      const x = clamp(l.owner.x, l.w / 2 + 4, GAME_W - l.w / 2 - 4);
      const bottom = l.owner.y + l.baseY;
      let shift = 0;
      for (let k = 0; k < 8; k++) {
        const y2 = bottom - shift, y1 = y2 - l.h;
        const hit = placed.find((p) => x - l.w / 2 - 2 < p.x2 && x + l.w / 2 + 2 > p.x1 && y1 < p.y2 && y2 > p.y1);
        if (!hit) break;
        shift = bottom - hit.y1 + 2;
      }
      placed.push({ x1: x - l.w / 2, x2: x + l.w / 2, y1: bottom - shift - l.h, y2: bottom - shift });
      l.shift = l.shift === null ? shift : l.shift + (shift - l.shift) * Math.min(1, dt * 14);
      l.obj.setPosition(x, Math.max(52 + l.h, bottom - l.shift) - l.oy);
      if (l.kind === 'speech') l.obj.setAlpha(Math.min(1, l.age / 0.15, (l.life - l.age) / 0.3));
    }
  }

  customerLeave(o, happy, say) {
    if (o.reg && say) {
      // beim Annehmen sagt der Stammkunde seinen eigenen Satz (siehe acceptOrder)
      if (happy && o.state !== 'done' && o.reg.accept && o.reg.accept[o.type]) say = null;
      else say = pick(happy ? o.reg.happy : o.reg.angry);
    }
    else if (o.french && say) say = pick(happy ? FRENCH_HAPPY : FRENCH_ANGRY);
    o.leaving = true;
    o.tx = -50;
    o.ty = L.leaveY;
    o.mood = happy ? 'happy' : 'angry';
    o.custBubble.forEach((b) => b.setVisible(false));
    o.custBar.setVisible(false);
    o.custAnger.setVisible(!happy);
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
      let frame = 0;
      if (d > step) {
        c.x += dx / d * step;
        c.y += dy / d * step;
        o.walkT += dt;
        frame = (Math.floor(o.walkT / 0.16) % 2) + 1;
        o.custBody.setFlipX(dx < 0);
      } else {
        c.x = o.tx; c.y = o.ty;
        if (o.leaving) { c.destroy(); this.people.splice(i, 1); continue; }
      }
      // Stimmung: wird ungeduldig
      if (!o.leaving) {
        const angry = o.patience / o.patienceMax < 0.3 && this.patienceActive(o);
        o.mood = angry ? 'angry' : 'happy';
        o.custAnger.setVisible(angry);
      }
      o.custBody.setTexture(`p${o.look}_${o.mood}_${frame}`);
      o.custBody.y = frame ? -Math.abs(Math.sin(o.walkT * 20)) : 0;
      c.setDepth(c.y);
    }
  }

  patienceActive(o) {
    return o.state === 'queue' || (o.type === 'pizza' && ['needPrep', 'prepared', 'baking', 'ready'].includes(o.state));
  }

  luxuryComment(o) {
    if (o.regKey === 'daniele' && this.sv.parking.some(Boolean) && Math.random() < 0.5) {
      this.speech(o.cust, 'Parkplätze! Gute Investition, Ivan – Lage, Lage, Lage!', o.reg.color);
      return;
    }
    if (o.reg && (this.sv.watch || this.sv.outfit !== 'weste' || this.sv.cars.length) && Math.random() < 0.6) {
      this.speech(o.cust, pick(o.reg.lux), o.reg.color);
      return;
    }
    const pool = [];
    if (this.sv.watch) pool.push('Schöne Uhr, Ivan!', 'Mit der Uhr bist du nie zu spät!');
    if (['diamant', 'platin'].includes(this.sv.watch)) pool.push('Sind das echte Diamanten?!');
    if (OUTFIT_COMMENTS[this.sv.outfit]) pool.push(...OUTFIT_COMMENTS[this.sv.outfit], ...OUTFIT_COMMENTS[this.sv.outfit]);
    if (this.sv.cars.length) pool.push('Wow, ist das dein Auto da drüben?', 'Ivan, du fährst ja wie ein König!');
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
    if (id === 'boutique') return this.openShop('boutique');
    if (id === 'mode') return this.openShop('mode');
    if (id.startsWith('park')) return this.usePark(+id.slice(4));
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
      if (slot < 0) return this.toast('Bei der Abholung ist kein Platz mehr – zuerst Pizzas abgeben!');
      this.bench[slot] = o;
      o.benchSlot = slot;
      o.tx = L.benchX[slot];
      o.ty = L.queueY;
      o.state = 'needPrep';
      o.patienceMax = this.patienceFor(o, CFG.pizzaPatience);
      o.patience = o.patienceMax;
      this.toast('Pizza mit ' + o.toppings.map((t) => t.name).join(', ') + ' – ab zum Arbeitstisch!');
      if (o.french && !o.reg) this.speech(o.cust, "Une pizza, s'il vous plaît!", '#0055a4');
    } else if (o.type === 'car') {
      const b = this.bays.indexOf(null);
      if (b < 0) return this.toast('Die Werkstatt ist voll!');
      this.bays[b] = o;
      o.bay = b;
      o.state = 'carArriving';
      o.patienceMax = this.patienceFor(o, CFG.carPatience);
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
      o.patienceMax = this.patienceFor(o, CFG.doorPatience);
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
    if (o.reg && o.reg.accept && o.reg.accept[o.type]) this.speech(o.cust, o.reg.accept[o.type], o.reg.color);
    const qi = this.queue.indexOf(o);
    if (qi >= 0) this.queue.splice(qi, 1);
    this.layoutQueue();
    this.luxuryComment(o);
  }

  earn(amount) {
    this.sv.money += amount;
    this.sv.totalEarned += amount;
    this.stats.earned += amount;
    Save.save();
  }

  // Stammkunden haben ihre eigene Geduld
  patienceFor(o, base) { return base * this.pmult * (o.reg ? o.reg.patience : 1); }

  completeOrder(o, amount, x, y) {
    if (o.reg) {
      amount = Math.round(amount * o.reg.pay);
      UI.floatText(this, x, y - 22, o.reg.payText, '#9fd3ff', 13);
    }
    o.state = 'done';
    this.earn(amount);
    this.stats.happy++;
    this.stats.served[o.type]++;
    this.stats.streak++;
    this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
    if (o.reg) this.stats.regServed++;
    if (o.french) this.stats.frenchServed++;
    const i = this.orders.indexOf(o);
    if (i >= 0) this.orders.splice(i, 1);
    UI.floatText(this, x, y, '+' + fmtMoney(amount), '#ffe066', 18);
    Sfx.cash(this);
  }

  failOrder(o, sayPizza) {
    this.stats.angry++;
    this.stats.streak = 0;
    Sfx.bad(this);
    const st = o.state;
    if (st === 'queue') {
      const qi = this.queue.indexOf(o);
      if (qi >= 0) this.queue.splice(qi, 1);
      this.layoutQueue();
      this.customerLeave(o, false, 'Zu langsam!');
    } else if (o.type === 'pizza') {
      this.bench[o.benchSlot] = null;
      if (this.shelf.includes(o)) { this.shelf = this.shelf.filter((x) => x !== o); this.updateShelf(); }
      if (this.ovenQueue.includes(o)) this.ovenQueue = this.ovenQueue.filter((x) => x !== o);
      this.customerLeave(o, false, sayPizza || 'Wo bleibt meine Pizza?!');
    } else if (o.type === 'car') {
      UI.floatText(this, o.car.x, o.car.y - 60, 'Hup! Hup!', '#ff8a80');
      this.carLeave(o, false);
    } else if (o.type === 'door') {
      UI.floatText(this, o.house.cx, 120, 'Kunde verärgert!', '#ff8a80');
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
    this.feet.body.setVelocity(0);
    this.scene.launch(key, Object.assign({}, payload, {
      day: this.day,
      onDone: (res) => { this.busy = false; if (order) order.working = false; onDone(res); },
      onCancel: () => { this.busy = false; if (order) order.working = false; this.toast('Abgebrochen – später weitermachen.'); },
    }));
  }

  // ---------- Boutique & Kleider-Shop ----------
  openShop(section) {
    if (this.busy) return;
    this.scene.pause();
    this.scene.launch('Shop', { inGame: true, section });
  }

  onResume() {
    this.parkLuxuryCars();
    this.refreshLook();
    this.refreshHudWatch();
  }

  // ---------- Pizza ----------
  usePrep() {
    // rohe Pizza ablegen
    if (this.carry && this.carry.type === 'raw') {
      if (this.carry.order.state === 'cancelled') { this.setCarry(null); return this.toast('Der Kunde ist schon weg – Pizza weggeworfen.'); }
      if (this.shelf.length >= 2) return this.toast('Auf dem Tisch ist kein Platz mehr.');
      this.shelf.push(this.carry.order);
      this.setCarry(null);
      this.updateShelf();
      Sfx.ok(this);
      return this.toast('Pizza abgelegt – später hier wieder aufnehmen.');
    }
    if (this.carry) {
      if (this.carry.order.state === 'cancelled') { this.setCarry(null); return this.toast('Der Kunde ist weg – Pizza weggeworfen.'); }
      return this.toast('Fertige Pizza in der Hand – zuerst an der Theke abgeben!');
    }
    // abgelegte Pizza wieder aufnehmen
    while (this.shelf.length) {
      const o = this.shelf.shift();
      this.updateShelf();
      if (o.state === 'cancelled') { this.toast('Der Kunde ist weg – Pizza weggeworfen.'); continue; }
      this.setCarry({ type: 'raw', order: o });
      Sfx.ok(this);
      return this.toast('Pizza aufgenommen – ab in den Ofen!');
    }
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
      let s = this.oven.indexOf(null);
      let msg = 'Pizza im Ofen – behalte sie im Auge!';
      let takeOut = null;
      if (s < 0) {
        // Ofen voll: fertige oder verbrannte Pizza gegen die neue tauschen
        s = this.swapSlot();
        if (s < 0) {
          // sonst aufs Warteblech – sie rutscht automatisch rein, sobald Platz frei ist
          if (this.ovenQueue.length < 2) {
            this.ovenQueue.push(this.carry.order);
            this.setCarry(null);
            Sfx.ok(this);
            return this.toast('Ofen voll – die Pizza wartet am Ofen und kommt automatisch rein.');
          }
          return this.toast('Ofen und Warteblech voll – lege die Pizza am Arbeitstisch ab.');
        }
        const old = this.oven[s];
        if (old.burnt) { this.discardBurnt(s); msg = 'Verbrannte Pizza raus, neue rein!'; }
        else if (old.order.state === 'cancelled') msg = 'Neue Pizza rein (die alte wollte niemand mehr).';
        else {
          takeOut = old.order;
          if (old.t < CFG.bakeWarn) this.stats.perfect++;
          msg = 'Getauscht: fertige Pizza raus, neue rein – jetzt abgeben!';
        }
      }
      this.oven[s] = { order: this.carry.order, t: 0, burnt: false };
      this.carry.order.state = 'baking';
      this.setCarry(null);
      if (takeOut) { takeOut.state = 'ready'; this.setCarry({ type: 'baked', order: takeOut }); }
      Sfx.ok(this);
      return this.toast(msg);
    }
    if (this.carry) {
      if (this.carry.order.state === 'cancelled') { this.setCarry(null); return this.toast('Der Kunde ist weg – Pizza weggeworfen.'); }
      return this.toast('Hände voll! Zuerst die Pizza an der Theke abgeben.');
    }
    let best = -1;
    this.oven.forEach((sl, i) => {
      if (sl && !sl.burnt && sl.t >= CFG.bakeDone && (best < 0 || sl.t > this.oven[best].t)) best = i;
    });
    if (best >= 0) {
      const o = this.oven[best].order;
      const perfect = this.oven[best].t < CFG.bakeWarn;
      this.oven[best] = null;
      if (o.state === 'cancelled') return this.toast('Der Kunde ist schon weg – Ivan isst die Pizza selbst.');
      o.state = 'ready';
      this.setCarry({ type: 'baked', order: o });
      if (perfect) this.stats.perfect++;
      Sfx.ok(this);
      return this.toast(perfect ? 'Perfekt gebacken! Jetzt an der Theke abgeben.' : 'Knapp! Schnell an der Theke abgeben.');
    }
    const bi = this.oven.findIndex((sl) => sl && sl.burnt);
    if (bi >= 0) { this.discardBurnt(bi); return this.toast('Verbrannte Pizza entsorgt.'); }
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
    this.completeOrder(o, amount, o.cust.x, o.cust.y - 100);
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
        sl.burnT = 0;
        this.stats.burnt++;
        Sfx.bad(this);
        UI.floatText(this, L.oven.cx, 380, 'Verbrannt!', '#ff5252');
        this.toast('Pizza verbrannt! Der Kunde geht wütend nach Hause.');
      }
      if (sl.burnt) {
        sl.burnT += dt;
        if (sl.burnT >= 2) { this.discardBurnt(i); return; }
      }
      const st = this.ovenState(sl);
      img.setVisible(true).setTexture(st.tex);
      bar.setVisible(true); bar.set(st.ratio, st.color);
      hud.icon.setTexture(st.tex).setAlpha(1); hud.bar.set(st.ratio, st.color);
      if (st.warn) warn = true;
      if (sl.burnt) burning = true;
    });
    // Warteblech: Pizza rutscht automatisch in den freien Platz
    this.ovenQueue = this.ovenQueue.filter((o) => o.state !== 'cancelled');
    let free = this.oven.indexOf(null);
    while (free >= 0 && this.ovenQueue.length) {
      const o = this.ovenQueue.shift();
      this.oven[free] = { order: o, t: 0, burnt: false };
      o.state = 'baking';
      Sfx.ok(this);
      UI.floatText(this, L.oven.cx, 372, 'Nächste Pizza rein!', '#ffe0b2', 12);
      free = this.oven.indexOf(null);
    }
    this.queueImgs.forEach((img, k) => img.setVisible(k < this.ovenQueue.length));
    this.warnT -= dt;
    if (warn && this.warnT <= 0) { Sfx.beep(this); this.warnT = 0.5; }
    this.smokeT -= dt;
    if (burning && this.smokeT <= 0) {
      this.smokeT = 0.25;
      const s = UI.img(this, L.oven.cx + rand(-20, 20), 380, 'smoke').setDepth(L.oven.base + 3).setAlpha(0.8);
      this.tweens.add({ targets: s, y: s.y - 40, x: s.x + rand(-10, 10), alpha: 0, scale: 1, duration: 1200, onComplete: () => s.destroy() });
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
    const c = this.add.container(-70, L.laneLow);
    const img = UI.img(this, 0, 0, 'ccar' + o.carIdx).setOrigin(0.5, 0.93);
    const icon = UI.img(this, 0, -60, 'ic_tool', 0.85).setVisible(false);
    c.add([img, icon]);
    const bar = UI.bar(this, -18, -44, 36, 6, c);
    bar.setVisible(false);
    c.setSize(96, 60);
    c.setInteractive({ useHandCursor: true });
    c.input.hitArea.y = -30;
    c.setData('station', 'bay' + b);
    c.setDepth(L.laneLow);
    o.car = c; o.carImg = img; o.carBar = bar; o.carIcon = icon;
    this.tweens.add({ targets: icon, y: -66, duration: 500, yoyo: true, repeat: -1 });
    this.tweens.chain({
      tweens: [
        { targets: c, x: bay.cx, duration: (bay.cx + 70) / 260 * 1000, ease: 'Sine.easeOut' },
        { targets: c, y: bay.base, duration: 1000, ease: 'Sine.easeInOut', onUpdate: () => c.setDepth(c.y) },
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
        { targets: c, y: L.laneLow, duration: 900, ease: 'Sine.easeInOut', onUpdate: () => c.setDepth(c.y) },
        { targets: c, x: GAME_W + 90, duration: (GAME_W + 90 - c.x) / 300 * 1000, ease: 'Sine.easeIn' },
      ],
      onComplete: () => c.destroy(),
    });
  }

  useCar(b) {
    const o = this.bays[b];
    if (!o) return this.toast('Hier steht kein Auto.');
    if (o.state !== 'waitRepair') return this.toast('Das Auto kommt gleich…');
    if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
    this.openMini('CarRepair', o, { problem: o.problem, carIdx: o.carIdx }, (res) => {
      const ratio = o.patience / o.patienceMax;
      const amount = Math.round(CFG.pay.car * (0.7 + 0.3 * res.quality) + CFG.pay.car * 0.3 * ratio);
      this.completeOrder(o, amount, o.car.x, o.car.y - 70);
      this.carLeave(o, true);
    });
  }

  // Autos, die einfach vorbeifahren
  updateTraffic(dt) {
    this.trafficIn -= dt;
    if (this.trafficIn > 0) return;
    this.trafficIn = rand(4, 10);
    const idx = randInt(0, CUSTOMER_CAR_COLORS.length - 1);
    const leftward = Math.random() < 0.6;
    const y = leftward ? L.laneHigh : L.laneLow;
    const img = UI.img(this, leftward ? GAME_W + 60 : -60, y, 'ccar' + idx).setOrigin(0.5, 0.93).setFlipX(leftward).setDepth(y);
    this.tweens.add({
      targets: img, x: leftward ? -60 : GAME_W + 60, duration: (GAME_W + 120) / rand(140, 220) * 1000,
      onComplete: () => img.destroy(),
    });
  }

  // ---------- Tür ----------
  showHouseMarker(h) {
    const m = this.add.container(h.cx, 112).setDepth(600);
    const bubble = UI.img(this, 0, 0, 'bubble');
    const icon = UI.img(this, 0, -8, 'ic_door', 0.8);
    m.add([bubble, icon]);
    const bar = UI.bar(this, -14, 8, 28, 5, m);
    h.marker = m;
    h.markerBar = bar;
    h.markerTween = this.tweens.add({ targets: m, y: m.y - 5, duration: 450, yoyo: true, repeat: -1 });
    h.glow.setFillStyle(0xffd166, 0.55);
    h.glowTween = this.tweens.add({ targets: h.glow, alpha: 0.2, duration: 400, yoyo: true, repeat: -1 });
  }

  clearHouseMarker(h) {
    if (h.markerTween) h.markerTween.stop();
    if (h.glowTween) h.glowTween.stop();
    if (h.marker) h.marker.destroy();
    h.marker = null;
    h.job = null;
    h.glow.setFillStyle(0xffd166, 0).setAlpha(1);
  }

  useHouse(i) {
    const h = this.houses.find((x) => x.idx === i);
    if (!h) return;
    if (!h.job) return this.toast(`Haus Nr. ${h.num} braucht gerade nichts.`);
    if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
    const o = h.job;
    this.openMini('DoorInstall', o, { houseNum: h.num }, (res) => {
      const ratio = o.patience / o.patienceMax;
      const amount = Math.round(CFG.pay.door * (0.7 + 0.3 * res.quality) + CFG.pay.door * 0.3 * ratio);
      this.completeOrder(o, amount, h.cx, 120);
      this.clearHouseMarker(h);
      if (!h.newDoor) {
        h.newDoor = this.add.graphics().setDepth(4);
        h.newDoor.fillStyle(0xc8874a, 1); h.newDoor.fillRoundedRect(h.cx - 15, 144, 30, 50, 2);
        h.newDoor.fillStyle(0xe0a96d, 1); h.newDoor.fillRoundedRect(h.cx - 11, 148, 22, 18, 2); h.newDoor.fillRoundedRect(h.cx - 11, 170, 22, 20, 2);
        h.newDoor.fillStyle(0xffd34d, 1); h.newDoor.fillCircle(h.cx + 9, 170, 2);
        h.newDoor.lineStyle(1, 0x3b2b22, 1); h.newDoor.strokeRoundedRect(h.cx - 15, 144, 30, 50, 2);
      }
      UI.floatText(this, h.cx, 150, 'Neue Tür!', '#ffffff', 14);
    });
  }

  // ---------- Mietparkplätze ----------
  refreshPark(i) {
    const o = this.parkObjs[i];
    const p = this.sv.parking[i];
    if (o.sign) { o.sign.destroy(); o.sign = null; }
    o.trash.forEach((t) => t.destroy()); o.trash = [];
    if (o.marker) { o.marker.destroy(); o.marker = null; }
    if (!p) {
      if (o.car) { o.car.destroy(); o.car = null; }
      o.sign = UI.img(this, o.sp.cx, o.sp.base + 2, 'park_sign', 0.9).setOrigin(0.5, 1).setDepth(o.sp.base + 2);
      return;
    }
    if (!o.car) o.car = UI.img(this, o.sp.cx, o.sp.base, 'ccar' + p.car).setOrigin(0.5, 0.93).setFlipX(!!p.flip).setDepth(o.sp.base);
    if (p.dirty) {
      ['oel', 'dose', 'papier', 'laub', 'becher', 'laub', 'papier'].forEach((k) => {
        o.trash.push(UI.img(this, o.sp.cx + rand(-42, 42), rand(243, 257), 'trash_' + k, 0.8)
          .setAngle(rand(-30, 30)).setDepth(k === 'oel' ? 1 : o.sp.base + 1));
      });
      const m = this.add.container(o.sp.cx, 196).setDepth(700);
      m.add([UI.img(this, 0, 0, 'bubble'), UI.img(this, 0, -4, 'ic_broom', 0.95)]);
      this.tweens.add({ targets: m, y: 190, duration: 450, yoyo: true, repeat: -1 });
      o.marker = m;
    } else if (this.day - p.cleanDay >= p.every - 1) {
      // bald dreckig: erste Blätter
      for (let n = 0; n < 2; n++) o.trash.push(UI.img(this, o.sp.cx + rand(-40, 40), rand(245, 257), 'trash_laub', 0.7).setDepth(o.sp.base + 1));
    }
  }

  // Wegfindung & Hindernisse neu berechnen (parkierte Autos sind im Weg)
  rebuildGrid() {
    const extra = [];
    this.sv.parking.forEach((p, i) => { if (p) extra.push([L.parkSpots[i].cx - 44, 236, 88, 16]); });
    this.grid = new PathGrid(BLOCKERS.concat(extra));
    (this.parkWalls || []).forEach((w) => w.destroy());
    if (this.parkCollider) this.parkCollider.destroy();
    this.parkWalls = extra.map(([x, y, w, h]) => {
      const r = this.add.rectangle(x + w / 2, y + h / 2, w, h).setVisible(false);
      this.physics.add.existing(r, true);
      return r;
    });
    this.parkCollider = this.physics.add.collider(this.feet, this.parkWalls);
  }

  usePark(i) {
    const p = this.sv.parking[i];
    if (!p) {
      if (this.sv.money < CFG.parkPrice) return this.toast(`Ein Parkplatz kostet ${fmtMoney(CFG.parkPrice)} – noch zu wenig Geld.`);
      this.scene.pause();
      this.scene.launch('Confirm', {
        title: 'Parkplatz kaufen?',
        icon: 'park_sign',
        text: `Preis: ${fmtMoney(CFG.parkPrice)}\nMiete: ${fmtMoney(CFG.parkRent)} pro Tag\n\nAchtung: Alle paar Tage muss Ivan den\nPlatz putzen – sonst gibt es keine Miete.`,
        yes: 'Kaufen', no: 'Lieber nicht',
        onYes: () => this.buyPark(i),
      });
      return;
    }
    if (p.dirty) {
      if (this.carry) return this.toast('Hände voll! Zuerst die Pizza abgeben.');
      this.openMini('CleanSpot', null, { carIdx: p.car }, () => {
        p.dirty = false;
        p.cleanDay = this.day;
        this.stats.cleaned++;
        p.every = randInt(CFG.parkCleanEvery[0], CFG.parkCleanEvery[1]);
        Save.save();
        this.refreshPark(i);
        UI.floatText(this, L.parkSpots[i].cx, 205, 'Blitzblank!', '#ffffff', 16);
        this.toast('Parkplatz sauber – die Miete läuft wieder!');
      });
      return;
    }
    const left = Math.max(1, p.cleanDay + p.every - this.day);
    this.toast(`Vermietet und sauber (${fmtMoney(CFG.parkRent)}/Tag). Putzen in ca. ${left} Tag${left > 1 ? 'en' : ''}.`);
  }

  buyPark(i) {
    if (this.sv.money < CFG.parkPrice) return;
    this.sv.money -= CFG.parkPrice;
    this.sv.parking[i] = {
      cleanDay: this.day,
      every: randInt(CFG.parkCleanEvery[0], CFG.parkCleanEvery[1]),
      dirty: false,
      car: randInt(0, CUSTOMER_CAR_COLORS.length - 1),
      flip: Math.random() < 0.5,
    };
    Save.save();
    Sfx.cash(this);
    this.refreshPark(i);
    const car = this.parkObjs[i].car;
    const tx = car.x;
    car.x = tx + (car.flipX ? 260 : -260);
    car.setAlpha(0);
    this.tweens.add({ targets: car, x: tx, alpha: 1, duration: 1100, ease: 'Cubic.easeOut' });
    this.rebuildGrid();
    UI.floatText(this, L.parkSpots[i].cx, 205, '-' + fmtMoney(CFG.parkPrice), '#ff8a80', 16);
    this.toast(`Parkplatz gekauft! Ein Mieter parkt schon ein – ${fmtMoney(CFG.parkRent)} pro Tag.`);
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
      this.completeOrder(l.order, res.amount, L.laptop.cx, L.laptop.base - 70);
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
    const mt = fmtMoney(this.sv.money);
    if (mt !== this.hudMoney.text) {
      this.hudMoney.setText(mt).setFontSize(16);
      for (let fs = 15; this.hudMoney.width > 80 && fs >= 11; fs--) this.hudMoney.setFontSize(fs);
      this.hudMoney.setY(23 - this.hudMoney.height / 2);
    }
    const nm = this.messages.length;
    this.hudMsg.setText(String(nm));
    this.hudMsgBadge.setVisible(nm > 0); this.hudMsg.setVisible(nm > 0);
    this.laptopAlert.setVisible(nm > 0 || this.unlisted.length > 0);
    this.hudBox.setText(String(this.unlisted.length));
    this.boxText.setText(this.unlisted.length ? String(this.unlisted.length) : '').setVisible(this.unlisted.length > 0);
    this.boxImg.setVisible(this.unlisted.length > 0);
    const act = !this.carry ? 'free' : this.carry.type === 'raw' && !this.ovenCanTake() ? 'rawfull' : this.carry.type;
    if (act !== this.actState) {
      this.actState = act;
      const b = this.actBtn;
      if (this.actPulse) { this.actPulse.stop(); this.actPulse = null; b.setScale(1); }
      if (act === 'free') { b.setColor(0x2c3240).setLabel('Hände frei'); b.label.setColor('#b0bec5'); }
      else if (act === 'raw') { b.setColor(0xf4a261).setLabel('In den Ofen ›'); b.label.setColor('#1d1d1d'); }
      else if (act === 'rawfull') { b.setColor(0xffd166).setLabel('Ablegen ›'); b.label.setColor('#1d1d1d'); }
      else {
        b.setColor(0x66bb6a).setLabel('Abgeben ›'); b.label.setColor('#1d1d1d');
        this.actPulse = this.tweens.add({ targets: b, scale: 1.08, duration: 380, yoyo: true, repeat: -1 });
      }
    }
    // Abendstimmung ab 15:30
    this.evening.fillAlpha = clamp((minutes - 15.5 * 60) / 150, 0, 1) * 0.16;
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
        const interval = Math.max(CFG.spawnMin, CFG.spawnStart - (this.day - 1) * CFG.spawnFasterPerDay);
        this.spawnIn = interval * rand(0.75, 1.25);
        if (this.queue.length < L.queueX.length) this.spawnCustomer();
      }
      const v = this.regularVisits[0];
      if (v && this.elapsed >= v.at && this.queue.length < L.queueX.length
        && !this.people.some((o) => o.regKey === v.key && !o.leaving)) {
        this.regularVisits.shift();
        this.spawnCustomer({ regular: v.key });
      }
    }

    this.updateIvan(dt);
    this.updateCustomers(dt);
    this.updatePatience(dt);
    this.updateOven(dt);
    this.updateListings(dt);
    this.updateTraffic(dt);
    this.updateLabels(dt);
    this.updateTasks();
    this.updateHUD();
  }

  endDay() {
    this.ended = true;
    this.feet.body.setVelocity(0);
    this.physics.pause();
    let late = 0;
    this.listings.forEach((l) => { late += Math.round(Math.min(l.price, l.value) * 0.6); });
    const open = this.orders.filter((o) => !['done', 'cancelled', 'listed'].includes(o.state)).length;
    this.stats.lateSales = late;
    if (late) this.earn(late);
    this.stats.open = open;
    // Parkplatz-Miete (nur für saubere Plätze)
    let rent = 0, dirtyN = 0, owned = 0;
    this.sv.parking.forEach((p) => { if (!p) return; owned++; if (p.dirty) dirtyN++; else rent += CFG.parkRent; });
    if (rent) this.earn(rent);
    this.stats.parkRent = rent; this.stats.parkDirty = dirtyN; this.stats.parkOwned = owned;
    this.finishTasks();

    const sv = this.sv;
    sv.bestDay = Math.max(sv.bestDay, this.stats.earned);
    const finishedDay = this.day;
    sv.day += 1;
    Save.save();

    const shade = this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b1020, 0).setOrigin(0).setDepth(20000);
    this.tweens.add({ targets: shade, fillAlpha: 0.6, duration: 900 });
    UI.text(this, GAME_W / 2, GAME_H / 2, 'Feierabend!', 48, '#ffd166', { fontStyle: 'bold', stroke: '#1f2430', strokeThickness: 8 })
      .setOrigin(0.5).setDepth(20001);
    Sfx.done(this);
    this.time.delayedCall(1600, () => this.scene.start('Summary', { day: finishedDay, stats: this.stats }));
  }

  // ============================================================
  //  Tagesaufgaben
  // ============================================================
  setupTasks() {
    const ok = DAILY_TASKS.filter((t) => !t.cond || t.cond(this));
    const chosen = [];
    // Am ersten Tag ist «keine Pizza anbrennen» immer dabei
    if (this.day === 1) chosen.push(ok.find((t) => t.key === 'noBurn'));
    for (const t of shuffle(ok)) {
      if (chosen.length >= 3) break;
      if (chosen.includes(t) || (t.group && chosen.some((c) => c.group === t.group))) continue;
      if (t.kind === 'clean' && chosen.some((c) => c.kind === 'clean')) continue;
      chosen.push(t);
    }
    chosen.sort((a, b) => a.level - b.level);   // leicht zuerst, schwer zuletzt
    this.tasks = chosen.map((def) => ({ def, n: def.n(this.day, this), val: 0, state: 'open' }));
  }

  updateTasks() {
    for (const tk of this.tasks) {
      if (tk.state === 'done' || tk.state === 'failed') continue;
      tk.val = Math.min(tk.n, Math.max(0, tk.def.prog(this.stats)));
      if (tk.def.kind === 'clean') {
        if (tk.def.fail(this.stats)) this.taskFailed(tk, tk.def.failText);
        else tk.state = tk.val >= tk.n ? 'holding' : 'open';
      } else if (tk.val >= tk.n) this.taskDone(tk);
    }
    this.refreshTaskDots();
  }

  taskDone(tk, quiet) {
    tk.state = 'done';
    const reward = tk.def.reward;
    this.stats.taskBonus += reward;
    this.stats.tasksDone++;
    this.earn(reward);
    if (quiet) return;
    Sfx.done(this);
    this.time.delayedCall(250, () => Sfx.cash(this));
    this.taskBanner(tk.def.level === 3 ? 'Schwere Aufgabe geschafft!' : 'Tagesaufgabe geschafft!', taskText(tk), '+' + fmtMoney(reward));
    UI.floatText(this, this.feet.x, this.feet.y - 80, '+' + fmtMoney(reward), '#ffe066', 20);
  }

  taskFailed(tk, why) {
    tk.state = 'failed';
    if (!this.ended) this.toast(`Tagesaufgabe verpasst – ${why || taskText(tk)}.`);
  }

  // Feierabend: «clean»-Aufgaben abrechnen, nicht erreichte Ziele als verpasst markieren
  finishTasks() {
    this.updateTasks();
    for (const tk of this.tasks) {
      if (tk.state === 'holding') this.taskDone(tk, true);
      else if (tk.state === 'open') tk.state = 'failed';
    }
    this.refreshTaskDots();
    this.stats.tasks = this.tasks.map((tk) => ({ text: taskText(tk), state: tk.state }));
  }

  refreshTaskDots() {
    if (!this.hudTaskDots) return;
    const key = this.tasks.map((t) => t.state + t.val).join('|');
    if (key === this.taskDotKey) return;
    const before = this.taskDotKey;
    this.taskDotKey = key;
    const g = this.hudTaskDots;
    g.clear();
    this.tasks.forEach((tk, i) => UI.taskDot(g, 26 + i * 19, 0, 7.5, tk));
    if (before && this.tasks.some((t) => t.state === 'done' && !before.includes(t.state))) {
      this.tweens.add({ targets: this.hudTaskBtn, scale: 1.12, duration: 160, yoyo: true, repeat: 2 });
    }
  }

  taskBanner(title, sub, reward) {
    if (this.banner) this.banner.destroy();
    const c = this.add.container(GAME_W / 2, 140).setDepth(9600);
    const st = UI.text(this, -158, 2, sub, 13, '#5d4037', { fontStyle: '500', wordWrap: { width: 230 } });
    const h = Math.max(66, 36 + st.height + 10);
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.3).fillRoundedRect(-212, -30, 428, h, 16);
    g.fillStyle(0xffd166, 1).fillRoundedRect(-214, -34, 428, h, 16);
    g.fillStyle(0xffffff, 0.35).fillRoundedRect(-206, -30, 412, 8, 4);
    g.lineStyle(3, 0x3b2b22, 0.9).strokeRoundedRect(-214, -34, 428, h, 16);
    c.add(g);
    c.add(UI.img(this, -184, -34 + h / 2, 'ic_star', 1.1));
    c.add(UI.text(this, -158, -26, title, 20, '#3b2b22', { fontStyle: '700' }));
    c.add(st);
    c.add(UI.text(this, 200, -34 + h / 2, reward, 22, '#2e7d32', { fontStyle: '700', stroke: '#ffffff', strokeThickness: 4 }).setOrigin(1, 0.5));
    c.setScale(0.3).setAlpha(0);
    this.tweens.add({ targets: c, scale: 1, alpha: 1, duration: 320, ease: 'Back.easeOut' });
    this.tweens.add({ targets: c, alpha: 0, y: 124, delay: 2900, duration: 500, onComplete: () => c.destroy() });
    for (let k = 0; k < 12; k++) {
      const sp = UI.img(this, GAME_W / 2 + rand(-210, 210), 140 + rand(-30, 30), 'sparkle', rand(0.7, 1.3)).setDepth(9601).setAlpha(0);
      this.tweens.add({ targets: sp, alpha: 1, angle: 180, y: sp.y - rand(10, 30), duration: 500, delay: 150 + k * 70, yoyo: true, onComplete: () => sp.destroy() });
    }
    this.banner = c;
  }

  openTasks() {
    if (this.busy || this.ended) return;
    this.scene.pause();
    this.scene.launch('Tasks', { intro: false });
  }

  openPause() {
    if (this.busy || this.ended) return;
    this.scene.pause();
    this.scene.launch('Pause');
  }
}
