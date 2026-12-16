/* All price maths lives here, so the home page, sell form and estimate page always agree. */
window.KW = window.KW || {};

KW.pricing = {
  /* What a bag of scraps is worth. Returns { perKg, value, low, high }. */
  scraps: function (o) {
    var kg = Math.max(0, Number(o.kg) || 0);
    var perKg = KW.fabrics[o.fabric].rate * KW.conditions[o.condition].factor * KW.sizes[o.size].factor;
    var value = perKg * kg, s = KW.config.estimateSpread;
    function r(n) { return n < 100 ? Math.round(n) : Math.round(n / 5) * 5; }
    return { perKg: perKg, value: value, low: r(value * (1 - s)), high: r(value * (1 + s)) };
  },

  /* What a finished product order costs.
     o: { productId, qty, own: null | { fabric, condition, size } } */
  order: function (o) {
    var p = KW.productById(o.productId), qty = Math.max(1, Math.floor(Number(o.qty) || 1));
    var base = p.price * qty, fabricKg = p.fabricKg * qty, credit = 0;
    if (o.own) {
      var worth = KW.pricing.scraps({ fabric: o.own.fabric, condition: o.own.condition, size: o.own.size, kg: fabricKg }).value;
      credit = Math.min(worth, base * KW.config.ownFabricMaxCredit);
    }
    var tier = KW.config.bulkDiscounts.find(function (t) { return qty >= t[0]; });
    var rate = tier ? tier[1] : 0, discount = (base - credit) * rate;
    return { product: p, qty: qty, base: base, fabricKg: fabricKg, credit: credit, rate: rate, discount: discount, total: base - credit - discount };
  }
};
