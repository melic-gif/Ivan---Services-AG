// Erstellt alle Grafiken als Platzhalter-Texturen.
// Später kann man jede Textur durch ein eigenes Bild ersetzen:
//   this.load.image('ivan', 'assets/ivan.png');  (gleicher Name = wird automatisch verwendet)
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Hier können eigene Bilder geladen werden, z.B.:
    // this.load.image('ivan', 'assets/ivan.png');
  }

  create() {
    Save.load();
    this.makePeople();
    this.makeCars();
    this.makeIcons();
    this.makeMisc();
    this.scene.start('Menu');
  }

  gfx() { return this.make.graphics({ x: 0, y: 0 }, false); }

  has(key) { return this.textures.exists(key); }

  // ---------- Personen (von oben gesehen, Blick nach rechts) ----------
  person(key, shirt, hair, cap) {
    if (this.has(key)) return;
    const g = this.gfx();
    // Schatten
    g.fillStyle(0x000000, 0.18);
    g.fillEllipse(17, 18, 30, 30);
    // Schultern / Körper
    g.fillStyle(shirt, 1);
    g.fillEllipse(16, 16, 20, 28);
    // Arme
    g.fillStyle(0xf1c27d, 1);
    g.fillCircle(19, 4, 3.5);
    g.fillCircle(19, 28, 3.5);
    // Kopf
    g.fillStyle(0xf1c27d, 1);
    g.fillCircle(17, 16, 8);
    // Haare / Mütze
    if (cap) {
      g.fillStyle(cap, 1);
      g.fillCircle(15, 16, 8);
      g.fillRoundedRect(17, 10, 10, 12, 4); // Schirm nach vorne
    } else {
      g.fillStyle(hair, 1);
      g.fillCircle(14, 16, 7.5);
    }
    g.generateTexture(key, 34, 32);
    g.destroy();
  }

  makePeople() {
    // Ivan: blaues Überkleid, rote Mütze
    this.person('ivan', 0x2f5fa8, 0x3b2a1a, 0xd62828);
    const shirts = [0x2a9d8f, 0xe76f51, 0x8338ec, 0xffbe0b, 0x3a86ff, 0x6c757d, 0xff006e, 0x52b788];
    const hairs = [0x3b2a1a, 0x111111, 0xd4a373, 0x8d5524, 0xbbbbbb, 0x6f1d1b, 0x222222, 0xe9c46a];
    for (let i = 0; i < shirts.length; i++) this.person('person' + i, shirts[i], hairs[i], null);
  }

  // ---------- Autos (von oben, Front nach rechts) ----------
  car(key, color, len = 60, wid = 30) {
    if (this.has(key)) return;
    const g = this.gfx();
    const pad = 4;
    // Schatten
    g.fillStyle(0x000000, 0.25);
    g.fillRoundedRect(pad + 2, pad + 3, len, wid, 8);
    // Räder
    g.fillStyle(0x111111, 1);
    g.fillRect(pad + 8, pad - 2, 12, 6);
    g.fillRect(pad + len - 20, pad - 2, 12, 6);
    g.fillRect(pad + 8, pad + wid - 4, 12, 6);
    g.fillRect(pad + len - 20, pad + wid - 4, 12, 6);
    // Karosserie
    g.fillStyle(color, 1);
    g.fillRoundedRect(pad, pad, len, wid, 8);
    // Windschutzscheibe & Heckscheibe
    g.fillStyle(0x9fd3ff, 1);
    g.fillRoundedRect(pad + len * 0.58, pad + 4, len * 0.14, wid - 8, 3);
    g.fillStyle(0x7fb8e0, 1);
    g.fillRoundedRect(pad + len * 0.16, pad + 5, len * 0.1, wid - 10, 3);
    // Dach
    const dark = Phaser.Display.Color.IntegerToColor(color).darken(15).color;
    g.fillStyle(dark, 1);
    g.fillRoundedRect(pad + len * 0.28, pad + 4, len * 0.29, wid - 8, 4);
    // Scheinwerfer
    g.fillStyle(0xfff3b0, 1);
    g.fillRect(pad + len - 4, pad + 3, 4, 6);
    g.fillRect(pad + len - 4, pad + wid - 9, 4, 6);
    g.generateTexture(key, len + pad * 2 + 2, wid + pad * 2 + 2);
    g.destroy();
  }

  makeCars() {
    CUSTOMER_CAR_COLORS.forEach((c, i) => this.car('ccar' + i, c, 60, 30));
    CARS.forEach((c) => this.car('lux_' + c.key, c.color, c.len, c.key === 'stretch' ? 30 : 32));
  }

  // ---------- Symbole ----------
  makeIcons() {
    let g;
    // Pizza (gebacken)
    const pizza = (key, crust, sauce, cheese, dots, dotColor) => {
      if (this.has(key)) return;
      g = this.gfx();
      g.fillStyle(crust, 1); g.fillCircle(14, 14, 13);
      g.fillStyle(sauce, 1); g.fillCircle(14, 14, 10.5);
      if (cheese) { g.fillStyle(cheese, 1); g.fillCircle(14, 14, 9); }
      if (dots) {
        g.fillStyle(dotColor, 1);
        [[10, 10], [18, 11], [13, 18], [19, 17], [8, 16]].forEach(([x, y]) => g.fillCircle(x, y, 2.2));
      }
      g.generateTexture(key, 28, 28); g.destroy();
    };
    pizza('ic_pizza', 0xd9a05b, 0xd9442b, 0xffd34d, true, 0xb3262e);
    pizza('ic_raw', 0xf3e2c0, 0xe57a5f, 0xfff1b8, true, 0xc96a6f);
    pizza('ic_burnt', 0x2b2b2b, 0x1a1a1a, 0x333333, true, 0x111111);

    // Auto-Symbol
    g = this.gfx();
    g.fillStyle(0x111111, 1); g.fillCircle(8, 20, 4); g.fillCircle(20, 20, 4);
    g.fillStyle(0x3b82c4, 1); g.fillRoundedRect(2, 10, 24, 9, 3); g.fillRoundedRect(7, 5, 13, 8, 3);
    g.fillStyle(0x9fd3ff, 1); g.fillRect(9, 7, 4, 5); g.fillRect(15, 7, 4, 5);
    g.generateTexture('ic_car', 28, 26); g.destroy();

    // Tür
    g = this.gfx();
    g.fillStyle(0x6b4226, 1); g.fillRoundedRect(6, 2, 16, 24, 2);
    g.fillStyle(0x8b5a2b, 1); g.fillRect(9, 5, 10, 8); g.fillRect(9, 15, 10, 8);
    g.fillStyle(0xffd34d, 1); g.fillCircle(18, 15, 1.8);
    g.generateTexture('ic_door', 28, 28); g.destroy();

    // Karton
    g = this.gfx();
    g.fillStyle(0xc8a165, 1); g.fillRect(3, 8, 22, 17);
    g.fillStyle(0xa9844f, 1); g.fillRect(3, 8, 22, 4); g.fillRect(12, 8, 4, 17);
    g.lineStyle(1, 0x7a5c33, 1); g.strokeRect(3, 8, 22, 17);
    g.generateTexture('ic_box', 28, 28); g.destroy();

    // Uhr
    g = this.gfx();
    g.fillStyle(0x444444, 1); g.fillRect(10, 1, 8, 26);
    g.fillStyle(0xffffff, 1); g.fillCircle(14, 14, 9);
    g.lineStyle(2, 0x222222, 1); g.strokeCircle(14, 14, 9);
    g.lineBetween(14, 14, 14, 8); g.lineBetween(14, 14, 18, 15);
    g.generateTexture('ic_watch', 28, 28); g.destroy();

    // Münze
    g = this.gfx();
    g.fillStyle(0xc9971c, 1); g.fillCircle(12, 12, 11);
    g.fillStyle(0xf2c94c, 1); g.fillCircle(12, 12, 9);
    g.fillStyle(0xc9971c, 1); g.fillRect(10, 6, 4, 12);
    g.generateTexture('ic_coin', 24, 24); g.destroy();

    // Laptop
    g = this.gfx();
    g.fillStyle(0x555555, 1); g.fillRoundedRect(4, 3, 20, 14, 2);
    g.fillStyle(0x9fd3ff, 1); g.fillRect(6, 5, 16, 10);
    g.fillStyle(0x777777, 1); g.fillRoundedRect(1, 18, 26, 5, 2);
    g.generateTexture('ic_laptop', 28, 26); g.destroy();

    // Stern
    g = this.gfx();
    const star = (cx, cy, r1, r2) => {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? r1 : r2;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        pts.push({ x: cx + Math.cos(a) * r, y: cy + Math.sin(a) * r });
      }
      return pts;
    };
    g.fillStyle(0xffc107, 1); g.fillPoints(star(16, 16, 15, 6.5), true);
    g.generateTexture('ic_star', 32, 32); g.clear();
    g.fillStyle(0x666666, 1); g.fillPoints(star(16, 16, 15, 6.5), true);
    g.generateTexture('ic_star_off', 32, 32); g.destroy();

    // Werkzeug (Schraubenschlüssel)
    g = this.gfx();
    g.fillStyle(0x9aa5b1, 1);
    g.fillCircle(11, 7, 6.5);
    g.fillRect(8.5, 9, 5, 17);
    g.fillStyle(0x333333, 1);
    g.fillRect(9.5, 0, 3, 6);
    g.generateTexture('ic_tool', 22, 28); g.destroy();

    // Sprechblase
    g = this.gfx();
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(2, 2, 40, 32, 8);
    g.fillTriangle(16, 33, 26, 33, 18, 42);
    g.lineStyle(2, 0x333333, 1);
    g.strokeRoundedRect(2, 2, 40, 32, 8);
    g.generateTexture('bubble', 44, 44); g.destroy();

    // Pfeile für Knöpfe
    g = this.gfx();
    g.fillStyle(0x1d1d1d, 1); g.fillTriangle(26, 4, 26, 36, 4, 20);
    g.generateTexture('tri_left', 30, 40); g.clear();
    g.fillStyle(0x1d1d1d, 1); g.fillTriangle(4, 4, 4, 36, 26, 20);
    g.generateTexture('tri_right', 30, 40); g.destroy();

    // Belag-Stücke für die Pizza
    TOPPINGS.forEach((t) => {
      g = this.gfx();
      g.fillStyle(t.color, 1);
      if (t.key === 'kaese') { g.fillRoundedRect(1, 4, 16, 9, 3); }
      else if (t.key === 'pilze') { g.fillCircle(9, 7, 7); g.fillStyle(0xa58b68, 1); g.fillRect(7, 9, 4, 7); }
      else if (t.key === 'peperoni') { g.fillRoundedRect(2, 6, 14, 6, 3); }
      else if (t.key === 'oliven') { g.fillCircle(9, 9, 6); g.fillStyle(0x6d6d6d, 1); g.fillCircle(9, 9, 2.5); }
      else if (t.key === 'schinken') { g.fillRoundedRect(1, 2, 16, 13, 5); }
      else { g.fillCircle(9, 9, 8); g.fillStyle(0x7d1a20, 1); g.fillCircle(6, 7, 1.5); g.fillCircle(11, 11, 1.5); }
      g.generateTexture('top_' + t.key, 18, 18); g.destroy();
    });
  }

  makeMisc() {
    const g = this.gfx();
    g.fillStyle(0x9e9e9e, 0.8); g.fillCircle(8, 8, 8);
    g.generateTexture('smoke', 16, 16); g.clear();
    g.fillStyle(0xffffff, 1); g.fillCircle(4, 4, 4);
    g.generateTexture('dot', 8, 8); g.destroy();
  }
}
