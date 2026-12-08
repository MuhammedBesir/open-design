(function () {
  function notify(text) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = text;
    t.classList.add('visible');
    clearTimeout(t._timer);
    t._timer = setTimeout(function () { t.classList.remove('visible'); }, 1800);
  }

  function copyText(text, successMessage) {
    function fallback() {
      var tmp = document.createElement('textarea');
      tmp.value = text;
      tmp.setAttribute('readonly', '');
      tmp.style.position = 'fixed';
      tmp.style.opacity = '0';
      document.body.appendChild(tmp);
      tmp.select();
      try {
        if (!document.execCommand('copy')) throw new Error('Copy failed');
        notify(successMessage);
      } finally {
        tmp.remove();
      }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        notify(successMessage);
      }).catch(function () {
        fallback();
      });
    }
    try {
      fallback();
      return Promise.resolve();
    } catch (err) {
      return Promise.reject(err);
    }
  }

  // Palette: click → copy
  document.addEventListener('click', function (e) {
    var swatch = e.target.closest ? e.target.closest('.sp-color[data-copy]') : null;
    if (swatch) {
      var value = swatch.getAttribute('data-copy');
      copyText(value, 'Copied: ' + value).catch(function () {
        notify('Could not copy');
      });
    }
  });

  // Accessible tabs: click, arrow keys, Home / End.
  function tabList(tabs, onSelect) {
    function select(index, focus) {
      tabs.forEach(function (tab, i) {
        var on = i === index;
        tab.setAttribute('aria-selected', on ? 'true' : 'false');
        tab.tabIndex = on ? 0 : -1;
        var panel = document.getElementById(tab.getAttribute('aria-controls'));
        if (panel) panel.hidden = !on;
        if (on && focus) tab.focus();
      });
      if (onSelect) onSelect(tabs[index]);
    }
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () { select(i, false); });
      tab.addEventListener('keydown', function (e) {
        var next = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (i + 1) % tabs.length;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (i - 1 + tabs.length) % tabs.length;
        else if (e.key === 'Home') next = 0;
        else if (e.key === 'End') next = tabs.length - 1;
        if (next !== null) { e.preventDefault(); select(next, true); }
      });
    });
  }

  // Preview templates
  var urlTpl = document.getElementById('sp-url-tpl');
  tabList(Array.prototype.slice.call(document.querySelectorAll('#preview .sp-tab')), function (tab) {
    if (urlTpl) urlTpl.textContent = tab.textContent.toLowerCase();
  });

  // Tell Claude
  var promptBtn = document.getElementById('copy-prompt');
  if (promptBtn) {
    promptBtn.addEventListener('click', function () {
      var code = document.getElementById('prompt-text');
      var text = code ? code.textContent.replace(/^"|"$/g, '') : '';
      copyText(text, 'Prompt copied').catch(function () {
        notify('Could not copy');
      });
    });
  }

  // Copy DESIGN.md
  document.querySelectorAll('.js-copy-md').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var path = btn.getAttribute('data-path');
      fetch(path).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (text) {
        return copyText(text, 'DESIGN.md copied');
      }).catch(function () {
        notify('Could not copy');
      });
    });
  });

  // Light / dark variant
  var switcher = document.getElementById('theme-switch');
  if (switcher) {
    var areas = [document.getElementById('showcase-area'), document.getElementById('sp-body')];
    switcher.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-mode]') : null;
      if (!btn) return;
      var mode = btn.getAttribute('data-mode');
      areas.forEach(function (a) { if (a) a.setAttribute('data-theme', mode); });
      switcher.querySelectorAll('button').forEach(function (x) {
        x.setAttribute('aria-pressed', x === btn ? 'true' : 'false');
      });
    });
  }

  // Export tabs & copy
  var exportSection = document.getElementById('export');
  if (exportSection) {
    var downloadLink = document.getElementById('export-download');
    var copyBtn = document.getElementById('export-copy');
    var exportTabs = Array.prototype.slice.call(exportSection.querySelectorAll('[data-export-tab]'));
    var current = exportTabs[0];

    tabList(exportTabs, function (tab) {
      current = tab;
      if (downloadLink) {
        var href = tab.getAttribute('data-href');
        var file = tab.getAttribute('data-file');
        if (href) downloadLink.setAttribute('href', href);
        if (file) downloadLink.setAttribute('download', file);
      }
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var target = current ? current.getAttribute('data-export-tab') : '';
        var file = current ? current.getAttribute('data-file') : 'Export';
        var panel = exportSection.querySelector('[data-export-panel="' + target + '"]');
        var text = panel ? panel.textContent : '';
        copyText(text, file + ' copied').catch(function () {
          notify('Could not copy');
        });
      });
    }
  }
})();
