/* auth.js — shared by login.html and register.html.
   Supports ?next=checkout.html to return the user after sign-in. */
document.addEventListener("DOMContentLoaded", () => {
  // Only allow same-site relative redirects (avoid open-redirects like ?next=https://evil.com)
  const rawNext = getParam("next") || "/customers/account/";
  const next = /^[a-z0-9-]+\.html$/i.test(rawNext) ? rawNext : "/customers/account/";

  if (Auth.current()) {
    location.replace(next);
    return;
  }

  const errorBox = $("#form-error");
  const showError = (msg) => { errorBox.textContent = msg; errorBox.hidden = !msg; };

  /* ----- Login ----- */
  const loginForm = $("#login-form");
  if (loginForm) {
    $("#register-link").href = `/accounts/register/?next=${encodeURIComponent(next)}`;
    loginForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showError("");
      const ok = validateForm(loginForm, {
        email: (v) => (isEmail(v) ? "" : "Enter a valid email address."),
        password: (v) => (v ? "" : "Password is required.")
      });
      if (!ok) return;
      const res = Auth.login($("#email").value, $("#password").value);
      if (!res.ok) return showError(res.error);
      location.href = next;
    });
  }

  /* ----- Register ----- */
  const regForm = $("#register-form");
  if (regForm) {
    regForm.addEventListener("submit", (e) => {
      e.preventDefault();
      showError("");
      const ok = validateForm(regForm, {
        name: (v) => (v.length < 2 ? "Please enter your name." : ""),
        email: (v) => (isEmail(v) ? "" : "Enter a valid email address."),
        password: (v) => (v.length >= 8 && /\d/.test(v) ? "" : "Use at least 8 characters including a number."),
        confirm: (v) => (v === $("#password").value ? "" : "Passwords do not match."),
        terms: (checked) => (checked ? "" : "Please accept the terms to continue.")
      });
      if (!ok) return;
      const res = Auth.register({
        name: $("#name").value,
        email: $("#email").value,
        password: $("#password").value
      });
      if (!res.ok) return showError(res.error);
      location.href = next;
    });
  }
});
