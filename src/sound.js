// Einfache Töne ohne Sounddateien (WebAudio)
const Sfx = {
  ctx(scene) {
    const s = scene && scene.sound;
    return (s && s.context) ? s.context : null;
  },

  tone(scene, freq, dur = 0.12, type = 'sine', vol = 0.15, when = 0) {
    const ctx = this.ctx(scene);
    if (!ctx) return;
    try {
      if (ctx.state === 'suspended') ctx.resume();
      const t = ctx.currentTime + when;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(vol, t);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g);
      g.connect(ctx.destination);
      o.start(t);
      o.stop(t + dur + 0.02);
    } catch (e) { /* Ton ist nicht wichtig */ }
  },

  cash(s)  { this.tone(s, 880, 0.08, 'square', 0.06); this.tone(s, 1320, 0.16, 'square', 0.06, 0.08); },
  beep(s)  { this.tone(s, 1000, 0.09, 'square', 0.05); },
  bad(s)   { this.tone(s, 180, 0.25, 'sawtooth', 0.07); },
  ok(s)    { this.tone(s, 660, 0.08, 'triangle', 0.12); },
  ding(s)  { this.tone(s, 1200, 0.2, 'sine', 0.1); this.tone(s, 1600, 0.25, 'sine', 0.07, 0.1); },
  click(s) { this.tone(s, 520, 0.04, 'square', 0.04); },
  horn(s)  { this.tone(s, 330, 0.22, 'sawtooth', 0.06); this.tone(s, 300, 0.25, 'sawtooth', 0.06, 0.28); },
  done(s)  { this.tone(s, 523, 0.1, 'triangle', 0.12); this.tone(s, 659, 0.1, 'triangle', 0.12, 0.1); this.tone(s, 784, 0.2, 'triangle', 0.12, 0.2); },
};
