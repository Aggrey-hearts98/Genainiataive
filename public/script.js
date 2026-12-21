'use strict';

const menuButton = document.querySelector('.menu-trigger');
const nav = document.querySelector('#main-nav');
function closeMenu() {
  nav.classList.remove('is-open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open navigation');
  document.body.classList.remove('menu-open');
  document.querySelector('main').inert = false;
  document.querySelector('footer').inert = false;
}
menuButton?.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  nav.classList.toggle('is-open', open);
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
  document.body.classList.toggle('menu-open', open);
  document.querySelector('main').inert = open;
  document.querySelector('footer').inert = open;
});
nav?.addEventListener('click', event => { if (event.target.closest('a')) closeMenu(); });
window.addEventListener('resize', () => { if (window.innerWidth > 760) closeMenu(); });
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('is-open')) {
    closeMenu();
    menuButton.focus();
  }
});

const dialog = document.querySelector('.search-dialog');
const searchInput = document.querySelector('#site-search');
const searchResults = document.querySelector('#search-results');
let searchIndex;
let searchReturnFocus;
let searchRequest;
async function getSearchIndex() {
  if (searchIndex) return searchIndex;
  if (!searchRequest) {
    searchRequest = fetch('/search-index.json').then(response => {
      if (!response.ok) throw new Error('Search unavailable');
      return response.json();
    }).then(data => { searchIndex = data; return data; }).catch(error => {
      searchRequest = null;
      throw error;
    });
  }
  return searchRequest;
}
async function updateSearch() {
  const query = searchInput.value.trim().toLowerCase();
  searchResults.replaceChildren();
  try {
    const index = await getSearchIndex();
    if (query !== searchInput.value.trim().toLowerCase()) return;
    const words = query.split(/\s+/).filter(Boolean);
    const matches = words.length ? index.filter(item => words.every(word => `${item.title} ${item.category} ${item.description}`.toLowerCase().includes(word))).slice(0, 8) : index.filter(item => ['About us', 'Get involved', 'Our people'].includes(item.category)).slice(0, 5);
    searchResults.replaceChildren();
    if (!query) {
      const hint = document.createElement('p');
      hint.className = 'search-suggestions';
      hint.textContent = 'A FEW PLACES TO START';
      searchResults.append(hint);
    }
    if (!matches.length) {
      const empty = document.createElement('p');
      empty.className = 'search-empty';
      empty.textContent = 'No matches yet. Try “genomics”, “learning”, or a team member’s name.';
      searchResults.append(empty);
    }
    matches.forEach(item => {
      const link = document.createElement('a');
      link.className = 'search-result';
      link.href = item.url;
      const category = document.createElement('span');
      category.textContent = item.category;
      const title = document.createElement('h3');
      title.textContent = item.title;
      const description = document.createElement('p');
      description.textContent = item.description;
      link.append(category, title, description);
      searchResults.append(link);
    });
  } catch {
    const message = document.createElement('p');
    message.className = 'search-empty';
    message.textContent = 'Search could not be loaded. Please try again or use the main navigation.';
    searchResults.replaceChildren(message);
  }
}
function openSearch() {
  closeMenu();
  searchReturnFocus = document.activeElement;
  dialog.showModal();
  searchInput.focus();
  updateSearch();
}
document.querySelectorAll('[data-open-search]').forEach(button => button.addEventListener('click', openSearch));
document.querySelector('[data-close-search]')?.addEventListener('click', () => dialog.close());
dialog?.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    event.preventDefault();
    dialog.close();
  }
});
dialog?.addEventListener('click', event => {
  const bounds = dialog.getBoundingClientRect();
  if (event.target === dialog && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) dialog.close();
});
dialog?.addEventListener('close', () => searchReturnFocus?.focus());
searchInput?.addEventListener('input', updateSearch);
document.addEventListener('keydown', event => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
    event.preventDefault();
    if (!dialog.open) openSearch();
  }
});

