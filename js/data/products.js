/* Finished products. Prices started from the Kala Weave catalogue and were lowered in December 2026
   after comparing similar items sold in India.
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
  { id: "tote-bag", name: "Tote bag", price: 699, cat: "bags", fabricKg: 0.5, desc: "Sturdy patchwork denim with canvas handles. Takes a laptop, lunch and the groceries." },
  { id: "sling-bag", name: "Sling bag", price: 899, cat: "bags", fabricKg: 0.4, desc: "Compact flap bag with a long strap, pieced from denim offcuts." },
  { id: "backpack", name: "Backpack", price: 1299, cat: "bags", fabricKg: 0.9, desc: "Everyday backpack with a front pocket and padded straps." },
  { id: "laptop-sleeve", name: "Laptop sleeve", price: 599, cat: "bags", fabricKg: 0.35, desc: "Padded denim sleeve with a tab closure." },
  { id: "pouch-set", name: "Pouch set", price: 299, cat: "bags", fabricKg: 0.2, desc: "Two zip pouches made from the smallest scraps we keep." },

  { id: "pouf", name: "Patchwork pouf", price: 550, cat: "living", fabricKg: 1.6, desc: "A square floor pouf pieced from forty-odd patches. No two match." },
  { id: "floor-cushion", name: "Floor cushion", price: 699, cat: "living", fabricKg: 1.2, desc: "Round, deep and wedge-cut, for low seating." },
  { id: "bean-bag", name: "Bean bag", price: 1799, cat: "living", fabricKg: 2.5, desc: "Full-size denim bean bag in three shades of indigo." },
  { id: "footstool", name: "Footstool", price: 699, cat: "living", fabricKg: 0.6, desc: "Upholstered woven top on solid wooden legs." },
  { id: "cushion-cover", name: "Cushion cover", price: 499, cat: "living", fabricKg: 0.35, desc: "Patchwork cover with one bright panel." },
  { id: "quilted-blanket", name: "Quilted blanket", price: 1499, cat: "living", fabricKg: 1.8, desc: "Warm, layered and quilted edge to edge." },
  { id: "rug", name: "Rag rug", price: 599, cat: "living", fabricKg: 1.5, desc: "Flat-woven from torn strips, with a fringe at both ends." },
  { id: "braided-rug", name: "Braided mat", price: 799, cat: "living", fabricKg: 1.4, desc: "Scrap strips braided, coiled and stitched into a round." },
  { id: "yoga-mat", name: "Yoga mat", price: 649, cat: "living", fabricKg: 1.3, desc: "Quilted cloth mat that rolls up small." },

  { id: "storage-basket", name: "Storage basket", price: 399, cat: "storage", fabricKg: 0.6, desc: "Foldable basket with a carry handle." },
  { id: "laundry-hamper", name: "Laundry hamper", price: 599, cat: "storage", fabricKg: 0.9, desc: "Tall hamper with a stiffened rim." },
  { id: "bedside-organiser", name: "Bedside organiser", price: 399, cat: "storage", fabricKg: 0.5, desc: "Eight pockets that hang beside the bed." },
  { id: "wall-pockets", name: "Wall storage pockets", price: 349, cat: "storage", fabricKg: 0.4, desc: "Smart storage for small walls." },
  { id: "desk-organizer", name: "Desk organiser", price: 399, cat: "storage", fabricKg: 0.25, desc: "A pair of denim pen pots." },
  { id: "diary-cover", name: "Fabric diary cover", price: 249, cat: "storage", fabricKg: 0.15, desc: "Slips over a standard diary." },
  { id: "lap-desk", name: "Lap desk cushion", price: 699, cat: "storage", fabricKg: 0.8, desc: "Work comfortably anywhere, wrist roll included." },

  { id: "wall-hanging", name: "Wall hanging", price: 399, cat: "decor", fabricKg: 0.4, desc: "Woven and knotted from yarn ends and strips." },
  { id: "lampshade", name: "Designer lampshade", price: 899, cat: "decor", fabricKg: 0.3, desc: "Patchwork shade that glows like stained glass." },
  { id: "room-divider", name: "Room divider", price: 2499, cat: "decor", fabricKg: 2.2, desc: "Wood-framed panels woven from scrap strips." },
  { id: "fabric-planter", name: "Fabric planter", price: 399, cat: "decor", fabricKg: 0.35, desc: "Lined denim sleeve for a potted plant." },
  { id: "table-runner", name: "Table runner", price: 449, cat: "decor", fabricKg: 0.4, desc: "Long stripes cut from selvedge edges." },
  { id: "coasters", name: "Coasters", price: 149, cat: "decor", fabricKg: 0.08, desc: "Flower-cut coasters. Small pieces, big impact." },
  { id: "pot-holders", name: "Pot holders", price: 249, cat: "decor", fabricKg: 0.15, desc: "Thick quilted squares for hot handles." },

  { id: "hat", name: "Bucket hat", price: 399, cat: "wear", fabricKg: 0.2, desc: "Six-panel patchwork hat." },
  { id: "scarf", name: "Scarf or stole", price: 499, cat: "wear", fabricKg: 0.3, desc: "Soft pieced stole made from upcycled cloth." },
  { id: "bangles", name: "Fabric bangle set", price: 349, cat: "wear", fabricKg: 0.05, desc: "Wrapped bangles made from printed strips." },
  { id: "necklace", name: "Beaded fabric necklace", price: 649, cat: "wear", fabricKg: 0.05, desc: "Cloth discs and beads around a stitched pendant." },
  { id: "tassel-earrings", name: "Tassel earrings", price: 249, cat: "wear", fabricKg: 0.02, desc: "Thread-end tassels on a wooden bead." },

  { id: "soft-toy", name: "Soft toy", price: 399, cat: "gifts", fabricKg: 0.25, desc: "A patchwork bear, stuffed with shredded offcuts." },
  { id: "pet-bed", name: "Pet bed", price: 749, cat: "gifts", fabricKg: 1.5, desc: "Round bolster bed for cats and small dogs." },
  { id: "gift-hamper", name: "Gift hamper", price: 899, cat: "gifts", fabricKg: 0.3, desc: "A fabric-wrapped box of small Kala Weave pieces." }
];

KW.productById = function (id) { return KW.products.find(function (p) { return p.id === id; }); };
