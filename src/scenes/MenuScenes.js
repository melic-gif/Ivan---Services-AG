// ============================================================
//  Menü, Anleitung, Tagesabrechnung, Luxus-Shop, Pause
// ============================================================

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    const sv = Save.data;
    this.drawBackground();

    UI.text(this, GAME_W / 2, 70, 'Ivan macht das schon', 52, '#ffd166', { fontStyle: 'bold', stroke: '#1d1d1d', strokeThickness: 8 }).setOrigin(0.5);
    UI.text(this, GAME_W / 2, 122, 'Pizza backen · Autos flicken · Türen einbauen · online verkaufen', 18, '#ffffff', { stroke: '#1d1d1d', strokeThickness: 4 }).setOrigin(0.5);

    const ivan = this.add.image(250, 300, 'ivan').setScale(4.5).setAngle(-90);
    this.tweens.add({ targets: ivan, angle: -70, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (sv.watch) {
      const w = WATCHES.find((x) => x.key === sv.watch);
      this.add.image(250, 410, 'ic_watch').setScale(1.4).setTint(w.color);
    }
    UI.text(this, 250, 440, 'Ivan Knezevic', 20, '#ffffff', { fontStyle: 'bold', stroke: '#1d1d1d', strokeThickness: 4 }).setOrigin(0.5);

    UI.button(this, 640, 210, 320, 62, `Spielen – Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261, size: 24 });
    UI.button(this, 640, 290, 320, 54, 'Luxus-Shop', () => this.scene.start('Shop'), { color: 0xe0b23a });
    UI.button(this, 640, 360, 320, 54, "So geht's", () => { this.scene.pause(); this.scene.launch('Help', { back: 'Menu' }); }, { color: 0x90caf9 });

    UI.text(this, 640, 418, `Kontostand: ${fmtMoney(sv.money)}`, 18, '#ffe066', { fontStyle: 'bold', stroke: '#1d1d1d', strokeThickness: 4 }).setOrigin(0.5);
    UI.text(this, 640, 444, `Bester Tag: ${fmtMoney(sv.bestDay)}  ·  Uhren: ${sv.watches.length}/${WATCHES.length}  ·  Autos: ${sv.cars.length}/${CARS.length}`, 14, '#ffffff', { stroke: '#1d1d1d', strokeThickness: 3 }).setOrigin(0.5);

    let confirm = false;
    const reset = UI.button(this, 640, 500, 220, 38, 'Neu anfangen', () => {
      if (!confirm) { confirm = true; reset.setLabel('Wirklich? Nochmal tippen'); return; }
      Save.reset();
      this.scene.restart();
    }, { color: 0xe57373, size: 14 });
  }

  drawBackground() {
    const g = this.add.graphics();
    g.fillStyle(0x8fbf6a, 1); g.fillRect(0, 0, GAME_W, GAME_H);
    g.fillStyle(0x3f3f3f, 1); g.fillRect(0, 470, GAME_W, 70);
    g.fillStyle(0xffffff, 0.8);
    for (let x = 0; x < GAME_W; x += 44) g.fillRect(x + 8, 503, 24, 4);
    g.fillStyle(0x000000, 0.35); g.fillRoundedRect(440, 160, 400, 370, 20);
  }
}

class HelpScene extends Phaser.Scene {
  constructor() { super('Help'); }
  init(data) { this.back = data && data.back; }

  create() {
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive();
    UI.panel(this, 90, 30, 780, 480);
    UI.text(this, 480, 52, "So geht's", 28, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    const lines = [
      '• Kunden kommen an die Theke. Tippe auf die Theke (oder einen Kunden), um den Auftrag anzunehmen.',
      '• Pizza: am Arbeitstisch belegen → in den Ofen → rechtzeitig rausnehmen (grün!) → an der Theke abgeben.',
      '• Auto: zum Auto in der Werkstatt laufen, Fehler finden, Werkzeug wählen, Schrauben anziehen.',
      '• Tür: über die Strasse zum blinkenden Haus laufen und die Tür gerade einbauen.',
      '• Online: am Laptop Foto, Titel und Preis machen. Später schreiben Käufer – verhandeln!',
      '• Ivan hat nur zwei Hände: Mit einer Pizza in der Hand kann er nichts anderes erledigen.',
      '• Die Zeit läuft immer weiter, auch in den Minispielen. Behalte den Ofen oben im Blick!',
      '• Mit dem Geld kaufst du im Luxus-Shop Uhren und Luxusautos.',
      '',
      'Steuerung: Antippen / Klicken = hinlaufen und benutzen.',
      'Am PC: WASD/Pfeiltasten = laufen, E/Leertaste = benutzen, ESC = Pause.',
    ];
    UI.text(this, 120, 100, lines.join('\n'), 16, '#1d1d1d', { wordWrap: { width: 720 }, lineSpacing: 7 });
    UI.button(this, 480, 470, 200, 50, 'Alles klar!', () => {
      this.scene.stop();
      if (this.back) this.scene.resume(this.back);
    }, { color: 0x81c784 });
  }
}

class SummaryScene extends Phaser.Scene {
  constructor() { super('Summary'); }
  init(data) { this.d = data; }

  create() {
    const s = this.d.stats;
    const sv = Save.data;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x1f2430).setOrigin(0);
    UI.panel(this, 180, 24, 600, 492);
    UI.text(this, 480, 44, `Feierabend – Tag ${this.d.day}`, 30, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);

    const score = s.happy / Math.max(1, s.happy + s.angry + s.open * 0.5);
    const stars = s.happy === 0 ? 1 : clamp(Math.round(score * 5), 1, 5);
    for (let i = 0; i < 5; i++) {
      const st = this.add.image(400 + i * 40, 110, i < stars ? 'ic_star' : 'ic_star_off').setScale(0);
      this.tweens.add({ targets: st, scale: 1.1, duration: 250, delay: 200 + i * 120, ease: 'Back.easeOut' });
    }
    const comments = ['Puh, harter Tag…', 'Da geht noch mehr.', 'Ganz okay.', 'Sehr gut gemacht!', 'Ivan ist der Beste!'];
    UI.text(this, 480, 136, comments[stars - 1], 18, '#6d4c41', { fontStyle: 'italic' }).setOrigin(0.5, 0);

    const rows = [
      ['Pizzas ausgeliefert', s.served.pizza],
      ['Autos repariert', s.served.car],
      ['Türen eingebaut', s.served.door],
      ['Online verkauft', s.served.online],
      ['Zufriedene Kunden', s.happy],
      ['Verärgerte Kunden', s.angry],
      ['Verbrannte Pizzas', s.burnt],
      ['Unerledigt', s.open],
    ];
    if (s.lateSales > 0) rows.push(['Nach Feierabend verkauft', fmtMoney(s.lateSales)]);
    rows.forEach(([k, v], i) => {
      UI.text(this, 250, 176 + i * 24, k, 17, '#333333');
      UI.text(this, 710, 176 + i * 24, String(v), 17, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(1, 0);
    });
    const yEnd = 176 + rows.length * 24 + 8;
    UI.text(this, 250, yEnd, 'Verdient heute', 20, '#1d1d1d', { fontStyle: 'bold' });
    UI.text(this, 710, yEnd, fmtMoney(s.earned), 20, '#2e7d32', { fontStyle: 'bold' }).setOrigin(1, 0);
    UI.text(this, 250, yEnd + 28, 'Kontostand', 17, '#333333');
    UI.text(this, 710, yEnd + 28, fmtMoney(sv.money), 17, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(1, 0);

    UI.button(this, 360, 476, 210, 50, 'Luxus-Shop', () => this.scene.start('Shop'), { color: 0xe0b23a });
    UI.button(this, 600, 476, 210, 50, `Tag ${sv.day} starten`, () => this.scene.start('Game'), { color: 0xf4a261 });
  }
}

class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  create() {
    this.tab = this.tab || 'watches';
    this.build();
    if (this.flash) {
      UI.floatText(this, this.flash.x, this.flash.y, this.flash.text, '#ffe066', 24);
      this.flash = null;
    }
  }

  // Neu aufbauen über einen Szenen-Neustart (sicher, auch aus einem Klick heraus)
  refresh() { this.scene.restart(); }

  build() {
    const sv = Save.data;
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x2b2d42).setOrigin(0);
    UI.text(this, 24, 14, 'Luxus-Shop', 32, '#e0b23a', { fontStyle: 'bold' });
    this.add.image(700, 34, 'ic_coin').setScale(1.2);
    UI.text(this, 718, 20, fmtMoney(sv.money), 26, '#ffe066', { fontStyle: 'bold' });

    UI.button(this, 330, 34, 140, 42, 'Uhren', () => { this.tab = 'watches'; this.refresh(); }, { color: this.tab === 'watches' ? 0xe0b23a : 0x90a4ae });
    UI.button(this, 480, 34, 140, 42, 'Autos', () => { this.tab = 'cars'; this.refresh(); }, { color: this.tab === 'cars' ? 0xe0b23a : 0x90a4ae });

    const items = this.tab === 'watches' ? WATCHES : CARS;
    items.forEach((it, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      this.card(165 + col * 315, 170 + row * 200, it);
    });

    UI.button(this, 200, 506, 220, 46, 'Zum Menü', () => this.scene.start('Menu'), { color: 0x90a4ae });
    UI.button(this, 760, 506, 260, 46, `Weiter: Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261 });
  }

  card(cx, cy, it) {
    const sv = Save.data;
    const isWatch = this.tab === 'watches';
    const owned = isWatch ? sv.watches.includes(it.key) : sv.cars.includes(it.key);
    UI.panel(this, cx - 145, cy - 88, 290, 176, owned ? 0xfff8e1 : 0xfdf6e3);

    if (isWatch) {
      const g = this.add.graphics();
      g.fillStyle(0x3e2723, 1); g.fillRoundedRect(cx - 14, cy - 76, 28, 76, 6);
      g.fillStyle(it.color, 1); g.fillCircle(cx, cy - 38, 25);
      g.fillStyle(0xffffff, 1); g.fillCircle(cx, cy - 38, 19);
      g.lineStyle(3, 0x1d1d1d, 1); g.lineBetween(cx, cy - 38, cx, cy - 52); g.lineBetween(cx, cy - 38, cx + 10, cy - 34);
      if (it.key === 'diamant') { g.fillStyle(0xffffff, 1); [0, 1, 2, 3, 4, 5].forEach((k) => { const a = k * Math.PI / 3; g.fillCircle(cx + Math.cos(a) * 22, cy - 38 + Math.sin(a) * 22, 2.5); }); }
    } else {
      this.add.image(cx, cy - 40, 'lux_' + it.key).setScale(it.len > 80 ? 1.5 : 1.8);
    }
    UI.text(this, cx, cy + 2, it.name, 17, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    UI.text(this, cx, cy + 24, fmtMoney(it.price), 16, '#6d4c41').setOrigin(0.5, 0);

    let label, enabled, color = 0x81c784, action;
    if (owned) {
      if (isWatch) {
        const worn = sv.watch === it.key;
        label = worn ? 'Getragen' : 'Tragen';
        enabled = !worn;
        color = 0x90caf9;
        action = () => { sv.watch = it.key; Save.save(); this.refresh(); };
      } else {
        label = 'Auf Ivans Parkplatz';
        enabled = false;
      }
    } else {
      label = 'Kaufen';
      enabled = sv.money >= it.price;
      action = () => {
        if (sv.money < it.price) return;
        sv.money -= it.price;
        if (isWatch) { sv.watches.push(it.key); sv.watch = it.key; } else sv.cars.push(it.key);
        Save.save();
        Sfx.cash(this);
        this.flash = { x: cx, y: cy - 40, text: 'Gekauft!' };
        this.refresh();
      };
    }
    const b = UI.button(this, cx, cy + 66, 200, 38, label, () => action && action(), { color, size: 16 });
    b.setEnabled(enabled);
    if (!owned && !enabled) b.setLabel('Noch zu teuer');
  }
}

class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive();
    UI.panel(this, 330, 130, 300, 290);
    UI.text(this, 480, 150, 'Pause', 30, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    UI.button(this, 480, 230, 220, 50, 'Weiter', () => this.resumeGame(), { color: 0x81c784 });
    UI.button(this, 480, 296, 220, 50, "So geht's", () => { this.scene.pause(); this.scene.launch('Help', { back: 'Pause' }); }, { color: 0x90caf9 });
    UI.button(this, 480, 362, 220, 50, 'Zum Menü', () => {
      this.scene.stop('Game');
      this.scene.start('Menu');
    }, { color: 0xe57373 });
    UI.text(this, 480, 398, '(der heutige Tag geht verloren)', 12, '#6d4c41').setOrigin(0.5, 0);
    this.input.keyboard.on('keydown-ESC', () => this.resumeGame());
  }

  resumeGame() {
    this.scene.stop();
    this.scene.resume('Game');
  }
}
