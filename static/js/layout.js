/* =========================================================
   layout.js — shared UI used on every page:
   header (nav, search, account, cart), mobile menu, footer,
   product card, toasts, price/rating helpers, form validation.

   Styling: Tailwind CSS utility classes (see assets/css/input.css).
   Keep every class name a complete literal string so Tailwind
   can find it when building.

   Each page has:  <body data-page="shop">
                   <div id="site-header"></div> ... <div id="site-footer"></div>
   Pages "login" / "register" / "checkout" get a minimal header and footer.
   ========================================================= */

/* ---------- Helpers ---------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (c) =>
    ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])
  );
}

function formatPrice(n) {
  return "₹" + Number(n).toLocaleString("en-IN");
}

function discountPct(p) {
  return p.oldPrice ? Math.round((1 - p.price / p.oldPrice) * 100) : 0;
}

/** Partially-filled star bar */
function starsHtml(rating) {
  return `<span class="stars" style="--r:${rating}" role="img" aria-label="${rating} out of 5 stars"></span>`;
}

/** Product image tile; extra = Tailwind classes (size, radius…).
 *  Uses p.image (photo URL) when set, otherwise the emoji placeholder. */
function thumb(p, extra = "") {
  const inner = p.image ? `<img src="${escapeHtml(p.image)}" alt="" loading="lazy">` : p.emoji;
  return `<span class="thumb ${extra}" aria-hidden="true">${inner}</span>`;
}

/** e.g. "Friday, 27 November" */
function deliveryDay(offsetDays = 1) {
  const d = new Date();
  d.setDate(d.getDate() + offsetDays);
  return d.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
}

function getParam(name) {
  return new URLSearchParams(location.search).get(name);
}

const ICONS = {
  search: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>`,
  user: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></svg>`,
  bag: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 12H6.2L5 8Z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>`,
  menu: `<svg class="size-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>`,
  heart: `<svg class="size-[18px] group-aria-pressed/wish:fill-current" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z"/></svg>`,
  lock: `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/></svg>`,
  back: `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="m15 6-6 6 6 6"/></svg>`,
  truck: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M2 6h11v10H2zM13 9h4.5L21 12.5V16h-8z"/><circle cx="6" cy="18" r="1.8" fill="#fff"/><circle cx="17" cy="18" r="1.8" fill="#fff"/></svg>`,
  leaf: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 19C5 10 11 5 20 4c0 9-5 15-13 15"/><path d="M5 19c3-5 6-8 10-10"/></svg>`,
  flask: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v6L4.5 18.5A1.7 1.7 0 0 0 6 21h12a1.7 1.7 0 0 0 1.5-2.5L14 9V3"/><path d="M7 15h10"/></svg>`,
  refresh: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 0 1 14-5.3L20 9M20 4v5h-5M20 12a8 8 0 0 1-14 5.3L4 15M4 20v-5h5"/></svg>`,
  shield: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M12 3 4.5 6v5.5c0 4.6 3.2 8.3 7.5 9.5 4.3-1.2 7.5-4.9 7.5-9.5V6z"/><path d="m9 12 2 2 4-4" stroke-linecap="round"/></svg>`,
  hands: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 20s-8-4.5-8-10.5A4.5 4.5 0 0 1 12 7a4.5 4.5 0 0 1 8 2.5C20 15.5 12 20 12 20Z"/><path d="M8.5 12h7"/></svg>`,
  pin: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.8 12 21 12 21Z"/><circle cx="12" cy="9.5" r="2.5"/></svg>`,
  phone: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h3.5l1.5 4.5-2.2 1.3a11 11 0 0 0 6.4 6.4l1.3-2.2L20 15.5V19a1.5 1.5 0 0 1-1.6 1.5C10.6 20 4 13.4 3.5 5.6A1.5 1.5 0 0 1 5 4Z"/></svg>`,
  mail: `<svg class="size-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m4 7 8 6 8-6"/></svg>`,
  basket: `<svg class="size-8" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 10h18l-2 10H5L3 10Z"/><path d="m8 10 3-6M16 10l-3-6M9 14v3M15 14v3"/></svg>`,
  check: `<svg class="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>`
};

