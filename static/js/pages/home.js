/* home.js — today's harvest list, categories, popular and offer grids */
document.addEventListener("DOMContentLoaded", () => {
  /* ----- Today's harvest: fresh produce picked this morning ----- */
  $("#harvest-date").textContent = new Date().toLocaleDateString("en-IN", { day: "numeric", month: "long" });
  const harvest = PRODUCTS.filter((p) => ["fruits", "vegetables"].includes(p.category))
    .sort((a, b) => b.reviews - a.reviews)
    .slice(0, 5);
  $("#harvest-list").innerHTML = harvest.map((p) => `
    <li class="flex items-center gap-4 py-3">
      <a href="product.html?id=${p.id}" class="shrink-0" tabindex="-1" aria-hidden="true">${thumb(p, "size-12 rounded-lg text-2xl")}</a>
      <div class="min-w-0 flex-1">
        <a href="product.html?id=${p.id}" class="font-semibold text-ink hover:text-primary">${escapeHtml(p.name)}</a>
        <p class="truncate text-sm text-muted">${escapeHtml(p.origin)}</p>
      </div>
      <div class="text-right">
        <div class="font-bold">${formatPrice(p.price)}</div>
        <div class="text-[13px] text-muted">${escapeHtml(p.unit)}</div>
      </div>
      <button type="button" class="grid size-9 shrink-0 cursor-pointer place-items-center rounded-lg border border-line text-lg font-semibold text-primary hover:border-primary hover:bg-primary hover:text-white" data-add-to-cart="${p.id}" aria-label="Add ${escapeHtml(p.name)} to cart">+</button>
    </li>`).join("");

  /* ----- Categories ----- */
  $("#category-grid").innerHTML = CATEGORIES.map((c) => `
    <a href="shop.html?category=${c.id}" class="group flex flex-col items-center rounded-xl border border-line px-4 py-6 text-center text-ink transition-colors hover:border-primary hover:text-ink">
      <span class="grid size-16 place-items-center rounded-full bg-tile text-3xl" aria-hidden="true">${c.emoji}</span>
      <span class="mt-4 font-semibold group-hover:text-primary">${escapeHtml(c.name)}</span>
      <span class="text-sm text-muted">${Products.byCategory(c.id).length} products</span>
    </a>`).join("");

  /* ----- Product grids ----- */
  $("#featured-grid").innerHTML = Products.featured().slice(0, 8).map(productCard).join("");
  $("#deals-grid").innerHTML = PRODUCTS.filter((p) => p.oldPrice).slice(0, 4).map(productCard).join("");
});
