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

  // Palet: tıkla → kopyala
  document.addEventListener('click', function (e) {
    var renk = e.target.closest ? e.target.closest('.renk[data-kopya]') : null;
    if (renk) {
      var deger = renk.getAttribute('data-kopya');
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(deger).then(function () { bildir('Kopyalandı: ' + deger); });
      } else {
        var g = document.createElement('textarea');
        g.value = deger;
        document.body.appendChild(g);
        g.select();
        document.execCommand('copy');
        g.remove();
        bildir('Kopyalandı: ' + deger);
      }
    }
  });

  // Claude'a şunu söyle
  var soz = document.getElementById('kopyala-soz');
  if (soz) {
    soz.addEventListener('click', function () {
      var kod = soz.parentElement.querySelector('code');
      var metin = kod ? kod.textContent : '';
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(metin).then(function () { bildir('Kopyalandı'); });
      } else {
        bildir('Kopyalanamadı');
      }
    });
  }

  // DESIGN.md'yi kopyala
  var md = document.getElementById('kopyala-md');
  if (md) {
    md.addEventListener('click', function () {
      var yol = md.getAttribute('data-yol');
      fetch(yol).then(function (r) { return r.text(); }).then(function (t) {
        return navigator.clipboard.writeText(t);
      }).then(function () { bildir('DESIGN.md kopyalandı'); }).catch(function () {
        bildir('Kopyalanamadı');
      });
    });
  }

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
