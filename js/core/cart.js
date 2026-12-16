/* The bag: a glass panel that holds finished products and scrap lots together. */
window.KW = window.KW || {};

document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, esc = KW.esc, money = KW.money;

  document.body.insertAdjacentHTML("beforeend",
    '<dialog class="drawer glass glass--solid" id="cart" aria-labelledby="cart-title">' +
      '<div class="drawer__head"><h2 id="cart-title">Your bag</h2><button class="icon-btn" type="button" data-close>' + KW.icon("close") + '<span class="sr">Close</span></button></div>' +
      '<div class="drawer__body" id="cart-body"></div>' +
      '<div class="drawer__foot" id="cart-foot"></div>' +
    "</dialog>");
  var dlg = $("#cart");

  /* Turn stored lines into something with a name, picture and price. Drops lines whose item is gone. */
  function lines() {
    return KW.store.cart().map(function (l) {
      if (l.type === "product") {
        var p = KW.productById(l.id);
        return p && { key: l.key, qty: l.qty, name: p.name, sub: money(p.price) + " each", total: p.price * l.qty, img: "assets/products/" + p.id + ".webp", steps: true };
      }
      /* sample lots are not for sale, so drop any that were added before */
      var lot = !KW.sampleLots.some(function (x) { return x.id === l.id; }) && KW.store.lots().find(function (x) { return x.id === l.id; });
      return lot && { key: l.key, qty: 1, name: lot.title, sub: lot.kg + " kg at " + money(lot.priceKg) + " per kg", total: lot.priceKg * lot.kg, lot: lot };
    }).filter(Boolean);
  }

  function summary(ls) {
    return "Hello Kala Weave, I would like to order:\n\n" + ls.map(function (l) {
      return "- " + l.name + (l.steps ? " x " + l.qty : " (" + l.sub + ")") + ": " + money(l.total);
    }).join("\n") + "\n\nTotal: " + money(ls.reduce(function (s, l) { return s + l.total; }, 0)) + "\n\nMy name: \nDelivery address: ";
  }

  function render() {
    var ls = lines(), n = ls.reduce(function (s, l) { return s + l.qty; }, 0), badge = $("#cart-count");
    badge.hidden = !n; badge.textContent = n;
    $("#cart-label").textContent = n ? "Bag, " + n + (n === 1 ? " item" : " items") : "Bag, empty";

    if (!ls.length) {
      $("#cart-body").innerHTML = '<div class="empty"><p>Your bag is empty.</p><a class="btn" href="shop.html">Shop products</a><a class="btn btn--quiet" href="marketplace.html">Browse scraps</a></div>';
      $("#cart-foot").innerHTML = "";
      return;
    }
    $("#cart-body").innerHTML = ls.map(function (l) {
      var pic = l.img ? '<img src="' + l.img + '" alt="">' : '<canvas data-lot="' + esc(l.lot.id) + '"></canvas>';
      var qty = l.steps
        ? '<div class="stepper"><button type="button" data-step="-1" data-key="' + esc(l.key) + '" aria-label="One fewer ' + esc(l.name) + '">' + KW.icon("minus") + "</button><span>" + l.qty + '</span><button type="button" data-step="1" data-key="' + esc(l.key) + '" aria-label="One more ' + esc(l.name) + '">' + KW.icon("plus") + "</button></div>"
        : '<button class="link" type="button" data-remove="' + esc(l.key) + '">Remove</button>';
      return '<div class="line"><div class="line__pic">' + pic + '</div><div><p class="line__name">' + esc(l.name) + '</p><p class="muted">' + esc(l.sub) + "</p>" + qty + '</div><p class="line__total">' + money(l.total) + "</p></div>";
    }).join("");

    $("#cart-foot").innerHTML = '<p class="drawer__total"><span>Total</span><strong>' + money(ls.reduce(function (s, l) { return s + l.total; }, 0)) + "</strong></p>" +
      (KW.config.whatsapp
        ? '<a class="btn btn--wide" target="_blank" rel="noopener" href="' + KW.whatsapp(summary(ls)) + '">Order on WhatsApp</a><p class="fine">WhatsApp opens with your order filled in. Add your name and address, then press send. We confirm delivery and payment in the chat.</p>'
        : '<button class="btn btn--wide" type="button" id="cart-copy">Copy order details</button><p class="fine">Online payment is not set up yet. Copy your order and send it to us.</p>');

    KW.$$("canvas[data-lot]", dlg).forEach(function (c) {
      var lot = ls.find(function (l) { return l.lot && l.lot.id === c.dataset.lot; }).lot;
      if (dlg.open) KW.lotPicture(c, lot);
    });
  }

  dlg.addEventListener("click", function (e) {
    var t = e.target;
    if (t === dlg || t.closest("[data-close]")) return dlg.close();
    var s = t.closest("[data-step]"), r = t.closest("[data-remove]");
    if (s) {
      var key = s.dataset.key, dir = s.dataset.step, line = KW.store.cart().find(function (l) { return l.key === key; });
      KW.store.setQty(key, line.qty + Number(dir));
      var again = KW.$$("[data-step]", dlg).find(function (b) { return b.dataset.key === key && b.dataset.step === dir; });
      (again || $("[data-close]", dlg)).focus();
    }
    if (r) { KW.store.setQty(r.dataset.remove, 0); $("[data-close]", dlg).focus(); }
    if (t.closest("#cart-copy")) KW.copy(summary(lines())).then(function () { t.textContent = "Copied"; }, function () { t.textContent = "Could not copy, please try again"; });
  });

  $("#cart-open").addEventListener("click", function () { dlg.showModal(); render(); });
  document.addEventListener("kw:cart", render);

  /* Any element with data-add-product or data-add-lot adds to the bag. */
  document.addEventListener("click", function (e) {
    var p = e.target.closest("[data-add-product]"), l = e.target.closest("[data-add-lot]");
    if (p) { KW.store.add("product", p.dataset.addProduct); KW.toast(KW.productById(p.dataset.addProduct).name + " added to your bag"); }
    if (l) { KW.store.add("lot", l.dataset.addLot); KW.toast("Scrap lot added to your bag"); }
  });
  render();
});

/* A listing's picture: the seller's photo if there is one, otherwise drawn cloth. */
KW.lotPicture = function (canvas, lot) {
  var f = KW.fabrics[lot.fabric], seed = 0;
  for (var i = 0; i < lot.id.length; i++) seed = (seed * 31 + lot.id.charCodeAt(i)) % 97;
  KW.fabric.pile(canvas, { pattern: lot.pattern || f.pattern, colour: lot.colour || f.colour, accent: lot.accent || f.accent, size: lot.size, seed: seed + 1 });
};
