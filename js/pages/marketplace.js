/* Marketplace: browse scrap lots, or list your own. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, esc = KW.esc, money = KW.money, query = new URLSearchParams(location.search);

  /* ---------- buy ---------- */
  var chosen = "", chips = $("#fabric-chips");
  chips.innerHTML = [["", "All fabrics"]].concat(Object.keys(KW.fabrics).map(function (k) { return [k, KW.fabrics[k].name]; }))
    .map(function (f) { return '<button class="chip" type="button" data-fabric="' + f[0] + '">' + f[1] + "</button>"; }).join("");

  function offer(l) {
    return "Hello Kala Weave, I have fabric scraps to sell:\n\n" + l.title +
      "\nFabric: " + KW.fabrics[l.fabric].name + "\nCondition: " + KW.conditions[l.condition].name + "\nSize: " + KW.sizes[l.size].name + ", " + KW.sizes[l.size].note.toLowerCase() +
      "\nWeight: " + l.kg + " kg\nMy price: " + money(l.priceKg) + " per kg, " + money(l.priceKg * l.kg) + " in total" +
      "\nPickup area: " + l.place + (l.pickup ? "\nPickup time: " + l.pickup : "") + "\nPhone: " + l.phone + rewardLines(l.reward) + "\n\nI will add a photo in this chat.";
  }

  /* The rewards claimed with an offer, saved on the listing so a resend says the same. */
  function rewardLines(r) {
    if (!r) return "";
    var out = [""];
    if (r.bonus) out.push("Bonus: +" + money(r.rate) + " per kg, +" + money(r.bonus) + " (" + r.codes.join(", ") + ")");
    if (r.cashed) out.push("Points to add to my payout: " + r.cashed + " (+" + money(r.cashed * KW.rewards.rules.pointValue) + ")");
    r.gifts.forEach(function (g) { out.push("Gift to claim: " + g); });
    if (r.bonus || r.cashed) out.push("Total to receive: " + money(r.total));
    out.push("Rewards ID: " + r.id);
    return "\n" + out.join("\n");
  }

  /* Bonus per kg, points to cash in and points earned, shown beside the sell form. */
  var cash = false;
  function sellQuote() {
    var kg = Number($("#f-kg").value) || 0;
    return KW.rewards.sellQuote(kg, (Number(price.value) || 0) * kg, cash);
  }
  function perks(q) {
    var html = "";
    if (q.bonus) html += '<p class="sell__line sell__line--perk"><span>Bonus, +' + money(q.rate) + " per kg</span><strong class=\"num\">+" + money(q.bonus) + "</strong></p>";
    if (q.canCash) html += '<label class="check"><input type="checkbox" id="f-cash"' + (cash ? " checked" : "") + "><span>Add " + q.canCash + " of your " + q.balance + " seller points to this payout, +" + money(q.canCash * KW.rewards.rules.pointValue) + "</span></label>";
    q.gifts.forEach(function (g) { html += '<p class="perk-gift">' + KW.icon("gift") + "<span>" + esc(g.label) + "</span></p>"; });
    $("#sell-perks").innerHTML = html;
    $("#sell-earn").innerHTML = KW.icon("gift") + "<span>This offer earns <b>" + q.earn + " points</b>" + (q.card ? " and a <b>scratch card</b>" : "") + "</span>";
  }

  function card(l) {
    var mine = !!l.mine, sample = KW.sampleLots.indexOf(l) > -1;
    return '<article class="lot"><div class="lot__pic">' +
      (l.photo ? '<img src="' + esc(l.photo) + '" alt="' + esc(l.title) + '">' : '<canvas data-lot="' + esc(l.id) + '" aria-hidden="true"></canvas>') +
      '<span class="lot__flag' + (mine ? " lot__flag--mine" : "") + '">' + (mine ? "Your listing" : "Sample") + "</span></div>" +
      '<div class="lot__text"><div><h2>' + esc(l.title) + '</h2><div class="lot__meta muted"><span>' + esc(l.kg) + " kg of " + KW.fabrics[l.fabric].name.toLowerCase() + ", " + esc(l.place) + "</span><span>" + KW.conditions[l.condition].name + ", " + KW.sizes[l.size].name.toLowerCase() + "</span>" + (mine && l.pickup ? "<span>Pickup " + esc(l.pickup) + "</span>" : "") + "</div></div>" +
      '<div class="lot__foot"><p class="lot__price num">' + money(l.priceKg) + " <small>per kg</small><br><small>" + money(l.priceKg * l.kg) + " for the lot</small></p>" +
      (mine ? '<button class="btn btn--small btn--quiet" type="button" data-delete="' + esc(l.id) + '">Delete</button>'
        : sample ? '<span class="lot__example">Example only</span>'
            : '<button class="btn btn--small" type="button" data-add-lot="' + esc(l.id) + '" aria-label="Add ' + esc(l.title) + ' to bag">Add to bag</button>') +
      "</div>" + (mine && KW.config.whatsapp ? '<a class="btn btn--small" target="_blank" rel="noopener" href="' + KW.whatsapp(offer(l)) + '">Send on WhatsApp</a>' : "") + "</div></article>";
  }

  function render() {
    var sort = $("#lot-sort").value, list = KW.store.lots().filter(function (l) { return !chosen || l.fabric === chosen; });
    if (sort) list.sort(function (a, b) { return sort === "low" ? a.priceKg - b.priceKg : b.kg - a.kg; });
    KW.$$(".chip", chips).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.fabric === chosen)); });
    $("#lot-found").textContent = list.length + (list.length === 1 ? " lot" : " lots") + ". Lots marked Sample show how listings look and are not for sale.";
    $("#lots").innerHTML = list.map(card).join("");
    KW.$$("#lots canvas").forEach(function (c) { KW.lotPicture(c, list.find(function (l) { return l.id === c.dataset.lot; })); });
  }
  chips.addEventListener("click", function (e) { var b = e.target.closest("[data-fabric]"); if (b) { chosen = b.dataset.fabric; render(); } });
  $("#lot-sort").addEventListener("change", render);
  $("#lots").addEventListener("click", function (e) {
    var b = e.target.closest("[data-delete]"); if (!b) return;
    if (b.dataset.sure) { KW.store.removeListing(b.dataset.delete); render(); KW.toast("Listing deleted"); }
    else { b.dataset.sure = "1"; b.textContent = "Tap again to delete"; }
  });

  /* ---------- sell ---------- */
  function known(set, v, fallback) { return set[v] ? v : fallback; }
  KW.options.fabric($("#f-fabric"), "fabric", known(KW.fabrics, query.get("fabric"), "cotton"));
  KW.options.plain($("#f-condition"), "condition", KW.conditions, known(KW.conditions, query.get("condition"), "clean"));
  KW.options.plain($("#f-size"), "size", KW.sizes, known(KW.sizes, query.get("size"), "medium"));
  if (Number(query.get("kg")) > 0) $("#f-kg").value = Number(query.get("kg"));

  /* Pickup: the next few days from tomorrow, rebuilt each time the form shows so the dates stay current. */
  var slots = KW.config.pickupSlots;
  KW.options.plain($("#f-slot"), "slot", slots, Object.keys(slots)[0]);
  function dayName(d) { return d.toLocaleDateString("en-IN", { weekday: "short", day: "numeric", month: "short" }); }
  function pickupDays() {
    var sel = $("#f-day"), keep = sel.value, html = "";
    for (var n = 1; n <= KW.config.pickupDays; n++) {
      var d = new Date(); d.setDate(d.getDate() + n);
      html += '<option value="' + dayName(d) + '">' + (n === 1 ? "Tomorrow, " : "") + dayName(d) + "</option>";
    }
    sel.innerHTML = html;
    if (keep && sel.querySelector('option[value="' + keep + '"]')) sel.value = keep;
  }
  function pickup() {
    var s = slots[KW.options.value("slot")];
    return $("#f-day").value + ", " + s.name.toLowerCase() + " (" + s.note + ")";
  }

  var form = $("#sell-form"), price = $("#f-price"), priceTouched = false, photo = "";
  function choice() { return { fabric: KW.options.value("fabric"), condition: KW.options.value("condition"), size: KW.options.value("size"), kg: Number($("#f-kg").value) || 0 }; }

  function preview() {
    var c = choice(), perKg = KW.pricing.scraps(c).perKg;
    $("#suggest").textContent = money(perKg) + " per kg";
    if (!priceTouched) price.value = Math.max(1, Math.round(perKg));
    var q = sellQuote();
    $("#receive").textContent = money(q.total);
    perks(q);
  }
  $("#sell-perks").addEventListener("change", function (e) { if (e.target.id === "f-cash") { cash = e.target.checked; preview(); $("#f-cash").focus(); } });
  document.addEventListener("kw:rewards", function () { if (!$("#sell-panel").hidden) preview(); });
  function picture() {
    $("#preview").hidden = !!photo; $("#preview-img").hidden = !photo;
    if (photo) $("#preview-img").src = photo;
    else if ($("#preview").offsetWidth) { var c = choice(), f = KW.fabrics[c.fabric]; KW.fabric.pile($("#preview"), { pattern: f.pattern, colour: f.colour, accent: f.accent, size: c.size, seed: 7 }); }
  }
  price.addEventListener("input", function () { priceTouched = price.value !== ""; preview(); });
  $("#f-kg").addEventListener("input", preview);
  form.addEventListener("change", function (e) { if (e.target.type === "radio") { preview(); picture(); } });
  window.addEventListener("resize", function () { if (!$("#sell-panel").hidden) picture(); });

  $("#f-photo").addEventListener("change", function (e) {
    var file = e.target.files[0]; if (!file) return;
    var url = URL.createObjectURL(file), img = new Image();
    img.onload = function () {                                   /* shrink so it fits in browser storage */
      var s = Math.min(1, 800 / Math.max(img.width, img.height)), c = document.createElement("canvas");
      c.width = img.width * s; c.height = img.height * s; c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
      photo = c.toDataURL("image/jpeg", 0.78); URL.revokeObjectURL(url);
      $("#photo-text").textContent = "Change photo"; picture();
    };
    img.onerror = function () { URL.revokeObjectURL(url); $("#photo-text").textContent = "That file is not a photo. Try a JPG or PNG."; };
    img.src = url;
  });

  var rules = {
    "f-kg": function (v) { return v >= 0.5 && v <= 1000 ? "" : "Enter a weight between 0.5 and 1,000 kg."; },
    "f-price": function (v) { return v >= 1 && v <= 5000 ? "" : "Enter a price between ₹1 and ₹5,000 per kg."; },
    "f-title": function (v) { return v.trim().length >= 3 ? "" : "Add a short title so buyers know what it is."; },
    "f-place": function (v) { return v.trim() ? "" : "Tell us which area to collect from."; },
    "f-phone": function (v) { return /^(91)?[6-9]\d{9}$/.test(v.replace(/\D/g, "").replace(/^0/, "")) ? "" : "Enter a 10-digit Indian mobile number."; }
  };
  function check(id) {
    var i = $("#" + id), msg = rules[id](i.value), e = $("#" + id + "-error");
    if (msg && !e) { e = document.createElement("p"); e.className = "error"; e.id = id + "-error"; i.after(e); i.setAttribute("aria-describedby", e.id); }
    if (e) e.textContent = msg;
    i.setAttribute("aria-invalid", String(!!msg));
    return !msg;
  }
  Object.keys(rules).forEach(function (id) { $("#" + id).addEventListener("input", function () { if ($("#" + id).getAttribute("aria-invalid") === "true") check(id); }); });

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    var bad = Object.keys(rules).filter(function (id) { return !check(id); });
    if (bad.length) return $("#" + bad[0]).focus();
    var c = choice(), q = sellQuote();
    var listing = {
      id: "u" + Date.now().toString(36), mine: true, title: $("#f-title").value.trim(), fabric: c.fabric, condition: c.condition, size: c.size,
      kg: c.kg, priceKg: Number(price.value), place: $("#f-place").value.trim(), phone: $("#f-phone").value.trim(), pickup: pickup(), photo: photo,
      reward: { id: q.id, rate: q.rate, bonus: q.bonus, codes: q.perKg.map(function (x) { return x.id; }), cashed: q.cashed, total: q.total,
        gifts: q.gifts.map(function (g) { return g.label + " (" + g.id + ")"; }) }
    };
    if (!KW.store.addListing(listing)) return KW.toast("Not saved: this browser is out of space. Try without the photo.");
    var won = KW.rewards.offered(q);
    form.reset(); photo = ""; priceTouched = false; cash = false; $("#photo-text").textContent = "Add a photo (optional)"; preview();
    chosen = ""; $("#lot-sort").value = "";
    show(0); window.scrollTo({ top: 0 });
    KW.toast((KW.config.whatsapp ? "Press send in WhatsApp to finish. " : "Your scraps are listed. ") + "You earned " + won.earned + " points" + (won.card ? " and a scratch card" : ""));
    if (KW.config.whatsapp) window.open(KW.whatsapp(offer(listing)), "_blank", "noopener");
  });

  if (KW.config.whatsapp) {
    $("#sell-submit").textContent = "Offer scraps on WhatsApp";
    $("#sell-note").textContent = "WhatsApp opens with these details filled in. Press send to reach us, and add your photo in the chat.";
    $("#ask").innerHTML = 'Looking for a particular fabric? <a class="link" target="_blank" rel="noopener" href="' + KW.whatsapp("Hello Kala Weave, I am looking for fabric scraps.\n\nFabric: \nWeight needed: ") + '">Ask us on WhatsApp</a>';
  }

  /* ---------- switch ---------- */
  var ready = false;
  var show = KW.tabs($("#tabs"), function (i) {
    $("#buy").hidden = i === 1; $("#sell-panel").hidden = i === 0;
    $("#market-title").textContent = i ? "Sell what you would throw away" : "Buy scraps by the lot";
    $("#market-lead").textContent = i ? "Tell us what is left over. We suggest a fair price, you decide what to ask." : "Offcuts from tailors, boutiques and weavers around " + KW.config.area + ", sorted by fabric.";
    if (ready) history.replaceState(null, "", location.pathname + location.search + (i ? "#sell" : ""));
    if (i) { pickupDays(); preview(); picture(); } else render();
  });
  show(location.hash === "#sell" ? 1 : 0); ready = true;
  window.addEventListener("hashchange", function () { show(location.hash === "#sell" ? 1 : 0); });
});
