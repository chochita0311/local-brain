/* Home sand sculpture: LOCAL BRAIN rises as a heap of 0/1 grains, slides away and
   leaves shaded glyph letters. Plays once per Home entry; reduced motion draws the
   final frame. Colors come from the stage's --ca-* custom properties. */
(function () {
  "use strict";
  var RAMP = ".,-~:;=!*#$@";
  var Z = [70, -50, 30, -90, 50, -30, 10];
  var raf = 0, timers = [];
  function reduced() { return matchMedia("(prefers-reduced-motion: reduce)").matches; }
  function stop() { cancelAnimationFrame(raf); raf = 0; timers.forEach(clearTimeout); timers = []; }
  function ease(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function palette(el) {
    var cs = getComputedStyle(el);
    return ["--ca-lo", "--ca-mid", "--ca-hi", "--ca-floor"].map(function (k) { return cs.getPropertyValue(k).trim(); });
  }

  /* ---- character-grid renderer shared by s1 and s3 ---- */
  function setup(canvas) {
    var dpr = window.devicePixelRatio || 1, W = canvas.clientWidth, H = canvas.clientHeight;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
    var ctx = canvas.getContext("2d"); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    /* Narrow stages use smaller cells so the word keeps enough rows and columns to read. */
    var ch = W < 700 ? 6 : 11;
    ctx.font = ch + "px 'LB D2Coding', ui-monospace, monospace"; ctx.textBaseline = "top";
    var cw = ctx.measureText("M").width;
    return { ctx: ctx, W: W, H: H, cw: cw, ch: ch, cols: Math.floor(W / cw), rows: Math.floor(H / ch) };
  }
  function model(g) {
    /* Two stacked lines keep each letter about ten character rows tall, enough to read in a text grid. */
    var c = document.createElement("canvas"), x = c.getContext("2d"), lines = ["LOCAL", "BRAIN"];
    var fs = 100; x.font = "900 " + fs + "px 'LB Noto Sans KR', sans-serif"; x.letterSpacing = "12px";
    var widest = Math.max(x.measureText(lines[0]).width, x.measureText(lines[1]).width);
    fs = Math.floor(fs * Math.min(g.W * 0.7, 680) / widest);
    fs = Math.min(fs, Math.floor(g.H * 0.4));
    x.font = "900 " + fs + "px 'LB Noto Sans KR', sans-serif"; x.letterSpacing = Math.round(fs * 0.12) + "px";
    c.width = Math.ceil(Math.max(x.measureText(lines[0]).width, x.measureText(lines[1]).width)) + 8; c.height = Math.ceil(fs * 1.9);
    x.font = "900 " + fs + "px 'LB Noto Sans KR', sans-serif"; x.letterSpacing = Math.round(fs * 0.12) + "px"; x.textBaseline = "middle"; x.textAlign = "center";
    x.fillText(lines[0], c.width / 2, c.height * 0.27); x.fillText(lines[1], c.width / 2, c.height * 0.73);
    var d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, hgt = c.height;
    function on(px, py) { return px >= 0 && py >= 0 && px < w && py < hgt && d[(py * w + px) * 4 + 3] > 120; }
    var minX = w, maxX = 0, minY = hgt, maxY = 0, X, Y;
    for (Y = 0; Y < hgt; Y++) for (X = 0; X < w; X++) if (on(X, Y)) { minX = Math.min(minX, X); maxX = Math.max(maxX, X); minY = Math.min(minY, Y); maxY = Math.max(maxY, Y); }
    var ww = maxX - minX, wh = maxY - minY, cx = minX + ww / 2, cy = minY + wh / 2;
    var P = 700, camOff = -0.08 * g.H, k = ww / 420, D = 30 * k, sx = 2, sy = 2;
    var pts = [], front = [];
    function add(px, py, z, nx, ny, nz, isFront) {
      var slice = Math.min(6, Math.floor((px - minX) / ww * 7)), zo = Z[slice] * k, f = (P - zo) / P;
      var p = { x: (px - cx) * f, y: (py - cy - camOff) * f + camOff, z: z + zo, nx: nx, ny: ny, nz: nz };
      pts.push(p); if (isFront) front.push(p);
    }
    for (Y = minY; Y <= maxY; Y += sy) for (X = minX; X <= maxX; X += sx) {
      if (!on(X, Y)) continue;
      add(X, Y, D / 2, 0, 0, 1, true);
      var zz;
      if (!on(X - sx, Y)) for (zz = -D / 2; zz < D / 2; zz += 3) add(X, Y, zz, -1, 0, 0);
      if (!on(X + sx, Y)) for (zz = -D / 2; zz < D / 2; zz += 3) add(X, Y, zz, 1, 0, 0);
      if (!on(X, Y - sy)) for (zz = -D / 2; zz < D / 2; zz += 3) add(X, Y, zz, 0, -1, 0);
      if (!on(X, Y + sy)) for (zz = -D / 2; zz < D / 2; zz += 3) add(X, Y, zz, 0, 1, 0);
    }
    var floor = [], fy = wh / 2 + 18;
    for (var fz = -240; fz <= 160; fz += 40) for (var fx = -g.W * 0.42; fx <= g.W * 0.42; fx += 30) floor.push({ x: fx, y: fy, z: fz });
    return { pts: pts, front: front, floor: floor, P: P, camOff: camOff, ww: ww };
  }
  function draw(g, m, cols, angle, override) {
    var n = g.cols * g.rows, zb = new Float32Array(n).fill(-1e9), cell = new Int16Array(n).fill(-1);
    var c = Math.cos(angle), s = Math.sin(angle), tilt = 0.06 * Math.sin(-angle * 2);
    var L = [-0.45, -0.55, 0.7], ox = g.W / 2, oy = g.H * 0.38;
    function put(x, y, z, val) {
      var xr = x * c + z * s, zr = -x * s + z * c, yr = y + zr * tilt, kk = m.P / (m.P - zr);
      var col = Math.floor((ox + xr * kk) / g.cw), row = Math.floor((oy + (yr - m.camOff) * kk) / g.ch);
      if (col < 0 || row < 0 || col >= g.cols || row >= g.rows) return;
      var i = row * g.cols + col;
      if (zr > zb[i]) { zb[i] = zr; cell[i] = val; }
    }
    var i, p;
    for (i = 0; i < m.floor.length; i++) { p = m.floor[i]; put(p.x, p.y, p.z, 100); }
    var list = override || m.pts;
    for (i = 0; i < list.length; i++) {
      p = list[i];
      var nx = p.nx * c + p.nz * s, nz = -p.nx * s + p.nz * c;
      var lum = nx * L[0] + p.ny * L[1] + nz * L[2];
      var idx = p.ch != null ? p.ch : Math.max(0, Math.min(11, Math.round((lum * 0.5 + 0.5) * 11)));
      put(p.x, p.y, p.z, idx);
    }
    g.ctx.clearRect(0, 0, g.W, g.H);
    var buckets = [[], [], [], []];
    for (i = 0; i < n; i++) {
      var v = cell[i]; if (v < 0) continue;
      var t = v === 100 ? 3 : v >= 200 ? 1 : v < 4 ? 0 : v < 8 ? 1 : 2;
      buckets[t].push(i, v);
    }
    for (var b = 0; b < 4; b++) {
      g.ctx.fillStyle = cols[b];
      for (var j = 0; j < buckets[b].length; j += 2) {
        var k2 = buckets[b][j], v2 = buckets[b][j + 1];
        var chr = v2 === 100 ? "." : v2 >= 200 ? (v2 === 200 ? "0" : "1") : RAMP[v2];
        g.ctx.fillText(chr, (k2 % g.cols) * g.cw, Math.floor(k2 / g.cols) * g.ch);
      }
    }
  }
  function outCubic(t) { t = t < 0 ? 0 : t > 1 ? 1 : t; return 1 - Math.pow(1 - t, 3); }
  var DUNE_END = 6.2;
  function duneModel(g, m) {
    var seed = 29; function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var minX = 1e9, maxX = -1e9, minY = 1e9, maxY = -1e9;
    m.front.forEach(function (p) { minX = Math.min(minX, p.x); maxX = Math.max(maxX, p.x); minY = Math.min(minY, p.y); maxY = Math.max(maxY, p.y); });
    var cx = (minX + maxX) / 2, hw = (maxX - minX) / 2 * 1.3, fy = m.floor.length ? m.floor[0].y : g.H * 0.3;
    var peak = minY - (maxY - minY) * 0.35, k = m.ww / 420, real = [], loose = [];
    function wind(q, xn) { q.sx = q.x - g.W * 0.1 + (rnd() - 0.5) * 50; q.sz = -200 + rnd() * 320; q.t1 = 0.3 + xn * 0.9 + rnd() * 0.25; q.d1 = 1.0 + rnd() * 0.35; q.bit = rnd() < 0.5 ? 200 : 201; q.ph = rnd() * 10; }
    m.front.forEach(function (p) {
      var q = { x: p.x, y: p.y, z: p.z, T: p }; wind(q, (p.x - minX) / Math.max(1, maxX - minX));
      q.tc = 3.9 + ((p.y - minY) / Math.max(1, maxY - minY)) * 0.5 + rnd() * 0.45;
      real.push(q);
    });
    /* Loose sand fills a parabolic mound over the word: peak above the letters, feet on the floor. */
    var area = 2 * hw * (fy - peak) * 2 / 3, n = Math.round(area / (g.cw * g.ch) * 1.25);
    for (var i = 0; i < n; i++) {
      var u = rnd() * 2 - 1, top = peak + (fy - peak) * u * u, y = top + (fy - top) * Math.sqrt(rnd());
      var q = { x: cx + u * hw, y: y, z: (rnd() - 0.3) * 70 * k }; wind(q, (u + 1) / 2);
      var depth = (y - peak) / (fy - peak);
      q.ts = 2.3 + depth * 1.0 + rnd() * 0.5; q.d2 = 0.9 + rnd() * 0.5;
      q.ex = (u < 0 ? -1 : 1) * g.W * (0.08 + rnd() * 0.22) * (0.4 + Math.abs(u)); q.stay = rnd() < 0.3;
      loose.push(q);
    }
    var sides = m.pts.filter(function (p) { return p.nz === 0; }).map(function (p, i) { return { p: p, at: ((i * 7919) % 1000) / 1000 }; });
    return { real: real, loose: loose, sides: sides, fy: fy };
  }
  function duneFrame(g, m, b, cols, t) {
    var list = [], i, q, u;
    function lift(q) {
      /* Wind lifts the grain off the floor, carries it right and drops it on its place in the heap. */
      u = (t - q.t1) / q.d1; var px = outCubic(u), py = 1 - Math.pow(1 - u, 2);
      return { x: q.sx + (q.x - q.sx) * px + Math.sin(u * 6 + q.ph) * (1 - u) * 12, y: b.fy + (q.y - b.fy) * py - Math.sin(Math.PI * u) * g.H * 0.08, z: q.sz + (q.z - q.sz) * px, nx: 0, ny: 0, nz: 1, ch: q.bit };
    }
    for (i = 0; i < b.loose.length; i++) {
      q = b.loose[i];
      if (t <= q.t1) { if (i % 3 === 0) list.push({ x: q.sx, y: b.fy, z: q.sz, nx: 0, ny: 1, nz: 0, ch: 100 }); continue; }
      if (t < q.t1 + q.d1) { list.push(lift(q)); continue; }
      if (t < q.ts) { list.push({ x: q.x, y: q.y, z: q.z, nx: 0, ny: 0, nz: 1, ch: q.bit }); continue; }
      u = (t - q.ts) / q.d2;
      if (u < 1) {
        /* Slide: outward along the slope, then down, accelerating like a small avalanche. */
        var e = Math.pow(u, 1.6);
        list.push({ x: q.x + q.ex * e, y: q.y + (b.fy - q.y) * Math.pow(u, 2.2), z: q.z, nx: 0, ny: 0, nz: 1, ch: q.bit });
      } else if (q.stay) list.push({ x: q.x + q.ex, y: b.fy, z: q.z, nx: 0, ny: 1, nz: 0, ch: 100 });
    }
    for (i = 0; i < b.real.length; i++) {
      q = b.real[i];
      if (t <= q.t1) continue;
      if (t < q.t1 + q.d1) { list.push(lift(q)); continue; }
      list.push(t < q.tc ? { x: q.x, y: q.y, z: q.z, nx: 0, ny: 0, nz: 1, ch: q.bit } : q.T);
    }
    for (i = 0; i < b.sides.length; i++) if (t > 4.4 + b.sides[i].at * 0.6) list.push(b.sides[i].p);
    draw(g, m, cols, -25 * (1 - ease(Math.min(1, Math.max(0, (t - 0.3) / 4.8)))) * Math.PI / 180, list);
  }
  function playDune(canvas, at) {
    var g = setup(canvas), m = model(g), b = duneModel(g, m), cols = palette(canvas);
    if (at != null) { duneFrame(g, m, b, cols, Math.min(at, DUNE_END)); return; }
    if (reduced()) { duneFrame(g, m, b, cols, DUNE_END); return; }
    var t0 = performance.now();
    (function loop(now) { var t = (now - t0) / 1000; duneFrame(g, m, b, cols, Math.min(t, DUNE_END)); if (t < DUNE_END) raf = requestAnimationFrame(loop); })(t0);
  }

  function start() {
    var stage = document.querySelector("[data-home-sculpture]");
    if (!stage) return;
    var canvas = stage.querySelector("canvas");
    var replay = document.querySelector("[data-home-replay]");
    /* "#at=<seconds>" draws one still frame, for review captures. */
    var at = /(?:^|[#&])at=([0-9.]+)/.exec(location.hash);
    function run() { stop(); playDune(canvas, at ? Number(at[1]) : null); }
    document.fonts.ready.then(run);
    if (replay) replay.addEventListener("click", function () { at = null; run(); });
    var width = canvas.clientWidth;
    window.addEventListener("resize", function () {
      if (canvas.clientWidth === width) return;
      width = canvas.clientWidth; stop(); playDune(canvas, DUNE_END);
    });
    /* A theme change repaints the still sculpture in the new palette; light and dark are one identity. */
    function repaint() { stop(); playDune(canvas, DUNE_END); }
    new MutationObserver(repaint).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
    matchMedia("(prefers-color-scheme: dark)").addEventListener("change", repaint);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
})();
