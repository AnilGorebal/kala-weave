/* Rewards page: points, scratch cards, coupons and milestones, for shopping or for selling scraps. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, esc = KW.esc, money = KW.money, RW = KW.rewards, R = RW.rules, side = "shop", swatches = {};

  function swatch(key) {
    var f = KW.fabrics[key] || KW.fabrics.cotton;
    return swatches[key] || (swatches[key] = KW.fabric.css(f.pattern, f.colour, f.accent));
  }
  function plural(n, one, many) { return n + " " + (n === 1 ? one : many); }

  /* ---------- wallet ---------- */
  function wallet(s) {
    var pts = s[side].points;
    $("#wallet-label").textContent = side === "shop" ? "Your shopping points" : "Your seller points";
    $("#points").textContent = pts.toLocaleString("en-IN");
    $("#worth").textContent = "Worth " + money(pts * R.pointValue) + (side === "shop" ? " off your orders" : ", as money or free products");
    $("#member-id").textContent = s.id;
    var stats = side === "shop"
      ? [["Orders", s.shop.orders], ["Cloth saved", KW.weight(KW.store.orders().reduce(function (t, o) { return t + o.items.reduce(function (a, it) { return a + (it.kg || 0); }, 0); }, 0))]]
      : [["Scraps offered", s.sell.kg + " kg"], ["Sent to bank", money((s.sell.paidOut || 0) * R.pointValue)]];
    $("#stats").innerHTML = stats.map(function (x) { return "<div><dt>" + x[0] + '</dt><dd class="num">' + x[1] + "</dd></div>"; }).join("");
  }

  /* ---------- scratch cards ---------- */
  function cards(s) {
    var list = s.cards.filter(function (c) { return c.side === side; })
      .sort(function (a, b) { return (a.scratched - b.scratched) || b.t - a.t; }).slice(0, 24);
    var waiting = list.filter(function (c) { return !c.scratched; }).length;
    $("#cards-note").textContent = waiting ? plural(waiting, "card", "cards") + " to scratch" : "";
    if (!list.length) {
      $("#cards").innerHTML = '<p class="rw-empty">' + (side === "shop"
        ? "Every order of " + money(R.shop.scratchMin) + " or more earns a scratch card."
        : "Every scrap offer of " + R.sell.scratchMinKg + " kg or more earns a scratch card.") + "</p>";
      return;
    }
    $("#cards").innerHTML = list.map(function (c) {
      if (!c.scratched) {
        return '<button class="card card--new" type="button" data-card="' + esc(c.id) + '" style="background-image:' + swatch(c.fabric) + '">' +
          '<span class="card__tag">Scratch card</span><span class="card__cta">Tap to scratch</span><span class="card__from">' + esc(c.from) + "</span></button>";
      }
      return '<div class="card card--done"><span class="card__tag">' + RW.date(c.t) + '</span><div><strong class="card__prize">' + esc(RW.title(c.prize)) + "</strong>" +
        '<span class="card__from">' + esc(RW.detail(c.prize, c.side)) + "</span></div>" + (c.code ? '<span class="card__code num">' + esc(c.code) + "</span>" : "<span></span>") + "</div>";
    }).join("");
  }

  /* ---------- coupons ---------- */
  function coupons() {
    var list = RW.active(side);
    $("#coupons-note").textContent = side === "shop" ? "The best one is picked for you in the bag." : "Added to your next scrap offer for you.";
    if (!list.length) {
      $("#coupons-note").textContent = "";
      $("#coupons").innerHTML = '<p class="rw-empty">' + (side === "shop"
        ? "No coupons yet. Every order of " + money(R.shop.nextOrder.after) + " or more gives you " + RW.title(R.shop.nextOrder) + " your next one."
        : "No bonuses yet. Every scrap offer gives you " + RW.title(R.sell.nextOffer) + " on the next one.") + "</p>";
      return;
    }
    $("#coupons").innerHTML = list.map(function (c) {
      return '<article class="coupon coupon--' + (c.type === "gift" ? "gift" : side) + '"><div class="coupon__value"><strong>' + esc(RW.title(c)) + "</strong><span>" + esc(RW.detail(c)) + "</span></div>" +
        '<div class="coupon__body"><span class="coupon__code num">' + esc(c.id) + '</span><span class="muted">' + esc(c.from) + ". Use by " + RW.date(c.expires) + "</span>" +
        '<button class="link" type="button" data-copy="' + esc(c.id) + '">Copy code</button></div></article>';
    }).join("");
  }

  /* ---------- milestones ---------- */
  function miles(s) {
    var list = R[side].milestones, count = side === "shop" ? s.shop.orders : s.sell.kg, done = s[side].done;
    var next = list.find(function (m) { return done.indexOf(m.at) < 0; });
    if (next) {
      var left = Math.round((next.at - count) * 10) / 10;
      $("#miles-note").textContent = (side === "shop" ? plural(left, "more order", "more orders") : left + " kg more") + " to your next reward";
    } else $("#miles-note").textContent = "You have reached every milestone. Thank you.";
    $("#miles").innerHTML = list.map(function (m, i) {
      var prev = i ? list[i - 1].at : 0, isDone = done.indexOf(m.at) > -1, isNext = m === next;
      var pct = Math.round(Math.max(0, Math.min(1, (count - prev) / (m.at - prev))) * 100);
      return '<li class="mile' + (isDone ? " is-done" : isNext ? " is-next" : "") + '"><span class="mile__dot">' + (isDone ? KW.icon("check") : "") + "</span>" +
        '<div class="mile__text"><b>' + esc(RW.milestoneName(side, m.at)) + "</b><span>" + esc(RW.title(m)) + "</span>" + (isDone ? '<span class="sr">, reached</span>' : "") + "</div>" +
        (isNext ? '<div class="bar" role="progressbar" aria-label="Progress to ' + esc(RW.milestoneName(side, m.at)) + '" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + pct + '"><i style="width:' + pct + '%"></i></div>' : "") + "</li>";
    }).join("");
  }

  /* ---------- how to earn ---------- */
  function ways() {
    var S = R[side], m = money, rows = side === "shop" ? [
      ["1 point for every " + m(S.rupeesPerPoint), "Each point is " + m(R.pointValue) + " off. Use them once you have " + S.redeemMin + ", for up to " + Math.round(S.redeemMaxShare * 100) + "% of an order."],
      ["A scratch card", "On every order of " + m(S.scratchMin) + " or more. Win points or money off."],
      [RW.title(S.nextOrder) + " your next order", "After every order of " + m(S.nextOrder.after) + " or more. Lasts " + S.nextOrder.days + " days."],
      ["Milestone rewards", "Gifts and bigger discounts at your " + S.milestones.map(function (x) { return RW.ordinal(x.at); }).join(", ") + " order."]
    ] : [
      [S.pointsPerKg + " points for every kg", "Each point is " + m(R.pointValue) + ". Add them to a scrap payout, send them to your bank or UPI, or take free products."],
      ["A scratch card", "On every offer of " + S.scratchMinKg + " kg or more. Win points or a better price per kg."],
      [RW.title(S.nextOffer) + " on your next offer", "After every offer. Lasts " + S.nextOffer.days + " days."],
      ["Milestone rewards", "Points and gifts at " + S.milestones.map(function (x) { return x.at; }).join(", ") + " kg offered."]
    ];
    $("#ways").innerHTML = rows.map(function (r) { return "<li>" + KW.icon("gift") + "<b>" + esc(r[0]) + '</b><span class="muted">' + esc(r[1]) + "</span></li>"; }).join("") +
      '<li class="ways__cta"><a class="btn" href="' + (side === "shop" ? "shop.html" : "marketplace.html#sell") + '">' + (side === "shop" ? "Shop products" : "Sell your scraps") + "</a></li>";
  }

  /* ---------- history ---------- */
  function log(s) {
    var list = s.log.filter(function (l) { return (l.side || "shop") === side; });
    $("#log").innerHTML = list.length ? list.slice(0, 30).map(function (l) {
      return "<li><span>" + esc(l.text) + "</span><time>" + RW.date(l.t) + '</time><b class="' + (l.pts > 0 ? "is-plus" : "is-minus") + '">' + (l.pts > 0 ? "+" : "") + l.pts + "</b></li>";
    }).join("") : '<li class="log__empty">No points yet. They show up here as you earn and spend them.</li>';
  }

  /* ---------- seller points: free products and bank payouts ---------- */
  function message(lines) { return lines.join("\n"); }
  function send(text, done) {
    if (KW.config.whatsapp) { window.open(KW.whatsapp(text), "_blank", "noopener"); done(); }
    else KW.copy(text).then(done, function () { KW.toast("Could not copy, please try again"); });
  }

  function freebies(s) {
    var have = s.sell.points;
    $("#freebies").innerHTML = RW.freeProducts().map(function (x) {
      var p = x.product, short = x.points - have;
      return '<article class="freebie"><div class="freebie__pic"><img src="assets/products/' + p.id + '.webp" alt="" loading="lazy"></div>' +
        '<div class="freebie__text"><h4>' + esc(p.name) + '</h4><p class="muted"><b class="num">' + x.points + " points</b>, worth " + money(p.price) + "</p></div>" +
        (short > 0
          ? '<p class="freebie__short">' + short + " more points</p>"
          : '<button class="btn btn--small" type="button" data-claim="' + esc(p.id) + '" aria-label="Claim ' + esc(p.name) + " for " + x.points + ' points">Claim</button>') +
        "</article>";
    }).join("");
  }
  $("#freebies").addEventListener("click", function (e) {
    var b = e.target.closest("[data-claim]"); if (!b) return;
    var item = RW.freeProducts().find(function (x) { return x.product.id === b.dataset.claim; });
    if (!b.dataset.sure) { b.dataset.sure = "1"; b.textContent = "Tap again to use " + item.points + " points"; return; }
    var s = RW.state();
    var text = message(["Hello Kala Weave, I would like a free product for my seller points:", "",
      "Product: " + item.product.name + " (worth " + money(item.product.price) + ")", "Points: " + item.points, "",
      "Rewards ID: " + s.id, "Scraps offered so far: " + s.sell.kg + " kg in " + s.sell.offers + (s.sell.offers === 1 ? " offer" : " offers"), "",
      "Please bring it with my next scrap pickup."]);
    send(text, function () {
      if (RW.claim(item.product.id)) KW.toast(item.product.name + " claimed. Press send in WhatsApp to finish");
    });
  });

  var form = $("#bank-form"), method = function () { return KW.options.value("b-method"); };
  var checks = {
    "b-points": function (v) {
      var n = Number(v), have = RW.state().sell.points, min = R.sell.withdrawMin;
      if (have < min) return "You need at least " + min + " seller points to send money to your bank.";
      return Number.isInteger(n) && n >= min && n <= have ? "" : "Enter a whole number from " + min + " to " + have + ".";
    },
    "b-upi": function (v) { return /^[a-zA-Z0-9.\-_]{2,256}@[a-zA-Z]{2,64}$/.test(v.trim()) ? "" : "Enter a UPI ID like name@okaxis."; },
    "b-name": function (v) { return v.trim().length >= 3 ? "" : "Enter the name on the bank account."; },
    "b-acc": function (v) { return /^\d{9,18}$/.test(v.replace(/\s/g, "")) ? "" : "Enter an account number of 9 to 18 digits."; },
    "b-acc2": function (v) { return v.replace(/\s/g, "") === $("#b-acc").value.replace(/\s/g, "") && v.trim() ? "" : "The two account numbers do not match."; },
    "b-ifsc": function (v) { return /^[A-Z]{4}0[A-Z0-9]{6}$/.test(v.trim().toUpperCase()) ? "" : "Enter the 11-character IFSC code, like SBIN0001234."; }
  };
  function fieldsNow() { return ["b-points"].concat(method() === "upi" ? ["b-upi"] : ["b-name", "b-acc", "b-acc2", "b-ifsc"]); }
  function check(id) {
    var i = $("#" + id), msg = checks[id](i.value), e = $("#" + id + "-error");
    if (msg && !e) { e = document.createElement("p"); e.className = "error"; e.id = id + "-error"; i.after(e); i.setAttribute("aria-describedby", e.id); }
    if (e) e.textContent = msg;
    i.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  }
  Object.keys(checks).forEach(function (id) {
    $("#" + id).addEventListener("input", function () { if ($("#" + id).getAttribute("aria-invalid") === "true") check(id); bankTotal(); });
  });
  form.addEventListener("change", function (e) {
    if (e.target.name !== "b-method") return;
    $("#b-upi-row").hidden = method() !== "upi"; $("#b-bank-rows").hidden = method() === "upi";
  });
  function bankTotal() { $("#b-receive").textContent = money(Math.max(0, Math.floor(Number($("#b-points").value) || 0)) * R.pointValue); }
  function bank(s) {
    var have = s.sell.points, min = R.sell.withdrawMin, ok = have >= min;
    $("#bank-note").textContent = ok ? "You have " + have + " seller points. Send " + min + " or more." : "You can send money once you have " + min + " seller points. You have " + have + ".";
    var i = $("#b-points"); i.min = min; i.max = have;
    if (!i.value || Number(i.value) > have) i.value = ok ? have : "";
    KW.$$("input, button", form).forEach(function (el) { el.disabled = !ok; });
    bankTotal();
  }
  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = fieldsNow().filter(function (id) { return !check(id); });
    if (bad.length) return $("#" + bad[0]).focus();
    var s = RW.state(), pts = Number($("#b-points").value), lines = ["Hello Kala Weave, please send my seller points to me:", "",
      "Points: " + pts + " (" + money(pts * R.pointValue) + ")"];
    if (method() === "upi") lines.push("UPI ID: " + $("#b-upi").value.trim());
    else lines.push("Account holder: " + $("#b-name").value.trim(), "Account number: " + $("#b-acc").value.replace(/\s/g, ""), "IFSC: " + $("#b-ifsc").value.trim().toUpperCase());
    lines.push("", "Rewards ID: " + s.id, "Scraps offered so far: " + s.sell.kg + " kg in " + s.sell.offers + (s.sell.offers === 1 ? " offer" : " offers"),
      "Sent to my bank before: " + money((s.sell.paidOut || 0) * R.pointValue));
    send(message(lines), function () {
      form.reset(); $("#b-upi-row").hidden = false; $("#b-bank-rows").hidden = true;
      if (!RW.withdraw(pts)) return KW.toast("You do not have enough points for that");
      KW.toast(money(pts * R.pointValue) + " requested. Press send in WhatsApp to finish");
    });
  });

  function spend(s) {
    $("#spend").hidden = side !== "sell";
    if (side === "sell") { freebies(s); bank(s); }
  }

  function render() { var s = RW.state(); wallet(s); spend(s); cards(s); coupons(); miles(s); ways(); log(s); }

  /* ---------- scratching ---------- */
  var dlg = $("#scratch"), cover = $("#scratch-cover"), prize = $("#scratch-prize"), current = null, revealed = false, drawing = false, last = null, moves = 0;

  function prizeHTML(c) {
    return KW.icon("gift") + "<strong>" + esc(RW.title(c.prize)) + "</strong><span>" + esc(RW.detail(c.prize, c.side)) + "</span>" +
      (c.code ? '<span class="scratch__code num">Code ' + esc(c.code) + "</span>" : "");
  }
  function paint(c) {
    var r = cover.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2), f = KW.fabrics[c.fabric] || KW.fabrics.cotton;
    cover.width = Math.round(r.width * d); cover.height = Math.round(r.height * d);
    var ctx = cover.getContext("2d");
    ctx.setTransform(d, 0, 0, d, 0, 0);
    ctx.fillStyle = ctx.createPattern(KW.fabric.tile(f.pattern, f.colour, f.accent), "repeat");
    ctx.fillRect(0, 0, r.width, r.height);
    var g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, "rgba(255,255,255,.3)"); g.addColorStop(0.5, "rgba(255,255,255,0)"); g.addColorStop(1, "rgba(8,14,26,.35)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, r.width, r.height);
    ctx.font = '700 24px "Archivo", system-ui, sans-serif'; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.shadowColor = "rgba(0,0,0,.55)"; ctx.shadowBlur = 10; ctx.fillStyle = "#fff";
    ctx.fillText("Scratch here", r.width / 2, r.height / 2);
    ctx.shadowColor = "transparent";
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = ctx.lineJoin = "round"; ctx.lineWidth = Math.max(36, r.width * 0.13);
  }
  function at(e) { var r = cover.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function rub(a, b) { var ctx = cover.getContext("2d"); ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0] + 0.01, b[1]); ctx.stroke(); }
  function cleared() {
    var data = cover.getContext("2d").getImageData(0, 0, cover.width, cover.height).data, clear = 0, n = 0;
    for (var i = 3; i < data.length; i += 4 * 17) { n++; if (data[i] < 40) clear++; }
    if (n && clear / n > 0.5) reveal();
  }

  function open(id) {
    var c = RW.state().cards.find(function (x) { return x.id === id; });
    if (!c || c.scratched) return;
    current = c; revealed = false; moves = 0;
    prize.innerHTML = prizeHTML(c); prize.classList.remove("is-won"); prize.setAttribute("aria-hidden", "true");
    $("#scratch-title").textContent = "Scratch to reveal";
    $("#scratch-result").textContent = "";
    $("#scratch-hint").hidden = false; $("#scratch-reveal").hidden = false;
    cover.classList.remove("is-gone");
    dlg.showModal();
    paint(c);
  }
  function reveal() {
    if (revealed || !current) return;
    revealed = true; drawing = false;
    var c = RW.scratch(current.id);
    prize.innerHTML = prizeHTML(c); prize.classList.add("is-won"); prize.removeAttribute("aria-hidden");
    cover.classList.add("is-gone");
    $("#scratch-title").textContent = "You won";
    $("#scratch-result").textContent = "You won " + RW.title(c.prize) + ". " + RW.detail(c.prize, c.side) + ".";
    $("#scratch-hint").hidden = true; $("#scratch-reveal").hidden = true;
    $("[data-close]", dlg).focus();
  }

  cover.addEventListener("pointerdown", function (e) {
    if (revealed) return;
    drawing = true; cover.setPointerCapture(e.pointerId); last = at(e); rub(last, last);
  });
  cover.addEventListener("pointermove", function (e) {
    if (!drawing) return;
    var p = at(e); rub(last, p); last = p;
    if (++moves % 8 === 0) cleared();
  });
  ["pointerup", "pointercancel"].forEach(function (name) {
    cover.addEventListener(name, function () { if (drawing) { drawing = false; cleared(); } });
  });
  $("#scratch-reveal").addEventListener("click", reveal);
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });

  /* ---------- page ---------- */
  $("#cards").addEventListener("click", function (e) { var b = e.target.closest("[data-card]"); if (b) open(b.dataset.card); });
  $("#coupons").addEventListener("click", function (e) {
    var b = e.target.closest("[data-copy]"); if (!b) return;
    KW.copy(b.dataset.copy).then(function () { KW.toast("Code " + b.dataset.copy + " copied"); }, function () { KW.toast("Could not copy, please try again"); });
  });
  $("#copy-id").addEventListener("click", function () {
    var id = RW.state().id;
    KW.copy(id).then(function () { KW.toast("Rewards ID " + id + " copied"); }, function () { KW.toast("Could not copy, please try again"); });
  });
  document.addEventListener("kw:rewards", render);

  var ready = false;
  var show = KW.tabs($("#tabs"), function (i) {
    side = i ? "sell" : "shop";
    $("#rw-panel").setAttribute("aria-labelledby", i ? "tab-sell" : "tab-shop");
    if (ready) history.replaceState(null, "", location.pathname + location.search + (i ? "#sell" : ""));
    render();
  });
  show(location.hash === "#sell" ? 1 : 0); ready = true;
  window.addEventListener("hashchange", function () { show(location.hash === "#sell" ? 1 : 0); });
});
