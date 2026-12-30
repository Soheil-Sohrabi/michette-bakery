const PRODUCTS = [
  { id: 'croissant', cat: 'pastry', name: 'Croissant au beurre', price: 3.2, img: 'croissants-cut', desc: 'Cultured butter, 27 layers, three-day dough.', alt: 'Two golden croissants' },
  { id: 'painchoc', cat: 'pastry', name: 'Pain au chocolat', price: 3.5, img: 'pain-choc', desc: 'Two batons of 70% dark chocolate.', alt: 'A pain au chocolat on a plate' },
  { id: 'berry', cat: 'pastry', name: 'Berry croissant', price: 4.2, img: 'croissant-berry', desc: 'Striped raspberry dough, almond cream inside.', alt: 'A red and gold striped croissant' },
  { id: 'kouign', cat: 'pastry', name: 'Kouign-amann', price: 4.1, img: 'kouign', desc: 'Breton butter cake with a burnt-sugar crust.', alt: 'A caramelised kouign-amann on a plate' },
  { id: 'almond', cat: 'pastry', name: 'Almond croissant', price: 4.0, img: 'almond', desc: 'Twice baked, frangipane, flaked almonds.', alt: 'A long almond croissant dusted with sugar' },
  { id: 'danish', cat: 'pastry', name: 'Apricot danish', price: 3.8, img: 'danish', desc: 'Spiral dough around Bergeron apricot jam.', alt: 'A sugared jam danish on a gold-rimmed plate' },
  { id: 'cruffin', cat: 'pastry', name: 'Cruffin', price: 3.9, img: 'cruffin', desc: 'Croissant dough baked in a muffin tin, cinnamon sugar.', alt: 'A cruffin on a dark green stand' },
  { id: 'canele', cat: 'sweet', name: 'Cannelé', price: 2.6, img: 'caneles', desc: 'Rum and vanilla custard in a copper-mould crust.', alt: 'Several cannelés on a plate' },
  { id: 'cookie', cat: 'sweet', name: 'Chocolate chunk cookie', price: 2.8, img: 'cookie', desc: 'Brown butter, sea salt, chopped dark chocolate.', alt: 'A chocolate chunk cookie with sea salt' },
  { id: 'swirl', cat: 'sweet', name: 'Cardamom swirl', price: 3.4, img: 'swirls', desc: 'Laminated bun rolled in cardamom sugar.', alt: 'Sugared swirls on a cooling rack' },
  { id: 'muffin', cat: 'sweet', name: 'Vanilla muffin', price: 2.9, img: 'muffins', desc: 'Buttermilk sponge, vanilla seeds, crunchy top.', alt: 'A basket of golden muffins' },
  { id: 'baguette', cat: 'bread', name: 'Baguette tradition', price: 2.9, img: 'baguettes', desc: 'Long-fermented, crisp crust, open crumb.', alt: 'Four baguettes on baking paper' },
  { id: 'sourdough', cat: 'bread', name: 'Country sourdough', price: 5.5, img: 'breads', desc: '72-hour ferment, wholemeal and seeded options.', alt: 'Seeded loaves and rolls' },
  { id: 'fougasse', cat: 'bread', name: 'Olive fougasse', price: 4.5, img: 'fougasse', desc: 'Olive oil, herbes de Provence, green olives.', alt: 'A leaf-shaped fougasse on a board' },
  { id: 'sandwich', cat: 'savoury', name: 'Ham & comté sandwich', price: 7.5, img: 'sandwich', desc: 'On our baguette with cultured butter and pickles.', alt: 'A ham and cheese sandwich on a plate' },
];
const byId = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
// Mon=closed; index 0 = Monday
const HOURS = [null, [7.5, 16], [7.5, 16], [7.5, 16], [7.5, 16], [8, 16], [8, 14]];
const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
const fmtH = h => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`;
const dayIdx = d => (d.getDay() + 6) % 7;
const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

function load(k, f) { try { return JSON.parse(localStorage.getItem(k)) ?? f; } catch { return f; } }

document.addEventListener('alpine:init', () => {
  Alpine.store('ui', {
    nav: false, scrolled: false, toast: '', _t: 0,
    say(m) { this.toast = m; clearTimeout(this._t); this._t = setTimeout(() => (this.toast = ''), 2200); },
  });

  Alpine.store('bag', {
    items: load('michette-bag', {}),
    open: false,
    qty(id) { return this.items[id] || 0; },
    add(id, n) {
      const q = Math.max(0, Math.min(24, this.qty(id) + n));
      if (q) this.items[id] = q; else delete this.items[id];
      localStorage.setItem('michette-bag', JSON.stringify(this.items));
      if (n > 0 && q === 1) Alpine.store('ui').say(`${byId[id].name} added`);
    },
    get lines() { return Object.entries(this.items).filter(([id]) => byId[id]).map(([id, q]) => ({ ...byId[id], q })); },
    get count() { return this.lines.reduce((s, l) => s + l.q, 0); },
    get total() { return this.lines.reduce((s, l) => s + l.q * l.price, 0); },
    clear() { this.items = {}; localStorage.removeItem('michette-bag'); },
  });

  Alpine.store('faq', [
    { q: 'How late can I pre-order?', a: 'Until 6pm the day before. We shape the dough that evening, so anything ordered later goes on the next day’s bake.' },
    { q: 'Do you bake anything vegan or gluten-free?', a: 'The baguette, country sourdough and fougasse are vegan. We bake with wheat all day, so we can’t offer anything safe for coeliacs.' },
    { q: 'Can I order a large batch for an office or a party?', a: 'Yes, for 30 pieces or more give us 48 hours’ notice in the notes and we’ll confirm by email.' },
    { q: 'Is there seating?', a: 'Six stools at the window and a bench outside. Dogs are welcome on the bench.' },
  ]);

  Alpine.data('menu', () => ({
    cat: 'all',
    cats: [{ id: 'all', label: 'Everything' }, { id: 'pastry', label: 'Pastries' }, { id: 'sweet', label: 'Sweet' }, { id: 'bread', label: 'Bread' }, { id: 'savoury', label: 'Savoury' }],
    get shown() { return this.cat === 'all' ? PRODUCTS : PRODUCTS.filter(p => p.cat === this.cat); },
  }));

  Alpine.data('openNow', () => ({
    now: new Date(),
    init() { setInterval(() => (this.now = new Date()), 60000); },
    get today() { return dayIdx(this.now); },
    get hours() { return DAYS.map((d, i) => ({ d, t: HOURS[i] ? `${fmtH(HOURS[i][0])} – ${fmtH(HOURS[i][1])}` : 'Closed' })); },
    get open() { const h = HOURS[this.today], t = this.now.getHours() + this.now.getMinutes() / 60; return !!h && t >= h[0] && t < h[1]; },
    get label() {
      if (this.open) return `Open now · until ${fmtH(HOURS[this.today][1])}`;
      for (let k = 0; k < 8; k++) {
        const i = (this.today + k) % 7, h = HOURS[i];
        if (!h) continue;
        const t = this.now.getHours() + this.now.getMinutes() / 60;
        if (k === 0 && t < h[0]) return `Closed · opens today at ${fmtH(h[0])}`;
        if (k > 0) return `Closed · opens ${k === 1 ? 'tomorrow' : DAYS[i]} at ${fmtH(h[0])}`;
      }
      return 'Closed';
    },
  }));

  Alpine.data('checkout', () => ({
    f: { name: '', email: '', date: '', time: '', notes: '' },
    err: '', done: null,
    get minDate() { const d = new Date(); d.setDate(d.getDate() + 1); return iso(d); },
    get slots() {
      if (!this.f.date) return [];
      const h = HOURS[dayIdx(new Date(this.f.date + 'T12:00'))];
      if (!h) return [];
      const out = []; for (let t = h[0]; t < h[1] - 0.25; t += 0.5) out.push(fmtH(t)); return out;
    },
    init() { this.$watch('f.date', () => { if (!this.slots.includes(this.f.time)) this.f.time = this.slots[0] || ''; }); },
    submit() {
      const f = this.f;
      if (!f.name) return (this.err = 'Please add your name.');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email)) return (this.err = 'That email address looks incomplete.');
      if (!f.date || f.date < this.minDate) return (this.err = 'Pick a collection day from tomorrow onwards.');
      if (!this.slots.length) return (this.err = 'We’re closed on Mondays. Please pick another day.');
      this.err = '';
      const ref = 'MC-' + Math.random().toString(36).slice(2, 7).toUpperCase();
      const when = new Date(f.date + 'T12:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' }) + ' at ' + f.time;
      const orders = load('michette-orders', []);
      orders.push({ ref, ...f, lines: Alpine.store('bag').lines.map(l => ({ id: l.id, q: l.q })), total: Alpine.store('bag').total, at: Date.now() });
      localStorage.setItem('michette-orders', JSON.stringify(orders));
      Alpine.store('bag').clear();
      this.done = { ref, when };
      this.f = { name: f.name, email: f.email, date: '', time: '', notes: '' };
    },
  }));
});
