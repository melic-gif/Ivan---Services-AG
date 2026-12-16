// Erstellt alle Grafiken (in doppelter Auflösung für scharfe Darstellung).
// Eigene Bilder: in preload() mit dem gleichen Namen laden, z.B.
//   this.load.image('ivan_front_0', 'assets/ivan.png');
class BootScene extends Phaser.Scene {
  constructor() { super('Boot'); }

  preload() {
    // Hier können eigene Bilder geladen werden.
  }

  create() {
    UI.cam(this);
    Save.load();
    const tex = (key, w, h, draw, scale = HD) => {
      if (this.textures.exists(key)) return;
      const { c, ctx } = Art.canvas(w, h, scale);
      draw(ctx);
      Art.addTex(this, key, c);
    };

    // ---------- Ivan ----------
    Art.ensureIvan(this, Save.data.outfit, Save.data.watch);
    tex('ivan_face', 32, 25, (ctx) => { ctx.translate(0, 0); Art.drawHeadFront(ctx, IVAN_SPEC, 'happy'); }, 3);

    // ---------- Kunden ----------
    CUSTOMER_SPECS.forEach((s, i) => ['happy', 'angry'].forEach((mood) => [0, 1, 2].forEach((f) =>
      tex(`p${i}_${mood}_${f}`, 40, 56, (ctx) => { ctx.translate(4, 0); Art.drawPerson(ctx, s, { frame: f, mood }); }))));

    // ---------- Autos ----------
    CUSTOMER_CAR_COLORS.forEach((col, i) => {
      const style = CUSTOMER_CAR_STYLES[i % CUSTOMER_CAR_STYLES.length];
      tex('ccar' + i, 92, 44, (ctx) => Art.drawCar(ctx, style, col, 84));
    });
    CARS.forEach((c) => tex('lux_' + c.key, c.len + 8, 44, (ctx) => Art.drawCar(ctx, c.style, c.color, c.len)));

    // ---------- Symbole ----------
    tex('ic_pizza', 28, 28, (ctx) => Art.icons.pizza(ctx, 'baked'));
    tex('ic_raw', 28, 28, (ctx) => Art.icons.pizza(ctx, 'raw'));
    tex('ic_burnt', 28, 28, (ctx) => Art.icons.pizza(ctx, 'burnt'));
    tex('ic_car', 30, 16, (ctx) => Art.icons.car(ctx));
    tex('ic_door', 28, 28, (ctx) => Art.icons.door(ctx));
    tex('ic_box', 28, 28, (ctx) => Art.icons.box(ctx));
    tex('ic_watch', 28, 28, (ctx) => Art.icons.watch(ctx));
    WATCHES.forEach((w) => {
      tex('watchbig_' + w.key, 34, 64, (ctx) => Art.drawWatchBig(ctx, w.key), 4);
      tex('wicon_' + w.key, 28, 28, (ctx) => { ctx.translate(7.2, 0.5); ctx.scale(0.4, 0.42); Art.drawWatchBig(ctx, w.key); }, 3);
    });
    tex('ic_coin', 24, 24, (ctx) => Art.icons.coin(ctx));
    tex('ic_laptop', 28, 24, (ctx) => Art.icons.laptop(ctx));
    tex('ic_star', 32, 32, (ctx) => Art.icons.star(ctx, true));
    tex('ic_star_off', 32, 32, (ctx) => Art.icons.star(ctx, false));
    tex('ic_tool', 28, 28, (ctx) => Art.icons.tool(ctx));
    tex('ic_anger', 20, 20, (ctx) => Art.icons.anger(ctx));
    Object.keys(Art.trash).forEach((k) => tex('trash_' + k, 20, 20, (ctx) => Art.trash[k](ctx)));
    tex('ic_broom', 24, 24, (ctx) => Art.broom(ctx));
    tex('park_sign', 46, 34, (ctx) => Art.parkSign(ctx));
    tex('ic_edelweiss', 18, 18, (ctx) => {
      for (let k = 0; k < 8; k++) {
        ctx.save(); ctx.translate(9, 9); ctx.rotate(k * Math.PI / 4);
        Art.ell(ctx, 0, -4.8, 1.9, 3.6, '#f5f5f5', '#7c8b7c', 0.5);
        ctx.restore();
      }
      Art.ell(ctx, 9, 9, 2.6, 2.6, '#fdd835', '#9e8a1a', 0.5);
      [[8, 8], [10, 8.6], [8.8, 10.2]].forEach(([x, y]) => Art.ell(ctx, x, y, 0.5, 0.5, '#c79a00'));
    });
    tex('ic_fr', 20, 16, (ctx) => {
      Art.rr(ctx, 1, 2, 18, 12, 2, '#ffffff', OUTLINE, 0.8);
      Art.rr(ctx, 1.6, 2.6, 5.6, 10.8, 1.2, '#0055a4');
      Art.rr(ctx, 12.8, 2.6, 5.6, 10.8, 1.2, '#ef4135');
    });
    tex('ic_heart', 22, 20, (ctx) => {
      ctx.beginPath(); ctx.moveTo(11, 18);
      ctx.bezierCurveTo(2, 12, 0.5, 6, 4, 3); ctx.bezierCurveTo(7, 0.5, 10, 2, 11, 5);
      ctx.bezierCurveTo(12, 2, 15, 0.5, 18, 3); ctx.bezierCurveTo(21.5, 6, 20, 12, 11, 18); ctx.closePath();
      Art.paint(ctx, '#ef5350', OUTLINE, 1);
      Art.ell(ctx, 6.5, 6, 2, 1.4, 'rgba(255,255,255,0.55)');
    });
    tex('ic_list', 22, 26, (ctx) => {
      Art.rr(ctx, 2, 3, 18, 22, 3, '#f5e6c8', OUTLINE, 1);
      Art.rr(ctx, 7, 1, 8, 5, 1.5, '#8d6e63', OUTLINE, 0.8);
      [10, 15, 20].forEach((y) => {
        Art.rr(ctx, 5, y - 1.5, 3, 3, 0.6, '#66bb6a');
        Art.line(ctx, 10, y, 17, y, '#6d4c41', 1.4);
      });
    });
    // Weiche Abdunklung der Ränder (Tiefe, moderner Look)
    tex('vignette', 240, 136, (ctx) => {
      const g = ctx.createRadialGradient(120, 76, 40, 120, 76, 150);
      g.addColorStop(0, 'rgba(10,12,20,0)'); g.addColorStop(0.7, 'rgba(10,12,20,0.05)'); g.addColorStop(1, 'rgba(10,12,20,0.32)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, 240, 136);
    }, 1);
    tex('ic_shirt', 24, 22, (ctx) => {
      Art.poly(ctx, [[8, 2], [16, 2], [22, 7], [19, 11], [17, 9.5], [17, 20], [7, 20], [7, 9.5], [5, 11], [2, 7]], '#ec407a', OUTLINE, 1);
      Art.poly(ctx, [[9.5, 2], [12, 5.5], [14.5, 2]], '#ffffff', OUTLINE, 0.8);
    });
    tex('ic_park', 22, 22, (ctx) => {
      Art.rr(ctx, 2, 2, 18, 18, 4, '#1e63c4', '#ffffff', 1.6);
      Art.text(ctx, 'P', 11, 12, 13, '#ffffff');
    });
    tex('ic_swiss', 16, 16, (ctx) => {
      Art.rr(ctx, 1, 1, 14, 14, 2.5, '#d52b1e', OUTLINE, 0.8);
      Art.rr(ctx, 6.6, 3.6, 2.8, 8.8, 0.4, '#ffffff');
      Art.rr(ctx, 3.6, 6.6, 8.8, 2.8, 0.4, '#ffffff');
    });
    tex('ic_shark', 20, 16, (ctx) => {
      ctx.beginPath(); ctx.moveTo(4, 12); ctx.quadraticCurveTo(9, 9, 10, 1.5); ctx.quadraticCurveTo(13, 8, 17, 12); ctx.closePath();
      Art.paint(ctx, '#78909c', OUTLINE, 0.9);
      Art.line(ctx, 9.5, 4, 11, 9, 'rgba(255,255,255,0.4)', 0.8);
      ctx.beginPath(); ctx.moveTo(1, 13); ctx.quadraticCurveTo(4, 11, 7, 13); ctx.quadraticCurveTo(10, 15, 13, 13); ctx.quadraticCurveTo(16, 11, 19, 13);
      ctx.strokeStyle = '#4fc3f7'; ctx.lineWidth = 1.4; ctx.stroke();
    });
    tex('bubble', 40, 44, (ctx) => {
      ctx.beginPath();
      ctx.moveTo(8, 2); ctx.lineTo(32, 2); ctx.quadraticCurveTo(38, 2, 38, 8);
      ctx.lineTo(38, 30); ctx.quadraticCurveTo(38, 36, 32, 36);
      ctx.lineTo(24, 36); ctx.lineTo(20, 42); ctx.lineTo(16, 36);
      ctx.lineTo(8, 36); ctx.quadraticCurveTo(2, 36, 2, 30);
      ctx.lineTo(2, 8); ctx.quadraticCurveTo(2, 2, 8, 2); ctx.closePath();
      Art.paint(ctx, '#ffffff', OUTLINE, 1.4);
    });
    tex('tri_left', 30, 40, (ctx) => Art.poly(ctx, [[26, 4], [26, 36], [4, 20]], '#1d1d1d'));
    tex('tri_right', 30, 40, (ctx) => Art.poly(ctx, [[4, 4], [4, 36], [26, 20]], '#1d1d1d'));
    tex('smoke', 16, 16, (ctx) => Art.ell(ctx, 8, 8, 7.5, 7.5, 'rgba(140,140,140,0.85)'));
    tex('sparkle', 12, 12, (ctx) => Art.poly(ctx, [[6, 0], [7.5, 4.5], [12, 6], [7.5, 7.5], [6, 12], [4.5, 7.5], [0, 6], [4.5, 4.5]], '#fff6c2'));

    Object.keys(Art.items).forEach((k) => tex('item_' + k, 40, 40, (ctx) => Art.items[k](ctx)));

    // Belag-Stücke
    TOPPINGS.forEach((t) => tex('top_' + t.key, 18, 18, (ctx) => {
      if (t.key === 'kaese') Art.rr(ctx, 2, 5, 14, 8, 3, t.color, OUTLINE, 0.6);
      else if (t.key === 'pilze') { Art.ell(ctx, 9, 7, 6.5, 5, t.color, OUTLINE, 0.6); Art.rr(ctx, 7, 9, 4, 6, 1, '#a58b68', OUTLINE, 0.5); }
      else if (t.key === 'peperoni') Art.rr(ctx, 2, 6, 14, 6, 3, t.color, OUTLINE, 0.6);
      else if (t.key === 'oliven') { Art.ell(ctx, 9, 9, 5.5, 5.5, t.color, OUTLINE, 0.6); Art.ell(ctx, 9, 9, 2.2, 2.2, '#6d6d6d'); }
      else if (t.key === 'schinken') Art.rr(ctx, 2, 3, 14, 12, 5, t.color, OUTLINE, 0.6);
      else { Art.ell(ctx, 9, 9, 7.5, 7.5, t.color, OUTLINE, 0.6); Art.ell(ctx, 6, 7, 1.3, 1.3, '#7d1a20'); Art.ell(ctx, 11.5, 11, 1.3, 1.3, '#7d1a20'); }
    }));

    // ---------- Welt ----------
    tex('world_bg', GAME_W, GAME_H, (ctx) => World.drawBackground(ctx));
    tex('st_counter', L.counter.w + 8, 48, (ctx) => { ctx.translate(4, 13); World.counter(ctx, L.counter.w); });
    tex('st_prep', L.prep.w + 6, 52, (ctx) => { ctx.translate(3, 1); World.prepTable(ctx, L.prep.w); });
    tex('st_oven', L.oven.w + 4, 78, (ctx) => { ctx.translate(2, 3); World.oven(ctx, L.oven.w); });
    tex('st_laptop', L.laptop.w + 6, 66, (ctx) => { ctx.translate(3, 11); World.laptopDesk(ctx, L.laptop.w); });
    tex('deco_tools', 44, 56, (ctx) => { ctx.translate(2, 11); World.toolCabinet(ctx); });
    tex('deco_tires', 34, 42, (ctx) => { ctx.translate(1, 2); World.tires(ctx); });
    tex('deco_sign', 30, 42, (ctx) => World.sign(ctx));
    tex('deco_plant', 24, 38, (ctx) => World.plant(ctx));

    this.scene.start('Menu');
  }
}
