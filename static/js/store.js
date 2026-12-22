/* =========================================================
   store.js — state that persists in localStorage:
   cart, coupon, users/session, orders, wishlist.

   NOTE: auth here is a FRONT-END DEMO ONLY. Passwords are
   stored in the browser and are not secure. Swap Auth.* for
   real API calls (e.g. POST /api/login) in production.
   ========================================================= */

const Storage = {
  get(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : JSON.parse(raw);
    } catch {
      return fallback;
    }
  },
  set(key, value) {
    localStorage.setItem(key, JSON.stringify(value));
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key } }));
  },
  remove(key) {
    localStorage.removeItem(key);
    document.dispatchEvent(new CustomEvent("store:change", { detail: { key } }));
  }
};

/* ---------- Products ---------- */
const Products = {
  all: () => PRODUCTS,
  byId: (id) => PRODUCTS.find((p) => p.id === Number(id)),
  byCategory: (cat) => PRODUCTS.filter((p) => p.category === cat),
  featured: () => PRODUCTS.filter((p) => p.featured),
  categoryName: (id) => (CATEGORIES.find((c) => c.id === id) || {}).name || id
};

/* ---------- Cart ---------- */
const Cart = {
  KEY: "gr_cart",

  items() {
    return Storage.get(this.KEY, []);
  },
  /** Cart lines joined with product data; drops products that no longer exist. */
  detailed() {
    return this.items()
      .map((line) => ({ ...line, product: Products.byId(line.id) }))
      .filter((line) => line.product);
  },
  add(id, qty = 1) {
    const product = Products.byId(id);
    if (!product) return false;
    const items = this.items();
    const line = items.find((i) => i.id === product.id);
    const current = line ? line.qty : 0;
    const next = Math.min(current + qty, product.stock);
    if (next === current) return false;
    if (line) line.qty = next;
    else items.push({ id: product.id, qty: next });
    Storage.set(this.KEY, items);
    return true;
  },
  update(id, qty) {
    const product = Products.byId(id);
    if (!product) return;
    if (qty <= 0) return this.remove(id);
    const items = this.items().map((i) =>
      i.id === product.id ? { ...i, qty: Math.min(qty, product.stock) } : i
    );
    Storage.set(this.KEY, items);
  },
  remove(id) {
    Storage.set(this.KEY, this.items().filter((i) => i.id !== Number(id)));
  },
  clear() {
    Storage.remove(this.KEY);
    Storage.remove("gr_coupon");
  },
  count() {
    return this.items().reduce((sum, i) => sum + i.qty, 0);
  },

  /* Totals ------------------------------------------------ */
  coupon() {
    const code = Storage.get("gr_coupon", null);
    return code && COUPONS[code] ? { code, ...COUPONS[code] } : null;
  },
  applyCoupon(code) {
    const key = String(code || "").trim().toUpperCase();
    if (!COUPONS[key]) return false;
    Storage.set("gr_coupon", key);
    return true;
  },
  removeCoupon() {
    Storage.remove("gr_coupon");
  },
  totals() {
    const subtotal = this.detailed().reduce((s, l) => s + l.product.price * l.qty, 0);
    const c = this.coupon();
    let discount = 0;
    if (c) discount = c.type === "percent" ? Math.round((subtotal * c.value) / 100) : c.value;
    discount = Math.min(discount, subtotal);
    const afterDiscount = subtotal - discount;
    const shipping = subtotal === 0 || afterDiscount >= SHIPPING.freeAbove ? 0 : SHIPPING.fee;
    return { subtotal, discount, shipping, total: afterDiscount + shipping, coupon: c };
  }
};

/* ---------- Wishlist ---------- */
const Wishlist = {
  KEY: "gr_wishlist",
  ids() { return Storage.get(this.KEY, []); },
  has(id) { return this.ids().includes(Number(id)); },
  toggle(id) {
    const ids = this.ids();
    const n = Number(id);
    const next = ids.includes(n) ? ids.filter((x) => x !== n) : [...ids, n];
    Storage.set(this.KEY, next);
    return next.includes(n);
  }
};

/* ---------- Auth (demo) ---------- */
const Auth = {
  USERS: "gr_users",
  SESSION: "gr_session",

  current() {
    return Storage.get(this.SESSION, null);
  },
  register({ name, email, password }) {
    const users = Storage.get(this.USERS, []);
    const mail = email.trim().toLowerCase();
    if (users.some((u) => u.email === mail)) {
      return { ok: false, error: "An account with this email already exists." };
    }
    users.push({ name: name.trim(), email: mail, password });
    Storage.set(this.USERS, users);
    Storage.set(this.SESSION, { name: name.trim(), email: mail });
    return { ok: true };
  },
  login(email, password) {
    const mail = email.trim().toLowerCase();
    const user = Storage.get(this.USERS, []).find((u) => u.email === mail && u.password === password);
    if (!user) return { ok: false, error: "Incorrect email or password." };
    Storage.set(this.SESSION, { name: user.name, email: user.email });
    return { ok: true };
  },
  logout() {
    Storage.remove(this.SESSION);
  }
};

/* ---------- Orders ---------- */
const Orders = {
  KEY: "gr_orders",
  all() { return Storage.get(this.KEY, []); },
  forUser(email) { return this.all().filter((o) => o.email === email); },
  create(order) {
    const record = {
      id: "GR" + Date.now().toString().slice(-8),
      date: new Date().toISOString(),
      status: "Processing",
      ...order
    };
    Storage.set(this.KEY, [record, ...this.all()]);
    return record;
  },
  byId(id) { return this.all().find((o) => o.id === id); }
};
