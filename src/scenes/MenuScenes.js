// ============================================================
//  Menü, Anleitung, Tagesabrechnung, Luxus-Boutique, Pause
// ============================================================

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    UI.cam(this);
    const sv = Save.data;
    UI.img(this, 0, 0, 'world_bg').setOrigin(0);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x101420, 0.45).setOrigin(0);

    UI.text(this, GAME_W / 2, 62, 'Ivan macht das schon', 54, '#ffd166', { fontStyle: 'bold', stroke: '#1f2430', strokeThickness: 10 }).setOrigin(0.5);
    UI.text(this, GAME_W / 2, 114, 'Pizza backen · Autos flicken · Türen einbauen · online verkaufen', 18, '#ffffff', { stroke: '#1f2430', strokeThickness: 5 }).setOrigin(0.5);

    // Ivan gross
    const shadow = this.add.ellipse(250, 470, 120, 22, 0x000000, 0.3);
    const ivan = this.add.image(250, 476, 'ivan_big').setOrigin(0.5, 1).setScale(0.62);
    this.tweens.add({ targets: ivan, y: 468, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: shadow, scaleX: 0.9, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    UI.text(this, 250, 500, 'Ivan Knezevic', 22, '#ffffff', { fontStyle: 'bold', stroke: '#1f2430', strokeThickness: 5 }).setOrigin(0.5);
    if (sv.watch) {
      const w = WATCHES.find((x) => x.key === sv.watch);
      UI.text(this, 250, 524, 'trägt: ' + w.name, 13, '#e0b23a', { stroke: '#1f2430', strokeThickness: 4 }).setOrigin(0.5);
    }

    UI.panel(this, 470, 160, 380, 360, 0x1f2430, 0.88, 0xe0b23a);
    UI.button(this, 660, 214, 320, 62, `Spielen – Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261, size: 26 });
    UI.button(this, 660, 290, 320, 52, 'Luxus-Boutique', () => this.scene.start('Shop', { inGame: false }), { color: 0xe0b23a });
    UI.button(this, 660, 354, 320, 52, "So geht's", () => { this.scene.pause(); this.scene.launch('Help', { back: 'Menu' }); }, { color: 0x90caf9 });

    UI.img(this, 560, 412, 'ic_coin', 1);
    UI.text(this, 578, 412, fmtMoney(sv.money), 20, '#ffe066', { fontStyle: 'bold' }).setOrigin(0, 0.5);
    UI.text(this, 660, 442, `Bester Tag: ${fmtMoney(sv.bestDay)}  ·  Uhren ${sv.watches.length}/${WATCHES.length}  ·  Autos ${sv.cars.length}/${CARS.length}`, 13, '#cfd8dc').setOrigin(0.5);

    let confirm = false;
    const reset = UI.button(this, 660, 488, 220, 36, 'Neu anfangen', () => {
      if (!confirm) { confirm = true; reset.setLabel('Wirklich? Nochmal tippen'); return; }
      Save.reset();
      this.scene.restart();
    }, { color: 0xe57373, size: 14 });
  }
}

class HelpScene extends Phaser.Scene {
  constructor() { super('Help'); }
  init(data) { this.back = data && data.back; }

  create() {
    UI.cam(this);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive();
    UI.panel(this, 90, 30, 780, 484);
    UI.text(this, 480, 50, "So geht's", 28, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    const lines = [
      '• Kunden kommen an die Theke. Tippe auf die Theke (oder einen Kunden), um den Auftrag anzunehmen.',
      '• Pizza: am Arbeitstisch belegen → in den Ofen → rechtzeitig rausnehmen (grün!) → an der Theke abgeben.',
      '• Auto: zum Auto in der Werkstatt laufen, Fehler finden, Werkzeug wählen, Schrauben anziehen.',
      '• Tür: über die Strasse zum blinkenden Haus laufen und die Tür gerade einbauen.',
      '• Online: am Laptop Foto, Titel und Preis machen. Später schreiben Käufer – verhandeln!',
      '• Ivan hat nur zwei Hände: Mit einer Pizza in der Hand kann er nichts anderes erledigen.',
      '• Pizza in der Hand? Oben auf «In den Ofen» bzw. «Abgeben» tippen – Ivan bringt sie hin.',
      '• Ofen voll? Fertige Pizzas werden beim Reinschieben getauscht – sonst am Arbeitstisch ablegen.',
      '• Die Zeit läuft immer weiter, auch in den Minispielen. Behalte den Ofen oben im Blick!',
      '• Die Luxus-Boutique ist gegenüber: Uhren und Luxusautos kaufen (dort steht die Zeit still).',
      '',
      'Steuerung: Antippen / Klicken = hinlaufen und benutzen.',
      'Am PC: WASD/Pfeiltasten = laufen, E/Leertaste = benutzen, ESC = Pause.',
    ];
    UI.text(this, 118, 90, lines.join('\n'), 15, '#1d1d1d', { wordWrap: { width: 724 }, lineSpacing: 4 });
    UI.button(this, 480, 476, 200, 48, 'Alles klar!', () => {
      this.scene.stop();
      if (this.back) this.scene.resume(this.back);
    }, { color: 0x81c784 });
  }
}

class SummaryScene extends Phaser.Scene {
  constructor() { super('Summary'); }
  init(data) { this.d = data; }

  create() {
    UI.cam(this);
    const s = this.d.stats;
    const sv = Save.data;
    UI.img(this, 0, 0, 'world_bg').setOrigin(0);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b1020, 0.65).setOrigin(0);
    UI.panel(this, 180, 20, 600, 500);
    UI.text(this, 480, 38, `Feierabend – Tag ${this.d.day}`, 30, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);

    const score = s.happy / Math.max(1, s.happy + s.angry + s.open * 0.5);
    const stars = s.happy === 0 ? 1 : clamp(Math.round(score * 5), 1, 5);
    for (let i = 0; i < 5; i++) {
      const st = this.add.image(400 + i * 40, 104, i < stars ? 'ic_star' : 'ic_star_off').setScale(0);
      this.tweens.add({ targets: st, scale: 1.15 / HD, duration: 250, delay: 200 + i * 120, ease: 'Back.easeOut' });
    }
    const comments = ['Puh, harter Tag…', 'Da geht noch mehr.', 'Ganz okay.', 'Sehr gut gemacht!', 'Ivan ist der Beste!'];
    UI.text(this, 480, 128, comments[stars - 1], 18, '#6d4c41', { fontStyle: 'italic' }).setOrigin(0.5, 0);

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
      UI.text(this, 250, 166 + i * 24, k, 17, '#333333');
      UI.text(this, 710, 166 + i * 24, String(v), 17, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(1, 0);
    });
    const yEnd = 166 + rows.length * 24 + 8;
    UI.text(this, 250, yEnd, 'Verdient heute', 20, '#1d1d1d', { fontStyle: 'bold' });
    UI.text(this, 710, yEnd, fmtMoney(s.earned), 20, '#2e7d32', { fontStyle: 'bold' }).setOrigin(1, 0);
    UI.text(this, 250, yEnd + 28, 'Kontostand', 17, '#333333');
    UI.text(this, 710, yEnd + 28, fmtMoney(sv.money), 17, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(1, 0);

    UI.button(this, 360, 478, 210, 48, 'Luxus-Boutique', () => this.scene.start('Shop', { inGame: false }), { color: 0xe0b23a });
    UI.button(this, 600, 478, 210, 48, `Tag ${sv.day} starten`, () => this.scene.start('Game'), { color: 0xf4a261 });
  }
}

// Luxus-Boutique: aus dem Menü, nach Feierabend oder direkt im Spiel (Gebäude gegenüber)
class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  init(data) {
    data = data || {};
    if (data.inGame !== undefined) this.inGame = !!data.inGame;
    if (!data.keepTab) this.tab = 'watches';
  }

  create() {
    UI.cam(this);
    this.build();
    if (this.flash) {
      UI.floatText(this, this.flash.x, this.flash.y, this.flash.text, '#ffe066', 24);
      this.flash = null;
    }
  }

  refresh() { this.scene.restart({ inGame: this.inGame, keepTab: true }); }

  build() {
    const sv = Save.data;
    // Boutique-Innenraum
    const g = this.add.graphics();
    g.fillGradientStyle(0x2b2b3a, 0x2b2b3a, 0x14141c, 0x14141c, 1);
    g.fillRect(0, 0, GAME_W, GAME_H);
    g.fillStyle(0xe0b23a, 0.07);
    for (let x = 60; x < GAME_W; x += 140) g.fillTriangle(x, 64, x - 60, GAME_H, x + 60, GAME_H);
    g.fillStyle(0x0e0e14, 1); g.fillRect(0, 0, GAME_W, 64);
    g.fillStyle(0xe0b23a, 1); g.fillRect(0, 63, GAME_W, 2);

    UI.text(this, 24, 32, 'LUXUS-BOUTIQUE', 28, '#f2d27a', { fontStyle: 'bold' }).setOrigin(0, 0.5);
    UI.img(this, 712, 32, 'ic_coin', 1.2);
    UI.text(this, 732, 32, fmtMoney(sv.money), 24, '#ffe066', { fontStyle: 'bold' }).setOrigin(0, 0.5);

    const tabBtn = (x, label, key) => UI.button(this, x, 32, 120, 40, label, () => { this.tab = key; this.refresh(); },
      { color: this.tab === key ? 0xe0b23a : 0x5c6470, textColor: this.tab === key ? '#1d1d1d' : '#ffffff' });
    tabBtn(400, 'Uhren', 'watches');
    tabBtn(530, 'Autos', 'cars');

    const items = this.tab === 'watches' ? WATCHES : CARS;
    items.forEach((it, i) => {
      const col = i % 3, row = Math.floor(i / 3);
      this.card(165 + col * 315, 172 + row * 200, it);
    });

    if (this.inGame) {
      UI.button(this, GAME_W / 2, 506, 300, 44, 'Zurück in den Laden', () => this.leave(), { color: 0xf4a261 });
      UI.text(this, GAME_W / 2, 532, 'In der Boutique steht die Zeit still.', 11, '#b0bec5').setOrigin(0.5);
      this.input.keyboard.on('keydown-ESC', () => this.leave());
    } else {
      UI.button(this, 200, 506, 220, 44, 'Zum Menü', () => this.scene.start('Menu'), { color: 0x90a4ae });
      UI.button(this, 760, 506, 260, 44, `Weiter: Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261 });
    }
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.time.delayedCall(10, () => {
      this.leaving = false;
      this.inGame = false;
      this.scene.stop();
      this.scene.resume('Game');
    });
  }

  card(cx, cy, it) {
    const sv = Save.data;
    const isWatch = this.tab === 'watches';
    const owned = isWatch ? sv.watches.includes(it.key) : sv.cars.includes(it.key);
    // Vitrine
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35); g.fillRoundedRect(cx - 141, cy - 81, 290, 176, 14);
    g.fillStyle(owned ? 0x3a3426 : 0x262633, 1); g.fillRoundedRect(cx - 145, cy - 88, 290, 176, 14);
    g.fillStyle(0xffffff, 0.05); g.fillRoundedRect(cx - 135, cy - 80, 270, 86, 10);
    g.lineStyle(2, 0xe0b23a, owned ? 1 : 0.55); g.strokeRoundedRect(cx - 145, cy - 88, 290, 176, 14);
    g.fillStyle(0xe0b23a, 0.18); g.fillEllipse(cx, cy + 2, 170, 12);

    if (isWatch) {
      g.fillStyle(0x3e2723, 1); g.fillRoundedRect(cx - 13, cy - 78, 26, 76, 6);
      g.fillStyle(it.color, 1); g.fillCircle(cx, cy - 40, 25);
      g.fillStyle(0xffffff, 1); g.fillCircle(cx, cy - 40, 19);
      g.lineStyle(3, 0x1d1d1d, 1); g.lineBetween(cx, cy - 40, cx, cy - 54); g.lineBetween(cx, cy - 40, cx + 10, cy - 36);
      g.fillStyle(0xffffff, 0.5); g.fillEllipse(cx - 7, cy - 49, 10, 5);
      if (it.key === 'diamant') { g.fillStyle(0xffffff, 1); for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; g.fillCircle(cx + Math.cos(a) * 22, cy - 40 + Math.sin(a) * 22, 2.4); } }
    } else {
      const sc = Math.min(2, 230 / (it.len + 8));
      UI.img(this, cx, cy, 'lux_' + it.key, sc).setOrigin(0.5, 0.93);
    }
    UI.text(this, cx, cy + 10, it.name, 17, '#f5f5f5', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    UI.text(this, cx, cy + 32, fmtMoney(it.price), 15, '#f2d27a').setOrigin(0.5, 0);

    let label, enabled, color = 0x81c784, action;
    if (owned) {
      if (isWatch) {
        const worn = sv.watch === it.key;
        label = worn ? 'Ivan trägt sie' : 'Anziehen';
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
      color = 0xe0b23a;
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
    const b = UI.button(this, cx, cy + 68, 200, 34, label, () => action && action(), { color, size: 15 });
    b.setEnabled(enabled);
    if (!owned && !enabled) b.setLabel('Noch zu teuer');
  }
}

class PauseScene extends Phaser.Scene {
  constructor() { super('Pause'); }

  create() {
    UI.cam(this);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive();
    UI.panel(this, 330, 130, 300, 290);
    UI.text(this, 480, 148, 'Pause', 30, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    UI.button(this, 480, 228, 220, 48, 'Weiter', () => this.resumeGame(), { color: 0x81c784 });
    UI.button(this, 480, 292, 220, 48, "So geht's", () => { this.scene.pause(); this.scene.launch('Help', { back: 'Pause' }); }, { color: 0x90caf9 });
    UI.button(this, 480, 356, 220, 48, 'Zum Menü', () => {
      this.scene.stop('Game');
      this.scene.start('Menu');
    }, { color: 0xe57373 });
    UI.text(this, 480, 390, '(das Geld von heute bleibt)', 12, '#6d4c41').setOrigin(0.5, 0);
    this.input.keyboard.on('keydown-ESC', () => this.resumeGame());
  }

  resumeGame() {
    this.scene.stop();
    this.scene.resume('Game');
  }
}
