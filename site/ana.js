(function () {
  var form = document.getElementById('ara-form');
  var girdi = document.getElementById('ara');
  var sil = document.getElementById('ara-sil');
  var sekmeler = document.querySelectorAll('#cipler .sekme');
  var kartlar = Array.prototype.slice.call(document.querySelectorAll('#grid .kart'));
  var bos = document.getElementById('bos');
  var adet = document.getElementById('adet');
  var gorunumDugmeleri = document.querySelectorAll('#gorunum-gecis [data-gorunum]');
  var yanFiltreler = document.querySelectorAll('[data-yan-filtre]');
  var kopyalaKurulum = document.getElementById('kopyala-kurulum');
  var galeriEl = document.getElementById('galeri');

  var metin = '';
  var filtre = '';

  function bildir(mesaj) {
    var t = document.getElementById('toast');
    if (!t) {
      t = document.createElement('div');
      t.id = 'toast';
      t.className = 'toast';
      document.body.appendChild(t);
    }
    t.textContent = mesaj;
    t.classList.add('gorunur');
    clearTimeout(t._zaman);
    t._zaman = setTimeout(function () { t.classList.remove('gorunur'); }, 1800);
  }

  function uygulanir(kart) {
    if (metin && kart.dataset.ara.indexOf(metin) === -1) return false;
    if (!filtre) return true;
    var parcalar = filtre.split(':');
    if (parcalar[0] === 'tur') return kart.dataset.tur === parcalar[1];
    if (parcalar[0] === 'etiket') {
      return (' ' + kart.dataset.etiket + ' ').indexOf(' ' + parcalar[1] + ' ') !== -1;
    }
    return true;
  }

  function sekmeEsitle() {
    sekmeler.forEach(function (s) {
      var aktif = (s.dataset.filtre || '') === filtre;
      s.classList.toggle('on', aktif);
      s.setAttribute('aria-selected', aktif ? 'true' : 'false');
    });
    yanFiltreler.forEach(function (b) {
      var f = b.getAttribute('data-yan-filtre');
      if (f === null) return;
      b.classList.toggle('on', f === filtre);
    });
  }

  function guncelle() {
    var gorunen = 0;
    kartlar.forEach(function (k) {
      var ok = uygulanir(k);
      k.style.display = ok ? '' : 'none';
      if (ok) gorunen++;
    });
    if (sil) sil.hidden = !metin;
    if (bos) bos.hidden = gorunen !== 0;
    if (adet) adet.textContent = gorunen + ' / ' + kartlar.length + ' stil';
  }

  function filtreUygula(yeniFiltre) {
    filtre = yeniFiltre || '';
    sekmeEsitle();
    guncelle();
  }

  function gorunumUygula(mod) {
    var telefon = mod === 'telefon';
    document.body.classList.toggle('gorunum-telefon', telefon);
    document.body.classList.toggle('gorunum-masaustu', !telefon);
    gorunumDugmeleri.forEach(function (btn) {
      var on = btn.getAttribute('data-gorunum') === (telefon ? 'telefon' : 'masaustu');
      btn.classList.toggle('on', on);
      btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  if (girdi) {
    girdi.addEventListener('input', function () {
      metin = girdi.value.trim().toLocaleLowerCase('tr');
      guncelle();
    });
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (girdi) {
        metin = girdi.value.trim().toLocaleLowerCase('tr');
        guncelle();
      }
      if (galeriEl) galeriEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }

  if (sil && girdi) {
    sil.addEventListener('click', function () {
      girdi.value = '';
      metin = '';
      guncelle();
      girdi.focus();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && girdi && document.activeElement !== girdi && !e.ctrlKey && !e.metaKey && !e.altKey) {
      var tag = document.activeElement && document.activeElement.tagName;
      if (tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        girdi.focus();
      }
    }
  });

  sekmeler.forEach(function (c) {
    c.addEventListener('click', function () {
      filtreUygula(c.dataset.filtre || '');
    });
  });

  yanFiltreler.forEach(function (bag) {
    bag.addEventListener('click', function (e) {
      e.preventDefault();
      filtreUygula(bag.getAttribute('data-yan-filtre') || '');
      if (galeriEl) galeriEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  });

  gorunumDugmeleri.forEach(function (btn) {
    btn.addEventListener('click', function () {
      gorunumUygula(btn.getAttribute('data-gorunum'));
    });
  });

  if (kopyalaKurulum) {
    kopyalaKurulum.addEventListener('click', function () {
      var komut = document.getElementById('kurulum-komut');
      var icerik = komut ? komut.textContent : '';
      if (!icerik) return;
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(icerik).then(function () {
          bildir('Kurulum komutu kopyalandı');
        }).catch(function () {
          bildir('Kopyalanamadı');
        });
      } else {
        var g = document.createElement('textarea');
        g.value = icerik;
        g.setAttribute('readonly', '');
        g.style.position = 'fixed';
        g.style.opacity = '0';
        document.body.appendChild(g);
        g.select();
        try {
          document.execCommand('copy');
          bildir('Kurulum komutu kopyalandı');
        } finally {
          g.remove();
        }
      }
    });
  }

  var params = new URLSearchParams(location.search);
  var baslangicFiltre = params.get('filtre');
  var baslangicAra = params.get('q');
  var baslangicGorunum = params.get('gorunum');
  if (baslangicAra && girdi) {
    girdi.value = baslangicAra;
    metin = baslangicAra.trim().toLocaleLowerCase('tr');
  }
  if (baslangicFiltre) {
    filtre = baslangicFiltre;
    sekmeEsitle();
  }
  if (baslangicGorunum === 'telefon') {
    gorunumUygula('telefon');
  }

  guncelle();
})();