/** Brand wordmark; light = for dark backgrounds */
function logoHtml(light = false) {
  return `<span class="grid size-8 place-items-center rounded-lg ${light ? "bg-card text-footer" : "bg-primary text-white"}" aria-hidden="true">${ICONS.leaf.replace("size-5", "size-[18px]")}</span><span class="text-xl font-bold tracking-tight ${light ? "text-white" : "text-ink"}">Greenroot</span>`;
}

/* ---------- Toasts ---------- */
function toast(message, type = "success") {
  let wrap = $("#toast-wrap");
  if (!wrap) {
    wrap = document.createElement("div");
    wrap.id = "toast-wrap";
    wrap.className = "fixed right-5 bottom-5 z-[300] grid gap-2 max-sm:right-4 max-sm:left-4";
    wrap.setAttribute("role", "status");
    wrap.setAttribute("aria-live", "polite");
    document.body.appendChild(wrap);
  }
  const el = document.createElement("div");
  el.className = type === "error" ? "toast toast-error" : "toast";
  el.textContent = message;
  wrap.appendChild(el);
  setTimeout(() => el.remove(), 2800);
}

/* ---------- Product card ---------- */
function wishButton(p, extra = "") {
  const liked = Wishlist.has(p.id);
  return `<button type="button" class="icon-btn group/wish ${extra}" data-wishlist="${p.id}" aria-pressed="${liked}" aria-label="Save ${escapeHtml(p.name)}">${ICONS.heart}</button>`;
}

function productCard(p) {
  const pct = discountPct(p);
  const badge = p.oldPrice
    ? `<span class="badge badge-sale absolute top-3 left-3">${pct}% off</span>`
    : p.badge === "new" ? `<span class="badge badge-new absolute top-3 left-3">New</span>` : "";

  return `
    <article class="relative flex flex-col">
      <a href="product.html?id=${p.id}" class="relative block overflow-hidden rounded-xl" tabindex="-1" aria-hidden="true">
        ${thumb(p, "text-[clamp(48px,6vw,72px)]")}${badge}
      </a>
      ${wishButton(p, "absolute top-3 right-3")}
      <div class="mt-3 flex flex-1 flex-col">
        <a href="product.html?id=${p.id}" class="line-clamp-2 font-semibold text-ink hover:text-primary">${escapeHtml(p.name)}</a>
        <p class="text-sm text-muted">${escapeHtml(p.unit)}</p>
        <div class="mt-1 flex items-center gap-1.5 text-[13px] text-muted">${starsHtml(p.rating)} ${p.rating} (${p.reviews})</div>
        ${p.stock <= 10 ? `<p class="mt-1 text-[13px] font-medium text-danger">Only ${p.stock} left</p>` : ""}
        <div class="mt-auto flex items-center justify-between gap-2 pt-3">
          <div class="flex items-baseline gap-1.5">
            <span class="text-lg font-bold">${formatPrice(p.price)}</span>
            ${p.oldPrice ? `<s class="text-sm text-muted">${formatPrice(p.oldPrice)}</s>` : ""}
          </div>
          <button type="button" class="btn btn-outline btn-sm" data-add-to-cart="${p.id}" aria-label="Add ${escapeHtml(p.name)} to cart">Add</button>
        </div>
      </div>
    </article>`;
}

/** Standard responsive product grid */
const GRID = "grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 lg:grid-cols-4";

/* ---------- Delegated click handlers (work for content rendered any time) ---------- */
document.addEventListener("click", (e) => {
  const addBtn = e.target.closest("[data-add-to-cart]");
  if (addBtn) {
    const p = Products.byId(addBtn.dataset.addToCart);
    if (Cart.add(p.id, 1)) toast(`${p.name} added to cart`);
    else toast(`Only ${p.stock} in stock`, "error");
    return;
  }
  const wishBtn = e.target.closest("[data-wishlist]");
  if (wishBtn) {
    const on = Wishlist.toggle(wishBtn.dataset.wishlist);
    $$(`[data-wishlist="${wishBtn.dataset.wishlist}"]`).forEach((b) => {
      b.setAttribute("aria-pressed", on);
      const label = $("[data-wish-label]", b);
      if (label) label.textContent = on ? "Saved" : "Save";
    });
    toast(on ? "Saved to your wishlist" : "Removed from your wishlist");
    return;
  }
  if (e.target.closest("[data-logout]")) {
    Auth.logout();
    location.href = "/";
  }
});

