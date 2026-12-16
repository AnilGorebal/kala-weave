/* Procedural cloth. Every swatch on the site (hero scraps, listings, filters) is drawn here.
   A pattern returns [light, mask] for a pixel: light is the weave shading around 1,
   mask (0 to 1) is how much of the accent colour shows. */
window.KW = window.KW || {};

KW.fabric = (function () {
  var TAU = Math.PI * 2;

  function hash(x, y) {
    var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
    return n - Math.floor(n);
  }
  /* Over-under threads, with each thread slightly different from the next. */
  function weave(x, y) {
    var over = ((x >> 1) + (y >> 1)) & 1;
    return 0.93 + (over ? 0.07 : -0.05) + (hash(x >> 1, 7) - 0.5) * 0.09 + (hash(3, y >> 1) - 0.5) * 0.09;
  }
  function soft(d, w) { return Math.max(0, Math.min(1, 0.5 - d / w)); }

  /* All patterns tile on 256px. */
  var patterns = {
    plain: function (x, y) { return [weave(x, y), 0]; },
    twill: function (x, y) {
      var diag = (x + y * 2) % 8;
      return [0.9 + (diag < 4 ? 0.1 : -0.05) + (hash(x >> 1, 1) - 0.5) * 0.16, diag < 2 ? 0.22 * hash(x >> 2, y >> 1) : 0];
    },
    stripe: function (x, y) {
      var m = x % 32, on = soft(Math.abs(m - 8) - 5, 1.5), thin = soft(Math.abs(m - 22) - 1, 1.5);
      return [weave(x, y), Math.max(on, thin)];
    },
    gingham: function (x, y) {
      var a = x % 32 < 16 ? 1 : 0, b = y % 32 < 16 ? 1 : 0;
      return [weave(x, y), a && b ? 0 : (a || b ? 0.5 : 0.95)];
    },
    dots: function (x, y) {
      var row = Math.floor(y / 32), cx = ((x + (row % 2) * 16) % 32) - 16, cy = (y % 32) - 16;
      return [weave(x, y), soft(Math.sqrt(cx * cx + cy * cy) - 5.5, 1.6)];
    },
    block: function (x, y) {
      var cx = (x % 64) - 32, cy = (y % 64) - 32, r = Math.sqrt(cx * cx + cy * cy), a = Math.atan2(cy, cx);
      var petal = soft(r - (15 + 6 * Math.cos(a * 8)), 1.8), core = soft(r - 6, 1.6);
      var ex = 32 - Math.abs(cx), ey = 32 - Math.abs(cy), corner = soft(Math.sqrt(ex * ex + ey * ey) - 7, 1.8);
      return [weave(x, y), Math.max(petal - core, corner)];
    },
    kantha: function (x, y) {
      var row = Math.floor(y / 16), dash = (x + row * 13) % 26;
      var st = soft(Math.abs((y % 16) - 8) - 1.1, 1.4) * (dash < 15 ? 1 : 0);
      return [weave(x, y) * (0.95 + 0.06 * Math.cos((y % 16) / 16 * TAU)), st];
    },
    ikat: function (x, y) {
      var cx = Math.abs((x % 64) - 32), cy = Math.abs((y % 64) - 32), jag = hash(x >> 1, 5) * 7;
      var d = cx + cy + jag - 3;
      return [weave(x, y), Math.max(soft(Math.abs(d - 24) - 4, 5), soft(d - 10, 5))];
    }
  };
  var names = Object.keys(patterns);

  function rgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16, (n >> 8) & 255, n & 255];
  }

  var cache = {};
  /* A 256px coloured tile. */
  function tile(pattern, colour, accent) {
    var key = pattern + colour + accent;
    if (cache[key]) return cache[key];
    var c = document.createElement("canvas"); c.width = c.height = 256;
    var ctx = c.getContext("2d"), img = ctx.createImageData(256, 256), f = patterns[pattern] || patterns.plain;
    var A = rgb(colour), B = rgb(accent), i = 0;
    for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++) {
      var v = f(x, y);
      for (var k = 0; k < 3; k++) img.data[i + k] = (A[k] + (B[k] - A[k]) * v[1]) * v[0];
      img.data[i + 3] = 255; i += 4;
    }
    ctx.putImageData(img, 0, 0);
    return (cache[key] = c);
  }

  /* One frayed scrap, centred at x,y. */
  function scrap(ctx, o) {
    var w = o.w, h = o.h, seed = o.seed || 1;
    ctx.save();
    ctx.translate(o.x, o.y); ctx.rotate(o.rot || 0);
    var j = function (n) { return (hash(seed, n) - 0.5) * Math.min(w, h) * 0.12; };
    var P = [[-w / 2 + j(1), -h / 2 + j(2)], [w / 2 + j(3), -h / 2 + j(4)], [w / 2 + j(5), h / 2 + j(6)], [-w / 2 + j(7), h / 2 + j(8)]];
    var fill = ctx.createPattern(tile(o.pattern, o.colour, o.accent), "repeat");

    /* loose threads */
    ctx.strokeStyle = o.colour; ctx.lineWidth = 1; ctx.globalAlpha = 0.75; ctx.beginPath();
    for (var e = 0; e < 4; e++) {
      var a = P[e], b = P[(e + 1) % 4], dx = b[0] - a[0], dy = b[1] - a[1], L = Math.sqrt(dx * dx + dy * dy);
      for (var t = 0; t < L; t += 2.4) {
        var q = t / L, len = 2 + hash(seed + e, t) * 7;
        var px = a[0] + dx * q, py = a[1] + dy * q;
        ctx.moveTo(px, py); ctx.lineTo(px + dy / L * len + (hash(t, e) - 0.5) * 3, py - dx / L * len + (hash(e, t) - 0.5) * 3);
      }
    }
    ctx.stroke(); ctx.globalAlpha = 1;

    ctx.beginPath(); P.forEach(function (p, i) { ctx[i ? "lineTo" : "moveTo"](p[0], p[1]); }); ctx.closePath();
    if (o.shadow !== false) { ctx.shadowColor = "rgba(15,25,45,.28)"; ctx.shadowBlur = 22; ctx.shadowOffsetY = 9; }
    ctx.fillStyle = fill; ctx.fill(); ctx.shadowColor = "transparent";

    /* gentle folds */
    ctx.clip();
    for (var f = 0; f < 3; f++) {
      var fx = (hash(seed, 20 + f) - 0.5) * w * 1.1, g = ctx.createLinearGradient(fx - w * 0.16, -h * 0.1, fx + w * 0.16, h * 0.1);
      g.addColorStop(0, "rgba(255,255,255,0)"); g.addColorStop(0.38, "rgba(255,255,255,.11)");
      g.addColorStop(0.66, "rgba(10,16,32,.12)"); g.addColorStop(1, "rgba(10,16,32,0)");
      ctx.fillStyle = g; ctx.fillRect(-w, -h, w * 2, h * 2);
    }
    ctx.restore();
  }

  function fit(canvas) {
    var r = canvas.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(r.width * d)); canvas.height = Math.max(1, Math.round(r.height * d));
    var ctx = canvas.getContext("2d"); ctx.scale(d, d);
    return { ctx: ctx, w: r.width, h: r.height };
  }

  /* A neat little pile of one fabric, for listing cards. */
  function pile(canvas, o) {
    var f = fit(canvas), m = Math.min(f.w, f.h), seed = o.seed || 1;
    var n = { large: 3, medium: 4, small: 7 }[o.size] || 4;
    for (var i = 0; i < n; i++) {
      var strip = o.size === "small", big = o.size === "large";
      scrap(f.ctx, {
        x: f.w / 2 + (hash(seed, i) - 0.5) * f.w * (strip ? 0.45 : 0.3), y: f.h / 2 + (hash(i, seed) - 0.5) * f.h * 0.24,
        w: m * (strip ? 0.92 : big ? 0.82 : 0.6) * (0.9 + hash(seed, i + 40) * 0.2), h: m * (strip ? 0.15 : big ? 0.64 : 0.5),
        rot: (hash(seed + 3, i) - 0.5) * (strip ? 1.9 : 0.9), pattern: o.pattern, colour: o.colour, accent: o.accent, seed: seed * 10 + i
      });
    }
  }

  /* A scatter of every fabric, for the "sell" tile. */
  function scatter(canvas, count) {
    var f = fit(canvas), keys = Object.keys(KW.fabrics), cols = Math.max(2, Math.round(Math.sqrt(count * f.w / f.h))), rows = Math.ceil(count / cols);
    for (var i = 0; i < cols * rows; i++) {
      var fb = KW.fabrics[keys[(i * 5 + Math.floor(i / cols) * 2) % keys.length]], cw = f.w / cols, ch = f.h / rows;
      scrap(f.ctx, {
        x: (i % cols + 0.5 + (hash(i, 2) - 0.5) * 0.5) * cw, y: (Math.floor(i / cols) + 0.5 + (hash(i, 9) - 0.5) * 0.5) * ch,
        w: cw * (1.0 + hash(i, 4) * 0.45), h: cw * (0.75 + hash(i, 5) * 0.4), rot: (hash(i, 6) - 0.5) * 1.5,
        pattern: fb.pattern, colour: fb.colour, accent: fb.accent, seed: i + 5
      });
    }
  }

  function css(pattern, colour, accent) { return "url(" + tile(pattern, colour, accent).toDataURL() + ")"; }

  return { patterns: patterns, names: names, tile: tile, scrap: scrap, pile: pile, scatter: scatter, css: css, hash: hash };
})();
