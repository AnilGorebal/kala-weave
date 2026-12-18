/* Points, coupons, scratch cards, milestones, free products and payouts. The rules are in js/data/rewards.js.
   Shopping points (side "shop") and seller points (side "sell") are separate balances.
   Like the bag, everything is kept in this browser with localStorage: there is no server yet.
   Every code, claim and payout request is written into a WhatsApp message, so it can be checked there.
   To add a server, replace read() and write(). */
window.KW = window.KW || {};

KW.rewards = (function () {
  var R = KW.rewardRules, KEY = "kw.rewards", DAY = 864e5, memory = null;

  function code() {
    var abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", n = new Uint32Array(6), out = "";
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(n);
    else for (var i = 0; i < 6; i++) n[i] = Math.floor(Math.random() * 1e9);
    for (var j = 0; j < 6; j++) out += abc[n[j] % abc.length];
    return "KW-" + out;
  }

  function fresh() {
    return { id: code(), log: [], coupons: [], cards: [],
      shop: { points: 0, orders: 0, spent: 0, done: [] },
      sell: { points: 0, offers: 0, kg: 0, done: [], paidOut: 0 } };
  }
  function write(s) {
    memory = s;
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) { /* kept in memory for this visit */ }
  }
  function read() {
    var s = null;
    try { s = JSON.parse(localStorage.getItem(KEY)); } catch (e) { s = memory; }
    if (!s || !s.id) { s = fresh(); write(s); }
    /* the first version had one balance, all of it from shopping */
    if (s.shop.points == null) { s.shop.points = s.points || 0; s.sell.points = 0; s.sell.paidOut = 0; delete s.points; write(s); }
    return s;
  }
  function save(s) { write(s); document.dispatchEvent(new CustomEvent("kw:rewards")); }

  /* ---------- words ---------- */
  function ordinal(n) {
    var t = n % 100, e = n % 10;
    return n + (t > 10 && t < 14 ? "th" : e === 1 ? "st" : e === 2 ? "nd" : e === 3 ? "rd" : "th");
  }
  function title(r) {
    var m = KW.money;
    return { points: "+" + r.value + " points", rate: Math.round(r.value * 100) + "% off", flat: m(r.value) + " off", gift: r.label, perKg: "+" + m(r.value) + " per kg" }[r.type];
  }
  function detail(r, side) {
    side = side || r.side;
    if (r.type === "points") return "Worth " + KW.money(r.value * R.pointValue) + ", added to your " + (side === "sell" ? "seller" : "shopping") + " points";
    if (r.type === "rate" || r.type === "flat") return r.minOrder ? "On one order of " + KW.money(r.minOrder) + " or more" : "On one order";
    if (r.type === "perKg") return "Added to your next scrap offer";
    return side === "sell" ? "Claimed with your next scrap offer" : "Sent with your next order";
  }
  function milestoneName(side, at) { return side === "shop" ? ordinal(at) + " order" : at + " kg offered"; }
  function date(t) { return new Date(t).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }); }

  /* ---------- changes ---------- */
  function addPoints(s, side, n, text) {
    if (!n) return;
    s[side].points = Math.max(0, s[side].points + n);
    s.log.unshift({ t: Date.now(), side: side, text: text, pts: n });
    if (s.log.length > 80) s.log.length = 80;
  }
  /* Points go straight on; anything else becomes a coupon with a code. */
  function grant(s, side, r, from, days, kind) {
    if (r.type === "points") { addPoints(s, side, r.value, from); return null; }
    var c = { id: code(), side: side, type: r.type, value: r.value || 0, minOrder: r.minOrder || 0, label: r.label || "", from: from, kind: kind || "",
      t: Date.now(), expires: Date.now() + (days || R.couponDays) * DAY, used: false };
    s.coupons.unshift(c);
    return c;
  }
  function reach(s, side, count) {
    return R[side].milestones.filter(function (m) {
      if (count < m.at || s[side].done.indexOf(m.at) > -1) return false;
      s[side].done.push(m.at);
      grant(s, side, m, "Milestone: " + milestoneName(side, m.at), null, "milestone");
      return true;
    });
  }
  function newCard(side, from) {
    var list = R[side].scratch, total = list.reduce(function (a, p) { return a + p.w; }, 0), roll = Math.random() * total, prize = list[list.length - 1];
    for (var i = 0; i < list.length; i++) { roll -= list[i].w; if (roll < 0) { prize = list[i]; break; } }
    var fabrics = Object.keys(KW.fabrics);
    return { id: code(), side: side, from: from, t: Date.now(), scratched: false, fabric: fabrics[Math.floor(Math.random() * fabrics.length)],
      prize: { type: prize.type, value: prize.value || 0, minOrder: prize.minOrder || 0, label: prize.label || "" } };
  }
  function usable(s, side) {
    var now = Date.now();
    return s.coupons.filter(function (c) { return !c.used && c.expires > now && c.side === side; });
  }
  function saving(c, amount) { return c.type === "rate" ? Math.round(amount * c.value) : c.type === "flat" ? Math.min(c.value, amount) : 0; }
  function markUsed(s, list) {
    list.forEach(function (c) { var x = s.coupons.find(function (y) { return y.id === c.id; }); if (x) x.used = true; });
  }

  return {
    rules: R, ordinal: ordinal, title: title, detail: detail, milestoneName: milestoneName, date: date,
    state: read,
    active: function (side) { return usable(read(), side); },

    /* What the bag costs after rewards.
       pick: { coupon: undefined for the best one, "" for none, or a coupon id; points: true to spend shopping points } */
    quote: function (subtotal, pick) {
      var s = read(), S = R.shop, all = usable(s, "shop"), balance = s.shop.points;
      var coupons = all.filter(function (c) { return (c.type === "rate" || c.type === "flat") && subtotal >= c.minOrder; });
      var best = coupons.slice().sort(function (a, b) { return saving(b, subtotal) - saving(a, subtotal); })[0] || null;
      var coupon = pick.coupon === "" ? null : coupons.find(function (c) { return c.id === pick.coupon; }) || best;
      var couponOff = coupon ? saving(coupon, subtotal) : 0, after = subtotal - couponOff;
      var canUse = balance >= S.redeemMin ? Math.min(balance, Math.floor(after * S.redeemMaxShare / R.pointValue)) : 0;
      var pointsUsed = pick.points ? canUse : 0, total = Math.max(0, after - pointsUsed * R.pointValue);
      return {
        id: s.id, balance: balance, subtotal: subtotal, coupons: coupons, coupon: coupon, couponOff: couponOff,
        canUse: canUse, pointsUsed: pointsUsed, pointsOff: pointsUsed * R.pointValue, total: total,
        gifts: all.filter(function (c) { return c.type === "gift"; }),
        earn: Math.floor(total / S.rupeesPerPoint), card: total >= S.scratchMin
      };
    },

    /* The order went to WhatsApp. Returns what was won. */
    ordered: function (q) {
      var s = read(), S = R.shop, won = { earned: q.earn, card: q.card, next: null, milestones: [] };
      markUsed(s, (q.coupon ? [q.coupon] : []).concat(q.gifts));
      if (q.pointsUsed) addPoints(s, "shop", -q.pointsUsed, "Spent on an order");
      s.shop.orders += 1;
      s.shop.spent += q.total;
      addPoints(s, "shop", q.earn, "Order of " + KW.money(q.total));
      if (q.total >= S.nextOrder.after) {
        s.coupons = s.coupons.filter(function (c) { return !(c.kind === "next" && c.side === "shop" && !c.used); });
        won.next = grant(s, "shop", S.nextOrder, "Thank you for your order", S.nextOrder.days, "next");
      }
      if (q.card) s.cards.unshift(newCard("shop", "Order of " + KW.money(q.total)));
      won.milestones = reach(s, "shop", s.shop.orders);
      save(s);
      return won;
    },

    /* What a scrap offer pays after rewards. value is the seller's own price for the lot. */
    sellQuote: function (kg, value, cash) {
      var s = read(), S = R.sell, all = usable(s, "sell"), balance = s.sell.points;
      var perKg = all.filter(function (c) { return c.type === "perKg"; }), rate = perKg.reduce(function (a, c) { return a + c.value; }, 0);
      var canCash = balance >= S.redeemMin ? Math.min(balance, Math.floor(value / R.pointValue)) : 0;
      var cashed = cash ? canCash : 0, bonus = Math.round(rate * kg);
      return {
        id: s.id, balance: balance, kg: kg, value: value, perKg: perKg, rate: rate, bonus: bonus,
        gifts: all.filter(function (c) { return c.type === "gift"; }),
        canCash: canCash, cashed: cashed, cashOff: cashed * R.pointValue, total: value + bonus + cashed * R.pointValue,
        earn: Math.round(kg * S.pointsPerKg), card: kg >= S.scratchMinKg
      };
    },

    /* The offer went to WhatsApp. Returns what was won. */
    offered: function (q) {
      var s = read(), S = R.sell, won = { earned: q.earn, card: q.card, next: null, milestones: [] };
      markUsed(s, q.perKg.concat(q.gifts));
      if (q.cashed) addPoints(s, "sell", -q.cashed, "Added to a scrap payout");
      s.sell.offers += 1;
      s.sell.kg = Math.round((s.sell.kg + q.kg) * 10) / 10;
      addPoints(s, "sell", q.earn, q.kg + " kg of scraps offered");
      won.next = grant(s, "sell", S.nextOffer, "Thank you for your scraps", S.nextOffer.days, "next");
      if (q.card) s.cards.unshift(newCard("sell", q.kg + " kg of scraps offered"));
      won.milestones = reach(s, "sell", s.sell.kg);
      save(s);
      return won;
    },

    /* Products a seller can take for points, with their price in points. */
    freeProducts: function () {
      return R.sell.freeProducts.map(function (id) {
        var p = KW.productById(id);
        return p && { product: p, points: Math.round(p.price * R.sell.productRate) };
      }).filter(Boolean);
    },
    /* A seller asked for a free product. Returns the points spent, or 0 if they do not have enough. */
    claim: function (id) {
      var s = read(), item = this.freeProducts().find(function (x) { return x.product.id === id; });
      if (!item || s.sell.points < item.points) return 0;
      addPoints(s, "sell", -item.points, "Free " + item.product.name.toLowerCase());
      save(s);
      return item.points;
    },
    /* A seller asked for points to be paid to their bank or UPI. Returns false if the amount is not allowed. */
    withdraw: function (points) {
      var s = read();
      if (points < R.sell.withdrawMin || points > s.sell.points) return false;
      addPoints(s, "sell", -points, "Sent to your bank (" + KW.money(points * R.pointValue) + ")");
      s.sell.paidOut = (s.sell.paidOut || 0) + points;
      save(s);
      return true;
    },

    /* Reveal a scratch card and hand over its prize. */
    scratch: function (id) {
      var s = read(), c = s.cards.find(function (x) { return x.id === id; });
      if (!c || c.scratched) return c;
      c.scratched = true;
      var coupon = grant(s, c.side, c.prize, "Scratch card", null, "scratch");
      if (coupon) c.code = coupon.id;
      save(s);
      return c;
    }
  };
})();
