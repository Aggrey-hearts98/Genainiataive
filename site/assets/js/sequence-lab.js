/* =====================================================================
   AANLABS Sequence Lab: an in-browser DNA/RNA toolkit
   Everything runs locally in the browser. No uploads, no libraries.
   Features: FASTA parsing, IUPAC validation, length/GC/Tm/MW,
   base composition, sliding-window GC plot, six-frame translation
   (NCBI standard code, table 1), reverse complement and an ORF finder.
   ===================================================================== */
(function () {
  'use strict';

  var host = document.querySelector('[data-sequence-lab]');
  if (!host) return;
  var ic = window.AAN.icon, esc = window.AAN.esc;

  /* ---------- Biology helpers ---------- */
  var B = 'TCAG';
  var AA = 'FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG';
  var CODE = {};
  for (var i = 0; i < 4; i++) for (var j = 0; j < 4; j++) for (var k = 0; k < 4; k++) CODE[B[i] + B[j] + B[k]] = AA[16 * i + 4 * j + k];
  var COMP = { A: 'T', T: 'A', G: 'C', C: 'G', N: 'N', R: 'Y', Y: 'R', S: 'S', W: 'W', K: 'M', M: 'K', B: 'V', V: 'B', D: 'H', H: 'D' };
  var VALID = /^[ACGTNRYSWKMBDHV]*$/;
  var COLORS = { A: '#16c3ec', C: '#9cc3ff', G: '#10b981', T: '#0b5fdc', N: '#8494aa' };

  function revcomp(s) {
    var out = new Array(s.length);
    for (var n = 0; n < s.length; n++) out[s.length - 1 - n] = COMP[s[n]] || 'N';
    return out.join('');
  }
  function translate(s) {
    var out = '';
    for (var n = 0; n + 2 < s.length; n += 3) out += CODE[s.substr(n, 3)] || 'X';
    return out;
  }
  function parse(raw) {
    var text = raw.replace(/\r/g, '');
    var name = '';
    if (/^\s*>/.test(text)) {
      var lines = text.trim().split('\n');
      name = lines[0].replace(/^>\s*/, '').split(/\s|\|/)[0];
      var seqLines = [];
      for (var l = 1; l < lines.length; l++) { if (/^>/.test(lines[l])) break; seqLines.push(lines[l]); }
      text = seqLines.join('');
    }
    var seq = text.replace(/[\s\d]/g, '').toUpperCase();
    var wasRNA = /U/.test(seq) && !/T/.test(seq);
    seq = seq.replace(/U/g, 'T');
    return { name: name, seq: seq, rna: wasRNA };
  }
  function findORFs(seq, minAA) {
    var res = [];
    var strands = [{ s: seq, sign: 1 }, { s: revcomp(seq), sign: -1 }];
    var L = seq.length;
    strands.forEach(function (st) {
      for (var f = 0; f < 3; f++) {
        var start = -1;
        for (var p = f; p + 2 < st.s.length; p += 3) {
          var cod = st.s.substr(p, 3);
          if (start < 0 && cod === 'ATG') start = p;
          else if (start >= 0 && (cod === 'TAA' || cod === 'TAG' || cod === 'TGA')) {
            var aaLen = (p - start) / 3;
            if (aaLen >= minAA) {
              var a = start + 1, b = p + 3;
              res.push({
                frame: (st.sign > 0 ? '+' : '−') + (f + 1),
                start: st.sign > 0 ? a : L - b + 1,
                end: st.sign > 0 ? b : L - a + 1,
                aa: aaLen,
                protein: translate(st.s.slice(start, p))
              });
            }
            start = -1;
          }
        }
      }
    });
    return res.sort(function (x, y) { return y.aa - x.aa; }).slice(0, 25);
  }

  /* Deterministic synthetic example: not a real organism. */
  function example() {
    var seed = 20261;
    function rnd() { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; }
    function randSeq(n, gc) { var s = ''; for (var q = 0; q < n; q++) { var r = rnd(); s += r < gc / 2 ? 'G' : r < gc ? 'C' : r < gc + (1 - gc) / 2 ? 'A' : 'T'; } return s; }
    function orf(codons) {
      var s = 'ATG';
      while (codons--) { var c; do { c = B[(rnd() * 4) | 0] + B[(rnd() * 4) | 0] + B[(rnd() * 4) | 0]; } while (CODE[c] === '*'); s += c; }
      return s + 'TAA';
    }
    var seq = randSeq(140, 0.38) + orf(110) + randSeq(90, 0.62) + revcomp(orf(64)) + randSeq(120, 0.45);
    var wrapped = seq.match(/.{1,70}/g).join('\n');
    return '>synthetic_demo_sequence AANLABS Sequence Lab example (synthetic, not a real organism)\n' + wrapped;
  }

  /* ---------- UI ---------- */
  host.innerHTML =
    '<div class="lab">' +
      '<div class="lab__panel">' +
        '<div class="lab__head"><h3>' + ic('dna') + ' Input sequence</h3><div class="cluster">' +
          '<button type="button" class="btn btn--sm btn--ghost" data-lab="example">' + ic('sparkles') + ' Load example</button>' +
          '<button type="button" class="btn btn--sm btn--ghost" data-lab="clear">Clear</button></div></div>' +
        '<label class="visually-hidden" for="seq-input">DNA or RNA sequence, raw or FASTA</label>' +
        '<textarea id="seq-input" spellcheck="false" autocomplete="off" placeholder="Paste a DNA or RNA sequence (raw or FASTA)…&#10;&#10;>my_sequence&#10;ATGGCGTACCTGAAGGACTAA"></textarea>' +
        '<div class="lab__error" role="alert"></div>' +
        '<div class="lab__privacy">' + ic('shield-check') + '<span><strong>Private by design.</strong> The Sequence Lab runs entirely in your browser. Your sequence is never uploaded, stored or shared.</span></div>' +
      '</div>' +
      '<div class="lab__panel">' +
        '<div class="lab__head"><h3>' + ic('activity') + ' Results</h3><span class="tag tag--mono" data-lab-name>no sequence</span></div>' +
        '<p class="visually-hidden" aria-live="polite" data-lab-summary></p>' +
        '<div class="metrics">' +
          '<div class="metric"><div class="metric__val" data-m="len">0</div><div class="metric__lbl">Length (bp)</div></div>' +
          '<div class="metric"><div class="metric__val" data-m="gc">0%</div><div class="metric__lbl">GC content</div></div>' +
          '<div class="metric"><div class="metric__val" data-m="tm">-</div><div class="metric__lbl">Tm, basic (°C)</div></div>' +
          '<div class="metric"><div class="metric__val" data-m="mw">-</div><div class="metric__lbl">ssDNA mass (kDa)</div></div>' +
        '</div>' +
        '<div class="composition" data-lab-comp aria-hidden="true"></div>' +
        '<div class="comp-legend" data-lab-legend></div>' +
        '<svg class="gc-chart" data-lab-gc viewBox="0 0 600 120" preserveAspectRatio="none" role="img" aria-label="GC content along the sequence"></svg>' +
        '<div class="lab__tabs" role="tablist" aria-label="Analysis views">' +
          '<button class="lab__tab" role="tab" aria-selected="true" data-tab="tr">Six-frame translation</button>' +
          '<button class="lab__tab" role="tab" aria-selected="false" data-tab="orf">Open reading frames</button>' +
          '<button class="lab__tab" role="tab" aria-selected="false" data-tab="rc">Reverse complement</button>' +
        '</div>' +
        '<div data-view="tr"><div class="seq-out" data-out="tr"></div><div class="copy-row"><button type="button" class="btn btn--sm btn--ghost" data-copy="#lab-tr-plain" data-copy-label="Translation copied">' + ic('copy') + ' Copy frame +1</button></div><textarea id="lab-tr-plain" hidden></textarea></div>' +
        '<div data-view="orf" hidden><div class="cluster" style="margin-bottom:.6rem"><label for="orf-min" class="muted" style="font-size:.85rem">Minimum length</label><select id="orf-min" class="chip" style="padding:.35rem .7rem"><option value="30">30 aa</option><option value="50">50 aa</option><option value="100">100 aa</option></select></div><div style="overflow-x:auto" data-out="orf"></div></div>' +
        '<div data-view="rc" hidden><div class="seq-out" data-out="rc"></div><div class="copy-row"><button type="button" class="btn btn--sm btn--ghost" data-copy="#lab-rc-plain" data-copy-label="Reverse complement copied">' + ic('copy') + ' Copy</button></div><textarea id="lab-rc-plain" hidden></textarea></div>' +
      '</div>' +
    '</div>';

  var input = host.querySelector('#seq-input');
  var errEl = host.querySelector('.lab__error');
  var nameEl = host.querySelector('[data-lab-name]');
  var summary = host.querySelector('[data-lab-summary]');
  var comp = host.querySelector('[data-lab-comp]');
  var legend = host.querySelector('[data-lab-legend]');
  var gcSvg = host.querySelector('[data-lab-gc]');
  var outTr = host.querySelector('[data-out="tr"]');
  var outRc = host.querySelector('[data-out="rc"]');
  var outOrf = host.querySelector('[data-out="orf"]');
  var trPlain = host.querySelector('#lab-tr-plain');
  var rcPlain = host.querySelector('#lab-rc-plain');
  var orfMin = host.querySelector('#orf-min');
  var M = {};
  host.querySelectorAll('[data-m]').forEach(function (el) { M[el.getAttribute('data-m')] = el; });

  function fmtAA(p) {
    var shown = p.length > 2500 ? p.slice(0, 2500) : p;
    return esc(shown).replace(/M/g, '<span class="aa-m">M</span>').replace(/\*/g, '<span class="aa-stop">*</span>') + (p.length > 2500 ? ' …' : '');
  }

  function reset() {
    M.len.textContent = '0'; M.gc.textContent = '0%'; M.tm.textContent = '-'; M.mw.textContent = '-';
    comp.innerHTML = ''; legend.innerHTML = ''; gcSvg.innerHTML = '';
    outTr.innerHTML = '<span class="muted">Translations will appear here.</span>';
    outRc.innerHTML = '<span class="muted">The reverse complement will appear here.</span>';
    outOrf.innerHTML = '<p class="muted" style="font-size:.9rem">Open reading frames (ATG to stop codon, both strands) will be listed here.</p>';
    nameEl.textContent = 'no sequence';
    summary.textContent = '';
  }

  function analyse() {
    var parsed = parse(input.value);
    var seq = parsed.seq;
    errEl.textContent = '';
    if (!seq) { reset(); return; }
    if (!VALID.test(seq)) {
      var bad = seq.replace(/[ACGTNRYSWKMBDHV]/g, '').split('').filter(function (c, n, a) { return a.indexOf(c) === n; }).slice(0, 8).join(' ');
      errEl.textContent = 'Unrecognised characters: ' + bad + '. Use nucleotide (IUPAC) letters only.';
      reset();
      return;
    }
    if (seq.length > 2000000) { errEl.textContent = 'That sequence is over 2 Mb. Please analyse a shorter region in the browser.'; reset(); return; }

    var cnt = { A: 0, C: 0, G: 0, T: 0, N: 0 };
    for (var n = 0; n < seq.length; n++) { var ch = seq[n]; cnt[ch] !== undefined ? cnt[ch]++ : cnt.N++; }
    var acgt = cnt.A + cnt.C + cnt.G + cnt.T;
    var gc = acgt ? ((cnt.G + cnt.C) / acgt) * 100 : 0;
    var tm = seq.length < 14 ? 2 * (cnt.A + cnt.T) + 4 * (cnt.G + cnt.C) : 64.9 + (41 * (cnt.G + cnt.C - 16.4)) / seq.length;
    var mw = (cnt.A * 313.21 + cnt.T * 304.2 + cnt.G * 329.21 + cnt.C * 289.18 + cnt.N * 308.95 - 61.96) / 1000;

    nameEl.textContent = (parsed.name || 'unnamed sequence') + (parsed.rna ? ' · RNA→DNA' : '');
    M.len.textContent = seq.length.toLocaleString();
    M.gc.textContent = gc.toFixed(1) + '%';
    M.tm.textContent = tm.toFixed(1);
    M.mw.textContent = mw < 1000 ? mw.toFixed(1) : (mw / 1000).toFixed(2) + 'k';
    summary.textContent = 'Sequence of ' + seq.length + ' bases, GC content ' + gc.toFixed(1) + ' percent.';

    comp.innerHTML = ['A', 'C', 'G', 'T', 'N'].map(function (b) {
      return cnt[b] ? '<span style="width:' + (cnt[b] / seq.length * 100) + '%;background:' + COLORS[b] + '" title="' + b + '"></span>' : '';
    }).join('');
    legend.innerHTML = ['A', 'C', 'G', 'T', 'N'].map(function (b) {
      var label = b === 'N' ? 'Other/N' : b;
      return (b === 'N' && !cnt.N) ? '' : '<span><i style="background:' + COLORS[b] + '"></i>' + label + ' ' + (cnt[b] / seq.length * 100).toFixed(1) + '%</span>';
    }).join('');

    drawGC(seq, gc);

    var rc = revcomp(seq);
    var frames = [
      ['+1', translate(seq)], ['+2', translate(seq.slice(1))], ['+3', translate(seq.slice(2))],
      ['−1', translate(rc)], ['−2', translate(rc.slice(1))], ['−3', translate(rc.slice(2))]
    ];
    outTr.innerHTML = frames.map(function (f) { return '<span class="frame-label">FRAME ' + f[0] + '</span>' + fmtAA(f[1]); }).join('');
    trPlain.value = frames[0][1];
    outRc.textContent = rc.length > 20000 ? rc.slice(0, 20000) + ' …' : rc;
    rcPlain.value = rc;
    renderORFs(seq);
  }

  function renderORFs(seq) {
    var orfs = findORFs(seq, parseInt(orfMin.value, 10));
    if (!orfs.length) { outOrf.innerHTML = '<p class="muted" style="font-size:.9rem">No ORFs of at least ' + orfMin.value + ' amino acids found on either strand.</p>'; return; }
    outOrf.innerHTML = '<table class="orf-table"><thead><tr><th>Frame</th><th>Start</th><th>End</th><th>Length</th><th><span class="visually-hidden">Copy</span></th></tr></thead><tbody>' +
      orfs.map(function (o, n) {
        return '<tr><td>' + o.frame + '</td><td>' + o.start.toLocaleString() + '</td><td>' + o.end.toLocaleString() + '</td><td>' + o.aa + ' aa</td>' +
          '<td><button type="button" class="btn btn--sm btn--ghost" data-orf="' + n + '">' + ic('copy') + ' Protein</button></td></tr>';
      }).join('') + '</tbody></table>';
    outOrf.querySelectorAll('[data-orf]').forEach(function (b) {
      b.addEventListener('click', function () { window.AAN.copy(orfs[+b.getAttribute('data-orf')].protein, 'Protein sequence copied'); });
    });
  }

  function drawGC(seq, overall) {
    var Wd = 600, Ht = 120, pad = 14;
    if (seq.length < 40) { gcSvg.innerHTML = '<text x="8" y="64">Sequence too short for a GC window plot</text>'; return; }
    var win = Math.max(20, Math.round(seq.length / 60));
    var step = Math.max(1, Math.round(win / 3));
    var pts = [];
    for (var s = 0; s + win <= seq.length; s += step) {
      var g = 0, t = 0;
      for (var q = s; q < s + win; q++) { var c = seq[q]; if (c === 'G' || c === 'C') { g++; t++; } else if (c === 'A' || c === 'T') t++; }
      pts.push(t ? g / t : 0);
    }
    if (pts.length < 2) pts.push(pts[0] || 0);
    var xs = function (n) { return (n / (pts.length - 1)) * Wd; };
    var ys = function (v) { return pad + (1 - v) * (Ht - pad * 2); };
    var line = pts.map(function (v, n) { return (n ? 'L' : 'M') + xs(n).toFixed(1) + ' ' + ys(v).toFixed(1); }).join('');
    var area = line + 'L' + Wd + ' ' + (Ht - pad) + 'L0 ' + (Ht - pad) + 'Z';
    var mid = ys(overall / 100);
    gcSvg.innerHTML = '<path class="gc-area" d="' + area + '"/><path class="gc-mid" d="M0 ' + mid.toFixed(1) + 'H' + Wd + '"/>' +
      '<path class="gc-line" d="' + line + '" vector-effect="non-scaling-stroke"/>' +
      '<text x="4" y="11">GC % · window ' + win + ' bp</text><text x="' + (Wd - 4) + '" y="11" text-anchor="end">mean ' + overall.toFixed(1) + '%</text>';
  }

  /* ---------- Events ---------- */
  var debounce;
  input.addEventListener('input', function () { clearTimeout(debounce); debounce = setTimeout(analyse, 180); });
  orfMin.addEventListener('change', function () { var p = parse(input.value); if (p.seq && VALID.test(p.seq)) renderORFs(p.seq); });
  host.querySelector('[data-lab="example"]').addEventListener('click', function () { input.value = example(); analyse(); });
  host.querySelector('[data-lab="clear"]').addEventListener('click', function () { input.value = ''; analyse(); input.focus(); });
  var tabs = host.querySelectorAll('.lab__tab');
  tabs.forEach(function (tb) {
    tb.addEventListener('click', function () {
      tabs.forEach(function (o) { o.setAttribute('aria-selected', String(o === tb)); });
      host.querySelectorAll('[data-view]').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== tb.getAttribute('data-tab'); });
    });
  });

  input.value = example();
  analyse();
})();