/* ---------- Header ---------- */
const NAV = [
  { href: "/", label: "Home", page: "home" },
  { href: "/shop", label: "Shop", page: "shop" },
  { href: "/about", label: "About", page: "about" },
  { href: "/contact", label: "Contact", page: "contact" }
];

function renderHeader() {
  const mount = $("#site-header");
  if (!mount) return;
  mount.classList.add("contents"); // lets the sticky <header> stick to the whole page
  const page = document.body.dataset.page;

  if (page === "login" || page === "register" || page === "checkout") {
    mount.innerHTML = `
      <header class="border-b border-line bg-card">
        <div class="wrap flex h-16 items-center justify-between">
          <a href="/" class="flex items-center gap-2" aria-label="Greenroot home">${logoHtml()}</a>
          ${page === "checkout"
        ? `<a href="/cart" class="flex items-center gap-1 text-sm font-semibold">${ICONS.back} Back to cart</a>`
        : `<a href="/shop" class="flex items-center gap-1 text-sm font-semibold">${ICONS.back} Continue shopping</a>`}
        </div>
      </header>`;
    return;
  }

  const user = Auth.current();
  const first = user ? escapeHtml(user.name.split(" ")[0]) : "";
  const q = page === "shop" ? getParam("q") || "" : "";
  const navLinks = NAV.map((n) => `<a href="${n.href}" class="nav-link" ${n.page === page ? 'aria-current="page"' : ""}>${n.label}</a>`).join("");
  const searchForm = (id) => `
    <form action="/shop" method="get" role="search" class="relative">
      <label for="${id}" class="sr-only">Search products</label>
      <span class="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-muted">${ICONS.search}</span>
      <input id="${id}" type="search" name="q" value="${escapeHtml(q)}" placeholder="Search fruits, dals, ghee…" autocomplete="off" class="border-line bg-surface py-2 pl-11 focus:bg-card">
    </form>`;

  mount.innerHTML = `
    <header class="sticky top-0 z-50 border-b border-line bg-page/90 backdrop-blur">
      <div class="wrap flex h-16 items-center gap-2">
        <button type="button" class="-ml-2 grid size-10 cursor-pointer place-items-center rounded-lg text-ink hover:bg-surface md:hidden" id="menu-toggle" aria-expanded="false" aria-controls="mobile-menu" aria-label="Menu">${ICONS.menu}</button>
        <a href="/" class="mr-6 flex items-center gap-2.5" aria-label="Greenroot home">${logoHtml()}</a>
        <nav class="hidden items-center md:flex" aria-label="Main">${navLinks}</nav>

        <div class="ml-auto hidden w-80 lg:block">${searchForm("nav-search-input")}</div>

        <div class="ml-auto flex items-center gap-1 lg:ml-4">
          <a href="${user ? "/customers/account/" : "/accounts/login/"}" class="flex h-10 items-center gap-2 rounded-lg px-3 text-[15px] font-medium text-ink hover:bg-surface hover:text-ink" aria-label="${user ? "Your account" : "Sign in"}">
            ${ICONS.user}<span class="hidden sm:inline">${user ? first : "Sign in"}</span>
          </a>
          <a href="/cart" class="relative grid size-10 place-items-center rounded-lg text-ink hover:bg-surface hover:text-ink" aria-label="Cart">
            ${ICONS.bag}
            <span class="absolute top-0.5 right-0 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-primary px-1 text-[11px] font-bold text-white" id="cart-count" hidden>0</span>
          </a>
        </div>
      </div>

      <div class="hidden border-t border-line bg-card pb-4 data-open:block md:hidden" id="mobile-menu">
        <div class="wrap grid gap-3 pt-3">
          ${searchForm("nav-search-mobile")}
          <nav class="grid" aria-label="Main">
            ${NAV.map((n) => `<a href="${n.href}" class="rounded-lg px-3 py-2.5 font-medium text-ink hover:bg-surface hover:text-ink aria-[current=page]:bg-surface aria-[current=page]:text-primary" ${n.page === page ? 'aria-current="page"' : ""}>${n.label}</a>`).join("")}
          </nav>
        </div>
      </div>
      <nav class="hidden border-t border-line md:block lg:hidden" aria-label="Search">
        <div class="wrap py-2.5">${searchForm("nav-search-tablet")}</div>
      </nav>
    </header>`;

  const toggle = $("#menu-toggle");
  toggle.addEventListener("click", () => {
    const open = $("#mobile-menu").toggleAttribute("data-open");
    toggle.setAttribute("aria-expanded", open);
  });

  updateCartBadge();
}

