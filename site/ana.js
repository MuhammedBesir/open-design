(function () {
  var girdi = document.getElementById('ara');
  var cipler = document.querySelectorAll('#cipler .cip');
  var kartlar = Array.prototype.slice.call(document.querySelectorAll('#grid .kart'));
  var bos = document.getElementById('bos');
  var adet = document.getElementById('adet');
  var metin = '';
  var filtre = '';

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

  function guncelle() {
    var gorunen = 0;
    kartlar.forEach(function (k) {
      var ok = uygulanir(k);
      k.style.display = ok ? '' : 'none';
      if (ok) gorunen++;
    });
    bos.hidden = gorunen !== 0;
    adet.textContent = gorunen + ' / ' + kartlar.length + ' stil';
  }

  girdi.addEventListener('input', function () {
    metin = girdi.value.trim().toLocaleLowerCase('tr');
    guncelle();
  });
  cipler.forEach(function (c) {
    c.addEventListener('click', function () {
      cipler.forEach(function (x) { x.classList.remove('on'); });
      c.classList.add('on');
      filtre = c.dataset.filtre || '';
      guncelle();
    });
  });
  guncelle();
})();
