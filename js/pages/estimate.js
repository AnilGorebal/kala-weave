/* Estimate page: what scraps are worth, or what a finished piece costs. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, money = KW.money, opt = KW.options, query = new URLSearchParams(location.search), mode = 0;

  /* ---------- fill the forms, using anything passed in the link ---------- */
  opt.fabric($("#e-fabric"), "e-fabric", KW.fabrics[query.get("fabric")] ? query.get("fabric") : "cotton");
  opt.plain($("#e-condition"), "e-condition", KW.conditions, "clean");
  opt.plain($("#e-size"), "e-size", KW.sizes, "medium");
  opt.fabric($("#m-fabric"), "m-fabric", "denim");
  opt.plain($("#m-condition"), "m-condition", KW.conditions, "clean");
  var asked = Number(query.get("kg")); if (asked >= 1 && asked <= 100) $("#e-kg").value = asked;

  $("#m-product").innerHTML = Object.keys(KW.categories).map(function (c) {
    return '<optgroup label="' + KW.categories[c] + '">' + KW.products.filter(function (p) { return p.cat === c; }).map(function (p) { return '<option value="' + p.id + '">' + p.name + "</option>"; }).join("") + "</optgroup>";
  }).join("");
  if (KW.productById(query.get("product"))) { $("#m-product").value = query.get("product"); $('input[name="own"][value="yes"]').checked = true; }
  $("#m-less").innerHTML = KW.icon("minus"); $("#m-more").innerHTML = KW.icon("plus");

  function bill(rows) { $("#r-bill").innerHTML = rows.filter(Boolean).map(function (r) { return "<div><dt>" + r[0] + "</dt><dd>" + r[1] + "</dd></div>"; }).join(""); }
  function kg(n) { return (Math.round(n * 10) / 10).toLocaleString("en-IN") + " kg"; }

  var drawn = "";
  function picture(key, html, after) { if (key === drawn) return; drawn = key; $("#pic").innerHTML = html; if (after) after(); }

  function sell() {
    var c = { fabric: opt.value("e-fabric"), condition: opt.value("e-condition"), size: opt.value("e-size"), kg: Number($("#e-kg").value) };
    var f = KW.fabrics[c.fabric], e = KW.pricing.scraps(c), r = $("#e-kg");
    r.style.setProperty("--p", (r.value - r.min) / (r.max - r.min) * 100 + "%");
    $("#e-kg-out").textContent = c.kg + " kg";
    $("#r-label").textContent = "You could earn about";
    $("#r-total").textContent = money(e.low) + " to " + money(e.high);
    bill([
      [f.name + " base rate", money(f.rate) + " per kg"],
      KW.conditions[c.condition].factor !== 1 && [KW.conditions[c.condition].name, "× " + KW.conditions[c.condition].factor],
      KW.sizes[c.size].factor !== 1 && [KW.sizes[c.size].name, "× " + KW.sizes[c.size].factor],
      ["Your rate", "₹" + e.perKg.toFixed(e.perKg % 1 ? 2 : 0) + " per kg"],
      ["Cloth saved from landfill", kg(c.kg)]
    ]);
    $("#r-go").textContent = "List these scraps";
    $("#r-go").href = "marketplace.html?" + new URLSearchParams({ fabric: c.fabric, kg: c.kg, condition: c.condition, size: c.size }) + "#sell";
    $("#r-note").textContent = "An estimate, not an offer. The final price is agreed after we see the cloth.";
    picture("sell" + c.fabric + c.size, '<canvas aria-hidden="true"></canvas>', function () {
      KW.fabric.pile($("#pic canvas"), { pattern: f.pattern, colour: f.colour, accent: f.accent, size: c.size, seed: 4 });
    });
  }

  function make() {
    var own = opt.value("own") === "yes", qty = Math.max(1, Math.min(500, Math.floor(Number($("#m-qty").value) || 1)));
    $("#own-cloth").hidden = !own;
    var o = KW.pricing.order({ productId: $("#m-product").value, qty: qty, own: own ? { fabric: opt.value("m-fabric"), condition: opt.value("m-condition"), size: "medium" } : null });
    $("#r-label").textContent = "Estimated cost";
    $("#r-total").textContent = money(o.total);
    var next = KW.config.bulkDiscounts.slice().reverse().find(function (t) { return qty < t[0]; });
    bill([
      [o.product.name + (qty > 1 ? " × " + qty : ""), money(o.base)],
      own && ["Your cloth", "− " + money(o.credit)],
      o.rate && ["Bulk discount, " + Math.round(o.rate * 100) + "%", "− " + money(o.discount)],
      [own ? "Cloth you need to bring" : "Scrap cloth used", kg(Math.max(0.1, o.fabricKg))]
    ]);
    $("#r-go").textContent = "See this product"; $("#r-go").href = "shop.html?item=" + o.product.id;
    $("#r-note").textContent = (next ? "Order " + next[0] + " or more for " + Math.round(next[1] * 100) + "% off. " : "") + "Delivery is not included. We confirm the final price before any work starts.";
    picture("make" + o.product.id, '<div class="product__pic">' + KW.productImage(o.product, false) + "</div>");
  }

  function update() {
    mode ? make() : sell();
    $("#peek-label").textContent = $("#r-label").textContent; $("#peek-total").textContent = $("#r-total").textContent;
  }
  new IntersectionObserver(function (e) { $("#peek").classList.toggle("is-away", e[0].isIntersecting || e[0].boundingClientRect.top < 0); }, { rootMargin: "0px 0px -120px 0px" }).observe($("#result"));
  ["#form-sell", "#form-make"].forEach(function (f) {
    $(f).addEventListener("input", update); $(f).addEventListener("change", update);
    $(f).addEventListener("submit", function (e) { e.preventDefault(); });
  });
  function step(n) { var q = $("#m-qty"); q.value = Math.max(1, Math.min(500, (Math.floor(Number(q.value)) || 1) + n)); update(); }
  $("#m-less").addEventListener("click", function () { step(-1); });
  $("#m-more").addEventListener("click", function () { step(1); });
  $("#m-qty").addEventListener("blur", function () { step(0); });

  var ready = false;
  var show = KW.tabs($("#tabs"), function (i) {
    mode = i; $("#form-sell").hidden = i === 1; $("#form-make").hidden = i === 0;
    if (ready) history.replaceState(null, "", location.pathname + location.search + (i ? "#make" : ""));
    update();
  });
  show(location.hash === "#make" ? 1 : 0); ready = true;
  window.addEventListener("hashchange", function () { show(location.hash === "#make" ? 1 : 0); });
});
