/* product.js — product detail page: product.html?id=3
   Layout: image gallery | details + add to cart, then reviews and related items. */

/* Demo reviews (replace with an API call when a backend exists) */
const REVIEW_POOL = [
  { name: "Lakshmi R.", stars: 5, title: "Fresh and full of flavour", text: "Arrived well packed and clearly fresh. You can taste the difference compared to supermarket stock." },
  { name: "Rahul P.", stars: 4, title: "Good quality, will reorder", text: "Quality is very good. Delivery came in the morning slot as promised. Slightly pricey but worth it." },
  { name: "Sneha D.", stars: 5, title: "My family loves it", text: "We switched completely to Greenroot for this. Consistent quality every single time." },
  { name: "Imran K.", stars: 4, title: "Genuinely organic", text: "Nice to see the origin farm listed. Packaging was compostable which is a big plus." },
  { name: "Divya N.", stars: 5, title: "Best I have bought online", text: "Excellent product, natural aroma and taste. Customer support was quick to answer my question too." },
  { name: "Vikram S.", stars: 3, title: "Good but small pack", text: "Product is good, but I wish there was a bigger pack size available for families." }
];

/** Plausible star distribution (percentages) from an average rating */
function histogram(avg) {
  const five = Math.round(Math.min(90, Math.max(30, (avg - 3.2) * 48)));
  const four = Math.round((100 - five) * 0.55);
  const three = Math.round((100 - five - four) * 0.5);
  const two = Math.round((100 - five - four - three) * 0.45);
  return [five, four, three, two, Math.max(0, 100 - five - four - three - two)];
}

