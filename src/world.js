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
    // Gärten hinter den Häusern (Rasen mit Struktur)
    const grass = ctx.createLinearGradient(0, 46, 0, 200);
    grass.addColorStop(0, '#6fae5c'); grass.addColorStop(1, '#8cc675');
    ctx.fillStyle = grass; ctx.fillRect(0, 46, 960, 160);
    Art.grain(ctx, 0, 46, 960, 150, 5000, 0.07, 1.2, 3);
    ctx.strokeStyle = 'rgba(40,90,30,0.18)'; ctx.lineWidth = 0.6;
    for (let i = 0; i < 700; i++) {
      const gx = (i * 137.3) % 960, gy = 50 + ((i * 59.7) % 140);
      ctx.beginPath(); ctx.moveTo(gx, gy); ctx.lineTo(gx + ((i % 3) - 1) * 0.8, gy - 2.5); ctx.stroke();
    }
    // Bäume zwischen den Häusern
    [[2, 120], [192, 112], [384, 118], [576, 110], [768, 116], [958, 120]].forEach(([x, y]) => World.tree(ctx, x, y));
    // Schatten der Häuser auf dem Trottoir (Licht von oben links)
    L.buildings.forEach((b) => {
      const x = b.cx - L.bW / 2;
      const sg = ctx.createLinearGradient(0, L.bBase, 0, L.bBase + 16);
      sg.addColorStop(0, 'rgba(0,0,0,0.28)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = sg;
      ctx.beginPath(); ctx.moveTo(x + 6, L.bBase); ctx.lineTo(x + L.bW + 8, L.bBase); ctx.lineTo(x + L.bW + 18, L.bBase + 16); ctx.lineTo(x + 16, L.bBase + 16); ctx.fill();
    });
    // Gebäude
    L.buildings.forEach((b, i) => {
      if (b.type === 'boutique') World.boutique(ctx, b);
      else if (b.type === 'mode') World.modeShop(ctx, b);
      else World.house(ctx, b, i + 1);
    });

    // Trottoir oben
    World.sidewalk(ctx, 196, 26, 11);
    // Strasse (Asphalt mit Körnung, Fahrspuren etwas dunkler)
    const road = ctx.createLinearGradient(0, L.road1, 0, L.road2);
    road.addColorStop(0, '#3a3d44'); road.addColorStop(0.5, '#454850'); road.addColorStop(1, '#3d4047');
    ctx.fillStyle = road; ctx.fillRect(0, L.road1, 960, L.road2 - L.road1);
    Art.grain(ctx, 0, L.road1, 960, L.road2 - L.road1, 9000, 0.09, 1, 7);
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    [236, 248, 274, 284].forEach((yy) => ctx.fillRect(0, yy, 960, 5));
    // feine Risse
    ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.6;
    [[120, 230], [610, 276], [860, 238], [300, 282]].forEach(([cx, cy]) => {
      ctx.beginPath(); ctx.moveTo(cx, cy); ctx.lineTo(cx + 7, cy + 3); ctx.lineTo(cx + 11, cy + 2); ctx.lineTo(cx + 17, cy + 6); ctx.stroke();
    });
    // Mittellinie (leicht abgefahren)
    for (let x = 0; x < 960; x += 48) {
      ctx.fillStyle = 'rgba(244,241,232,0.9)'; ctx.fillRect(x + 10, 262, 26, 3);
      ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + 14 + (x % 7), 262, 3, 3);
    }
    // Parkplatz-Markierungen
    L.parkSpots.forEach((p) => {
      ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(p.cx - 48, 224); ctx.lineTo(p.cx - 48, 255); ctx.lineTo(p.cx + 48, 255); ctx.lineTo(p.cx + 48, 224);
      ctx.stroke();
      Art.text(ctx, 'P', p.cx - 38, 245, 10, 'rgba(255,255,255,0.5)');
    });
    // Fussgängerstreifen
    ctx.fillStyle = '#3f4249'; ctx.fillRect(370, L.road1 + 2, 60, 64);
    for (let y = L.road1 + 4; y < L.road2 - 4; y += 11) {
      Art.rr(ctx, 372, y, 56, 6, 1, '#f1eee6');
      ctx.fillStyle = 'rgba(0,0,0,0.08)'; ctx.fillRect(380 + (y % 13), y + 1, 9, 4);
    }
    // Randsteine mit Kante (oben hell, vorne dunkel)
    World.curb(ctx, 219);
    World.curb(ctx, 288);
    // Trottoir unten
    World.sidewalk(ctx, 292, 38, 23);

    // ---------- Laden ----------
    const s = L.shop;
    World.woodFloor(ctx, s.x1 + 6, s.y1 + 6, s.x2 - s.x1 - 12, s.y2 - s.y1 - 6);
    // Teppich mit Logo
    Art.softShadow(ctx, 242, 512, 128, 26, 0.25);
    Art.rr(ctx, 120, 488, 240, 40, 8, '#b23a48', '#7a1f2b', 1.5);
    ctx.save(); Art.rrPath(ctx, 120, 488, 240, 40, 8); ctx.clip();
    Art.grain(ctx, 120, 488, 240, 40, 900, 0.08, 1, 11);
    ctx.restore();
    Art.rr(ctx, 126, 493, 228, 30, 6, null, '#e9c46a', 1);
    ctx.fillStyle = '#e9c46a';
    for (let x = 126; x < 356; x += 6) { ctx.fillRect(x, 486, 1.2, 2.5); ctx.fillRect(x, 528, 1.2, 2.5); }
    Art.text(ctx, 'Ivans Alles-Service', 240, 508.5, 14, '#f4e1b5');
    // weiche Schatten unter den Möbeln
    Art.softShadow(ctx, 185, 360, 160, 10, 0.3);
    Art.softShadow(ctx, L.prep.cx + 4, L.prep.base + 1, 50, 8, 0.32);
    Art.softShadow(ctx, L.oven.cx + 4, L.oven.base + 1, 64, 9, 0.38);
    Art.softShadow(ctx, L.laptop.cx + 4, L.laptop.base + 1, 52, 8, 0.32);
    // Ofen leuchtet warm auf den Boden
    World.glow(ctx, L.oven.cx, L.oven.base + 8, 70, 'rgba(255,150,60,0.22)');
    // Wände mit Dicke
    World.wall3d(ctx, 14, 326, 14, 218);
    World.wall3d(ctx, 452, 326, 14, 218);
    World.wall3d(ctx, 14, 532, 452, 10);
    World.wall3d(ctx, 14, 326, 26, 12); World.wall3d(ctx, 330, 326, 30, 12); World.wall3d(ctx, 440, 326, 26, 12);
    // Umgebungsschatten an den Wänden
    World.edgeShade(ctx, 28, 338, 6, 194, 'right');
    World.edgeShade(ctx, 446, 338, 6, 194, 'left');
    World.edgeShade(ctx, 28, 526, 424, 6, 'up');
    // Türmatte
    Art.rr(ctx, 366, 332, 68, 14, 3, '#6d4c41', OUTLINE, 0.8);
    Art.text(ctx, 'WILLKOMMEN', 400, 339.5, 7, '#d7ccc8');

    // ---------- Werkstatt (Beton) ----------
    const cg = ctx.createLinearGradient(466, 330, 702, 540);
    cg.addColorStop(0, '#b1b5b9'); cg.addColorStop(1, '#969ba1');
    ctx.fillStyle = cg; ctx.fillRect(466, 330, 236, 210);
    Art.grain(ctx, 466, 330, 236, 210, 5000, 0.08, 1.3, 5);
    ctx.strokeStyle = 'rgba(0,0,0,0.1)'; ctx.lineWidth = 1;
    [584].forEach((x) => { ctx.beginPath(); ctx.moveTo(x, 330); ctx.lineTo(x, 540); ctx.stroke(); });
    [460].forEach((y) => { ctx.beginPath(); ctx.moveTo(466, y); ctx.lineTo(702, y); ctx.stroke(); });
    [[500, 470, 16, 7], [610, 520, 12, 5], [670, 380, 10, 5], [560, 500, 8, 4]].forEach(([x, y, rx, ry]) => Art.softShadow(ctx, x, y, rx, ry, 0.22));
    L.bays.forEach((b) => {
      World.hazardRect(ctx, b.cx - 54, 366, 108, 82);
      // Hebebühne (Metall)
      Art.rr(ctx, b.cx - 46, b.base - 4, 92, 6, 2, '#78909c', OUTLINE, 0.8);
      Art.rr(ctx, b.cx - 40, b.base - 34, 6, 30, 1.5, '#90a4ae', OUTLINE, 0.6);
      Art.rr(ctx, b.cx + 34, b.base - 34, 6, 30, 1.5, '#90a4ae', OUTLINE, 0.6);
    });
    World.glow(ctx, 590, 400, 120, 'rgba(255,255,240,0.08)');
    Art.rr(ctx, 520, 338, 140, 20, 5, '#263238', '#f2c14e', 1.5);
    Art.text(ctx, 'WERKSTATT', 590, 348.5, 12, '#f2c14e');
    World.edgeShade(ctx, 466, 330, 236, 8, 'down');

    // Hecke
    for (let y = 340; y < 540; y += 9) Art.ell(ctx, 707 + ((y / 9) % 2) * 1.5, y, 7.5, 7, (y / 9) % 3 ? '#4f8a3c' : '#5a9a45', '#2e5e22', 0.7);

    // ---------- Ivans Parkplatz ----------
    const pg = ctx.createLinearGradient(712, 330, 960, 540);
    pg.addColorStop(0, '#41444c'); pg.addColorStop(1, '#2f3238');
    ctx.fillStyle = pg; ctx.fillRect(714, 330, 246, 210);
    Art.grain(ctx, 714, 330, 246, 210, 5000, 0.08, 1, 9);
    L.luxSlots.forEach((p) => World.glow(ctx, p.x, p.y - 24, 70, 'rgba(255,220,140,0.07)'));
    ctx.strokeStyle = '#e0b23a'; ctx.lineWidth = 2;
    L.luxSlots.forEach((p) => ctx.strokeRect(p.x - 58, p.y - 54, 116, 56));
    Art.rr(ctx, 770, 334, 124, 16, 4, '#1c1c24', '#e0b23a', 1.2);
    Art.text(ctx, 'Ivans Parkplatz', 832, 342.5, 10, '#e0b23a');
    World.edgeShade(ctx, 714, 330, 246, 8, 'down');
  },

  // Warmer Lichtschein (wird aufaddiert)
  glow(ctx, x, y, r, color) {
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, color); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  // Schatten an einer Kante (z.B. dort, wo Boden auf Wand trifft)
  edgeShade(ctx, x, y, w, h, dir) {
    const g = dir === 'right' ? ctx.createLinearGradient(x, 0, x + w, 0)
      : dir === 'left' ? ctx.createLinearGradient(x + w, 0, x, 0)
        : dir === 'down' ? ctx.createLinearGradient(0, y, 0, y + h)
          : ctx.createLinearGradient(0, y + h, 0, y);
    g.addColorStop(0, 'rgba(0,0,0,0.22)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  },

  // Wand mit Dicke: helle Oberkante, dunklere Vorderseite
  wall3d(ctx, x, y, w, h) {
    Art.rr(ctx, x, y, w, h, 2, '#7b5e52', OUTLINE, 1);
    const top = Math.min(4, h * 0.35);
    Art.rr(ctx, x + 1, y + 1, w - 2, top, 1, '#b39b8f');
    ctx.save(); Art.rrPath(ctx, x, y, w, h, 2); ctx.clip();
    Art.grain(ctx, x, y, w, h, Math.ceil(w * h / 6), 0.07, 1, x + y);
    ctx.restore();
  },

  // Gelb-schwarze Warnstreifen als Rahmen (Werkstatt-Platz)
  hazardRect(ctx, x, y, w, h) {
    ctx.save();
    ctx.beginPath(); ctx.rect(x - 2, y - 2, w + 4, h + 4); ctx.rect(x + 3, y + 3, w - 6, h - 6); ctx.clip('evenodd');
    ctx.fillStyle = '#f2c14e'; ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
    ctx.fillStyle = '#2b2b2b';
    for (let d = -h; d < w + h; d += 10) {
      ctx.beginPath(); ctx.moveTo(x + d, y - 2); ctx.lineTo(x + d + 5, y - 2); ctx.lineTo(x + d + 5 - h - 4, y + h + 2); ctx.lineTo(x + d - h - 4, y + h + 2); ctx.fill();
    }
    ctx.restore();
  },

  // Holzdielen mit Maserung, Farbunterschieden und Lichtinseln
  woodFloor(ctx, x, y, w, h) {
    let r = 77;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const cols = ['#cc9d6b', '#c39362', '#d3a674', '#bb8b5b', '#d8ad7d'];
    for (let yy = y, row = 0; yy < y + h; yy += 13, row++) {
      let xx = x - rnd() * 60;
      while (xx < x + w) {
        const len = 60 + rnd() * 70;
        const c = cols[Math.floor(rnd() * cols.length)];
        const x1 = Math.max(x, xx), x2 = Math.min(x + w, xx + len);
        const g = ctx.createLinearGradient(0, yy, 0, yy + 12);
        g.addColorStop(0, Art.shade(c, 0.08)); g.addColorStop(1, Art.shade(c, -0.06));
        ctx.fillStyle = g; ctx.fillRect(x1, yy, x2 - x1, 12);
        // Maserung
        ctx.strokeStyle = 'rgba(120,75,35,0.18)'; ctx.lineWidth = 0.5;
        for (let k = 0; k < 2; k++) {
          const gy = yy + 3 + k * 5 + rnd() * 2;
          ctx.beginPath(); ctx.moveTo(x1, gy);
          for (let gx = x1; gx < x2; gx += 6) ctx.lineTo(gx, gy + Math.sin(gx * 0.12 + row) * 0.8);
          ctx.stroke();
        }
        if (rnd() < 0.25) Art.ell(ctx, x1 + (x2 - x1) * rnd(), yy + 6, 1.6, 1, 'rgba(110,70,30,0.35)');
        ctx.fillStyle = 'rgba(90,55,25,0.35)'; ctx.fillRect(x2 - 0.6, yy, 0.8, 12);
        xx += len;
      }
      ctx.fillStyle = 'rgba(90,55,25,0.32)'; ctx.fillRect(x, yy + 12, w, 1);
    }
    // Deckenlampen werfen warmes Licht
    [[110, 400], [250, 395], [390, 405], [240, 490]].forEach(([lx, ly]) => World.glow(ctx, lx, ly, 95, 'rgba(255,215,150,0.08)'));
    // Ränder etwas dunkler (Raumtiefe)
    const v = ctx.createRadialGradient(x + w / 2, y + h / 2, h * 0.4, x + w / 2, y + h / 2, w * 0.62);
    v.addColorStop(0, 'rgba(60,30,10,0)'); v.addColorStop(1, 'rgba(60,30,10,0.22)');
    ctx.fillStyle = v; ctx.fillRect(x, y, w, h);
  },

  curb(ctx, y) {
    ctx.fillStyle = '#d3cec6'; ctx.fillRect(0, y, 960, 2);
    ctx.fillStyle = '#8f8a82'; ctx.fillRect(0, y + 2, 960, 2.5);
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(0, y + 4.5, 960, 1.5);
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    for (let x = 0; x < 960; x += 40) ctx.fillRect(x, y, 0.8, 4.5);
  },

  // Pflastersteine mit Fase
  sidewalk(ctx, y, h, seed = 1) {
    ctx.fillStyle = '#cfc8bd'; ctx.fillRect(0, y, 960, h);
    let r = seed * 31 + 7;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    const rows = Math.max(1, Math.round(h / 13));
    const rh = h / rows;
    for (let i = 0; i < rows; i++) {
      const yy = y + i * rh, off = (i % 2) * 16;
      for (let x = -off; x < 960; x += 32) {
        const t = 0.04 * (rnd() - 0.5);
        const base = Art.shade('#dcd6cb', t);
        const g = ctx.createLinearGradient(0, yy, 0, yy + rh);
        g.addColorStop(0, Art.shade('#e6e1d8', t)); g.addColorStop(1, base);
        ctx.fillStyle = g; ctx.fillRect(x + 1, yy + 1, 30, rh - 2);
        ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.fillRect(x + 1, yy + 1, 30, 0.8);
        ctx.fillStyle = 'rgba(0,0,0,0.12)'; ctx.fillRect(x + 1, yy + rh - 1.6, 30, 0.8); ctx.fillRect(x + 30.2, yy + 1, 0.8, rh - 2);
      }
    }
    Art.grain(ctx, 0, y, 960, h, Math.round(h * 120), 0.06, 1, seed);
  },

  tree(ctx, x, y) {
    Art.softShadow(ctx, x + 8, y + 52, 28, 7, 0.35);
    Art.rr(ctx, x - 4, y + 18, 8, 34, 2, '#6d4c41', OUTLINE, 1);
    ctx.strokeStyle = 'rgba(0,0,0,0.2)'; ctx.lineWidth = 0.6;
    [24, 32, 41].forEach((yy) => { ctx.beginPath(); ctx.moveTo(x - 3, y + yy); ctx.lineTo(x + 1, y + yy + 2); ctx.stroke(); });
    // Krone aus mehreren Kugeln (hinten dunkel, vorne hell)
    Art.ell(ctx, x, y + 2, 27, 25, '#3f7a30', OUTLINE, 1.1);
    Art.ell(ctx, x - 12, y + 9, 14, 12, '#4a8a3a');
    Art.ell(ctx, x + 12, y + 8, 13, 11, '#468636');
    Art.ell(ctx, x - 7, y - 8, 13, 11, '#5a9a45');
    Art.ell(ctx, x + 8, y - 6, 12, 10, '#62a54c');
    Art.ell(ctx, x - 1, y + 4, 11, 9, '#56963f');
    // kleine Glanzlichter
    ctx.fillStyle = 'rgba(255,255,220,0.18)';
    [[-10, -12, 4], [4, -12, 3], [-15, 2, 3]].forEach(([dx, dy, rr]) => { ctx.beginPath(); ctx.arc(x + dx, y + dy, rr, 0, Math.PI * 2); ctx.fill(); });
  },

  // Seitenwand rechts (zeigt, dass das Gebäude Tiefe hat)
  sideFace(ctx, x2, yTop, base, color, depth = 8) {
    Art.soft = false;
    Art.poly(ctx, [[x2, yTop], [x2 + depth, yTop - depth * 0.6], [x2 + depth, base - depth * 0.6], [x2, base]], Art.shade(color, -0.32), OUTLINE, 1);
    Art.soft = true;
    const g = ctx.createLinearGradient(x2, 0, x2 + depth, 0);
    g.addColorStop(0, 'rgba(0,0,0,0.18)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.moveTo(x2, yTop); ctx.lineTo(x2 + depth, yTop - depth * 0.6); ctx.lineTo(x2 + depth, base - depth * 0.6); ctx.lineTo(x2, base); ctx.fill();
  },

  house(ctx, b, num) {
    const x = b.cx - L.bW / 2, w = L.bW, top = L.bTop, base = L.bBase;
    World.sideFace(ctx, x + w, 96, base, b.wall);
    // Dach: Ziegelreihen mit Licht oben
    Art.poly(ctx, [[x - 8, 96], [x + w + 8, 96], [x + w - 14, top], [x + 14, top]], b.roof, OUTLINE, 1.4);
    ctx.save();
    ctx.beginPath(); ctx.moveTo(x - 8, 96); ctx.lineTo(x + w + 8, 96); ctx.lineTo(x + w - 14, top); ctx.lineTo(x + 14, top); ctx.closePath(); ctx.clip();
    for (let yy = top + 2, row = 0; yy < 98; yy += 7, row++) {
      const inset = 14 - (yy - top) * 22 / 44;
      for (let xx = x + inset - 12 + (row % 2) * 6; xx < x + w - inset + 12; xx += 12) {
        const g = ctx.createLinearGradient(0, yy, 0, yy + 7);
        g.addColorStop(0, Art.shade(b.roof, 0.18)); g.addColorStop(1, Art.shade(b.roof, -0.22));
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.moveTo(xx, yy); ctx.lineTo(xx + 11, yy); ctx.lineTo(xx + 11, yy + 5); ctx.quadraticCurveTo(xx + 5.5, yy + 8.5, xx, yy + 5); ctx.closePath(); ctx.fill();
      }
      ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x - 10, yy + 6, w + 20, 1);
    }
    ctx.restore();
    Art.rr(ctx, x + 12, top - 2, w - 24, 5, 2, Art.shade(b.roof, -0.25), OUTLINE, 1); // First
    // Kamin
    Art.rr(ctx, x + w - 52, top - 14, 16, 24, 2, '#8d6e63', OUTLINE, 1);
    Art.rr(ctx, x + w - 54, top - 17, 20, 5, 1.5, '#6d4c41', OUTLINE, 0.9);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let yy = top - 10; yy < top + 8; yy += 4) ctx.fillRect(x + w - 51, yy, 14, 0.7);
    // Wand (Verputz) mit Struktur
    Art.rr(ctx, x, 94, w, base - 94, 2, b.wall, OUTLINE, 1.4);
    ctx.save(); Art.rrPath(ctx, x, 94, w, base - 94, 2); ctx.clip();
    Art.grain(ctx, x, 94, w, base - 94, 1600, 0.05, 1, num * 13);
    // Schatten unter dem Dachvorsprung
    const eg = ctx.createLinearGradient(0, 96, 0, 110);
    eg.addColorStop(0, 'rgba(0,0,0,0.32)'); eg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = eg; ctx.fillRect(x, 96, w, 14);
    // Umgebungsschatten unten
    const ag = ctx.createLinearGradient(0, base - 22, 0, base);
    ag.addColorStop(0, 'rgba(0,0,0,0)'); ag.addColorStop(1, 'rgba(0,0,0,0.18)');
    ctx.fillStyle = ag; ctx.fillRect(x, base - 22, w, 22);
    ctx.restore();
    // Sockel aus Stein
    Art.rr(ctx, x, base - 9, w, 9, 1, Art.shade(b.wall, -0.3), OUTLINE, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    for (let xx = x + 14; xx < x + w; xx += 22) ctx.fillRect(xx, base - 8, 0.8, 7);
    // Fenster
    [x + 21, x + w - 55].forEach((wx) => World.window(ctx, wx, 106, 34, 42, b.shutter));
    // Tür
    World.door(ctx, b.cx, b.door);
    // Hausnummer
    Art.rr(ctx, b.cx - 14, 120, 28, 14, 3, '#1d3557', '#ffffff', 1);
    Art.text(ctx, String(num), b.cx, 127.5, 10, '#ffffff');
    // Lampe neben der Tür
    Art.rr(ctx, b.cx + 22, 146, 6, 9, 2, '#37474f', OUTLINE, 0.6);
    Art.ell(ctx, b.cx + 25, 151, 2, 2.4, '#ffe08a');
    World.glow(ctx, b.cx + 25, 151, 14, 'rgba(255,220,130,0.25)');
    // Treppenstufe
    Art.rr(ctx, b.cx - 24, base - 5, 48, 7, 1.5, '#c7c2ba', OUTLINE, 0.8);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(b.cx - 23, base - 0.5, 46, 1.5);
  },

  window(ctx, wx, wy, ww, wh, shutter) {
    // Fensterläden
    [wx - 8, wx + ww + 1].forEach((sx) => {
      Art.rr(ctx, sx, wy + 2, 7, wh - 4, 1, shutter, OUTLINE, 0.8);
      ctx.fillStyle = 'rgba(0,0,0,0.22)';
      for (let yy = wy + 6; yy < wy + wh - 4; yy += 3.5) ctx.fillRect(sx + 1.2, yy, 4.6, 0.8);
    });
    // Rahmen und Nische
    Art.rr(ctx, wx, wy, ww, wh, 2, '#f7f5f0', OUTLINE, 1);
    const g = ctx.createLinearGradient(wx, wy, wx + ww, wy + wh);
    g.addColorStop(0, '#d9f1ff'); g.addColorStop(0.55, '#8fc3e6'); g.addColorStop(1, '#5d93bd');
    Art.rrPath(ctx, wx + 3, wy + 3, ww - 6, wh - 6, 1); ctx.fillStyle = g; ctx.fill();
    // Vorhänge
    ctx.fillStyle = 'rgba(255,240,220,0.75)';
    ctx.beginPath(); ctx.moveTo(wx + 3, wy + 3); ctx.lineTo(wx + 10, wy + 3); ctx.quadraticCurveTo(wx + 6, wy + 20, wx + 9, wy + wh - 3); ctx.lineTo(wx + 3, wy + wh - 3); ctx.fill();
    ctx.beginPath(); ctx.moveTo(wx + ww - 3, wy + 3); ctx.lineTo(wx + ww - 10, wy + 3); ctx.quadraticCurveTo(wx + ww - 6, wy + 20, wx + ww - 9, wy + wh - 3); ctx.lineTo(wx + ww - 3, wy + wh - 3); ctx.fill();
    // Innenschatten (Nische) oben und links
    ctx.fillStyle = 'rgba(0,0,0,0.22)'; ctx.fillRect(wx + 3, wy + 3, ww - 6, 2); ctx.fillRect(wx + 3, wy + 3, 2, wh - 6);
    // Spiegelung
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.moveTo(wx + 12, wy + 3); ctx.lineTo(wx + 18, wy + 3); ctx.lineTo(wx + 8, wy + wh - 3); ctx.lineTo(wx + 4, wy + wh - 3); ctx.fill();
    Art.line(ctx, wx + ww / 2, wy + 3, wx + ww / 2, wy + wh - 3, '#f7f5f0', 2);
    Art.line(ctx, wx + 3, wy + wh / 2, wx + ww - 3, wy + wh / 2, '#f7f5f0', 2);
    // Fensterbank mit Blumen
    Art.rr(ctx, wx - 3, wy + wh, ww + 6, 4, 1, '#e8e4dc', OUTLINE, 0.8);
    ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(wx - 2, wy + wh + 4, ww + 4, 2);
    Art.rr(ctx, wx - 1, wy + wh - 6, ww + 2, 7, 2, '#8d6e63', OUTLINE, 0.8);
    Art.ell(ctx, wx + 6, wy + wh - 7, 5, 3, '#3f7a30');
    Art.ell(ctx, wx + ww - 6, wy + wh - 7, 5, 3, '#3f7a30');
    ['#e63946', '#ffbe0b', '#ff70a6', '#e63946'].forEach((c, i) => Art.ell(ctx, wx + 5 + i * 8, wy + wh - 9 + (i % 2), 3.2, 2.8, c, OUTLINE, 0.5));
  },

  door(ctx, cx, color) {
    Art.rr(ctx, cx - 19, 139, 38, 57, 3, '#efebe4', OUTLINE, 1.2);
    Art.rr(ctx, cx - 15, 143, 30, 53, 2, '#3e2723', OUTLINE, 1);
    Art.rr(ctx, cx - 14, 145, 28, 51, 2, color, OUTLINE, 1);
    ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.fillRect(cx - 14, 145, 28, 2.5); ctx.fillRect(cx - 14, 145, 2, 51);
    [[149, 18], [171, 20]].forEach(([py, ph]) => {
      Art.rr(ctx, cx - 10, py, 20, ph, 1.5, Art.shade(color, 0.12), OUTLINE, 0.6);
      ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.fillRect(cx - 9.5, py + 0.5, 19, 1);
      ctx.fillStyle = 'rgba(0,0,0,0.2)'; ctx.fillRect(cx - 9.5, py + ph - 1.5, 19, 1);
    });
    Art.ell(ctx, cx + 9, 171, 2.2, 2.2, '#ffd34d', OUTLINE, 0.6);
    Art.ell(ctx, cx + 8.4, 170.4, 0.8, 0.8, '#fff8d0');
  },

  boutique(ctx, b) {
    const x = b.cx - L.bW / 2, w = L.bW, top = L.bTop + 8, base = L.bBase;
    World.sideFace(ctx, x + w, top + 4, base, '#2b2b3a');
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
    ctx.fillStyle = 'rgba(0,0,0,0.25)'; ctx.fillRect(x + 8, 120, 104, 4);
    World.edgeShade(ctx, x + 1, base - 18, w - 2, 18, 'up');
    // Glastür
    World.glassDoor(ctx, b.cx + 50, base, '#e0b23a');
    World.glow(ctx, x + 60, 160, 50, 'rgba(255,220,140,0.12)');
    Art.rr(ctx, b.cx + 34, base - 2, 32, 10, 2, '#c62828', OUTLINE, 0.8);
    World.pot(ctx, b.cx + 78, base, '#e0b23a');
  },

  // Kleider-Shop
  modeShop(ctx, b) {
    const x = b.cx - L.bW / 2, w = L.bW, top = L.bTop + 4, base = L.bBase;
    World.sideFace(ctx, x + w, top + 4, base, '#f3d6e2');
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
    ctx.fillStyle = 'rgba(0,0,0,0.18)'; ctx.fillRect(x + 8, 117, 104, 4);
    World.edgeShade(ctx, x + 1, base - 18, w - 2, 18, 'up');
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
    // Holzpaneele mit Fugen und Maserung
    for (let x = 12; x < w; x += 22) {
      Art.line(ctx, x, 12, x, 31, 'rgba(0,0,0,0.22)', 1);
      Art.line(ctx, x + 1, 12, x + 1, 31, 'rgba(255,255,255,0.1)', 0.6);
    }
    ctx.strokeStyle = 'rgba(60,30,10,0.18)'; ctx.lineWidth = 0.5;
    for (let yy = 14; yy < 30; yy += 4) { ctx.beginPath(); ctx.moveTo(2, yy); for (let x = 2; x < w - 2; x += 8) ctx.lineTo(x, yy + Math.sin(x * 0.15 + yy) * 0.7); ctx.stroke(); }
    const sh = ctx.createLinearGradient(0, 10, 0, 18);
    sh.addColorStop(0, 'rgba(0,0,0,0.3)'); sh.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = sh; ctx.fillRect(1, 10, w - 2, 8);
    Art.rr(ctx, -3, 0, w + 6, 10, 3, '#c08a52', OUTLINE, 1.2);
    ctx.strokeStyle = 'rgba(90,50,20,0.25)'; ctx.lineWidth = 0.5;
    [3, 6].forEach((yy) => { ctx.beginPath(); ctx.moveTo(0, yy); for (let x = 0; x < w; x += 9) ctx.lineTo(x, yy + Math.sin(x * 0.11 + yy) * 0.6); ctx.stroke(); });
    Art.line(ctx, 2, 1.6, w - 2, 1.6, 'rgba(255,255,255,0.45)', 1);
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
    ctx.save(); Art.rrPath(ctx, -2, 4, w + 4, 16, 3); ctx.clip();
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    [[8, 10], [40, 6], [70, 4]].forEach(([sx, sw]) => { ctx.beginPath(); ctx.moveTo(sx, 4); ctx.lineTo(sx + sw, 4); ctx.lineTo(sx + sw - 8, 20); ctx.lineTo(sx - 8, 20); ctx.fill(); });
    ctx.restore();
    // Teig, Zutaten
    Art.ell(ctx, 24, 11, 14, 5.5, '#c8925a', OUTLINE, 0.7);
    Art.ell(ctx, 24, 11, 11, 4.2, '#d9442b');
    Art.ell(ctx, 54, 9, 6, 3, '#ffd34d', OUTLINE, 0.6);
    Art.ell(ctx, 68, 9, 6, 3, '#b3262e', OUTLINE, 0.6);
    Art.ell(ctx, 61, 14, 6, 3, '#3fa34d', OUTLINE, 0.6);
    World.plate(ctx, w / 2, 43, 'Pizza belegen');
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
    [[w / 2 - 10, 44], [w / 2 + 4, 45], [w / 2 + 14, 44], [w / 2 - 2, 42]].forEach(([ex, ey]) => Art.ell(ctx, ex, ey, 2.4, 1.4, '#ffb74d'));
    World.glow(ctx, w / 2, 40, 34, 'rgba(255,140,40,0.3)');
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
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.beginPath(); ctx.moveTo(28, -5.5); ctx.lineTo(34, -5.5); ctx.lineTo(27, 13.5); ctx.lineTo(23.5, 13.5); ctx.fill();
    World.glow(ctx, 37, 18, 26, 'rgba(160,210,255,0.22)');
    // Holzmaserung Tischplatte
    ctx.strokeStyle = 'rgba(60,30,10,0.2)'; ctx.lineWidth = 0.5;
    [12, 16].forEach((yy) => { ctx.beginPath(); ctx.moveTo(0, yy); for (let x = 0; x < w; x += 7) ctx.lineTo(x, yy + Math.sin(x * 0.2 + yy) * 0.6); ctx.stroke(); });
    World.plate(ctx, w / 2, 44, 'Laptop');
  },

  // kleines Namensschild unter einem Möbel
  plate(ctx, cx, cy, str) {
    ctx.font = '700 7.5px Fredoka, Arial, sans-serif';
    const w = ctx.measureText(str).width + 10;
    Art.soft = false;
    Art.rr(ctx, cx - w / 2, cy - 5, w, 10, 5, 'rgba(40,28,20,0.78)');
    Art.soft = true;
    Art.text(ctx, str, cx, cy + 0.4, 7.5, '#fff3e0');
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
