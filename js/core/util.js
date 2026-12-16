/* Small shared helpers. */
window.KW = window.KW || {};

KW.money = function (n) { return "₹" + Math.round(n).toLocaleString("en-IN"); };

/* A link that opens WhatsApp with a message typed in, or "" if no number is set in config.js. */
KW.whatsapp = function (text) {
  return KW.config.whatsapp ? "https://wa.me/" + KW.config.whatsapp + "?text=" + encodeURIComponent(text) : "";
};

/* Anything typed by a person goes through esc() before it becomes HTML. */
KW.esc = function (s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
    return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
  });
};

KW.$ = function (sel, root) { return (root || document).querySelector(sel); };
KW.$$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

KW.reducedMotion = function () { return window.matchMedia("(prefers-reduced-motion: reduce)").matches; };

KW.toast = function (text) {
  var t = KW.$("#kw-toast");
  if (!t) {
    t = document.createElement("div");
    t.id = "kw-toast"; t.className = "toast glass"; t.setAttribute("role", "status");
    document.body.appendChild(t);
  }
  t.textContent = text;
  t.classList.add("is-on");
  clearTimeout(KW._toast);
  KW._toast = setTimeout(function () { t.classList.remove("is-on"); }, 2600);
};

KW.copy = function (text) {
  function fallback() {
    var a = document.createElement("textarea");
    a.value = text; a.style.position = "fixed"; a.style.opacity = "0";
    (KW.$("dialog[open]") || document.body).appendChild(a); a.select();
    var ok = false;
    try { ok = document.execCommand("copy"); } catch (e) { /* handled below */ }
    a.remove();
    return ok ? Promise.resolve() : Promise.reject(new Error("copy failed"));
  }
  if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text).catch(fallback);
  return fallback();
};

/* Icons: one stroke weight, 24px grid. */
KW.icon = function (name) {
  var d = {
    bag: '<path d="M5 8h14l1 12H4L5 8Z"/><path d="M9 10V6a3 3 0 0 1 6 0v4"/>',
    menu: '<path d="M4 8h16M4 16h16"/>',
    close: '<path d="M6 6l12 12M18 6 6 18"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    minus: '<path d="M5 12h14"/>',
    pause: '<path d="M9 6v12M15 6v12"/>',
    play: '<path d="M8 5.5v13l10.5-6.5L8 5.5Z"/>',
    arrow: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    search: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
    pin: '<path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.500C5 14.800 12 21 12 21Z"/><circle cx="12" cy="9.500" r="2.500"/>',
    photo: '<rect x="4" y="5" width="16" height="14" rx="2"/><path d="m4 16 5-5 4 4 2-2 5 5"/>'
  }[name];
  return '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">' + d + "</svg>";
};
