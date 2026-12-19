/* Finished products. Prices are the team's own price list of December 2026.
   fabricKg is the approximate cloth each piece uses: an assumption, check it with the makers. */
window.KW = window.KW || {};

KW.categories = {
  bags: "Bags",
  living: "Living",
  storage: "Storage and desk",
  decor: "Décor",
  wear: "Wear and jewellery",
  gifts: "Gifts and pets"
};

KW.products = [
  /* Prototypes made by the Kala Weave team (team: true): shown first, and under "Newest" in the shop (shop.html#new).
     Their pictures are photos with a background, so they fill the whole tile. */
  { id: "folding-divider", team: true, name: "Folding room divider", price: 6999, cat: "decor", fabricKg: 1.2, desc: "Full size, three hinged wooden panels filled with cream mesh, eyelet lace and embroidered cotton offcuts." },
  { id: "l-sofa-set", team: true, name: "L-shape sofa and cushion set", price: 7499, cat: "living", fabricKg: 3, desc: "Olive L-shaped sofa with five pink cushions and a fabric-wrapped box table." },
  { id: "quilt-cushion-set", team: true, name: "Patchwork quilt and cushion set", price: 5499, cat: "living", fabricKg: 2, desc: "Indigo-print patchwork quilt over a layered under-quilt, with a plum cushion." },
  { id: "floor-lamp", team: true, name: "Fabric shade floor lamp", price: 1599, cat: "decor", fabricKg: 0.4, desc: "Patchwork shade of printed and dotted cotton on a turned wooden stand." },
  { id: "tieback-curtains", team: true, name: "Embroidered tie-back curtains, pair", price: 849, cat: "decor", fabricKg: 1.5, desc: "Two floral curtains with matching fabric tie-backs." },
  { id: "diamond-hanging", team: true, name: "Diamond wall hanging", price: 949, cat: "decor", fabricKg: 0.2, desc: "Five padded fabric diamonds in white, grey and blue on a wooden rod." },
  { id: "basket-coaster-set", team: true, name: "Braided basket and coaster set", price: 799, cat: "storage", fabricKg: 0.6, desc: "A coiled basket and a round coaster, braided from white and grey cloth strips." },
  { id: "patchwork-tote", team: true, name: "Patchwork tote bag", price: 699, cat: "bags", fabricKg: 0.5, desc: "Squares of blue, cream and printed cotton, with pink handles and a contrast base." },
  { id: "applique-journal", team: true, name: "Fabric appliqué journal", price: 299, cat: "storage", fabricKg: 0.15, desc: "Striped cloth cover with a stitched heart appliqué." },
  { id: "planter-plant", team: true, name: "Braided planter with plant", price: 399, cat: "decor", fabricKg: 0.3, desc: "White cloth strips braided and coiled into a pot. A money plant comes with it." },

  { id: "tote-bag", name: "Tote bag", price: 499, cat: "bags", fabricKg: 0.5, desc: "Sturdy patchwork denim with canvas handles. Takes a laptop, lunch and the groceries." },
  { id: "sling-bag", name: "Sling bag", price: 599, cat: "bags", fabricKg: 0.4, desc: "Compact flap bag with a long strap, pieced from denim offcuts." },
  { id: "backpack", name: "Backpack", price: 999, cat: "bags", fabricKg: 0.9, desc: "Everyday backpack with a front pocket and padded straps." },
  { id: "laptop-sleeve", name: "Laptop sleeve", price: 399, cat: "bags", fabricKg: 0.35, desc: "Padded denim sleeve with a tab closure." },
  { id: "pouch-set", name: "Pouch set", price: 299, cat: "bags", fabricKg: 0.2, desc: "Two zip pouches made from the smallest scraps we keep." },

  { id: "pouf", name: "Patchwork pouf", price: 549, cat: "living", fabricKg: 1.6, desc: "A square floor pouf pieced from forty-odd patches. No two match." },
  { id: "floor-cushion", name: "Floor cushion", price: 599, cat: "living", fabricKg: 1.2, desc: "Round, deep and wedge-cut, for low seating." },
  { id: "bean-bag", name: "Bean bag", price: 1499, cat: "living", fabricKg: 2.5, desc: "Full-size denim bean bag in three shades of indigo." },
  { id: "footstool", name: "Footstool", price: 699, cat: "living", fabricKg: 0.6, desc: "Upholstered woven top on solid wooden legs." },
  { id: "cushion-cover", name: "Cushion cover", price: 249, cat: "living", fabricKg: 0.35, desc: "Patchwork cover with one bright panel." },
  { id: "quilted-blanket", name: "Quilted blanket", price: 1499, cat: "living", fabricKg: 1.8, desc: "Warm, layered and quilted edge to edge." },
  { id: "rug", name: "Rag rug", price: 299, cat: "living", fabricKg: 1.5, desc: "Flat-woven from torn strips, with a fringe at both ends." },
  { id: "braided-rug", name: "Braided mat", price: 299, cat: "living", fabricKg: 1.4, desc: "Scrap strips braided, coiled and stitched into a round." },
  { id: "yoga-mat", name: "Yoga mat", price: 499, cat: "living", fabricKg: 1.3, desc: "Quilted cloth mat that rolls up small." },

  { id: "storage-basket", name: "Storage basket", price: 399, cat: "storage", fabricKg: 0.6, desc: "Foldable basket with a carry handle." },
  { id: "laundry-hamper", name: "Laundry hamper", price: 499, cat: "storage", fabricKg: 0.9, desc: "Tall hamper with a stiffened rim." },
  { id: "bedside-organiser", name: "Bedside organiser", price: 399, cat: "storage", fabricKg: 0.5, desc: "Eight pockets that hang beside the bed." },
  { id: "wall-pockets", name: "Wall storage pockets", price: 349, cat: "storage", fabricKg: 0.4, desc: "Smart storage for small walls." },
  { id: "desk-organizer", name: "Desk organiser", price: 399, cat: "storage", fabricKg: 0.25, desc: "A pair of denim pen pots." },
  { id: "diary-cover", name: "Fabric diary cover", price: 189, cat: "storage", fabricKg: 0.15, desc: "Slips over a standard diary." },
  { id: "lap-desk", name: "Lap desk cushion", price: 599, cat: "storage", fabricKg: 0.8, desc: "Work comfortably anywhere, wrist roll included." },

  { id: "wall-hanging", name: "Wall hanging", price: 399, cat: "decor", fabricKg: 0.4, desc: "Woven and knotted from yarn ends and strips." },
  { id: "lampshade", name: "Designer lampshade", price: 599, cat: "decor", fabricKg: 0.3, desc: "Patchwork shade that glows like stained glass." },
  { id: "room-divider", name: "Room divider", price: 6999, cat: "decor", fabricKg: 2.2, desc: "Wood-framed panels woven from scrap strips." },
  { id: "fabric-planter", name: "Fabric planter", price: 299, cat: "decor", fabricKg: 0.35, desc: "Lined denim sleeve for a potted plant." },
  { id: "table-runner", name: "Table runner", price: 349, cat: "decor", fabricKg: 0.4, desc: "Long stripes cut from selvedge edges." },
  { id: "coasters", name: "Coasters", price: 249, cat: "decor", fabricKg: 0.08, desc: "Flower-cut coasters. Small pieces, big impact." },
  { id: "pot-holders", name: "Pot holders", price: 195, cat: "decor", fabricKg: 0.15, desc: "Thick quilted squares for hot handles." },

  { id: "hat", name: "Bucket hat", price: 399, cat: "wear", fabricKg: 0.2, desc: "Six-panel patchwork hat." },
  { id: "scarf", name: "Scarf or stole", price: 349, cat: "wear", fabricKg: 0.3, desc: "Soft pieced stole made from upcycled cloth." },
  { id: "bangles", name: "Fabric bangle set", price: 359, cat: "wear", fabricKg: 0.05, desc: "Wrapped bangles made from printed strips." },
  { id: "necklace", name: "Beaded fabric necklace", price: 649, cat: "wear", fabricKg: 0.05, desc: "Cloth discs and beads around a stitched pendant." },
  { id: "tassel-earrings", name: "Tassel earrings", price: 189, cat: "wear", fabricKg: 0.02, desc: "Thread-end tassels on a wooden bead." },

  { id: "soft-toy", name: "Soft toy", price: 499, cat: "gifts", fabricKg: 0.25, desc: "A patchwork bear, stuffed with shredded offcuts." },
  { id: "pet-bed", name: "Pet bed", price: 749, cat: "gifts", fabricKg: 1.5, desc: "Round bolster bed for cats and small dogs." },
  { id: "gift-hamper", name: "Gift hamper", price: 899, cat: "gifts", fabricKg: 0.3, desc: "A fabric-wrapped box of small Kala Weave pieces." }
];

KW.productById = function (id) { return KW.products.find(function (p) { return p.id === id; }); };
