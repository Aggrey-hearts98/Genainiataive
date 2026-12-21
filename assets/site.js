/* AANLABS. Browser-native, dependency-free, progressively enhanced. */
(() => {
  'use strict';
  document.documentElement.classList.add('js');
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  const $ = (selector, parent = document) => parent.querySelector(selector);
  const $$ = (selector, parent = document) => [...parent.querySelectorAll(selector)];
  const nav = $('#main-nav');
  const menu = $('.menu-trigger');
  const main = $('main');
  const footer = $('footer');

  function setMenu(open, returnFocus = false) {
    if (!menu || !nav) return;
    nav.classList.toggle('is-open', open);
    menu.setAttribute('aria-expanded', String(open));
    menu.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    document.body.classList.toggle('menu-open', open);
    if (main) main.inert = open;
    if (footer) footer.inert = open;
    if (returnFocus) menu.focus();
  }
  menu?.addEventListener('click', () => setMenu(menu.getAttribute('aria-expanded') !== 'true'));
  nav?.addEventListener('click', event => { if (event.target.closest('a')) setMenu(false); });
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && nav?.classList.contains('is-open')) setMenu(false, true);
  });
  window.addEventListener('resize', () => { if (innerWidth > 700) setMenu(false); }, { passive: true });
  $$('[data-current-year]').forEach(element => { element.textContent = String(new Date().getFullYear()); });

  // The search index is an ordinary local script. file:// needs no fetch or server.
  const searchDialog = $('.search-dialog');
  const searchInput = $('#site-search');
  const searchResults = $('#search-results');
  let searchReturnFocus;
  function updateSearch() {
    if (!searchResults) return;
    const query = searchInput.value.toLocaleLowerCase().trim();
    const words = query.split(/\s+/).filter(Boolean);
    const index = window.AANLABS_SEARCH || [];
    const results = words.length
      ? index.filter(item => words.every(word => `${item.title} ${item.category} ${item.description}`.toLocaleLowerCase().includes(word))).slice(0, 9)
      : index.filter(item => ['About us', 'Our people', 'Get involved'].includes(item.category)).slice(0, 5);
    searchResults.replaceChildren();
    if (!query) {
      const hint = document.createElement('p');
      hint.className = 'search-suggestions';
      hint.textContent = 'A FEW PLACES TO START';
      searchResults.append(hint);
    }
    if (!results.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'No matches yet. Try “genomics”, “learning”, or a team member’s name.';
      searchResults.append(empty);
    }
    results.forEach(item => {
      const anchor = document.createElement('a');
      anchor.className = 'search-result';
      anchor.href = item.url;
      const category = document.createElement('span');
      const heading = document.createElement('h3');
      const description = document.createElement('p');
      category.textContent = item.category;
      heading.textContent = item.title;
      description.textContent = item.description;
      anchor.append(category, heading, description);
      searchResults.append(anchor);
    });
  }
  function openSearch() {
    if (!searchDialog || searchDialog.open) return;
    setMenu(false);
    searchReturnFocus = document.activeElement;
    updateSearch();
    searchDialog.showModal();
    document.body.classList.add('search-open');
    searchInput.focus();
  }
  $$('[data-open-search]').forEach(button => button.addEventListener('click', openSearch));
  $('[data-close-search]')?.addEventListener('click', () => searchDialog.close());
  searchInput?.addEventListener('input', updateSearch);
  searchInput?.addEventListener('keydown', event => {
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      $('.search-result', searchResults)?.focus();
    }
  });
  searchResults?.addEventListener('keydown', event => {
    if (!['ArrowDown', 'ArrowUp'].includes(event.key)) return;
    const links = $$('.search-result', searchResults);
    const current = links.indexOf(document.activeElement);
    if (current < 0) return;
    event.preventDefault();
    if (event.key === 'ArrowUp' && current === 0) searchInput.focus();
    else links[Math.min(links.length - 1, Math.max(0, current + (event.key === 'ArrowDown' ? 1 : -1)))]?.focus();
  });
  searchDialog?.addEventListener('keydown', event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      searchDialog.close();
    }
  });
  searchDialog?.addEventListener('click', event => {
    const bounds = searchDialog.getBoundingClientRect();
    if (event.target === searchDialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) searchDialog.close();
  });
  searchDialog?.addEventListener('close', () => {
    document.body.classList.remove('search-open');
    searchReturnFocus?.focus();
  });
  document.addEventListener('keydown', event => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
      event.preventDefault();
      openSearch();
    }
  });

  const library = $('[data-filter-library]');
  if (library) {
    const tabs = $$('[data-filter]', library);
    const input = $('input[type="search"]', library);
    const cards = $$('.resource-card', library);
    const counter = $('[data-result-count]', library);
    let category = 'all';
    input.value = new URLSearchParams(location.search).get('q') || '';
    counter.setAttribute('role', 'status');
    function filter() {
      const words = input.value.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
      let count = 0;
      cards.forEach(card => {
        card.hidden = !((category === 'all' || card.dataset.category === category) && words.every(word => card.dataset.search.includes(word)));
        if (!card.hidden) count++;
      });
      tabs.forEach(tab => {
        const active = tab.dataset.filter === category;
        tab.classList.toggle('active', active);
        tab.setAttribute('aria-pressed', String(active));
      });
      counter.textContent = `${count} ${count === 1 ? 'resource' : 'resources'} to explore`;
      $('.empty-state', library).hidden = count > 0;
      // Browsers restrict history operations for local files. Filtering still works.
      if (location.protocol !== 'file:') {
        const url = new URL(location.href);
        if (input.value.trim()) url.searchParams.set('q', input.value.trim());
        else url.searchParams.delete('q');
        history.replaceState(null, '', url);
      }
    }
    tabs.forEach(tab => tab.addEventListener('click', () => { category = tab.dataset.filter; filter(); }));
    input.addEventListener('input', filter);
    $('[data-reset-filters]', library).addEventListener('click', () => {
      category = 'all'; input.value = ''; filter(); input.focus();
    });
    filter();
  }

  async function copyText(value) {
    if (navigator.clipboard && window.isSecureContext) {
      try { await navigator.clipboard.writeText(value); return true; } catch { /* Try the user-initiated fallback. */ }
    }
    const field = document.createElement('textarea');
    field.value = value;
    field.setAttribute('aria-label', 'Text to copy');
    field.style.cssText = 'position:fixed;top:-9999px;left:0';
    document.body.append(field);
    field.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch { copied = false; }
    field.remove();
    return copied;
  }
  $('[data-copy-link]')?.addEventListener('click', async () => {
    const copied = await copyText(location.href);
    $('.share-status').textContent = copied ? 'Link copied.' : 'Copy the address from your browser to share this perspective.';
  });

  // Preparing a draft is deliberately separate from sending an email.
  const form = $('#collabForm');
  if (form) {
    const select = form.elements.type;
    const requestedType = new URLSearchParams(location.search).get('type');
    if ([...select.options].some(option => option.value === requestedType)) select.value = requestedType;
    $$('[data-contact-type]').forEach(button => button.addEventListener('click', () => {
      select.value = button.dataset.contactType;
      select.focus({ preventScroll: true });
      if (innerWidth < 701) select.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
    }));
    const preview = $('#draft-preview');
    const status = $('#formStatus');
    let prepared = '';
    form.addEventListener('submit', event => {
      event.preventDefault();
      if (!form.reportValidity()) return;
      const values = Object.fromEntries(new FormData(form));
      const name = values.name.trim();
      const message = values.message.trim();
      if (name.length < 2 || message.length < 20) {
        status.textContent = 'Please add your full name and at least 20 characters about your idea.';
        return;
      }
      prepared = [
        'Hello AANLABS team,', '', message, '',
        'Collaboration area: ' + values.type,
        'Name: ' + name,
        'Email: ' + values.email.trim(),
        ...(values.organization.trim() ? ['Organization: ' + values.organization.trim()] : []),
        '', 'I look forward to exploring what we can do together.', name
      ].join('\n');
      $('#draft-text').value = prepared;
      $('#open-email-draft').href = 'mailto:EAnguko@kemri.go.ke?subject=' + encodeURIComponent('AANLABS collaboration — ' + values.type) + '&body=' + encodeURIComponent(prepared);
      status.textContent = '';
      form.hidden = true;
      preview.hidden = false;
      $('.form-assurance').hidden = true;
      $('#draft-heading').setAttribute('tabindex', '-1');
      $('#draft-heading').focus({ preventScroll: true });
      preview.scrollIntoView({ behavior: reducedMotion.matches ? 'instant' : 'smooth', block: 'center' });
    });
    $('[data-edit-draft]')?.addEventListener('click', () => {
      preview.hidden = true;
      form.hidden = false;
      $('.form-assurance').hidden = false;
      form.elements.name.focus();
    });
    $('[data-copy-draft]')?.addEventListener('click', async () => {
      const copied = await copyText(prepared);
      $('.copy-status').textContent = copied ? 'Message copied. Paste it into your email when you’re ready.' : 'Select the prepared message above and copy it using your browser.';
      if (!copied) { $('#draft-text').focus(); $('#draft-text').select(); }
    });
    $('[data-download-draft]')?.addEventListener('click', () => {
      const url = URL.createObjectURL(new Blob([prepared], { type: 'text/plain;charset=utf-8' }));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = 'aanlabs-collaboration.txt';
      document.body.append(anchor);
      anchor.click();
      anchor.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      $('.copy-status').textContent = 'Your text file is ready. No message has been sent.';
    });
  }

  // Gentle entrance motion. No scroll hijacking, and no hidden content without JS.
  if ('IntersectionObserver' in window && !reducedMotion.matches) {
    document.documentElement.classList.add('motion-ready');
    const reveal = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          reveal.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px 15px 0px', threshold: .06 });
    $$('[data-reveal]').forEach(element => reveal.observe(element));
  }
  const progress = $('.reading-progress');
  let scrolling = false;
  function updateProgress() {
    const distance = document.documentElement.scrollHeight - innerHeight;
    if (progress) progress.style.transform = `scaleX(${distance > 0 ? Math.min(1, Math.max(0, scrollY / distance)) : 0})`;
    scrolling = false;
  }
  window.addEventListener('scroll', () => {
    if (!scrolling) { scrolling = true; requestAnimationFrame(updateProgress); }
  }, { passive: true });
  updateProgress();

  // Original artistic 3D scenes, projected onto a native 2D canvas.
  // These visualizations are illustrative; they do not represent research data.
  const canvas = $('#discovery-canvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const stage = $('#science-stage');
  const toggle = $('[data-motion-toggle]');
  const scenes = {
    genomics: { index: '01 / GENOMIC INTELLIGENCE', title: ['A small code.', 'A world of understanding.'], description: 'Explore the patterns that connect biological insight with better public health.', label: 'Artistic three-dimensional DNA double helix' },
    intelligence: { index: '02 / COMPUTATIONAL POSSIBILITY', title: ['Complex questions.', 'Connected thinking.'], description: 'Discover how computational methods can help us see relationships in complex information.', label: 'Artistic three-dimensional network of connected points representing artificial intelligence' },
    health: { index: '03 / A SHARED HEALTHIER FUTURE', title: ['Science without barriers.', 'Health without borders.'], description: 'A connected scientific community opens possibilities for more resilient public health.', label: 'Artistic globe connecting scientific communities around the world' }
  };
  let mode = 'genomics';
  let width = 1000, height = 380, phase = .7;
  let paused = reducedMotion.matches;
  let visible = true;
  let frame = 0, lastTime = 0, lastDraw = 0;
  const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
  const palette = {
    green: ['#e0f5eb', '#63b996', '#08735a'],
    pearl: ['#ffffff', '#d6e0da', '#93ada0'],
    blue: ['#edf3ff', '#95add7', '#4b6eaa']
  };
  function rotate(point, yAngle, zAngle = 0) {
    const [x,y,z] = point;
    const rx = x * Math.cos(yAngle) + z * Math.sin(yAngle);
    const rz = -x * Math.sin(yAngle) + z * Math.cos(yAngle);
    return [rx * Math.cos(zAngle) - y * Math.sin(zAngle), rx * Math.sin(zAngle) + y * Math.cos(zAngle), rz];
  }
  function project(point, base) {
    const perspective = 6 / (6 + point[2]);
    const centerX = width * (width < 620 ? .52 : .61);
    const centerY = height * (width < 620 ? .42 : .46);
    return { x: centerX + point[0] * base * perspective, y: centerY + point[1] * base * perspective, z: point[2], scale: perspective };
  }
  function sphere(point, radius, color = 'green', alpha = 1) {
    const r = Math.max(.8, radius * point.scale);
    const colors = palette[color];
    const gradient = ctx.createRadialGradient(point.x - r * .32, point.y - r * .38, r * .07, point.x, point.y, r);
    gradient.addColorStop(0, colors[0]);
    gradient.addColorStop(.4, colors[1]);
    gradient.addColorStop(1, colors[2]);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = gradient;
    ctx.beginPath(); ctx.arc(point.x, point.y, r, 0, Math.PI * 2); ctx.fill();
    ctx.globalAlpha = 1;
  }
  function line(a, b, thickness = 1, color = 'rgba(54,125,96,.15)') {
    ctx.strokeStyle = color; ctx.lineWidth = thickness;
    ctx.beginPath(); ctx.moveTo(a.x,a.y); ctx.lineTo(b.x,b.y); ctx.stroke();
  }
  function shadow() {
    const x = width * (width < 620 ? .52 : .61);
    const y = height * (width < 620 ? .68 : .78);
    ctx.save(); ctx.translate(x,y); ctx.scale(1,.12);
    const radius = Math.min(width * .29, 290);
    const gradient = ctx.createRadialGradient(0,0,0,0,0,radius);
    gradient.addColorStop(0,'rgba(38,86,62,.11)');
    gradient.addColorStop(1,'rgba(38,86,62,0)');
    ctx.fillStyle = gradient; ctx.beginPath(); ctx.arc(0,0,radius,0,Math.PI*2); ctx.fill(); ctx.restore();
  }
  function drawDNA() {
    const base = Math.min(width * .12, 94);
    const beads = [], bonds = [], strands = [[],[]];
    const count = 94;
    for (let i = 0; i < count; i++) {
      const u = (i / (count - 1) - .5) * 7.3;
      for (let s = 0; s < 2; s++) {
        const theta = u * 2.65 + phase * .38 + s * Math.PI;
        const point = project(rotate([u, Math.cos(theta) * .66, Math.sin(theta) * .66], -.19 + pointer.x * .13, -.28 + pointer.y * .06),base);
        point.color = s ? 'pearl' : 'green';
        strands[s].push(point); beads.push(point);
      }
      if (i % 6 === 0) bonds.push({ a: strands[0][i], b: strands[1][i] });
    }
    const drawables = [];
    strands.forEach((strand,s) => {
      for (let i = 1; i < strand.length; i++) drawables.push({ z: (strand[i-1].z+strand[i].z)/2, draw: () => line(strand[i-1],strand[i],Math.max(2,base*.065),s ? '#becfc3' : '#3d9b78') });
    });
    bonds.forEach(({a,b}) => drawables.push({ z: (a.z+b.z)/2, draw: () => {
      const gradient = ctx.createLinearGradient(a.x,a.y,b.x,b.y);
      gradient.addColorStop(0,'#6bbfa0'); gradient.addColorStop(1,'#cedcd1');
      line(a,b,Math.max(2,base*.055),gradient);
    }}));
    beads.forEach(point => drawables.push({ z: point.z, draw: () => sphere(point,Math.max(3,base*.081),point.color) }));
    drawables.sort((a,b)=>b.z-a.z).forEach(item=>item.draw());
  }
  const networkPoints = Array.from({length:74},(_,i) => {
    const y = 1 - i / 73 * 2;
    const radius = Math.sqrt(1-y*y);
    const angle = i * Math.PI * (3-Math.sqrt(5));
    return [Math.cos(angle)*radius*1.58,y*1.58,Math.sin(angle)*radius*1.58];
  });
  function drawIntelligence() {
    const base = Math.min(width*.27,105);
    const points = networkPoints.map(point => project(rotate(point,phase*.16 + pointer.x*.15,.12+pointer.y*.06),base));
    for (let i=0;i<points.length;i++) {
      for (let j=i+1;j<points.length;j++) {
        const a=networkPoints[i], b=networkPoints[j];
        const distance=Math.hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2]);
        if (distance<.79) line(points[i],points[j],.75,`rgba(18,115,88,${Math.max(.04,.18-(points[i].z+points[j].z)*.025)})`);
      }
    }
    points.map((point,i)=>({...point,index:i})).sort((a,b)=>b.z-a.z).forEach(point => sphere(point,point.index%7===0 ? 6.4 : 3.6,point.index%5===0?'blue':point.index%3===0?'pearl':'green',point.z>0?.65:1));
    sphere(project([0,0,0],base),13,'green');
  }
  function geo(latitude,longitude,radius=1.55) {
    const lat=latitude*Math.PI/180, lon=longitude*Math.PI/180;
    return [radius*Math.cos(lat)*Math.sin(lon),-radius*Math.sin(lat),radius*Math.cos(lat)*Math.cos(lon)];
  }
  const cities = [[-1.3,36.8],[51.5,-.12],[1.35,103.8],[40.7,-74],[-33.9,18.4],[35.7,139.7],[-33.8,151.2],[5.6,-.2]];
  function drawHealth() {
    const base=Math.min(width*.27,106);
    const angle=phase*.11-1.8+pointer.x*.14;
    const transform=point=>project(rotate(point,angle,.08+pointer.y*.06),base);
    ctx.strokeStyle='rgba(68,127,96,.14)'; ctx.lineWidth=.75;
    for(let latitude=-60;latitude<=60;latitude+=30) {
      ctx.beginPath();
      for(let longitude=-180;longitude<=180;longitude+=4) {
        const point=transform(geo(latitude,longitude));
        longitude===-180?ctx.moveTo(point.x,point.y):ctx.lineTo(point.x,point.y);
      }
      ctx.stroke();
    }
    for(let longitude=-180;longitude<180;longitude+=30) {
      ctx.beginPath();
      for(let latitude=-90;latitude<=90;latitude+=3) {
        const point=transform(geo(latitude,longitude));
        latitude===-90?ctx.moveTo(point.x,point.y):ctx.lineTo(point.x,point.y);
      }
      ctx.stroke();
    }
    for(let i=1;i<cities.length;i++) {
      const a=geo(...cities[0]), b=geo(...cities[i]);
      ctx.beginPath();
      for(let step=0;step<=40;step++) {
        const t=step/40;
        const mixed=a.map((value,index)=>value*(1-t)+b[index]*t);
        const length=Math.hypot(...mixed);
        const radius=1.55+Math.sin(t*Math.PI)*.18;
        const point=transform(mixed.map(value=>value/length*radius));
        step===0?ctx.moveTo(point.x,point.y):ctx.lineTo(point.x,point.y);
      }
      ctx.strokeStyle='rgba(0,115,85,.36)';ctx.lineWidth=1;ctx.stroke();
    }
    cities.map(city=>transform(geo(...city))).sort((a,b)=>b.z-a.z).forEach((point,i)=>sphere(point,i===0?7:4.3,i%3===0?'blue':'green',point.z>.7?.5:1));
  }
  function draw() {
    ctx.clearRect(0,0,width,height);
    ctx.lineCap='round';
    shadow();
    if(mode==='genomics') drawDNA();
    else if(mode==='intelligence') drawIntelligence();
    else drawHealth();
  }
  function loop(time) {
    frame=0;
    if(paused || !visible || document.hidden) { lastTime=0; return; }
    const delta=lastTime ? Math.min(.05,(time-lastTime)/1000) : 0;
    lastTime=time;
    phase+=delta;
    pointer.x+=(pointer.targetX-pointer.x)*.055;
    pointer.y+=(pointer.targetY-pointer.y)*.055;
    if(time-lastDraw>28) { draw(); lastDraw=time; }
    frame=requestAnimationFrame(loop);
  }
  function start() { if(!frame && !paused && visible && !document.hidden) frame=requestAnimationFrame(loop); }
  function resize() {
    const bounds=stage.getBoundingClientRect();
    width=Math.max(1,bounds.width);height=Math.max(1,bounds.height);
    const ratio=Math.min(devicePixelRatio||1,1.6);
    canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
    ctx.setTransform(ratio,0,0,ratio,0,0);
    draw();
  }
  function updateMotionButton() {
    toggle.setAttribute('aria-label',paused?'Play scientific animation':'Pause scientific animation');
    toggle.setAttribute('aria-pressed',String(paused));
    toggle.innerHTML=paused?'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="m9 5 10 7-10 7V5Z"/></svg>':'<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" aria-hidden="true"><path d="M8 5v14M16 5v14"/></svg>';
  }
  $$('[data-scene]').forEach(button=>button.addEventListener('click',()=>{
    mode=button.dataset.scene;
    $$('[data-scene]').forEach(tab=>{
      const selected=tab===button;
      tab.classList.toggle('active',selected);
      tab.setAttribute('aria-pressed',String(selected));
    });
    const scene=scenes[mode];
    $('#stage-index').textContent=scene.index;
    const title=$('#stage-title');
    title.replaceChildren(document.createTextNode(scene.title[0]),document.createElement('br'),document.createTextNode(scene.title[1]));
    $('#scene-description').textContent=scene.description;
    canvas.setAttribute('aria-label',scene.label);
    draw();start();
  }));
  toggle.addEventListener('click',()=>{
    paused=!paused;updateMotionButton();
    if(paused) { cancelAnimationFrame(frame); frame=0;lastTime=0; }
    else start();
  });
  reducedMotion.addEventListener('change',event=>{
    paused=event.matches;updateMotionButton();
    if(paused) { cancelAnimationFrame(frame);frame=0;lastTime=0;draw(); }
    else start();
  });
  stage.addEventListener('pointermove',event=>{
    if(event.pointerType==='touch'||reducedMotion.matches) return;
    const bounds=stage.getBoundingClientRect();
    pointer.targetX=(event.clientX-bounds.left)/bounds.width-.5;
    pointer.targetY=(event.clientY-bounds.top)/bounds.height-.5;
  },{passive:true});
  stage.addEventListener('pointerleave',()=>{pointer.targetX=0;pointer.targetY=0;});
  document.addEventListener('visibilitychange',()=>{
    if(document.hidden) {cancelAnimationFrame(frame);frame=0;lastTime=0;}
    else start();
  });
  if('IntersectionObserver' in window) new IntersectionObserver(entries=>{
    visible=entries[0].isIntersecting;
    if(!visible){cancelAnimationFrame(frame);frame=0;lastTime=0;}else start();
  },{rootMargin:'100px'}).observe(stage);
  if('ResizeObserver' in window) new ResizeObserver(resize).observe(stage);
  else window.addEventListener('resize',resize,{passive:true});
  canvas.hidden=false;
  document.body.classList.add('canvas-ready');
  stage.classList.add('is-rendered');
  updateMotionButton();resize();start();
})();
