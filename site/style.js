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
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () {
        notify(successMessage);
      });
    }
    var tmp = document.createElement('textarea');
    tmp.value = text;
    tmp.setAttribute('readonly', '');
    tmp.style.position = 'fixed';
    tmp.style.opacity = '0';
    document.body.appendChild(tmp);
    tmp.select();
    try {
      document.execCommand('copy');
      notify(successMessage);
    } finally {
      tmp.remove();
    }
    return Promise.resolve();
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
})();