function updateCartBadge() {
  const el = $("#cart-count");
  if (!el) return;
  const n = Cart.count();
  el.textContent = n > 99 ? "99+" : n;
  el.hidden = n === 0;
}

/* ---------- Footer ---------- */
function renderFooter() {
  const mount = $("#site-footer");
  if (!mount) return;
  const page = document.body.dataset.page;
  const year = new Date().getFullYear();

  if (page === "login" || page === "register" || page === "checkout") {
    mount.innerHTML = `
      <footer class="mt-16 border-t border-line py-6 text-center text-sm text-muted">
        © ${year} Greenroot Organics · <a href="/contact#faq" class="text-muted hover:text-ink">Help &amp; FAQ</a>
      </footer>`;
    return;
  }

  const link = "text-[15px] text-white/70 hover:text-white";
  const col = (title, links) => `
    <div>
      <h3 class="mb-3 text-sm font-semibold text-white">${title}</h3>
      <ul class="grid gap-2">${links.map(([href, label]) => `<li><a class="${link}" href="${href}">${label}</a></li>`).join("")}</ul>
    </div>`;

  const feature = (icon, title, text) => `
    <div class="flex items-start gap-3">
      <span class="grid size-10 shrink-0 place-items-center rounded-lg bg-card/10 text-white">${icon}</span>
      <div><div class="text-[15px] font-semibold text-white">${title}</div><div class="text-sm">${text}</div></div>
    </div>`;
  const pay = ["UPI", "Visa", "Mastercard", "RuPay", "Cash on delivery"]
    .map((m) => `<span class="rounded-md border border-white/15 px-2 py-1 text-xs font-semibold text-white/80">${m}</span>`).join("");

  mount.innerHTML = `
    <footer class="mt-24 bg-footer text-white/70">
      <div class="wrap grid gap-8 border-b border-white/10 py-10 sm:grid-cols-2 lg:grid-cols-4">
        ${feature(ICONS.truck, "Next-morning delivery", "Order by 11 PM")}
        ${feature(ICONS.leaf, "Certified organic", "NPOP and PGS-India farms")}
        ${feature(ICONS.flask, "Lab tested", "Every batch checked for residue")}
        ${feature(ICONS.refresh, "24-hour replacement", "Refund if anything isn't right")}
      </div>

      <div class="wrap grid gap-10 py-14 md:grid-cols-[1.5fr_repeat(3,1fr)]">
        <div class="max-w-sm">
          <a href="/" class="flex items-center gap-2.5" aria-label="Greenroot home">${logoHtml(true)}</a>
          <p class="mt-4 text-[15px]">Certified organic groceries from 120+ Indian farms, delivered the morning after harvest.</p>
          <ul class="mt-5 grid gap-2.5 text-[15px]">
            <li class="flex items-center gap-2.5">${ICONS.phone.replace("size-5", "size-4")}<a href="tel:+918000000000" class="text-white/70 hover:text-white">+91 80000 00000</a></li>
            <li class="flex items-center gap-2.5">${ICONS.mail.replace("size-5", "size-4")}<a href="mailto:hello@greenroot.example" class="text-white/70 hover:text-white">hello@greenroot.example</a></li>
            <li class="flex items-center gap-2.5">${ICONS.pin.replace("size-5", "size-4")}Koramangala, Bengaluru 560034</li>
          </ul>
        </div>
        ${col("Shop", CATEGORIES.map((c) => [`/shop?category=${c.id}`, escapeHtml(c.name)]))}
        ${col("Company", [["about.html", "Our story"], ["about.html", "Partner farms"], ["/contact", "Become a partner farmer"], ["/contact", "Contact us"]])}
        <div>
          ${col("Help", [["account.html", "Your account"], ["account.html#orders", "Track an order"], ["/contact#faq", "Delivery &amp; returns"], ["/contact#faq", "FAQ"]])}
        </div>
      </div>

      <div class="wrap grid gap-6 border-t border-white/10 py-10 md:grid-cols-2 md:items-center">
        <div>
          <h3 class="text-base text-white">Get the weekly harvest list</h3>
          <p class="mt-1 text-sm">What's in season, new farms and member offers. One email a week.</p>
        </div>
        <form class="flex gap-2 md:justify-self-end" id="newsletter-form" novalidate>
          <label for="nl-email" class="sr-only">Email address</label>
          <input type="email" id="nl-email" placeholder="Your email address" required class="h-11 border-white/15 bg-card/10 text-white placeholder:text-white/50 focus:bg-card/15 md:w-72">
          <button class="btn bg-card text-footer hover:bg-primary-soft hover:text-footer" type="submit">Subscribe</button>
        </form>
      </div>

      <div class="border-t border-white/10">
        <div class="wrap flex flex-wrap items-center justify-between gap-4 py-6 text-[13px] text-white/50">
          <span>© ${year} Greenroot Organics Pvt. Ltd. All rights reserved.</span>
          <div class="flex flex-wrap items-center gap-2" aria-label="Payment methods">${pay}</div>
          <nav class="flex gap-5" aria-label="Legal">
            <a href="/contact#faq" class="text-white/50 hover:text-white">Terms</a>
            <a href="/contact#faq" class="text-white/50 hover:text-white">Privacy</a>
            <a href="/contact#faq" class="text-white/50 hover:text-white">Refund policy</a>
          </nav>
        </div>
      </div>
    </footer>`;

  $("#newsletter-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = $("#nl-email");
    if (!input.value || !input.checkValidity()) return toast("Enter a valid email address", "error");
    input.value = "";
    toast("Subscribed. Look out for our weekly email.");
  });
}

