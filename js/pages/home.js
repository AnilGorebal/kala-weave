/* Home page: product rail, process thread, quick estimate, bulk table. */
document.addEventListener("DOMContentLoaded", function () {
  var $ = KW.$;

  var featured = KW.products.filter(function (p) { return p.team; }).map(function (p) { return p.id; })   /* the team's prototypes first */
    .concat(["sling-bag", "floor-cushion", "room-divider", "wall-hanging", "backpack", "cushion-cover", "braided-rug", "pouch-set", "lampshade", "footstool"]);
  $("#rail").innerHTML = featured.map(function (id) { return KW.productCard(KW.productById(id)); }).join("");
  $("#rail-count").textContent = KW.products.length;

  /* scattered cloth on the "sell" tile, redrawn when the tile changes size */
  var door = $("#door-scraps"), w = 0;
  new ResizeObserver(function () {
    if (door.offsetWidth === w || !door.offsetWidth) return;
    w = door.offsetWidth; KW.fabric.scatter(door, 24);
  }).observe(door);

  /* sew the thread as the steps scroll past */
  var steps = $("#steps"), ticking = false;
  function sew() {
    ticking = false;
    var r = steps.getBoundingClientRect(), done = (window.innerHeight * 0.62 - r.top) / r.height;
    steps.style.setProperty("--sewn", (KW.reducedMotion() ? 100 : Math.max(0, Math.min(1, done)) * 100) + "%");
  }
  window.addEventListener("scroll", function () { if (!ticking) { ticking = true; requestAnimationFrame(sew); } }, { passive: true });
  sew();

  /* quick estimate */
  var fabric = $("#q-fabric"), kg = $("#q-kg");
  fabric.innerHTML = Object.keys(KW.fabrics).map(function (k) { return '<option value="' + k + '">' + KW.fabrics[k].name + "</option>"; }).join("");
  function quick() {
    var e = KW.pricing.scraps({ fabric: fabric.value, kg: kg.value, condition: "clean", size: "medium" });
    $("#q-kg-out").textContent = kg.value + " kg";
    kg.style.setProperty("--p", (kg.value - kg.min) / (kg.max - kg.min) * 100 + "%");
    $("#q-value").textContent = KW.money(e.low) + " to " + KW.money(e.high);
    $("#q-link").href = "estimate.html?fabric=" + fabric.value + "&kg=" + kg.value;
  }
  fabric.addEventListener("change", quick); kg.addEventListener("input", quick); quick();

  var tiers = KW.config.bulkDiscounts.slice().reverse();
  $("#bulk-rows").innerHTML = tiers.map(function (t) {
    return '<tr><th scope="row">' + t[0] + ' or more pieces</th><td class="num">' + Math.round(t[1] * 100) + "% off</td></tr>";
  }).join("");
});
