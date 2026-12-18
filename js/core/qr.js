/* QR codes drawn as SVG, used for UPI payments on computers.
   Byte mode, error correction level M, versions 1 to 10: up to 213 bytes of text.
   Built from the QR code standard (ISO/IEC 18004) so the site needs no outside library. */
window.KW = window.KW || {};

KW.qr = (function () {
  /* For each version at level M: [error correction codewords per block, [blocks, data codewords per block], ...] */
  var BLOCKS = [null,
    [10, [1, 16]], [16, [1, 28]], [26, [1, 44]], [18, [2, 32]], [24, [2, 43]],
    [16, [4, 27]], [18, [4, 31]], [22, [2, 38], [2, 39]], [22, [3, 36], [2, 37]], [26, [4, 43], [1, 44]]];
  var ALIGN = [null, [], [6, 18], [6, 22], [6, 26], [6, 30], [6, 34], [6, 22, 38], [6, 24, 42], [6, 26, 46], [6, 28, 50]];
  var MASKS = [
    function (r, c) { return (r + c) % 2 === 0; },
    function (r) { return r % 2 === 0; },
    function (r, c) { return c % 3 === 0; },
    function (r, c) { return (r + c) % 3 === 0; },
    function (r, c) { return (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0; },
    function (r, c) { return (r * c) % 2 + (r * c) % 3 === 0; },
    function (r, c) { return ((r * c) % 2 + (r * c) % 3) % 2 === 0; },
    function (r, c) { return ((r + c) % 2 + (r * c) % 3) % 2 === 0; }
  ];

  /* ---------- Reed-Solomon error correction over GF(256) ---------- */
  var EXP = [], LOG = [];
  (function () {
    for (var i = 0, x = 1; i < 255; i++) { EXP[i] = x; LOG[x] = i; x <<= 1; if (x & 256) x ^= 0x11d; }
    for (i = 255; i < 512; i++) EXP[i] = EXP[i - 255];
  })();
  function mul(a, b) { return a && b ? EXP[LOG[a] + LOG[b]] : 0; }
  function zeros(n) { var a = []; while (n--) a.push(0); return a; }
  function generator(n) {
    var g = [1];
    for (var i = 0; i < n; i++) {
      var next = zeros(g.length + 1);
      for (var j = 0; j < g.length; j++) { next[j] ^= g[j]; next[j + 1] ^= mul(g[j], EXP[i]); }
      g = next;
    }
    return g;
  }
  function ecc(data, n) {
    var g = generator(n), r = data.concat(zeros(n));
    for (var i = 0; i < data.length; i++) {
      var f = r[i];
      if (f) for (var j = 0; j < g.length; j++) r[i + j] ^= mul(g[j], f);
    }
    return r.slice(data.length);
  }

  /* ---------- text to codewords ---------- */
  function dataCount(b) { var n = 0; for (var i = 1; i < b.length; i++) n += b[i][0] * b[i][1]; return n; }

  function encode(text) {
    var bytes = Array.prototype.slice.call(new TextEncoder().encode(text)), v, b, cap;
    for (v = 1; v <= 10; v++) {
      b = BLOCKS[v]; cap = dataCount(b);
      if (4 + (v < 10 ? 8 : 16) + bytes.length * 8 <= cap * 8) break;
    }
    if (v > 10) return null;

    var bits = [];
    function put(val, len) { for (var i = len - 1; i >= 0; i--) bits.push((val >>> i) & 1); }
    put(4, 4);                                   /* byte mode */
    put(bytes.length, v < 10 ? 8 : 16);
    bytes.forEach(function (x) { put(x, 8); });
    put(0, Math.min(4, cap * 8 - bits.length));  /* terminator */
    while (bits.length % 8) bits.push(0);

    var data = [], i;
    for (i = 0; i < bits.length; i += 8) { var byte = 0; for (var k = 0; k < 8; k++) byte = (byte << 1) | bits[i + k]; data.push(byte); }
    for (i = 0; data.length < cap; i++) data.push(i % 2 ? 0x11 : 0xec);

    var blocks = [], eccs = [], at = 0;
    for (var g = 1; g < b.length; g++) {
      for (var n = 0; n < b[g][0]; n++) {
        var d = data.slice(at, at + b[g][1]); at += b[g][1];
        blocks.push(d); eccs.push(ecc(d, b[0]));
      }
    }
    var out = [], longest = blocks[blocks.length - 1].length;
    for (i = 0; i < longest; i++) blocks.forEach(function (d) { if (i < d.length) out.push(d[i]); });
    for (i = 0; i < b[0]; i++) eccs.forEach(function (e) { out.push(e[i]); });
    return { version: v, codewords: out };
  }

  /* ---------- the grid ---------- */
  function grid(enc, maskNo) {
    var v = enc.version, size = 17 + 4 * v, m = [], fn = [], r, c, i;
    for (r = 0; r < size; r++) { m.push(zeros(size)); fn.push(zeros(size)); }
    function set(row, col, on) { m[row][col] = on ? 1 : 0; fn[row][col] = 1; }

    /* finder patterns and their light border */
    [[0, 0], [0, size - 7], [size - 7, 0]].forEach(function (p) {
      for (var dr = -1; dr <= 7; dr++) for (var dc = -1; dc <= 7; dc++) {
        var rr = p[0] + dr, cc = p[1] + dc;
        if (rr < 0 || cc < 0 || rr >= size || cc >= size) continue;
        var inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        set(rr, cc, inside && (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4)));
      }
    });
    /* timing lines */
    for (i = 8; i < size - 8; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    /* alignment patterns, except where they would sit on a finder */
    var a = ALIGN[v], last = a[a.length - 1];
    a.forEach(function (ar) {
      a.forEach(function (ac) {
        if ((ar === 6 && ac === 6) || (ar === 6 && ac === last) || (ar === last && ac === 6)) return;
        for (var dr = -2; dr <= 2; dr++) for (var dc = -2; dc <= 2; dc++) set(ar + dr, ac + dc, Math.max(Math.abs(dr), Math.abs(dc)) !== 1);
      });
    });
    /* reserve format and version areas; they are written after masking */
    for (i = 0; i < 9; i++) { fn[8][i] = 1; fn[i][8] = 1; }
    for (i = 0; i < 8; i++) { fn[8][size - 1 - i] = 1; fn[size - 1 - i][8] = 1; }
    if (v >= 7) for (i = 0; i < 18; i++) { fn[size - 11 + i % 3][Math.floor(i / 3)] = 1; fn[Math.floor(i / 3)][size - 11 + i % 3] = 1; }

    /* data, in two-column zigzags from the bottom right */
    var cw = enc.codewords, total = cw.length * 8, bit = 0;
    for (var right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      var up = ((right + 1) & 2) === 0;
      for (var vert = 0; vert < size; vert++) {
        for (var j = 0; j < 2; j++) {
          c = right - j; r = up ? size - 1 - vert : vert;
          if (fn[r][c]) continue;
          m[r][c] = bit < total ? (cw[bit >>> 3] >>> (7 - (bit & 7))) & 1 : 0;
          bit++;
        }
      }
    }
    /* mask */
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) if (!fn[r][c] && MASKS[maskNo](r, c)) m[r][c] ^= 1;

    /* format: level M is 00, then the mask number, with BCH error correction */
    var f = maskNo, rem = f;
    for (i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537);
    f = ((f << 10) | rem) ^ 0x5412;
    function fb(n) { return (f >>> n) & 1; }
    for (i = 0; i <= 5; i++) m[i][8] = fb(i);
    m[7][8] = fb(6); m[8][8] = fb(7); m[8][7] = fb(8);
    for (i = 9; i < 15; i++) m[8][14 - i] = fb(i);
    for (i = 0; i < 8; i++) m[8][size - 1 - i] = fb(i);
    for (i = 8; i < 15; i++) m[size - 15 + i][8] = fb(i);
    m[size - 8][8] = 1;   /* the dark module */

    if (v >= 7) {
      var vr = v;
      for (i = 0; i < 12; i++) vr = (vr << 1) ^ ((vr >>> 11) * 0x1f25);
      var vb = (v << 12) | vr;
      for (i = 0; i < 18; i++) {
        var on = (vb >>> i) & 1, x = size - 11 + i % 3, y = Math.floor(i / 3);
        m[y][x] = on; m[x][y] = on;
      }
    }
    return m;
  }

  /* Lower is easier for cameras to read: the standard's four penalty rules. */
  function penalty(m) {
    var size = m.length, score = 0, r, c, dark = 0;
    function lines(get) {
      for (var a = 0; a < size; a++) {
        var run = 1;
        for (var b = 1; b <= size; b++) {
          if (b < size && get(a, b) === get(a, b - 1)) run++;
          else { if (run >= 5) score += run - 2; run = 1; }
        }
        for (b = 0; b + 10 < size; b++) {
          var s = ""; for (var k = 0; k < 11; k++) s += get(a, b + k);
          if (s === "10111010000" || s === "00001011101") score += 40;
        }
      }
    }
    lines(function (a, b) { return m[a][b]; });
    lines(function (a, b) { return m[b][a]; });
    for (r = 0; r < size - 1; r++) for (c = 0; c < size - 1; c++) {
      var x = m[r][c];
      if (x === m[r][c + 1] && x === m[r + 1][c] && x === m[r + 1][c + 1]) score += 3;
    }
    for (r = 0; r < size; r++) for (c = 0; c < size; c++) dark += m[r][c];
    return score + 10 * (Math.ceil(Math.abs(dark * 20 - size * size * 10) / (size * size)) - 1);
  }

  return {
    /* An SVG of the code, or "" if the text is too long. label is read out by screen readers. */
    svg: function (text, label) {
      var enc = encode(text);
      if (!enc) return "";
      var best = null, bestScore = Infinity;
      for (var k = 0; k < 8; k++) { var g = grid(enc, k), s = penalty(g); if (s < bestScore) { best = g; bestScore = s; } }
      var size = best.length, q = 4, d = "";
      for (var r = 0; r < size; r++) for (var c = 0; c < size; c++) if (best[r][c]) d += "M" + (c + q) + " " + (r + q) + "h1v1h-1z";
      return '<svg class="qr" viewBox="0 0 ' + (size + q * 2) + " " + (size + q * 2) + '" role="img" aria-label="' + KW.esc(label || "QR code") + '" shape-rendering="crispEdges">' +
        '<rect width="100%" height="100%" fill="#fff"/><path fill="#0d131d" d="' + d + '"/></svg>';
    }
  };
})();
