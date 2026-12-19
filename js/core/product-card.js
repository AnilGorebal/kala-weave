/* One product tile. Photos cropped at the base sit on the tile's bottom edge; whole cut-outs float. */
window.KW = window.KW || {};

KW.wholeProducts = ["tote-bag", "pouf", "pet-bed", "soft-toy", "pouch-set", "wall-hanging", "rug", "braided-rug", "room-divider", "footstool", "bangles", "necklace", "tassel-earrings", "laptop-sleeve", "sling-bag", "floor-cushion", "cushion-cover", "diary-cover", "wall-pockets", "lap-desk", "yoga-mat"];

KW.productImage = function (p, lazy) {
  var cls = p.team || p.id === "pot-holders" ? "is-photo" : KW.wholeProducts.indexOf(p.id) > -1 ? "is-whole" : "";
  return '<img class="' + cls + '" src="assets/products/' + p.id + '.webp" alt="" ' + (lazy === false ? "" : 'loading="lazy" ') + 'decoding="async">';
};

KW.productCard = function (p) {
  return '<article class="product"><div class="product__pic">' + KW.productImage(p) + "</div>" +
    '<div class="product__text"><h3 class="product__name" style="font-size:1rem"><a class="product__open" href="shop.html?item=' + p.id + '" data-item="' + p.id + '">' + p.name + '</a></h3><p class="product__price num">' + KW.money(p.price) + "</p></div>" +
    '<button class="add" type="button" data-add-product="' + p.id + '" aria-label="Add ' + p.name.toLowerCase() + ' to bag">' + KW.icon("plus") + "</button></article>";
};
