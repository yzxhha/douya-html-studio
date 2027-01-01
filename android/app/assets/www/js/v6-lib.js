/* ===================================================================
   豆芽HTML编辑器 · v6.0.0 底层小工具（零依赖）
   - V6Qr：二维码矩阵（版本 3 / 纠错 L / 字节模式 / 掩码 0）
   - V6Zip：极简 ZIP 打包（只存储不压缩，带 CRC32）
   - V6Min：导出前的 HTML 瘦身
   - V6Bytes：按 UTF-8 计算字节数
   =================================================================== */
'use strict';

/* ---------- 二维码 ---------- */
var V6Qr = (function () {
  var SIZE = 29;              /* 版本 3：29 × 29 模块 */
  var DATA_CODEWORDS = 55;    /* 版本 3、纠错 L：55 个数据码字 */
  var EC_CODEWORDS = 15;      /* 版本 3、纠错 L：15 个纠错码字 */
  var ALIGN_POS = [6, 22];    /* 版本 3 的对齐图形中心位置 */

  /* GF(256) 乘法与多项式除法，用来算 Reed-Solomon 纠错码字 */
  function gfMul(x, y) {
    var z = 0;
    for (var i = 7; i >= 0; i--) {
      z = (z << 1) ^ ((z >>> 7) * 0x11D);
      z ^= ((y >>> i) & 1) * x;
    }
    return z & 0xFF;
  }
  function rsDivisor(degree) {
    var result = [];
    for (var i = 0; i < degree - 1; i++) result.push(0);
    result.push(1);
    var root = 1;
    for (var k = 0; k < degree; k++) {
      for (var j = 0; j < result.length; j++) {
        result[j] = gfMul(result[j], root);
        if (j + 1 < result.length) result[j] ^= result[j + 1];
      }
      root = gfMul(root, 0x02);
    }
    return result;
  }
  function rsRemainder(data, divisor) {
    var result = divisor.map(function () { return 0; });
    data.forEach(function (b) {
      var factor = b ^ result.shift();
      result.push(0);
      for (var i = 0; i < result.length; i++) result[i] ^= gfMul(divisor[i], factor);
    });
    return result;
  }

  /* 文本 -> 码字序列（字节模式，UTF-8） */
  function makeCodewords(text) {
    var bytes = [];
    var s = String(text == null ? '' : text);
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
        var c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) {
          c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00);
          i++;
        }
      }
      if (c < 0x80) bytes.push(c);
      else if (c < 0x800) bytes.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) bytes.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else bytes.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    var capacity = DATA_CODEWORDS - 2;   /* 12 位头部占 1.5 字节 */
    if (bytes.length > capacity) bytes = bytes.slice(0, capacity);

    var bits = [];
    function push(val, len) { for (var k = len - 1; k >= 0; k--) bits.push((val >>> k) & 1); }
    push(4, 4);                 /* 字节模式 */
    push(bytes.length, 8);      /* 长度（版本 1-9 为 8 位） */
    bytes.forEach(function (b) { push(b, 8); });
    var cap = DATA_CODEWORDS * 8;
    push(0, Math.min(4, cap - bits.length));
    while (bits.length % 8 !== 0) bits.push(0);

    var codewords = [];
    for (var i2 = 0; i2 < bits.length; i2 += 8) {
      var v = 0;
      for (var j = 0; j < 8; j++) v = (v << 1) | bits[i2 + j];
      codewords.push(v);
    }
    var pad = [0xEC, 0x11], k = 0;
    while (codewords.length < DATA_CODEWORDS) { codewords.push(pad[k % 2]); k++; }
    var ec = rsRemainder(codewords, rsDivisor(EC_CODEWORDS));
    return codewords.concat(ec);
  }

  /* 画功能图形，返回 isFunction 图 */
  function buildFunctionMap() {
    var mod = [], fn = [];
    for (var y = 0; y < SIZE; y++) {
      mod.push(new Array(SIZE).fill(false));
      fn.push(new Array(SIZE).fill(false));
    }
    function set(x, y, dark) {
      if (x < 0 || y < 0 || x >= SIZE || y >= SIZE) return;
      mod[y][x] = !!dark; fn[y][x] = true;
    }
    /* 定位图形 7×7 + 分隔白边 */
    function finder(cx, cy) {
      for (var dy = -4; dy <= 4; dy++) {
        for (var dx = -4; dx <= 4; dx++) {
          var d = Math.max(Math.abs(dx), Math.abs(dy));
          set(cx + dx, cy + dy, d !== 2 && d !== 4);
        }
      }
    }
    finder(3, 3); finder(SIZE - 4, 3); finder(3, SIZE - 4);
    /* 定时图形 */
    for (var i = 8; i < SIZE - 8; i++) {
      set(i, 6, i % 2 === 0);
      set(6, i, i % 2 === 0);
    }
    /* 对齐图形 5×5 */
    ALIGN_POS.forEach(function (ay) {
      ALIGN_POS.forEach(function (ax) {
        /* 与三个定位图形重叠的对齐图形不画（版本 3 只剩右下角 22,22） */
        if ((ax === 6 && ay === 6) || (ax === 22 && ay === 6) || (ax === 6 && ay === 22)) return;
        for (var dy = -2; dy <= 2; dy++) {
          for (var dx = -2; dx <= 2; dx++) {
            set(ax + dx, ay + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
          }
        }
      });
    });
    /* 格式信息占位（掩码 0 + 纠错 L） */
    var data = (1 << 3) | 0;
    var rem = data;
    for (var r = 0; r < 10; r++) rem = ((rem << 1) ^ ((rem >>> 9) * 0x537)) & 0x7FF;
    var bits = ((data << 10) | rem) ^ 0x5412;
    function bit(n) { return ((bits >>> n) & 1) === 1; }
    for (var a = 0; a <= 5; a++) set(8, a, bit(a));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (var b = 9; b < 15; b++) set(14 - b, 8, bit(b));
    for (var c = 0; c < 8; c++) set(SIZE - 1 - c, 8, bit(c));
    for (var d2 = 8; d2 < 15; d2++) set(8, SIZE - 15 + d2, bit(d2));
    set(8, SIZE - 8, true);   /* 固定黑点（第 21 行、第 8 列） */
    return { mod: mod, fn: fn };
  }

  function matrix(text) {
    var built = buildFunctionMap(), mod = built.mod, fn = built.fn;
    var codewords = makeCodewords(text);
    /* 数据填充：从右下角开始两列一组，蛇形上下走 */
    var i = 0, total = codewords.length * 8;
    for (var right = SIZE - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (var vert = 0; vert < SIZE; vert++) {
        for (var j = 0; j < 2; j++) {
          var x = right - j;
          var upward = ((right + 1) & 2) === 0;
          var y = upward ? SIZE - 1 - vert : vert;
          if (!fn[y][x] && i < total) {
            mod[y][x] = ((codewords[i >>> 3] >>> (7 - (i & 7))) & 1) === 1;
            i++;
          }
        }
      }
    }
    /* 掩码 0：(x + y) 为偶数时取反 */
    for (var yy = 0; yy < SIZE; yy++) {
      for (var xx = 0; xx < SIZE; xx++) {
        if (!fn[yy][xx] && (xx + yy) % 2 === 0) mod[yy][xx] = !mod[yy][xx];
      }
    }
    return mod;
  }

  /* 输出 SVG 路径（一个 path 画完所有黑块，体积小） */
  function svg(text, color, scale) {
    var m = matrix(text);
    var s = scale || 3;
    var d = '';
    for (var y = 0; y < m.length; y++) {
      for (var x = 0; x < m[y].length; x++) {
        if (m[y][x]) d += 'M' + x + ' ' + y + 'h1v1h-1z';
      }
    }
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + SIZE + ' ' + SIZE + '" shape-rendering="crispEdges" width="' + (SIZE * s) + '" height="' + (SIZE * s) + '">' +
      '<rect width="' + SIZE + '" height="' + SIZE + '" fill="#ffffff"/>' +
      '<path d="' + d + '" fill="' + (color || '#111827') + '"/></svg>';
  }

  return { matrix: matrix, svg: svg, size: SIZE, codewords: makeCodewords };
})();

