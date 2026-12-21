/* =====================================================================
   AANLABS — hero DNA double helix (Canvas 2D, no libraries)
   - Two backbones offset by ~140° to suggest major/minor grooves
   - Base pairs coloured by nucleotide (A–T, G–C)
   - Periodic point "mutations" flash amber, as a nod to genomic surveillance
   - Pauses when off-screen or the tab is hidden; static when reduced motion
   ===================================================================== */
(function () {
  'use strict';

  var canvas = document.querySelector('[data-helix]');
  if (!canvas || !canvas.getContext) return;
  var ctx = canvas.getContext('2d');
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  var BASES = ['A', 'C', 'G', 'T'];
  var PAIR = { A: 'T', T: 'A', G: 'C', C: 'G' };
  var COL = { A: [22, 195, 236], T: [58, 141, 245], G: [16, 185, 129], C: [156, 195, 255] };
  var AMBER = [242, 163, 32];
  var N = 72;
  var BP_PER_TURN = 10.5;
  var GROOVE = 2.45;

  var seq = [];
  for (var i = 0; i < N; i++) seq.push(BASES[(Math.random() * 4) | 0]);
  var marks = [];
  var W = 0, H = 0, DPR = 1, t = 0, raf = 0, last = 0, lastMut = 0;
  var onScreen = true;
  var pointer = { x: 0, y: 0 }, tilt = { x: 0, y: 0 };
  var stars = [];

  function rgba(c, a) { return 'rgba(' + c[0] + ',' + c[1] + ',' + c[2] + ',' + a.toFixed(3) + ')'; }
  function mix(c, d, k) { return [c[0] + (d[0] - c[0]) * k | 0, c[1] + (d[1] - c[1]) * k | 0, c[2] + (d[2] - c[2]) * k | 0]; }

  function resize() {
    var r = canvas.getBoundingClientRect();
    W = r.width; H = r.height;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(W * DPR);
    canvas.height = Math.round(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    stars = [];
    var count = Math.round((W * H) / 14000);
    for (var s = 0; s < count; s++) stars.push({ x: Math.random() * W, y: Math.random() * H, z: Math.random(), tw: Math.random() * 6.28 });
    draw();
  }

  function geometry() {
    var wide = W > 1024;
    var p0, p1, R, alpha;
    if (wide) {
      p0 = { x: W * 0.46, y: H * 1.02 };
      p1 = { x: W * 1.04, y: H * 0.02 };
      R = Math.min(96, H * 0.1);
      alpha = 1;
    } else {
      p0 = { x: -W * 0.1, y: H * 0.94 };
      p1 = { x: W * 1.1, y: H * 0.66 };
      R = Math.min(64, H * 0.08);
      alpha = 0.38;
    }
    p0.x += tilt.x * 18; p1.x -= tilt.x * 18;
    p0.y += tilt.y * 14; p1.y -= tilt.y * 14;
    return { p0: p0, p1: p1, R: R, alpha: alpha };
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    var g = geometry();
    var dx = g.p1.x - g.p0.x, dy = g.p1.y - g.p0.y;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var ux = dx / len, uy = dy / len;
    var nx = -uy, ny = ux;
    var A = g.alpha;

    // Starfield / particulate background
    for (var s = 0; s < stars.length; s++) {
      var st = stars[s];
      var tw = 0.5 + 0.5 * Math.sin(st.tw + t * 1.3);
      ctx.fillStyle = 'rgba(150,200,255,' + (0.06 + 0.22 * st.z * tw).toFixed(3) + ')';
      ctx.beginPath();
      ctx.arc(st.x + tilt.x * 12 * st.z, st.y + tilt.y * 12 * st.z, 0.5 + st.z * 1.3, 0, 6.283);
      ctx.fill();
    }

    // Compute nodes
    var a = [], b = [];
    for (var i = 0; i < N; i++) {
      var k = i / (N - 1);
      var wave = Math.sin(k * Math.PI * 2 + t * 0.5) * 10;
      var cx = g.p0.x + dx * k + nx * wave;
      var cy = g.p0.y + dy * k + ny * wave;
      var th = (i * 2 * Math.PI) / BP_PER_TURN + t;
      var ca = Math.cos(th), sa = Math.sin(th);
      var cb = Math.cos(th + GROOVE), sb = Math.sin(th + GROOVE);
      a.push({ x: cx + nx * g.R * ca + ux * sa * 6, y: cy + ny * g.R * ca + uy * sa * 6, z: sa, i: i, s: 0 });
      b.push({ x: cx + nx * g.R * cb + ux * sb * 6, y: cy + ny * g.R * cb + uy * sb * 6, z: sb, i: i, s: 1 });
    }

    // Base-pair rungs
    ctx.lineCap = 'round';
    for (var r = 0; r < N; r++) {
      var pa = a[r], pb = b[r];
      var depth = ((pa.z + pb.z) / 2 + 1) / 2;
      var mx = (pa.x + pb.x) / 2, my = (pa.y + pb.y) / 2;
      var base = seq[r], comp = PAIR[base];
      var mark = markFor(r);
      var ca1 = COL[base], ca2 = COL[comp];
      if (mark) { var f = 1 - mark.p; ca1 = mix(ca1, AMBER, f); ca2 = mix(ca2, AMBER, f); }
      ctx.lineWidth = 1.4 + depth * 1.8;
      ctx.strokeStyle = rgba(ca1, A * (0.18 + 0.62 * depth));
      ctx.beginPath(); ctx.moveTo(pa.x, pa.y); ctx.lineTo(mx, my); ctx.stroke();
      ctx.strokeStyle = rgba(ca2, A * (0.18 + 0.62 * depth));
      ctx.beginPath(); ctx.moveTo(mx, my); ctx.lineTo(pb.x, pb.y); ctx.stroke();
    }

    // Backbones
    [a, b].forEach(function (strand) {
      for (var j = 0; j < N - 1; j++) {
        var p = strand[j], q = strand[j + 1];
        var d = ((p.z + q.z) / 2 + 1) / 2;
        ctx.lineWidth = 1.6 + d * 2.6;
        ctx.strokeStyle = 'rgba(' + (120 + 115 * d | 0) + ',' + (170 + 70 * d | 0) + ',255,' + (A * (0.15 + 0.75 * d)).toFixed(3) + ')';
        ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
      }
    });

    // Nucleotide nodes, back to front
    var nodes = a.concat(b).sort(function (m, n) { return m.z - n.z; });
    ctx.font = '600 10px "JetBrains Mono", ui-monospace, monospace';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    for (var n2 = 0; n2 < nodes.length; n2++) {
      var nd = nodes[n2];
      var dep = (nd.z + 1) / 2;
      var letter = nd.s === 0 ? seq[nd.i] : PAIR[seq[nd.i]];
      var col = mix(COL[letter], [255, 255, 255], dep * 0.35);
      var mk = markFor(nd.i);
      if (mk) col = mix(col, AMBER, 1 - mk.p);
      var rad = 1.8 + dep * 3.4;
      if (dep > 0.75) {
        ctx.fillStyle = rgba(col, A * 0.16);
        ctx.beginPath(); ctx.arc(nd.x, nd.y, rad * 2.6, 0, 6.283); ctx.fill();
      }
      ctx.fillStyle = rgba(col, A * (0.35 + 0.65 * dep));
      ctx.beginPath(); ctx.arc(nd.x, nd.y, rad, 0, 6.283); ctx.fill();
      if (dep > 0.86 && nd.i % 3 === 0 && W > 1024) {
        ctx.fillStyle = 'rgba(234,242,253,' + (A * (dep - 0.86) * 5).toFixed(3) + ')';
        ctx.fillText(letter, nd.x + (nd.s ? -14 : 14) * nx, nd.y + (nd.s ? -14 : 14) * ny);
      }
    }

    // Mutation call-outs
    for (var m = 0; m < marks.length; m++) {
      var mkm = marks[m];
      var ia = a[mkm.i], ib = b[mkm.i];
      var x = (ia.x + ib.x) / 2, y = (ia.y + ib.y) / 2;
      var p2 = mkm.p;
      ctx.strokeStyle = rgba(AMBER, A * (1 - p2) * 0.9);
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(x, y, 8 + p2 * 26, 0, 6.283); ctx.stroke();
      if (W > 1024 && p2 < 0.85) {
        var lx = x - nx * 58, ly = y - ny * 58;
        ctx.strokeStyle = rgba(AMBER, (1 - p2) * 0.6);
        ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(x - nx * 12, y - ny * 12); ctx.lineTo(lx + nx * 12, ly + ny * 12); ctx.stroke();
        ctx.fillStyle = rgba(AMBER, Math.min(1, (1 - p2) * 1.4));
        ctx.font = '600 11px "JetBrains Mono", ui-monospace, monospace';
        ctx.fillText(mkm.label, lx, ly);
      }
    }
  }

  function markFor(i) {
    for (var m = 0; m < marks.length; m++) if (marks[m].i === i) return marks[m];
    return null;
  }

  function mutate(now) {
    var i = 10 + ((Math.random() * (N - 20)) | 0);
    var from = seq[i];
    var choices = BASES.filter(function (x) { return x !== from; });
    var to = choices[(Math.random() * 3) | 0];
    seq[i] = to;
    marks.push({ i: i, t0: now, p: 0, label: 'c.' + (i * 3 + 101) + from + '>' + to });
  }

  function frame(now) {
    raf = 0;
    if (!onScreen || document.hidden) return;
    var dt = last ? Math.min(50, now - last) : 16;
    last = now;
    t += dt * 0.00055;
    tilt.x += (pointer.x - tilt.x) * 0.04;
    tilt.y += (pointer.y - tilt.y) * 0.04;
    if (now - lastMut > 1700) { mutate(now); lastMut = now; }
    for (var m = marks.length - 1; m >= 0; m--) {
      marks[m].p = Math.min(1, (now - marks[m].t0) / 2200);
      if (marks[m].p >= 1) marks.splice(m, 1);
    }
    draw();
    raf = requestAnimationFrame(frame);
  }

  function start() { if (!reduce && !raf) { last = 0; raf = requestAnimationFrame(frame); } }

  window.addEventListener('resize', function () { resize(); });
  window.addEventListener('pointermove', function (e) {
    pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });
  document.addEventListener('visibilitychange', function () { if (!document.hidden) start(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { onScreen = en[0].isIntersecting; if (onScreen) start(); }).observe(canvas);
  }

  resize();
  if (reduce) { t = 0.8; draw(); } else start();

  /* ---------- Sequence ticker ---------- */
  var ticker = document.querySelector('[data-ticker]');
  if (ticker) {
    var codons = [];
    for (var c = 0; c < 70; c++) {
      var cod = BASES[(Math.random() * 4) | 0] + BASES[(Math.random() * 4) | 0] + BASES[(Math.random() * 4) | 0];
      if (c % 17 === 0) cod = '<b>ATG</b>';
      else if (c % 23 === 11) cod = cod.slice(0, 2) + '<em>' + BASES[(Math.random() * 4) | 0] + '</em>';
      codons.push('<span>' + cod + '</span>');
    }
    var line = codons.join('');
    ticker.innerHTML = line + line;
  }
})();