document.addEventListener("DOMContentLoaded", () => {
  const root = $("#product-root");
  const p = Products.byId(getParam("id"));

  if (!p) {
    root.innerHTML = `
      <div class="rounded-2xl bg-surface px-6 py-16 text-center">
        <h1 class="text-2xl">This product isn't available</h1>
        <p class="mt-1 text-muted">It may be out of season. Browse what's in stock instead.</p>
        <a href="shop.html" class="btn btn-primary mt-5">Browse products</a>
      </div>`;
    return;
  }

  document.title = `${p.name} — Greenroot Organics`;
  const catName = Products.categoryName(p.category);
  const pct = discountPct(p);
  const liked = Wishlist.has(p.id);
  const maxQty = Math.min(p.stock, 10);

  const big = "w-full rounded-2xl text-[clamp(110px,16vw,200px)]";
  const info = "thumb w-full content-center justify-items-center gap-4 rounded-2xl p-8 text-center text-lg";
  const bigIcon = (svg) => `<span class="grid size-20 place-items-center rounded-2xl bg-card text-primary shadow-sm">${svg.replace("size-5", "size-10")}</span>`;
  const gallery = [
    { label: "Product", html: thumb(p, big), mini: thumb(p, "text-2xl") },
    { label: "Close-up", html: thumb({ ...p, emoji: `<span class="text-[1.4em]">${p.emoji}</span>` }, big), mini: thumb({ ...p, emoji: `<span class="text-[1.4em]">${p.emoji}</span>` }, "text-2xl") },
    { label: "Certification", html: `<span class="${info}" style="--bg:var(--primary-soft)">${bigIcon(ICONS.leaf)}<span><b>Certified organic</b><br><span class="text-muted">NPOP / PGS-India</span></span></span>`, mini: `<span class="thumb text-primary" style="--bg:var(--primary-soft)">${ICONS.leaf}</span>` },
    { label: "Origin farm", html: `<span class="${info}" style="--bg:var(--secondary-soft)">${bigIcon(ICONS.pin)}<span><b>Grown in</b><br><span class="text-muted">${escapeHtml(p.origin)}</span></span></span>`, mini: `<span class="thumb text-secondary-dark" style="--bg:var(--secondary-soft)">${ICONS.pin}</span>` }
  ];

  const hist = histogram(p.rating);
  const start = p.id % REVIEW_POOL.length;
  const reviews = [0, 1, 2].map((i) => REVIEW_POOL[(start + i) % REVIEW_POOL.length]);
  const row = "flex justify-between gap-4 border-b border-line py-3 last:border-0";

  root.innerHTML = `
    <nav class="text-sm text-muted" aria-label="Breadcrumb">
      <a class="text-muted hover:text-ink" href="shop.html">Shop</a> /
      <a class="text-muted hover:text-ink" href="shop.html?category=${p.category}">${escapeHtml(catName)}</a> /
      <span class="text-ink">${escapeHtml(p.name)}</span>
    </nav>

    <div class="mt-6 grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
      <!-- Gallery -->
      <div class="lg:sticky lg:top-24">
        <div id="main-img">${gallery[0].html}</div>
        <div class="mt-4 grid grid-cols-4 gap-3" id="pdp-thumbs" role="tablist" aria-label="Product images">
          ${gallery.map((g, i) => `
            <button type="button" role="tab" class="cursor-pointer overflow-hidden rounded-xl ring-2 ring-transparent ring-offset-2 aria-selected:ring-primary" data-img="${i}" aria-selected="${i === 0}" aria-label="${g.label}">
              ${g.mini}
            </button>`).join("")}
        </div>
      </div>

      <!-- Details -->
      <div>
        <div class="flex flex-wrap gap-2">
          <a href="shop.html?category=${p.category}" class="badge bg-surface text-muted hover:text-ink">${escapeHtml(catName)}</a>
          ${pct ? `<span class="badge badge-sale">${pct}% off</span>` : p.badge === "new" ? `<span class="badge badge-new">New</span>` : ""}
        </div>
        <h1 class="mt-3 text-[clamp(28px,3.4vw,40px)] leading-tight">${escapeHtml(p.name)}</h1>
        <a href="#reviews" class="mt-2 inline-flex items-center gap-2 text-[15px] text-muted hover:text-ink">${starsHtml(p.rating)} ${p.rating} (${p.reviews.toLocaleString("en-IN")} reviews)</a>

        <div class="mt-6 flex items-baseline gap-3">
          <span class="text-3xl font-bold">${formatPrice(p.price)}</span>
          ${p.oldPrice ? `<s class="text-lg text-muted">${formatPrice(p.oldPrice)}</s>` : ""}
          <span class="text-muted">for ${escapeHtml(p.unit)}</span>
        </div>
        <p class="mt-1 text-sm text-muted">Inclusive of all taxes</p>

        <p class="mt-6 max-w-[60ch] text-[17px] leading-7">${escapeHtml(p.description)}</p>

        ${p.stock === 0
          ? `<p class="mt-6 font-semibold text-danger">Out of stock</p>`
          : p.stock <= 10
            ? `<p class="mt-6 font-semibold text-danger">Only ${p.stock} left in stock</p>`
            : `<p class="mt-6 font-semibold text-primary">In stock</p>`}

        <div class="mt-4 flex flex-wrap items-center gap-3">
          ${p.stock ? `
          <div class="qty h-12">
            <button type="button" class="size-12" id="qty-dec" aria-label="Decrease quantity" disabled>−</button>
            <input type="number" id="qty" value="1" min="1" max="${maxQty}" aria-label="Quantity">
            <button type="button" class="size-12" id="qty-inc" aria-label="Increase quantity" ${maxQty <= 1 ? "disabled" : ""}>+</button>
          </div>` : ""}
          <button class="btn btn-primary btn-lg flex-1 sm:flex-none" id="add-btn" ${p.stock === 0 ? "disabled" : ""}>Add to cart</button>
          <button class="btn btn-outline btn-lg group/wish aria-pressed:text-danger" data-wishlist="${p.id}" aria-pressed="${liked}">${ICONS.heart}<span data-wish-label>${liked ? "Saved" : "Save"}</span></button>
        </div>
        ${p.stock ? `<button class="link-btn mt-3" id="buy-btn">Buy now and go to checkout</button>` : ""}

        <ul class="mt-8 grid gap-4 rounded-2xl border border-line bg-card p-5 text-[15px]">
          <li class="flex items-center gap-3"><span class="icon-tile">${ICONS.truck}</span><span>Order by 11 PM for delivery <b>${deliveryDay(1)}</b>. Free over ${formatPrice(SHIPPING.freeAbove)}.</span></li>
          <li class="flex items-center gap-3"><span class="icon-tile">${ICONS.refresh}</span><span>Not happy? Get a refund or replacement within 24 hours.</span></li>
          <li class="flex items-center gap-3"><span class="icon-tile">${ICONS.shield}</span><span>Secure payment by UPI, card, net banking or cash on delivery.</span></li>
        </ul>

        <h2 class="mt-10 text-lg">Product details</h2>
        <dl class="mt-2 text-[15px]">
          <div class="${row}"><dt class="text-muted">Pack size</dt><dd>${escapeHtml(p.unit)}</dd></div>
          <div class="${row}"><dt class="text-muted">Origin</dt><dd class="text-right">${escapeHtml(p.origin)}</dd></div>
          <div class="${row}"><dt class="text-muted">Certification</dt><dd>NPOP / PGS-India organic</dd></div>
          <div class="${row}"><dt class="text-muted">Packaging</dt><dd>Compostable, plastic-free</dd></div>
          <div class="${row}"><dt class="text-muted">Item code</dt><dd>GR-${String(p.id).padStart(5, "0")}</dd></div>
        </dl>
      </div>
    </div>

    <section class="mt-20 grid gap-10 border-t border-line pt-12 md:grid-cols-[280px_minmax(0,1fr)] md:gap-16" id="reviews" aria-labelledby="reviews-title">
      <div>
        <h2 id="reviews-title" class="text-2xl">Reviews</h2>
        <div class="mt-3 flex items-center gap-3"><span class="text-4xl font-bold">${p.rating}</span><div>${starsHtml(p.rating)}<p class="text-sm text-muted">${p.reviews.toLocaleString("en-IN")} reviews</p></div></div>
        <div class="mt-5 grid gap-2">
          ${hist.map((v, i) => `
            <div class="grid grid-cols-[16px_1fr_36px] items-center gap-3 text-sm text-muted">
              <span>${5 - i}</span>
              <span class="h-2 overflow-hidden rounded-full bg-surface" role="img" aria-label="${v}% of reviews have ${5 - i} stars"><span class="block h-full rounded-full bg-secondary" style="width:${v}%"></span></span>
              <span class="text-right">${v}%</span>
            </div>`).join("")}
        </div>
      </div>
      <div class="divide-y divide-line">
        ${reviews.map((r) => `
          <article class="py-6 first:pt-0">
            ${starsHtml(r.stars)}
            <h3 class="mt-2 text-base">${escapeHtml(r.title)}</h3>
            <p class="mt-1 text-muted">${escapeHtml(r.text)}</p>
            <p class="mt-3 text-sm text-muted">${escapeHtml(r.name)}, verified buyer</p>
          </article>`).join("")}
      </div>
    </section>`;

  /* Gallery */
  const thumbs = $("#pdp-thumbs");
  thumbs.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-img]");
    if (!btn) return;
    $("#main-img").innerHTML = gallery[Number(btn.dataset.img)].html;
    $$("[data-img]", thumbs).forEach((b) => b.setAttribute("aria-selected", b === btn));
  });

  /* Quantity stepper */
  const qty = $("#qty");
  if (qty) {
    const setQty = (n) => {
      const v = Math.min(maxQty, Math.max(1, Math.floor(n) || 1));
      qty.value = v;
      $("#qty-dec").disabled = v <= 1;
      $("#qty-inc").disabled = v >= maxQty;
    };
    $("#qty-dec").addEventListener("click", () => setQty(Number(qty.value) - 1));
    $("#qty-inc").addEventListener("click", () => setQty(Number(qty.value) + 1));
    qty.addEventListener("change", () => setQty(Number(qty.value)));
  }

  /* Cart actions */
  function add() {
    const n = Number(qty?.value) || 1;
    if (Cart.add(p.id, n)) { toast(`${n} × ${p.name} added to cart`); return true; }
    toast(`You already have the maximum available (${p.stock}) in your cart`, "error");
    return false;
  }
  $("#add-btn").addEventListener("click", add);
  $("#buy-btn")?.addEventListener("click", () => {
    add();
    location.href = "checkout.html";
  });

  /* Related products */
  const related = [
    ...Products.byCategory(p.category).filter((x) => x.id !== p.id),
    ...PRODUCTS.filter((x) => x.category !== p.category && x.featured)
  ].slice(0, 4);
  if (related.length) {
    $("#related-grid").innerHTML = related.map(productCard).join("");
    $("#related-section").hidden = false;
  }
});
