// Kleine Helfer für Knöpfe, Texte, Balken
const UI = {
  // Kamera auf doppelte Auflösung stellen (scharfe Grafik)
  cam(scene) {
    const c = scene.cameras.main;
    c.setZoom(HD);
    c.centerOn(GAME_W / 2, GAME_H / 2);
  },

  img(scene, x, y, key, scale = 1) {
    return scene.add.image(x, y, key).setScale(scale / HD);
  },

  text(scene, x, y, str, size = 16, color = '#222222', extra = {}) {
    return scene.add.text(x, y, str, Object.assign({
      fontFamily: FONT,
      fontSize: size + 'px',
      color,
      resolution: 2,
    }, extra));
  },

  // Knopf als Container. onClick wird beim Antippen/Klicken aufgerufen.
  button(scene, x, y, w, h, label, onClick, opts = {}) {
    const c = scene.add.container(x, y);
    const color = opts.color !== undefined ? opts.color : 0xf4a261;
    const textColor = opts.textColor || '#1d1d1d';
    const g = scene.add.graphics();
    const t = UI.text(scene, 0, 0, label, opts.size || 18, textColor, { fontStyle: 'bold', align: 'center' }).setOrigin(0.5);
    c.add([g, t]);
    if (opts.icon) {
      const ic = scene.add.image(opts.iconX || 0, opts.iconY || 0, opts.icon);
      if (opts.iconScale) ic.setScale(opts.iconScale);
      c.add(ic);
      c.icon = ic;
    }
    c.enabled = true;
    c.baseColor = color;

    const r = Math.min(12, h / 2);
    const draw = (col) => {
      const dark = Phaser.Display.Color.IntegerToColor(col).darken(28).color;
      g.clear();
      g.fillStyle(0x000000, 0.22);
      g.fillRoundedRect(-w / 2 + 1, -h / 2 + 4, w, h, r);
      g.fillStyle(dark, 1);
      g.fillRoundedRect(-w / 2, -h / 2 + 2, w, h, r);
      g.fillStyle(col, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h - 2, r);
      g.fillStyle(0xffffff, 0.22);
      g.fillRoundedRect(-w / 2 + 4, -h / 2 + 3, w - 8, Math.max(4, h * 0.3), Math.min(r, h * 0.15));
      g.lineStyle(2, 0x2b2118, 0.85);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, r);
    };
    draw(color);

    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => { if (c.enabled) draw(Phaser.Display.Color.IntegerToColor(c.baseColor).brighten(12).color); });
    c.on('pointerout', () => draw(c.enabled ? c.baseColor : 0x9e9e9e));
    c.on('pointerdown', (pointer, lx, ly, event) => {
      if (event && event.stopPropagation) event.stopPropagation();
      if (!c.enabled) return;
      scene.tweens.add({ targets: c, scale: 0.94, duration: 60, yoyo: true });
      Sfx.click(scene);
      onClick && onClick();
    });

    c.setEnabled = (on) => {
      c.enabled = on;
      draw(on ? c.baseColor : 0x9e9e9e);
      t.setAlpha(on ? 1 : 0.6);
      return c;
    };
    c.setLabel = (s) => { t.setText(s); return c; };
    c.setColor = (col) => { c.baseColor = col; draw(c.enabled ? col : 0x9e9e9e); return c; };
    c.label = t;
    return c;
  },

  panel(scene, x, y, w, h, color = 0xfdf6e3, alpha = 1, border = 0x3b2b22) {
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.28);
    g.fillRoundedRect(x + 3, y + 7, w, h, 18);
    g.fillStyle(color, alpha);
    g.fillRoundedRect(x, y, w, h, 18);
    const c = Phaser.Display.Color.IntegerToColor(color);
    g.fillStyle(0xffffff, (c.red + c.green + c.blue) / 3 > 128 ? 0.35 : 0.06);
    g.fillRoundedRect(x + 6, y + 5, w - 12, 8, 4);
    g.lineStyle(3, border, 0.9);
    g.strokeRoundedRect(x, y, w, h, 18);
    return g;
  },

  // Fortschritts-/Geduldsbalken. Gibt ein Objekt mit set(ratio, color) zurück.
  bar(scene, x, y, w, h, container) {
    const bg = scene.add.rectangle(x, y, w, h, 0x000000, 0.55).setOrigin(0, 0.5);
    const fill = scene.add.rectangle(x + 1, y, w - 2, h - 2, 0x4caf50).setOrigin(0, 0.5);
    if (container) container.add([bg, fill]);
    return {
      bg, fill,
      set(ratio, color) {
        ratio = clamp(ratio, 0, 1);
        fill.width = Math.max(0.01, (w - 2) * ratio);
        if (color !== undefined) fill.fillColor = color;
        else fill.fillColor = ratio > 0.5 ? 0x4caf50 : ratio > 0.25 ? 0xffc107 : 0xf44336;
      },
      setVisible(v) { bg.setVisible(v); fill.setVisible(v); },
      destroy() { bg.destroy(); fill.destroy(); },
    };
  },

  // Bild höchstens so breit/hoch machen (behält Seitenverhältnis)
  fit(img, max) {
    const big = Math.max(img.displayWidth, img.displayHeight);
    if (big > max) img.setScale(img.scaleX * max / big);
    return img;
  },

  // Dunkle Ecken (für Menüs)
  vignette(scene) {
    const g = scene.add.graphics();
    for (let i = 0; i < 14; i++) {
      g.lineStyle(14, 0x000000, 0.05);
      g.strokeRect(i * 7, i * 7, GAME_W - i * 14, GAME_H - i * 14);
    }
    return g;
  },

  // Text in einer abgerundeten Pille
  pill(scene, x, y, str, size, color, bg, border) {
    const t = UI.text(scene, 0, 0, str, size, color, { fontStyle: '700' }).setOrigin(0.5);
    const w = t.width + 28, h = t.height + 10;
    const g = scene.add.graphics();
    g.fillStyle(0x000000, 0.28).fillRoundedRect(-w / 2 + 2, -h / 2 + 3, w, h, h / 2);
    g.fillStyle(bg, 0.94).fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    if (border !== undefined) g.lineStyle(2, border, 0.9).strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    return scene.add.container(x, y, [g, t]);
  },

  // Status-Punkt einer Tagesaufgabe: Ring mit Fortschritt, grün mit Haken, rot mit X
  taskDot(g, x, y, r, tk) {
    const p = tk.n ? clamp(tk.val / tk.n, 0, 1) : 0;
    if (tk.state === 'done') {
      g.fillStyle(0x43a047, 1).fillCircle(x, y, r);
      g.lineStyle(r * 0.3, 0xffffff, 1).beginPath();
      g.moveTo(x - r * 0.45, y + r * 0.02); g.lineTo(x - r * 0.1, y + r * 0.38); g.lineTo(x + r * 0.5, y - r * 0.36);
      g.strokePath();
    } else if (tk.state === 'failed') {
      g.fillStyle(0xe53935, 1).fillCircle(x, y, r);
      g.lineStyle(r * 0.28, 0xffffff, 1);
      g.lineBetween(x - r * 0.38, y - r * 0.38, x + r * 0.38, y + r * 0.38);
      g.lineBetween(x + r * 0.38, y - r * 0.38, x - r * 0.38, y + r * 0.38);
    } else {
      g.fillStyle(0x1f2430, 1).fillCircle(x, y, r);
      g.lineStyle(r * 0.32, 0x546e7a, 1).strokeCircle(x, y, r * 0.7);
      const fp = tk.state === 'holding' ? 1 : p;
      if (fp > 0) {
        g.lineStyle(r * 0.32, tk.state === 'holding' ? 0x9ccc65 : 0xffd166, 1).beginPath();
        g.arc(x, y, r * 0.7, -Math.PI / 2, -Math.PI / 2 + fp * Math.PI * 2, false);
        g.strokePath();
      }
    }
  },

  floatText(scene, x, y, str, color = '#ffffff', size = 18) {
    const t = UI.text(scene, x, y, str, size, color, { fontStyle: 'bold', stroke: '#000000', strokeThickness: 4 })
      .setOrigin(0.5).setDepth(9000);
    scene.tweens.add({ targets: t, y: y - 40, alpha: 0, duration: 1400, ease: 'Cubic.easeOut', onComplete: () => t.destroy() });
    return t;
  },
};
