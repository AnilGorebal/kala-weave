/* Track your order: every order placed from this browser, with a delivery timeline.
   There is no shop back office, so each order moves on one step every config.trackingStepSeconds
   after it was placed, and the page updates itself while it is open. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, esc = KW.esc, money = KW.money, DAY = 864e5, STEP = (KW.config.trackingStepSeconds || 30) * 1000;

  /* after: days from the order when the step is expected */
  var STEPS = [
    { name: "Order placed", note: "We have your order.", after: 0 },
    { name: "Payment confirmed", note: "Your UPI payment has reached us.", after: 0 },
    { name: "Packed", note: "Checked and wrapped in leftover cloth, not plastic.", after: 1 },
    { name: "Shipped", note: "On its way with our delivery partner.", after: 2 },
    { name: "Delivered", note: "Delivered. We hope you love it.", after: 4 }
  ];

  function day(t) { return new Date(t).toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); }
  function when(t) { return new Date(t).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" }); }

  /* How many steps an order has reached, and when it reached step i. */
  function reachedOf(o) { return Math.min(STEPS.length, 1 + Math.floor((Date.now() - o.t) / STEP)); }
  function stepTime(o, i) { return o.t + i * STEP; }
  function kgOf(o) { return o.items.reduce(function (s, it) { return s + (it.kg || 0); }, 0); }

  function card(o) {
    var reached = reachedOf(o), done = reached === STEPS.length, now = STEPS[reached - 1];
    var timeline = STEPS.map(function (s, i) {
      var state = i < reached - 1 || done ? "is-done" : i === reached - 1 ? "is-now" : "";
      var time = i < reached ? when(stepTime(o, i)) : "Expected " + day(o.t + s.after * DAY);
      return '<li class="step ' + state + '"><span class="step__dot">' + (i < reached ? KW.icon("check") : "") + "</span>" +
        '<div class="step__text"><b>' + s.name + "</b><span>" + time + "</span>" + (i === reached - 1 ? '<span class="step__note">' + s.note + "</span>" : "") + "</div></li>";
    }).join("");
    var items = o.items.map(function (it) {
      var f = it.fabric && KW.fabrics[it.fabric];
      var pic = it.img ? '<img src="' + esc(it.img) + '" alt="" loading="lazy">' : '<i style="background-image:' + (f ? KW.fabric.css(f.pattern, f.colour, f.accent) : "none") + '"></i>';
      return '<li><span class="item__pic">' + pic + "</span><span>" + esc(it.name) + (it.qty > 1 ? " x " + it.qty : "") + "</span><b>" + money(it.total) + "</b></li>";
    }).join("");
    var ask = KW.config.whatsapp ? '<a class="link" target="_blank" rel="noopener" href="' + KW.whatsapp("Hello Kala Weave, where is my order " + o.ref + "?") + '">Ask about this order</a>' : "";

    return '<article class="order" id="' + esc(o.ref) + '" tabindex="-1">' +
      '<header class="order__head"><div><h2 class="order__ref num">' + esc(o.ref) + '</h2><p class="muted">Placed ' + when(o.t) + ", " + money(o.total) + "</p></div>" +
      '<span class="order__status' + (done ? " is-done" : "") + '">' + now.name + "</span></header>" +
      '<p class="order__eta">' + (done ? "Delivered on " + day(stepTime(o, STEPS.length - 1)) : "Arriving by <b>" + day(o.t + STEPS[STEPS.length - 1].after * DAY) + "</b>") + "</p>" +
      '<ol class="track" aria-label="Delivery progress">' + timeline + "</ol>" +
      (kgOf(o) ? '<p class="order__impact">' + KW.icon("leaf") + "<span>This order kept <b>" + KW.weight(kgOf(o)) + " of cloth</b> out of landfill.</span></p>" : "") +
      '<ul class="items">' + items + "</ul>" +
      (ask ? '<footer class="order__foot">' + ask + "</footer>" : "") + "</article>";
  }

  /* Re-draws only when some order has moved on, and says which, so focus and scroll stay put. */
  var seen = {};
  function render() {
    var list = KW.store.orders();
    list.forEach(function (o) { seen[o.ref] = reachedOf(o); });
    $("#orders").innerHTML = list.length ? list.map(card).join("") :
      '<div class="orders-empty"><p class="h3">No orders yet</p><p class="muted">Orders you place from the bag show up here, with their delivery progress.</p><a class="btn" href="shop.html">Shop products</a></div>';
  }

  function find(ref, quiet) {
    ref = ref.trim().toUpperCase();
    if (!ref) return;
    if (!/^ORD-/.test(ref)) ref = "ORD-" + ref;
    var el = document.getElementById(ref);
    KW.$$(".order.is-found").forEach(function (x) { x.classList.remove("is-found"); });
    if (el) {
      el.classList.add("is-found"); el.scrollIntoView({ behavior: KW.reducedMotion() ? "auto" : "smooth", block: "start" }); el.focus({ preventScroll: true });
      $("#find-msg").textContent = quiet ? "" : "Found " + ref + ".";
    } else {
      $("#find-msg").textContent = "We could not find " + ref + ". Orders show here on the phone or computer they were placed from.";
    }
  }

  $("#find").addEventListener("submit", function (e) { e.preventDefault(); find($("#find-ref").value); });
  document.addEventListener("kw:orders", render);
  setInterval(function () {
    var moved = KW.store.orders().filter(function (o) { return seen[o.ref] !== reachedOf(o); });
    if (!moved.length) return;
    var found = (KW.$(".order.is-found") || {}).id;
    render();
    if (found) document.getElementById(found).classList.add("is-found");
    KW.toast(moved[0].ref + ": " + STEPS[reachedOf(moved[0]) - 1].name.toLowerCase());
  }, 1000);

  render();
  function fromHash() { if (location.hash.length > 1) { $("#find-ref").value = decodeURIComponent(location.hash.slice(1)); find(location.hash.slice(1), true); } }
  fromHash();
  window.addEventListener("hashchange", fromHash);
});
