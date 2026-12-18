/* Cart and scrap listings, kept in this browser with localStorage.
   There is no server yet. To add one, replace read() and write() with API calls. */
window.KW = window.KW || {};

KW.store = (function () {
  var memory = {};
  function read(key) {
    try { var v = JSON.parse(localStorage.getItem("kw." + key)); return Array.isArray(v) ? v : []; }
    catch (e) { return memory[key] || []; }
  }
  function write(key, v) {
    memory[key] = v;
    try { localStorage.setItem("kw." + key, JSON.stringify(v)); return true; }
    catch (e) { return false; }
  }
  function changed() { document.dispatchEvent(new CustomEvent("kw:cart")); }

  return {
    /* cart lines: { key, type: "product" | "lot", id, qty } */
    cart: function () { return read("cart"); },
    add: function (type, id, qty) {
      var c = read("cart"), key = type + ":" + id, line = c.find(function (l) { return l.key === key; });
      if (line) line.qty = type === "lot" ? 1 : line.qty + (qty || 1);
      else c.push({ key: key, type: type, id: id, qty: qty || 1 });
      write("cart", c); changed();
    },
    setQty: function (key, qty) {
      var c = read("cart").map(function (l) { if (l.key === key) l.qty = qty; return l; }).filter(function (l) { return l.qty > 0; });
      write("cart", c); changed();
    },
    clear: function () { write("cart", []); changed(); },

    listings: function () { return read("listings"); },
    /* Returns false if the browser is out of space, usually because of a large photo. */
    addListing: function (l) {
      var before = read("listings");
      if (write("listings", [l].concat(before))) return true;
      write("listings", before); return false;
    },
    removeListing: function (id) {
      write("listings", read("listings").filter(function (l) { return l.id !== id; }));
      KW.store.setQty("lot:" + id, 0);
    },
    lots: function () { return read("listings").concat(KW.sampleLots); },

    /* Orders placed from this browser, newest first: { ref, t, total, items: [{ name, qty, total, img | fabric }] }.
       Where an order has got to is worked out from t on the tracking page. */
    orders: function () { return read("orders"); },
    addOrder: function (o) {
      write("orders", [o].concat(read("orders")).slice(0, 30));
      document.dispatchEvent(new CustomEvent("kw:orders"));
    }
  };
})();
