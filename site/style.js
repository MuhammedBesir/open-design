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
    var swatch = e.target.closest ? e.target.closest('.color[data-copy]') : null;
    if (swatch) {
      var value = swatch.getAttribute('data-copy');
      copyText(value, 'Copied: ' + value).catch(function () {
        notify('Could not copy');
      });
    }
  });

  // Tell Claude
  var promptBtn = document.getElementById('copy-prompt');
  if (promptBtn) {
    promptBtn.addEventListener('click', function () {
      var bar = promptBtn.closest('.claude');
      var code = bar ? bar.querySelector('code') : null;
      var text = code ? code.textContent : '';
      copyText(text, 'Prompt copied').catch(function () {
        notify('Could not copy');
      });
    });
  }

  // Copy DESIGN.md (both the sticky bar and the Files section)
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

  // Day / Night
  var switcher = document.getElementById('theme-switch');
  if (switcher) {
    var area = document.getElementById('showcase-area');
    switcher.addEventListener('click', function (e) {
      var btn = e.target.closest ? e.target.closest('button[data-mode]') : null;
      if (!btn || !area) return;
      area.setAttribute('data-theme', btn.getAttribute('data-mode'));
      switcher.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      btn.classList.add('on');
    });
  }

  // Export tabs & copy
  var exportSection = document.getElementById('export');
  if (exportSection) {
    var downloadLink = document.getElementById('export-download');
    var copyBtn = document.getElementById('export-copy');
    var tabs = exportSection.querySelectorAll('[data-export-tab]');
    var panels = exportSection.querySelectorAll('[data-export-panel]');

    function activeTab() {
      return exportSection.querySelector('[data-export-tab].on') || tabs[0];
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        var target = tab.getAttribute('data-export-tab');
        tabs.forEach(function (t) {
          var on = t === tab;
          t.classList.toggle('on', on);
          t.setAttribute('aria-selected', on ? 'true' : 'false');
        });
        panels.forEach(function (p) {
          p.hidden = p.getAttribute('data-export-panel') !== target;
        });
        if (downloadLink) {
          var href = tab.getAttribute('data-href');
          var file = tab.getAttribute('data-file');
          if (href) downloadLink.setAttribute('href', href);
          if (file) downloadLink.setAttribute('download', file);
        }
      });
    });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var current = activeTab();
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
