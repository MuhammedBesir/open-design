import { vitrinHtml } from '../vitrin.js';

const VARSAYILAN = 'estu-yemekhane,airbnb,notion,linear-app';
const AZAMI = 6;

let stiller = [];
const secili = new Set();

const listeEl = document.getElementById('liste');
const araEl = document.getElementById('ara');
const telefonlarEl = document.getElementById('telefonlar');
const adetEl = document.getElementById('adet');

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
  listeEl.innerHTML = stiller
    .filter(s => !f || (s.ad + ' ' + (s.sahip || '')).toLocaleLowerCase('tr').indexOf(f) !== -1)
    .map(s => `<label><input type="checkbox" value="${kacir(s.kimlik)}"${secili.has(s.kimlik) ? ' checked' : ''}>
<span>${kacir(s.ad)} <small style="color:var(--mut)">· ${kacir(s.tur === 'ozgun' ? 'Özgün' : 'Esinlenilmiş')}</small></span></label>`)
    .join('');
}

function telefonlariCiz() {
  const sec = stiller.filter(s => secili.has(s.kimlik));
  telefonlarEl.innerHTML = sec.length
    ? sec.map(s => `<div><div class="v-sarmal">${vitrinHtml(s.tema, { cihaz: 'telefon', boyut: 400 })}</div>
<div class="telefon-alt">${kacir(s.ad)}</div></div>`).join('')
    : '<div class="bos">Soldan stilleri seç.</div>';
  adetEl.textContent = sec.length + ' / ' + AZAMI + ' stil seçili';
}

function secimiUygula(kimlik, acik) {
  if (acik && secili.size >= AZAMI) return false;
  if (acik) secili.add(kimlik); else secili.delete(kimlik);
  return true;
}

async function baslat() {
  const yanit = await fetch('../veri.json');
  stiller = await yanit.json();
  const params = new URLSearchParams(location.search);
  const s = params.get('s');
  const ilk = (s || VARSAYILAN).split(',').map(x => x.trim()).filter(Boolean);
  for (const k of ilk) {
    if (stiller.some(x => x.kimlik === k)) secili.add(k);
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
  araEl.addEventListener('input', function () { listeCiz(araEl.value); });
}

baslat().catch(() => {
  telefonlarEl.innerHTML = '<div class="bos">Stiller yüklenemedi.</div>';
});
