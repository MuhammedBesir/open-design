import { vitrinHtml } from '../vitrin.js';

const VARSAYILAN = 'estu-yemekhane,airbnb,notion,linear-app';
const AZAMI = 6;

let stiller = [];
const secili = new Set();

const listeEl = document.getElementById('liste');
const araEl = document.getElementById('ara');
const telefonlarEl = document.getElementById('telefonlar');
const adetEl = document.getElementById('adet');
const sifirlaEl = document.getElementById('sifirla');

function kacir(s) {
  return String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function urlGuncelle() {
  const s = [...secili].join(',');
  const url = s ? '?s=' + encodeURIComponent(s) : location.pathname;
  history.replaceState(null, '', url);
}

function listeCiz(filtre = '') {
  const f = filtre.trim().toLocaleLowerCase('tr');
  const eslesen = stiller.filter(s => !f || (s.ad + ' ' + (s.sahip || '')).toLocaleLowerCase('tr').indexOf(f) !== -1);
  listeEl.innerHTML = eslesen.length
    ? eslesen.map(s => `<label><input type="checkbox" value="${kacir(s.kimlik)}"${secili.has(s.kimlik) ? ' checked' : ''}>
<span>${kacir(s.ad)} <small>· ${kacir(s.tur === 'ozgun' ? 'Özgün' : 'Esinlenilmiş')}</small></span></label>`).join('')
    : '<div class="sec-bos">Eşleşen stil yok.</div>';
}

function telefonlariCiz() {
  const sec = stiller.filter(s => secili.has(s.kimlik));
  telefonlarEl.innerHTML = sec.length
    ? sec.map(s => `<div class="tel-kart">
<div class="v-sarmal">${vitrinHtml(s.tema, { cihaz: 'telefon', boyut: 356 })}</div>
<div class="telefon-alt">
<a class="tel-ad" href="../stil/${kacir(s.kimlik)}/">${kacir(s.ad)}</a>
<div class="tel-meta"><span class="roz ${s.tur === 'ozgun' ? 'ozgun' : 'esinlenilmis'}">${s.tur === 'ozgun' ? 'Özgün' : 'Esinlenilmiş'}</span><button type="button" class="tel-kaldir" data-kaldir="${kacir(s.kimlik)}" title="Karşılaştırmadan çıkar" aria-label="${kacir(s.ad)} stilini çıkar">×</button></div>
</div></div>`).join('')
    : '<div class="bos">Karşılaştırmak için listeden stil seç.</div>';
  adetEl.textContent = sec.length + ' / ' + AZAMI + ' stil seçili';
}

function secimiUygula(kimlik, acik) {
  if (acik && secili.size >= AZAMI) return false;
  if (acik) secili.add(kimlik); else secili.delete(kimlik);
  return true;
}

function varsayilanaDon() {
  secili.clear();
  for (const k of VARSAYILAN.split(',')) {
    if (stiller.some(x => x.kimlik === k)) secili.add(k);
  }
}

async function baslat() {
  const yanit = await fetch('../veri.json');
  stiller = await yanit.json();
  const params = new URLSearchParams(location.search);
  const s = params.get('s');
  const ilk = (s || VARSAYILAN).split(',').map(x => x.trim()).filter(Boolean);
  for (const k of ilk) {
    if (secili.size < AZAMI && stiller.some(x => x.kimlik === k)) secili.add(k);
  }
  listeCiz();
  telefonlariCiz();

  listeEl.addEventListener('change', function (e) {
    const kutu = e.target.closest('input[type=checkbox]');
    if (!kutu) return;
    if (!secimiUygula(kutu.value, kutu.checked)) {
      kutu.checked = false;
      return;
    }
    telefonlariCiz();
    urlGuncelle();
  });

  telefonlarEl.addEventListener('click', function (e) {
    const btn = e.target.closest('[data-kaldir]');
    if (!btn) return;
    const kimlik = btn.getAttribute('data-kaldir');
    secimiUygula(kimlik, false);
    listeCiz(araEl.value);
    telefonlariCiz();
    urlGuncelle();
  });

  if (sifirlaEl) {
    sifirlaEl.addEventListener('click', function () {
      varsayilanaDon();
      listeCiz(araEl.value);
      telefonlariCiz();
      urlGuncelle();
    });
  }

  araEl.addEventListener('input', function () { listeCiz(araEl.value); });
}

baslat().catch(() => {
  telefonlarEl.innerHTML = '<div class="bos">Stiller yüklenemedi.</div>';
});
