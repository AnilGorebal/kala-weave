/* Hero: loose scraps become a finished product.
   Each scrap is a small cloth mesh. While loose it flutters with a drawn fabric pattern.
   Then it flies to its place, flattens into the outline of one real patch on the product
   (js/data/hero-patches.js), gets stitched, and fades into the product photo. */
window.KW = window.KW || {};

document.addEventListener("DOMContentLoaded", function () {
  var hero = KW.$("#hero"), canvas = KW.$("#hero-canvas"), still = KW.$("#hero-still");
  if (!canvas) return;

  var ORDER = ["tote-bag", "pouf", "pet-bed", "soft-toy"];
  var SLOTS = 40, GRID = 10;
  /* seconds */
  var LOOSE = 1.5, GATHER = 2.7, STITCH = 1.0, FADE = 0.7, HOLD = 3.4, RELEASE = 1.5;
  var T1 = LOOSE, T2 = T1 + GATHER, T3 = T2 + STITCH, T4 = T3 + FADE, T5 = T4 + HOLD, T6 = T5 + RELEASE;

  var reduced = KW.reducedMotion(), paused = reduced, current = 0, clock = 0, wall = 0, last = 0, visible = true, raf = 0;
  var gl = canvas.getContext("webgl", { alpha: true, antialias: true, premultipliedAlpha: true });

  /* ---------- label, picker and pause button work with or without WebGL ---------- */
  var tag = KW.$("#hero-tag"), pick = KW.$("#hero-pick"), pauseBtn = KW.$("#hero-pause");
  pick.innerHTML = ORDER.map(function (id, i) {
    return '<button type="button" data-i="' + i + '" aria-label="Show ' + KW.productById(id).name.toLowerCase() + '"><img src="assets/products/' + id + '.webp" alt=""></button>';
  }).join("");

  function label() {
    var p = KW.productById(ORDER[current]), n = KW.heroPatches[ORDER[current]].length;
    KW.$("#hero-name").textContent = p.name;
    KW.$("#hero-price").textContent = KW.money(p.price);
    KW.$("#hero-count").textContent = n + " scraps";
    tag.href = "shop.html?item=" + p.id;
    KW.$$("button", pick).forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === current)); });
    if (!gl) still.src = "assets/products/" + p.id + ".webp";
  }
  function pauseLabel() {
    pauseBtn.innerHTML = KW.icon(paused ? "play" : "pause") + '<span class="sr">' + (paused ? "Play" : "Pause") + " animation</span>";
  }
  pauseLabel();

  if (!gl) {
    canvas.hidden = true; still.hidden = false; pauseBtn.hidden = true; tag.classList.add("is-on");
    pick.addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) { current = +b.dataset.i; label(); } });
    label();
    return;
  }

  /* ---------- shaders ---------- */
  var VS = [
    "attribute vec2 ab;",
    "uniform vec2 uView; uniform vec2 uS[4]; uniform vec2 uT[4]; uniform vec2 uUV[4];",
    "uniform vec3 uPos; uniform vec3 uRot; uniform float uFlat, uWave, uTime, uSeed, uGrow;",
    "varying vec2 vAB, vUV, vSize; varying vec3 vN;",
    "vec2 quad(vec2 q[4], vec2 p){ return mix(mix(q[0],q[1],p.x), mix(q[3],q[2],p.x), p.y); }",
    "mat3 rot(vec3 r){ vec3 s=sin(r), c=cos(r);",
    "  return mat3(c.z,s.z,0., -s.z,c.z,0., 0.,0.,1.) * mat3(c.y,0.,-s.y, 0.,1.,0., s.y,0.,c.y) * mat3(1.,0.,0., 0.,c.x,s.x, 0.,-s.x,c.x); }",
    "void main(){",
    "  vec2 p = mix(quad(uS,ab), quad(uT,ab), uFlat) * uGrow;",
    "  float k = .034, t = uTime, a1 = p.x*k*1.0 + p.y*k*.55 + t*1.7 + uSeed, a2 = p.x*k*-.7 + p.y*k*1.25 + t*1.15 + uSeed*2.3;",
    "  float w = uWave*(1.-uFlat);",
    "  float z = w*(sin(a1) + .55*sin(a2));",
    "  vec2 dz = w*k*vec2(cos(a1) - .385*cos(a2), .55*cos(a1) + .6875*cos(a2));",
    "  mat3 R = rot(uRot*(1.-uFlat));",
    "  vec3 P = R*vec3(p, z) + uPos;",
    "  vN = R*normalize(vec3(-dz, 1.));",
    "  vAB = ab; vUV = quad(uUV,ab);",
    "  vec2 s = mix(uS[2]-uS[0], abs(uT[2]-uT[0]), uFlat); vSize = max(abs(s), vec2(8.))*uGrow;",
    "  float persp = 1400./(1400.-P.z);",
    "  gl_Position = vec4(P.x*persp/uView.x*2., -P.y*persp/uView.y*2., 0., 1.);",
    "}"
  ].join("\n");

  var FS = [
    "precision highp float;",
    "varying vec2 vAB, vUV, vSize; varying vec3 vN;",
    "uniform sampler2D uPhoto, uCloth; uniform vec3 uCol, uAcc; uniform vec2 uTile;",
    "uniform float uMode, uFlat, uStitch, uPhotoMix, uAlpha, uSeed;",
    "float h(float n){ return fract(sin(n*91.17+uSeed*7.3)*4375.85); }",
    "float fray(float along){ float c = floor(along*.5); return 1. + 6.5*h(c)*h(c+31.) + 1.5*h(floor(along*.11)); }",
    "void main(){",
    "  vec2 px = vAB*vSize, far = (1.-vAB)*vSize;",
    "  float d = min(min(px.x,far.x), min(px.y,far.y));",
    "  if(uMode > 1.5){",                                   /* 2: ground shadow */
    "    vec2 q = vAB*2.-1.; float r = 1.-smoothstep(0.,1.,length(q)); gl_FragColor = vec4(.06,.1,.2,1.)*r*r*uAlpha; return; }",
    "  if(uMode > .5){",                                    /* 1: scrap shadow */
    "    gl_FragColor = vec4(.06,.1,.2,1.)*smoothstep(0.,26.,d)*uAlpha; return; }",
    "  bool side = min(px.x,far.x) < min(px.y,far.y);",
    "  float thread = fray(side ? px.y : px.x+400.)*(1.-uFlat);",
    "  float a = smoothstep(thread-.6, thread+.6, d + .01);",
    "  vec2 uv = fract(px/230. + uSeed)*.96+.02;",
    "  vec4 c = texture2D(uCloth, (uv+uTile)*vec2(.25,.5));",
    "  vec3 col = mix(uCol, uAcc, c.g*.85)*(c.r*1.62);",
    "  vec3 N = normalize(vN); float back = step(N.z, 0.); if(back > .5) N = -N;",
    "  col = mix(col, mix(col, vec3(.93), .38), back);",    /* wrong side of the cloth is paler */
    "  float light = dot(N, normalize(vec3(-.45,-.62,.9)));",
    "  col *= mix(.64 + .50*light, 1., uFlat*.75);",
    "  col += pow(max(light,0.), 14.)*.07*(1.-uFlat);",
    "  col += (1.-smoothstep(0., 9., d))*.10*(1.-uFlat);",  /* frayed rim catches light */
    /* running stitch just inside the seam */
    "  float along = side ? px.y : px.x, dash = step(fract(along/11.), .62);",
    "  float line = (1.-smoothstep(.7, 1.7, abs(d-4.5)))*dash;",
    "  float round_ = side ? (vAB.x<.5 ? 1.-vAB.y*.25 : .25+vAB.y*.25) : (vAB.y<.5 ? vAB.x*.25 : .75-vAB.x*.25);",
    "  col = mix(col, vec3(.98,.95,.88), line*step(round_, uStitch)*step(.001,uStitch));",
    "  vec4 ph = texture2D(uPhoto, vUV);",                  /* premultiplied */
    "  float keep = mix(1., ph.a, smoothstep(.55, 1., uFlat));",
    "  vec4 o = vec4(col, 1.)*a*keep;",
    "  gl_FragColor = mix(o, ph, uPhotoMix)*uAlpha;",
    "}"
  ].join("\n");

  function shader(type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s));
    return s;
  }
  var prog = gl.createProgram();
  gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
  gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
  gl.linkProgram(prog); gl.useProgram(prog);
  var U = {};
  ["uView", "uS", "uT", "uUV", "uPos", "uRot", "uFlat", "uWave", "uTime", "uSeed", "uGrow", "uPhoto", "uCloth", "uCol", "uAcc", "uTile", "uMode", "uStitch", "uPhotoMix", "uAlpha"]
    .forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });

  var verts = [], idx = [];
  for (var y = 0; y <= GRID; y++) for (var x = 0; x <= GRID; x++) verts.push(x / GRID, y / GRID);
  for (y = 0; y < GRID; y++) for (x = 0; x < GRID; x++) { var o = y * (GRID + 1) + x; idx.push(o, o + 1, o + GRID + 1, o + 1, o + GRID + 2, o + GRID + 1); }
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(idx), gl.STATIC_DRAW);
  var loc = gl.getAttribLocation(prog, "ab"); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  gl.uniform1i(U.uPhoto, 0); gl.uniform1i(U.uCloth, 1);

  function texture(unit, src, mip) {
    var t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !mip);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mip ? gl.LINEAR_MIPMAP_LINEAR : gl.LINEAR);
    if (mip) gl.generateMipmap(gl.TEXTURE_2D);
    return t;
  }

  /* All eight patterns in one 1024 x 512 sheet. Red is weave shading, green is accent. */
  (function () {
    var c = document.createElement("canvas"); c.width = 1024; c.height = 512;
    var ctx = c.getContext("2d");
    KW.fabric.names.forEach(function (n, i) {
      var f = KW.fabric.patterns[n], img = ctx.createImageData(256, 256), k = 0;
      for (var y = 0; y < 256; y++) for (var x = 0; x < 256; x++, k += 4) {
        var v = f(x, y); img.data[k] = v[0] * 158; img.data[k + 1] = v[1] * 255; img.data[k + 3] = 255;
      }
      ctx.putImageData(img, (i % 4) * 256, (i >> 2) * 256);
    });
    texture(1, c, true);
  })();

  /* ---------- products: photo texture plus the average colour under every patch ---------- */
  var products = {};
  function load(id) {
    var data = KW.heroTextures[id];
    return new Promise(function (done, fail) {
      var img = new Image();
      img.onerror = fail;
      img.onload = function () {
        var c = document.createElement("canvas"); c.width = 100; c.height = 100;
        var ctx = c.getContext("2d", { willReadFrequently: true }); ctx.drawImage(img, 0, 0, 100, 100);
        var px = ctx.getImageData(0, 0, 100, 100).data;
        var patches = KW.heroPatches[id].map(function (q, at) {
          var s = [0, 0, 0], n = 0;
          for (var a = 0.15; a < 0.9; a += 0.14) for (var b = 0.15; b < 0.9; b += 0.14) {
            var x = (q[0] * (1 - a) + q[2] * a) * (1 - b) + (q[6] * (1 - a) + q[4] * a) * b;
            var y = (q[1] * (1 - a) + q[3] * a) * (1 - b) + (q[7] * (1 - a) + q[5] * a) * b;
            var i = (Math.min(99, Math.round(y)) * 100 + Math.min(99, Math.round(x))) * 4;
            if (px[i + 3] > 200) { s[0] += px[i]; s[1] += px[i + 1]; s[2] += px[i + 2]; n++; }
          }
          n = n || 1;
          return { q: q, strap: id === "tote-bag" && at > 9, colour: [s[0] / n / 255, s[1] / n / 255, s[2] / n / 255], cx: (q[0] + q[2] + q[4] + q[6]) / 4, cy: (q[1] + q[3] + q[5] + q[7]) / 4 };
        });
        products[id] = { tex: texture(0, img, false), w: data.w, h: data.h, patches: patches };
        done();
      };
      img.src = data.src;
    });
  }

  /* ---------- scraps ---------- */
  var rnd = KW.fabric.hash, W = 0, H = 0, centre = { x: 0, y: 0 }, size = 400, slots = [];
  function ease(t) { t = Math.max(0, Math.min(1, t)); return t * t * t * (t * (t * 6 - 15) + 10); }
  function mix(a, b, t) { return a + (b - a) * t; }

  /* Opening pile: every fabric colour on the site. */
  var dyes = Object.keys(KW.fabrics).map(function (k) { var n = parseInt(KW.fabrics[k].colour.slice(1), 16); return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255]; });

  for (var i = 0; i < SLOTS; i++) slots.push({
    i: i, seed: rnd(i, 3) * 6.28, tile: i % 8, delay: rnd(i, 11), spin: [rnd(i, 21) - 0.5, rnd(i, 22) - 0.5, rnd(i, 23) - 0.5],
    skew: [1, 2, 3, 4, 5, 6, 7, 8].map(function (n) { return (rnd(i, 30 + n) - 0.5) * 0.22; }),
    colour: dyes[(i * 3) % 8], from: dyes[(i * 3) % 8], patch: null, grow: 1, fromGrow: 1, push: { x: 0, y: 0, r: 0 }
  });

  function layout() {
    var r = canvas.getBoundingClientRect(), dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = r.width; H = r.height;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    var wide = W > 900;
    centre = wide ? { x: W * 0.225, y: H * 0.0 } : { x: 0, y: H * 0.2 };
    size = wide ? Math.min(W * 0.36, H * 0.62, 620) : Math.min(W * 0.72, H * 0.4);

    /* Home spots: a loose grid around the product, kept clear of the headline. */
    var left = wide ? W * 0.02 + size * 0.08 : -W * 0.5, bw = wide ? W * 0.5 - left : W, bh = wide ? H * 0.98 : H * 0.56, cols = wide ? 8 : 6, rows = Math.ceil(SLOTS / cols);
    slots.forEach(function (s, i) {
      var k = (i * 17) % SLOTS, cx = k % cols, cy = Math.floor(k / cols);
      s.home = {
        x: left + (cx + 0.5 + (cy % 2 ? 0.25 : -0.25) + (rnd(i, 41) - 0.5) * 0.7) / cols * bw,
        y: centre.y + ((cy + 0.5 + (rnd(i, 42) - 0.5) * 0.8) / rows - 0.5) * bh,
        z: (rnd(i, 43) - 0.5) * 420
      };
      s.w = size * (0.2 + rnd(i, 44) * 0.13); s.h = size * (0.16 + rnd(i, 45) * 0.13);
    });
  }

  /* Give each patch to the loose scrap closest in colour, so colours barely shift. */
  function assign() {
    var p = products[ORDER[current]], free = slots.slice();
    slots.forEach(function (s) { s.from = s.colour.slice(); s.fromGrow = s.grow; s.patch = null; });
    p.patches.forEach(function (patch) {
      var best = 0, score = 1e9;
      free.forEach(function (s, i) {
        var d = Math.abs(s.from[0] - patch.colour[0]) + Math.abs(s.from[1] - patch.colour[1]) + Math.abs(s.from[2] - patch.colour[2]) + (s.fromGrow ? 0 : 0.05);
        if (d < score) { score = d; best = i; }
      });
      var s = free.splice(best, 1)[0]; s.patch = patch; s.to = patch.colour; s.toGrow = 1;
    });
    /* The rest shrink away, apart from a few that keep drifting near the edges. */
    free.sort(function (a, b) { return Math.abs(b.home.y - centre.y) - Math.abs(a.home.y - centre.y); });
    free.forEach(function (s, i) { s.to = s.from; s.toGrow = i < 7 ? 0.8 : 0; });
    label();
  }

  var pointer = { x: 1e5, y: 1e5 };
  hero.addEventListener("pointermove", function (e) { var r = canvas.getBoundingClientRect(); pointer.x = e.clientX - r.left - W / 2; pointer.y = e.clientY - r.top - H / 2; });
  hero.addEventListener("pointerleave", function () { pointer.x = pointer.y = 1e5; });

  function quad(u, a) { gl.uniform2fv(u, a); }
  var UNIT_UV = [0, 0, 1, 0, 1, 1, 0, 1];
  function rect(w, h) { return [-w / 2, -h / 2, w / 2, -h / 2, w / 2, h / 2, -w / 2, h / 2]; }
  function mesh() { gl.drawElements(gl.TRIANGLES, idx.length, gl.UNSIGNED_SHORT, 0); }

  function draw(dt) {
    var p = products[ORDER[current]]; if (!p || !W) return;
    var t = clock, scale = Math.min(size / p.w, size / p.h) * (p.w > p.h ? 1.08 : 1), pw = p.w * scale, ph = p.h * scale;
    var out = ease((t - T5) / RELEASE), bob = Math.sin(wall * 1.1) * 5 * ease((t - T3) / 1) * (1 - out);
    var settle = t > T3 && t < T5 ? 1 + 0.022 * Math.sin(Math.min(1, (t - T3) / 0.5) * Math.PI) : 1;
    var photoMix = ease((t - T3) / FADE) * (1 - ease((t - T5) / 0.35));

    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, p.tex);
    gl.uniform2f(U.uView, W, H); gl.uniform1f(U.uTime, wall);

    var formed = 0;
    slots.forEach(function (s) {
      var blend = ease(t / LOOSE);
      s.colour = [0, 1, 2].map(function (k) { return mix(s.from[k], s.to[k], blend); });
      s.grow = mix(s.fromGrow, s.toGrow, blend);
      var f = 0;
      if (s.patch) {
        f = ease((t - T1 - s.delay * GATHER * 0.5) / (GATHER * 0.5)) * (1 - ease((t - T5 - s.delay * RELEASE * 0.35) / (RELEASE * 0.65)));
        formed += f;
      }
      s.f = f;

      /* pointer nudges loose scraps */
      var hx = s.home.x + Math.sin(wall * 0.5 + s.seed) * 14, hy = s.home.y + Math.cos(wall * 0.42 + s.seed * 1.7) * 16;
      var dx = hx - pointer.x, dy = hy - pointer.y, dist = Math.sqrt(dx * dx + dy * dy) || 1, force = Math.max(0, 1 - dist / 190);
      var lag = 1 - Math.exp(-dt * 5);
      s.push.x += (dx / dist * force * 90 - s.push.x) * lag; s.push.y += (dy / dist * force * 90 - s.push.y) * lag; s.push.r += (force - s.push.r) * lag;

      var tx = 0, ty = 0;
      if (s.patch) { tx = centre.x + (s.patch.cx / 100 - 0.5) * pw; ty = centre.y + (s.patch.cy / 100 - 0.5) * ph + bob; }
      var arc = Math.sin(f * Math.PI);
      s.x = mix(hx + s.push.x, tx, f) + arc * s.spin[0] * 130; s.y = mix(hy + s.push.y, ty, f) - arc * 46 * (0.5 + s.delay);
      s.z = mix(s.home.z, 0, f) + arc * 190;
      s.rot = [s.spin[0] * 1.5 + Math.sin(wall * 0.7 + s.seed) * 0.35 + s.push.r * 0.9, s.spin[1] * 1.5 + Math.cos(wall * 0.6 + s.seed) * 0.4 - s.push.r * 0.7, s.spin[2] * 2.4 + Math.sin(wall * 0.3 + s.seed) * 0.15 + arc * s.spin[2] * 2];
      var a = s.w / 2, b = s.h / 2, k = s.skew;
      s.S = [-a + k[0] * s.w, -b + k[1] * s.h, a + k[2] * s.w, -b + k[3] * s.h, a + k[4] * s.w, b + k[5] * s.h, -a + k[6] * s.w, b + k[7] * s.h];
      if (s.patch) {
        s.T = []; s.UV = [];
        for (var c = 0; c < 8; c += 2) {
          s.T.push((s.patch.q[c] - s.patch.cx) / 100 * pw * settle, (s.patch.q[c + 1] - s.patch.cy) / 100 * ph * settle);
          s.UV.push(s.patch.q[c] / 100, s.patch.q[c + 1] / 100);
        }
      } else { s.T = s.S; s.UV = UNIT_UV; }
    });
    formed /= p.patches.length;

    /* ground shadow under the forming product */
    gl.uniform1f(U.uMode, 2); gl.uniform1f(U.uFlat, 1); gl.uniform1f(U.uGrow, 1); gl.uniform1f(U.uWave, 0); gl.uniform1f(U.uSeed, 0);
    gl.uniform1f(U.uAlpha, 0.5 * formed * formed);
    quad(U.uS, rect(pw * 1.15, ph * 0.16)); quad(U.uT, rect(pw * 1.15, ph * 0.16)); quad(U.uUV, UNIT_UV);
    gl.uniform3f(U.uPos, centre.x, centre.y + ph * 0.49, 0); gl.uniform3f(U.uRot, 0, 0, 0); mesh();

    /* settled patches first, then loose ones from back to front */
    var order = slots.filter(function (s) { return s.grow > 0.01; }).sort(function (a, b) { return (a.f > 0.98 ? -1e4 : a.z) - (b.f > 0.98 ? -1e4 : b.z); });
    var fullPhoto = photoMix;

    function piece(s, shadow) {
      quad(U.uS, s.S); quad(U.uT, s.T); quad(U.uUV, s.UV);
      gl.uniform3f(U.uRot, s.rot[0], s.rot[1], s.rot[2]); gl.uniform1f(U.uFlat, s.f); gl.uniform1f(U.uWave, size * 0.018); gl.uniform1f(U.uSeed, s.seed);
      if (shadow) {
        gl.uniform1f(U.uMode, 1); gl.uniform1f(U.uAlpha, 0.2 * (1 - s.f)); gl.uniform1f(U.uGrow, s.grow * 1.22);
        gl.uniform3f(U.uPos, s.x + 12, s.y + 30 + s.z * 0.05, s.z - 40);
      } else {
        var c = s.colour, lum = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, l = lum > 0.55 ? [0.36, 0.42, 0.55] : [0.95, 0.91, 0.82], m = lum > 0.55 ? 0.55 : 0.7;
        gl.uniform1f(U.uMode, 0); gl.uniform1f(U.uAlpha, 1); gl.uniform1f(U.uGrow, s.grow);
        gl.uniform3f(U.uPos, s.x, s.y, s.z); gl.uniform3f(U.uCol, c[0], c[1], c[2]);
        gl.uniform3f(U.uAcc, mix(c[0], l[0], m), mix(c[1], l[1], m), mix(c[2], l[2], m));
        gl.uniform2f(U.uTile, s.tile % 4, s.tile >> 2);
        gl.uniform1f(U.uStitch, s.patch && !s.patch.strap ? ease((t - T2 + 0.35 - s.delay * 0.3) / STITCH) * (1 - ease((t - T5) / 0.5)) : 0);
        gl.uniform1f(U.uPhotoMix, s.patch ? photoMix : 0);
      }
      mesh();
    }
    order.forEach(function (s) { if (s.f < 0.99) piece(s, true); });
    if (fullPhoto < 0.999) order.forEach(function (s) { piece(s, false); });
    else order.forEach(function (s) { if (!s.patch) piece(s, false); });

    /* the whole photo on top: brings in handles, seams and shading */
    if (fullPhoto > 0.001) {
      gl.uniform1f(U.uMode, 0); gl.uniform1f(U.uFlat, 1); gl.uniform1f(U.uGrow, 1); gl.uniform1f(U.uWave, 0); gl.uniform1f(U.uPhotoMix, 1); gl.uniform1f(U.uAlpha, fullPhoto); gl.uniform1f(U.uStitch, 0);
      quad(U.uS, rect(pw * settle, ph * settle)); quad(U.uT, rect(pw * settle, ph * settle)); quad(U.uUV, UNIT_UV);
      gl.uniform3f(U.uPos, centre.x, centre.y + bob, 0); gl.uniform3f(U.uRot, 0, 0, 0); mesh();
    }
    tag.classList.toggle("is-on", t > T3 - 0.2 && t < T5);
  }

  function frame(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - last) / 1000 || 0); last = now;
    if (!paused) {
      wall += dt; clock += dt;
      if (clock >= T6) { current = (current + 1) % ORDER.length; clock = 0; assign(); }
    }
    draw(dt);
    if (!paused && visible) raf = requestAnimationFrame(frame);
  }
  function wake() { if (!raf && visible) { last = performance.now(); raf = requestAnimationFrame(frame); } }

  /* ---------- controls ---------- */
  pick.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b || !products[ORDER[+b.dataset.i]]) return;
    current = +b.dataset.i; assign();
    clock = paused ? T4 + 0.1 : 0.4;       /* paused: jump straight to the finished piece */
    wake();
  });
  pauseBtn.addEventListener("click", function () {
    paused = !paused; pauseLabel();
    if (!paused && reduced) { reduced = false; clock = 0; }
    wake();
  });
  new IntersectionObserver(function (e) { visible = e[0].isIntersecting; wake(); }).observe(canvas);
  new ResizeObserver(function () { layout(); wake(); }).observe(canvas);
  canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); canvas.hidden = true; still.hidden = false; still.src = "assets/products/" + ORDER[current] + ".webp"; });

  layout();
  load(ORDER[0]).then(function () {
    assign();
    slots.forEach(function (s) { if (s.patch) s.from = s.to; });
    if (reduced) clock = T4 + 0.1;
    wake();
    return Promise.all(ORDER.slice(1).map(load));
  }).catch(function (err) { console.error("Hero animation stopped:", err); canvas.hidden = true; still.hidden = false; still.src = "assets/products/tote-bag.webp"; tag.classList.add("is-on"); });

  /* For checking a given moment from the console: KW.heroSeek(3.2) */
  KW.heroSeek = function (sec, product) { if (product != null) { current = product; assign(); slots.forEach(function (s) { s.from = s.to; s.fromGrow = s.toGrow; }); } paused = true; pauseLabel(); clock = sec; wall = sec; wake(); };
});
