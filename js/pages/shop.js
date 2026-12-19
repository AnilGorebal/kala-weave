/* Shop: filter, search, sort, and a detail panel for each product. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$, cats = $("#cats"), grid = $("#grid"), dlg = $("#item"), opener = null;
  function fromHash() { var h = location.hash.slice(1); return KW.categories[h] || h === "new" ? h : ""; }
  var cat = fromHash();

  cats.innerHTML = [["", "All"], ["new", "Newest"]].concat(Object.keys(KW.categories).map(function (k) { return [k, KW.categories[k]]; }))
    .map(function (c) { return '<button class="chip" type="button" data-cat="' + c[0] + '">' + c[1] + "</button>"; }).join("");

  function render() {
    var q = $("#search").value.trim().toLowerCase(), sort = $("#sort").value;
    var list = KW.products.filter(function (p) {
      return (!cat || p.cat === cat || (cat === "new" && p.team)) && (!q || (p.name + " " + p.desc + " " + KW.categories[p.cat]).toLowerCase().indexOf(q) > -1);
    });
    if (sort) list.sort(function (a, b) { return sort === "low" ? a.price - b.price : b.price - a.price; });
    KW.$$(".chip", cats).forEach(function (b) { b.setAttribute("aria-pressed", String(b.dataset.cat === cat)); });
    $("#found").textContent = list.length ? list.length + (list.length === 1 ? " product" : " products") : "Nothing matches that. Try another word or category.";
    grid.innerHTML = list.map(KW.productCard).join("");
  }

  cats.addEventListener("click", function (e) {
    var b = e.target.closest("[data-cat]"); if (!b) return;
    cat = b.dataset.cat; history.replaceState(null, "", location.pathname + (cat ? "#" + cat : "")); render();
  });
  $("#search").addEventListener("input", render);
  $("#sort").addEventListener("change", render);
  window.addEventListener("hashchange", function () { cat = fromHash(); render(); });

  function open(id) {
    var p = KW.productById(id); if (!p) return;
    dlg.innerHTML = '<button class="icon-btn item__close" type="button" data-close>' + KW.icon("close") + '<span class="sr">Close</span></button>' +
      '<div class="item__in"><div class="product__pic">' + KW.productImage(p, false) + '</div><div class="item__text">' +
      '<h2 id="item-name">' + p.name + '</h2><p class="lead">' + p.desc + '</p><p class="item__price num">' + KW.money(p.price) + "</p>" +
      '<dl class="item__facts"><div><dt>Category</dt><dd>' + KW.categories[p.cat] + "</dd></div>" + "<div><dt>Scrap cloth used</dt><dd>about " + (p.fabricKg < 1 ? Math.round(p.fabricKg * 1000) + " g" : p.fabricKg + " kg") + "</dd></div></dl>" +
      '<div class="row"><button class="btn" type="button" data-add-product="' + p.id + '" data-close>Add to bag</button><a class="btn btn--quiet" href="estimate.html?product=' + p.id + '#make">Use my own cloth</a></div></div></div>';
    dlg.showModal();
  }
  grid.addEventListener("click", function (e) {
    var a = e.target.closest("[data-item]"); if (!a || e.ctrlKey || e.metaKey) return;
    e.preventDefault(); opener = a; open(a.dataset.item);
  });
  dlg.addEventListener("click", function (e) { if (e.target === dlg || e.target.closest("[data-close]")) dlg.close(); });
  dlg.addEventListener("close", function () { if (opener && opener.isConnected) opener.focus(); });

  render();
  var asked = new URLSearchParams(location.search).get("item");
  if (asked) open(asked);
});
