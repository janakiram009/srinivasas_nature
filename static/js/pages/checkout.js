/* checkout.js — validates the form, creates an order, clears the cart */
document.addEventListener("DOMContentLoaded", () => {
  const lines = Cart.detailed();
  if (!lines.length) {
    location.replace("cart.html");
    return;
  }

  /* Summary */
  const t = Cart.totals();
  $("#mini-items").innerHTML = lines.map(({ product: p, qty }) => `
    <li class="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 py-3 text-[15px]">
      ${thumb(p, "rounded-xl text-2xl")}
      <div class="min-w-0"><div class="truncate font-semibold">${escapeHtml(p.name)}</div><div class="text-sm text-muted">${qty} × ${escapeHtml(p.unit)}</div></div>
      <span class="font-semibold">${formatPrice(p.price * qty)}</span>
    </li>`).join("");
  $("#summary").innerHTML = summaryHtml(t);
  $("#place-order").textContent = `Place order, ${formatPrice(t.total)}`;

  const arrive = () => { $("#arrive-date").textContent = `${deliveryDay(1)}, ${$("#slot").value.replace("Tomorrow, ", "")}`; };
  $("#slot").addEventListener("change", arrive);
  arrive();

  /* Prefill from session */
  const form = $("#checkout-form");
  const user = Auth.current();
  if (user) {
    $("#name").value = user.name;
    $("#email").value = user.email;
  } else {
    $("#login-hint").hidden = false;
  }

  const rules = {
    name: (v) => (v.length < 2 ? "Enter your full name." : ""),
    // Indian mobile: optional +91, then 10 digits starting 6–9
    phone: (v) => (/^(\+?91)?[6-9]\d{9}$/.test(v.replace(/[\s-]/g, "")) ? "" : "Enter a 10-digit mobile number."),
    email: (v) => (isEmail(v) ? "" : "Enter a valid email address."),
    address: (v) => (v.length < 8 ? "Enter your full address." : ""),
    city: (v) => (v ? "" : "Enter your city."),
    pincode: (v) => (/^\d{6}$/.test(v) ? "" : "PIN code must be 6 digits.")
  };

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!validateForm(form, rules)) return;

    const btn = $("#place-order");
    btn.disabled = true;
    btn.textContent = "Placing order…";

    const totals = Cart.totals();
    const order = Orders.create({
      email: $("#email").value.trim().toLowerCase(),
      name: $("#name").value.trim(),
      phone: $("#phone").value.trim(),
      address: `${$("#address").value.trim()}, ${$("#city").value.trim()} – ${$("#pincode").value.trim()}`,
      slot: $("#slot").value,
      payment: form.payment.value,
      items: lines.map(({ product: p, qty }) => ({ id: p.id, name: p.name, emoji: p.emoji, price: p.price, qty })),
      ...totals,
      coupon: totals.coupon ? totals.coupon.code : null
    });

    // Simulate a network round-trip, then go to confirmation
    setTimeout(() => {
      Cart.clear();
      location.href = `order-success.html?id=${encodeURIComponent(order.id)}`;
    }, 600);
  });
});
