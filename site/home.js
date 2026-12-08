(function () {
  var form = document.getElementById('search-form');
  var input = document.getElementById('search');
  var chips = document.querySelectorAll('#chips .g-chip');
  var hues = document.querySelectorAll('.g-hue');
  var modes = document.querySelectorAll('.g-mode [data-mode]');
  var sortSelect = document.getElementById('sort');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#grid .g-card'));
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var clearFilters = document.getElementById('clear-filters');
  var copySetup = document.getElementById('copy-setup');
  var grid = document.getElementById('grid');

  var query = '';
  var cat = '';
  var hue = '';
  var mode = '';
  var sort = 'featured';
  var loadedFonts = {};

  function norm(s) {
    return String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLocaleLowerCase('en');
  }

  function haystack(card) {
    return norm(card.dataset.search);
  }

  function matches(card) {
    if (cat && card.dataset.cat !== cat) return false;
    if (hue && card.dataset.hue !== hue) return false;
    if (mode && card.dataset.mode !== mode) return false;
    if (!query) return true;
    var hay = haystack(card);
    var words = query.split(/\s+/).filter(Boolean);
    for (var i = 0; i < words.length; i++) {
      if (hay.indexOf(words[i]) === -1) return false;
    }
    return true;
  }

  function syncControls() {
    chips.forEach(function (el) {
      var on = (el.dataset.cat || '') === cat;
      el.classList.toggle('on', on);
      el.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    hues.forEach(function (el) {
      el.classList.toggle('on', el.dataset.hue === hue);
    });
    modes.forEach(function (el) {
      el.classList.toggle('on', (el.dataset.mode || '') === mode);
    });
    if (sortSelect) sortSelect.value = sort;
  }

  function orderCards() {
    if (sort === 'az' || sort === 'za') {
      var sorted = cards.slice().sort(function (a, b) {
        var c = String(a.dataset.name || '').localeCompare(String(b.dataset.name || ''), 'en');
        return sort === 'az' ? c : -c;
      });
      sorted.forEach(function (card) { grid.appendChild(card); });
    } else {
      cards.forEach(function (card) { grid.appendChild(card); });
    }
  }

  function updateUrl() {
    var params = new URLSearchParams();
    if (query) params.set('q', query);
    if (cat) params.set('category', cat);
    if (hue) params.set('hue', hue);
    if (mode) params.set('mode', mode);
    if (sort && sort !== 'featured') params.set('sort', sort);
    var qs = params.toString();
    history.replaceState(null, '', qs ? '?' + qs : location.pathname);
  }

  function update() {
    var visible = 0;
    cards.forEach(function (card) {
      var ok = matches(card);
      card.style.display = ok ? '' : 'none';
      if (ok) visible++;
    });
    if (empty) empty.hidden = visible !== 0;
    if (count) count.textContent = visible === cards.length ? String(cards.length) : visible + ' / ' + cards.length;
    orderCards();
    updateUrl();
  }

  function setQuery(value) {
    query = norm(value);
    if (input) input.value = value;
    update();
  }

  chips.forEach(function (el) {
    el.addEventListener('click', function () {
      cat = el.dataset.cat || '';
      syncControls();
      update();
    });
  });

  hues.forEach(function (el) {
    el.addEventListener('click', function () {
      hue = hue === el.dataset.hue ? '' : el.dataset.hue;
      syncControls();
      update();
    });
  });

  modes.forEach(function (el) {
    el.addEventListener('click', function () {
      mode = el.dataset.mode || '';
      syncControls();
      update();
    });
  });

  if (sortSelect) {
    sortSelect.addEventListener('change', function () {
      sort = sortSelect.value || 'featured';
      update();
    });
  }

  if (input) {
    input.addEventListener('input', function () {
      setQuery(input.value);
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      setQuery(input ? input.value : '');
    });
  }

  if (clearFilters) {
    clearFilters.addEventListener('click', function () {
      cat = ''; hue = ''; mode = ''; sort = 'featured';
      setQuery('');
      syncControls();
      update();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && input && document.activeElement !== input && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        input.focus();
      }
    }
  });

  // Lazy-load each card's Google Fonts once it scrolls into view.
  function ensureFont(family) {
    family = String(family || '').trim();
    if (!family || loadedFonts[family]) return;
    loadedFonts[family] = true;
    var link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://fonts.googleapis.com/css2?family=' + encodeURIComponent(family) +
      ':wght@300;400;500;600;700;800&display=swap';
    document.head.appendChild(link);
  }

  var fontObserver = ('IntersectionObserver' in window) ? new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (!entry.isIntersecting) return;
      var fonts = (entry.target.dataset.fonts || '').split('|');
      fonts.forEach(ensureFont);
      fontObserver.unobserve(entry.target);
    });
  }, { rootMargin: '200px' }) : null;

  cards.forEach(function (card) {
    if (fontObserver && card.dataset.fonts) fontObserver.observe(card);
    else (card.dataset.fonts || '').split('|').forEach(ensureFont);
  });

  // Initial state from the URL.
  var params = new URLSearchParams(location.search);
  var initialQ = params.get('q');
  var initialCat = params.get('category') || '';
  var initialHue = params.get('hue') || '';
  var initialMode = params.get('mode') || '';
  var initialSort = params.get('sort') || 'featured';
  if (initialQ) setQuery(initialQ);
  cat = chips.length ? Array.prototype.map.call(chips, function (c) { return c.dataset.cat || ''; }).indexOf(initialCat) !== -1 ? initialCat : '' : '';
  hue = Array.prototype.map.call(hues, function (h) { return h.dataset.hue; }).indexOf(initialHue) !== -1 ? initialHue : '';
  mode = ['light', 'dark'].indexOf(initialMode) !== -1 ? initialMode : '';
  sort = ['featured', 'az', 'za'].indexOf(initialSort) !== -1 ? initialSort : 'featured';
  syncControls();
  update();

  // Live preview tabs.
  var stabs = Array.prototype.slice.call(document.querySelectorAll('.g-stab'));
  function selectTab(index, focus) {
    stabs.forEach(function (tab, i) {
      var on = i === index;
      tab.setAttribute('aria-selected', on ? 'true' : 'false');
      tab.tabIndex = on ? 0 : -1;
      var panel = document.getElementById(tab.getAttribute('aria-controls'));
      if (panel) panel.hidden = !on;
      if (on) {
        (tab.dataset.fonts || '').split('|').forEach(ensureFont);
        if (focus) tab.focus();
      }
    });
  }
  stabs.forEach(function (tab, i) {
    tab.addEventListener('click', function () { selectTab(i, false); });
    tab.addEventListener('keydown', function (e) {
      var next = null;
      if (e.key === 'ArrowDown' || e.key === 'ArrowRight') next = (i + 1) % stabs.length;
      else if (e.key === 'ArrowUp' || e.key === 'ArrowLeft') next = (i - 1 + stabs.length) % stabs.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = stabs.length - 1;
      if (next !== null) { e.preventDefault(); selectTab(next, true); }
    });
  });
  if (stabs.length) selectTab(0, false);

  if (copySetup) {
    copySetup.addEventListener('click', function () {
      var code = document.getElementById('setup-command');
      var text = code ? code.textContent : '';
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          copySetup.textContent = 'Copied';
          setTimeout(function () { copySetup.textContent = 'Copy'; }, 1600);
        }).catch(function () { copySetup.textContent = 'Copy failed'; });
      }
    });
  }
})();
