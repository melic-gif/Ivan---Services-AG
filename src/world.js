// ============================================================
//  Spielwelt: Aufteilung (Layout) und Zeichnungen der Umgebung
//  Ansicht: schräg von oben (3/4), Häuser zeigen ihre Fassade.
// ============================================================

const L = {
  hudH: 46,
  // obere Häuserreihe
  buildings: [
    { cx: 96,  type: 'house', wall: '#f3e3c3', roof: '#b5523b', door: '#8b5a2b', shutter: '#5b8c5a' },
    { cx: 288, type: 'house', wall: '#dfe9f2', roof: '#4f5d75', door: '#3b5b8c', shutter: '#c0392b' },
    { cx: 480, type: 'house', wall: '#f6d8c8', roof: '#8e3b2f', door: '#6d4c41', shutter: '#2a9d8f' },
    { cx: 672, type: 'mode' },
    { cx: 864, type: 'boutique' },
  ],
  bW: 172,
  bTop: 52,
  bBase: 196,
  doorSpotY: 216,
  // Strasse
  road1: 222, road2: 290,
  laneLow: 288, laneHigh: 272,
  // Mietparkplätze am oberen Strassenrand (Auto steht mit den Rädern bei y = 252)
  parkSpots: [56, 160, 264, 520, 624, 728].map((cx) => ({ cx, base: 252 })),
  parkSpotY: 272,
  // Ivans Seite
  walk2: 330,
  shop: { x1: 20, x2: 460, y1: 330, y2: 540 },
  counter: { x: 40, w: 290, base: 358 },
  counterSpot: { x: 236, y: 380 },
  doorGap: { x1: 360, x2: 440 },
  prep: { cx: 82, w: 84, base: 448 },
  oven: { cx: 206, w: 112, base: 448 },
  laptop: { cx: 338, w: 92, base: 448 },
  prepSpot: { x: 82, y: 476 },
  ovenSpot: { x: 206, y: 476 },
  laptopSpot: { x: 338, y: 476 },
  ovenSlots: [{ x: 188, y: 420 }, { x: 224, y: 420 }],
  bays: [{ cx: 534, base: 438 }, { cx: 648, base: 438 }],
  baySpotY: 478,
  luxSlots: [
    { x: 772, y: 398 }, { x: 892, y: 398 },
    { x: 772, y: 462 }, { x: 892, y: 462 },
    { x: 772, y: 526 }, { x: 892, y: 526 },
  ],
  // Kunden
  queueY: 318,
  queueX: [316, 272, 228, 184],
  benchX: [62, 104, 146],
  leaveY: 302,
};

// Hindernisse für Ivans Füsse (x, y, w, h)
const BLOCKERS = [
  [0, 40, 960, 158],                 // Häuserreihe
  [14, 326, 26, 14], [330, 326, 30, 14], [440, 326, 26, 14], // Ladenfront
  [40, 328, 290, 30],                // Theke
  [14, 326, 14, 218], [452, 326, 14, 218], [14, 534, 452, 12], // Ladenwände
  [40, 402, 84, 46],                 // Arbeitstisch
  [150, 400, 112, 48],               // Ofen
  [292, 402, 92, 46],                // Laptop-Tisch
  [700, 340, 12, 204],               // Hecke Werkstatt | Parkplatz
  [476, 506, 40, 30],                // Werkzeugschrank
  [668, 508, 32, 28],                // Reifenstapel
  [462, 300, 18, 12],                // Werbetafel
];

