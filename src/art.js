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

  // ---------- Soft-3D: Licht kommt von oben links ----------
  // Jede gefüllte Form (rr, ell, poly) bekommt automatisch einen Verlauf:
  // Kugeln/Ellipsen leuchten oben links und werden unten rechts dunkler,
  // Kästen sind oben heller und unten dunkler. Art.soft = false schaltet es aus.
  soft: true,
  softAmt: 1,

  parseColor(c) {
    if (typeof c === 'number') return { r: (c >> 16) & 255, g: (c >> 8) & 255, b: c & 255, a: 1 };
    if (typeof c !== 'string') return null;
    if (c[0] === '#') {
      let h = c.slice(1);
      if (h.length === 3) h = h.split('').map((x) => x + x).join('');
      if (h.length !== 6) return null;
      const n = parseInt(h, 16);
      return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255, a: 1 };
    }
    const m = c.match(/rgba?\(([^)]+)\)/);
    if (!m) return null;
    const p = m[1].split(',').map((v) => parseFloat(v));
    return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 };
  },

  tint(c, amt) {
    let { r, g, b, a } = c;
    if (amt < 0) { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
    else { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; }
    return `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${a})`;
  },

  softFill(ctx, fill, b) {
    if (!b || !Art.soft || !fill) return Art.col(fill);
    const c = Art.parseColor(fill);
    if (!c || c.a < 0.55) return Art.col(fill);          // Schatten & Glas bleiben flach
    const size = Math.max(b.w, b.h);
    if (size < 2.2) return Art.col(fill);
    const k = Art.softAmt * Math.max(0.6, Math.min(1, 0.55 + size / 60));
    if (b.type === 'ell') {
      const g = ctx.createRadialGradient(b.cx - b.rx * 0.38, b.cy - b.ry * 0.45, 0, b.cx - b.rx * 0.1, b.cy - b.ry * 0.1, Math.max(b.rx, b.ry) * 1.25);
      g.addColorStop(0, Art.tint(c, 0.32 * k));
      g.addColorStop(0.5, Art.tint(c, 0.02));
      g.addColorStop(1, Art.tint(c, -0.26 * k));
      return g;
    }
    const g = ctx.createLinearGradient(b.x, b.y, b.x + b.w * 0.25, b.y + b.h);
    g.addColorStop(0, Art.tint(c, 0.2 * k));
    g.addColorStop(0.45, Art.tint(c, 0.02));
    g.addColorStop(1, Art.tint(c, -0.2 * k));
    return g;
  },

  paint(ctx, fill, stroke, lw = 0.9, bounds) {
    if (fill) { ctx.fillStyle = Art.softFill(ctx, fill, bounds); ctx.fill(); }
    if (stroke) { ctx.strokeStyle = Art.col(stroke); ctx.lineWidth = lw; ctx.stroke(); }
  },

  rr(ctx, x, y, w, h, r, fill, stroke, lw) {
    Art.rrPath(ctx, x, y, w, h, r);
    Art.paint(ctx, fill, stroke, lw, { type: 'box', x, y, w, h });
    // feine Glanzkante oben bei grösseren Kästen
    if (Art.soft && fill && w > 10 && h > 6) {
      const c = Art.parseColor(fill);
      if (c && c.a > 0.55) {
        ctx.save(); Art.rrPath(ctx, x, y, w, h, r); ctx.clip();
        ctx.fillStyle = 'rgba(255,255,255,0.22)'; ctx.fillRect(x, y, w, Math.min(1.4, h * 0.12));
        ctx.restore();
      }
    }
  },

  ell(ctx, cx, cy, rx, ry, fill, stroke, lw) {
    ctx.beginPath(); ctx.ellipse(cx, cy, Math.max(0.01, rx), Math.max(0.01, ry), 0, 0, Math.PI * 2);
    Art.paint(ctx, fill, stroke, lw, { type: 'ell', cx, cy, rx, ry, w: rx * 2, h: ry * 2 });
  },

  poly(ctx, pts, fill, stroke, lw) {
    ctx.beginPath();
    ctx.moveTo(pts[0][0], pts[0][1]);
    let x1 = Infinity, y1 = Infinity, x2 = -Infinity, y2 = -Infinity;
    for (let i = 0; i < pts.length; i++) {
      if (i) ctx.lineTo(pts[i][0], pts[i][1]);
      x1 = Math.min(x1, pts[i][0]); x2 = Math.max(x2, pts[i][0]);
      y1 = Math.min(y1, pts[i][1]); y2 = Math.max(y2, pts[i][1]);
    }
    ctx.closePath();
    Art.paint(ctx, fill, stroke, lw, { type: 'box', x: x1, y: y1, w: x2 - x1, h: y2 - y1 });
  },

  // Verlauf für eigene Pfade (Haare, Bart …): Bereich angeben
  paintIn(ctx, fill, stroke, lw, x, y, w, h, type = 'box') {
    const b = type === 'ell' ? { type, cx: x + w / 2, cy: y + h / 2, rx: w / 2, ry: h / 2, w, h } : { type, x, y, w, h };
    Art.paint(ctx, fill, stroke, lw, b);
  },

  // Weicher Schatten (Umgebungsverdeckung) als Ellipse
  softShadow(ctx, cx, cy, rx, ry, alpha = 0.3) {
    ctx.save(); ctx.translate(cx, cy); ctx.scale(rx, ry);
    const rg = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
    rg.addColorStop(0, `rgba(0,0,0,${alpha})`); rg.addColorStop(0.6, `rgba(0,0,0,${alpha * 0.55})`); rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg; ctx.beginPath(); ctx.arc(0, 0, 1, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  },

  // Körnung / Materialstruktur: viele kleine helle und dunkle Punkte
  grain(ctx, x, y, w, h, n, alpha = 0.06, size = 1, seed = 1) {
    let r = seed * 9301 + 49297;
    const rnd = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    for (let i = 0; i < n; i++) {
      ctx.fillStyle = rnd() < 0.5 ? `rgba(0,0,0,${alpha * (0.5 + rnd())})` : `rgba(255,255,255,${alpha * (0.4 + rnd())})`;
      const s = size * (0.5 + rnd());
      ctx.fillRect(x + rnd() * w, y + rnd() * h, s, s);
    }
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
    Art.softShadow(ctx, 16.5, 53.4, 11.5, 3, 0.42);

    // Haare hinten (lang / Pferdeschwanz)
    if (view === 'front') Art.hairBack(ctx, s);

    // Beine
    const pants = s.skirt ? s.skin : s.pants;
    Art.rr(ctx, 10.2, 39 + legL, 5.4, 12.5, 2, pants, OUTLINE, 0.8);
    Art.rr(ctx, 16.4, 39 + legR, 5.4, 12.5, 2, pants, OUTLINE, 0.8);
    if (s.shorts) {
      Art.rr(ctx, 10.8, 45.2 + legL, 4.2, 6.2, 1.6, s.skin, OUTLINE, 0.7);
      Art.rr(ctx, 17, 45.2 + legR, 4.2, 6.2, 1.6, s.skin, OUTLINE, 0.7);
    }
    if (s.legStripe) {
      Art.line(ctx, 11, 40 + legL, 11, 50.5 + legL, s.legStripe, 0.7);
      Art.line(ctx, 21, 40 + legR, 21, 50.5 + legR, s.legStripe, 0.7);
    }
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
    const torso = view === 'back' ? (s.suit || s.jacket || s.shirt) : s.shirt;
    Art.rr(ctx, 8.5, 25, 15, 16.5, 4.5, torso, OUTLINE, 0.9);
    if (s.tricolore) Art.stripes(ctx, 8.5, 25, 15, 16.5, 4.5, 'v');
    if (s.breton) Art.stripes(ctx, 8.5, 25, 15, 16.5, 4.5, 'h');
    if (s.hawaii) Art.hawaiiPattern(ctx);
    if (s.goldShine && view === 'back') Art.goldShine(ctx);
    if (s.ivan) Art.ivanVest(ctx, view);
    else if (s.suit && view === 'front') {
      Art.poly(ctx, [[8.6, 26], [14.3, 26], [16, 34], [16, 41.3], [8.6, 41.3]], s.suit, OUTLINE, 0.7);
      Art.poly(ctx, [[23.4, 26], [17.7, 26], [16, 34], [16, 41.3], [23.4, 41.3]], s.suit, OUTLINE, 0.7);
      if (s.tie) Art.poly(ctx, [[15.1, 26.5], [16.9, 26.5], [17.3, 33], [16, 35], [14.7, 33]], s.tie);
      if (s.goldShine) Art.goldShine(ctx);
      if (s.chain) {
        ctx.save(); ctx.strokeStyle = '#ffe082'; ctx.lineWidth = 0.8; ctx.setLineDash([0.7, 0.45]);
        ctx.beginPath(); ctx.arc(16, 24.6, 5.2, Math.PI * 0.22, Math.PI * 0.78); ctx.stroke(); ctx.restore();
        Art.ell(ctx, 16, 30.1, 1.2, 1.2, '#ffd54f', OUTLINE, 0.4);
      }
    } else if (s.jacket && view === 'front') {
      Art.poly(ctx, [[8.6, 25.6], [13.8, 25.6], [14.8, 41.3], [8.6, 41.3]], s.jacket, OUTLINE, 0.7);
      Art.poly(ctx, [[23.4, 25.6], [18.2, 25.6], [17.2, 41.3], [23.4, 41.3]], s.jacket, OUTLINE, 0.7);
      Art.poly(ctx, [[9, 25.2], [13.8, 25.4], [12.4, 29.4]], Art.shade(s.jacket, 0.22), OUTLINE, 0.4);
      Art.poly(ctx, [[23, 25.2], [18.2, 25.4], [19.6, 29.4]], Art.shade(s.jacket, 0.22), OUTLINE, 0.4);
      if (s.blazer) {
        Art.ell(ctx, 15, 36.5, 0.6, 0.6, '#555555');
        Art.line(ctx, 10.2, 37.5, 13, 37.3, 'rgba(255,255,255,0.15)', 0.6);
      } else {
        Art.line(ctx, 14.3, 27, 14.8, 40.6, '#bdbdbd', 0.5);
        Art.line(ctx, 10, 28.5, 10.6, 37.5, 'rgba(255,255,255,0.28)', 0.9);
        Art.line(ctx, 22, 28.5, 21.4, 37.5, 'rgba(255,255,255,0.18)', 0.9);
      }
    } else if (s.tracksuit && view === 'front') {
      Art.rr(ctx, 12.2, 24.4, 7.6, 2.2, 1, '#ffffff', OUTLINE, 0.5);
      Art.line(ctx, 16, 26.6, 16, 41, '#ffffff', 0.6);
      Art.line(ctx, 9.6, 29, 9.6, 40, 'rgba(255,255,255,0.85)', 0.55);
      Art.line(ctx, 22.4, 29, 22.4, 40, 'rgba(255,255,255,0.85)', 0.55);
      Art.poly(ctx, [[18.6, 29], [21, 29], [19.8, 31]], '#ffffff');
    } else if (s.hoodie && view === 'front') {
      Art.line(ctx, 14.5, 26.5, 14.2, 32, '#ffffff', 0.7);
      Art.line(ctx, 17.5, 26.5, 17.8, 32, '#ffffff', 0.7);
      Art.rr(ctx, 11, 34.5, 10, 4.5, 2, Art.shade(s.shirt, -0.12));
    } else if (view === 'front') {
      // Kragen
      Art.poly(ctx, [[13, 25.4], [16, 28], [19, 25.4]], Art.shade(s.shirt, -0.15));
    }
    if (s.fur) Art.furCoat(ctx, s, view);
    if (s.skirt || s.fur || s.tracksuit || s.hawaii) { /* kein Gürtel sichtbar */ }
    else Art.rr(ctx, 9, 39.4, 14, 1.8, 0.6, s.belt || Art.shade(s.pants, -0.35));
    // Uhr am Handgelenk
    if (opts.watch) Art.wristWatch(ctx, opts.watch, view === 'back' ? 6.9 : 25.1, 26.5 + (view === 'back' ? armL : armR) + 10.6);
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
    if (s.collar && view === 'front') {
      Art.poly(ctx, [[12.6, 24.2], [15.8, 27.8], [14.4, 23]], s.collar, OUTLINE, 0.5);
      Art.poly(ctx, [[19.4, 24.2], [16.2, 27.8], [17.6, 23]], s.collar, OUTLINE, 0.5);
    }
    if (s.turtleneck) {
      Art.rr(ctx, 12.4, 22.2, 7.2, 4, 1.8, s.shirt, OUTLINE, 0.6);
      Art.line(ctx, 13.2, 24.2, 18.8, 24.2, 'rgba(255,255,255,0.12)', 0.5);
    }
    if (s.handsInPockets && view === 'front') {
      Art.line(ctx, 10.6, 39.8, 12, 42.6, Art.shade(s.pants, -0.3), 0.6);
      Art.line(ctx, 21.4, 39.8, 20, 42.6, Art.shade(s.pants, -0.3), 0.6);
    }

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
      const sleeve = s.suit || s.jacket || s.fur || s.shirt;
      if (s.sleeve === 'short') {
        Art.rr(ctx, x, y, 4.6, 6.2, 2.2, sleeve, OUTLINE, 0.8);
        Art.rr(ctx, x + 0.4, y + 5.6, 3.8, 6.4, 1.8, s.skin, OUTLINE, 0.7);
      } else if (s.handsInPockets) {
        // Arme leicht nach innen, Hände stecken in den Taschen
        ctx.save(); ctx.translate(x + 2.3, y); ctx.rotate(side === 'L' ? -0.12 : 0.12);
        Art.rr(ctx, -2.3, 0, 4.6, 11.6, 2.2, sleeve, OUTLINE, 0.8);
        Art.rr(ctx, -2.1, 9.4, 4.2, 1.6, 0.8, Art.shade(sleeve, -0.2));
        ctx.restore();
        return;
      } else {
        Art.rr(ctx, x, y, 4.6, 11, 2.2, sleeve, OUTLINE, 0.8);
        if (s.armStripe) {
          const sx = side === 'L' ? x + 1 : x + 3.6, d = side === 'L' ? 0.9 : -0.9;
          Art.line(ctx, sx, y + 1.2, sx, y + 9.6, s.armStripe, 0.55);
          Art.line(ctx, sx + d, y + 1.2, sx + d, y + 9.6, s.armStripe, 0.55);
        }
        if (s.goldShine) Art.line(ctx, x + 1.2, y + 1.5, x + 1.6, y + 8, 'rgba(255,255,255,0.5)', 0.7);
        if (s.cuff) Art.ell(ctx, x + 2.3, y + 10.4, 3, 1.7, s.cuff, OUTLINE, 0.5);
      }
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

  hawaiiPattern(ctx) {
    ctx.save();
    Art.rrPath(ctx, 8.5, 25, 15, 16.5, 4.5); ctx.clip();
    [[10.5, 27.5, '#fff176'], [19.5, 28.5, '#ffffff'], [14, 32.5, '#ffffff'], [21.5, 34, '#fff176'],
     [10, 36.5, '#ffffff'], [17, 38.5, '#fff176'], [22.5, 40, '#ffffff']].forEach(([x, y, c]) => {
      Art.ell(ctx, x + 1.4, y + 1.2, 1.4, 0.7, '#2e7d32');
      for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; Art.ell(ctx, x + Math.cos(a) * 0.9, y + Math.sin(a) * 0.9, 0.7, 0.7, c); }
      Art.ell(ctx, x, y, 0.45, 0.45, '#e65100');
    });
    ctx.restore();
    Art.rr(ctx, 8.5, 25, 15, 16.5, 4.5, null, OUTLINE, 0.9);
    Art.poly(ctx, [[12.6, 25.2], [16, 29], [19.4, 25.2]], '#ffffff', OUTLINE, 0.5);
  },

  goldShine(ctx) {
    ctx.save();
    Art.rrPath(ctx, 8.5, 25, 15, 16.5, 4.5); ctx.clip();
    ctx.strokeStyle = 'rgba(255,255,255,0.55)'; ctx.lineWidth = 0.8;
    [[9.5, 36, 13, 27], [18, 40, 22.5, 30], [11, 41, 13.6, 35]].forEach(([a, b, c, d]) => { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); });
    ctx.restore();
  },

  furCoat(ctx, s, view) {
    const f = s.fur, light = s.furLight;
    Art.rr(ctx, 7.2, 24.4, 17.6, 23.8, 5, f, OUTLINE, 0.9);
    ctx.strokeStyle = 'rgba(0,0,0,0.16)'; ctx.lineWidth = 0.5;
    for (let i = 0; i < 18; i++) {
      const x = 8.6 + ((i * 37) % 15), y = 27.5 + ((i * 53) % 18);
      ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 0.9, y + 1, x + 0.2, y + 2.1); ctx.stroke();
    }
    if (view === 'front') {
      Art.poly(ctx, [[13.4, 25.2], [18.6, 25.2], [16, 31.5]], s.shirt, OUTLINE, 0.5);
      Art.line(ctx, 16, 31.5, 16, 47.6, Art.shade(f, -0.3), 0.6);
      [34, 38.5, 43].forEach((y) => Art.ell(ctx, 16.9, y, 0.6, 0.6, '#ffd54f', OUTLINE, 0.3));
    }
    for (let i = 0; i < 8; i++) Art.ell(ctx, 8.6 + i * 2.1, 25.2 + Math.sin(i * 1.7) * 0.5, 1.8, 1.6, light, OUTLINE, 0.35);
    for (let i = 0; i < 8; i++) Art.ell(ctx, 8.4 + i * 2.2, 47.9, 1.5, 1.1, light);
  },

  // Aussehen der Uhren (am Arm und im Shop)
  watchStyle: {
    tikko:   { band: '#7cb342', case: '#c0ca33', face: '#1b2a1b', digital: true },
    sport:   { band: '#212121', case: '#9e9e9e', face: '#263238', hand: '#ff5252' },
    taucher: { band: '#90a4ae', case: '#cfd8dc', bezel: '#1565c0', face: '#0d47a1', hand: '#ffffff', links: true },
    krone:   { band: '#e0b23a', case: '#f2c94c', face: '#fff3cd', hand: '#5d4037', links: true },
    diamant: { band: '#e0b23a', case: '#f2c94c', face: '#cfeeff', hand: '#37474f', diamonds: true, links: true },
    platin:  { band: '#e5e4e2', case: '#fafafa', bezel: '#90a4ae', face: '#0b2545', hand: '#e5e4e2', diamonds: true, links: true },
  },

  wristWatch(ctx, key, x, y) {
    const w = WATCHES.find((q) => q.key === key);
    const st = Art.watchStyle[key];
    if (!w || !st) return;
    const f = w.size;
    Art.rr(ctx, x - 3, y - 1.05 * f, 6, 2.1 * f, 0.8, st.band, OUTLINE, 0.5);
    if (st.digital) {
      Art.rr(ctx, x - 1.8 * f, y - 1.5 * f, 3.6 * f, 3 * f, 0.7, st.case, OUTLINE, 0.6);
      Art.rr(ctx, x - 1.2 * f, y - 0.95 * f, 2.4 * f, 1.9 * f, 0.3, st.face);
      Art.line(ctx, x - 0.75 * f, y, x + 0.75 * f, y, '#76ff03', 0.45);
      return;
    }
    Art.ell(ctx, x, y, 1.8 * f, 1.8 * f, st.case, OUTLINE, 0.6);
    if (st.bezel) Art.ell(ctx, x, y, 1.5 * f, 1.5 * f, st.bezel);
    Art.ell(ctx, x, y, 1.18 * f, 1.18 * f, st.face);
    if (st.diamonds) for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; Art.ell(ctx, x + Math.cos(a) * 1.5 * f, y + Math.sin(a) * 1.5 * f, 0.28 * f, 0.28 * f, '#ffffff'); }
    Art.line(ctx, x, y, x, y - 0.85 * f, st.hand, 0.35);
    Art.line(ctx, x, y, x + 0.6 * f, y + 0.1, st.hand, 0.35);
    Art.ell(ctx, x - 0.65 * f, y - 0.7 * f, 0.35 * f, 0.22 * f, 'rgba(255,255,255,0.85)');
  },

  // grosse Uhr für den Shop (Einheit 34 x 64, senkrecht mit Armband)
  drawWatchBig(ctx, key) {
    const w = WATCHES.find((q) => q.key === key);
    const st = Art.watchStyle[key];
    const r = 9 + w.size * 3.2;
    const cx = 17, cy = 32;
    Art.rr(ctx, cx - 6.5, 1, 13, 62, 4, st.band, OUTLINE, 1);
    if (st.links) {
      for (let y = 5; y < 62; y += 4.2) { if (Math.abs(y - cy) > r) Art.line(ctx, cx - 6, y, cx + 6, y, 'rgba(0,0,0,0.22)', 0.7); }
    } else {
      for (let y = 6; y < 62; y += 9) { if (Math.abs(y - cy) > r + 2) Art.ell(ctx, cx, y, 1, 1, 'rgba(0,0,0,0.35)'); }
    }
    if (st.digital) {
      Art.rr(ctx, cx - r, cy - r * 0.95, 2 * r, 1.9 * r, 5, st.case, OUTLINE, 1.2);
      Art.rr(ctx, cx - r + 3, cy - r * 0.95 + 3.5, 2 * r - 6, 1.9 * r - 7, 2, st.face);
      Art.text(ctx, '12:00', cx, cy + 0.5, 7, '#76ff03', 700);
      Art.rr(ctx, cx + r - 0.5, cy - 3, 2.5, 6, 1, st.case, OUTLINE, 0.6);
      return;
    }
    Art.rr(ctx, cx + r - 1, cy - 2.6, 4, 5.2, 1.2, st.case, OUTLINE, 0.7);
    Art.ell(ctx, cx, cy, r, r, st.case, OUTLINE, 1.2);
    if (st.bezel) {
      Art.ell(ctx, cx, cy, r - 1.6, r - 1.6, st.bezel);
      for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; Art.line(ctx, cx + Math.cos(a) * (r - 3.2), cy + Math.sin(a) * (r - 3.2), cx + Math.cos(a) * (r - 2), cy + Math.sin(a) * (r - 2), '#ffffff', 0.7); }
    }
    const fr = st.bezel ? r - 4 : r - 2.2;
    const g = ctx.createRadialGradient(cx - 2, cy - 3, 1, cx, cy, fr);
    g.addColorStop(0, Art.shade(st.face, 0.25)); g.addColorStop(1, st.face);
    ctx.beginPath(); ctx.arc(cx, cy, fr, 0, Math.PI * 2); ctx.fillStyle = g; ctx.fill();
    for (let k = 0; k < 12; k++) {
      const a = k * Math.PI / 6;
      if (st.diamonds) Art.ell(ctx, cx + Math.cos(a) * (fr - 1.8), cy + Math.sin(a) * (fr - 1.8), 0.9, 0.9, '#ffffff', 'rgba(0,0,0,0.3)', 0.3);
      else Art.line(ctx, cx + Math.cos(a) * (fr - 2.4), cy + Math.sin(a) * (fr - 2.4), cx + Math.cos(a) * (fr - 0.8), cy + Math.sin(a) * (fr - 0.8), st.hand, 0.8);
    }
    if (key === 'sport') { Art.ell(ctx, cx, cy + 4, 2, 2, null, '#9e9e9e', 0.5); Art.ell(ctx, cx - 4, cy, 2, 2, null, '#9e9e9e', 0.5); }
    Art.line(ctx, cx, cy, cx, cy - fr * 0.72, st.hand, 1.2);
    Art.line(ctx, cx, cy, cx + fr * 0.5, cy + fr * 0.15, st.hand, 1.2);
    Art.ell(ctx, cx, cy, 0.9, 0.9, st.hand);
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath(); ctx.ellipse(cx - fr * 0.35, cy - fr * 0.45, fr * 0.45, fr * 0.2, -0.5, 0, Math.PI * 2); ctx.fill();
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
    if (h.style === 'longStraight') Art.rr(ctx, 6.2, 6.5, 19.6, 26, 6, h.dark || h.color, OUTLINE, 0.8);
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
      beardPath(); ctx.closePath(); Art.paintIn(ctx, s.beard, null, 0, 7.4, 10, 17, 14);
      beardPath(); Art.paint(ctx, null, OUTLINE, 0.8);
      // Wangen (Haut über dem Bart)
      ctx.beginPath();
      ctx.moveTo(8.3, 11.3);
      ctx.quadraticCurveTo(9.4, 15.7, 12.6, 15.5);
      ctx.lineTo(19.4, 15.5);
      ctx.quadraticCurveTo(22.6, 15.7, 23.7, 11.3);
      ctx.closePath();
      Art.paintIn(ctx, skin, null, 0, 7.5, 4.3, 17, 18.2, 'ell');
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
    // leichter Bartschatten über der Lippe und am Kinn
    if (s.stubble) {
      Art.ell(ctx, 16, 15.9, 2.8, 0.7, 'rgba(70,50,40,0.1)');
      Art.ell(ctx, 16, 20.3, 2.1, 1, 'rgba(70,50,40,0.07)');
    }
    // Kinnbart mit Schnurrbart (grau meliert) und Stoppeln
    if (s.goatee) {
      ctx.fillStyle = 'rgba(90,90,90,0.18)';
      for (let i = 0; i < 22; i++) {
        const a = Math.PI * (0.08 + 0.84 * ((i * 37) % 22) / 22);
        const r = 6.4 + ((i * 13) % 5) * 0.4;
        ctx.fillRect(16 + Math.cos(a) * r - 0.25, 14.6 + Math.sin(a) * r * 0.85 - 0.25, 0.5, 0.5);
      }
      ctx.beginPath();
      ctx.moveTo(12.4, 16.8);
      ctx.quadraticCurveTo(16, 14.9, 19.6, 16.8);
      ctx.quadraticCurveTo(19.9, 18.4, 18.8, 19.4);
      ctx.quadraticCurveTo(19.6, 22.4, 16, 22.8);
      ctx.quadraticCurveTo(12.4, 22.4, 13.2, 19.4);
      ctx.quadraticCurveTo(12.1, 18.4, 12.4, 16.8);
      ctx.closePath();
      Art.paint(ctx, s.goatee, OUTLINE, 0.6);
      ctx.fillStyle = 'rgba(60,60,60,0.35)';
      [[14, 18], [17.6, 18.2], [15, 21], [17, 21.3], [16, 19.6]].forEach(([x, y]) => ctx.fillRect(x, y, 0.6, 0.6));
      // Mundfeld (Haut) im Bart
      Art.ell(ctx, 16, 18.4, 2.3, 1, s.skin);
    }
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
    } else if (s.ivanFace) {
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
      const bw = s.ivanFace || s.thickBrows ? 1.4 : 1;
      Art.line(ctx, 11, 9.7, 14.2, 9.3, browC, bw);
      Art.line(ctx, 17.8, 9.3, 21, 9.7, browC, bw);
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
      ctx.beginPath(); ctx.arc(16, s.goatee ? 17.2 : s.mustache ? 16.6 : 15.9, s.goatee ? 1.9 : s.mustache ? 1.8 : 2.3, Math.PI * 0.2, Math.PI * 0.8);
      ctx.strokeStyle = s.lips || '#7a3b2e'; ctx.lineWidth = s.lips ? 1.1 : 0.85; ctx.stroke();
    }

    // Sommersprossen
    if (s.freckles) {
      ctx.fillStyle = 'rgba(160,90,50,0.55)';
      [[10.5, 13.6], [11.4, 14.5], [9.8, 14.8], [21.5, 13.6], [20.6, 14.5], [22.2, 14.8]].forEach(([x, y]) => ctx.fillRect(x, y, 0.5, 0.5));
    }

    // Brille
    if (s.glasses === 'horn') {
      ctx.fillStyle = 'rgba(140,170,255,0.18)';
      Art.rr(ctx, 10.1, 9.9, 5.4, 4.6, 1.8, 'rgba(140,170,255,0.18)', '#4e2c14', 1.1);
      Art.rr(ctx, 16.5, 9.9, 5.4, 4.6, 1.8, 'rgba(140,170,255,0.18)', '#4e2c14', 1.1);
      Art.line(ctx, 15.5, 11.4, 16.5, 11.4, '#4e2c14', 0.9);
      Art.line(ctx, 10.1, 11, 8.2, 11.6, '#4e2c14', 0.8);
      Art.line(ctx, 21.9, 11, 23.8, 11.6, '#4e2c14', 0.8);
      ctx.fillStyle = 'rgba(160,100,50,0.5)';
      [[11, 10.4], [13.6, 14], [20.6, 10.6], [17.4, 13.9]].forEach(([x, y]) => ctx.fillRect(x, y, 0.8, 0.5));
    } else if (s.glasses) {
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
      Art.paintIn(ctx, c, OUTLINE, 0.8, 7, 2.5, 18, 15, 'ell');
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
      case 'longStraight': {
        // Scheitel, dunklere Ansätze, lange glatte Haare, die ums Gesicht fallen
        const gr = ctx.createLinearGradient(0, 3, 0, 32);
        gr.addColorStop(0, h.dark || c); gr.addColorStop(0.25, c); gr.addColorStop(1, h.light || c);
        const shape = () => {
          ctx.beginPath();
          ctx.moveTo(15.4, 3.3);
          ctx.quadraticCurveTo(8.2, 3.2, 7, 9.4);
          ctx.quadraticCurveTo(6, 16, 6, 22);
          ctx.quadraticCurveTo(5.4, 28, 3.8, 31.4);
          ctx.quadraticCurveTo(7, 32.4, 10.2, 31.2);
          ctx.quadraticCurveTo(9.6, 24, 9.4, 17.6);
          ctx.quadraticCurveTo(9.2, 11.4, 12.4, 8.4);
          ctx.quadraticCurveTo(15, 6.8, 17.4, 7.2);
          ctx.quadraticCurveTo(22.4, 8.6, 22.6, 16);
          ctx.quadraticCurveTo(22.4, 24, 21.8, 31.2);
          ctx.quadraticCurveTo(25, 32.4, 28.2, 31.4);
          ctx.quadraticCurveTo(26.6, 28, 26, 22);
          ctx.quadraticCurveTo(26, 16, 25, 9.4);
          ctx.quadraticCurveTo(23.6, 3.2, 15.4, 3.3);
          ctx.closePath();
        };
        shape(); ctx.fillStyle = gr; ctx.fill();
        shape(); Art.paint(ctx, null, OUTLINE, 0.8);
        // Strähnen
        ctx.strokeStyle = 'rgba(110,80,45,0.35)'; ctx.lineWidth = 0.45;
        [[7.6, 12, 6.8, 30], [8.6, 14, 8.2, 30.6], [24.4, 12, 25.2, 30], [23.4, 14, 23.8, 30.6]].forEach(([x1, y1, x2, y2]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 - 0.4, (y1 + y2) / 2, x2, y2); ctx.stroke();
        });
        // Scheitel & Glanz
        Art.line(ctx, 15.8, 3.6, 15, 7.2, h.dark || Art.shade(c, -0.3), 0.6);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)'; ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(9.4, 8); ctx.quadraticCurveTo(11.6, 4.8, 14.4, 4.2); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(17.6, 4.3); ctx.quadraticCurveTo(21.4, 4.8, 23.2, 8.6); ctx.stroke();
        break;
      }
      case 'swept': {
        const top = () => {
          ctx.moveTo(7.6, 11.2);
          ctx.quadraticCurveTo(6.6, 5.4, 10, 2.8);
          ctx.quadraticCurveTo(13.4, 0.4, 18.4, 1.2);
          ctx.quadraticCurveTo(23.4, 2, 24.6, 6.4);
          ctx.quadraticCurveTo(25, 9, 24.4, 11.2);
        };
        ctx.beginPath();
        top();
        ctx.quadraticCurveTo(23.2, 7.8, 20.6, 7.2);
        ctx.quadraticCurveTo(17.4, 6.6, 14.6, 7.4);
        ctx.quadraticCurveTo(10.2, 6.2, 7.6, 11.2);
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, 1, 0, 10);
        gr.addColorStop(0, h.light || Art.shade(c, 0.25)); gr.addColorStop(0.5, c); gr.addColorStop(1, Art.shade(c, -0.2));
        ctx.fillStyle = gr; ctx.fill();
        ctx.beginPath(); top(); Art.paint(ctx, null, OUTLINE, 0.8);
        // Welle/Volumen vorne links, Strähnen nach hinten
        ctx.strokeStyle = 'rgba(255,255,255,0.18)'; ctx.lineWidth = 0.55;
        [[9.6, 7.4, 10.4, 3.4, 14.6, 2.2], [12.4, 6.6, 14, 3.6, 18.6, 2.6], [15.6, 6.4, 18.6, 4.2, 22.4, 4.4]].forEach(([x1, y1, cx, cy, x2, y2]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
        });
        ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 0.5;
        ctx.beginPath(); ctx.moveTo(8.6, 8.6); ctx.quadraticCurveTo(9, 5, 11.8, 3.6); ctx.stroke();
        break;
      }
      case 'slick': {
        crown(6.6, 10.4);
        // Locken oben/hinten
        for (let i = 0; i < 7; i++) {
          const a = Math.PI * (1.08 + i * 0.14);
          Art.ell(ctx, 16 + Math.cos(a) * 7.4, 8.6 + Math.sin(a) * 5.2, 1.7, 1.5, i % 2 ? (h.light || c) : c, OUTLINE, 0.45);
        }
        ctx.strokeStyle = h.light || Art.shade(c, 0.35); ctx.lineWidth = 0.55;
        [[10, 6.8, 13, 4.2], [13.6, 6.2, 16.6, 3.8], [17.6, 6.2, 20.4, 4.4], [20.6, 7, 22.6, 5.6]].forEach(([x1, y1, x2, y2]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo((x1 + x2) / 2 + 0.6, (y1 + y2) / 2 - 0.8, x2, y2); ctx.stroke();
        });
        // graue Schläfen
        Art.ell(ctx, 8.3, 10, 1.1, 2.2, h.light || '#bdbdbd');
        Art.ell(ctx, 23.7, 10, 1.1, 2.2, h.light || '#bdbdbd');
        break;
      }
      case 'quiff': {
        // kurze, dunklere Seiten
        ctx.fillStyle = h.dark || Art.shade(c, -0.25);
        ctx.beginPath(); ctx.ellipse(8.2, 10.4, 1.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(23.8, 10.4, 1.2, 2.8, 0, 0, Math.PI * 2); ctx.fill();
        // lockere Tolle, nach oben und zur Seite, windzerzaust
        const top = () => {
          ctx.moveTo(7.9, 10.6);
          ctx.quadraticCurveTo(6.9, 6.2, 9.4, 3.4);
          ctx.quadraticCurveTo(10.6, 1.6, 12.4, 2.2);
          ctx.quadraticCurveTo(13.4, 0.6, 15.6, 1.3);
          ctx.quadraticCurveTo(17, -0.1, 18.6, 1.1);
          ctx.quadraticCurveTo(20.6, 0.1, 21.6, 1.9);
          ctx.quadraticCurveTo(24.6, 2.4, 24.6, 5.6);
          ctx.quadraticCurveTo(25.4, 7.8, 24.2, 10.6);
        };
        ctx.beginPath();
        top();
        ctx.quadraticCurveTo(23.2, 7.2, 20.4, 6.6);
        ctx.quadraticCurveTo(17, 5.2, 13.2, 6.4);
        ctx.quadraticCurveTo(10, 7.4, 7.9, 10.6);
        ctx.closePath();
        const gr = ctx.createLinearGradient(0, 0.5, 0, 9);
        gr.addColorStop(0, h.light || Art.shade(c, 0.3)); gr.addColorStop(0.6, c); gr.addColorStop(1, h.dark || c);
        ctx.fillStyle = gr; ctx.fill();
        ctx.beginPath(); top(); Art.paint(ctx, null, OUTLINE, 0.8);
        // Strähnen in Kämmrichtung
        ctx.strokeStyle = h.dark || Art.shade(c, -0.25); ctx.lineWidth = 0.5;
        [[10, 6.6, 12, 3.6, 15.2, 2.2], [12.8, 5.9, 15.4, 3.6, 18.4, 2], [16, 5.6, 18.6, 3.8, 21.4, 2.8], [19.4, 6, 22, 4.6, 23.8, 5.6]].forEach(([x1, y1, cx, cy, x2, y2]) => {
          ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(cx, cy, x2, y2); ctx.stroke();
        });
        // einzelne abstehende Haare
        ctx.strokeStyle = c; ctx.lineWidth = 0.6;
        ctx.beginPath(); ctx.moveTo(20.2, 1.2); ctx.quadraticCurveTo(21.6, 0.2, 22.8, 0.6); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(17.4, 0.8); ctx.quadraticCurveTo(18.2, 0.1, 19.2, 0.2); ctx.stroke();
        break;
      }
      case 'cap':
        ctx.beginPath();
        ctx.moveTo(7.3, 10.2);
        ctx.quadraticCurveTo(7.2, 2.6, 16, 2.8);
        ctx.quadraticCurveTo(24.8, 2.6, 24.7, 10.2);
        ctx.closePath();
        Art.paintIn(ctx, c, OUTLINE, 0.8, 7, 2.5, 18, 15, 'ell');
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
      Art.paintIn(ctx, h.color, OUTLINE, 0.8, 7, 3, 18, 18, 'ell');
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
    Art.softShadow(ctx, x0 + len / 2 + 2, 40.4, len / 2 + 4, 3.6, 0.45);
    // Kabine / Dach
    if (!st.roofless) {
      ctx.beginPath();
      ctx.moveTo(X(st.cabA), st.body + 1);
      ctx.quadraticCurveTo(X(st.cabB) - 1, st.cabTop, X(st.cabB) + 2, st.cabTop);
      ctx.lineTo(X(st.cabC) - 2, st.cabTop);
      ctx.quadraticCurveTo(X(st.cabC) + 1, st.cabTop, X(st.cabD), st.body + 1);
      ctx.closePath();
      Art.paintIn(ctx, main, OUTLINE, 0.9, X(st.cabA), st.cabTop, X(st.cabD) - X(st.cabA), st.body - st.cabTop);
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

  // Abfall auf den Parkplätzen (Einheit 20 x 20)
  trash: {
    dose(ctx) { ctx.save(); ctx.translate(10, 10); ctx.rotate(1.2); Art.rr(ctx, -3.5, -6, 7, 12, 2, '#e53935', OUTLINE, 0.8); Art.rr(ctx, -3.5, -6, 7, 2.2, 1, '#cfd8dc'); Art.line(ctx, -1.5, -1, 1.5, 2, '#ffffff', 0.8); ctx.restore(); },
    papier(ctx) { Art.poly(ctx, [[4, 7], [10, 3.5], [16, 6], [15, 13], [9, 16.5], [4, 12.5]], '#f5f5f5', OUTLINE, 0.8); Art.line(ctx, 7, 8, 12, 10, '#bdbdbd', 0.6); Art.line(ctx, 8, 12, 13, 8, '#bdbdbd', 0.6); },
    laub(ctx) { ctx.save(); ctx.translate(10, 10); ctx.rotate(0.6); Art.ell(ctx, 0, 0, 7, 3.6, '#d17a22', OUTLINE, 0.7); Art.line(ctx, -6, 0, 6, 0, '#8d4a12', 0.6); ctx.restore(); },
    becher(ctx) { Art.poly(ctx, [[6, 4], [14, 4], [12.5, 16], [7.5, 16]], '#ffffff', OUTLINE, 0.8); Art.rr(ctx, 5.2, 3, 9.6, 2.4, 1, '#43a047', OUTLINE, 0.5); Art.rr(ctx, 7, 8, 6, 3, 1, '#43a047'); },
    oel(ctx) { Art.ell(ctx, 10, 10.5, 8.5, 5, 'rgba(20,20,30,0.75)'); Art.ell(ctx, 7.5, 9, 2.6, 1.2, 'rgba(120,90,200,0.45)'); Art.ell(ctx, 12.5, 12, 2, 1, 'rgba(60,180,200,0.35)'); },
  },

  broom(ctx) {
    // Einheit 24 x 24
    ctx.save(); ctx.translate(12, 12); ctx.rotate(-0.6);
    Art.rr(ctx, -1.1, -11, 2.2, 14, 1, '#8d6e63', OUTLINE, 0.6);
    Art.poly(ctx, [[-5, 2.5], [5, 2.5], [6.5, 10], [-6.5, 10]], '#ffca28', OUTLINE, 0.8);
    for (let x = -5; x <= 5; x += 2) Art.line(ctx, x, 4, x * 1.2, 9.6, '#c79a00', 0.5);
    ctx.restore();
  },

  parkSign(ctx) {
    // Einheit 46 x 34 (Fuss unten Mitte)
    Art.rr(ctx, 21.5, 14, 3, 20, 1, '#78909c', OUTLINE, 0.6);
    Art.rr(ctx, 2, 1, 42, 18, 3, '#ffffff', '#c62828', 1.6);
    Art.text(ctx, 'ZU VERKAUFEN', 23, 7, 5.6, '#c62828');
    Art.text(ctx, fmtMoney(CFG.parkPrice), 23, 13.6, 6.8, '#1d1d1d');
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
  ivanFace: true,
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
  // Axel der Franzose (Stammkunde, nach Foto): blonde Tolle, breites Lachen, Ringelshirt
  { special: 'axel', french: true, skin: '#f2c4a0', hair: { style: 'quiff', color: '#c39a62', dark: '#8a6a45', light: '#e6c48e' }, brow: '#8a6a45', grin: true,
    shirt: '#ffffff', breton: true, pants: '#2b3a55', shoes: '#6d4c41', baguette: true, flag: true },
];
// Daniele der Immobilienhai (Stammkunde, nach Foto): graue Locken, Hornbrille, Kinnbart, Rollkragen
CUSTOMER_SPECS.push({ special: 'daniele', skin: '#d9a57c', hair: { style: 'slick', color: '#4a4a4a', light: '#a8a8a8' }, brow: '#3a3a3a',
  glasses: 'horn', goatee: '#a9a6a2', shirt: '#1f2a44', turtleneck: true, handsInPockets: true, pants: '#c8ad8a', shoes: '#f5f5f5' });
// Bösch (Stammkunde, nach Foto): dunkle, nach hinten gekämmte Haare, kräftige Brauen, Jacke über weissem Hemd
CUSTOMER_SPECS.push({ special: 'boesch', skin: '#e9bf9a', hair: { style: 'swept', color: '#3b2a20', light: '#6b4e3a' }, brow: '#2b1d14',
  thickBrows: true, stubble: true, lips: '#a5595b', shirt: '#ffffff', jacket: '#1e2533', pants: '#34495e', shoes: '#4e342e' });
// Barbara, die legendäre Eidgenossin (Stammkundin, nach Foto): lange blonde Haare, schwarzer Blazer, hellblauer Kragen
CUSTOMER_SPECS.push({ special: 'barbara', skin: '#f3cdb0', hair: { style: 'longStraight', color: '#c9a675', dark: '#8b6b4a', light: '#e4caa0' },
  brow: '#8b6b4a', lashes: true, lips: '#b5706b', shirt: '#222222', jacket: '#1b1b1f', blazer: true, collar: '#c9d6ec', pants: '#2b2b30', shoes: '#1d1d1d' });
const AXEL_INDEX = CUSTOMER_SPECS.findIndex((x) => x.special === 'axel');

// ------------------------------------------------------------
//  Ivans Kleider – Ivan bleibt Ivan (Kopf, Bart), nur die Kleider wechseln
// ------------------------------------------------------------
const IVAN_OUTFITS = {
  weste:   { ivan: true, shirt: '#f7f7f5', pants: '#5b4130', belt: '#3a2a1e', shoes: '#2b1d14' },
  trainer: { shirt: '#1e3a8a', pants: '#1e3a8a', shoes: '#f5f5f5', tracksuit: true, armStripe: '#ffffff', legStripe: '#ffffff' },
  hawaii:  { shirt: '#ff7043', hawaii: true, sleeve: 'short', shorts: true, pants: '#5b7c99', shoes: '#8d6e63' },
  leder:   { shirt: '#eeeeee', jacket: '#262626', pants: '#3d5a80', shoes: '#212121' },
  anzug:   { shirt: '#ffffff', suit: '#263046', tie: '#c62828', pants: '#263046', shoes: '#111111' },
  pelz:    { shirt: '#f5f5f5', fur: '#8d6e63', furLight: '#efe6dc', cuff: '#efe6dc', pants: '#212121', shoes: '#111111' },
  gold:    { shirt: '#1d1d1d', suit: '#d4a72c', goldShine: true, chain: true, pants: '#d4a72c', shoes: '#111111' },
};

function ivanSpec(outfit) {
  return Object.assign(
    { skin: IVAN_SPEC.skin, hair: IVAN_SPEC.hair, beard: IVAN_SPEC.beard, brow: IVAN_SPEC.brow, grin: true, ivanFace: true },
    IVAN_OUTFITS[outfit] || IVAN_OUTFITS.weste,
  );
}

// Erstellt (falls nötig) die Grafiken von Ivan mit Outfit + Uhr, gibt den Namen zurück
Art.ensureIvan = function (scene, outfit, watch) {
  const prefix = `iv_${outfit || 'weste'}_${watch || 'none'}`;
  if (!scene.textures.exists(prefix + '_front_0')) {
    const spec = ivanSpec(outfit);
    ['front', 'back'].forEach((view) => [0, 1, 2].forEach((f) => {
      const { c, ctx } = Art.canvas(32, 56);
      Art.drawPerson(ctx, spec, { view, frame: f, watch });
      Art.addTex(scene, `${prefix}_${view}_${f}`, c);
    }));
  }
  return prefix;
};

Art.ensureIvanBig = function (scene, outfit, watch, scale = 8) {
  const key = `ivbig_${outfit || 'weste'}_${watch || 'none'}_${scale}`;
  if (!scene.textures.exists(key)) {
    const { c, ctx } = Art.canvas(32, 56, scale);
    Art.drawPerson(ctx, ivanSpec(outfit), { watch });
    Art.addTex(scene, key, c);
  }
  return key;
};
