// ============================================================
//  Menü, Anleitung, Tagesabrechnung, Luxus-Boutique, Pause
// ============================================================

class MenuScene extends Phaser.Scene {
  constructor() { super('Menu'); }

  create() {
    UI.cam(this);
    const sv = Save.data;
    UI.img(this, 0, 0, 'world_bg').setOrigin(0);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0d111b, 0.62).setOrigin(0);
    UI.vignette(this);

    // Titel
    UI.text(this, GAME_W / 2, 58, 'Ivan macht das schon', 52, '#ffd166', { fontStyle: '700', stroke: '#1f2430', strokeThickness: 10 })
      .setOrigin(0.5).setShadow(0, 4, 'rgba(0,0,0,0.45)', 6, true, true);
    UI.pill(this, GAME_W / 2, 108, 'Pizza backen · Autos flicken · Türen einbauen · online verkaufen', 15, '#ffffff', 0x1f2430, 0xe0b23a);

    // Ivan im Scheinwerferlicht
    const glow = this.add.graphics();
    for (let r = 150; r > 0; r -= 10) { glow.fillStyle(0xffd166, 0.018); glow.fillCircle(250, 330, r); }
    const shadow = this.add.ellipse(250, 458, 130, 24, 0x000000, 0.35);
    const ivan = this.add.image(250, 462, Art.ensureIvanBig(this, sv.outfit, sv.watch)).setOrigin(0.5, 1).setScale(0.6);
    this.tweens.add({ targets: ivan, y: 455, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: shadow, scaleX: 0.9, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const w = sv.watch ? WATCHES.find((x) => x.key === sv.watch) : null;
    const outfit = CLOTHES.find((c) => c.key === sv.outfit);
    const plate = this.add.graphics();
    plate.fillStyle(0x000000, 0.3).fillRoundedRect(147, 474, 210, 56, 14);
    plate.fillStyle(0x1f2430, 0.97).fillRoundedRect(145, 470, 210, 56, 14);
    plate.lineStyle(2, 0xe0b23a, 0.9).strokeRoundedRect(145, 470, 210, 56, 14);
    UI.text(this, 250, 489, 'Ivan Knezevic', 19, '#ffffff', { fontStyle: '700' }).setOrigin(0.5);
    UI.text(this, 250, 511, w ? 'trägt: ' + w.name : 'im Outfit: ' + (outfit ? outfit.name : 'Hemd & Weste'), 12, '#e0b23a', { fontStyle: '700' }).setOrigin(0.5);

    // Rechte Seite: Knöpfe + Fortschritt
    UI.panel(this, 500, 148, 380, 374, 0x1f2430, 0.94, 0xe0b23a);
    UI.button(this, 690, 196, 330, 60, `Spielen – Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261, size: 25 });
    UI.button(this, 606, 262, 162, 46, 'Einkaufen', () => this.scene.start('Shop', { inGame: false, section: 'all' }), { color: 0xe0b23a, size: 17 });
    UI.button(this, 774, 262, 162, 46, "So geht's", () => { this.scene.pause(); this.scene.launch('Help', { back: 'Menu' }); }, { color: 0x90caf9, size: 17 });

    UI.text(this, 690, 300, 'Dein Fortschritt', 13, '#b0bec5', { fontStyle: '700' }).setOrigin(0.5, 0);
    const tiles = [
      ['ic_coin', fmtMoney(sv.money), 'Kontostand'],
      ['ic_star', fmtMoney(sv.bestDay), 'Bester Tag'],
      ['ic_watch', `${sv.watches.length} / ${WATCHES.length}`, 'Uhren'],
      ['ic_shirt', `${sv.outfits.length} / ${CLOTHES.length}`, 'Kleider'],
      ['ic_car', `${sv.cars.length} / ${CARS.length}`, 'Autos'],
      ['ic_park', `${(sv.parking || []).filter(Boolean).length} / ${L.parkSpots.length}`, 'Parkplätze'],
    ];
    tiles.forEach(([icon, val, label], i) => {
      const x = 522 + (i % 3) * 114, y = 322 + Math.floor(i / 3) * 58;
      const g = this.add.graphics();
      g.fillStyle(0x2a3040, 1).fillRoundedRect(x, y, 108, 50, 10);
      g.lineStyle(1, 0x41495e, 1).strokeRoundedRect(x, y, 108, 50, 10);
      const ic = UI.img(this, x + 18, y + 25, icon, 0.85);
      UI.fit(ic, 26);
      const vt = UI.text(this, x + 34, y + 9, val, 14, '#ffe066', { fontStyle: '700' });
      for (let fs = 13; vt.width > 70 && fs >= 9; fs--) vt.setFontSize(fs);
      UI.text(this, x + 34, y + 29, label, 11, '#b0bec5', { fontStyle: '500' });
    });

    let confirm = false;
    const reset = UI.button(this, 690, 488, 200, 32, 'Neu anfangen', () => {
      if (!confirm) { confirm = true; reset.setLabel('Wirklich? Nochmal tippen').setColor(0xe57373); return; }
      Save.reset();
      this.scene.restart();
    }, { color: 0x78909c, size: 13 });
  }
}

class HelpScene extends Phaser.Scene {
  constructor() { super('Help'); }
  init(data) { this.back = data && data.back; }

  create() {
    UI.cam(this);
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x000000, 0.62).setOrigin(0).setInteractive();
    UI.panel(this, 40, 18, 880, 504);
    UI.text(this, 480, 30, "So geht's", 28, '#1d1d1d', { fontStyle: '700' }).setOrigin(0.5, 0);

    // Breite eines Leerzeichens messen (damit der fette Anfang genau vor dem Text steht)
    const m1 = UI.text(this, 0, -100, 'a' + '\u00A0'.repeat(20) + 'a', 14, '#000'), m2 = UI.text(this, 0, -100, 'aa', 14, '#000');
    const spaceW = Math.max(2, (m1.width - m2.width) / 20);
    m1.destroy(); m2.destroy();
    const col = (x, y, title, items, width) => {
      UI.text(this, x, y, title, 16, '#e65100', { fontStyle: '700' });
      y += 26;
      items.forEach(([icon, head, text]) => {
        const ic = UI.img(this, x + 13, y + 11, icon, 0.8);
        UI.fit(ic, 24);
        const t = UI.text(this, x + 32, y, '', 14, '#333333', { wordWrap: { width: width - 32 }, lineSpacing: 1 });
        t.setText(head ? `${head} ${text}` : text);
        if (head) {
          // Stichwort fett davor
          const h = UI.text(this, x + 32, y, head, 14, '#1d1d1d', { fontStyle: '700' });
          t.setText('\u00A0'.repeat(Math.ceil((h.width + 5) / spaceW)) + text);
        }
        y += Math.max(26, t.height + 11);
      });
      return y;
    };
    col(64, 72, 'Die Aufträge', [
      ['ic_pizza', 'Pizza:', 'am Arbeitstisch belegen → in den Ofen → rechtzeitig raus (grün!) → an der Theke abgeben.'],
      ['ic_car', 'Auto:', 'in die Werkstatt laufen, Fehler finden, Werkzeug wählen, Schrauben anziehen.'],
      ['ic_door', 'Tür:', 'über die Strasse zum blinkenden Haus und die Tür gerade einbauen.'],
      ['ic_laptop', 'Online:', 'am Laptop Foto, Titel und Preis machen. Später schreiben Käufer – verhandeln!'],
      ['ic_list', 'Tagesaufgaben:', "3 pro Tag (oben rechts). Leicht 2'000, mittel bis 5'000, schwer bis 8'000 Fr.!"],
      ['ic_star', 'Stammkunden:', 'Axel der Franzose, Daniele der Immobilienhai (zahlt doppelt!), Bösch und Barbara.'],
    ], 400);
    col(496, 72, 'Gut zu wissen', [
      ['ic_raw', 'Zwei Hände:', 'Mit einer Pizza in der Hand kann Ivan nichts anderes tun. Oben «In den Ofen» / «Abgeben» tippen.'],
      ['ic_pizza', 'Ofen voll?', 'Fertige Pizza wird getauscht, sonst wartet die neue am Ofen und rutscht selbst rein.'],
      ['ic_burnt', 'Verbrannt?', 'Nach 2 Sekunden ist die Pizza weg – und der Kunde geht wütend.'],
      ['ic_watch', 'Die Zeit läuft', 'immer weiter, auch in den Minispielen. Behalte den Ofen im Blick!'],
      ['ic_shirt', 'Einkaufen:', 'gegenüber im Kleider-Shop und in der Luxus-Boutique (Uhren, Autos).'],
      ['ic_park', 'Parkplätze:', "kaufen (1'000 Fr.) = 150 Fr. Miete pro Tag. Alle paar Tage putzen!"],
    ], 400);

    const g = this.add.graphics();
    g.fillStyle(0xf5e6c8, 1).fillRoundedRect(64, 420, 832, 40, 10);
    UI.text(this, 480, 440, 'Antippen / Klicken = hinlaufen und benutzen   ·   PC: WASD = laufen, E / Leertaste = benutzen, ESC = Pause', 12.5, '#5d4037', { fontStyle: '700' }).setOrigin(0.5);
    UI.button(this, 480, 490, 200, 42, 'Alles klar!', () => {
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
    this.add.rectangle(0, 0, GAME_W, GAME_H, 0x0b1020, 0.68).setOrigin(0);
    UI.panel(this, 130, 14, 700, 512);
    UI.text(this, 480, 28, `Feierabend – Tag ${this.d.day}`, 29, '#1d1d1d', { fontStyle: '700' }).setOrigin(0.5, 0);

    const score = s.happy / Math.max(1, s.happy + s.angry + s.open * 0.5);
    const stars = s.happy === 0 ? 1 : clamp(Math.round(score * 5), 1, 5);
    for (let i = 0; i < 5; i++) {
      const st = this.add.image(400 + i * 40, 88, i < stars ? 'ic_star' : 'ic_star_off').setScale(0);
      this.tweens.add({ targets: st, scale: 1.1 / HD, duration: 250, delay: 200 + i * 120, ease: 'Back.easeOut' });
    }
    const comments = ['Puh, harter Tag…', 'Da geht noch mehr.', 'Ganz okay.', 'Sehr gut gemacht!', 'Ivan ist der Beste!'];
    UI.text(this, 480, 110, comments[stars - 1], 16, '#6d4c41', { fontStyle: '500' }).setOrigin(0.5, 0);

    // Zwei Karten: links die Arbeit, rechts das Geld
    const card = (x, y, w, h, title) => {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 0.75).fillRoundedRect(x, y, w, h, 12);
      g.lineStyle(1.5, 0xd7ccc8, 1).strokeRoundedRect(x, y, w, h, 12);
      UI.text(this, x + 14, y + 10, title, 15, '#e65100', { fontStyle: '700' });
    };
    const top = 142, ch = 270;
    card(152, top, 316, ch, 'Arbeit');
    card(484, top, 324, ch, 'Geld');

    const rowL = (i, icon, label, val, color) => {
      const y = top + 46 + i * 31;
      if (icon) { const ic = UI.img(this, 176, y, icon, 0.7); UI.fit(ic, 22); }
      UI.text(this, 196, y, label, 14, '#333333', { fontStyle: '500' }).setOrigin(0, 0.5);
      UI.text(this, 452, y, String(val), 15, color || '#1d1d1d', { fontStyle: '700' }).setOrigin(1, 0.5);
    };
    rowL(0, 'ic_pizza', 'Pizzas ausgeliefert', s.served.pizza);
    rowL(1, 'ic_car', 'Autos repariert', s.served.car);
    rowL(2, 'ic_door', 'Türen eingebaut', s.served.door);
    rowL(3, 'ic_laptop', 'Online verkauft', s.served.online);
    rowL(4, 'ic_heart', 'Kunden zufrieden', s.happy, '#2e7d32');
    rowL(5, 'ic_anger', 'Kunden verärgert', s.angry, s.angry ? '#c62828' : null);
    rowL(6, 'ic_burnt', `Verbrannt · unerledigt`, `${s.burnt} · ${s.open}`, s.burnt ? '#c62828' : null);

    const jobs = s.earned - (s.taskBonus || 0) - (s.lateSales || 0) - (s.parkRent || 0);
    const money = [['Aufträge', fmtMoney(jobs)]];
    if (s.tasks) money.push(['tasks', '+' + fmtMoney(s.taskBonus || 0)]);
    if (s.lateSales > 0) money.push(['Nach Feierabend verkauft', fmtMoney(s.lateSales)]);
    if (s.parkOwned) money.push([`Parkplatz-Miete (${s.parkOwned - s.parkDirty}/${s.parkOwned} sauber)`, fmtMoney(s.parkRent)]);
    money.forEach(([k, v], i) => {
      const y = top + 46 + i * 31;
      if (k === 'tasks') {
        UI.text(this, 500, y, `Tagesaufgaben ${s.tasksDone}/${s.tasks.length}`, 14, '#333333', { fontStyle: '500' }).setOrigin(0, 0.5);
        const g = this.add.graphics();
        s.tasks.forEach((t, j) => UI.taskDot(g, 652 + j * 19, y, 7.5, { state: t.state, val: 0, n: 1 }));
        UI.text(this, 792, y, v, 15, s.tasksDone ? '#2e7d32' : '#1d1d1d', { fontStyle: '700' }).setOrigin(1, 0.5);
        return;
      }
      UI.text(this, 500, y, k, 14, '#333333', { fontStyle: '500' }).setOrigin(0, 0.5);
      UI.text(this, 792, y, v, 15, '#1d1d1d', { fontStyle: '700' }).setOrigin(1, 0.5);
    });
    if (s.parkDirty) {
      const y = top + 46 + money.length * 31;
      UI.text(this, 500, y, `${s.parkDirty} dreckig – dort keine Miete!`, 13, '#c62828', { fontStyle: '700' }).setOrigin(0, 0.5);
    }
    const g = this.add.graphics();
    g.lineStyle(1.5, 0xd7ccc8, 1).lineBetween(500, top + 196, 792, top + 196);
    UI.text(this, 500, top + 218, 'Verdient heute', 18, '#1d1d1d', { fontStyle: '700' }).setOrigin(0, 0.5);
    UI.text(this, 792, top + 218, fmtMoney(s.earned), 20, '#2e7d32', { fontStyle: '700' }).setOrigin(1, 0.5);
    UI.text(this, 500, top + 246, 'Kontostand', 14, '#5d4037', { fontStyle: '500' }).setOrigin(0, 0.5);
    UI.text(this, 792, top + 246, fmtMoney(sv.money), 15, '#1d1d1d', { fontStyle: '700' }).setOrigin(1, 0.5);

    UI.button(this, 360, 466, 220, 48, 'Einkaufen', () => this.scene.start('Shop', { inGame: false, section: 'all' }), { color: 0xe0b23a });
    UI.button(this, 600, 466, 220, 48, `Tag ${sv.day} starten`, () => this.scene.start('Game'), { color: 0xf4a261 });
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
      UI.button(this, GAME_W / 2, 506, 300, 42, 'Zurück in den Laden', () => this.leave(), { color: 0xf4a261 });
      UI.text(this, GAME_W / 2 + 166, 506, 'Beim Einkaufen\nsteht die Zeit still.', 11, '#b0bec5', { fontStyle: '500' }).setOrigin(0, 0.5);
      this.input.keyboard.on('keydown-ESC', () => this.leave());
    } else {
      UI.button(this, 160, 506, 200, 42, 'Zum Menü', () => this.scene.start('Menu'), { color: 0x90a4ae });
      UI.button(this, 800, 506, 240, 42, `Weiter: Tag ${sv.day}`, () => this.scene.start('Game'), { color: 0xf4a261 });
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
      const tt = UI.text(this, 288, y + 8, taskText(tk), 17, '#1d1d1d', { fontStyle: 'bold', wordWrap: { width: 330 } });
      if (tt.height > 26) tt.setFontSize(14);
      const chipY = Math.max(y + 36, y + 8 + tt.height + 4);

      const clean = tk.def.kind === 'clean';
      const prog = tk.def.money ? `${fmtMoney(tk.val)} / ${fmtMoney(tk.n)}` : `${tk.val} / ${tk.n}`;
      const barY = chipY + 26;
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
      const chip = UI.text(this, 288, chipY, lv.name, 11, '#ffffff', { fontStyle: 'bold', padding: { x: 6, y: 1 } });
      const cg = this.add.graphics();
      cg.fillStyle(lv.color, 1).fillRoundedRect(288, chipY, chip.width, chip.height, 6);
      chip.setDepth(1);
      UI.text(this, 294 + chip.width, chipY, `${fmtMoney(tk.def.reward)} Belohnung`, 12, lv.css, { fontStyle: 'bold' });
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