const World = {
  // ---------------- Hintergrund ----------------
  drawBackground(ctx) {
    // Gärten hinter den Häusern
    const grass = ctx.createLinearGradient(0, 46, 0, 200);
    grass.addColorStop(0, '#7fb86a'); grass.addColorStop(1, '#93c97c');
    ctx.fillStyle = grass; ctx.fillRect(0, 46, 960, 160);
    // Bäume zwischen den Häusern
    [[2, 120], [192, 112], [384, 118], [576, 110], [768, 116], [958, 120]].forEach(([x, y]) => World.tree(ctx, x, y));
    // Gebäude
    L.buildings.forEach((b, i) => {
      if (b.type === 'boutique') World.boutique(ctx, b);
      else if (b.type === 'mode') World.modeShop(ctx, b);
      else World.house(ctx, b, i + 1);
    });

    // Trottoir oben
    World.sidewalk(ctx, 196, 26);
    // Strasse
    const road = ctx.createLinearGradient(0, L.road1, 0, L.road2);
    road.addColorStop(0, '#41444b'); road.addColorStop(1, '#4b4e56');
    ctx.fillStyle = road; ctx.fillRect(0, L.road1, 960, L.road2 - L.road1);
    ctx.fillStyle = 'rgba(255,255,255,0.04)';
    for (let i = 0; i < 400; i++) ctx.fillRect((i * 97) % 960, L.road1 + ((i * 37) % 66), 1.5, 1.5);
    ctx.fillStyle = '#f4f1e8';
    for (let x = 0; x < 960; x += 48) ctx.fillRect(x + 10, 262, 26, 3);
    // Parkplatz-Markierungen
    L.parkSpots.forEach((p) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.cx - 48, 224); ctx.lineTo(p.cx - 48, 255); ctx.lineTo(p.cx + 48, 255); ctx.lineTo(p.cx + 48, 224);
      ctx.stroke();
      Art.text(ctx, 'P', p.cx - 38, 245, 10, 'rgba(255,255,255,0.55)');
    });
    // Fussgängerstreifen
    ctx.fillStyle = '#41444b'; ctx.fillRect(370, L.road1 + 2, 60, 64);
    ctx.fillStyle = '#f4f1e8';
    for (let y = L.road1 + 4; y < L.road2 - 4; y += 11) ctx.fillRect(372, y, 56, 6);
    // Randsteine
    ctx.fillStyle = '#9e9a92'; ctx.fillRect(0, 220, 960, 3); ctx.fillRect(0, 289, 960, 3);
    // Trottoir unten
    World.sidewalk(ctx, 291, 39);

    // ---------- Laden ----------
    const s = L.shop;
    // Boden (Holzdielen)
    ctx.fillStyle = '#d9b48a'; ctx.fillRect(s.x1 + 6, s.y1 + 6, s.x2 - s.x1 - 12, s.y2 - s.y1 - 6);
    for (let y = s.y1 + 6, i = 0; y < s.y2; y += 13, i++) {
      ctx.fillStyle = i % 2 ? '#d2ab80' : '#dcb98f';
      ctx.fillRect(s.x1 + 6, y, s.x2 - s.x1 - 12, 12);
      ctx.fillStyle = 'rgba(120,80,40,0.25)';
      ctx.fillRect(s.x1 + 6, y + 12, s.x2 - s.x1 - 12, 1);
      for (let x = s.x1 + 20 + (i % 3) * 40; x < s.x2 - 6; x += 120) ctx.fillRect(x, y, 1, 12);
    }
    // Teppich mit Logo
    Art.rr(ctx, 120, 488, 240, 40, 8, '#b23a48', '#7a1f2b', 1.5);
    Art.rr(ctx, 126, 493, 228, 30, 6, null, '#e9c46a', 1);
    Art.text(ctx, 'Ivans Alles-Service', 240, 508.5, 14, '#f4e1b5');
    // Wände
    const wall = (x, y, w, h) => { Art.rr(ctx, x, y, w, h, 2, '#8d6e63', OUTLINE, 1); Art.rr(ctx, x + 1, y + 1, w - 2, 3, 1, '#a1887f'); };
    wall(14, 326, 14, 218); wall(452, 326, 14, 218);
    wall(14, 532, 452, 10);
    wall(14, 326, 26, 12); wall(330, 326, 30, 12); wall(440, 326, 26, 12);
    // Türmatte
    Art.rr(ctx, 366, 332, 68, 14, 3, '#6d4c41', OUTLINE, 0.8);
    Art.text(ctx, 'WILLKOMMEN', 400, 339.5, 7, '#d7ccc8');

    // ---------- Werkstatt ----------
    ctx.fillStyle = '#a3a8ad'; ctx.fillRect(466, 330, 236, 210);
    ctx.fillStyle = 'rgba(0,0,0,0.06)';
    for (let i = 0; i < 9; i++) Art.ell(ctx, 490 + (i * 53) % 200, 360 + (i * 71) % 160, 8 + (i % 3) * 4, 4 + (i % 2) * 2, 'rgba(60,60,60,0.12)');
    L.bays.forEach((b) => {
      ctx.strokeStyle = '#f2c14e'; ctx.lineWidth = 3;
      ctx.strokeRect(b.cx - 54, 366, 108, 82);
      // Hebebühne
      Art.rr(ctx, b.cx - 46, b.base - 4, 92, 6, 2, '#607d8b', OUTLINE, 0.8);
    });
    Art.rr(ctx, 520, 338, 140, 20, 5, '#263238', '#f2c14e', 1.5);
    Art.text(ctx, 'WERKSTATT', 590, 348.5, 12, '#f2c14e');

    // Hecke
    Art.rr(ctx, 702, 336, 10, 206, 4, '#4f8a3c', '#2e5e22', 1);

    // ---------- Ivans Parkplatz ----------
    ctx.fillStyle = '#3d4047'; ctx.fillRect(712, 330, 248, 210);
    ctx.strokeStyle = '#e0b23a'; ctx.lineWidth = 2;
    L.luxSlots.forEach((p) => ctx.strokeRect(p.x - 58, p.y - 54, 116, 56));
    Art.rr(ctx, 770, 334, 124, 16, 4, '#1c1c24', '#e0b23a', 1.2);
    Art.text(ctx, 'Ivans Parkplatz', 832, 342.5, 10, '#e0b23a');
  },

  sidewalk(ctx, y, h) {
    ctx.fillStyle = '#d8d2c8'; ctx.fillRect(0, y, 960, h);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)'; ctx.lineWidth = 1;
    for (let x = 0; x < 960; x += 32) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y + h); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, y + h / 2); ctx.lineTo(960, y + h / 2); ctx.stroke();
  },

  tree(ctx, x, y) {
    Art.ell(ctx, x, y + 52, 18, 5, 'rgba(0,0,0,0.18)');
    Art.rr(ctx, x - 4, y + 20, 8, 32, 2, '#6d4c41', OUTLINE, 1);
    Art.ell(ctx, x, y, 26, 24, '#4f8a3c', OUTLINE, 1);
    Art.ell(ctx, x - 10, y + 8, 14, 12, '#5a9a45');
    Art.ell(ctx, x + 9, y - 6, 12, 10, '#6aaa52');
  },

  house(ctx, b, num) {
    const x = b.cx - L.bW / 2, w = L.bW, top = L.bTop, base = L.bBase;
    // Dach
    Art.poly(ctx, [[x - 8, 96], [x + w + 8, 96], [x + w - 14, top], [x + 14, top]], b.roof, OUTLINE, 1.4);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
    for (let yy = top + 9; yy < 96; yy += 9) {
      const inset = 14 - (yy - top) * 22 / 44;
      ctx.beginPath(); ctx.moveTo(x + inset, yy); ctx.lineTo(x + w - inset, yy); ctx.stroke();
    }
    Art.rr(ctx, x + w - 52, top - 12, 16, 22, 2, '#795548', OUTLINE, 1); // Kamin
    // Wand
    Art.rr(ctx, x, 94, w, base - 94, 2, b.wall, OUTLINE, 1.4);
    ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(x + 1, 94, w - 2, 6);
    Art.rr(ctx, x, base - 8, w, 8, 1, Art.shade(b.wall, -0.25), OUTLINE, 1);
    // Fenster
    [x + 21, x + w - 55].forEach((wx) => {
      const ww = 34;
      Art.rr(ctx, wx - 7, 108, 7, 38, 1, b.shutter, OUTLINE, 0.8);
      Art.rr(ctx, wx + ww, 108, 7, 38, 1, b.shutter, OUTLINE, 0.8);
      Art.rr(ctx, wx, 106, ww, 42, 2, '#ffffff', OUTLINE, 1);
      const g = ctx.createLinearGradient(wx, 108, wx + ww, 146);
      g.addColorStop(0, '#cfeeff'); g.addColorStop(1, '#7fb6dc');
      Art.rrPath(ctx, wx + 3, 109, ww - 6, 36, 1); ctx.fillStyle = g; ctx.fill();
      Art.line(ctx, wx + ww / 2, 109, wx + ww / 2, 145, '#ffffff', 2);
      Art.line(ctx, wx + 3, 127, wx + ww - 3, 127, '#ffffff', 2);
      // Blumenkasten
      Art.rr(ctx, wx - 2, 148, ww + 4, 8, 2, '#8d6e63', OUTLINE, 0.8);
      ['#e63946', '#ffbe0b', '#ff70a6'].forEach((c, i) => Art.ell(ctx, wx + 7 + i * 10, 146, 4, 3.5, c, OUTLINE, 0.6));
    });
    // Tür
    World.door(ctx, b.cx, b.door);
    // Hausnummer
    Art.rr(ctx, b.cx - 14, 120, 28, 14, 3, '#1d3557', '#ffffff', 1);
    Art.text(ctx, String(num), b.cx, 127.5, 10, '#ffffff');
    // Treppenstufe
    Art.rr(ctx, b.cx - 22, base - 4, 44, 6, 1, '#bdbdbd', OUTLINE, 0.8);
  },

  door(ctx, cx, color) {
    Art.rr(ctx, cx - 18, 140, 36, 56, 3, '#5d4037', OUTLINE, 1.2);
    Art.rr(ctx, cx - 15, 144, 30, 50, 2, color, OUTLINE, 1);
    Art.rr(ctx, cx - 11, 148, 22, 18, 1.5, Art.shade(color, 0.15));
    Art.rr(ctx, cx - 11, 170, 22, 20, 1.5, Art.shade(color, 0.15));
    Art.ell(ctx, cx + 9, 170, 2, 2, '#ffd34d', OUTLINE, 0.6);
  },

  boutique(ctx, b) {
    const x = b.cx - L.bW / 2, w = L.bW, top = L.bTop + 8, base = L.bBase;
    // Flachdach mit Goldkante
    Art.rr(ctx, x - 4, top, w + 8, 18, 3, '#14141c', '#e0b23a', 2);
    const g = ctx.createLinearGradient(0, top + 18, 0, base);
    g.addColorStop(0, '#2b2b3a'); g.addColorStop(1, '#1b1b26');
    Art.rrPath(ctx, x, top + 16, w, base - top - 16, 2); ctx.fillStyle = g; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 1.4; ctx.stroke();
    // Schild
    Art.rr(ctx, x + 10, top + 24, w - 20, 22, 4, '#0e0e14', '#e0b23a', 1.5);
    Art.text(ctx, 'LUXUS-BOUTIQUE', b.cx, top + 35.5, 12.5, '#f2d27a');
    // Markise
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#14141c' : '#e0b23a';
      ctx.beginPath();
      ctx.moveTo(x + 8 + i * 13, 112); ctx.lineTo(x + 21 + i * 13, 112);
      ctx.lineTo(x + 21 + i * 13, 120); ctx.quadraticCurveTo(x + 14.5 + i * 13, 125, x + 8 + i * 13, 120);
      ctx.closePath(); ctx.fill();
    }
    // Schaufenster mit Uhr und Auto
    const wx = x + 8, ww = 104;
    Art.rr(ctx, wx, 126, ww, 62, 3, '#e0b23a', OUTLINE, 1);
    const gl = ctx.createLinearGradient(wx, 130, wx + ww, 184);
    gl.addColorStop(0, '#3a4a5e'); gl.addColorStop(1, '#1e2633');
    Art.rrPath(ctx, wx + 4, 130, ww - 8, 54, 2); ctx.fillStyle = gl; ctx.fill();
    ctx.fillStyle = 'rgba(255,240,180,0.18)';
    ctx.beginPath(); ctx.moveTo(wx + 24, 130); ctx.lineTo(wx + 12, 184); ctx.lineTo(wx + 40, 184); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + 74, 130); ctx.lineTo(wx + 56, 184); ctx.lineTo(wx + 94, 184); ctx.fill();
    ctx.save(); ctx.translate(wx + 12, 140); ctx.scale(0.42, 0.42); Art.drawWatchBig(ctx, 'krone'); ctx.restore();
    ctx.save(); ctx.translate(wx + 38, 156); ctx.scale(0.62, 0.62); Art.drawCar(ctx, 'sport', 0xd62828, 86); ctx.restore();
    Art.rr(ctx, wx + 4, 176, ww - 8, 8, 1, '#e0b23a');
    ctx.fillStyle = 'rgba(255,255,255,0.15)';
    ctx.beginPath(); ctx.moveTo(wx + 8, 182); ctx.lineTo(wx + 28, 132); ctx.lineTo(wx + 38, 132); ctx.lineTo(wx + 18, 182); ctx.fill();
    // Glastür
    World.glassDoor(ctx, b.cx + 50, base, '#e0b23a');
    Art.rr(ctx, b.cx + 34, base - 2, 32, 10, 2, '#c62828', OUTLINE, 0.8);
    World.pot(ctx, b.cx + 78, base, '#e0b23a');
  },

  // Kleider-Shop
  modeShop(ctx, b) {
    const x = b.cx - L.bW / 2, w = L.bW, top = L.bTop + 4, base = L.bBase;
    // Dach mit Zinnen
    Art.rr(ctx, x - 4, top, w + 8, 16, 3, '#ad1457', OUTLINE, 1.4);
    for (let i = 0; i < 9; i++) Art.ell(ctx, x + 6 + i * 20, top + 16, 9, 4, '#ad1457');
    // Fassade
    Art.rr(ctx, x, top + 14, w, base - top - 14, 2, '#fdeef4', OUTLINE, 1.4);
    ctx.fillStyle = 'rgba(173,20,87,0.07)';
    for (let xx = x + 10; xx < x + w; xx += 20) ctx.fillRect(xx, top + 22, 8, base - top - 30);
    // Schild
    Art.rr(ctx, x + 14, top + 24, w - 28, 22, 11, '#ad1457', '#ffffff', 1.5);
    Art.text(ctx, 'KLEIDER-SHOP', b.cx, top + 35.5, 13, '#ffffff');
    // Markise rosa-weiss
    for (let i = 0; i < 8; i++) {
      ctx.fillStyle = i % 2 ? '#ffffff' : '#ec407a';
      ctx.beginPath();
      ctx.moveTo(x + 8 + i * 13, 108); ctx.lineTo(x + 21 + i * 13, 108);
      ctx.lineTo(x + 21 + i * 13, 117); ctx.quadraticCurveTo(x + 14.5 + i * 13, 122, x + 8 + i * 13, 117);
      ctx.closePath(); ctx.fill();
    }
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.8; ctx.strokeRect(x + 8, 108, 104, 9);
    // Schaufenster mit zwei Schaufensterpuppen (Anzug & Pelzmantel)
    const wx = x + 8, ww = 104;
    Art.rr(ctx, wx, 124, ww, 66, 3, '#ffffff', OUTLINE, 1);
    const gl = ctx.createLinearGradient(wx, 128, wx + ww, 186);
    gl.addColorStop(0, '#e1f5fe'); gl.addColorStop(1, '#b3e5fc');
    Art.rrPath(ctx, wx + 4, 128, ww - 8, 58, 2); ctx.fillStyle = gl; ctx.fill();
    [[wx + 30, 'anzug'], [wx + 74, 'pelz']].forEach(([mx, outfit]) => {
      ctx.save();
      ctx.translate(mx - 12, 130); ctx.scale(0.75, 0.75);
      const spec = Object.assign({ skin: '#e0e0e0', hair: null }, IVAN_OUTFITS[outfit]);
      Art.drawPerson(ctx, spec, {});
      ctx.restore();
    });
    // Kleiderständer
    Art.line(ctx, wx + 46, 140, wx + 58, 140, '#9e9e9e', 1.2);
    ['#ff7043', '#1e3a8a', '#d4a72c'].forEach((c, i) => Art.rr(ctx, wx + 45 + i * 4.5, 141, 4, 12, 1.5, c, OUTLINE, 0.5));
    ctx.fillStyle = 'rgba(255,255,255,0.4)';
    ctx.beginPath(); ctx.moveTo(wx + 8, 184); ctx.lineTo(wx + 28, 130); ctx.lineTo(wx + 36, 130); ctx.lineTo(wx + 16, 184); ctx.fill();
    // Tür
    World.glassDoor(ctx, b.cx + 50, base, '#ad1457');
    World.pot(ctx, b.cx + 78, base, '#ec407a');
  },

  glassDoor(ctx, dx, base, frame) {
    Art.rr(ctx, dx - 18, base - 62, 36, 62, 3, frame, OUTLINE, 1.2);
    const gd = ctx.createLinearGradient(dx, base - 58, dx, base - 2);
    gd.addColorStop(0, '#5f7a99'); gd.addColorStop(1, '#2c3a4d');
    Art.rrPath(ctx, dx - 14, base - 58, 28, 56, 2); ctx.fillStyle = gd; ctx.fill();
    Art.rr(ctx, dx + 7, base - 38, 3, 16, 1.5, '#f2d27a', OUTLINE, 0.5);
    ctx.fillStyle = 'rgba(255,255,255,0.18)';
    ctx.beginPath(); ctx.moveTo(dx - 12, base - 6); ctx.lineTo(dx - 2, base - 56); ctx.lineTo(dx + 4, base - 56); ctx.lineTo(dx - 6, base - 6); ctx.fill();
  },

  pot(ctx, px, base, color) {
    Art.rr(ctx, px - 6, base - 16, 12, 14, 2, color, OUTLINE, 0.8);
    Art.ell(ctx, px, base - 22, 8, 10, '#2e7d32', OUTLINE, 0.8);
  },

  // ---------------- Möbel & Geräte (eigene Sprites, damit Ivan dahinter laufen kann) ----------------
  counter(ctx, w) {
    // Einheit: Breite w, Höhe 34 – Unterkante = Theke-Basis
    Art.rr(ctx, 0, 6, w, 26, 3, '#8b5a2b', OUTLINE, 1.2);
    for (let x = 12; x < w; x += 22) Art.line(ctx, x, 14, x, 31, 'rgba(0,0,0,0.15)', 1);
    Art.rr(ctx, -3, 0, w + 6, 10, 3, '#c08a52', OUTLINE, 1.2);
    Art.line(ctx, 2, 3, w - 2, 3, 'rgba(255,255,255,0.35)', 1.2);
    // Schilder
    Art.rr(ctx, 26, 15, 70, 13, 3, '#fdf6e3', OUTLINE, 0.8);
    Art.text(ctx, 'ABHOLUNG', 61, 21.8, 8.5, '#6d4c41');
    Art.rr(ctx, 182, 15, 80, 13, 3, '#fdf6e3', OUTLINE, 0.8);
    Art.text(ctx, 'BESTELLUNG', 222, 21.8, 8.5, '#6d4c41');
    // Kasse & Glocke
    Art.rr(ctx, w - 30, -12, 24, 14, 2, '#546e7a', OUTLINE, 1);
    Art.rr(ctx, w - 27, -9, 18, 5, 1, '#a5d6a7');
    Art.ell(ctx, 150, -1, 5, 4, '#ffd34d', OUTLINE, 0.8);
    Art.rr(ctx, 144, 1, 12, 2, 1, '#bfa140');
  },

  prepTable(ctx, w) {
    // Höhe 50
    Art.rr(ctx, 4, 20, 4, 30, 1, '#90a4ae', OUTLINE, 0.8);
    Art.rr(ctx, w - 8, 20, 4, 30, 1, '#90a4ae', OUTLINE, 0.8);
    Art.rr(ctx, 0, 18, w, 18, 3, '#b0bec5', OUTLINE, 1.1);
    Art.rr(ctx, 6, 22, w / 2 - 9, 10, 2, '#cfd8dc', OUTLINE, 0.7);
    Art.rr(ctx, w / 2 + 3, 22, w / 2 - 9, 10, 2, '#cfd8dc', OUTLINE, 0.7);
    Art.rr(ctx, -2, 4, w + 4, 16, 3, '#eceff1', OUTLINE, 1.1);
    // Teig, Zutaten
    Art.ell(ctx, 24, 11, 14, 5.5, '#c8925a', OUTLINE, 0.7);
    Art.ell(ctx, 24, 11, 11, 4.2, '#d9442b');
    Art.ell(ctx, 54, 9, 6, 3, '#ffd34d', OUTLINE, 0.6);
    Art.ell(ctx, 68, 9, 6, 3, '#b3262e', OUTLINE, 0.6);
    Art.ell(ctx, 61, 14, 6, 3, '#3fa34d', OUTLINE, 0.6);
    Art.text(ctx, 'Pizza belegen', w / 2, 43, 7.5, '#37474f');
  },

  oven(ctx, w) {
    // Höhe 74 – Kuppelofen aus Backstein
    const base = 74;
    Art.rr(ctx, 0, 44, w, 30, 3, '#8d4a2b', OUTLINE, 1.2);
    for (let y = 50; y < base; y += 8) for (let x = ((y / 8) % 2) * 9; x < w; x += 18) Art.rr(ctx, x + 1, y, 16, 6, 1, '#a0522d');
    ctx.beginPath();
    ctx.moveTo(6, 46); ctx.quadraticCurveTo(8, 8, w / 2, 8); ctx.quadraticCurveTo(w - 8, 8, w - 6, 46); ctx.closePath();
    Art.paint(ctx, '#b5653a', OUTLINE, 1.2);
    ctx.strokeStyle = 'rgba(0,0,0,0.15)'; ctx.lineWidth = 1;
    [20, 30, 38].forEach((yy) => { ctx.beginPath(); ctx.moveTo(12, yy); ctx.quadraticCurveTo(w / 2, yy - 6, w - 12, yy); ctx.stroke(); });
    // Kamin
    Art.rr(ctx, w / 2 - 6, -2, 12, 14, 2, '#6d4c41', OUTLINE, 1);
    // Öffnung mit Feuer
    ctx.beginPath(); ctx.moveTo(22, 48); ctx.quadraticCurveTo(w / 2, 14, w - 22, 48); ctx.closePath();
    Art.paint(ctx, '#2b1710', OUTLINE, 1);
    const fg = ctx.createRadialGradient(w / 2, 46, 2, w / 2, 46, 30);
    fg.addColorStop(0, 'rgba(255,200,60,0.95)'); fg.addColorStop(0.5, 'rgba(255,110,20,0.6)'); fg.addColorStop(1, 'rgba(255,80,0,0)');
    ctx.fillStyle = fg; ctx.beginPath(); ctx.moveTo(24, 48); ctx.quadraticCurveTo(w / 2, 18, w - 24, 48); ctx.closePath(); ctx.fill();
    Art.rr(ctx, 16, 46, w - 32, 6, 2, '#5d4037', OUTLINE, 0.8);
    Art.rr(ctx, w / 2 - 18, 60, 36, 10, 2, '#3e2723');
    Art.text(ctx, 'OFEN', w / 2, 65.5, 7.5, '#ffcc80');
  },

  laptopDesk(ctx, w) {
    // Höhe 54
    Art.rr(ctx, 3, 22, 5, 32, 1, '#6d4c41', OUTLINE, 0.8);
    Art.rr(ctx, w - 8, 22, 5, 32, 1, '#6d4c41', OUTLINE, 0.8);
    Art.rr(ctx, 0, 20, w, 16, 3, '#8d6e63', OUTLINE, 1.1);
    Art.rr(ctx, w / 2 - 14, 24, 28, 8, 2, '#a1887f', OUTLINE, 0.7);
    Art.rr(ctx, -2, 8, w + 4, 14, 3, '#a1887f', OUTLINE, 1.1);
    // Laptop (Bildschirm zu Ivan)
    Art.poly(ctx, [[18, 16], [56, 16], [58, 20], [16, 20]], '#90a4ae', OUTLINE, 0.8);
    Art.rr(ctx, 21, -8, 32, 24, 2, '#455a64', OUTLINE, 1);
    const g = ctx.createLinearGradient(0, -6, 0, 14);
    g.addColorStop(0, '#ff8a65'); g.addColorStop(0.25, '#ff7043'); g.addColorStop(0.26, '#e3f2fd'); g.addColorStop(1, '#bbdefb');
    Art.rrPath(ctx, 23.5, -5.5, 27, 19, 1); ctx.fillStyle = g; ctx.fill();
    Art.text(ctx, 'Laptop', w / 2, 44, 7.5, '#3e2723');
  },

  toolCabinet(ctx) {
    // 40 x 44
    Art.rr(ctx, 0, 4, 40, 40, 3, '#c62828', OUTLINE, 1.1);
    for (let y = 10; y < 40; y += 9) { Art.rr(ctx, 3, y, 34, 7, 1.5, '#e53935', OUTLINE, 0.6); Art.rr(ctx, 15, y + 2.5, 10, 2, 1, '#cfd8dc'); }
    Art.rr(ctx, -1, 0, 42, 6, 2, '#b71c1c', OUTLINE, 1);
    ctx.save(); ctx.translate(6, -8); ctx.scale(0.6, 0.6); Art.icons.tool(ctx); ctx.restore();
  },

  tires(ctx) {
    // 32 x 40
    [30, 20, 10].forEach((y) => {
      Art.ell(ctx, 16, y, 15, 7, '#212121', OUTLINE, 1);
      Art.ell(ctx, 16, y - 1, 6, 2.6, '#616161');
    });
  },

  sign(ctx) {
    // Werbetafel 30 x 40
    Art.poly(ctx, [[4, 40], [15, 0], [26, 40]], '#5d4037', OUTLINE, 1);
    Art.rr(ctx, 2, 4, 26, 28, 3, '#263238', '#8d6e63', 2);
    Art.text(ctx, 'Ivan', 15, 12, 7, '#ffd166');
    Art.text(ctx, 'macht', 15, 19, 5.5, '#ffffff', 500);
    Art.text(ctx, 'alles!', 15, 26, 6, '#ffffff');
  },

  plant(ctx) {
    // 24 x 36
    Art.rr(ctx, 5, 22, 14, 14, 2, '#d7a86e', OUTLINE, 1);
    Art.ell(ctx, 12, 14, 10, 11, '#43a047', OUTLINE, 1);
    Art.ell(ctx, 8, 10, 5, 6, '#66bb6a');
  },
};
