(function () {
  var form = document.getElementById('search-form');
  var input = document.getElementById('search');
  var clear = document.getElementById('search-clear');
  var tabs = document.querySelectorAll('#chips .tab');
  var cards = Array.prototype.slice.call(document.querySelectorAll('#grid .card'));
  var empty = document.getElementById('empty');
  var count = document.getElementById('count');
  var viewButtons = document.querySelectorAll('#view-switch [data-view]');
  var sideFilters = document.querySelectorAll('[data-side-filter]');
  var copySetup = document.getElementById('copy-setup');
  var gallery = document.getElementById('gallery');

  var query = '';
  var filter = '';

  function notify(message) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = message;
    t.classList.add('visible');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('visible'); }, 1800);
  }

  function matches(card) {
    if (query && card.dataset.search.indexOf(query) === -1) return false;
    if (!filter) return true;
    var parts = filter.split(':');
    if (parts[0] === 'type') return card.dataset.type === parts[1];
    if (parts[0] === 'tag') {
      return (' ' + card.dataset.tag + ' ').indexOf(' ' + parts[1] + ' ') !== -1;
    }
    return true;
  }

  function syncTabs() {
    tabs.forEach(function (tab) {
      var active = (tab.dataset.filter || '') === filter;
      tab.classList.toggle('on', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    sideFilters.forEach(function (link) {
      var f = link.getAttribute('data-side-filter');
      if (f === null) return;
      link.classList.toggle('on', f === filter);
    });
  }

  function update() {
    var visible = 0;
    cards.forEach(function (card) {
      var ok = matches(card);
      card.style.display = ok ? '' : 'none';
      if (ok) visible++;
    });
    if (clear) clear.hidden = !query;
    if (empty) empty.hidden = visible !== 0;
    if (count) count.textContent = visible + ' / ' + cards.length + ' styles';
  }

  function applyFilter(newFilter) {
    filter = newFilter || '';
    syncTabs();
    update();
  }

  function applyView(mode) {
    var mobile = mode === 'mobile';
    document.body.classList.toggle('view-mobile', mobile);
    document.body.classList.toggle('view-desktop', !mobile);
    viewButtons.forEach(function (btn) {
      var on = btn.getAttribute('data-view') === (mobile ? 'mobile' : 'desktop');
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if (input) {
    input.addEventListener('input', function () {
      query = input.value.trim().toLocaleLowerCase('en');
      update();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (input) {
        query = input.value.trim().toLocaleLowerCase('en');
        update();
      }
      if (gallery) gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (clear && input) {
    clear.addEventListener('click', function () {
      input.value = '';
      query = '';
      update();
      input.focus();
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

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      applyFilter(tab.dataset.filter || '');
    });
  });

  sideFilters.forEach(function (link) {
    link.addEventListener('click', function (e) {
      e.preventDefault();
      applyFilter(link.getAttribute('data-side-filter') || '');
      if (gallery) gallery.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  viewButtons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      applyView(btn.getAttribute('data-view'));
    });
  });

  if (copySetup) {
    copySetup.addEventListener('click', function () {
      var code = document.getElementById('setup-command');
      var text = code ? code.textContent : '';
      if (!text) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(function () {
          notify('Install command copied');
        }).catch(function () {
          notify('Could not copy');
        });
      } else {
        var tmp = document.createElement('textarea');
        tmp.value = text;
        tmp.setAttribute('readonly', '');
        tmp.style.position = 'fixed';
        tmp.style.opacity = '0';
        document.body.appendChild(tmp);
        tmp.select();
        try {
          document.execCommand('copy');
          notify('Install command copied');
        } finally {
          tmp.remove();
        }
      }
    });
  }

  var params = new URLSearchParams(location.search);
  var initialFilter = params.get('filter');
  var initialQuery = params.get('q');
  var initialView = params.get('view');
  if (initialQuery && input) {
    input.value = initialQuery;
    query = initialQuery.trim().toLocaleLowerCase('en');
  }
  if (initialFilter) {
    filter = initialFilter;
    syncTabs();
  }
  if (initialView === 'mobile') {
    applyView('mobile');
  }

  update();
})();
