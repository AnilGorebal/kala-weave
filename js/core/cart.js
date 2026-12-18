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
        return p && { key: l.key, qty: l.qty, name: p.name, sub: money(p.price) + " each", total: p.price * l.qty, img: "assets/products/" + p.id + ".webp", steps: true, kg: p.fabricKg * l.qty };
      }
      /* sample lots are not for sale, so drop any that were added before */
      var lot = !KW.sampleLots.some(function (x) { return x.id === l.id; }) && KW.store.lots().find(function (x) { return x.id === l.id; });
      return lot && { key: l.key, qty: 1, name: lot.title, sub: lot.kg + " kg at " + money(lot.priceKg) + " per kg", total: lot.priceKg * lot.kg, lot: lot, kg: lot.kg };
    }).filter(Boolean);
  }

  /* Rewards chosen in the bag. coupon undefined means the best one, "" means none.
     done holds what the last order won, shown until the bag is closed. */
  var pick = { coupon: undefined, points: false }, done = null, quote = null, ref = newRef();

  /* An order reference, in both the WhatsApp message and the UPI note, so a payment can be matched to its order. */
  function newRef() {
    var abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", out = "";
    for (var i = 0; i < 6; i++) out += abc[Math.floor(Math.random() * abc.length)];
    return "ORD-" + out;
  }

  /* After the order: pay by UPI, with an app button on phones and a QR code on computers. */
  function payBlock(total, orderRef) {
    var u = KW.upi(total, KW.config.brand + " " + orderRef);
    if (!u) return "";
    var how = u.device === "android"
      ? '<a class="btn btn--wide" href="' + esc(u.uri) + '">Pay ' + money(total) + " in a UPI app</a>"
      : u.device === "ios"
        ? '<div class="pay__apps">' + u.apps.map(function (a) { return '<a class="btn btn--small btn--quiet" href="' + esc(a[1]) + '">' + a[0] + "</a>"; }).join("") + "</div>"
        : '<div class="pay__qr">' + KW.qr.svg(u.uri, "QR code to pay " + money(total) + " to " + KW.config.upiName + " by UPI") + "</div><p class=\"fine\">Scan with GPay, PhonePe, Paytm or any UPI app.</p>";
    return '<div class="pay"><p class="pay__title">Pay <strong>' + money(total) + "</strong> by UPI</p>" + how +
      '<p class="pay__id"><span>UPI ID <b>' + esc(KW.config.upi) + '</b></span><button class="link" type="button" data-copy-upi>Copy</button></p>' +
      '<p class="fine">Order ref <b>' + esc(orderRef) + "</b>. After paying, send the payment screenshot in the WhatsApp chat. You can also pay when we confirm your order.</p></div>";
  }

  function summary(ls, q) {
    var out = ["Hello Kala Weave, I would like to order:", ""].concat(ls.map(function (l) {
      return "- " + l.name + (l.steps ? " x " + l.qty : " (" + l.sub + ")") + ": " + money(l.total);
    }));
    out.push("");
    if (q.couponOff || q.pointsOff) out.push("Subtotal: " + money(q.subtotal));
    if (q.couponOff) out.push("Coupon " + q.coupon.id + " (" + KW.rewards.title(q.coupon) + "): -" + money(q.couponOff));
    if (q.pointsOff) out.push("Points used: " + q.pointsUsed + " (-" + money(q.pointsOff) + ")");
    q.gifts.forEach(function (g) { out.push("Gift to claim: " + g.label + " (" + g.id + ")"); });
    out.push("Total: " + money(q.total), "", "Order ref: " + ref, "Rewards ID: " + q.id, "", "My name: ", "Delivery address: ");
    return out.join("\n");
  }

  function perks(q) {
    var html = "";
    if (q.coupons.length) {
      html += '<label class="field"><span class="label">Coupon</span><select class="input" id="cart-coupon"><option value="">No coupon</option>' +
        q.coupons.map(function (c) {
          var save = c.type === "rate" ? q.subtotal * c.value : Math.min(c.value, q.subtotal);
          return '<option value="' + esc(c.id) + '"' + (q.coupon && q.coupon.id === c.id ? " selected" : "") + ">" + esc(KW.rewards.title(c)) + ", saves " + money(save) + "</option>";
        }).join("") + "</select></label>";
    }
    if (q.canUse) html += '<label class="check"><input type="checkbox" id="cart-points"' + (pick.points ? " checked" : "") + "><span>Use " + q.canUse + " of your " + q.balance + " shopping points, save " + money(q.canUse * KW.rewards.rules.pointValue) + "</span></label>";
    else if (q.balance) html += '<p class="fine">You have ' + q.balance + " points. You can use them once you have " + KW.rewards.rules.shop.redeemMin + ".</p>";
    q.gifts.forEach(function (g) { html += '<p class="perk-gift">' + KW.icon("gift") + "<span>" + esc(g.label) + "</span></p>"; });
    return html ? '<div class="perks">' + html + "</div>" : "";
  }

  function thanks() {
    var won = ["<li><b>+" + done.earned + " points</b></li>"];
    if (done.card) won.push("<li><b>A scratch card</b></li>");
    if (done.next) won.push("<li><b>" + esc(KW.rewards.title(done.next)) + "</b> on your next order</li>");
    done.milestones.forEach(function (m) { won.push("<li><b>" + esc(KW.rewards.title(m)) + "</b> for your " + KW.rewards.milestoneName("shop", m.at) + "</li>"); });
    return '<div class="thanks"><p class="h3">Now press send in WhatsApp</p><p class="muted">Your order is typed in for you. We confirm delivery in the chat.</p>' +
      payBlock(done.total, done.ref) +
      '<p class="thanks__won">You won</p><ul class="won">' + won.join("") + "</ul>" +
      '<div class="row"><a class="btn" href="orders.html#' + esc(done.ref) + '">Track this order</a>' +
      '<a class="btn btn--quiet" href="rewards.html">' + (done.card ? "Scratch your card" : "See your rewards") + "</a></div></div>";
  }

  function render() {
    var ls = lines(), n = ls.reduce(function (s, l) { return s + l.qty; }, 0), badge = $("#cart-count");
    badge.hidden = !n; badge.textContent = n;
    $("#cart-label").textContent = n ? "Bag, " + n + (n === 1 ? " item" : " items") : "Bag, empty";

    if (ls.length) done = null;
    if (!ls.length && done) { $("#cart-body").innerHTML = thanks(); $("#cart-foot").innerHTML = ""; return; }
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

    var q = quote = KW.rewards.quote(ls.reduce(function (s, l) { return s + l.total; }, 0), pick), sums = "";
    if (q.couponOff || q.pointsOff) {
      sums = '<dl class="sums"><div><dt>Subtotal</dt><dd>' + money(q.subtotal) + "</dd></div>" +
        (q.couponOff ? "<div><dt>Coupon</dt><dd>-" + money(q.couponOff) + "</dd></div>" : "") +
        (q.pointsOff ? "<div><dt>Points</dt><dd>-" + money(q.pointsOff) + "</dd></div>" : "") + "</dl>";
    }
    $("#cart-foot").innerHTML = perks(q) + sums + '<p class="drawer__total"><span>Total</span><strong>' + money(q.total) + "</strong></p>" +
      '<p class="earn">' + KW.icon("gift") + "<span>This order earns <b>" + q.earn + " points</b>" + (q.card ? " and a <b>scratch card</b>" : "") + "</span></p>" +
      '<p class="earn earn--leaf">' + KW.icon("leaf") + "<span>It keeps <b>" + KW.weight(ls.reduce(function (s, l) { return s + l.kg; }, 0)) + " of cloth</b> out of landfill</span></p>" +
      (KW.config.whatsapp
        ? '<a class="btn btn--wide" id="cart-order" target="_blank" rel="noopener" href="' + KW.whatsapp(summary(ls, q)) + '">Order on WhatsApp</a><p class="fine">WhatsApp opens with your order and rewards filled in. Add your name and address, then press send.' +
          (KW.config.upi ? " You can then pay here by UPI, or when we confirm your order in the chat." : " We confirm delivery and payment in the chat.") + "</p>"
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
    if (t.closest("#cart-order")) placed();
    if (t.closest("#cart-copy")) KW.copy(summary(lines(), quote)).then(placed, function () { t.textContent = "Could not copy, please try again"; });
    if (t.closest("[data-copy-upi]")) KW.copy(KW.config.upi).then(function () { KW.toast("UPI ID copied"); }, function () { KW.toast("Could not copy, please try again"); });
  });
  dlg.addEventListener("change", function (e) {
    var id = e.target.id;
    if (id === "cart-coupon") pick.coupon = e.target.value;
    if (id === "cart-points") pick.points = e.target.checked;
    render();
    var again = $("#" + id, dlg); if (again) again.focus();
  });
  /* The order is in WhatsApp: hand out the rewards and empty the bag.
     The bag then shows what was won and how to pay, until something new goes in.
     Waits a moment so the link opens before the bag changes under it. */
  function placed() {
    var q = quote, orderRef = ref, now = Date.now();
    var items = lines().map(function (l) { return { name: l.name, qty: l.qty, total: l.total, kg: l.kg, img: l.img || "", fabric: l.lot ? l.lot.fabric : "" }; });
    ref = newRef();
    setTimeout(function () {
      KW.store.addOrder({ ref: orderRef, t: now, total: q.total, items: items });
      done = KW.rewards.ordered(q); done.total = q.total; done.ref = orderRef;
      pick = { coupon: undefined, points: false };
      KW.store.clear();
      if (dlg.open) $("[data-close]", dlg).focus();
    }, 300);
  }

  $("#cart-open").addEventListener("click", function () { dlg.showModal(); render(); });
  document.addEventListener("kw:cart", render);
  document.addEventListener("kw:rewards", function () { if (dlg.open) render(); });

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
