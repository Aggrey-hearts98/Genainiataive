/* =====================================================================
   AANLABS — site runtime
   Vanilla JavaScript. No frameworks, no build step, no node_modules.
   Works when served over HTTP *and* when the files are opened directly.

   Loaded (blocking, tiny) in <head> so the shared header/footer
   Web Components render without a flash.
   ===================================================================== */

/* ---------------------------------------------------------------------
   SITE CONFIG: edit these values
   --------------------------------------------------------------------- */
window.AAN_CONFIG = {
  // Where collaboration enquiries are sent (used to pre-fill an email).
  contactEmail: 'info@aanlabs.org',
  // Optional: a form backend (e.g. https://formspree.io/f/xxxx). When set,
  // the contact form POSTs JSON here instead of opening an email draft.
  formEndpoint: '',
  // Optional social profiles. Leave empty to hide an icon.
  social: { github: '', linkedin: '', x: '' }
};

(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  root.classList.add('js');

  /* ---------- Theme (runs before first paint) ---------- */
  try {
    var savedTheme = localStorage.getItem('aan-theme');
    if (savedTheme === 'dark' || savedTheme === 'light') root.setAttribute('data-theme', savedTheme);
  } catch (e) { /* storage unavailable */ }

  /* ---------- Paths ---------- */
  var script = doc.currentScript;
  var ROOT = script ? new URL('../../', script.src).href : './';
  function url(path) { return ROOT + path; }
  var CONFIG = window.AAN_CONFIG;
  var reduceMotion = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  function ic(name, cls) {
    return '<svg class="icon' + (cls ? ' ' + cls : '') + '" aria-hidden="true" focusable="false"><use href="#i-' + name + '"></use></svg>';
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function ensureSprite() {
    if (!doc.getElementById('aan-sprite') && window.AAN_ICONS && doc.body) {
      doc.body.insertAdjacentHTML('afterbegin', window.AAN_ICONS);
    }
  }

  window.AAN = { root: ROOT, url: url, icon: ic, esc: esc, toast: toast, reduceMotion: reduceMotion };

  /* ---------- Navigation model ---------- */
  var NAV = [
    {
      id: 'about', label: 'About', href: 'about.html',
      menu: [
        { label: 'Who we are', desc: 'Our story, mission and vision', href: 'about.html', icon: 'compass' },
        { label: 'Our approach', desc: 'Open science, by design', href: 'about.html#approach', icon: 'workflow' },
        { label: 'Values', desc: 'The principles that guide us', href: 'about.html#values', icon: 'scale' },
        { label: 'Partners & network', desc: 'Who we work alongside', href: 'partners.html', icon: 'handshake' }
      ],
      feature: { title: 'Work with AANLABS', text: 'Research, software and training partnerships', href: 'contact.html' }
    },
    {
      id: 'research', label: 'Research', href: 'research.html',
      menu: [
        { label: 'Open-source innovation', desc: 'Pipelines, platforms and software', href: 'research.html#open-source', icon: 'code-xml' },
        { label: 'Open science & discovery', desc: 'Pathogen genomics and evolution', href: 'research.html#discovery', icon: 'dna' },
        { label: 'Global health security', desc: 'Preparedness and outbreak response', href: 'research.html#health-security', icon: 'shield-check' },
        { label: 'Research themes', desc: 'Where our questions focus', href: 'research.html#themes', icon: 'microscope' }
      ],
      feature: { title: 'From sample to decision', text: 'Explore our genomic surveillance pipeline', href: 'research.html#pipeline' }
    },
    { id: 'training', label: 'Training', href: 'training.html' },
    { id: 'hub', label: 'Open-Source Hub', href: 'hub.html' },
    {
      id: 'people', label: 'People', href: 'team.html',
      menu: [
        { label: 'Our team', desc: 'The people behind AANLABS', href: 'team.html', icon: 'users' },
        { label: 'Elekiah Anguko', desc: 'Molecular virology & genomics', href: 'people/elekiah-anguko.html', icon: 'dna' },
        { label: 'Aggrey Ongweso', desc: 'Data analytics & digital health', href: 'people/aggrey-ongweso.html', icon: 'chart-line' },
        { label: 'Shahid Rowles-Khalid', desc: 'Computational virology & AI', href: 'people/shahid-rowles-khalid.html', icon: 'brain-circuit' }
      ],
      feature: { title: 'Join the network', text: 'Researchers, developers and institutions welcome', href: 'contact.html?type=other' }
    },
    { id: 'insights', label: 'Insights', href: 'insights.html' }
  ];
  var ACTIVE_ALIASES = { partners: 'about', person: 'people', article: 'insights' };

  /* ---------- <aan-header> ---------- */
  function headerHTML(active, overlay) {
    var activeId = ACTIVE_ALIASES[active] || active;
    var items = NAV.map(function (item) {
      var isActive = item.id === activeId;
      var current = isActive && active === item.id ? ' aria-current="page"' : '';
      if (!item.menu) {
        return '<div class="nav__item' + (isActive ? ' is-active' : '') + '"><a class="nav__link" href="' + url(item.href) + '"' + current + '>' + item.label + '</a></div>';
      }
      var links = item.menu.map(function (m) {
        return '<a class="mega__link" href="' + url(m.href) + '"><span class="mega__icon">' + ic(m.icon) + '</span><span><span class="mega__title">' + m.label + '</span><span class="mega__desc">' + m.desc + '</span></span></a>';
      }).join('');
      var feat = item.feature ? '<a class="mega__feature" href="' + url(item.feature.href) + '"><span><strong>' + item.feature.title + '</strong>' + item.feature.text + '</span>' + ic('arrow-right') + '</a>' : '';
      return '<div class="nav__item' + (isActive ? ' is-active' : '') + '"><a class="nav__link" href="' + url(item.href) + '"' + current + ' aria-haspopup="true">' + item.label + ic('chevron-down') + '</a><div class="mega" role="group" aria-label="' + item.label + '">' + links + feat + '</div></div>';
    }).join('');

    var drawer = NAV.map(function (item) {
      if (!item.menu) return '<div class="drawer__group"><a href="' + url(item.href) + '">' + item.label + ic('arrow-right') + '</a></div>';
      return '<div class="drawer__group"><details><summary>' + item.label + ic('chevron-down') + '</summary><div class="drawer__sub">' +
        '<a href="' + url(item.href) + '">' + ic('arrow-right') + 'Overview</a>' +
        item.menu.map(function (m) { return '<a href="' + url(m.href) + '">' + ic(m.icon) + m.label + '</a>'; }).join('') +
        '</div></details></div>';
    }).join('');

    return '' +
      '<header class="site-header' + (overlay ? ' site-header--overlay' : '') + '">' +
        '<div class="container container--wide site-header__inner">' +
          '<a class="brand" href="' + url('index.html') + '" aria-label="AANLABS home">' +
            '<img src="' + url('assets/img/brand/aanlabs-mark-240.png') + '" alt="" width="54" height="30">' +
            '<span><span class="brand__word">AAN<span>LABS</span></span><span class="brand__tag">Innovate · Analyze · Transform</span></span>' +
          '</a>' +
          '<nav class="nav" aria-label="Primary">' + items + '</nav>' +
          '<div class="header-actions">' +
            '<button class="search-trigger" type="button" data-open-palette aria-label="Search the site">' + ic('search') + '<span>Search</span><kbd>⌘K</kbd></button>' +
            '<button class="icon-btn theme-toggle" type="button" aria-label="Switch colour theme">' + ic('sun', 'icon--sun') + ic('moon', 'icon--moon') + '</button>' +
            '<a class="btn btn--sm" href="' + url('contact.html') + '">Collaborate</a>' +
            '<button class="icon-btn menu-toggle" type="button" aria-label="Open menu" aria-expanded="false" aria-controls="site-drawer">' + ic('menu') + '</button>' +
          '</div>' +
        '</div>' +
      '</header>' +
      '<div class="drawer" id="site-drawer" aria-label="Site menu">' + drawer +
        '<div class="drawer__cta"><a class="btn" href="' + url('contact.html') + '">Collaborate with us ' + ic('arrow-right', 'icon--move') + '</a>' +
        '<button class="btn btn--ghost" type="button" data-open-palette>' + ic('search') + ' Search the site</button></div>' +
      '</div>';
  }

  function defineHeader() {
    if (!window.customElements || customElements.get('aan-header')) return;
    customElements.define('aan-header', class extends HTMLElement {
      connectedCallback() {
        if (this._ready) return;
        this._ready = true;
        ensureSprite();
        var overlay = this.hasAttribute('overlay');
        if (overlay) doc.body.classList.add('has-overlay-header');
        this.innerHTML = headerHTML(this.getAttribute('active') || '', overlay);
        initHeader(this);
      }
    });
  }

  function initHeader(host) {
    var header = host.querySelector('.site-header');
    var drawer = host.querySelector('.drawer');
    var menuBtn = host.querySelector('.menu-toggle');
    var lastY = window.scrollY;
    var ticking = false;

    function onScroll() {
      var y = window.scrollY;
      header.classList.toggle('is-scrolled', y > 12);
      var hide = y > 420 && y > lastY + 4 && !doc.body.classList.contains('drawer-open');
      if (y < lastY - 4 || y < 420) hide = false;
      if (Math.abs(y - lastY) > 4) {
        header.classList.toggle('is-hidden', hide);
        doc.body.classList.toggle('header-hidden', hide);
        lastY = y;
      }
      ticking = false;
    }
    window.addEventListener('scroll', function () {
      if (!ticking) { requestAnimationFrame(onScroll); ticking = true; }
    }, { passive: true });
    onScroll();

    function setDrawer(open) {
      drawer.classList.toggle('is-open', open);
      doc.body.classList.toggle('drawer-open', open);
      menuBtn.setAttribute('aria-expanded', String(open));
      menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
      menuBtn.innerHTML = ic(open ? 'x' : 'menu');
      if (open) header.classList.add('is-scrolled');
    }
    menuBtn.addEventListener('click', function () { setDrawer(!drawer.classList.contains('is-open')); });
    drawer.addEventListener('click', function (e) { if (e.target.closest('a')) setDrawer(false); });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (drawer.classList.contains('is-open')) setDrawer(false);
        host.querySelectorAll('.nav__item.is-open').forEach(function (n) { n.classList.remove('is-open'); });
      }
    });

    host.querySelector('.theme-toggle').addEventListener('click', function () {
      var current = root.getAttribute('data-theme') ||
        (window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
      var next = current === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('aan-theme', next); } catch (e) { /* ignore */ }
      doc.dispatchEvent(new CustomEvent('aan:themechange', { detail: next }));
    });
  }

  /* ---------- <aan-footer> ---------- */
  function footerHTML(showCta) {
    var s = CONFIG.social || {};
    var social = [
      s.github ? '<a href="' + esc(s.github) + '" aria-label="AANLABS on GitHub">' + ic('github') + '</a>' : '',
      s.linkedin ? '<a href="' + esc(s.linkedin) + '" aria-label="AANLABS on LinkedIn">' + ic('linkedin') + '</a>' : '',
      s.x ? '<a href="' + esc(s.x) + '" aria-label="AANLABS on X">' + ic('x-social') + '</a>' : ''
    ].join('');
    var seq = '';
    for (var i = 0; i < 220; i++) seq += 'ACGT'[(i * 7 + (i >> 2) * 3) % 4];
    var cta = showCta ? (
      '<div class="footer-cta"><div class="container footer-cta__inner">' +
        '<div><span class="eyebrow">Open science, together</span><h2>Let’s build tools the whole world can use.</h2>' +
        '<p>We welcome researchers, developers, public health teams and institutions who want to make genomic and epidemiological intelligence accessible to everyone.</p></div>' +
        '<div class="cluster"><a class="btn btn--light" href="' + url('contact.html') + '">Start a collaboration ' + ic('arrow-right', 'icon--move') + '</a>' +
        '<a class="btn btn--outline-light" href="' + url('hub.html') + '">Explore the hub</a></div>' +
      '</div></div>') : '';
    function col(title, links) {
      return '<div class="footer-col"><h3>' + title + '</h3><ul>' + links.map(function (l) { return '<li><a href="' + url(l[1]) + '">' + l[0] + '</a></li>'; }).join('') + '</ul></div>';
    }
    return '<footer class="site-footer">' + cta +
      '<div class="container footer-main">' +
        '<div class="footer-brand">' +
          '<a class="brand" href="' + url('index.html') + '" aria-label="AANLABS home"><img src="' + url('assets/img/brand/aanlabs-mark-240.png') + '" alt="" width="54" height="30"><span><span class="brand__word">AAN<span>LABS</span></span><span class="brand__tag">Innovate · Analyze · Transform</span></span></a>' +
          '<p>Open-source bioinformatics, artificial intelligence and public health software, built so that researchers and health systems everywhere can act on genomic evidence.</p>' +
          (social ? '<div class="social">' + social + '</div>' : '') +
        '</div>' +
        col('Organisation', [['About AANLABS', 'about.html'], ['Partners & network', 'partners.html'], ['People', 'team.html'], ['Insights', 'insights.html'], ['Contact', 'contact.html']]) +
        col('Research', [['Strategic pillars', 'research.html'], ['Research themes', 'research.html#themes'], ['Surveillance pipeline', 'research.html#pipeline'], ['Global health security', 'research.html#health-security']]) +
        col('Open science', [['Open-Source Hub', 'hub.html'], ['Sequence Lab', 'hub.html#sequence-lab'], ['Resource library', 'hub.html#library'], ['Training & capacity', 'training.html']]) +
        col('People', [['Our team', 'team.html'], ['Elekiah Anguko', 'people/elekiah-anguko.html'], ['Aggrey Ongweso', 'people/aggrey-ongweso.html'], ['Shahid Rowles-Khalid', 'people/shahid-rowles-khalid.html']]) +
      '</div>' +
      '<div class="container footer-bottom">' +
        '<span>© ' + new Date().getFullYear() + ' AANLABS. Open-source bioinformatics &amp; AI for public health.</span>' +
        '<nav aria-label="Legal"><a href="' + url('credits.html') + '">Credits &amp; licences</a><a href="' + url('credits.html#accessibility') + '">Accessibility</a><a href="#main">Back to top ↑</a></nav>' +
      '</div>' +
      '<div class="footer-seq" aria-hidden="true">' + seq + '</div>' +
    '</footer>';
  }

  function defineFooter() {
    if (!window.customElements || customElements.get('aan-footer')) return;
    customElements.define('aan-footer', class extends HTMLElement {
      connectedCallback() {
        if (this._ready) return;
        this._ready = true;
        ensureSprite();
        this.innerHTML = footerHTML(!this.hasAttribute('no-cta'));
      }
    });
  }

  defineHeader();
  defineFooter();

  /* ---------- Toast ---------- */
  var toastEl, toastTimer;
  function toast(msg) {
    if (!toastEl) {
      toastEl = doc.createElement('div');
      toastEl.className = 'toast';
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      doc.body.appendChild(toastEl);
    }
    toastEl.innerHTML = ic('check') + '<span>' + esc(msg) + '</span>';
    toastEl.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-visible'); }, 2400);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = doc.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select();
      try { doc.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      ta.remove();
    });
  }
  window.AAN.copy = function (text, label) {
    return copyText(text).then(function () { toast(label || 'Copied to clipboard'); }, function () { toast('Copy failed: select the text and copy manually'); });
  };

  /* ---------- Command palette (⌘K / Ctrl K / "/") ---------- */
  var PAGES = [
    { t: 'Home', d: 'Open-source genomics and AI for public health', u: 'index.html', i: 'compass', k: 'start overview' },
    { t: 'About AANLABS', d: 'Story, mission, vision and approach', u: 'about.html', i: 'info', k: 'mission vision who we are history' },
    { t: 'Values', d: 'Principles that guide our work', u: 'about.html#values', i: 'scale', k: 'principles ethics' },
    { t: 'Research', d: 'Strategic pillars and research themes', u: 'research.html', i: 'microscope', k: 'science pillars genomics' },
    { t: 'Genomic surveillance pipeline', d: 'From sample to public health decision', u: 'research.html#pipeline', i: 'workflow', k: 'sequencing phylogenetics workflow' },
    { t: 'Training & capacity building', d: 'Learning tracks, workshops and mentorship', u: 'training.html', i: 'graduation-cap', k: 'courses education workshop fellowship mentorship' },
    { t: 'Open-Source Hub', d: 'Tools, data and learning resources', u: 'hub.html', i: 'code-xml', k: 'software github tools resources' },
    { t: 'Sequence Lab', d: 'Analyse a DNA sequence in your browser', u: 'hub.html#sequence-lab', i: 'dna', k: 'gc content translate orf reverse complement fasta tool' },
    { t: 'Our team', d: 'Meet the people behind AANLABS', u: 'team.html', i: 'users', k: 'people staff scientists' },
    { t: 'Partners & network', d: 'Institutions we work alongside', u: 'partners.html', i: 'handshake', k: 'gates foundation nus lakehub envitros map' },
    { t: 'Insights', d: 'Perspectives on open science and health', u: 'insights.html', i: 'newspaper', k: 'blog news articles' },
    { t: 'Collaborate / contact', d: 'Start a research or technical partnership', u: 'contact.html', i: 'mail', k: 'email contact partnership form' },
    { t: 'Credits & licences', d: 'Illustrations, icons, fonts and photos', u: 'credits.html', i: 'award', k: 'attribution storyset lucide accessibility' }
  ];

  function buildIndex() {
    var D = window.AAN_DATA || {};
    var idx = PAGES.map(function (p) { return { g: 'Pages', t: p.t, d: p.d, u: p.u, i: p.i, k: p.k }; });
    (D.people || []).forEach(function (p) {
      idx.push({ g: 'People', t: p.name, d: p.role, u: 'people/' + p.slug + '.html', i: 'users', k: (p.specialties || []).join(' ') + ' ' + (p.keywords || '') });
    });
    (D.pillars || []).forEach(function (p) {
      idx.push({ g: 'Research', t: p.label, d: p.short, u: 'research.html#' + p.id, i: p.icon, k: (p.points || []).join(' ') });
    });
    (D.articles || []).forEach(function (a) {
      idx.push({ g: 'Insights', t: a.title, d: a.category + ' · ' + a.minutes, u: 'insights/' + a.slug + '.html', i: 'newspaper', k: a.excerpt });
    });
    (D.resources || []).forEach(function (r) {
      idx.push({ g: 'Resources', t: r.title, d: r.description, u: r.url, i: 'external-link', k: r.type + ' ' + r.source + ' ' + r.tag, ext: true });
    });
    return idx;
  }

  var palette, pInput, pResults, pItems = [], pActive = 0, pIndex = null, lastFocus = null;
  function highlight(text, terms) {
    var out = esc(text);
    terms.forEach(function (t) {
      if (t.length < 2) return;
      var re = new RegExp('(' + t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + ')', 'ig');
      out = out.replace(re, '<mark>$1</mark>');
    });
    return out;
  }
  function renderPalette() {
    var q = pInput.value.trim().toLowerCase();
    var terms = q.split(/\s+/).filter(Boolean);
    var list = pIndex.filter(function (it) {
      if (!terms.length) return it.g === 'Pages';
      var hay = (it.t + ' ' + it.d + ' ' + (it.k || '') + ' ' + it.g).toLowerCase();
      return terms.every(function (t) { return hay.indexOf(t) > -1; });
    }).map(function (it) {
      var title = it.t.toLowerCase();
      var score = terms.reduce(function (s, t) { return s + (title.indexOf(t) === 0 ? 6 : title.indexOf(t) > -1 ? 3 : 1); }, 0);
      return { it: it, s: score };
    }).sort(function (a, b) { return b.s - a.s; }).slice(0, 24).map(function (x) { return x.it; });

    if (!list.length) {
      pResults.innerHTML = '<div class="palette__empty">No results for “' + esc(pInput.value) + '”. Try “genomics”, “training” or “Sequence Lab”.</div>';
      pItems = [];
      return;
    }
    var groups = {};
    var order = [];
    list.forEach(function (it) { if (!groups[it.g]) { groups[it.g] = []; order.push(it.g); } groups[it.g].push(it); });
    var html = '';
    order.forEach(function (g) {
      html += '<div class="palette__group">' + g + '</div>';
      groups[g].forEach(function (it) {
        var href = it.ext ? it.u : url(it.u);
        html += '<a class="palette__item" href="' + esc(href) + '"' + (it.ext ? ' target="_blank" rel="noopener"' : '') + '>' + ic(it.i || 'arrow-right') +
          '<span>' + highlight(it.t, terms) + '<small>' + esc(it.d || '') + '</small></span></a>';
      });
    });
    pResults.innerHTML = html;
    pItems = Array.prototype.slice.call(pResults.querySelectorAll('.palette__item'));
    setActive(0);
  }
  function setActive(i) {
    if (!pItems.length) return;
    pActive = (i + pItems.length) % pItems.length;
    pItems.forEach(function (el, n) { el.classList.toggle('is-active', n === pActive); el.setAttribute('aria-selected', String(n === pActive)); });
    pItems[pActive].scrollIntoView({ block: 'nearest' });
  }
  function openPalette() {
    if (!palette) {
      palette = doc.createElement('div');
      palette.className = 'palette';
      palette.setAttribute('role', 'dialog');
      palette.setAttribute('aria-modal', 'true');
      palette.setAttribute('aria-label', 'Search AANLABS');
      palette.innerHTML = '<div class="palette__box"><div class="palette__input">' + ic('search') +
        '<input type="search" placeholder="Search pages, people, research, resources…" aria-label="Search" autocomplete="off" spellcheck="false"><kbd>Esc</kbd></div>' +
        '<div class="palette__results" role="listbox"></div>' +
        '<div class="palette__foot"><span><kbd>↑</kbd> <kbd>↓</kbd> to navigate</span><span><kbd>Enter</kbd> to open</span><span><kbd>Esc</kbd> to close</span></div></div>';
      doc.body.appendChild(palette);
      pInput = palette.querySelector('input');
      pResults = palette.querySelector('.palette__results');
      pInput.addEventListener('input', renderPalette);
      pInput.addEventListener('keydown', function (e) {
        if (e.key === 'ArrowDown') { e.preventDefault(); setActive(pActive + 1); }
        else if (e.key === 'ArrowUp') { e.preventDefault(); setActive(pActive - 1); }
        else if (e.key === 'Enter' && pItems[pActive]) { e.preventDefault(); pItems[pActive].click(); closePalette(); }
      });
      palette.addEventListener('click', function (e) { if (e.target === palette) closePalette(); });
      pResults.addEventListener('mousemove', function (e) {
        var a = e.target.closest('.palette__item');
        if (a) setActive(pItems.indexOf(a));
      });
    }
    pIndex = buildIndex();
    lastFocus = doc.activeElement;
    pInput.value = '';
    renderPalette();
    palette.classList.add('is-open');
    doc.body.style.overflow = 'hidden';
    setTimeout(function () { pInput.focus(); }, 30);
  }
  function closePalette() {
    if (!palette || !palette.classList.contains('is-open')) return;
    palette.classList.remove('is-open');
    doc.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  doc.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test((e.target && e.target.tagName) || '') || (e.target && e.target.isContentEditable);
    if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) { e.preventDefault(); palette && palette.classList.contains('is-open') ? closePalette() : openPalette(); }
    else if (e.key === '/' && !typing) { e.preventDefault(); openPalette(); }
    else if (e.key === 'Escape') closePalette();
  });
  doc.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-palette]')) { e.preventDefault(); openPalette(); }
  });

  /* ---------- Behaviours that need the DOM ---------- */
  function ready(fn) { doc.readyState === 'loading' ? doc.addEventListener('DOMContentLoaded', fn) : fn(); }

  ready(function () {
    ensureSprite();
    initReveal();
    initCounters();
    initEmails();
    initCopy();
    initToTop();
    initScrollSpy();
    initProgress();
    initTabs();
    initResources();
    initContactForm();
    initExternalLinks();
  });

  function initReveal() {
    var groups = doc.querySelectorAll('[data-reveal-group]');
    groups.forEach(function (g) {
      Array.prototype.forEach.call(g.children, function (c, i) {
        if (!c.hasAttribute('data-reveal')) c.setAttribute('data-reveal', '');
        c.style.setProperty('--i', i % 6);
      });
    });
    var els = doc.querySelectorAll('[data-reveal]');
    if (!('IntersectionObserver' in window) || reduceMotion) {
      els.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add('is-visible'); io.unobserve(en.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    els.forEach(function (el) { io.observe(el); });
  }

  function initCounters() {
    var els = doc.querySelectorAll('[data-count]');
    if (!els.length) return;
    function run(el) {
      var target = parseFloat(el.getAttribute('data-count'));
      var dur = 1600, start = null;
      if (reduceMotion) { el.textContent = target; return; }
      function step(ts) {
        if (!start) start = ts;
        var p = Math.min(1, (ts - start) / dur);
        var eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased);
        if (p < 1) requestAnimationFrame(step);
      }
      requestAnimationFrame(step);
    }
    if (!('IntersectionObserver' in window)) { els.forEach(run); return; }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) { run(en.target); io.unobserve(en.target); } });
    }, { threshold: 0.5 });
    els.forEach(function (el) { io.observe(el); });
  }

  /* Emails are assembled at runtime to reduce address harvesting. */
  function initEmails() {
    doc.querySelectorAll('[data-mail]').forEach(function (a) {
      var addr = a.getAttribute('data-mail') + '@' + a.getAttribute('data-domain');
      a.setAttribute('href', 'mailto:' + addr);
      if (!a.textContent.trim() || a.hasAttribute('data-mail-show')) a.textContent = addr;
    });
  }

  function initCopy() {
    doc.addEventListener('click', function (e) {
      var btn = e.target.closest('[data-copy]');
      if (!btn) return;
      var val = btn.getAttribute('data-copy');
      if (val === 'url') val = location.href;
      else if (val.charAt(0) === '#') { var t = doc.querySelector(val); val = t ? (t.value || t.textContent) : ''; }
      window.AAN.copy(val, btn.getAttribute('data-copy-label') || 'Copied to clipboard');
    });
  }

  function initToTop() {
    var b = doc.createElement('button');
    b.className = 'to-top';
    b.type = 'button';
    b.setAttribute('aria-label', 'Back to top');
    b.innerHTML = ic('arrow-right');
    doc.body.appendChild(b);
    b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduceMotion ? 'auto' : 'smooth' }); });
    window.addEventListener('scroll', function () { b.classList.toggle('is-visible', window.scrollY > 900); }, { passive: true });
  }

  /* Highlights the current section in profile sub-navs and article TOCs. */
  function initScrollSpy() {
    doc.querySelectorAll('[data-scrollspy]').forEach(function (nav) {
      var links = Array.prototype.slice.call(nav.querySelectorAll('a[href^="#"]'));
      var map = new Map();
      links.forEach(function (a) { var s = doc.getElementById(a.getAttribute('href').slice(1)); if (s) map.set(s, a); });
      if (!map.size || !('IntersectionObserver' in window)) return;
      var visible = new Set();
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { en.isIntersecting ? visible.add(en.target) : visible.delete(en.target); });
        var first = null;
        map.forEach(function (a, sec) { if (!first && visible.has(sec)) first = sec; });
        if (first) {
          links.forEach(function (a) { a.classList.remove('is-active'); });
          var act = map.get(first);
          act.classList.add('is-active');
          if (nav.classList.contains('subnav__inner')) act.scrollIntoView({ block: 'nearest', inline: 'center' });
        }
      }, { rootMargin: '-30% 0px -55% 0px' });
      map.forEach(function (a, sec) { io.observe(sec); });
    });
  }

  function initProgress() {
    var bar = doc.querySelector('[data-progress]');
    var article = doc.querySelector('[data-progress-target]');
    if (!bar || !article) return;
    function update() {
      var r = article.getBoundingClientRect();
      var total = r.height - window.innerHeight;
      var p = total > 0 ? Math.min(1, Math.max(0, -r.top / total)) : 1;
      bar.style.transform = 'scaleX(' + p + ')';
    }
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    update();
  }

  /* Accessible auto-advancing tabs (home page pillars). */
  function initTabs() {
    doc.querySelectorAll('[data-tabs]').forEach(function (wrap) {
      var tabs = Array.prototype.slice.call(wrap.querySelectorAll('[role="tab"]'));
      var panels = tabs.map(function (t) { return doc.getElementById(t.getAttribute('aria-controls')); });
      var interval = parseInt(wrap.getAttribute('data-autoplay') || '0', 10);
      var current = 0, timer = null, paused = false, inView = true;
      wrap.style.setProperty('--tab-duration', interval + 'ms');
      function select(i, focus) {
        current = (i + tabs.length) % tabs.length;
        tabs.forEach(function (t, n) {
          var on = n === current;
          t.setAttribute('aria-selected', String(on));
          t.tabIndex = on ? 0 : -1;
          if (panels[n]) {
            panels[n].hidden = !on;
            if (on) { panels[n].classList.remove('is-entering'); void panels[n].offsetWidth; panels[n].classList.add('is-entering'); }
          }
        });
        if (focus) tabs[current].focus();
        schedule();
      }
      function schedule() {
        clearTimeout(timer);
        if (!interval || paused || !inView || reduceMotion) return;
        timer = setTimeout(function () { select(current + 1); }, interval);
      }
      tabs.forEach(function (t, i) {
        t.addEventListener('click', function () { interval = 0; wrap.classList.add('is-paused'); select(i); });
        t.addEventListener('keydown', function (e) {
          var k = e.key;
          if (k === 'ArrowDown' || k === 'ArrowRight') { e.preventDefault(); select(current + 1, true); }
          if (k === 'ArrowUp' || k === 'ArrowLeft') { e.preventDefault(); select(current - 1, true); }
          if (k === 'Home') { e.preventDefault(); select(0, true); }
          if (k === 'End') { e.preventDefault(); select(tabs.length - 1, true); }
        });
      });
      wrap.addEventListener('mouseenter', function () { paused = true; wrap.classList.add('is-paused'); clearTimeout(timer); });
      wrap.addEventListener('mouseleave', function () { paused = false; if (interval) { wrap.classList.remove('is-paused'); select(current); } });
      wrap.addEventListener('focusin', function () { paused = true; wrap.classList.add('is-paused'); clearTimeout(timer); });
      if ('IntersectionObserver' in window) {
        new IntersectionObserver(function (en) { inView = en[0].isIntersecting; inView ? schedule() : clearTimeout(timer); }, { threshold: 0.3 }).observe(wrap);
      }
      if (reduceMotion || !interval) wrap.classList.add('is-paused');
      select(0);
    });
  }

  /* Filterable resource library (Open-Source Hub & Training). */
  function initResources() {
    doc.querySelectorAll('[data-resources]').forEach(function (wrap) {
      var data = (window.AAN_DATA && window.AAN_DATA.resources) || [];
      var preset = wrap.getAttribute('data-resources');
      var list = wrap.querySelector('[data-resource-list]');
      var chipsEl = wrap.querySelector('[data-resource-chips]');
      var input = wrap.querySelector('[data-resource-search]');
      var countEl = wrap.querySelector('[data-resource-count]');
      if (preset && preset !== 'all') data = data.filter(function (r) { return r.type === preset; });
      var types = ['All'].concat(data.map(function (r) { return r.type; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));
      var active = 'All';
      if (chipsEl) {
        chipsEl.innerHTML = types.map(function (t) { return '<button type="button" class="chip" aria-pressed="' + (t === active) + '" data-type="' + esc(t) + '">' + esc(t) + '</button>'; }).join('');
        chipsEl.addEventListener('click', function (e) {
          var c = e.target.closest('.chip');
          if (!c) return;
          active = c.getAttribute('data-type');
          chipsEl.querySelectorAll('.chip').forEach(function (b) { b.setAttribute('aria-pressed', String(b === c)); });
          render();
        });
      }
      if (input) input.addEventListener('input', render);
      function render() {
        var q = input ? input.value.trim().toLowerCase() : '';
        var items = data.filter(function (r) {
          var okType = active === 'All' || r.type === active;
          var hay = (r.title + ' ' + r.description + ' ' + r.source + ' ' + r.tag + ' ' + r.type).toLowerCase();
          return okType && (!q || q.split(/\s+/).every(function (t) { return hay.indexOf(t) > -1; }));
        });
        if (countEl) countEl.textContent = items.length + (items.length === 1 ? ' resource' : ' resources');
        if (!items.length) { list.innerHTML = '<div class="empty-state" style="grid-column:1/-1">Nothing matches that search yet. Try another keyword or category.</div>'; return; }
        list.innerHTML = items.map(function (r) {
          return '<article class="card card--hover resource-card">' +
            '<div class="resource-card__top"><span class="card__icon" style="margin:0">' + ic(r.icon) + '</span><span class="tag tag--outline">' + esc(r.type) + '</span></div>' +
            '<span class="resource-card__source">' + esc(r.source) + '</span>' +
            '<h3><a class="card__link" href="' + esc(r.url) + '" target="_blank" rel="noopener">' + esc(r.title) + '</a>' + ic('arrow-up-right') + '</h3>' +
            '<p>' + esc(r.description) + '</p>' +
            (r.note ? '<p class="note">' + esc(r.note) + '</p>' : '') +
            '<div class="resource-card__foot"><span class="tag tag--mono">' + esc(r.tag) + '</span></div>' +
          '</article>';
        }).join('');
      }
      render();
    });
  }

  /* Collaboration form: posts to CONFIG.formEndpoint if set, otherwise opens a pre-filled email. */
  function initContactForm() {
    var form = doc.querySelector('[data-contact-form]');
    if (!form) return;
    var status = form.querySelector('.form-status');
    var params = new URLSearchParams(location.search);
    var preset = params.get('type');
    if (preset) {
      var radio = form.querySelector('input[name="type"][value="' + preset.replace(/[^a-z-]/g, '') + '"]');
      if (radio) radio.checked = true;
    }
    function fieldError(input, msg) {
      var err = input.closest('.field') && input.closest('.field').querySelector('.error');
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
      if (err) err.textContent = msg || '';
    }
    function show(kind, html) {
      status.className = 'form-status is-' + kind;
      status.innerHTML = html;
      status.focus();
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var f = form.elements;
      var ok = true;
      var name = f.name.value.trim(), email = f.email.value.trim(), org = f.org.value.trim(), msg = f.message.value.trim();
      var typeEl = form.querySelector('input[name="type"]:checked');
      var type = typeEl ? typeEl.getAttribute('data-label') : '';
      fieldError(f.name, name ? '' : 'Please tell us your name.'); ok = ok && !!name;
      var emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      fieldError(f.email, emailOk ? '' : 'Please enter a valid email address.'); ok = ok && emailOk;
      fieldError(f.message, msg.length >= 20 ? '' : 'A sentence or two (20+ characters) helps us route your request.'); ok = ok && msg.length >= 20;
      if (!type) { show('error', 'Please choose a collaboration type.'); return; }
      if (!f.consent.checked) { show('error', 'Please confirm we may use your details to reply.'); return; }
      if (!ok) { show('error', 'Please check the highlighted fields.'); return; }

      var subject = '[AANLABS] ' + type + ' enquiry from ' + name + (org ? ' (' + org + ')' : '');
      var body = 'Name: ' + name + '\nEmail: ' + email + '\nOrganisation: ' + (org || '-') + '\nCollaboration type: ' + type + '\n\n' + msg + '\n';

      if (CONFIG.formEndpoint) {
        var btn = form.querySelector('[type="submit"]');
        btn.disabled = true;
        show('success', 'Sending…');
        fetch(CONFIG.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
          body: JSON.stringify({ name: name, email: email, organisation: org, type: type, message: msg, _subject: subject })
        }).then(function (r) {
          if (!r.ok) throw new Error('HTTP ' + r.status);
          show('success', '<strong>Thank you, ' + esc(name) + '.</strong> Your request has been received and the team will be in touch.');
          form.reset();
        }).catch(function () {
          show('error', 'We could not send your message just now. Please email us directly at <a href="mailto:' + esc(CONFIG.contactEmail) + '">' + esc(CONFIG.contactEmail) + '</a>.');
        }).finally(function () { btn.disabled = false; });
        return;
      }

      var mailto = 'mailto:' + CONFIG.contactEmail + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
      window.location.href = mailto;
      show('success', '<strong>Almost there, ' + esc(name) + '.</strong> Your email app should open with your message ready to send to ' + esc(CONFIG.contactEmail) + '. ' +
        'If nothing happened, <button type="button" class="btn btn--sm btn--ghost" data-copy="' + esc(body) + '" data-copy-label="Message copied">copy your message</button> and send it to us directly.');
    });
  }

  function initExternalLinks() {
    doc.querySelectorAll('a[target="_blank"]').forEach(function (a) {
      var rel = (a.getAttribute('rel') || '').split(/\s+/);
      if (rel.indexOf('noopener') < 0) rel.push('noopener');
      a.setAttribute('rel', rel.join(' ').trim());
    });
  }
})();