/* ---------- Order summary rows (cart, checkout, confirmation) ---------- */
function summaryHtml(t, { hint = true } = {}) {
  const toFree = hint ? SHIPPING.freeAbove - (t.subtotal - t.discount) : 0;
  return `
    <div class="summary-row"><span>Subtotal</span><span>${formatPrice(t.subtotal)}</span></div>
    ${t.discount ? `<div class="summary-row"><span>Discount (${escapeHtml(t.coupon.code)})</span><span class="text-primary!">−${formatPrice(t.discount)}</span></div>` : ""}
    <div class="summary-row"><span>Delivery</span><span>${t.shipping ? formatPrice(t.shipping) : "Free"}</span></div>
    ${t.shipping && toFree > 0 ? `<p class="text-[13px] text-muted">Add ${formatPrice(toFree)} more for free delivery.</p>` : ""}
    <div class="summary-row summary-total"><span>Total</span><span>${formatPrice(t.total)}</span></div>`;
}

/* ---------- Simple form validation helper ---------- */
/**
 * rules: { fieldId: (value, form) => errorMessage | "" }
 * Returns true when all fields are valid; shows messages in
 * the <small class="field-error" data-for="fieldId"> elements.
 */
function validateForm(form, rules) {
  let ok = true;
  for (const [id, rule] of Object.entries(rules)) {
    const input = form.querySelector("#" + id);
    const msg = rule(input.type === "checkbox" ? input.checked : input.value.trim(), form);
    const slot = form.querySelector(`.field-error[data-for="${id}"]`);
    input.classList.toggle("invalid", !!msg);
    input.setAttribute("aria-invalid", !!msg);
    if (slot) slot.textContent = msg || "";
    if (msg && ok) { input.focus(); ok = false; }
  }
  return ok;
}
const isEmail = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);

/* ---------- Boot ---------- */
document.addEventListener("DOMContentLoaded", () => {
  renderHeader();
  renderFooter();
});
document.addEventListener("store:change", updateCartBadge);
/* keep badge in sync across browser tabs */
window.addEventListener("storage", updateCartBadge);