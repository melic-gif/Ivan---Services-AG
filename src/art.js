// ============================================================
//  Zeichnungen (Canvas 2D) – Figuren, Autos, Symbole, Welt
//  Alles wird in doppelter Auflösung (HD) gezeichnet, damit es
//  auch auf dem iPhone scharf aussieht.
// ============================================================

const HD = 2;
const OUTLINE = '#3b2b22';

const Art = {
  // ---------- Grundwerkzeuge ----------
  canvas(w, h, scale = HD) {
    const c = document.createElement('canvas');
    c.width = Math.ceil(w * scale);
    c.height = Math.ceil(h * scale);
    const ctx = c.getContext('2d');
    ctx.scale(scale, scale);
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    return { c, ctx };
  },

  addTex(scene, key, c) {
    if (scene.textures.exists(key)) scene.textures.remove(key);
    scene.textures.addCanvas(key, c);
  },

  col(n) { return typeof n === 'string' ? n : '#' + n.toString(16).padStart(6, '0'); },

  // amt < 0 dunkler, amt > 0 heller
  shade(n, amt) {
    if (typeof n === 'string') n = parseInt(n.slice(1), 16);
    let r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    return 'rgb(' + Math.round(r) + ',' + Math.round(g) + ',' + Math.round(b) + ')';
  },

  rrPath(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  },

  paint(ctx, fill, stroke, lw = 0.9) {
    if (fill) { ctx.fillStyle = Art.col(fill); ctx.fill(); }
    if (stroke) { ctx.strokeStyle = Art.col(stroke); ctx.lineWidth = lw; ctx.stroke(); }
  },

  rr(ctx, x, y, w, h, r, fill, stroke, lw) { Art.rrPath(ctx, x, y, w, h, r); Art.paint(ctx, fill, stroke, lw); },

  ell(ctx, cx, cy, rx, ry, fill, stroke, lw) {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, Math.PI * 2);
    Art.paint(ctx, fill, stroke, lw);
  },

  poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0], pts[i][1]);
    ctx.closePath();
    Art.paint(ctx, fill, stroke, lw);
  },

  line(ctx, x1, y1, x2, y2, color, lw = 1) {
    ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2);
    ctx.strokeStyle = Art.col(color); ctx.lineWidth = lw; ctx.stroke();
  },

  text(ctx, str, x, y, size, color, weight = 700, align = 'center') {
    ctx.font = `${weight} ${size}px Fredoka, Arial, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillStyle = Art.col(color);
    ctx.fillText(str, x, y);
  },

  // ============================================================
  //  FIGUREN (Einheit: 32 x 56, Füsse bei y = 54)
  // ============================================================
  // spec: { skin, hair:{style,color}, shirt, pants, shoes, beard, glasses, skirt, lips, ivan }
  // opts: { view: 'front'|'back', frame: 0|1|2, mood: 'happy'|'angry' }
  drawPerson(ctx, s, opts = {}) {
    const view = opts.view || 'front';
    const frame = opts.frame || 0;
    const mood = opts.mood || 'happy';
    const legL = frame === 1 ? -1.6 : frame === 2 ? 0.8 : 0;
    const legR = frame === 2 ? -1.6 : frame === 1 ? 0.8 : 0;
    const armL = frame === 1 ? 1 : frame === 2 ? -1 : 0;
    const armR = -armL;

    // Schatten
    Art.ell(ctx, 16, 53.6, 9.5, 2.3, 'rgba(0,0,0,0.22)');

    // Haare hinten (lang / Pferdeschwanz)
    if (view === 'front') Art.hairBack(ctx, s);

    // Beine
    const pants = s.skirt ? s.skin : s.pants;
    Art.rr(ctx, 10.2, 39 + legL, 5.4, 12.5, 2, pants, OUTLINE, 0.8);
    Art.rr(ctx, 16.4, 39 + legR, 5.4, 12.5, 2, pants, OUTLINE, 0.8);
    Art.ell(ctx, 12.6, 51.6 + legL, 3.6, 2, s.shoes || '#2b1d14', OUTLINE, 0.7);
    Art.ell(ctx, 19.4, 51.6 + legR, 3.6, 2, s.shoes || '#2b1d14', OUTLINE, 0.7);
    if (s.skirt) {
      Art.poly(ctx, [[9.5, 38], [22.5, 38], [24.5, 46], [7.5, 46]], s.pants, OUTLINE, 0.8);
      if (s.tricolore) {
        ctx.save();
        ctx.beginPath(); ctx.moveTo(9.5, 38); ctx.lineTo(22.5, 38); ctx.lineTo(24.5, 46); ctx.lineTo(7.5, 46); ctx.closePath(); ctx.clip();
        ctx.fillStyle = '#0055a4'; ctx.fillRect(7, 38, 6, 8.5);
        ctx.fillStyle = '#ffffff'; ctx.fillRect(13, 38, 6, 8.5);
        ctx.fillStyle = '#ef4135'; ctx.fillRect(19, 38, 6, 8.5);
        ctx.restore();
        ctx.beginPath(); ctx.moveTo(9.5, 38); ctx.lineTo(22.5, 38); ctx.lineTo(24.5, 46); ctx.lineTo(7.5, 46); ctx.closePath();
        Art.paint(ctx, null, OUTLINE, 0.8);
      }
    }

    // Arme (hinter dem Körper gezeichnet, Hände sichtbar)
    Art.drawArm(ctx, s, 4.6, 26.5 + armL, view, 'L');
    Art.drawArm(ctx, s, 22.8, 26.5 + armR, view, 'R');

    // Körper
    Art.rr(ctx, 8.5, 25, 15, 16.5, 4.5, s.shirt, OUTLINE, 0.9);
    if (s.tricolore) Art.stripes(ctx, 8.5, 25, 15, 16.5, 4.5, 'v');
    if (s.breton) Art.stripes(ctx, 8.5, 25, 15, 16.5, 4.5, 'h');
    if (s.ivan) Art.ivanVest(ctx, view);
    else if (s.suit && view === 'front') {
      Art.poly(ctx, [[8.6, 26], [14.3, 26], [16, 34], [16, 41.3], [8.6, 41.3]], s.suit, OUTLINE, 0.7);
      Art.poly(ctx, [[23.4, 26], [17.7, 26], [16, 34], [16, 41.3], [23.4, 41.3]], s.suit, OUTLINE, 0.7);
      Art.poly(ctx, [[15.1, 26.5], [16.9, 26.5], [17.3, 33], [16, 35], [14.7, 33]], s.tie || '#c62828');
    } else if (s.hoodie && view === 'front') {
      Art.line(ctx, 14.5, 26.5, 14.2, 32, '#ffffff', 0.7);
      Art.line(ctx, 17.5, 26.5, 17.8, 32, '#ffffff', 0.7);
      Art.rr(ctx, 11, 34.5, 10, 4.5, 2, Art.shade(s.shirt, -0.12));
    } else if (view === 'front') {
      // Kragen
      Art.poly(ctx, [[13, 25.4], [16, 28], [19, 25.4]], Art.shade(s.shirt, -0.15));
    }
    if (s.skirt) { /* Rock schon gezeichnet */ }
    else Art.rr(ctx, 9, 39.4, 14, 1.8, 0.6, s.belt || Art.shade(s.pants, -0.35));
    // Halstuch
    if (s.scarf && view === 'front') {
      Art.poly(ctx, [[12.4, 24.6], [19.6, 24.6], [16, 29.5]], s.scarf, OUTLINE, 0.6);
      Art.ell(ctx, 16, 25.4, 2, 1.2, s.scarf, OUTLINE, 0.5);
    }
    // Baguette unter dem Arm, Fähnchen in der Hand
    if (s.baguette && view === 'front') Art.baguette(ctx, 6.9, 39.1 + armL, s.skin);
    if (s.flag && view === 'front') Art.frenchFlag(ctx, 25.1, 39.1 + armR, frame, s.skin);

    // Hals
    Art.rr(ctx, 14, 20.5, 4, 5.5, 1.5, s.skin);

    // Kopf
    if (view === 'front') Art.drawHeadFront(ctx, s, mood);
    else Art.drawHeadBack(ctx, s);
  },

  drawArm(ctx, s, x, y, view, side) {
    if (s.tricolore || s.breton) {
      const sleeve = s.tricolore ? (side === 'L' ? '#0055a4' : '#ef4135') : '#ffffff';
      Art.rr(ctx, x, y, 4.6, 8, 2.2, sleeve, OUTLINE, 0.8);
      if (s.breton) { Art.line(ctx, x + 0.6, y + 3, x + 4, y + 3, '#1d3557', 1); Art.line(ctx, x + 0.6, y + 6, x + 4, y + 6, '#1d3557', 1); }
      Art.rr(ctx, x + 0.4, y + 7.5, 3.8, 4.4, 1.8, s.skin, OUTLINE, 0.7);
      Art.ell(ctx, x + 2.3, y + 12.6, 2.2, 2.1, s.skin, OUTLINE, 0.7);
      return;
    }
    if (s.ivan) {
      // hochgekrempelte weisse Ärmel
      Art.rr(ctx, x, y, 4.6, 8.5, 2.2, '#f7f7f5', OUTLINE, 0.8);
      Art.rr(ctx, x - 0.2, y + 6.8, 5, 2, 1, '#e4e4e0', OUTLINE, 0.5);
      Art.rr(ctx, x + 0.4, y + 8.6, 3.8, 4.6, 1.8, s.skin, OUTLINE, 0.7);
      Art.ell(ctx, x + 2.3, y + 13.6, 2.2, 2.1, s.skin, OUTLINE, 0.7);
    } else {
      const sleeve = s.suit || s.shirt;
      Art.rr(ctx, x, y, 4.6, 11, 2.2, sleeve, OUTLINE, 0.8);
      Art.ell(ctx, x + 2.3, y + 12.6, 2.2, 2.1, s.skin, OUTLINE, 0.7);
    }
  },

  ivanVest(ctx, view) {
    const vest = '#7e8683', dark = '#5d6563';
    if (view === 'back') {
      Art.rr(ctx, 8.5, 25, 15, 15.5, 4.5, vest, OUTLINE, 0.9);
      Art.line(ctx, 10, 36, 22, 36, dark, 0.6);
      return;
    }
    // linke und rechte Westenhälfte, V-Ausschnitt zeigt das Hemd
    Art.poly(ctx, [[8.6, 26.2], [12.6, 25.2], [15.6, 33.5], [15.6, 40.2], [8.6, 40.2]], vest, OUTLINE, 0.7);
    Art.poly(ctx, [[23.4, 26.2], [19.4, 25.2], [16.4, 33.5], [16.4, 40.2], [23.4, 40.2]], vest, OUTLINE, 0.7);
    // Revers
    Art.poly(ctx, [[12.6, 25.2], [14, 25.4], [15.4, 31], [14.2, 29]], dark);
    Art.poly(ctx, [[19.4, 25.2], [18, 25.4], [16.6, 31], [17.8, 29]], dark);
    // Taschen & Knöpfe
    Art.line(ctx, 10, 36.2, 13.8, 35.8, dark, 0.7);
    Art.line(ctx, 22, 36.2, 18.2, 35.8, dark, 0.7);
    [34.6, 37.2].forEach((y) => Art.ell(ctx, 15.4, y, 0.45, 0.45, '#cfd3d2'));
    // Hemdkragen
    Art.poly(ctx, [[13.2, 24.6], [16, 27.6], [14.6, 23.4]], '#ffffff', OUTLINE, 0.5);
    Art.poly(ctx, [[18.8, 24.6], [16, 27.6], [17.4, 23.4]], '#ffffff', OUTLINE, 0.5);
  },

  // Streifen auf dem Oberteil: 'v' = Trikolore (blau-weiss-rot), 'h' = Marinière
  stripes(ctx, x, y, w, h, r, dir) {
    ctx.save();
    Art.rrPath(ctx, x, y, w, h, r); ctx.clip();
    if (dir === 'v') {
      ctx.fillStyle = '#0055a4'; ctx.fillRect(x, y, w / 3, h);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x + w / 3, y, w / 3, h);
      ctx.fillStyle = '#ef4135'; ctx.fillRect(x + 2 * w / 3, y, w / 3 + 0.5, h);
    } else {
      ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, w, h);
      ctx.fillStyle = '#1d3557';
      for (let yy = y + 2.5; yy < y + h; yy += 3) ctx.fillRect(x, yy, w, 1.3);
    }
    ctx.restore();
    Art.rr(ctx, x, y, w, h, r, null, OUTLINE, 0.9);
  },

  baguette(ctx, hx, hy, skin) {
    ctx.save();
    ctx.translate(hx + 2.5, hy - 3); ctx.rotate(-0.95);
    Art.rr(ctx, -12, -2.3, 24, 4.6, 2.3, '#d9a05b', OUTLINE, 0.7);
    Art.line(ctx, -10, -0.8, -10.5, -0.8, '#fff3d6', 0.5);
    [-7, -2, 3, 8].forEach((x) => Art.line(ctx, x - 1.2, -1.4, x + 1.2, 0.6, '#a86d2f', 0.7));
    Art.line(ctx, -11, -1.4, 11, -1.4, 'rgba(255,255,255,0.35)', 0.6);
    ctx.restore();
    Art.ell(ctx, hx, hy, 2.2, 2.1, skin, OUTLINE, 0.7);
  },

  frenchFlag(ctx, hx, hy, frame, skin) {
    const top = hy - 18;
    Art.line(ctx, hx, hy + 1.5, hx, top, '#6d4c41', 0.9);
    const wave = frame === 1 ? 0.8 : frame === 2 ? -0.8 : 0.3;
    const fw = 8.4, fh = 5.6, x0 = hx + 0.3;
    const cols = ['#0055a4', '#ffffff', '#ef4135'];
    for (let i = 0; i < 3; i++) {
      const xa = x0 + i * fw / 3, xb = x0 + (i + 1) * fw / 3;
      const ya = top + wave * (i / 3), yb = top + wave * ((i + 1) / 3);
      ctx.beginPath();
      ctx.moveTo(xa, ya); ctx.lineTo(xb, yb); ctx.lineTo(xb, yb + fh); ctx.lineTo(xa, ya + fh); ctx.closePath();
      ctx.fillStyle = cols[i]; ctx.fill();
    }
    ctx.beginPath(); ctx.moveTo(x0, top); ctx.lineTo(x0 + fw, top + wave); ctx.lineTo(x0 + fw, top + wave + fh); ctx.lineTo(x0, top + fh); ctx.closePath();
    Art.paint(ctx, null, OUTLINE, 0.6);
    Art.ell(ctx, hx, top - 0.6, 0.8, 0.8, '#e0b23a');
    // Hand über dem Stab
    Art.ell(ctx, hx, hy, 2.2, 2.1, skin, OUTLINE, 0.7);
  },

  hairBack(ctx, s) {
    const h = s.hair;
    if (!h) return;
    if (h.style === 'long') Art.rr(ctx, 6.6, 7, 18.8, 21.5, 7.5, h.color, OUTLINE, 0.8);
    if (h.style === 'ponytail') Art.ell(ctx, 24.8, 16, 2.8, 7, h.color, OUTLINE, 0.8);
  },

  drawHeadFront(ctx, s, mood) {
    const skin = s.skin;
    const skinDark = Art.shade(skin, -0.12);
    // Ohren
    Art.ell(ctx, 7.6, 13.8, 2, 2.4, skin, OUTLINE, 0.8);
    Art.ell(ctx, 24.4, 13.8, 2, 2.4, skin, OUTLINE, 0.8);
    Art.ell(ctx, 7.8, 13.8, 0.9, 1.3, skinDark);
    Art.ell(ctx, 24.2, 13.8, 0.9, 1.3, skinDark);
    // Gesicht
    Art.ell(ctx, 16, 13.4, 8.5, 9.1, skin, OUTLINE, 0.9);

    // Bart
    if (s.beard) {
      const beardPath = () => {
        ctx.beginPath();
        ctx.moveTo(7.7, 11.6);
        ctx.quadraticCurveTo(7.4, 20.8, 12.2, 22.3);
        ctx.quadraticCurveTo(16, 23.9, 19.8, 22.3);
        ctx.quadraticCurveTo(24.6, 20.8, 24.3, 11.6);
      };
      beardPath(); ctx.closePath(); Art.paint(ctx, s.beard);
      beardPath(); Art.paint(ctx, null, OUTLINE, 0.8);
      // Wangen (Haut über dem Bart)
      ctx.beginPath();
      ctx.moveTo(8.3, 11.3);
      ctx.quadraticCurveTo(9.4, 15.7, 12.6, 15.5);
      ctx.lineTo(19.4, 15.5);
      ctx.quadraticCurveTo(22.6, 15.7, 23.7, 11.3);
      ctx.closePath();
      Art.paint(ctx, skin);
      // Bartstoppeln
      ctx.fillStyle = 'rgba(30,18,10,0.16)';
      for (let i = 0; i < 18; i++) {
        const a = Math.PI * (0.1 + 0.8 * ((i * 37) % 26) / 26);
        const r = 5 + ((i * 13) % 7) * 0.45;
        ctx.fillRect(16 + Math.cos(a) * r * 1.05 - 0.25, 15.5 + Math.sin(a) * r * 0.85 - 0.25, 0.5, 0.5);
      }
    }

    // Nase
    Art.ell(ctx, 16, 14.3, 1.3, 1, skinDark);
    // gezwirbelter Schnurrbart
    if (s.mustache) {
      ctx.strokeStyle = s.mustache; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(16, 15.6); ctx.quadraticCurveTo(13.6, 16.8, 11.8, 15.4); ctx.quadraticCurveTo(11.2, 14.6, 12, 14.3); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(16, 15.6); ctx.quadraticCurveTo(18.4, 16.8, 20.2, 15.4); ctx.quadraticCurveTo(20.8, 14.6, 20, 14.3); ctx.stroke();
    }

    // Augen
    const ey = 11.9;
    if (mood === 'angry') {
      Art.ell(ctx, 12.8, ey + 0.3, 1, 1, '#2a1c14');
      Art.ell(ctx, 19.2, ey + 0.3, 1, 1, '#2a1c14');
    } else if (s.ivan) {
      // lachende, leicht zusammengekniffene Augen
      Art.ell(ctx, 12.8, ey + 0.1, 1.25, 1.15, '#2a1c14');
      Art.ell(ctx, 19.2, ey + 0.1, 1.25, 1.15, '#2a1c14');
      Art.ell(ctx, 12.8, ey + 1.25, 1.7, 0.75, skin);
      Art.ell(ctx, 19.2, ey + 1.25, 1.7, 0.75, skin);
      Art.ell(ctx, 13.2, ey - 0.3, 0.32, 0.32, '#ffffff');
      Art.ell(ctx, 19.6, ey - 0.3, 0.32, 0.32, '#ffffff');
      // Lachfalten
      ctx.strokeStyle = 'rgba(120,70,40,0.45)'; ctx.lineWidth = 0.45;
      ctx.beginPath(); ctx.arc(10.2, ey + 0.4, 1, Math.PI * 0.75, Math.PI * 1.25); ctx.stroke();
      ctx.beginPath(); ctx.arc(21.8, ey + 0.4, 1, -Math.PI * 0.25, Math.PI * 0.25); ctx.stroke();
    } else {
      Art.ell(ctx, 12.8, ey, 1.05, 1.3, '#2a1c14');
      Art.ell(ctx, 19.2, ey, 1.05, 1.3, '#2a1c14');
      Art.ell(ctx, 13.2, ey - 0.45, 0.35, 0.35, '#ffffff');
      Art.ell(ctx, 19.6, ey - 0.45, 0.35, 0.35, '#ffffff');
    }
    // Augenbrauen
    const browC = s.brow || (s.hair && s.hair.color) || '#3a281c';
    if (mood === 'angry') {
      Art.line(ctx, 10.8, 8.6, 14.3, 10.2, browC, 1.2);
      Art.line(ctx, 21.2, 8.6, 17.7, 10.2, browC, 1.2);
    } else {
      Art.line(ctx, 11, 9.7, 14.2, 9.3, browC, s.ivan ? 1.35 : 1);
      Art.line(ctx, 17.8, 9.3, 21, 9.7, browC, s.ivan ? 1.35 : 1);
    }
    // Wimpern
    if (s.lashes && mood !== 'angry') {
      Art.line(ctx, 11.6, 11, 11.1, 10.4, '#2a1c14', 0.5);
      Art.line(ctx, 20.4, 11, 20.9, 10.4, '#2a1c14', 0.5);
    }

    // Wangenröte
    Art.ell(ctx, 10.6, 14.6, 1.7, 1, mood === 'angry' ? 'rgba(229,57,53,0.45)' : 'rgba(244,143,143,0.35)');
    Art.ell(ctx, 21.4, 14.6, 1.7, 1, mood === 'angry' ? 'rgba(229,57,53,0.45)' : 'rgba(244,143,143,0.35)');

    // Mund
    if (mood === 'angry') {
      ctx.beginPath(); ctx.arc(16, 19.4, 2.2, Math.PI * 1.2, Math.PI * 1.8);
      ctx.strokeStyle = '#5a1f1f'; ctx.lineWidth = 0.9; ctx.stroke();
    } else if (s.beard || s.grin) {
      // breites Lächeln mit Zähnen
      ctx.beginPath();
      ctx.moveTo(12.9, 16.9);
      ctx.quadraticCurveTo(16, 20.6, 19.1, 16.9);
      ctx.closePath();
      Art.paint(ctx, '#ffffff', '#5a2e1f', 0.6);
    } else {
      ctx.beginPath(); ctx.arc(16, s.mustache ? 16.6 : 15.9, s.mustache ? 1.8 : 2.3, Math.PI * 0.2, Math.PI * 0.8);
      ctx.strokeStyle = s.lips || '#7a3b2e'; ctx.lineWidth = s.lips ? 1.1 : 0.85; ctx.stroke();
    }

    // Sommersprossen
    if (s.freckles) {
      ctx.fillStyle = 'rgba(160,90,50,0.55)';
      [[10.5, 13.6], [11.4, 14.5], [9.8, 14.8], [21.5, 13.6], [20.6, 14.5], [22.2, 14.8]].forEach(([x, y]) => ctx.fillRect(x, y, 0.5, 0.5));
    }

    // Brille
    if (s.glasses) {
      ctx.strokeStyle = '#263238'; ctx.lineWidth = 0.7;
      ctx.beginPath(); ctx.arc(12.8, 12, 2.4, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(19.2, 12, 2.4, 0, Math.PI * 2); ctx.stroke();
      Art.line(ctx, 15.2, 12, 16.8, 12, '#263238', 0.7);
    }

    Art.hairFront(ctx, s);
  },

  beret(ctx, color) {
    ctx.save();
    ctx.translate(14.6, 5.4); ctx.rotate(-0.2);
    Art.ell(ctx, 0, 0, 10.2, 3.7, color, OUTLINE, 0.8);
    Art.ell(ctx, -2.5, -1.2, 4.5, 1.1, 'rgba(255,255,255,0.15)');
    Art.rr(ctx, -0.5, -5.2, 1.4, 2.2, 0.6, color, OUTLINE, 0.5);
    ctx.restore();
  },

  hairFront(ctx, s) {
    Art.hairStyle(ctx, s);
    if (s.beret) Art.beret(ctx, s.beret);
  },

  hairStyle(ctx, s) {
    const h = s.hair;
    if (!h) return;
    const c = h.color;
    const crown = (hairlineY, sideY) => {
      ctx.beginPath();
      ctx.moveTo(7.5, sideY);
      ctx.quadraticCurveTo(7.2, 3.2, 16, 3.5);
      ctx.quadraticCurveTo(24.8, 3.2, 24.5, sideY);
      ctx.quadraticCurveTo(22.6, hairlineY - 0.4, 16, hairlineY);
      ctx.quadraticCurveTo(9.4, hairlineY - 0.4, 7.5, sideY);
      ctx.closePath();
      Art.paint(ctx, c, OUTLINE, 0.8);
    };
    switch (h.style) {
      case 'buzz': // Ivan: sehr kurz, Seiten ausrasiert
      {
        // kurzer Schnitt: Kontur nur oben, Haaransatz weich, Seiten heller (Fade)
        const top = () => {
          ctx.beginPath();
          ctx.moveTo(7.6, 11);
          ctx.quadraticCurveTo(7.3, 3.4, 16, 3.7);
          ctx.quadraticCurveTo(24.7, 3.4, 24.4, 11);
        };
        top();
        ctx.quadraticCurveTo(23.4, 8.4, 21, 7.6);
        ctx.quadraticCurveTo(16, 6.9, 11, 7.6);
        ctx.quadraticCurveTo(8.6, 8.4, 7.6, 11);
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, 3.5, 0, 11);
        gr.addColorStop(0, c); gr.addColorStop(0.7, c); gr.addColorStop(1, 'rgba(58,40,28,0.55)');
        ctx.fillStyle = gr; ctx.fill();
        top(); Art.paint(ctx, null, OUTLINE, 0.8);
        Art.ell(ctx, 18.5, 5.2, 3, 0.8, 'rgba(255,255,255,0.12)');
        break;
      }
      case 'short':
        crown(8.2, 11.2);
        Art.poly(ctx, [[12, 7.6], [15.5, 7.2], [13.4, 9.6]], c);
        break;
      case 'long':
        crown(8.6, 12);
        Art.rr(ctx, 6.8, 9, 3.4, 13, 1.7, c, OUTLINE, 0.6);
        Art.rr(ctx, 21.8, 9, 3.4, 13, 1.7, c, OUTLINE, 0.6);
        break;
      case 'bun':
        crown(8, 11);
        Art.ell(ctx, 16, 3.2, 3.8, 3, c, OUTLINE, 0.8);
        break;
      case 'ponytail':
        crown(8.2, 11);
        break;
      case 'curly':
        crown(8.2, 11.5);
        for (let i = 0; i <= 8; i++) {
          const a = Math.PI * (1 + i / 8);
          Art.ell(ctx, 16 + Math.cos(a) * 8.6, 9 + Math.sin(a) * 6.2, 2.4, 2.4, c, OUTLINE, 0.6);
        }
        Art.ell(ctx, 16, 4.5, 5, 2.6, c);
        break;
      case 'bald':
        Art.ell(ctx, 8.6, 11.8, 1.4, 2.8, c, OUTLINE, 0.6);
        Art.ell(ctx, 23.4, 11.8, 1.4, 2.8, c, OUTLINE, 0.6);
        Art.ell(ctx, 18.5, 6, 2.2, 1, 'rgba(255,255,255,0.35)');
        break;
      case 'beret':
        crown(8.6, 11.4);
        break;
      case 'cap':
        ctx.beginPath();
        ctx.moveTo(7.3, 10.2);
        ctx.quadraticCurveTo(7.2, 2.6, 16, 2.8);
        ctx.quadraticCurveTo(24.8, 2.6, 24.7, 10.2);
        ctx.closePath();
        Art.paint(ctx, c, OUTLINE, 0.8);
        Art.ell(ctx, 16, 10.2, 9.4, 1.9, Art.shade(c, -0.25), OUTLINE, 0.7);
        Art.ell(ctx, 16, 5.6, 2.4, 1.5, '#ffffff');
        break;
    }
  },

  drawHeadBack(ctx, s) {
    const skin = s.skin;
    Art.ell(ctx, 7.6, 13.8, 2, 2.4, skin, OUTLINE, 0.8);
    Art.ell(ctx, 24.4, 13.8, 2, 2.4, skin, OUTLINE, 0.8);
    Art.ell(ctx, 16, 13.4, 8.5, 9.1, skin, OUTLINE, 0.9);
    const h = s.hair;
    if (h) {
      ctx.beginPath();
      ctx.moveTo(7.6, 15.5);
      ctx.quadraticCurveTo(7, 3.2, 16, 3.5);
      ctx.quadraticCurveTo(25, 3.2, 24.4, 15.5);
      ctx.quadraticCurveTo(20, 20.5, 16, 20.2);
      ctx.quadraticCurveTo(12, 20.5, 7.6, 15.5);
      ctx.closePath();
      Art.paint(ctx, h.color, OUTLINE, 0.8);
    }
  },

  // ============================================================
  //  AUTOS (Seitenansicht, Front nach rechts)
  //  Einheit: Breite len + 8, Höhe 44, Räder unten bei y = 40
  // ============================================================
  carStyles: {
    sedan:   { body: 19, cabTop: 7,  cabA: 0.24, cabB: 0.33, cabC: 0.66, cabD: 0.8, windows: 2 },
    sport:   { body: 23, cabTop: 13, cabA: 0.3,  cabB: 0.42, cabC: 0.64, cabD: 0.8, windows: 1, spoiler: true, low: true },
    suv:     { body: 16, cabTop: 3,  cabA: 0.14, cabB: 0.18, cabC: 0.7,  cabD: 0.82, windows: 3, rack: true },
    limo:    { body: 19, cabTop: 7,  cabA: 0.18, cabB: 0.26, cabC: 0.72, cabD: 0.84, windows: 3 },
    stretch: { body: 19, cabTop: 7,  cabA: 0.12, cabB: 0.17, cabC: 0.8,  cabD: 0.88, windows: 5 },
    cabrio:  { body: 20, cabTop: 12, cabA: 0.5,  cabB: 0.6,  cabC: 0.62, cabD: 0.74, windows: 0, roofless: true },
    hyper:   { body: 24, cabTop: 13, cabA: 0.32, cabB: 0.45, cabC: 0.6,  cabD: 0.78, windows: 1, spoiler: true, low: true, wedge: true },
  },

  drawCar(ctx, style, color, len) {
    const st = Art.carStyles[style] || Art.carStyles.sedan;
    const x0 = 4, X = (f) => x0 + len * f;
    const main = Art.col(color);
    const dark = Art.shade(color, -0.25);
    const light = Art.shade(color, 0.3);
    // Schatten
    Art.ell(ctx, x0 + len / 2, 40.5, len / 2 + 1, 3, 'rgba(0,0,0,0.25)');
    // Kabine / Dach
    if (!st.roofless) {
      ctx.beginPath();
      ctx.moveTo(X(st.cabA), st.body + 1);
      ctx.quadraticCurveTo(X(st.cabB) - 1, st.cabTop, X(st.cabB) + 2, st.cabTop);
      ctx.lineTo(X(st.cabC) - 2, st.cabTop);
      ctx.quadraticCurveTo(X(st.cabC) + 1, st.cabTop, X(st.cabD), st.body + 1);
      ctx.closePath();
      Art.paint(ctx, main, OUTLINE, 0.9);
      // Fenster
      const wy = st.cabTop + 2.2, wb = st.body;
      const xa = X(st.cabA) + 3, xd = X(st.cabD) - 3;
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(xa, wb);
      ctx.quadraticCurveTo(X(st.cabB), wy, X(st.cabB) + 3, wy);
      ctx.lineTo(X(st.cabC) - 3, wy);
      ctx.quadraticCurveTo(X(st.cabC), wy, xd, wb);
      ctx.closePath();
      const gr = ctx.createLinearGradient(0, wy, 0, wb);
      gr.addColorStop(0, '#d6f0ff'); gr.addColorStop(1, '#7fb6dc');
      ctx.fillStyle = gr; ctx.fill();
      ctx.clip();
      // Fenstersäulen
      for (let i = 1; i < st.windows; i++) {
        const px = xa + (xd - xa) * i / st.windows;
        ctx.fillStyle = dark; ctx.fillRect(px - 0.9, wy - 1, 1.8, wb - wy + 2);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      ctx.beginPath(); ctx.moveTo(xa + 6, wb); ctx.lineTo(xa + 10, wy); ctx.lineTo(xa + 13, wy); ctx.lineTo(xa + 9, wb); ctx.fill();
      ctx.restore();
      if (st.rack) Art.rr(ctx, X(0.2), st.cabTop - 2.4, len * 0.48, 1.6, 0.8, '#424242');
    } else {
      // Cabrio: Frontscheibe + Sitze
      Art.poly(ctx, [[X(0.58), st.body + 1], [X(0.66), st.cabTop - 2], [X(0.68), st.cabTop - 2], [X(0.62), st.body + 1]], '#bfe6ff', OUTLINE, 0.7);
      Art.rr(ctx, X(0.3), st.body - 7, 6, 8, 2, '#5d4037', OUTLINE, 0.6);
      Art.rr(ctx, X(0.44), st.body - 7, 6, 8, 2, '#5d4037', OUTLINE, 0.6);
    }
    // Karosserie unten
    const bodyTop = st.body;
    ctx.beginPath();
    if (st.wedge) {
      ctx.moveTo(x0, bodyTop - 2);
      ctx.lineTo(X(0.7), bodyTop);
      ctx.lineTo(x0 + len, bodyTop + 7);
      ctx.quadraticCurveTo(x0 + len + 1, 36, x0 + len - 4, 36);
      ctx.lineTo(x0 + 3, 36);
      ctx.quadraticCurveTo(x0, 36, x0, 32);
      ctx.closePath();
    } else {
      Art.rrPath(ctx, x0, bodyTop, len, 36 - bodyTop, st.low ? 5 : 6);
    }
    const bg = ctx.createLinearGradient(0, bodyTop, 0, 36);
    bg.addColorStop(0, light); bg.addColorStop(0.45, main); bg.addColorStop(1, dark);
    ctx.fillStyle = bg; ctx.fill();
    ctx.strokeStyle = OUTLINE; ctx.lineWidth = 0.9; ctx.stroke();
    // Zierlinie & Glanz
    Art.line(ctx, x0 + 4, bodyTop + 3, x0 + len - 5, bodyTop + 3, 'rgba(255,255,255,0.45)', 0.9);
    // Türen
    if (!st.wedge) {
      const doors = style === 'stretch' ? [0.3, 0.5, 0.7] : style === 'limo' ? [0.38, 0.6] : [0.5];
      doors.forEach((f) => {
        Art.line(ctx, X(f), bodyTop + 1, X(f), 33, dark, 0.6);
        Art.rr(ctx, X(f) + 2.5, bodyTop + 5, 3, 1.1, 0.5, dark);
      });
    }
    // Lichter
    Art.rr(ctx, x0 + len - 3.2, bodyTop + 3.5, 3.2, 3.2, 1.2, '#fff6c2', OUTLINE, 0.5);
    Art.rr(ctx, x0, bodyTop + 3.5, 2.6, 3.2, 1, '#e53935', OUTLINE, 0.5);
    // Stossstangen
    Art.rr(ctx, x0 + len - 6, 32.8, 7, 3, 1.4, '#9e9e9e', OUTLINE, 0.5);
    Art.rr(ctx, x0 - 1, 32.8, 7, 3, 1.4, '#9e9e9e', OUTLINE, 0.5);
    // Spoiler
    if (st.spoiler) {
      Art.rr(ctx, x0 - 1, bodyTop - 4.5, 9, 2, 1, dark, OUTLINE, 0.6);
      Art.line(ctx, x0 + 4, bodyTop - 2.5, x0 + 4, bodyTop, OUTLINE, 0.8);
    }
    // Räder
    const wr = st.low ? 5.8 : 6.4;
    [X(0.2), X(0.8)].forEach((wx) => {
      Art.ell(ctx, wx, 40 - wr + 0.6, wr + 1.2, wr + 1.2, dark);
      Art.ell(ctx, wx, 40 - wr + 0.6, wr, wr, '#1f1f1f', OUTLINE, 0.6);
      Art.ell(ctx, wx, 40 - wr + 0.6, wr * 0.5, wr * 0.5, '#cfd8dc', OUTLINE, 0.4);
      Art.ell(ctx, wx, 40 - wr + 0.6, wr * 0.15, wr * 0.15, '#78909c');
    });
  },

  // ============================================================
  //  SYMBOLE
  // ============================================================
  icons: {
    pizza(ctx, kind) {
      const crust = kind === 'burnt' ? '#2b2b2b' : kind === 'raw' ? '#f1dfbd' : '#d99a52';
      const sauce = kind === 'burnt' ? '#1a1a1a' : kind === 'raw' ? '#e7836c' : '#d9442b';
      const cheese = kind === 'burnt' ? '#333' : kind === 'raw' ? '#fff3c4' : '#ffd34d';
      const dot = kind === 'burnt' ? '#111' : kind === 'raw' ? '#cf7a7f' : '#b3262e';
      Art.ell(ctx, 14, 14.6, 12.4, 12.4, 'rgba(0,0,0,0.18)');
      Art.ell(ctx, 14, 13.6, 12.4, 12.4, crust, OUTLINE, 0.9);
      Art.ell(ctx, 14, 13.6, 10, 10, sauce);
      Art.ell(ctx, 14, 13.6, 8.6, 8.6, cheese);
      [[10, 10], [18, 10.6], [13, 17.6], [19, 16.4], [8.6, 15.6]].forEach(([x, y]) => Art.ell(ctx, x, y, 2.2, 2.2, dot));
      if (kind !== 'burnt' && kind !== 'raw') { Art.ell(ctx, 16, 12.5, 1, 1, '#3fa34d'); Art.ell(ctx, 11.5, 13.5, 1, 1, '#3fa34d'); }
    },
    car(ctx) {
      ctx.save(); ctx.translate(0, 3); ctx.scale(0.3, 0.3);
      Art.drawCar(ctx, 'sedan', 0x3b82c4, 84);
      ctx.restore();
    },
    door(ctx) {
      Art.rr(ctx, 7, 2, 14, 24, 1.5, '#8b5a2b', OUTLINE, 0.9);
      Art.rr(ctx, 9.5, 4.5, 9, 8, 1, '#a9713d');
      Art.rr(ctx, 9.5, 14.5, 9, 9, 1, '#a9713d');
      Art.ell(ctx, 18.2, 14, 1.2, 1.2, '#ffd34d', OUTLINE, 0.4);
    },
    box(ctx) {
      Art.poly(ctx, [[3, 10], [25, 10], [25, 25], [3, 25]], '#c8a165', OUTLINE, 0.9);
      Art.poly(ctx, [[3, 10], [8, 5], [20, 5], [25, 10]], '#dcb67a', OUTLINE, 0.9);
      Art.rr(ctx, 12, 5, 4, 20, 0.5, '#a9844f');
    },
    watch(ctx) {
      Art.rr(ctx, 10, 1, 8, 26, 2, '#4e342e', OUTLINE, 0.7);
      Art.ell(ctx, 14, 14, 9, 9, '#e0b23a', OUTLINE, 0.9);
      Art.ell(ctx, 14, 14, 7, 7, '#ffffff');
      Art.line(ctx, 14, 14, 14, 9, '#222', 1.1);
      Art.line(ctx, 14, 14, 17.5, 15, '#222', 1.1);
    },
    coin(ctx) {
      Art.ell(ctx, 12, 12, 11, 11, '#c9971c', OUTLINE, 0.8);
      Art.ell(ctx, 12, 12, 8.6, 8.6, '#f7d154');
      Art.text(ctx, 'Fr', 12, 12.5, 9, '#a0740f');
    },
    laptop(ctx) {
      Art.rr(ctx, 5, 3, 18, 13, 1.5, '#455a64', OUTLINE, 0.8);
      Art.rr(ctx, 6.6, 4.6, 14.8, 9.8, 0.8, '#8fd3ff');
      Art.poly(ctx, [[2, 17], [26, 17], [27.5, 21], [0.5, 21]], '#90a4ae', OUTLINE, 0.8);
    },
    star(ctx, on) {
      const pts = [];
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? 14 : 6.2;
        const a = -Math.PI / 2 + i * Math.PI / 5;
        pts.push([16 + Math.cos(a) * r, 16.5 + Math.sin(a) * r]);
      }
      Art.poly(ctx, pts, on ? '#ffc107' : '#6d6d6d', OUTLINE, 1);
      if (on) Art.ell(ctx, 13, 12, 2, 1.4, 'rgba(255,255,255,0.6)');
    },
    tool(ctx) {
      ctx.save(); ctx.translate(14, 14); ctx.rotate(-Math.PI / 4);
      Art.rr(ctx, -2.4, -2, 4.8, 15, 2, '#90a4ae', OUTLINE, 0.8);
      ctx.beginPath(); ctx.arc(0, -5, 5.5, 0, Math.PI * 2); Art.paint(ctx, '#90a4ae', OUTLINE, 0.8);
      Art.rr(ctx, -1.8, -11.5, 3.6, 6, 0.6, '#fdf6e3');
      ctx.restore();
    },
    anger(ctx) {
      ctx.strokeStyle = '#e53935'; ctx.lineWidth = 2.2;
      [[0, 1], [1, 0], [0, -1], [-1, 0]].forEach(([dx, dy]) => {
        ctx.beginPath();
        const cx = 10 + dx * 4.5, cy = 10 + dy * 4.5;
        ctx.arc(cx, cy, 3, Math.atan2(dy, dx) + Math.PI * 0.6, Math.atan2(dy, dx) + Math.PI * 1.4);
        ctx.stroke();
      });
    },
  },

  // Gegenstände für den Online-Verkauf (Einheit 40 x 40)
  items: {
    lampe(ctx) {
      Art.poly(ctx, [[12, 6], [28, 6], [33, 18], [7, 18]], '#f2c14e', OUTLINE, 1);
      Art.rr(ctx, 18.5, 18, 3, 14, 1, '#795548', OUTLINE, 0.7);
      Art.ell(ctx, 20, 34, 9, 3, '#5d4037', OUTLINE, 0.8);
      Art.ell(ctx, 20, 20, 5, 2, 'rgba(255,240,150,0.7)');
    },
    velo(ctx) {
      ctx.lineWidth = 1.6; ctx.strokeStyle = '#263238';
      ctx.beginPath(); ctx.arc(10, 27, 7.5, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.arc(30, 27, 7.5, 0, Math.PI * 2); ctx.stroke();
      ctx.strokeStyle = '#3b82c4'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(10, 27); ctx.lineTo(17, 16); ctx.lineTo(28, 16); ctx.lineTo(30, 27); ctx.moveTo(17, 16); ctx.lineTo(20, 27); ctx.lineTo(28, 16); ctx.stroke();
      Art.rr(ctx, 13.5, 12.5, 7, 2.5, 1, '#263238');
      Art.line(ctx, 28, 16, 27, 10.5, '#263238', 1.6);
      Art.line(ctx, 24.5, 10.5, 30, 10.5, '#263238', 1.6);
    },
    zwerg(ctx) {
      Art.rr(ctx, 13, 22, 14, 13, 4, '#3b82c4', OUTLINE, 0.8);
      Art.ell(ctx, 20, 19, 6, 5.5, '#f2c4a2', OUTLINE, 0.8);
      Art.poly(ctx, [[20, 24], [14, 20], [26, 20]], '#ffffff', OUTLINE, 0.6);
      Art.poly(ctx, [[13, 16], [27, 16], [21, 2]], '#d64545', OUTLINE, 0.9);
      Art.ell(ctx, 18, 18.5, 0.8, 0.8, '#222'); Art.ell(ctx, 22, 18.5, 0.8, 0.8, '#222');
      Art.ell(ctx, 20, 20.5, 1.4, 1, '#e8a090');
    },
    gitarre(ctx) {
      ctx.save(); ctx.translate(20, 20); ctx.rotate(-0.6);
      Art.rr(ctx, -1.6, -18, 3.2, 18, 1, '#5d4037', OUTLINE, 0.7);
      Art.ell(ctx, 0, 6, 8, 8, '#c27c3c', OUTLINE, 0.9);
      Art.ell(ctx, 0, -2, 6, 6, '#c27c3c', OUTLINE, 0.9);
      Art.ell(ctx, 0, 6, 8, 8, '#c27c3c');
      Art.ell(ctx, 0, 1.5, 2.4, 2.4, '#3e2723');
      Art.rr(ctx, -2.4, -20, 4.8, 4, 1, '#3e2723');
      ctx.restore();
    },
    tv(ctx) {
      Art.rr(ctx, 3, 6, 34, 23, 2.5, '#263238', OUTLINE, 1);
      const g = ctx.createLinearGradient(5, 8, 35, 27);
      g.addColorStop(0, '#4fc3f7'); g.addColorStop(1, '#1a237e');
      Art.rrPath(ctx, 5.5, 8.5, 29, 18, 1.5); ctx.fillStyle = g; ctx.fill();
      Art.rr(ctx, 15, 29, 10, 3, 1, '#37474f');
      Art.rr(ctx, 11, 32, 18, 2.5, 1, '#37474f');
    },
    sessel(ctx) {
      Art.rr(ctx, 8, 6, 24, 20, 6, '#7a5c99', OUTLINE, 1);
      Art.rr(ctx, 4, 16, 8, 16, 3, '#6a4c89', OUTLINE, 0.9);
      Art.rr(ctx, 28, 16, 8, 16, 3, '#6a4c89', OUTLINE, 0.9);
      Art.rr(ctx, 11, 20, 18, 10, 3, '#8d6fad', OUTLINE, 0.8);
      Art.rr(ctx, 7, 32, 3, 4, 1, '#4e342e'); Art.rr(ctx, 30, 32, 3, 4, 1, '#4e342e');
    },
    konsole(ctx) {
      Art.rr(ctx, 6, 10, 28, 9, 2, '#212121', OUTLINE, 0.9);
      Art.rr(ctx, 9, 13, 8, 1.5, 0.7, '#4fc3f7');
      Art.rr(ctx, 8, 23, 24, 11, 5.5, '#424242', OUTLINE, 0.9);
      Art.ell(ctx, 14, 28.5, 2, 2, '#9e9e9e');
      Art.ell(ctx, 26, 27, 1.2, 1.2, '#e53935'); Art.ell(ctx, 28.5, 29.5, 1.2, 1.2, '#43a047');
    },
  },
};

// ------------------------------------------------------------
//  Aussehen von Ivan (nach Foto) und den Kunden
// ------------------------------------------------------------
const IVAN_SPEC = {
  ivan: true,
  skin: '#f1c3a1',
  hair: { style: 'buzz', color: '#3a281c' },
  beard: '#6b4529',
  brow: '#3a281c',
  shirt: '#f7f7f5',
  pants: '#5b4130',
  belt: '#3a2a1e',
  shoes: '#2b1d14',
};

const CUSTOMER_SPECS = [
  { skin: '#f6d2b4', hair: { style: 'long', color: '#e9c46a' }, shirt: '#e63946', pants: '#3d5a80', lashes: true, lips: '#c0392b' },
  { skin: '#c68642', hair: { style: 'short', color: '#1b1b1b' }, beard: '#1b1b1b', shirt: '#2a9d8f', pants: '#6c757d' },
  { skin: '#f3c9a8', hair: { style: 'bald', color: '#cfcfcf' }, glasses: true, shirt: '#d4b483', pants: '#6d4c41', brow: '#9e9e9e' },
  { skin: '#e0ac7e', hair: { style: 'bun', color: '#1b1b1b' }, shirt: '#8338ec', pants: '#2b2d42', skirt: true, lashes: true, lips: '#ad1457' },
  { skin: '#f6d2b4', hair: { style: 'cap', color: '#d62828' }, shirt: '#3a86ff', pants: '#3d5a80', hoodie: true, brow: '#6d4c41' },
  { skin: '#8d5524', hair: { style: 'curly', color: '#2b1a10' }, shirt: '#ffbe0b', pants: '#f1f1f1', lashes: true, lips: '#6d1b1b' },
  { skin: '#f8d9c0', hair: { style: 'short', color: '#c8551f' }, freckles: true, shirt: '#52b788', pants: '#b08968' },
  { skin: '#ffdbac', hair: { style: 'ponytail', color: '#7b4b2a' }, glasses: true, shirt: '#ff70a6', pants: '#3d5a80', lashes: true, lips: '#d81b60' },
  { skin: '#f3c9a8', hair: { style: 'curly', color: '#d9d9d9' }, shirt: '#b39ddb', pants: '#7e57c2', skirt: true, glasses: true, brow: '#9e9e9e' },
  { skin: '#d9a679', hair: { style: 'short', color: '#4e342e' }, shirt: '#ffffff', suit: '#37474f', pants: '#37474f', tie: '#c62828', grin: true },
  // Franzosen (Klischee): Baskenmütze, Baguette, Trikolore, Fähnchen
  { french: true, skin: '#f3cfb0', hair: { style: 'beret', color: '#2b1d14' }, beret: '#1d1d2b', mustache: '#2b1d14', shirt: '#ffffff', tricolore: true, pants: '#2b2d42', baguette: true, flag: true },
  { french: true, skin: '#f8dcc4', hair: { style: 'long', color: '#6d3b1f' }, beret: '#c62828', shirt: '#ffffff', tricolore: true, skirt: true, pants: '#ef4135', lashes: true, lips: '#c62828', baguette: true, flag: true },
  { french: true, skin: '#eec39a', hair: { style: 'beret', color: '#3e2723' }, beret: '#1d1d2b', mustache: '#3e2723', shirt: '#ffffff', breton: true, scarf: '#ef4135', pants: '#1d3557', baguette: true, flag: true },
];
