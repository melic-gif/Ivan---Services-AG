// Spielstand im Browser speichern (localStorage)
const SAVE_KEY = 'ivan-macht-das-schon-v1';

const Save = {
  data: null,

  defaults() {
    return {
      day: 1,
      money: 0,
      watches: [],      // gekaufte Uhren (keys)
      cars: [],         // gekaufte Autos (keys)
      watch: null,      // getragene Uhr (key)
      outfits: ['weste'], // gekaufte Kleider
      outfit: 'weste',  // getragenes Outfit
      parking: [],      // Mietparkplätze: { cleanDay, every, dirty, car } pro Platz (oder null)
      totalEarned: 0,
      bestDay: 0,
    };
  },

  load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      this.data = Object.assign(this.defaults(), raw ? JSON.parse(raw) : {});
    } catch (e) {
      this.data = this.defaults();
    }
    return this.data;
  },

  save() {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(this.data)); } catch (e) { /* z.B. privater Modus */ }
  },

  reset() {
    this.data = this.defaults();
    this.save();
  },
};
