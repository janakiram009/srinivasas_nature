/* order-success.js — confirmation screen: order-success.html?id=GR12345678 */
document.addEventListener("DOMContentLoaded", () => {
  const root = $("#success-root");
  const order = Orders.byId(getParam("id"));
  if (!order) {
    root.innerHTML = `
      <div class="rounded-3xl bg-surface px-6 py-16 text-center">
        <h1 class="text-2xl">We couldn't find that order</h1>
        <p class="mt-1 text-muted">Check the link, or see all your orders in your account.</p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <a class="btn btn-primary" href="account.html#orders">View your orders</a>
          <a class="btn btn-outline" href="shop.html">Browse products</a>
        </div>
      </div>`;
    return;
  }

  const totals = { ...order, coupon: order.coupon ? { code: order.coupon } : null };
  const placed = new Date(order.date);
  const arrive = new Date(placed);
  arrive.setDate(arrive.getDate() + 1);
  const arriveText = arrive.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });
  const slotTime = order.slot.replace(/^Tomorrow,\s*/, "");
  const suggestions = PRODUCTS.filter((p) => p.featured && !order.items.some((i) => i.id === p.id)).slice(0, 4);
  const dt = "text-sm text-muted";

  root.innerHTML = `
    <div class="mx-auto max-w-2xl">
      <div class="text-center">
        <span class="mx-auto grid size-14 place-items-center rounded-full bg-primary text-2xl text-white" aria-hidden="true">✓</span>
        <h1 class="mt-5 text-3xl">Thank you, ${escapeHtml(order.name.split(" ")[0])}. Your order is placed.</h1>
        <p class="mt-2 text-muted">We've sent a confirmation to <b class="text-ink">${escapeHtml(order.email)}</b>.</p>
      </div>

      <div class="mt-10 rounded-3xl border border-line p-6 sm:p-8">
        <div class="flex flex-wrap justify-between gap-4 rounded-2xl bg-primary-soft p-4">
          <div><div class="${dt}">Arriving</div><div class="font-semibold">${escapeHtml(arriveText)}, ${escapeHtml(slotTime)}</div></div>
          <div class="sm:text-right"><div class="${dt}">Order number</div><div class="font-semibold">${escapeHtml(order.id)}</div></div>
        </div>

        <ul class="mt-4 divide-y divide-line">
          ${order.items.map((i) => {
            const p = Products.byId(i.id) || { bg: "", emoji: i.emoji };
            return `
              <li class="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 py-3">
                ${thumb(p, "rounded-xl text-2xl")}
                <div><div class="font-semibold">${escapeHtml(i.name)}</div><div class="text-sm text-muted">Quantity ${i.qty}</div></div>
                <span class="font-semibold">${formatPrice(i.price * i.qty)}</span>
              </li>`;
          }).join("")}
        </ul>
        <div class="mt-2 border-t border-line pt-4">${summaryHtml(totals, { hint: false })}</div>

        <dl class="mt-6 grid gap-4 border-t border-line pt-6 sm:grid-cols-3">
          <div><dt class="${dt}">Delivering to</dt><dd class="mt-0.5">${escapeHtml(order.address)}</dd></div>
          <div><dt class="${dt}">Payment</dt><dd class="mt-0.5">${escapeHtml(order.payment)}</dd></div>
          <div><dt class="${dt}">Contact</dt><dd class="mt-0.5">${escapeHtml(order.phone)}</dd></div>
        </dl>
      </div>

      <div class="mt-8 flex flex-wrap justify-center gap-3">
        <a href="shop.html" class="btn btn-primary">Continue shopping</a>
        <a href="account.html#orders" class="btn btn-outline">View your orders</a>
      </div>
    </div>

    ${suggestions.length ? `
    <section class="mt-20" aria-labelledby="sugg-title">
      <h2 id="sugg-title" class="mb-6 text-xl">Add these next time</h2>
      <div class="${GRID}">${suggestions.map(productCard).join("")}</div>
    </section>` : ""}`;
});
