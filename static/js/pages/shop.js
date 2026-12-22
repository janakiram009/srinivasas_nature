/* shop.js — product listing: category, price, rating, offer and stock filters,
   search and sorting. State is mirrored in the URL
   (?category=fruits&q=mango&sort=price-asc&price=100-250&rating=4&deals=1)
   so links are shareable. */
document.addEventListener("DOMContentLoaded", () => {
  const params = new URLSearchParams(location.search);
  const PRICE_RANGES = [
    { id: "any", label: "Any price", min: 0, max: Infinity },
    { id: "0-100", label: "Under ₹100", min: 0, max: 100 },
    { id: "100-250", label: "₹100 to ₹250", min: 100, max: 250 },
    { id: "250-500", label: "₹250 to ₹500", min: 250, max: 500 },
    { id: "500+", label: "Over ₹500", min: 500, max: Infinity }
  ];
  const DEFAULTS = { category: "all", q: "", sort: "featured", price: "any", minRating: 0, lowStockHidden: false, onSale: false };

  const state = {
    ...DEFAULTS,
    category: params.get("category") || "all",
    q: (params.get("q") || "").trim(),
    sort: params.get("sort") || "featured",
    price: PRICE_RANGES.some((r) => r.id === params.get("price")) ? params.get("price") : "any",
    minRating: Number(params.get("rating")) || 0,
    onSale: params.get("deals") === "1"
  };

  const els = {
    cats: $("#category-filter"),
    rating: $("#rating-filter"),
    price: $("#price-filter"),
    inStock: $("#instock-filter"),
    onSale: $("#sale-filter"),
    sort: $("#sort"),
    search: $("#shop-search"),
    grid: $("#product-grid"),
    count: $("#result-count"),
    empty: $("#no-results"),
    title: $("#shop-title"),
    crumb: $("#crumb")
  };

  els.sort.value = state.sort;
  els.onSale.checked = state.onSale;
  els.search.value = state.q;

  /* Filter option button; selected state styled via aria-pressed */
  const OPT = "flex w-full cursor-pointer items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-left text-[15px] text-muted hover:bg-surface hover:text-ink aria-pressed:bg-primary-soft aria-pressed:font-semibold aria-pressed:text-primary-dark";

  function renderFilters() {
    const all = [{ id: "all", name: "All products" }, ...CATEGORIES];
    els.cats.innerHTML = all.map((c) => {
      const n = c.id === "all" ? PRODUCTS.length : Products.byCategory(c.id).length;
      return `<li><button data-cat="${c.id}" class="${OPT}" aria-pressed="${state.category === c.id}">${escapeHtml(c.name)} <span class="text-[13px] font-normal text-muted">${n}</span></button></li>`;
    }).join("");

    els.price.innerHTML = PRICE_RANGES.map((r) =>
      `<li><button data-price="${r.id}" class="${OPT}" aria-pressed="${state.price === r.id}">${r.label}</button></li>`
    ).join("");

    els.rating.innerHTML = [0, 4, 3].map((r) =>
      `<li><button data-rating="${r}" class="${OPT} justify-start" aria-pressed="${state.minRating === r}">${r ? `${starsHtml(r)} ${r}+` : "Any rating"}</button></li>`
    ).join("");
  }

  function filtered() {
    const q = state.q.toLowerCase();
    const range = PRICE_RANGES.find((r) => r.id === state.price);
    const list = PRODUCTS.filter((p) =>
      (state.category === "all" || p.category === state.category) &&
      p.price >= range.min && p.price < range.max &&
      p.rating >= state.minRating &&
      (!state.lowStockHidden || p.stock > 10) &&
      (!state.onSale || p.oldPrice) &&
      (!q || p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q) ||
        Products.categoryName(p.category).toLowerCase().includes(q))
    );
    const sorters = {
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      rating: (a, b) => b.rating - a.rating,
      reviews: (a, b) => b.reviews - a.reviews,
      name: (a, b) => a.name.localeCompare(b.name),
      featured: (a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0)
    };
    return list.sort(sorters[state.sort] || sorters.featured);
  }

  function syncUrl() {
    const p = new URLSearchParams();
    if (state.category !== "all") p.set("category", state.category);
    if (state.q) p.set("q", state.q);
    if (state.sort !== "featured") p.set("sort", state.sort);
    if (state.price !== "any") p.set("price", state.price);
    if (state.minRating) p.set("rating", state.minRating);
    if (state.onSale) p.set("deals", "1");
    const qs = p.toString();
    history.replaceState(null, "", location.pathname + (qs ? "?" + qs : ""));
  }

  function render() {
    const list = filtered();
    const catTitle = state.category === "all" ? "All products" : Products.categoryName(state.category);
    const title = state.onSale && state.category === "all" ? "Offers" : catTitle;
    els.title.textContent = state.q ? `Results for “${state.q}”` : title;
    els.crumb.textContent = title;
    document.title = `${state.q ? state.q + " — " : ""}${title} — Greenroot Organics`;

    els.grid.innerHTML = list.map(productCard).join("");
    const n = list.length;
    els.count.textContent = `${n} product${n === 1 ? "" : "s"}`;
    els.empty.hidden = n > 0;

    renderFilters();
    syncUrl();
  }

  /* Events */
  $("#filters").addEventListener("click", (e) => {
    const cat = e.target.closest("[data-cat]");
    const rating = e.target.closest("[data-rating]");
    const price = e.target.closest("[data-price]");
    if (cat) state.category = cat.dataset.cat;
    else if (rating) state.minRating = Number(rating.dataset.rating);
    else if (price) state.price = price.dataset.price;
    else return;
    render();
  });
  els.inStock.addEventListener("change", () => { state.lowStockHidden = els.inStock.checked; render(); });
  els.onSale.addEventListener("change", () => { state.onSale = els.onSale.checked; render(); });
  els.sort.addEventListener("change", () => { state.sort = els.sort.value; render(); });

  /* Live search on this page */
  let searchTimer;
  els.search.addEventListener("input", () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => { state.q = els.search.value.trim(); render(); }, 200);
  });
  $("#shop-search-form").addEventListener("submit", (e) => {
    e.preventDefault();
    state.q = els.search.value.trim();
    render();
  });

  const reset = () => {
    Object.assign(state, DEFAULTS);
    els.sort.value = "featured";
    els.inStock.checked = false;
    els.onSale.checked = false;
    els.search.value = "";
    $$('input[name="q"]').forEach((i) => (i.value = ""));
    render();
  };
  $("#reset-filters").addEventListener("click", reset);
  $("#reset-filters-2").addEventListener("click", reset);

  /* Filters panel toggle on small screens */
  $("#filter-toggle").addEventListener("click", (e) => {
    const open = $("#filters").toggleAttribute("data-open");
    e.currentTarget.setAttribute("aria-expanded", open);
  });

  render();
});
