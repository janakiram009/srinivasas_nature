/* contact.js — validates the contact form (demo: nothing is sent) */
document.addEventListener("DOMContentLoaded", () => {
  const form = $("#contact-form");
  const success = $("#contact-success");

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    success.hidden = true;
    const ok = validateForm(form, {
      "c-name": (v) => (v.length < 2 ? "Please enter your name." : ""),
      "c-email": (v) => (isEmail(v) ? "" : "Enter a valid email address."),
      "c-topic": (v) => (v ? "" : "Please choose a topic."),
      "c-message": (v) => (v.length < 10 ? "Message should be at least 10 characters." : "")
    });
    if (!ok) return;

    // Production: await fetch("/api/contact", { method: "POST", body: JSON.stringify({...}) })
    form.reset();
    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "center" });
  });
});
