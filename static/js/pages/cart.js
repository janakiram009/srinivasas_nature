/* cart.js — cart lines, quantity, remove / save for later, coupon,
   free-delivery progress, order summary, saved items, suggestions */
document.addEventListener("DOMContentLoaded", () => {
  const root = $("#cart-root");

  function savedHtml(cartIds) {
    const saved = Wishlist.ids().map(Products.byId).filter((p) => p && !cartIds.includes(p.id));
    if (!saved.length) return "";
    return `
      <section class="mt-16" aria-labelledby="saved-title">
        <h2 id="saved-title" class="mb-6 text-xl">Saved for later (${saved.length})</h2>
        <div class="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          ${saved.map((p) => `
            <div class="flex flex-col">
              <a href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true">${thumb(p, "rounded-2xl text-6xl")}</a>
              <a href="product.html?id=${p.id}" class="mt-3 font-semibold text-ink hover:text-primary">${escapeHtml(p.name)}</a>
              <span class="text-sm text-muted">${formatPrice(p.price)} for ${escapeHtml(p.unit)}</span>
              <div class="mt-3 flex items-center gap-3">
                <button class="btn btn-outline btn-sm" data-move="${p.id}">Move to cart</button>
                <button class="link-btn text-muted" data-unsave="${p.id}">Remove</button>
              </div>
            </div>`).join("")}
        </div>
      </section>`;
  }

  function render() {
    const lines = Cart.detailed();
    const cartIds = lines.map((l) => l.product.id);

    if (!lines.length) {
      root.innerHTML = `
        <div class="rounded-3xl bg-surface px-6 py-16 text-center">
          <span class="mx-auto grid size-16 place-items-center rounded-full bg-card text-primary">${ICONS.basket}</span>
          <h1 class="mt-4 text-2xl">Your cart is empty</h1>
          <p class="mt-1 text-muted">Add fresh produce, dairy and pantry staples to get started.</p>
          <div class="mt-6 flex flex-wrap justify-center gap-3">
            <a href="shop.html" class="btn btn-primary">Browse products</a>
            ${Auth.current() ? "" : `<a href="/accounts/login/?next=cart.html" class="btn btn-outline">Sign in</a>`}
          </div>
        </div>
        ${savedHtml(cartIds)}`;
      return;
    }

    const t = Cart.totals();
    const count = Cart.count();
    const afterDiscount = t.subtotal - t.discount;
    const toFree = Math.max(0, SHIPPING.freeAbove - afterDiscount);
    const progress = Math.min(100, Math.round((afterDiscount / SHIPPING.freeAbove) * 100));
    const suggestions = PRODUCTS.filter((p) => !cartIds.includes(p.id) && p.featured).slice(0, 4);

    root.innerHTML = `
      <div class="flex flex-wrap items-baseline justify-between gap-4">
        <h1 class="text-3xl">Your cart <span class="font-normal text-muted">(${count} item${count === 1 ? "" : "s"})</span></h1>
        <button class="link-btn text-muted" id="clear-cart">Remove all</button>
      </div>

      <div class="mt-8 grid items-start gap-10 lg:grid-cols-[minmax(0,1fr)_360px]">
        <ul class="divide-y divide-line border-y border-line">
          ${lines.map(({ product: p, qty }) => `
            <li class="grid grid-cols-[80px_minmax(0,1fr)] gap-4 py-5 sm:grid-cols-[104px_minmax(0,1fr)_auto] sm:gap-6">
              <a href="product.html?id=${p.id}" tabindex="-1" aria-hidden="true">${thumb(p, "rounded-2xl text-4xl sm:text-5xl")}</a>
              <div class="min-w-0">
                <a href="product.html?id=${p.id}" class="text-[17px] font-semibold text-ink hover:text-primary">${escapeHtml(p.name)}</a>
                <p class="text-sm text-muted">${escapeHtml(p.unit)}, ${formatPrice(p.price)} each</p>
                ${p.stock <= 10 ? `<p class="text-sm text-danger">Only ${p.stock} left in stock</p>` : ""}
                <div class="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <div class="qty">
                    <button type="button" data-qty="${p.id}" data-step="-1" aria-label="Decrease ${escapeHtml(p.name)}" ${qty <= 1 ? "disabled" : ""}>−</button>
                    <input type="number" value="${qty}" min="1" max="${p.stock}" data-qty-input="${p.id}" aria-label="Quantity of ${escapeHtml(p.name)}">
                    <button type="button" data-qty="${p.id}" data-step="1" aria-label="Increase ${escapeHtml(p.name)}" ${qty >= p.stock ? "disabled" : ""}>+</button>
                  </div>
                  <button class="link-btn text-muted" data-save="${p.id}">Save for later</button>
                  <button class="link-btn text-muted" data-remove="${p.id}">Remove</button>
                </div>
                <p class="mt-2 font-bold sm:hidden">${formatPrice(p.price * qty)}</p>
              </div>
              <div class="hidden text-right sm:block">
                <p class="text-lg font-bold">${formatPrice(p.price * qty)}</p>
                ${p.oldPrice ? `<s class="text-sm text-muted">${formatPrice(p.oldPrice * qty)}</s>` : ""}
              </div>
            </li>`).join("")}
        </ul>

        <aside class="rounded-3xl bg-surface p-6 lg:sticky lg:top-24" aria-label="Order summary">
          <h2 class="text-lg">Order summary</h2>

          <div class="mt-4 text-sm">
            <div class="mb-2 h-2 overflow-hidden rounded-full bg-card" aria-hidden="true"><span class="block h-full rounded-full bg-primary transition-[width]" style="width:${progress}%"></span></div>
            ${toFree > 0
        ? `Add <b>${formatPrice(toFree)}</b> more for free delivery.`
        : `<span class="font-semibold text-primary">Your order gets free delivery.</span>`}
          </div>

          ${t.coupon
        ? `<div class="alert mt-5 items-center justify-between bg-card"><span>Code <b>${escapeHtml(t.coupon.code)}</b> applied (${escapeHtml(t.coupon.label)})</span><button class="link-btn" id="remove-coupon">Remove</button></div>`
        : `<form class="mt-5 flex gap-2" id="coupon-form">
                 <label for="coupon" class="sr-only">Promo code</label>
                 <input id="coupon" placeholder="Promo code" class="h-11 uppercase placeholder:normal-case">
                 <button class="btn btn-outline shrink-0" type="submit">Apply</button>
               </form>
               <p class="mt-1.5 text-[13px] text-muted">Try ORGANIC10 or FRESH50</p>`}

          <div class="mt-5 border-t border-line pt-4">${summaryHtml(t, { hint: false })}</div>
          <a href="checkout.html" class="btn btn-primary btn-lg mt-6 w-full">Go to checkout</a>
          <a href="shop.html" class="mt-3 block text-center text-sm font-semibold">Continue shopping</a>
        </aside>
      </div>

      ${savedHtml(cartIds)}

      ${suggestions.length ? `
      <section class="mt-16" aria-labelledby="sugg-title">
        <h2 id="sugg-title" class="mb-6 text-xl">Often bought together</h2>
        <div class="${GRID}">${suggestions.map(productCard).join("")}</div>
      </section>` : ""}`;
  }

  root.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) {
      const id = Number(step.dataset.qty);
      const line = Cart.items().find((i) => i.id === id);
      if (line) Cart.update(id, line.qty + Number(step.dataset.step));
      return;
    }
    const rm = e.target.closest("[data-remove]");
    if (rm) { Cart.remove(rm.dataset.remove); toast("Removed from cart"); return; }

    const save = e.target.closest("[data-save]");
    if (save) {
      if (!Wishlist.has(save.dataset.save)) Wishlist.toggle(save.dataset.save);
      Cart.remove(save.dataset.save);
      toast("Saved for later");
      return;
    }
    const move = e.target.closest("[data-move]");
    if (move) {
      if (Cart.add(move.dataset.move, 1)) {
        Wishlist.toggle(move.dataset.move);
        toast("Moved to cart");
      } else toast("Out of stock", "error");
      return;
    }
    const unsave = e.target.closest("[data-unsave]");
    if (unsave) { Wishlist.toggle(unsave.dataset.unsave); return; }

    if (e.target.id === "clear-cart") { Cart.clear(); return; }
    if (e.target.id === "remove-coupon") { Cart.removeCoupon(); return; }
  });

  root.addEventListener("change", (e) => {
    const input = e.target.closest("[data-qty-input]");
    if (input) Cart.update(Number(input.dataset.qtyInput), Math.floor(Number(input.value)) || 0);
  });

  root.addEventListener("submit", (e) => {
    if (e.target.id !== "coupon-form") return;
    e.preventDefault();
    if (Cart.applyCoupon($("#coupon").value)) toast("Promo code applied");
    else toast("That promo code isn't valid", "error");
  });

  /* Any cart / wishlist / coupon change (including "Add" from suggestions) re-renders */
  document.addEventListener("store:change", (e) => {
    if ([Cart.KEY, Wishlist.KEY, "gr_coupon"].includes(e.detail.key)) render();
  });

  render();
});
