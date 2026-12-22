/* account.js — protected page: orders, wishlist, profile */
document.addEventListener("DOMContentLoaded", () => {
  const user = Auth.current();
  if (!user) {
    location.replace("login.html?next=account.html");
    return;
  }

  $("#greeting").textContent = `Hi, ${user.name.split(" ")[0]}`;
  $("#account-email").textContent = user.email;
  const panel = $("#tab-panel");
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" });
  const empty = (title, body, cta) => `
    <div class="rounded-3xl bg-surface px-6 py-16 text-center">
      <h2 class="text-xl">${title}</h2>
      <p class="mt-1 text-muted">${body}</p>
      ${cta}
    </div>`;
  const label = "text-sm text-muted";

  const tabs = {
    orders() {
      const orders = Orders.forUser(user.email);
      if (!orders.length) {
        return empty("No orders yet", "When you place an order, you can track it here.", `<a href="shop.html" class="btn btn-primary mt-5">Browse products</a>`);
      }
      return `<div class="grid gap-6">` + orders.map((o) => {
        const arrive = new Date(o.date);
        arrive.setDate(arrive.getDate() + 1);
        return `
        <article class="overflow-hidden rounded-2xl border border-line">
          <div class="flex flex-wrap items-center gap-x-8 gap-y-3 bg-surface px-5 py-4 text-[15px]">
            <div><div class="${label}">Order</div>${escapeHtml(o.id)}</div>
            <div><div class="${label}">Placed</div>${fmtDate(o.date)}</div>
            <div><div class="${label}">Total</div>${formatPrice(o.total)}</div>
            <span class="badge badge-new sm:ml-auto">${o.status === "Processing" ? `Arriving ${arrive.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" })}` : escapeHtml(o.status)}</span>
          </div>
          <ul class="divide-y divide-line px-5">
            ${o.items.map((i) => {
              const p = Products.byId(i.id);
              return `
                <li class="grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 py-4">
                  ${thumb(p || { bg: "", emoji: i.emoji }, "rounded-xl text-3xl")}
                  <div class="min-w-0">
                    <a href="product.html?id=${i.id}" class="font-semibold text-ink hover:text-primary">${escapeHtml(i.name)}</a>
                    <div class="text-sm text-muted">${i.qty} × ${formatPrice(i.price)}</div>
                  </div>
                  ${p ? `<button class="btn btn-outline btn-sm" data-add-to-cart="${i.id}">Buy again</button>` : ""}
                </li>`;
            }).join("")}
          </ul>
          <div class="border-t border-line px-5 py-3 text-right"><a href="order-success.html?id=${encodeURIComponent(o.id)}" class="text-sm font-semibold">View order details</a></div>
        </article>`;
      }).join("") + `</div>`;
    },

    wishlist() {
      const items = Wishlist.ids().map(Products.byId).filter(Boolean);
      if (!items.length) {
        return empty("Your wishlist is empty", "Tap the heart on any product to save it here.", `<a href="shop.html" class="btn btn-primary mt-5">Browse products</a>`);
      }
      return `<div class="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3">${items.map(productCard).join("")}</div>`;
    },

    profile() {
      const row = "flex flex-wrap justify-between gap-2 border-b border-line py-4 last:border-0";
      return `
        <dl class="max-w-xl text-[15px]">
          <div class="${row}"><dt class="text-muted">Name</dt><dd>${escapeHtml(user.name)}</dd></div>
          <div class="${row}"><dt class="text-muted">Email</dt><dd>${escapeHtml(user.email)}</dd></div>
          <div class="${row}"><dt class="text-muted">Password</dt><dd>••••••••</dd></div>
          <div class="${row}"><dt class="text-muted">Orders placed</dt><dd>${Orders.forUser(user.email).length}</dd></div>
        </dl>`;
    }
  };

  function show(name) {
    panel.innerHTML = tabs[name]();
    $$("#account-tabs [data-tab]").forEach((b) => b.setAttribute("aria-selected", b.dataset.tab === name));
    history.replaceState(null, "", "#" + name);
  }

  $("#account-tabs").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-tab]");
    if (btn) show(btn.dataset.tab);
  });

  /* Links like account.html#orders while already on this page */
  window.addEventListener("hashchange", () => {
    const name = location.hash.slice(1);
    if (tabs[name]) show(name);
  });

  /* Re-render wishlist when a heart is toggled from inside it */
  document.addEventListener("store:change", (e) => {
    if (e.detail.key === Wishlist.KEY && location.hash === "#wishlist") show("wishlist");
  });

  const initial = location.hash.slice(1);
  show(tabs[initial] ? initial : "orders");
});