const library = document.querySelector('[data-filter-library]');
if (library) {
  const tabs = [...library.querySelectorAll('[data-filter]')];
  const input = library.querySelector('input[type=search]');
  const cards = [...library.querySelectorAll('.resource-card')];
  const count = library.querySelector('[data-result-count]');
  const empty = library.querySelector('.empty-state');
  let category = 'all';
  const initialQuery = new URLSearchParams(location.search).get('q');
  if (initialQuery) input.value = initialQuery;
  function filterResources() {
    const words = input.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    let visible = 0;
    cards.forEach(card => {
      const matches = (category === 'all' || card.dataset.category === category) && words.every(word => card.dataset.search.includes(word));
      card.hidden = !matches;
      if (matches) visible++;
    });
    count.textContent = `${visible} ${visible === 1 ? 'resource' : 'resources'} to explore`;
    count.setAttribute('role', 'status');
    empty.hidden = visible > 0;
    tabs.forEach(tab => {
      const selected = tab.dataset.filter === category;
      tab.classList.toggle('active', selected);
      tab.setAttribute('aria-pressed', String(selected));
    });
    const url = new URL(location.href);
    if (input.value.trim()) url.searchParams.set('q', input.value.trim());
    else url.searchParams.delete('q');
    history.replaceState(null, '', url);
  }
  tabs.forEach(tab => tab.addEventListener('click', () => { category = tab.dataset.filter; filterResources(); }));
  input.addEventListener('input', filterResources);
  library.querySelector('[data-reset-filters]').addEventListener('click', () => {
    category = 'all'; input.value = ''; filterResources(); input.focus();
  });
  filterResources();
}

const form = document.querySelector('#collabForm');
if (form) {
  const typeSelect = form.elements.type;
  const requestedType = new URLSearchParams(location.search).get('type');
  if ([...typeSelect.options].some(option => option.value === requestedType)) typeSelect.value = requestedType;
  document.querySelectorAll('[data-contact-type]').forEach(button => button.addEventListener('click', () => {
    typeSelect.value = button.dataset.contactType;
    typeSelect.focus({ preventScroll: true });
    if (window.innerWidth <= 760) typeSelect.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }));
  const status = document.querySelector('#formStatus');
  const submit = form.querySelector('[type=submit]');
  const success = document.querySelector('.form-success');
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled || !form.reportValidity()) return;
    const values = Object.fromEntries(new FormData(form));
    const payload = {
      name: values.name.trim(), email: values.email.trim(), organization: values.organization.trim(),
      type: values.type, message: values.message.trim(), website: values.website, consent: values.consent === 'on'
    };
    if (payload.name.length < 2 || payload.message.length < 20) {
      status.textContent = 'Please include your full name and at least 20 characters about your idea.';
      return;
    }
    submit.disabled = true;
    submit.setAttribute('aria-busy', 'true');
    status.textContent = 'Sending your request…';
    try {
      const response = await fetch('/api/collaborate', {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), signal: AbortSignal.timeout(15000)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.message || 'Your request could not be saved. Please try again.');
      form.hidden = true;
      document.querySelector('.form-assurance').hidden = true;
      success.hidden = false;
      success.setAttribute('tabindex', '-1');
      success.focus({ preventScroll: true });
      status.textContent = '';
      form.reset();
    } catch (error) {
      status.textContent = error.name === 'TimeoutError' ? 'The connection timed out. Your request may have reached us; please check your connection before retrying.' : error instanceof TypeError ? 'We could not connect. Your details are still here; please try again when you are online.' : error.message;
    } finally {
      submit.disabled = false;
      submit.removeAttribute('aria-busy');
    }
  });
  document.querySelector('[data-new-request]').addEventListener('click', () => {
    success.hidden = true; form.hidden = false;
    document.querySelector('.form-assurance').hidden = false;
    form.elements.name.focus();
  });
}

document.querySelector('[data-copy-link]')?.addEventListener('click', async () => {
  const status = document.querySelector('.share-status');
  try { await navigator.clipboard.writeText(location.href); status.textContent = 'Link copied.'; }
  catch { status.textContent = 'Copy the link from your browser’s address bar to share this perspective.'; }
});
