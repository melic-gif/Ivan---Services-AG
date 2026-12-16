// ============================================================
//  Minispiele – sie liegen ÜBER dem Spiel. Das Spiel läuft weiter
//  (Ofen backt weiter, Kunden werden ungeduldig)!
// ============================================================

// Detaillierte Bilder für die Minispiele (einmal gezeichnet, dann wiederverwendet)
const MiniArt = {
  doorWall(ctx, wallCol) {
    Art.rr(ctx, 0, 0, 600, 326, 10, wallCol);
    ctx.save(); Art.rrPath(ctx, 0, 0, 600, 326, 10); ctx.clip();
    Art.grain(ctx, 0, 0, 600, 326, 9000, 0.05, 1.3, 21);
    // Steinfugen
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let y = 14, r = 0; y < 300; y += 22, r++) for (let x = 10 + (r % 2) * 20; x < 590; x += 40) ctx.fillRect(x, y, 36, 2);
    // Sockel
    const sg = ctx.createLinearGradient(0, 298, 0, 326);
    sg.addColorStop(0, '#cfcac2'); sg.addColorStop(1, '#a9a49c');
    ctx.fillStyle = sg; ctx.fillRect(0, 298, 600, 28);
    ctx.fillStyle = 'rgba(255,255,255,0.5)'; ctx.fillRect(0, 298, 600, 1.5);
    Art.grain(ctx, 0, 298, 600, 28, 1500, 0.08, 1.2, 4);
    ctx.restore();
    // Türrahmen aus Stein mit Nische
    const fx = 300, fy = 160;
    Art.softShadow(ctx, fx + 6, fy + 10, 130, 160, 0.2);
    Art.rr(ctx, fx - 100, fy - 140, 200, 280, 4, '#e7ddca', '#8d7f6a', 1.5);
    Art.grain(ctx, fx - 100, fy - 140, 200, 280, 2500, 0.05, 1.2, 8);
    const ng = ctx.createLinearGradient(fx - 84, 0, fx + 84, 0);
    ng.addColorStop(0, '#141414'); ng.addColorStop(0.5, '#2e2e2e'); ng.addColorStop(1, '#1b1b1b');
    ctx.fillStyle = ng; ctx.fillRect(fx - 80, fy - 128, 160, 268);
    ctx.lineWidth = 10; ctx.strokeStyle = '#fafafa'; ctx.strokeRect(fx - 84, fy - 132, 168, 276);
    ctx.lineWidth = 1.5; ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.strokeRect(fx - 79, fy - 127, 158, 266);
    // Innenschatten der Nische
    ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(fx - 79, fy - 127, 158, 8); ctx.fillRect(fx - 79, fy - 127, 8, 266);
    // Lampe und Hausnummer-Schild
    Art.rr(ctx, fx + 120, fy - 60, 18, 26, 4, '#37474f', '#1d1d1d', 1);
    Art.ell(ctx, fx + 129, fy - 46, 5.5, 7, '#ffe08a');
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const lg = ctx.createRadialGradient(fx + 129, fy - 46, 0, fx + 129, fy - 46, 60);
    lg.addColorStop(0, 'rgba(255,220,130,0.35)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = lg; ctx.fillRect(fx + 69, fy - 106, 120, 120); ctx.restore();
  },

  bigDoor(ctx, color) {
    const w = 144, h = 252;
    Art.rr(ctx, 0, 0, w, h, 3, color, '#3b2b22', 2);
    // Holzmaserung
    ctx.save(); Art.rrPath(ctx, 0, 0, w, h, 3); ctx.clip();
    ctx.strokeStyle = 'rgba(40,20,5,0.18)'; ctx.lineWidth = 0.8;
    for (let x = 6; x < w; x += 7) {
      ctx.beginPath(); ctx.moveTo(x, 0);
      for (let y = 0; y < h; y += 10) ctx.lineTo(x + Math.sin(y * 0.05 + x) * 1.6, y);
      ctx.stroke();
    }
    Art.grain(ctx, 0, 0, w, h, 1500, 0.05, 1, 3);
    ctx.restore();
    // Füllungen mit Fase (oben hell, unten dunkel)
    [[16, 16, 112, 96], [16, 130, 112, 106]].forEach(([x, y, pw, ph]) => {
      ctx.fillStyle = 'rgba(0,0,0,0.28)'; ctx.fillRect(x, y, pw, 4); ctx.fillRect(x, y, 4, ph);
      ctx.fillStyle = 'rgba(255,255,255,0.2)'; ctx.fillRect(x, y + ph - 4, pw, 4); ctx.fillRect(x + pw - 4, y, 4, ph);
      Art.rr(ctx, x + 8, y + 8, pw - 16, ph - 16, 3, Art.shade(color, 0.12), 'rgba(0,0,0,0.35)', 1);
    });
    // Klinke aus Messing
    Art.rr(ctx, 112, 116, 14, 30, 4, '#c9a227', '#5d4a10', 1);
    Art.ell(ctx, 124, 126, 9, 5, '#ffd34d', '#5d4a10', 1);
    Art.ell(ctx, 121, 124, 3, 1.6, '#fff6c8');
    Art.ell(ctx, 119, 140, 2.2, 3, '#3b2b22');
  },

  pizzaBoard(ctx) {
    // Holzbrett mit Griffloch
    Art.softShadow(ctx, 150, 158, 150, 150, 0.25);
    Art.rr(ctx, 0, 0, 284, 296, 22, '#b07a45', '#3b2b22', 3);
    ctx.save(); Art.rrPath(ctx, 0, 0, 284, 296, 22); ctx.clip();
    ctx.strokeStyle = 'rgba(70,35,10,0.22)'; ctx.lineWidth = 1;
    for (let y = 8; y < 296; y += 9) {
      ctx.beginPath(); ctx.moveTo(0, y);
      for (let x = 0; x < 284; x += 10) ctx.lineTo(x, y + Math.sin(x * 0.04 + y * 0.3) * 2.2);
      ctx.stroke();
    }
    Art.grain(ctx, 0, 0, 284, 296, 3000, 0.06, 1.2, 9);
    ctx.restore();
    Art.rr(ctx, 6, 4, 272, 286, 20, null, 'rgba(255,255,255,0.25)', 2);
    // Pizza: Rand, Teig, Tomatensauce
    const px = 142, py = 147;
    Art.softShadow(ctx, px + 5, py + 8, 126, 126, 0.35);
    Art.ell(ctx, px, py, 122, 122, '#d9a05b', '#8a5a2b', 1.5);
    ctx.fillStyle = 'rgba(120,60,20,0.25)';
    for (let i = 0; i < 60; i++) { const a = i * 0.41, r = 112 + (i % 5) * 2; ctx.beginPath(); ctx.arc(px + Math.cos(a) * r, py + Math.sin(a) * r, 1.6 + (i % 3), 0, Math.PI * 2); ctx.fill(); }
    Art.ell(ctx, px, py, 108, 108, '#ecc386');
    const sg = ctx.createRadialGradient(px - 30, py - 35, 10, px, py, 102);
    sg.addColorStop(0, '#f05a3a'); sg.addColorStop(0.7, '#d9442b'); sg.addColorStop(1, '#b8331f');
    ctx.fillStyle = sg; ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2 + 0.01; a += 0.1) {
      const r = 99 + Math.sin(a * 7) * 2.5 + Math.sin(a * 3) * 1.5;
      if (a === 0) ctx.moveTo(px + Math.cos(a) * r, py + Math.sin(a) * r); else ctx.lineTo(px + Math.cos(a) * r, py + Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.beginPath(); ctx.ellipse(px - 38, py - 42, 34, 16, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(90,140,40,0.55)';
    for (let i = 0; i < 26; i++) { const a = i * 2.39, r = 20 + (i * 13) % 70; ctx.fillRect(px + Math.cos(a) * r, py + Math.sin(a) * r, 2, 1.4); }
  },
};

class MiniScene extends Phaser.Scene {
  init(data) {
    this.params = data;
    this.closed = false;
  }

  buildFrame(title, step) {
    UI.cam(this);
    // Abdunkeln (HUD oben bleibt sichtbar), blockiert Klicks aufs Spiel
    this.add.rectangle(0, 46, GAME_W, GAME_H - 46, 0x000000, 0.5).setOrigin(0).setInteractive();
    UI.panel(this, 150, 56, 660, 474, 0xfdf6e3);
    // Kopfzeile mit Titel, Hinweis und Schliessen-Knopf
    const hb = this.add.graphics();
    hb.fillStyle(0xf4a261, 1).fillRoundedRect(151.5, 57.5, 657, 40, { tl: 17, tr: 17, bl: 0, br: 0 });
    hb.fillStyle(0xffffff, 0.25).fillRoundedRect(162, 62, 636, 6, 3);
    hb.lineStyle(2, 0x3b2b22, 0.35).lineBetween(152, 98, 808, 98);
    this.titleText = UI.text(this, 174, 78, title, 21, '#3b2b22', { fontStyle: '700' }).setOrigin(0, 0.5);
    this.stepText = UI.text(this, 176, 106, step, 15, '#5d4037', { fontStyle: '500' });
    UI.button(this, 784, 78, 34, 30, 'X', () => this.cancel(), { color: 0xe57373, size: 15 });
    const warn = UI.text(this, 756, 78, 'Die Zeit läuft weiter!', 12, '#3b2b22', { fontStyle: '700' }).setOrigin(1, 0.5);
    if (this.titleText.x + this.titleText.width > warn.x - warn.width - 10) warn.setVisible(false);
    this.fbText = UI.text(this, 480, 150, '', 22, '#2e7d32', { fontStyle: 'bold', stroke: '#ffffff', strokeThickness: 5 })
      .setOrigin(0.5).setDepth(100).setAlpha(0);
    this.input.keyboard.on('keydown-ESC', () => this.cancel());
  }

  setStep(s) { this.stepText.setText(s); }

  feedback(text, color = '#2e7d32', y = 150, x = 480) {
    this.fbText.setText(text).setColor(color).setPosition(x, y).setAlpha(1).setScale(1);
    if (this.fbTween) this.fbTween.stop();
    this.fbTween = this.tweens.add({ targets: this.fbText, alpha: 0, delay: 900, duration: 400 });
  }

  shake(obj) {
    const x = obj.x;
    this.tweens.add({ targets: obj, x: x + 8, duration: 50, yoyo: true, repeat: 3, onComplete: () => { obj.x = x; } });
  }

  finish(res) {
    if (this.closed) return;
    this.closed = true;
    this.params.onDone(res);
    this.scene.stop();
  }

  cancel() {
    if (this.closed) return;
    this.closed = true;
    this.params.onCancel();
    this.scene.stop();
  }
}

// ------------------------------------------------------------
//  Pizza belegen
// ------------------------------------------------------------
class PizzaPrepScene extends MiniScene {
  constructor() { super('PizzaPrep'); }

  create() {
    this.buildFrame('Pizza belegen', 'Tippe die bestellten Zutaten an.');
    this.need = this.params.toppings;
    this.doneSet = new Set();
    this.mistakes = 0;
    this.finished = false;

    const px = 320, py = 315;
    this.pc = { x: px, y: py };
    if (!this.textures.exists('mg_pizzaboard')) {
      const { c, ctx } = Art.canvas(290, 302);
      ctx.translate(3, 3);
      MiniArt.pizzaBoard(ctx);
      Art.addTex(this, 'mg_pizzaboard', c);
    }
    UI.img(this, 175, 165, 'mg_pizzaboard').setOrigin(0);

    UI.text(this, 490, 140, 'Bestellung:', 17, '#1d1d1d', { fontStyle: 'bold' });
    this.needTexts = this.need.map((t, i) => UI.text(this, 500, 166 + i * 24, '•  ' + t.name, 17, '#444444'));

    this.btns = {};
    TOPPINGS.forEach((t, i) => {
      const col = i % 2, row = Math.floor(i / 2);
      const b = UI.button(this, 560 + col * 150, 270 + row * 62, 138, 50, t.name, () => this.tap(t, b),
        { color: 0xffffff, size: 16, icon: 'top_' + t.key, iconX: -46, iconScale: 1.0 });
      b.label.setX(12);
      this.btns[t.key] = b;
    });

    this.input.keyboard.on('keydown', (e) => {
      const n = parseInt(e.key, 10);
      if (n >= 1 && n <= TOPPINGS.length) this.tap(TOPPINGS[n - 1], this.btns[TOPPINGS[n - 1].key]);
    });
  }

  tap(t, btn) {
    if (this.finished) return;
    const idx = this.need.findIndex((n) => n.key === t.key);
    if (idx < 0) {
      this.mistakes++;
      Sfx.bad(this);
      this.shake(btn);
      this.feedback('Falsch! Das wurde nicht bestellt.', '#c62828', 456, 635);
      return;
    }
    if (this.doneSet.has(t.key)) { this.feedback('Ist schon drauf!', '#8d6e63', 456, 635); return; }
    this.doneSet.add(t.key);
    Sfx.ok(this);
    for (let i = 0; i < 8; i++) {
      const a = rand(0, Math.PI * 2), r = rand(12, 86);
      const img = this.add.image(this.pc.x + Math.cos(a) * r, this.pc.y + Math.sin(a) * r, 'top_' + t.key)
        .setAngle(rand(0, 360)).setScale(0);
      this.tweens.add({ targets: img, scale: 1.4, duration: 180, delay: i * 25, ease: 'Back.easeOut' });
    }
    this.needTexts[idx].setText('✓  ' + t.name).setColor('#2e7d32');
    if (this.doneSet.size === this.need.length) {
      this.finished = true;
      Sfx.done(this);
      this.feedback('Perfekt! Ab in den Ofen!', '#2e7d32', 456, 635);
      this.time.delayedCall(700, () => this.finish({ quality: clamp(1 - this.mistakes * 0.25, 0, 1) }));
    }
  }
}

// ------------------------------------------------------------
//  Auto reparieren
// ------------------------------------------------------------
const CAR_SYMPTOMS = {
  reifen: ['Das Auto zieht immer nach links.', 'Beim Fahren macht es flapp-flapp-flapp.'],
  batterie: ['Der Motor springt nicht an, nur klick-klick.', 'Nicht mal das Licht geht noch an.'],
  oel: ['Die rote Öl-Lampe leuchtet.', 'Der Motor quietscht und wird ganz heiss.'],
};

class CarRepairScene extends MiniScene {
  constructor() { super('CarRepair'); }

  create() {
    this.buildFrame('Auto reparieren', 'Schritt 1/3: Was ist kaputt? Tippe das Teil an.');
    this.problem = this.params.problem;
    this.mistakes = 0;
    this.step = 1;

    // Kundenaussage
    UI.text(this, 480, 146, 'Kunde: «' + pick(CAR_SYMPTOMS[this.problem.key]) + '»', 17, '#1d1d1d', {
      fontStyle: 'bold italic', backgroundColor: '#ffffff', padding: { x: 10, y: 6 },
    }).setOrigin(0.5);

    // Grosses Auto (Seitenansicht)
    const key = 'bigcar_' + this.params.carIdx;
    if (!this.textures.exists(key)) {
      const { c, ctx } = Art.canvas(92, 44, 8);
      Art.drawCar(ctx, CUSTOMER_CAR_STYLES[this.params.carIdx % CUSTOMER_CAR_STYLES.length], CUSTOMER_CAR_COLORS[this.params.carIdx], 84);
      Art.addTex(this, key, c);
    }
    const g = this.add.graphics();
    g.fillStyle(0xcfd8dc, 1); g.fillRoundedRect(178, 364, 604, 34, 8);
    g.fillStyle(0x607d8b, 1); g.fillRoundedRect(250, 384, 460, 10, 3);
    this.add.image(480, 300, key).setScale(0.5);
    const U = (ux, uy) => ({ x: 296 + ux * 4, y: 212 + uy * 4 });

    // Teile zum Antippen
    const parts = [
      { key: 'reifen', name: 'Reifen', ...U(71.2, 34.2), lx: 0, ly: 36 },
      { key: 'oel', name: 'Motor', ...U(77, 21), lx: 0, ly: -36 },
      { key: 'batterie', name: 'Batterie', ...U(88, 31), lx: 1, ly: 0 },
      { key: 'auspuff', name: 'Auspuff', ...U(2, 35), lx: 0, ly: 36 },
    ];
    this.hotspots = parts.map((p) => {
      const c = this.add.container(p.x, p.y);
      const ring = this.add.circle(0, 0, 18, 0xffffff, 0.35).setStrokeStyle(3, 0x1d1d1d);
      const lbl = UI.pill(this, 0, p.ly, p.name, 12, '#1d1d1d', 0xffffff, 0x1d1d1d);
      if (p.lx) lbl.setX(26 + lbl.list[1].width / 2 + 14);   // Label rechts neben dem Kreis
      c.add([ring, lbl]);
      c.setSize(56, 56).setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => this.tapPart(p, c));
      this.tweens.add({ targets: ring, scale: 1.12, duration: 600, yoyo: true, repeat: -1 });
      return c;
    });

    this.input.keyboard.on('keydown-SPACE', () => { if (this.step === 3) this.tighten(); });
  }

  tapPart(p, c) {
    if (this.step !== 1) return;
    if (p.key !== this.problem.key) {
      this.mistakes++;
      Sfx.bad(this);
      this.shake(c);
      this.feedback(p.name + ' ist in Ordnung.', '#c62828', 192);
      return;
    }
    Sfx.ok(this);
    this.feedback('Gefunden: ' + this.problem.name + '!', '#2e7d32', 192);
    this.hotspots.forEach((h) => h.destroy());
    this.step = 2;
    this.setStep('Schritt 2/3: Welches Werkzeug brauchst du?');
    this.toolBtns = CAR_TOOLS.map((t, i) => UI.button(this, 300 + i * 180, 450, 160, 52, t, () => this.pickTool(t, this.toolBtns[i]), { color: 0x90caf9 }));
  }

  pickTool(t, btn) {
    if (this.step !== 2) return;
    if (t !== this.problem.tool) {
      this.mistakes++;
      Sfx.bad(this);
      this.shake(btn);
      this.feedback('Das hilft hier nicht!', '#c62828', 192);
      return;
    }
    Sfx.ok(this);
    this.toolBtns.forEach((b) => b.destroy());
    this.startScrews();
  }

  startScrews() {
    this.step = 3;
    this.screwsDone = 0;
    this.setStep('Schritt 3/3: Schrauben anziehen – tippe im grünen Bereich!');
    this.barX = 280; this.barW = 400; this.barY = 430;
    this.add.rectangle(this.barX, this.barY, this.barW, 26, 0xe57373).setOrigin(0, 0.5).setStrokeStyle(2, 0x1d1d1d);
    this.zone = this.add.rectangle(0, this.barY, 84, 26, 0x66bb6a).setOrigin(0, 0.5);
    this.placeZone();
    this.needle = this.add.rectangle(this.barX, this.barY, 6, 40, 0x1d1d1d);
    this.needleV = 270 + Math.min(this.params.day, 15) * 10;
    this.screwIcons = [0, 1, 2].map((i) => this.add.circle(700 + i * 30, this.barY, 10, 0x9e9e9e).setStrokeStyle(2, 0x1d1d1d));
    UI.button(this, 480, 488, 220, 48, 'Anziehen!', () => this.tighten(), { color: 0xffb74d });
  }

  placeZone() { this.zone.x = this.barX + rand(20, this.barW - 104); }

  tighten() {
    if (this.step !== 3) return;
    const nx = this.needle.x;
    if (nx >= this.zone.x && nx <= this.zone.x + this.zone.width) {
      this.screwIcons[this.screwsDone].setFillStyle(0x66bb6a);
      this.screwsDone++;
      Sfx.ok(this);
      if (this.screwsDone >= 3) {
        this.step = 4;
        Sfx.done(this);
        this.feedback('Repariert!', '#2e7d32', 192);
        this.time.delayedCall(600, () => this.finish({ quality: clamp(1 - this.mistakes * 0.2, 0, 1) }));
        return;
      }
      this.placeZone();
    } else {
      this.mistakes++;
      Sfx.bad(this);
      this.feedback('Zu fest! Schraube gebrochen – nochmal.', '#c62828', 192);
    }
  }

  update(t, delta) {
    if (this.step !== 3) return;
    const dt = delta / 1000;
    this.needle.x += this.needleV * dt;
    if (this.needle.x > this.barX + this.barW) { this.needle.x = this.barX + this.barW; this.needleV *= -1; }
    if (this.needle.x < this.barX) { this.needle.x = this.barX; this.needleV *= -1; }
  }
}

// ------------------------------------------------------------
//  Tür einbauen
// ------------------------------------------------------------
class DoorInstallScene extends MiniScene {
  constructor() { super('DoorInstall'); }

  create() {
    this.buildFrame(`Tür einbauen – Haus Nr. ${this.params.houseNum}`, 'Schritt 1/2: Halte die Tür gerade (Blase in die Mitte).');
    this.step = 1;
    this.time0 = 0;
    this.angle = (Math.random() < 0.5 ? -1 : 1) * rand(5, 9);
    this.drift = rand(-4, 4);
    this.dir = 0;
    this.holdT = 0;

    // Hauswand und Türrahmen
    const fx = 480, fy = 336;
    const house = L.buildings[this.params.houseNum - 1];
    const wk = 'mg_wall_' + this.params.houseNum;
    if (!this.textures.exists(wk)) {
      const { c, ctx } = Art.canvas(600, 326);
      MiniArt.doorWall(ctx, house.wall);
      Art.addTex(this, wk, c);
    }
    UI.img(this, 180, 176, wk).setOrigin(0);
    const dk = 'mg_door_' + house.door;
    if (!this.textures.exists(dk)) {
      const { c, ctx } = Art.canvas(150, 258);
      ctx.translate(3, 3);
      MiniArt.bigDoor(ctx, house.door);
      Art.addTex(this, dk, c);
    }

    // Tür (dreht sich um die Mitte)
    this.door = this.add.container(fx, fy + 6);
    this.door.add(UI.img(this, 0, 0, dk));

    // Wasserwaage
    this.lvlX = 480; this.lvlY = 150;
    this.add.rectangle(this.lvlX, this.lvlY, 320, 34, 0xffc107).setStrokeStyle(3, 0x1d1d1d);
    this.add.rectangle(this.lvlX, this.lvlY, 220, 18, 0xc5e1a5).setStrokeStyle(2, 0x33691e);
    this.add.rectangle(this.lvlX - 16, this.lvlY, 2, 18, 0x33691e);
    this.add.rectangle(this.lvlX + 16, this.lvlY, 2, 18, 0x33691e);
    this.bubble = this.add.ellipse(this.lvlX, this.lvlY, 26, 14, 0xffffff).setStrokeStyle(1, 0x33691e);

    // Halte-Fortschritt
    this.holdBar = UI.bar(this, 380, 180, 200, 10);
    this.holdBar.set(0, 0x4caf50);

    // Knöpfe zum Drehen (gedrückt halten)
    this.btnL = UI.button(this, 250, 340, 100, 90, '', () => { this.dir = -1; }, { color: 0x90caf9, icon: 'tri_left' });
    this.btnR = UI.button(this, 710, 340, 100, 90, '', () => { this.dir = 1; }, { color: 0x90caf9, icon: 'tri_right' });
    const stop = () => { this.dir = 0; };
    [this.btnL, this.btnR].forEach((b) => { b.on('pointerup', stop); b.on('pointerout', stop); });
    this.input.on('pointerup', stop);

    this.keys = this.input.keyboard.addKeys('LEFT,RIGHT,A,D');
    this.input.keyboard.on('keydown-SPACE', () => { if (this.step === 2) this.tapNextScrew(); });
  }

  update(t, delta) {
    const dt = Math.min(delta / 1000, 0.1);
    this.time0 += dt;
    if (this.step !== 1) return;

    let dir = this.dir;
    if (this.keys.LEFT.isDown || this.keys.A.isDown) dir = -1;
    if (this.keys.RIGHT.isDown || this.keys.D.isDown) dir = 1;

    this.drift = clamp(this.drift + rand(-26, 26) * dt, -5, 5);
    this.angle = clamp(this.angle + (this.drift + dir * 15) * dt, -15, 15);
    this.door.setAngle(this.angle);
    this.bubble.x = this.lvlX + clamp(this.angle * 12, -100, 100);

    if (Math.abs(this.angle) < 1.9) this.holdT += dt;
    else this.holdT = Math.max(0, this.holdT - dt * 2);
    this.holdBar.set(this.holdT / 1.2, 0x4caf50);

    if (this.holdT >= 1.2) this.startScrews();
  }

  startScrews() {
    this.step = 2;
    Sfx.ok(this);
    this.angle = 0;
    this.door.setAngle(0);
    this.bubble.x = this.lvlX;
    this.btnL.destroy(); this.btnR.destroy();
    this.holdBar.destroy();
    this.feedback('Gerade!', '#2e7d32', 500);
    this.setStep('Schritt 2/2: Scharniere festschrauben – jede Schraube 4x antippen.');
    this.screws = [-80, 0, 80].map((dy) => {
      const c = this.add.container(this.door.x - 58, this.door.y + dy);
      const head = this.add.circle(0, 0, 17, 0xbdbdbd).setStrokeStyle(3, 0x1d1d1d);
      const slot = this.add.rectangle(0, 0, 22, 5, 0x1d1d1d);
      c.add([head, slot]);
      c.setSize(48, 48).setInteractive({ useHandCursor: true });
      c.taps = 0;
      c.head = head; c.slot = slot;
      c.on('pointerdown', () => this.tapScrew(c));
      return c;
    });
  }

  tapScrew(c) {
    if (this.step !== 2 || c.taps >= 4) return;
    c.taps++;
    c.slot.angle += 45;
    Sfx.click(this);
    this.tweens.add({ targets: c, scale: 0.85, duration: 50, yoyo: true });
    if (c.taps >= 4) {
      c.head.setFillStyle(0x66bb6a);
      Sfx.ok(this);
      if (this.screws.every((s) => s.taps >= 4)) {
        this.step = 3;
        Sfx.done(this);
        this.feedback('Die Tür sitzt!', '#2e7d32', 500);
        const q = clamp(1 - (this.time0 - 8) / 20, 0.3, 1);
        this.time.delayedCall(700, () => this.finish({ quality: q }));
      }
    }
  }

  tapNextScrew() {
    const s = this.screws.find((x) => x.taps < 4);
    if (s) this.tapScrew(s);
  }
}

// ------------------------------------------------------------
//  Laptop: Inserieren und mit Käufern verhandeln
// ------------------------------------------------------------
class LaptopScene extends MiniScene {
  constructor() { super('Laptop'); }

  create() {
    const mode = this.params.mode;
    this.buildFrame(mode === 'offer' ? 'Neue Nachricht' : 'Inserieren', '');
    // Bildschirm
    const g = this.add.graphics();
    g.fillStyle(0x37474f, 1); g.fillRoundedRect(186, 128, 588, 392, 14);
    g.fillStyle(0xf5f7fa, 1); g.fillRoundedRect(200, 140, 560, 368, 8);
    g.fillStyle(0xff7043, 1); g.fillRoundedRect(200, 140, 560, 34, { tl: 8, tr: 8, bl: 0, br: 0 });
    UI.text(this, 214, 147, 'Ivans Online-Flohmarkt', 16, '#ffffff', { fontStyle: 'bold' });
    this.layer = this.add.container(0, 0);
    if (mode === 'offer') this.showOffer();
    else this.startPhoto();
  }

  clearLayer() { this.layer.removeAll(true); }

  // ---------- Schritt 1: Foto ----------
  startPhoto() {
    this.item = this.params.item;
    this.setStep('Schritt 1/3: Foto machen – drücke, wenn der Gegenstand in der Mitte ist.');
    this.phase = 'photo';
    this.t = rand(0, 5);
    const vf = this.add.graphics();
    vf.lineStyle(3, 0x1d1d1d, 1); vf.strokeRect(350, 214, 260, 180);
    vf.lineStyle(2, 0xe53935, 1); vf.strokeCircle(480, 304, 26);
    vf.lineBetween(480, 290, 480, 318); vf.lineBetween(466, 304, 494, 304);
    this.itemObj = this.makeItem(480, 304);
    this.layer.add([vf, this.itemObj]);
    this.photoBtn = UI.button(this, 480, 470, 200, 50, 'Foto!', () => this.takePhoto(), { color: 0x81c784 });
    this.layer.add(this.photoBtn);
    this.spaceHandler = () => {
      if (this.phase === 'photo') this.takePhoto();
    };
    this.input.keyboard.on('keydown-SPACE', this.spaceHandler);
  }

  makeItem(x, y) {
    const c = this.add.container(x, y);
    const img = UI.img(this, 0, -6, 'item_' + this.item.key, 1.9);
    const t = UI.text(this, 0, 36, this.item.name, 13, '#1d1d1d', { fontStyle: 'bold', backgroundColor: '#ffffffcc', padding: { x: 4, y: 1 } }).setOrigin(0.5);
    c.add([img, t]);
    return c;
  }

  takePhoto() {
    if (this.phase !== 'photo') return;
    this.phase = 'wait';
    const d = Phaser.Math.Distance.Between(this.itemObj.x, this.itemObj.y, 480, 304);
    this.photoQ = clamp(1 - d / 130, 0, 1);
    const flash = this.add.rectangle(200, 174, 560, 334, 0xffffff, 1).setOrigin(0);
    this.tweens.add({ targets: flash, alpha: 0, duration: 400, onComplete: () => flash.destroy() });
    Sfx.click(this);
    const txt = this.photoQ > 0.75 ? 'Scharfes Foto!' : this.photoQ > 0.4 ? 'Geht so.' : 'Verwackelt…';
    this.feedback(txt, this.photoQ > 0.4 ? '#2e7d32' : '#c62828', 200);
    this.time.delayedCall(800, () => this.startTitle());
  }

  update(t, delta) {
    if (this.phase !== 'photo') return;
    this.t += delta / 1000;
    this.itemObj.x = 480 + Math.sin(this.t * 2.3) * 110;
    this.itemObj.y = 304 + Math.sin(this.t * 1.5 + 1) * 55;
  }

  // ---------- Schritt 2: Titel ----------
  startTitle() {
    this.clearLayer();
    this.phase = 'title';
    this.setStep('Schritt 2/3: Wähle einen guten Titel.');
    const q = [1, 0.5, 0.15];
    const opts = shuffle([0, 1, 2]);
    opts.forEach((idx, i) => {
      const b = UI.button(this, 480, 250 + i * 70, 460, 52, this.item.titles[idx], () => {
        if (this.phase !== 'title') return;
        this.titleQ = q[idx];
        this.phase = 'wait';
        this.feedback(idx === 0 ? 'Super Titel!' : idx === 1 ? 'Okay…' : 'Hmm, eher nicht.', idx === 2 ? '#c62828' : '#2e7d32', 200);
        this.time.delayedCall(600, () => this.startPrice());
      }, { color: 0xffffff, size: 17 });
      this.layer.add(b);
    });
  }

  // ---------- Schritt 3: Preis ----------
  startPrice() {
    this.clearLayer();
    this.phase = 'price';
    this.setStep('Schritt 3/3: Preis festlegen. Zu teuer = niemand kauft.');
    const it = this.item;
    this.price = Math.round((it.min + it.max) / 2);
    const info = UI.text(this, 480, 205, `Ähnliche Inserate: ${it.min}–${it.max} Fr.`, 17, '#555555').setOrigin(0.5);
    const name = UI.text(this, 520, 240, it.name, 20, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0, 0.5);
    this.layer.add(UI.img(this, 490, 240, 'item_' + it.key, 1));
    this.priceText = UI.text(this, 480, 300, fmtMoney(this.price), 40, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5);
    this.layer.add([info, name, this.priceText]);
    const steps = [[-10, 300], [-1, 390], [1, 570], [10, 660]];
    steps.forEach(([d, x]) => {
      const b = UI.button(this, x, 370, 76, 46, (d > 0 ? '+' : '') + d, () => {
        this.price = Math.max(1, this.price + d);
        this.priceText.setText(fmtMoney(this.price));
      }, { color: 0xe0e0e0 });
      this.layer.add(b);
    });
    const go = UI.button(this, 480, 460, 240, 52, 'Inserieren', () => {
      if (this.phase !== 'price') return;
      this.phase = 'done';
      Sfx.done(this);
      this.finish({ photoQ: this.photoQ, titleQ: this.titleQ, price: this.price });
    }, { color: 0x81c784 });
    this.layer.add(go);
  }

  // ---------- Käufer-Nachricht ----------
  showOffer() {
    const m = this.params.message;
    const l = m.listing;
    this.setStep(`${l.item.name} – dein Preis: ${fmtMoney(l.price)}`);
    const bubble = this.add.graphics();
    bubble.fillStyle(0xe3f2fd, 1); bubble.fillRoundedRect(230, 196, 500, 96, 14);
    bubble.lineStyle(2, 0x90caf9, 1); bubble.strokeRoundedRect(230, 196, 500, 96, 14);
    const who = UI.text(this, 248, 206, m.buyer + ' schreibt:', 15, '#1565c0', { fontStyle: 'bold' });
    const txt = UI.text(this, 248, 232, m.text, 18, '#1d1d1d', { wordWrap: { width: 460 } });
    this.layer.add([bubble, who, txt]);

    const counter = Math.round((m.offer + l.price) / 2);
    this.btnSell = UI.button(this, 480, 340, 360, 48, `Verkaufen für ${fmtMoney(m.offer)}`, () => {
      Sfx.done(this);
      this.finish({ action: 'sold', amount: m.offer });
    }, { color: 0x81c784 });
    this.layer.add(this.btnSell);
    if (counter > m.offer) {
      this.btnCounter = UI.button(this, 480, 400, 360, 48, `Gegenangebot: ${fmtMoney(counter)}`, () => this.doCounter(counter), { color: 0xffb74d });
      this.layer.add(this.btnCounter);
    }
    this.btnNo = UI.button(this, 480, 460, 360, 48, 'Ablehnen (auf besseren Käufer warten)', () => this.finish({ action: 'declined' }), { color: 0xe57373, size: 16 });
    this.layer.add(this.btnNo);
  }

  doCounter(counter) {
    const v = this.params.message.listing.value;
    [this.btnSell, this.btnCounter, this.btnNo].forEach((b) => b && b.setEnabled(false));
    const p = counter <= v * 1.08 ? 0.85 : counter <= v * 1.25 ? 0.35 : 0.05;
    const yes = Math.random() < p;
    const typing = UI.text(this, 480, 303, 'schreibt…', 16, '#757575', { fontStyle: 'italic' }).setOrigin(0.5);
    this.layer.add(typing);
    this.time.delayedCall(900, () => {
      typing.setText(yes ? `«Abgemacht, ${fmtMoney(counter)}!»` : '«Nein danke, zu teuer.»')
        .setColor(yes ? '#2e7d32' : '#c62828').setFontStyle('bold').setFontSize(20);
      if (yes) Sfx.done(this); else Sfx.bad(this);
      this.time.delayedCall(1100, () => this.finish(yes ? { action: 'sold', amount: counter } : { action: 'declined' }));
    });
  }
}

// ------------------------------------------------------------
//  Parkplatz putzen
// ------------------------------------------------------------
class CleanSpotScene extends MiniScene {
  constructor() { super('CleanSpot'); }

  create() {
    this.buildFrame('Parkplatz putzen', 'Tippe allen Abfall weg – Ölflecken 3x schrubben!');
    const g = this.add.graphics();
    g.fillStyle(0x4a4d55, 1); g.fillRoundedRect(186, 132, 588, 384, 10);
    g.fillStyle(0xffffff, 0.04);
    for (let i = 0; i < 260; i++) g.fillRect(190 + (i * 97) % 580, 136 + (i * 53) % 376, 2, 2);
    g.fillStyle(0xf4f1e8, 0.9);
    g.fillRect(206, 140, 6, 360); g.fillRect(748, 140, 6, 360); g.fillRect(206, 494, 548, 6);
    UI.text(this, 238, 470, 'P', 34, 'rgba(255,255,255,0.35)', { fontStyle: 'bold' }).setOrigin(0.5);
    // Mieterauto oben
    UI.img(this, 480, 236, 'ccar' + this.params.carIdx, 2.2).setOrigin(0.5, 0.93).setAlpha(0.95);
    // Abfalleimer
    const bx = 704, by = 452;
    g.fillStyle(0x2e7d32, 1); g.fillRoundedRect(bx - 20, by - 26, 40, 50, 6);
    g.fillStyle(0x1b5e20, 1); g.fillRoundedRect(bx - 24, by - 32, 48, 10, 4);
    g.lineStyle(2, 0x3b2b22, 1); g.strokeRoundedRect(bx - 20, by - 26, 40, 50, 6);
    this.bin = { x: bx, y: by - 30 };

    const kinds = shuffle(['oel', 'oel', 'dose', 'dose', 'papier', 'papier', 'laub', 'laub', 'laub', 'becher']).slice(0, 9);
    this.left = kinds.length;
    this.leftText = UI.text(this, 480, 140, '', 16, '#ffffff', { fontStyle: 'bold', backgroundColor: '#1f2430', padding: { x: 8, y: 3 } }).setOrigin(0.5, 0);
    this.updateLeft();
    const spots = [];
    kinds.forEach((k) => {
      let x, y, tries = 0;
      do { x = rand(250, 650); y = rand(270, 470); tries++; } while (tries < 40 && spots.some((p) => Math.hypot(p.x - x, p.y - y) < 60));
      spots.push({ x, y });
      const it = UI.img(this, x, y, 'trash_' + k, k === 'oel' ? 3.4 : 2.4).setAngle(rand(-40, 40)).setInteractive({ useHandCursor: true });
      it.kind = k;
      it.hits = k === 'oel' ? 3 : 1;
      it.on('pointerdown', () => this.hit(it));
      this.items = (this.items || []).concat(it);
    });
    this.input.keyboard.on('keydown-SPACE', () => { const it = this.items.find((x) => x.active && x.hits > 0); if (it) this.hit(it); });
  }

  updateLeft() { this.leftText.setText(this.left > 0 ? `Noch ${this.left} Stück` : 'Fertig!'); }

  hit(it) {
    if (this.closed || it.hits <= 0) return;
    it.hits--;
    if (it.kind === 'oel') {
      Sfx.click(this);
      this.tweens.add({ targets: it, scale: it.scale * 0.72, alpha: it.alpha * 0.6, angle: it.angle + 25, duration: 120 });
      if (it.hits > 0) return;
      this.tweens.add({ targets: it, alpha: 0, duration: 200, onComplete: () => it.destroy() });
    } else {
      Sfx.ok(this);
      it.disableInteractive();
      this.tweens.add({ targets: it, x: this.bin.x, y: this.bin.y, scale: it.scale * 0.5, angle: it.angle + 220, duration: 380, ease: 'Cubic.easeIn', onComplete: () => it.destroy() });
    }
    this.left--;
    this.updateLeft();
    if (this.left <= 0) {
      Sfx.done(this);
      this.feedback('Blitzblank!', '#2e7d32', 330);
      this.time.delayedCall(800, () => this.finish({}));
    }
  }
}
