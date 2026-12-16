/* Liquid glass.
   Any element with the attribute data-glass bends what is behind it near its edges, the way
   a thick glass slab does. For each element we draw a displacement map from its rounded
   outline and feed it to an SVG filter used as a backdrop-filter.
   Only Chromium browsers can do this. Others keep the frosted look set in css/glass.css. */
window.KW = window.KW || {};

(function () {
  var brands = navigator.userAgentData && navigator.userAgentData.brands;
  var chromium = brands ? brands.some(function (b) { return /Chromium/.test(b.brand); }) : /Chrome\//.test(navigator.userAgent);
  if (!chromium || !window.ResizeObserver) { KW.glass = function () {}; return; }

  var NS = "http://www.w3.org/2000/svg", count = 0, svg;

  function node(name, attrs, parent) {
    var n = document.createElementNS(NS, name);
    for (var k in attrs) n.setAttribute(k, attrs[k]);
    parent.appendChild(n);
    return n;
  }

  /* Red and green hold the sideways and vertical bend. 128 means "leave it alone". */
  function map(w, h, r, bezel) {
    var s = Math.min(1, 420 / Math.max(w, h)), W = Math.max(2, Math.round(w * s)), H = Math.max(2, Math.round(h * s));
    var c = document.createElement("canvas"); c.width = W; c.height = H;
    var ctx = c.getContext("2d"), img = ctx.createImageData(W, H), i = 0;
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++, i += 4) {
      var px = (x + 0.5) / s - w / 2, py = (y + 0.5) / s - h / 2;
      var qx = Math.abs(px) - (w / 2 - r), qy = Math.abs(py) - (h / 2 - r), nx = 0, ny = 0, d;
      if (qx > 0 && qy > 0) { var l = Math.sqrt(qx * qx + qy * qy) || 1; d = r - l; nx = qx / l; ny = qy / l; }
      else if (qx > qy) { d = r - qx; nx = 1; }
      else { d = r - qy; ny = 1; }
      var t = Math.max(0, Math.min(1, 1 - d / bezel)), bend = 1 - Math.sqrt(1 - t * t);   /* circular bevel */
      img.data[i] = 128 - nx * (px < 0 ? -1 : 1) * bend * 127;
      img.data[i + 1] = 128 - ny * (py < 0 ? -1 : 1) * bend * 127;
      img.data[i + 2] = 128; img.data[i + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
    return c.toDataURL();
  }

  function build(el) {
    var w = Math.round(el.offsetWidth), h = Math.round(el.offsetHeight);
    if (!w || !h || (el._gw === w && el._gh === h)) return;
    el._gw = w; el._gh = h;
    if (!el._gid) el._gid = "kw-glass-" + (++count);
    var old = document.getElementById(el._gid); if (old) old.remove();

    var r = Math.min(parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, w / 2, h / 2);
    var bezel = Math.max(10, Math.min(r || 16, 34, h / 2)), blur = parseFloat(el.dataset.glass) || 5;
    var f = node("filter", { id: el._gid, x: 0, y: 0, width: w, height: h, filterUnits: "userSpaceOnUse", primitiveUnits: "userSpaceOnUse", "color-interpolation-filters": "sRGB" }, svg);
    node("feGaussianBlur", { "in": "SourceGraphic", stdDeviation: blur, result: "soft" }, f);
    node("feImage", { href: map(w, h, r, bezel), x: 0, y: 0, width: w, height: h, preserveAspectRatio: "none", result: "bend" }, f);
    node("feDisplacementMap", { "in": "soft", in2: "bend", scale: bezel * 2.4, xChannelSelector: "R", yChannelSelector: "G" }, f);
    el.style.backdropFilter = "url(#" + el._gid + ") saturate(1.5)";
  }

  var ro = new ResizeObserver(function (list) { list.forEach(function (e) { build(e.target); }); });

  KW.glass = function (root) {
    if (!svg) {
      svg = document.createElementNS(NS, "svg");
      svg.setAttribute("aria-hidden", "true"); svg.setAttribute("width", 0); svg.setAttribute("height", 0);
      svg.style.position = "absolute";
      document.body.appendChild(svg);
    }
    KW.$$("[data-glass]", root).forEach(function (el) { if (!el._gseen) { el._gseen = 1; ro.observe(el); } });
  };
})();

document.addEventListener("DOMContentLoaded", function () { KW.glass(document); });
