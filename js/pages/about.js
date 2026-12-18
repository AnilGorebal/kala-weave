/* About us: fills in the figures that come from the site's own data, the team and the contact links. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, esc = KW.esc, money = KW.money, c = KW.config;

  KW.$$("[data-tick]").forEach(function (el) { el.outerHTML = KW.icon("check"); });
  KW.$$("[data-leaf]").forEach(function (el) { el.outerHTML = KW.icon("leaf"); });

  var prices = KW.products.map(function (p) { return p.price; });
  $("#m-range").textContent = money(Math.min.apply(null, prices)) + " to " + money(Math.max.apply(null, prices));
  $("#m-products").textContent = KW.products.length + " pieces across bags, furniture, décor, storage, jewellery and gifts, sold on this site and at pop-up markets.";
  $("#m-bulk").textContent = "Up to " + Math.round(Math.max.apply(null, c.bulkDiscounts.map(function (t) { return t[1]; })) * 100) + "% off";

  if (KW.team.length) {
    $("#team-sec").hidden = false;
    $("#team").innerHTML = KW.team.map(function (p) {
      var initials = p.name.split(/\s+/).map(function (w) { return w[0]; }).slice(0, 2).join("").toUpperCase();
      return '<div class="person"><span class="person__face">' + (p.photo ? '<img src="' + esc(p.photo) + '" alt="">' : esc(initials)) + "</span>" +
        "<b>" + esc(p.name) + '</b><span class="muted">' + esc(p.role || "") + "</span></div>";
    }).join("");
  }

  var links = [];
  if (c.whatsapp) links.push('<a class="btn" target="_blank" rel="noopener" href="' + KW.whatsapp("Hello Kala Weave, ") + '">Message us on WhatsApp</a>');
  if (c.email) links.push('<a class="btn btn--quiet" href="mailto:' + esc(c.email) + '">' + esc(c.email) + "</a>");
  if (c.instagram) links.push('<a class="btn btn--quiet" target="_blank" rel="noopener" href="' + esc(c.instagram) + '">Instagram</a>');
  links.push('<a class="btn btn--quiet" href="faq.html">Common questions</a>');
  $("#contact").innerHTML = links.join("");
  $("#contact-lead").textContent = "We are based in " + c.area + ". Write to us with questions, bulk orders or scraps you want to give away.";
});
