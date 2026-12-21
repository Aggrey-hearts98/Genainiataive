/* =====================================================================
   AANLABS — partner & collaboration network map
   Dot-matrix world map generated from Natural Earth 1:110m land polygons
   (public domain, naturalearthdata.com), encoded as hex bit-rows.
   Rendered as a single SVG path ("M x y h0" + round caps = dots).
   ===================================================================== */
(function () {
  'use strict';
  var host = document.querySelector('[data-world-map]');
  if (!host) return;
  var places = (window.AAN_DATA && window.AAN_DATA.places) || [];
  var MAP = { w: 180, h: 72, lat0: 84, lat1: -58, rows: ["0000000000007f800ffc0000000000000000000000000", "000000000017ff3fffffe000000000000040000000000", "00000000061df0ffffff0000f80000000074000000000", "000000030023c1ffffff8000600000000006000000000", "00000000b8afc007ffff00000000038003ffe001d8000", "0000000e8db7b003fffc0000000004003ffffcc000000", "80100008fc33fc01fffe00000000040dffffffeffc001", "00fffbfe7ed98f80fff800001fe000cdfffffffffffdf", "c0ffffffffff93c1ff8000007ffebffdfffffffffffff", "33ffffffffff1f00fc01e000f9e3fffffffffffffffff", "047ffffffff903c0f8000003f7ffffffffffffffffffe", "01ffffffffe01c0078000007e7ffffffffffffffff2f0", "007a0fffffe01e4000000007e3fffffffffffffffa300", "001401fffff00fe000000180c3ffffffffffffff00f00", "000000fffffe1ff00000008287fffffffffffffc00e00", "0000017fffff9ffc000006c7ffffffffffffffff40c00", "0000003ffffffff8000000efffffffffffffffff40800", "0000001fffffff240000003fffffffffffffffff40000", "0000000fffffffc30000007fffffffffffffffff00000", "0000000ffffffff00000007f7fb7c7fffffffffe00000", "0000000ffffffe000000027dbf03cffffffffffc60000", "0000000ffffffe00000003e2cf31c7ffffffffe080000", "0000000ffffff800000007c209ffe7fffffffcc080000", "00000007fffff000000003c0c4ffe7fffffffa6100000", "00000007fffff0000000007e000ffffffffffc6300000", "00000001ffffe000000003fe000ffffffffffc1800000", "00000000ffff8000000007ffce1ffffffffffe1000000", "00000000bff98000000007ffffffdffffffffe0000000", "000000005f80400000000fffffefcffffffffc0000000", "000000001f80400000001fffffeff1fffffffc0000000", "000000000f80000000003ffffff7fe0ffffffa0000000", "000000000780200000003ffffff3ff07fcffc00000000", "0000000007c4000000003ffffffbfe03f87e000000000", "0000000001fc100000003ffffff9fc01f07e020000000", "00000000005d000000003ffffffdf001c05f020000000", "00000000000f000000003ffffffec001c01f830000000", "000000000001000000003fffffff1000c017808000000", "0000000000010fe000001fffffffe000c012050000000", "0000000000005ff000001fffffffe0002010018000000", "0000000000001ff8000007efffffe0000008088000000", "0000000000001fff00000003ffffc000002c180000000", "0000000000001fff80000001ffff80000014380000000", "0000000000003fff80000001ffff0000000cf80000000", "0000000000003ffff0000001fffe0000000c720800000", "0000000000003ffffe000001fffc00000006100fc0000", "0000000000003fffff000000fff8000000020001ed000", "0000000000003fffff800000fffc000000006001f0400", "0000000000001fffff0000007ffc00000000000008000", "0000000000001ffffe0000007ffc00000000000800000", "0000000000000ffffe000000fffc20000000001c40000", "00000000000007fffe000000fffc6000000000fc60040", "00000000000003fffc000000fff8e000000001ffe0000", "00000000000001fffc000000fff0c000000001fff0000", "00000000000001fffc0000007ff0c00000000ffff8000", "00000000000001fff00000007ff0c00000001ffff8000", "00000000000001ffc00000007fc0000000001ffffc000", "00000000000001ffc00000003fc0000000001ffffe000", "00000000000003ff800000003fc0000000000ffffe000", "00000000000003ff000000001f80000000000ffffc000", "00000000000003ff000000001f00000000000f07fc000", "00000000000003f8000000000000000000000001f8000", "00000000000007f8000000000000000000000000f8004", "00000000000007e000000000000000000000000000006", "00000000000007800000000000000000000000003000c", "00000000000003c000000000000000000000000010010", "000000000000078000000000000000000000000000070", "000000000000078000000000000000000000000000000", "0000000000000f0000000000000000080000000000000", "0000000000000e0000000000000000000000000000000", "000000000000070000000000000000000000000000000", "000000000000030000000000000000000000000000000", "000000000000000000000000000000000000000000000"] };
  var CELL = 5;
  var VW = MAP.w * CELL, VH = MAP.h * CELL;
  var ns = 'http://www.w3.org/2000/svg';

  function project(lat, lon) {
    return { x: ((lon + 180) / 360) * VW, y: ((MAP.lat0 - lat) / (MAP.lat0 - MAP.lat1)) * VH };
  }

  // Decode the bitmap into one path
  var d = '';
  MAP.rows.forEach(function (hex, r) {
    for (var i = 0; i < hex.length; i++) {
      var nib = parseInt(hex.charAt(i), 16);
      for (var b = 0; b < 4; b++) {
        if (nib & (8 >> b)) {
          var c = i * 4 + b;
          if (c >= MAP.w) continue;
          d += 'M' + (c * CELL + CELL / 2) + ' ' + (r * CELL + CELL / 2) + 'h0';
        }
      }
    }
  });

  var hub = places.filter(function (p) { return p.type === 'hub'; })[0];
  var hp = hub ? project(hub.lat, hub.lon) : null;
  var arcs = '', pins = '';
  places.forEach(function (p, i) {
    var pt = project(p.lat, p.lon);
    if (hp && p !== hub) {
      var mx = (hp.x + pt.x) / 2, my = (hp.y + pt.y) / 2;
      var dist = Math.sqrt(Math.pow(pt.x - hp.x, 2) + Math.pow(pt.y - hp.y, 2));
      var cy = my - Math.min(140, dist * 0.35);
      arcs += '<path class="map-arc" style="animation-delay:' + (-i * 0.3) + 's" d="M' + hp.x.toFixed(1) + ' ' + hp.y.toFixed(1) + ' Q' + mx.toFixed(1) + ' ' + cy.toFixed(1) + ' ' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + '"/>';
    }
    var cls = 'map-pin' + (p.type === 'hub' ? ' map-pin--hub' : '') + (p.type === 'collab' ? ' map-pin--collab' : '');
    pins += '<g class="' + cls + '" tabindex="0" role="button" data-i="' + i + '" aria-label="' + p.name + ': ' + p.org + '" transform="translate(' + pt.x.toFixed(1) + ' ' + pt.y.toFixed(1) + ')">' +
      '<circle class="map-pin__pulse" r="9" style="animation-delay:' + (i * 0.4) + 's' + (p.type === 'collab' ? ';fill:rgba(16,185,129,.35)' : '') + '"/>' +
      '<circle class="map-pin__dot" r="' + (p.type === 'hub' ? 6 : 4.5) + '"' + (p.type === 'collab' ? ' style="fill:#10b981"' : '') + '/></g>';
  });

  host.innerHTML =
    '<svg viewBox="0 0 ' + VW + ' ' + VH + '" role="img" aria-label="World map showing AANLABS partner and collaboration locations">' +
      '<defs><linearGradient id="arcGrad" x1="0" x2="1"><stop offset="0" stop-color="#16c3ec"/><stop offset="1" stop-color="#3a8df5"/></linearGradient></defs>' +
      '<path class="map-dots" d="' + d + '" stroke="#2a5594" stroke-width="2.6" stroke-linecap="round" fill="none"/>' +
      arcs + pins +
    '</svg><div class="map-tooltip" aria-hidden="true"></div>';

  var svg = host.querySelector('svg');
  var tip = host.querySelector('.map-tooltip');
  function showTip(g) {
    var p = places[+g.getAttribute('data-i')];
    var box = host.getBoundingClientRect();
    var r = g.getBoundingClientRect();
    tip.innerHTML = '<strong>' + window.AAN.esc(p.name) + '</strong><span>' + window.AAN.esc(p.org) + '</span>';
    var x = r.left + r.width / 2 - box.left;
    tip.style.left = Math.max(110, Math.min(box.width - 110, x)) + 'px';
    tip.style.top = (r.top - box.top) + 'px';
    tip.classList.add('is-visible');
    svg.querySelectorAll('.map-pin').forEach(function (n) { n.classList.toggle('is-active', n === g); });
  }
  function hideTip() { tip.classList.remove('is-visible'); svg.querySelectorAll('.map-pin').forEach(function (n) { n.classList.remove('is-active'); }); }
  svg.querySelectorAll('.map-pin').forEach(function (g) {
    g.addEventListener('mouseenter', function () { showTip(g); });
    g.addEventListener('focus', function () { showTip(g); });
    g.addEventListener('mouseleave', hideTip);
    g.addEventListener('blur', hideTip);
    g.addEventListener('click', function () { showTip(g); });
  });
})();
