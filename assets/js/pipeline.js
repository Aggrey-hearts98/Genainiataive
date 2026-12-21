/* =====================================================================
   AANLABS — "From sample to decision" pipeline explorer
   Original, hand-built scientific schematics (inline SVG + CSS motion).
   Drop BioRender exports into assets/img/biorender/ and reference them in
   FIGURES below if you prefer licensed BioRender artwork.
   ===================================================================== */
(function () {
  'use strict';

  var host = document.querySelector('[data-pipeline]');
  if (!host) return;
  var steps = (window.AAN_DATA && window.AAN_DATA.pipeline) || [];
  if (!steps.length) return;
  var ic = window.AAN.icon, esc = window.AAN.esc;
  var reduce = window.AAN.reduceMotion;

  /* Animation vocabulary for the figures (namespaced pf-*) */
  if (!document.getElementById('pf-styles')) {
    var st = document.createElement('style');
    st.id = 'pf-styles';
    st.textContent = [
      '.pf-draw{stroke-dasharray:var(--len,600);stroke-dashoffset:var(--len,600);animation:pfDraw 1.3s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}',
      '@keyframes pfDraw{to{stroke-dashoffset:0}}',
      '.pf-fade{opacity:0;animation:pfFade .6s ease forwards;animation-delay:var(--d,0s)}',
      '@keyframes pfFade{to{opacity:1}}',
      '.pf-rise{opacity:0;transform:translateY(14px);animation:pfRise .7s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}',
      '@keyframes pfRise{to{opacity:1;transform:none}}',
      '.pf-drop{opacity:0;transform:translateY(-16px);animation:pfRise .55s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}',
      '.pf-pop{transform-box:fill-box;transform-origin:center;transform:scale(0);animation:pfPop .45s cubic-bezier(.3,1.6,.5,1) forwards;animation-delay:var(--d,0s)}',
      '@keyframes pfPop{to{transform:scale(1)}}',
      '.pf-stream{opacity:0;animation:pfStream 2.6s linear infinite;animation-delay:var(--d,0s)}',
      '@keyframes pfStream{0%{transform:translateX(-26px);opacity:0}15%,80%{opacity:1}100%{transform:translateX(34px);opacity:0}}',
      '.pf-blink{animation:pfBlink 1.6s ease-in-out infinite;animation-delay:var(--d,0s)}',
      '@keyframes pfBlink{50%{opacity:.2}}',
      '.pf-pulse{stroke-dasharray:6 240;stroke-dashoffset:246;animation:pfPulse 2.4s linear infinite;animation-delay:var(--d,0s)}',
      '@keyframes pfPulse{to{stroke-dashoffset:0}}',
      '.pf-grow-y{transform-box:fill-box;transform-origin:50% 100%;transform:scaleY(0);animation:pfGrowY .9s cubic-bezier(.2,.7,.2,1) forwards;animation-delay:var(--d,0s)}',
      '@keyframes pfGrowY{to{transform:scaleY(1)}}',
      '.pf-grow-x{transform-box:fill-box;transform-origin:0 50%;animation:pfGrowX 3.2s ease-in-out infinite alternate}',
      '@keyframes pfGrowX{from{transform:scaleX(.12)}to{transform:scaleX(1)}}',
      '.pf-ring{transform-box:fill-box;transform-origin:center;animation:pfRing 2s ease-out infinite;animation-delay:var(--d,0s)}',
      '@keyframes pfRing{from{transform:scale(.5);opacity:1}to{transform:scale(2.8);opacity:0}}',
      '@media (prefers-reduced-motion: reduce){[class*="pf-"]{animation:none!important;opacity:1!important;transform:none!important;stroke-dashoffset:0!important}}'
    ].join('\n');
    document.head.appendChild(st);
  }

  var C = { line: '#cfe0f6', blue: '#3a8df5', cyan: '#16c3ec', teal: '#10b981', amber: '#f2a320', deep: '#061a35', panel: '#0d2a55', soft: '#12305f', edge: '#2c5a9c' };
  var NUC = [C.cyan, C.blue, C.teal, '#9cc3ff'];

  function d(n) { return 'style="--d:' + n + 's"'; }

  var FIGURES = {
    sample: function () {
      var tubes = [58, 104, 150].map(function (x, i) {
        var cap = [C.cyan, C.blue, C.teal][i];
        var code = i === 1 ? [0, 3, 5, 6, 9, 11, 14, 15].map(function (o) { return '<rect x="' + (x + 6 + o) + '" y="96" width="' + (o % 3 ? 1 : 2) + '" height="28" fill="' + C.line + '" opacity=".8"/>'; }).join('') : '';
        return '<g class="pf-rise" ' + d(i * 0.12) + '>' +
          '<rect x="' + x + '" y="70" width="26" height="118" rx="13" fill="rgba(255,255,255,.05)" stroke="' + C.line + '" stroke-width="2"/>' +
          '<path d="M' + (x + 3) + ' 138 h20 v38 a10 10 0 0 1 -20 0z" fill="' + cap + '" opacity=".55"/>' +
          '<rect x="' + (x - 4) + '" y="58" width="34" height="16" rx="4" fill="' + cap + '"/>' + code + '</g>';
      }).join('');
      var rows = ['SAMPLE_ID', 'LOCATION', 'COLLECTION_DATE', 'CLINICAL'].map(function (lbl, i) {
        var y = 78 + i * 34;
        return '<text x="244" y="' + y + '" class="fig-label">' + lbl + '</text>' +
          '<rect x="244" y="' + (y + 6) + '" width="' + [92, 76, 84, 64][i] + '" height="8" rx="4" fill="' + C.soft + '"/>' +
          '<g class="pf-pop" ' + d(0.6 + i * 0.22) + '><circle cx="352" cy="' + (y + 6) + '" r="8" fill="' + C.teal + '"/><path d="M348 ' + (y + 6) + 'l3 3 5-6" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round"/></g>';
      }).join('');
      return '<svg viewBox="0 0 400 250" role="img" aria-label="Sample tubes in a rack beside a structured metadata form">' +
        '<rect x="34" y="176" width="168" height="16" rx="4" fill="#18407a"/><rect x="44" y="192" width="10" height="34" rx="2" fill="' + C.soft + '"/><rect x="182" y="192" width="10" height="34" rx="2" fill="' + C.soft + '"/>' +
        tubes +
        '<text x="40" y="244" class="fig-label">SAMPLES · BARCODED</text>' +
        '<g class="pf-fade" ' + d(0.25) + '><rect x="228" y="44" width="144" height="182" rx="14" fill="' + C.panel + '" stroke="' + C.edge + '"/>' +
        '<rect x="272" y="36" width="56" height="16" rx="6" fill="' + C.blue + '"/>' + rows + '</g>' +
        '<path class="pf-draw" style="--len:60;--d:.4s" d="M206 120 h18" stroke="' + C.line + '" stroke-width="2" stroke-dasharray="4 4" fill="none"/>' +
        '</svg>';
    },

    sequence: function () {
      var reads = '';
      for (var r = 0; r < 6; r++) {
        var y = 76 + r * 24, x = 262, segs = '';
        for (var s = 0; s < 7; s++) segs += '<rect x="' + (x + s * 14) + '" y="' + y + '" width="12" height="7" rx="2" fill="' + NUC[(r * 3 + s * 7) % 4] + '"/>';
        reads += '<g class="pf-stream" ' + d(r * 0.38) + '>' + segs + '</g>';
      }
      var wells = '';
      for (var w = 0; w < 5; w++) wells += '<circle class="pf-blink" ' + d(w * 0.25) + ' cx="' + (180 + w * 8) + '" cy="97" r="1.8" fill="' + C.cyan + '"/>';
      return '<svg viewBox="0 0 400 250" role="img" aria-label="A sequencing instrument producing a stream of DNA reads">' +
        '<defs><linearGradient id="pfDev" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#16407e"/><stop offset="1" stop-color="#0d2a55"/></linearGradient></defs>' +
        '<g class="pf-rise"><rect x="28" y="58" width="206" height="158" rx="18" fill="url(#pfDev)" stroke="' + C.edge + '"/>' +
        '<rect x="46" y="76" width="114" height="74" rx="8" fill="' + C.deep + '" stroke="#1f4a85"/>' +
        '<text x="54" y="92" class="fig-label">SIGNAL</text>' +
        '<path class="pf-draw" style="--len:260;--d:.3s" d="M52 124 h8 l4 -14 l5 22 l5 -30 l6 26 l5 -8 l6 12 l5 -20 l6 16 l5 -4 l6 6 l5 -16 l6 20 l5 -10 l6 4 h10" fill="none" stroke="' + C.cyan + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<rect x="172" y="86" width="46" height="22" rx="5" fill="' + C.soft + '" stroke="' + C.edge + '"/>' + wells +
        '<text x="172" y="124" class="fig-label">FLOW CELL</text>' +
        '<rect x="46" y="168" width="170" height="10" rx="5" fill="' + C.soft + '"/>' +
        '<rect class="pf-grow-x" x="46" y="168" width="170" height="10" rx="5" fill="' + C.blue + '"/>' +
        '<text x="46" y="198" class="fig-label">RUN IN PROGRESS</text></g>' +
        '<path d="M238 136 h16" stroke="' + C.line + '" stroke-width="2" stroke-dasharray="4 4"/>' + reads +
        '<text x="262" y="238" class="fig-label">FASTQ READS →</text></svg>';
    },

    assemble: function () {
      var reads = [[40, 44, 90], [170, 44, 100], [300, 44, 60], [70, 62, 110], [220, 62, 95], [30, 80, 80], [130, 80, 120], [290, 80, 75],
        [90, 98, 100], [210, 98, 110], [50, 116, 95], [165, 116, 90], [275, 116, 90], [110, 134, 120], [250, 134, 105]];
      var VX = 232;
      var html = reads.map(function (r, i) {
        var hit = r[0] <= VX && r[0] + r[2] >= VX + 3;
        return '<g class="pf-drop" ' + d(i * 0.07) + '><rect x="' + r[0] + '" y="' + r[1] + '" width="' + r[2] + '" height="9" rx="4.5" fill="' + (i % 3 ? C.blue : '#2f6fd0') + '"/>' +
          (hit ? '<rect x="' + VX + '" y="' + r[1] + '" width="4" height="9" fill="' + C.amber + '"/>' : '') + '</g>';
      }).join('');
      return '<svg viewBox="0 0 400 250" role="img" aria-label="Sequencing reads aligned to a reference genome, revealing a shared variant">' +
        '<text x="30" y="30" class="fig-label">ALIGNED READS</text>' + html +
        '<path class="pf-fade" ' + d(1.1) + ' d="M30 196 C 70 176, 100 168, 140 170 S 210 160, 250 166 S 330 182, 370 196 Z" fill="' + C.cyan + '" opacity=".22"/>' +
        '<text x="30" y="160" class="fig-label pf-fade" ' + d(1.1) + '>COVERAGE</text>' +
        '<rect x="30" y="200" width="340" height="8" rx="4" fill="' + C.line + '" opacity=".9"/>' +
        '<g class="pf-pop" ' + d(1.4) + '><path d="M' + (VX - 5) + ' 222 l7 -10 l7 10z" fill="' + C.amber + '"/></g>' +
        '<text x="30" y="236" class="fig-label">REFERENCE</text>' +
        '<text x="' + (VX + 12) + '" y="236" class="fig-label pf-fade" style="--d:1.5s;fill:' + C.amber + '">VARIANT CALLED</text>' +
        '</svg>';
    },

    phylo: function () {
      var P = [
        ['M30 124 H70', C.line, 0], ['M70 66 V182', C.line, .15],
        ['M70 66 H140', C.line, .3], ['M140 40 V92', C.line, .45], ['M70 182 H160', C.line, .3], ['M160 142 V210', C.line, .45],
        ['M140 40 H220', C.cyan, .6], ['M220 26 V54', C.cyan, .75], ['M220 26 H350', C.cyan, .9], ['M220 54 H330', C.cyan, .9],
        ['M140 92 H260', C.blue, .6], ['M260 80 V104', C.blue, .75], ['M260 80 H352', C.blue, .9], ['M260 104 H338', C.blue, .9],
        ['M160 142 H240', C.teal, .6], ['M240 130 V154', C.teal, .75], ['M240 130 H346', C.teal, .9], ['M240 154 H334', C.teal, .9],
        ['M160 210 H290', C.amber, .6], ['M290 196 V222', C.amber, .75], ['M290 196 H354', C.amber, .9], ['M290 222 H342', C.amber, .9]
      ];
      var leaves = [[350, 26, C.cyan], [330, 54, C.cyan], [352, 80, C.blue], [338, 104, C.blue], [346, 130, C.teal], [334, 154, C.teal], [354, 196, C.amber], [342, 222, C.amber]];
      return '<svg viewBox="0 0 400 250" role="img" aria-label="A phylogenetic tree with four coloured clades, one of them emerging">' +
        P.map(function (p) { return '<path class="pf-draw" style="--len:200;--d:' + p[2] + 's" d="' + p[0] + '" stroke="' + p[1] + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }).join('') +
        leaves.map(function (l, i) { return '<circle class="pf-pop" ' + d(1.15 + i * 0.05) + ' cx="' + l[0] + '" cy="' + l[1] + '" r="5" fill="' + l[2] + '" stroke="#061a35" stroke-width="2"/>'; }).join('') +
        '<g class="pf-fade" ' + d(1.6) + '><rect x="300" y="168" width="84" height="18" rx="9" fill="rgba(242,163,32,.16)" stroke="' + C.amber + '"/><text x="342" y="180" text-anchor="middle" class="fig-label" style="fill:' + C.amber + '">NEW CLUSTER</text></g>' +
        '<path d="M30 240 H370" stroke="' + C.edge + '"/>' + [30, 110, 190, 270, 350].map(function (x) { return '<path d="M' + x + ' 236 V244" stroke="' + C.edge + '"/>'; }).join('') +
        '<text x="372" y="236" text-anchor="end" class="fig-label">TIME →</text></svg>';
    },

    model: function () {
      var L1 = [70, 110, 150, 190], L2 = [52, 91, 130, 169, 208], L3 = [92, 130, 168];
      var edges = '', pulses = '', k = 0;
      L1.forEach(function (a) { L2.forEach(function (b) { edges += '<path d="M48 ' + a + ' L118 ' + b + '" stroke="' + C.edge + '" stroke-width="1" opacity=".7"/>'; if (k++ % 4 === 0) pulses += '<path class="pf-pulse" ' + d((k % 7) * 0.3) + ' d="M48 ' + a + ' L118 ' + b + '" stroke="' + C.cyan + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }); });
      L2.forEach(function (a) { L3.forEach(function (b) { edges += '<path d="M118 ' + a + ' L188 ' + b + '" stroke="' + C.edge + '" stroke-width="1" opacity=".7"/>'; if (k++ % 3 === 0) pulses += '<path class="pf-pulse" ' + d((k % 5) * 0.35) + ' d="M118 ' + a + ' L188 ' + b + '" stroke="' + C.cyan + '" stroke-width="2.4" fill="none" stroke-linecap="round"/>'; }); });
      var nodes = L1.map(function (y) { return '<circle cx="48" cy="' + y + '" r="8" fill="' + C.panel + '" stroke="' + C.blue + '" stroke-width="2"/>'; }).join('') +
        L2.map(function (y) { return '<circle cx="118" cy="' + y + '" r="8" fill="' + C.panel + '" stroke="' + C.blue + '" stroke-width="2"/>'; }).join('') +
        L3.map(function (y) { return '<circle cx="188" cy="' + y + '" r="8" fill="' + C.cyan + '" stroke="#fff" stroke-width="1.5"/>'; }).join('');
      return '<svg viewBox="0 0 400 250" role="img" aria-label="A neural network feeding a forecast chart with an uncertainty band">' +
        edges + pulses + nodes +
        '<text x="30" y="236" class="fig-label">GENOMIC · EPI · ENVIRONMENT</text>' +
        '<g class="pf-fade" ' + d(0.2) + '><rect x="222" y="40" width="160" height="176" rx="12" fill="' + C.panel + '" stroke="' + C.edge + '"/>' +
        '<path d="M238 196 H370 M238 60 V196" stroke="' + C.edge + '"/>' +
        '<path class="pf-fade" ' + d(1.2) + ' d="M316 150 L334 128 L350 114 L366 98 L370 94 L370 156 L366 154 L350 152 L334 152 L316 150Z" fill="' + C.cyan + '" opacity=".18"/>' +
        '<path class="pf-draw" style="--len:120;--d:.5s" d="M240 178 L256 170 L272 174 L288 158 L302 148 L316 150" stroke="' + C.cyan + '" stroke-width="2.4" fill="none" stroke-linejoin="round"/>' +
        '<path class="pf-draw" style="--len:80;--d:1.1s" d="M316 150 L334 140 L350 132 L370 124" stroke="' + C.amber + '" stroke-width="2.4" stroke-dasharray="5 4" fill="none"/>' +
        '<text x="240" y="56" class="fig-label">OBSERVED</text><text x="324" y="56" class="fig-label" style="fill:' + C.amber + '">FORECAST</text></g>' +
        '</svg>';
    },

    decide: function () {
      var bars = [34, 48, 40, 62, 54, 78].map(function (h, i) {
        return '<rect class="pf-grow-y" ' + d(0.3 + i * 0.1) + ' x="' + (194 + i * 28) + '" y="' + (208 - h) + '" width="18" height="' + h + '" rx="4" fill="' + (i === 5 ? C.amber : C.blue) + '"/>';
      }).join('');
      var dots = [[84, 118], [110, 140], [72, 160], [128, 112], [96, 178], [140, 160], [118, 188]].map(function (p, i) {
        return '<circle class="pf-pop" ' + d(0.4 + i * 0.08) + ' cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + C.cyan + '"/>';
      }).join('');
      return '<svg viewBox="0 0 400 250" role="img" aria-label="A public health dashboard with a map, trend bars and an alert">' +
        '<g class="pf-rise"><rect x="22" y="30" width="356" height="200" rx="14" fill="' + C.panel + '" stroke="' + C.edge + '"/>' +
        '<circle cx="40" cy="46" r="4" fill="#e5484d"/><circle cx="54" cy="46" r="4" fill="' + C.amber + '"/><circle cx="68" cy="46" r="4" fill="' + C.teal + '"/>' +
        '<path d="M22 60 H378" stroke="' + C.edge + '"/></g>' +
        '<rect x="38" y="74" width="134" height="140" rx="10" fill="' + C.soft + '"/>' +
        '<path class="pf-fade" ' + d(0.2) + ' d="M70 92 C 100 84, 132 90, 150 112 C 160 132, 150 150, 152 170 C 150 196, 128 206, 110 202 C 92 198, 86 180, 72 172 C 56 160, 54 130, 60 112 C 62 102, 64 96, 70 92Z" fill="#18407a" stroke="' + C.edge + '"/>' +
        dots +
        '<circle class="pf-ring" cx="128" cy="112" r="6" fill="none" stroke="' + C.amber + '" stroke-width="2"/><circle cx="128" cy="112" r="4.5" fill="' + C.amber + '"/>' +
        '<text x="46" y="88" class="fig-label">SITES</text>' +
        '<rect x="186" y="74" width="84" height="44" rx="8" fill="' + C.soft + '"/><rect x="280" y="74" width="84" height="44" rx="8" fill="' + C.soft + '"/>' +
        '<text x="194" y="90" class="fig-label">SAMPLES</text><text x="288" y="90" class="fig-label">LINEAGES</text>' +
        '<path class="pf-draw" style="--len:90;--d:.5s" d="M194 108 l10 -4 l10 2 l10 -6 l10 1 l10 -5 l10 -2" stroke="' + C.cyan + '" stroke-width="2" fill="none"/>' +
        '<path class="pf-draw" style="--len:90;--d:.6s" d="M288 104 l10 2 l10 -3 l10 4 l10 -6 l10 2 l10 -1" stroke="' + C.teal + '" stroke-width="2" fill="none"/>' +
        bars + '<path d="M186 208 H366" stroke="' + C.edge + '"/>' +
        '<g class="pf-pop" ' + d(1.1) + '><rect x="262" y="16" width="108" height="24" rx="12" fill="' + C.amber + '"/><text x="316" y="32" text-anchor="middle" class="fig-label" style="fill:#2a1a00;font-weight:600">SIGNAL FLAGGED</text></g>' +
        '</svg>';
    }
  };

  /* ---------- Build component ---------- */
  var interval = parseInt(host.getAttribute('data-autoplay') || '7000', 10);
  var current = 0, timer = null, playing = !reduce, hover = false, inView = true;

  host.classList.add('pipeline');
  host.innerHTML =
    '<span class="pipeline__progress" aria-hidden="true"></span>' +
    '<ol class="pipeline__track" role="tablist" aria-label="Pipeline steps">' +
    steps.map(function (s, i) {
      return '<li class="pipeline__step"><button class="pipeline__btn" type="button" role="tab" id="pl-tab-' + i + '" aria-controls="pl-panel" aria-selected="false" tabindex="-1">' +
        '<span class="pipeline__node">' + ic(s.icon) + '</span><span class="pipeline__num">STEP 0' + (i + 1) + '</span><span class="pipeline__label">' + esc(s.label) + '</span></button></li>';
    }).join('') + '</ol>' +
    '<div class="pipeline__stage" id="pl-panel" role="tabpanel" tabindex="0">' +
      '<div class="pipeline__figure"></div>' +
      '<div class="pipeline__copy"><span class="eyebrow"></span><h3></h3><p></p><div class="cluster"></div>' +
      '<div class="pipeline__controls">' +
        '<button class="icon-btn" type="button" data-pl="prev" aria-label="Previous step">' + ic('arrow-left') + '</button>' +
        '<button class="icon-btn" type="button" data-pl="toggle" aria-label="Pause autoplay">' + ic('pause') + '</button>' +
        '<button class="icon-btn" type="button" data-pl="next" aria-label="Next step">' + ic('arrow-right') + '</button>' +
      '</div></div>' +
    '</div>';

  var tabs = Array.prototype.slice.call(host.querySelectorAll('.pipeline__btn'));
  var stage = host.querySelector('.pipeline__stage');
  var fig = host.querySelector('.pipeline__figure');
  var copy = host.querySelector('.pipeline__copy');
  var progress = host.querySelector('.pipeline__progress');
  var toggleBtn = host.querySelector('[data-pl="toggle"]');

  function show(i, focus) {
    current = (i + steps.length) % steps.length;
    var s = steps[current];
    tabs.forEach(function (t, n) {
      t.setAttribute('aria-selected', String(n === current));
      t.tabIndex = n === current ? 0 : -1;
      t.classList.toggle('is-done', n < current);
    });
    stage.setAttribute('aria-labelledby', 'pl-tab-' + current);
    fig.innerHTML = (FIGURES[s.id] || function () { return ''; })();
    copy.querySelector('.eyebrow').textContent = 'Step 0' + (current + 1) + ' · ' + s.label;
    copy.querySelector('h3').textContent = s.title;
    copy.querySelector('p').textContent = s.text;
    copy.querySelector('.cluster').innerHTML = s.tools.map(function (t) { return '<span class="tag tag--mono">' + esc(t) + '</span>'; }).join('');
    progress.style.width = (current / (steps.length - 1)) * 92 + '%';
    host.classList.remove('is-animating'); void host.offsetWidth; host.classList.add('is-animating');
    if (focus) tabs[current].focus();
    schedule();
  }
  function schedule() {
    clearTimeout(timer);
    if (playing && !hover && inView) timer = setTimeout(function () { show(current + 1); }, interval);
  }
  function setPlaying(p) {
    playing = p;
    toggleBtn.innerHTML = ic(p ? 'pause' : 'play');
    toggleBtn.setAttribute('aria-label', p ? 'Pause autoplay' : 'Play autoplay');
    schedule();
  }

  tabs.forEach(function (t, i) {
    t.addEventListener('click', function () { setPlaying(false); show(i); });
    t.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); setPlaying(false); show(current + 1, true); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); setPlaying(false); show(current - 1, true); }
    });
  });
  host.querySelector('[data-pl="prev"]').addEventListener('click', function () { setPlaying(false); show(current - 1); });
  host.querySelector('[data-pl="next"]').addEventListener('click', function () { setPlaying(false); show(current + 1); });
  toggleBtn.addEventListener('click', function () { setPlaying(!playing); });
  host.addEventListener('mouseenter', function () { hover = true; clearTimeout(timer); });
  host.addEventListener('mouseleave', function () { hover = false; schedule(); });
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { inView = en[0].isIntersecting; schedule(); }, { threshold: 0.35 }).observe(host);
  }
  setPlaying(playing);
  show(0);
})();
