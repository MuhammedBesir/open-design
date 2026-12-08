(function () {
  function bildir(metin) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = metin;
    t.classList.add('gorunur');
    clearTimeout(t._zaman);
    t._zaman = setTimeout(function () { t.classList.remove('gorunur'); }, 1800);
  }

  function metinKopyala(metin, basariMesaji) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(metin).then(function () {
        bildir(basariMesaji);
      });
    }
    var g = document.createElement('textarea');
    g.value = metin;
    g.setAttribute('readonly', '');
    g.style.position = 'fixed';
    g.style.opacity = '0';
    document.body.appendChild(g);
    g.select();
    try {
      document.execCommand('copy');
      bildir(basariMesaji);
    } finally {
      g.remove();
    }
    return Promise.resolve();
  }

  // Palet: tıkla → kopyala
  document.addEventListener('click', function (e) {
    var renk = e.target.closest ? e.target.closest('.renk[data-kopya]') : null;
    if (renk) {
      var deger = renk.getAttribute('data-kopya');
      metinKopyala(deger, 'Kopyalandı: ' + deger).catch(function () {
        bildir('Kopyalanamadı');
      });
    }
  });

  // Claude'a şunu söyle
  var soz = document.getElementById('kopyala-soz');
  if (soz) {
    soz.addEventListener('click', function () {
      var bar = soz.closest('.claude');
      var kod = bar ? bar.querySelector('code') : null;
      var metin = kod ? kod.textContent : '';
      metinKopyala(metin, 'İstem kopyalandı').catch(function () {
        bildir('Kopyalanamadı');
      });
    });
  }

  // DESIGN.md'yi kopyala (hem üst yapışkan çubuk hem alt Dosyalar bölümü)
  document.querySelectorAll('.js-kopyala-md').forEach(function (dugme) {
    dugme.addEventListener('click', function () {
      var yol = dugme.getAttribute('data-yol');
      fetch(yol).then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.text();
      }).then(function (t) {
        return metinKopyala(t, 'DESIGN.md kopyalandı');
      }).catch(function () {
        bildir('Kopyalanamadı');
      });
    });
  });

  // Gündüz / Gece
  var gecis = document.getElementById('tema-gecis');
  if (gecis) {
    var alan = document.getElementById('vitrin-alan');
    gecis.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button[data-t]') : null;
      if (!b || !alan) return;
      alan.setAttribute('data-tema', b.getAttribute('data-t'));
      gecis.querySelectorAll('button').forEach(function (x) { x.classList.remove('on'); });
      b.classList.add('on');
    });
  }
})();
