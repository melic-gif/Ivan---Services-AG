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
    const ivan = this.add.image(250, 476, Art.ensureIvanBig(this, sv.outfit, sv.watch)).setOrigin(0.5, 1).setScale(0.62);
    this.tweens.add({ targets: ivan, y: 468, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: shadow, scaleX: 0.9, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    UI.text(this, 250, 500, 'Ivan Knezevic', 22, '#ffffff', { fontStyle: 'bold', stroke: '#1f2430', strokeThickness: 5 }).setOrigin(0.5);
    if (sv.watch) {
      const w = WATCHES.find((x) => x.key === sv.watch);
      UI.text(this, 250, 524, 'trägt: ' + w.name, 13, '#e0b23a', { stroke: '#1f2430', strokeThickness: 4 }).setOrigin(0.5);
    }

    UI.panel(this, 470, 160, 380, 360, 0x1f2430, 0.88, 0xe0b23a);
    UI.button(this, 660, 214, 320, 62, `Spielen – Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261, size: 26 });
    UI.button(this, 660, 290, 320, 52, 'Einkaufen', () => this.scene.start('Shop', { inGame: false, section: 'all' }), { color: 0xe0b23a });
    UI.button(this, 660, 354, 320, 52, "So geht's", () => { this.scene.pause(); this.scene.launch('Help', { back: 'Menu' }); }, { color: 0x90caf9 });

    UI.img(this, 560, 412, 'ic_coin', 1);
    UI.text(this, 578, 412, fmtMoney(sv.money), 20, '#ffe066', { fontStyle: 'bold' }).setOrigin(0, 0.5);
    UI.text(this, 660, 442, `Bester Tag: ${fmtMoney(sv.bestDay)} · Uhren ${sv.watches.length}/${WATCHES.length} · Kleider ${sv.outfits.length}/${CLOTHES.length} · Autos ${sv.cars.length}/${CARS.length} · Parkplätze ${(sv.parking || []).filter(Boolean).length}/${L.parkSpots.length}`, 11, '#cfd8dc').setOrigin(0.5);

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
      '• Ofen voll? Fertige Pizza wird getauscht, sonst wartet die neue am Ofen und rutscht selbst rein.',
      '• Verbrannt? Nach 2 Sekunden ist die Pizza weg – und der Kunde geht wütend.',
      '• Tagesaufgaben: jeden Tag 3 Aufgaben (oben rechts) – leicht 2\'000, mittel bis 5\'000, schwer bis 8\'000 Fr.!',
      '• Die Zeit läuft immer weiter, auch in den Minispielen. Behalte den Ofen oben im Blick!',
      '• Gegenüber: Kleider-Shop (Trainer, Anzug, Pelzmantel …) und Luxus-Boutique (Uhren, Autos).',
      '• Stammkunden (★): Axel der Franzose, Daniele der Immobilienhai (zahlt doppelt!), Bösch und Barbara.',
      '• Parkplätze am Strassenrand kaufen (1\'000 Fr.) = 150 Fr. Miete pro Tag. Alle paar Tage putzen!',
      '',
      'Steuerung: Antippen / Klicken = hinlaufen und benutzen.',
      'Am PC: WASD/Pfeiltasten = laufen, E/Leertaste = benutzen, ESC = Pause.',
    ];
    UI.text(this, 112, 84, lines.join('\n'), 14, '#1d1d1d', { wordWrap: { width: 736 }, lineSpacing: 2 });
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
      ['Kunden zufrieden / verärgert', `${s.happy} / ${s.angry}`],
      ['Verbrannte Pizzas', s.burnt],
      ['Unerledigt', s.open],
    ];
    if (s.tasks) rows.push([`Tagesaufgaben geschafft: ${s.tasksDone} von ${s.tasks.length}`, '+' + fmtMoney(s.taskBonus || 0)]);
    if (s.lateSales > 0) rows.push(['Nach Feierabend verkauft', fmtMoney(s.lateSales)]);
    if (s.parkOwned) rows.push([`Parkplatz-Miete (${s.parkOwned - s.parkDirty}/${s.parkOwned} sauber)`, fmtMoney(s.parkRent)]);
    if (s.parkDirty) rows.push(['Dreckige Parkplätze – keine Miete!', s.parkDirty]);
    const step = rows.length > 9 ? 20 : 24;
    rows.forEach(([k, v], i) => {
      const warn = String(k).startsWith('Dreckige');
      const task = String(k).startsWith('Tagesaufgaben');
      const good = task && s.tasksDone > 0;
      UI.text(this, 250, 166 + i * step, k, step < 24 ? 15.5 : 17, warn ? '#c62828' : task ? '#1d1d1d' : '#333333', task ? { fontStyle: 'bold' } : {});
      UI.text(this, 710, 166 + i * step, String(v), step < 24 ? 15.5 : 17, warn ? '#c62828' : good ? '#2e7d32' : '#1d1d1d', { fontStyle: 'bold' }).setOrigin(1, 0);
      if (task) {
        const g = this.add.graphics();
        s.tasks.forEach((t, j) => UI.taskDot(g, 568 + j * 20, 166 + i * step + (step < 24 ? 10 : 11), 7.5, { state: t.state, val: 0, n: 1 }));
      }
    });
    const yEnd = 166 + rows.length * step + 6;
    UI.text(this, 250, yEnd, 'Verdient heute', 20, '#1d1d1d', { fontStyle: 'bold' });
    UI.text(this, 710, yEnd, fmtMoney(s.earned), 20, '#2e7d32', { fontStyle: 'bold' }).setOrigin(1, 0);
    UI.text(this, 250, yEnd + 28, 'Kontostand', 17, '#333333');
    UI.text(this, 710, yEnd + 28, fmtMoney(sv.money), 17, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(1, 0);

    UI.button(this, 360, 478, 210, 48, 'Einkaufen', () => this.scene.start('Shop', { inGame: false, section: 'all' }), { color: 0xe0b23a });
    UI.button(this, 600, 478, 210, 48, `Tag ${sv.day} starten`, () => this.scene.start('Game'), { color: 0xf4a261 });
  }
}

// Einkaufen: Luxus-Boutique (Uhren, Autos), Kleider-Shop (Kleider) oder alles (aus Menü / nach Feierabend)
const SHOP_SECTIONS = {
  boutique: { title: 'LUXUS-BOUTIQUE', tabs: [['watches', 'Uhren'], ['cars', 'Autos']], bg: [0x2b2b3a, 0x14141c], accent: 0xe0b23a, accentCss: '#f2d27a', card: 0x262633 },
  mode:     { title: 'KLEIDER-SHOP', tabs: [['clothes', 'Kleider']], bg: [0x4a1f3a, 0x24101d], accent: 0xec407a, accentCss: '#ff9ec4', card: 0x3a1f30 },
  all:      { title: 'EINKAUFEN', tabs: [['watches', 'Uhren'], ['clothes', 'Kleider'], ['cars', 'Autos']], bg: [0x2b2b3a, 0x14141c], accent: 0xe0b23a, accentCss: '#f2d27a', card: 0x262633 },
};

class ShopScene extends Phaser.Scene {
  constructor() { super('Shop'); }

  init(data) {
    data = data || {};
    if (data.inGame !== undefined) this.inGame = !!data.inGame;
    if (data.section) this.section = data.section;
    if (!this.section) this.section = 'all';
    if (!data.keepTab) this.tab = SHOP_SECTIONS[this.section].tabs[0][0];
  }

  create() {
    UI.cam(this);
    this.build();
    if (this.flash) {
      UI.floatText(this, this.flash.x, this.flash.y, this.flash.text, '#ffe066', 24);
      this.flash = null;
    }
  }

  refresh() { this.scene.restart({ inGame: this.inGame, section: this.section, keepTab: true }); }

  build() {
    const sv = Save.data;
    const sec = SHOP_SECTIONS[this.section];
    const g = this.add.graphics();
    g.fillGradientStyle(sec.bg[0], sec.bg[0], sec.bg[1], sec.bg[1], 1);
    g.fillRect(0, 0, GAME_W, GAME_H);
    g.fillStyle(sec.accent, 0.07);
    for (let x = 60; x < GAME_W; x += 140) g.fillTriangle(x, 64, x - 60, GAME_H, x + 60, GAME_H);
    g.fillStyle(0x0e0e14, 1); g.fillRect(0, 0, GAME_W, 64);
    g.fillStyle(sec.accent, 1); g.fillRect(0, 63, GAME_W, 2);

    UI.text(this, 22, 32, sec.title, 26, sec.accentCss, { fontStyle: 'bold' }).setOrigin(0, 0.5);
    UI.img(this, 724, 32, 'ic_coin', 1.2);
    UI.text(this, 744, 32, fmtMoney(sv.money), 22, '#ffe066', { fontStyle: 'bold' }).setOrigin(0, 0.5);

    if (sec.tabs.length > 1) {
      sec.tabs.forEach(([key, label], i) => {
        const on = this.tab === key;
        UI.button(this, 330 + i * 118, 32, 108, 38, label, () => { this.tab = key; this.refresh(); },
          { color: on ? sec.accent : 0x5c6470, textColor: on ? '#1d1d1d' : '#ffffff', size: 16 });
      });
    }

    const items = this.tab === 'watches' ? WATCHES : this.tab === 'cars' ? CARS : CLOTHES;
    items.forEach((it, i) => {
      const col = i % 4, row = Math.floor(i / 4);
      this.card(130 + col * 233, 170 + row * 196, it, sec);
    });

    if (this.inGame) {
      UI.button(this, GAME_W / 2, 510, 300, 42, 'Zurück in den Laden', () => this.leave(), { color: 0xf4a261 });
      UI.text(this, GAME_W / 2, 534, 'Beim Einkaufen steht die Zeit still.', 11, '#b0bec5').setOrigin(0.5);
      this.input.keyboard.on('keydown-ESC', () => this.leave());
    } else {
      UI.button(this, 160, 510, 200, 42, 'Zum Menü', () => this.scene.start('Menu'), { color: 0x90a4ae });
      UI.button(this, 800, 510, 240, 42, `Weiter: Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261 });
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

  card(cx, cy, it, sec) {
    const sv = Save.data;
    const tab = this.tab;
    const list = tab === 'watches' ? sv.watches : tab === 'cars' ? sv.cars : sv.outfits;
    const owned = list.includes(it.key);
    const W2 = 108, H2 = 88;
    const g = this.add.graphics();
    g.fillStyle(0x000000, 0.35); g.fillRoundedRect(cx - W2 + 4, cy - H2 + 7, W2 * 2, H2 * 2, 14);
    g.fillStyle(owned ? 0x3a3426 : sec.card, 1); g.fillRoundedRect(cx - W2, cy - H2, W2 * 2, H2 * 2, 14);
    g.fillStyle(0xffffff, 0.05); g.fillRoundedRect(cx - W2 + 8, cy - H2 + 8, W2 * 2 - 16, 92, 10);
    g.lineStyle(2, sec.accent, owned ? 1 : 0.5); g.strokeRoundedRect(cx - W2, cy - H2, W2 * 2, H2 * 2, 14);
    g.fillStyle(sec.accent, 0.18); g.fillEllipse(cx, cy + 6, 150, 12);

    if (tab === 'watches') {
      this.add.image(cx, cy - 36, 'watchbig_' + it.key).setScale(0.36);
    } else if (tab === 'cars') {
      const sc = Math.min(1.9, 196 / (it.len + 8));
      UI.img(this, cx, cy + 4, 'lux_' + it.key, sc).setOrigin(0.5, 0.93);
    } else {
      const key = Art.ensureIvanBig(this, it.key, null, 4);
      this.add.image(cx, cy + 8, key).setOrigin(0.5, 1).setScale(0.43);
    }
    UI.text(this, cx, cy + 14, it.name, 16, '#f5f5f5', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    UI.text(this, cx, cy + 35, it.price ? fmtMoney(it.price) : 'hat Ivan schon', 14, sec.accentCss).setOrigin(0.5, 0);

    let label, enabled, color = 0x81c784, action;
    if (owned) {
      if (tab === 'cars') { label = 'Auf Ivans Parkplatz'; enabled = false; }
      else {
        const worn = tab === 'watches' ? sv.watch === it.key : sv.outfit === it.key;
        label = worn ? 'Ivan trägt es' : 'Anziehen';
        if (tab === 'watches' && worn) label = 'Ivan trägt sie';
        enabled = !worn;
        color = 0x90caf9;
        action = () => {
          if (tab === 'watches') sv.watch = it.key; else sv.outfit = it.key;
          Save.save();
          this.flash = { x: cx, y: cy - 40, text: 'Angezogen!' };
          this.refresh();
        };
      }
    } else {
      label = 'Kaufen';
      enabled = sv.money >= it.price;
      color = sec.accent;
      action = () => {
        if (sv.money < it.price) return;
        sv.money -= it.price;
        if (tab === 'watches') { sv.watches.push(it.key); sv.watch = it.key; }
        else if (tab === 'cars') sv.cars.push(it.key);
        else { sv.outfits.push(it.key); sv.outfit = it.key; }
        Save.save();
        Sfx.cash(this);
        this.flash = { x: cx, y: cy - 40, text: tab === 'cars' ? 'Gekauft!' : 'Gekauft & angezogen!' };
        this.refresh();
      };
    }
    const b = UI.button(this, cx, cy + 68, 184, 32, label, () => action && action(), { color, size: 14 });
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

// Tagesaufgaben – am Tagesanfang und über den «Aufgaben»-Knopf (Spiel ist solange pausiert)
class TasksScene extends Phaser.Scene {
  constructor() { super('Tasks'); }
  init(d) { this.intro = !!(d && d.intro); this.closing = false; }

  create() {
    UI.cam(this);
    const game = this.scene.get('Game');
    const tasks = game.tasks || [];
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.6).setOrigin(0).setInteractive();
    UI.panel(this, 190, 46, 580, 448);
    const title = UI.text(this, 496, 62, this.intro ? `Tag ${game.day} – deine Tagesaufgaben` : 'Tagesaufgaben', 27, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    UI.img(this, 496 - title.width / 2 - 24, 80, 'ic_list', 1.5);
    UI.text(this, 480, 98, 'Je schwerer die Aufgabe, desto mehr Geld!', 16, '#2e7d32', { fontStyle: 'bold' }).setOrigin(0.5, 0);

    tasks.forEach((tk, i) => {
      const y = 134 + i * 92;
      const g = this.add.graphics();
      const bg = tk.state === 'done' ? 0xe8f5e9 : tk.state === 'failed' ? 0xffebee : 0xffffff;
      g.fillStyle(bg, 0.9).fillRoundedRect(214, y, 532, 80, 12);
      g.lineStyle(2, tk.state === 'done' ? 0x66bb6a : tk.state === 'failed' ? 0xe57373 : 0xd7ccc8, 1).strokeRoundedRect(214, y, 532, 80, 12);
      g.fillStyle(0xf5e6c8, 1).fillCircle(252, y + 40, 24);
      UI.img(this, 252, y + 40, tk.def.icon, 1.25);
      UI.text(this, 288, y + 10, taskText(tk), 17, '#1d1d1d', { fontStyle: 'bold', wordWrap: { width: 300 } });

      const clean = tk.def.kind === 'clean';
      const prog = tk.def.money ? `${fmtMoney(tk.val)} / ${fmtMoney(tk.n)}` : `${tk.val} / ${tk.n}`;
      const barY = y + 62;
      const bar = UI.bar(this, 288, barY, 190, 10);
      bar.set(tk.n ? tk.val / tk.n : 0, tk.state === 'failed' ? 0xbdbdbd : tk.state === 'done' || tk.state === 'holding' ? 0x66bb6a : 0xffb300);
      UI.text(this, 486, barY - 8, clean ? `${tk.def.need}: ${prog}` : prog, 12.5, '#5d4037', { fontStyle: 'bold' });

      const dot = this.add.graphics();
      UI.taskDot(dot, 712, y + 28, 13, tk);
      let st, col;
      if (tk.state === 'done') { st = 'Geschafft!'; col = '#2e7d32'; }
      else if (tk.state === 'failed') { st = 'Verpasst'; col = '#c62828'; }
      else if (tk.state === 'holding') { st = 'Bis 18:00\ndurchhalten!'; col = '#558b2f'; }
      else { st = '+' + fmtMoney(tk.def.reward); col = '#b8860b'; }
      UI.text(this, 712, y + 46, st, 12.5, col, { fontStyle: 'bold', align: 'center' }).setOrigin(0.5, 0);

      // Schwierigkeit (Leicht / Mittel / Schwer) + Belohnung
      const lv = TASK_LEVELS[tk.def.level];
      const chip = UI.text(this, 288, y + 38, lv.name, 11, '#ffffff', { fontStyle: 'bold', padding: { x: 6, y: 1 } });
      const cg = this.add.graphics();
      cg.fillStyle(lv.color, 1).fillRoundedRect(288, y + 38, chip.width, chip.height, 6);
      chip.setDepth(1);
      UI.text(this, 294 + chip.width, y + 38, `${fmtMoney(tk.def.reward)} Belohnung`, 12, lv.css, { fontStyle: 'bold' });
    });

    const hint = this.intro
      ? 'Den Fortschritt siehst du jederzeit oben rechts bei «Aufgaben».'
      : 'Die Zeit ist angehalten, solange diese Liste offen ist.';
    UI.text(this, 480, 412, hint, 13, '#6d4c41', { fontStyle: 'italic' }).setOrigin(0.5, 0);
    UI.button(this, 480, 458, 220, 46, this.intro ? "Los geht's!" : 'Weiter', () => this.close(), { color: 0x81c784, size: 20 });
    this.input.keyboard.on('keydown-ESC', () => this.close());
    this.input.keyboard.on('keydown-ENTER', () => this.close());
    this.input.keyboard.on('keydown-SPACE', () => this.close());
  }

  close() {
    if (this.closing) return;
    this.closing = true;
    this.scene.stop();
    this.scene.resume('Game');
  }
}

// Kleine Ja/Nein-Frage über dem Spiel (das Spiel ist solange pausiert)
class ConfirmScene extends Phaser.Scene {
  constructor() { super('Confirm'); }
  init(d) { this.d = d; this.closing = false; }

  create() {
    UI.cam(this);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.55).setOrigin(0).setInteractive();
    UI.panel(this, 270, 110, 420, 320);
    UI.text(this, 480, 128, this.d.title, 26, '#1d1d1d', { fontStyle: 'bold' }).setOrigin(0.5, 0);
    let y = 170;
    if (this.d.icon) { UI.img(this, 480, y + 24, this.d.icon, 1.6); y += 56; }
    UI.text(this, 480, y, this.d.text, 16, '#333333', { align: 'center', lineSpacing: 4 }).setOrigin(0.5, 0);
    UI.button(this, 385, 392, 170, 46, this.d.no || 'Nein', () => this.close(false), { color: 0x90a4ae });
    UI.button(this, 575, 392, 170, 46, this.d.yes || 'Ja', () => this.close(true), { color: 0x81c784 });
    this.input.keyboard.on('keydown-ESC', () => this.close(false));
    this.input.keyboard.on('keydown-ENTER', () => this.close(true));
  }

  close(yes) {
    if (this.closing) return;
    this.closing = true;
    this.time.delayedCall(10, () => {
      this.scene.stop();
      this.scene.resume('Game');
      if (yes && this.d.onYes) this.d.onYes();
    });
  }
}
