/* Header and footer shared by every page. Loaded right after <body> opens. */
window.KW = window.KW || {};

(function () {
  var page = document.body.dataset.page;
  var links = [
    ["shop", "shop.html", "Shop"],
    ["marketplace", "marketplace.html", "Buy and sell scraps"],
    ["estimate", "estimate.html", "Estimate cost"],
    ["orders", "orders.html", "Track order"],
    ["about", "about.html", "About us"]
  ];
  var nav = links.map(function (l) {
    return '<a href="' + l[1] + '"' + (l[0] === page ? ' aria-current="page"' : "") + ">" + l[2] + "</a>";
  }).join("");

  document.body.insertAdjacentHTML("afterbegin",
    '<a class="skip" href="#main">Skip to content</a>' +
    '<header class="site-header glass" data-glass="4">' +
      '<a class="brand" href="index.html" aria-label="Kala Weave, home">' +
        '<img class="brand__mark" src="assets/brand/kala-weave-mark.svg" alt="" width="46" height="24">' +
        '<img class="brand__word" src="assets/brand/kala-weave-wordmark.svg" alt="" width="120" height="14"></a>' +
      '<nav class="site-nav" aria-label="Main">' + nav + "</nav>" +
      '<a class="icon-btn" id="rewards-link" href="rewards.html"' + (page === "rewards" ? ' aria-current="page"' : "") + ">" + KW.icon("gift") + '<span class="sr" id="rewards-label">Rewards</span><span class="count count--gold" id="rewards-count" hidden></span></a>' +
      '<button class="icon-btn" id="cart-open" type="button" aria-haspopup="dialog">' + KW.icon("bag") + '<span class="sr" id="cart-label">Bag, empty</span><span class="count" id="cart-count" hidden></span></button>' +
      '<button class="icon-btn menu-btn" id="menu-btn" type="button" aria-expanded="false" aria-controls="menu">' + KW.icon("menu") + '<span class="sr">Menu</span></button>' +
    "</header>" +
    '<nav class="menu glass glass--solid" id="menu" aria-label="Menu" hidden>' + nav + "</nav>");

  var btn = KW.$("#menu-btn"), menu = KW.$("#menu");
  function toggle(open) { menu.hidden = !open; btn.setAttribute("aria-expanded", String(open)); }
  btn.addEventListener("click", function () { toggle(menu.hidden); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) toggle(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && !menu.hidden) { toggle(false); btn.focus(); } });
  document.addEventListener("click", function (e) { if (!menu.hidden && !e.target.closest("#menu, #menu-btn")) toggle(false); });

  document.addEventListener("DOMContentLoaded", function () {
    var c = KW.config, contact = [];
    if (c.whatsapp) contact.push('<a href="https://wa.me/' + c.whatsapp + '">WhatsApp</a>');
    if (c.email) contact.push('<a href="mailto:' + c.email + '">' + c.email + "</a>");
    if (c.instagram) contact.push('<a href="' + c.instagram + '">Instagram</a>');

    document.body.insertAdjacentHTML("beforeend",
      '<footer class="site-footer"><div class="wrap">' +
        '<div class="site-footer__top">' +
          '<p class="site-footer__line">Every thread<br>has a soul.</p>' +
          '<div class="site-footer__cols">' +
            "<div><h2>Scraps</h2>" +
              '<a href="marketplace.html#sell">Sell scraps</a><a href="marketplace.html">Buy scraps</a><a href="estimate.html">Estimate cost</a></div>' +
            "<div><h2>Products</h2>" +
              '<a href="shop.html">Shop all</a><a href="shop.html#bags">Bags</a><a href="shop.html#living">Living</a><a href="shop.html#wear">Wear and jewellery</a><a href="orders.html">Track your order</a></div>' +
            "<div><h2>Kala Weave</h2>" +
              '<a href="about.html">About us</a><a href="index.html#process">How it works</a><a href="index.html#bulk">Bulk orders</a><a href="rewards.html">Rewards</a><a href="faq.html">Questions</a><a href="policies.html">Returns and privacy</a>' + contact.join("") + "</div>" +
          "</div></div>" +
        '<div class="site-footer__base"><img src="assets/brand/kala-weave-mark.svg" alt="" width="58" height="31"><p>' + c.area + "</p><p>Working toward UN SDG 12, responsible consumption and production</p></div>" +
      "</div></footer>");

    /* Points in the label, and a badge while scratch cards are waiting. */
    function rewards() {
      if (!KW.rewards) return;
      var s = KW.rewards.state(), cards = s.cards.filter(function (x) { return !x.scratched; }).length, badge = KW.$("#rewards-count");
      badge.hidden = !cards; badge.textContent = cards;
      KW.$("#rewards-label").textContent = "Rewards, " + (s.shop.points + s.sell.points) + " points" + (cards ? ", " + cards + (cards === 1 ? " card" : " cards") + " to scratch" : "");
    }
    document.addEventListener("kw:rewards", rewards);
    rewards();
  });
})();