/* ---------- ZIP（存储法，不压缩） ---------- */
var V6Zip = (function () {
  var CRC_TABLE = (function () {
    var t = [];
    for (var n = 0; n < 256; n++) {
      var c = n;
      for (var k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      t.push(c >>> 0);
    }
    return t;
  })();
  function crc32(bytes) {
    var c = 0xFFFFFFFF;
    for (var i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xFF] ^ (c >>> 8);
    return (c ^ 0xFFFFFFFF) >>> 0;
  }
  function utf8(str) {
    var out = [];
    var s = String(str);
    for (var i = 0; i < s.length; i++) {
      var c = s.charCodeAt(i);
      if (c >= 0xD800 && c <= 0xDBFF && i + 1 < s.length) {
        var c2 = s.charCodeAt(i + 1);
        if (c2 >= 0xDC00 && c2 <= 0xDFFF) { c = 0x10000 + ((c - 0xD800) << 10) + (c2 - 0xDC00); i++; }
      }
      if (c < 0x80) out.push(c);
      else if (c < 0x800) out.push(0xC0 | (c >> 6), 0x80 | (c & 63));
      else if (c < 0x10000) out.push(0xE0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
      else out.push(0xF0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    }
    return out;
  }
  function dosTime(d) {
    return {
      time: ((d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1)) & 0xFFFF,
      date: (((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate()) & 0xFFFF
    };
  }
  function u16(n) { return [n & 0xFF, (n >>> 8) & 0xFF]; }
  function u32(n) { return [n & 0xFF, (n >>> 8) & 0xFF, (n >>> 16) & 0xFF, (n >>> 24) & 0xFF]; }

  /* files: [{ name, content }]，返回 Uint8Array */
  function build(files) {
    var now = dosTime(new Date());
    var local = [], central = [], offset = 0;
    files.forEach(function (f) {
      var nameBytes = utf8(f.name);
      var dataBytes = typeof f.content === 'string' ? utf8(f.content) : Array.prototype.slice.call(f.content);
      var crc = crc32(dataBytes);
      var head = [].concat(
        u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(now.time), u16(now.date),
        u32(crc), u32(dataBytes.length), u32(dataBytes.length), u16(nameBytes.length), u16(0)
      );
      local = local.concat(head, nameBytes, dataBytes);
      central = central.concat(
        u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(now.time), u16(now.date),
        u32(crc), u32(dataBytes.length), u32(dataBytes.length),
        u16(nameBytes.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(offset),
        nameBytes
      );
      offset += head.length + nameBytes.length + dataBytes.length;
    });
    var end = [].concat(u32(0x06054b50), u16(0), u16(0), u16(files.length), u16(files.length),
      u32(central.length), u32(local.length), u16(0));
    return new Uint8Array(local.concat(central, end));
  }
  return { build: build, crc32: crc32, utf8: utf8 };
})();

/* ---------- UTF-8 字节数 ---------- */
var V6Bytes = function (str) { return V6Zip.utf8(str).length; };

/* ---------- 导出前瘦身 ---------- */
var V6Min = (function () {
  function stripCssComments(css) {
    return css.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').replace(/ ?([{};:,]) ?/g, '$1');
  }
  function minify(html) {
    var out = String(html);
    out = out.replace(/<!--(?!\[if)[\s\S]*?-->/g, '');
    out = out.replace(/\n\s*/g, '\n');
    out = out.replace(/[ \t]{2,}/g, ' ');
    out = out.replace(/>\s+</g, '><');
    out = out.replace(/\n+/g, '');
    return out;
  }
  return { minify: minify, stripCssComments: stripCssComments };
})();
