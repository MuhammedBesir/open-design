import { guvenliUrl } from '../lib/dogrula.mjs';
import { kacir, sayfa, stilBilgisi, vitrinHtml, fontLink } from './ortak.mjs';

function turAdi(tur) {
  return tur === 'esinlenilmis' ? 'Esinlenilmiş' : 'Özgün';
}

function atifNotu(json) {
  if (json.tur !== 'esinlenilmis' || !json.kaynak || !json.kaynak.ad) return '';
  const ad = kacir(json.kaynak.ad);
  const guvenli = guvenliUrl(json.kaynak.url);
  const bag = guvenli
    ? `<a href="${kacir(guvenli)}" rel="noopener noreferrer">${ad}</a>`
    : ad;
  return `<div class="not">Bu stil ${bag} sitesinden esinlenilmiştir. ${ad} ile resmi bir bağı yoktur.</div>`;
}

function alintiNotu(json) {
  const a = json.alinti;
  if (!a || !a.ad) return '';
  const ad = kacir(a.ad);
  const guvenli = guvenliUrl(a.url);
  const bag = guvenli
    ? `<a href="${kacir(guvenli)}" rel="noopener noreferrer">${ad}</a>`
    : ad;
  return `<div class="not alinti">${bag}${a.lisans ? ` · ${kacir(a.lisans)}` : ''} içeriğinden yararlanılmıştır.</div>`;
}

function paletHtml(palet) {
  if (!palet.length) return '';
  return `<section class="bolum" id="palet"><h2>Palet<span class="sayi">${palet.length}</span></h2><p class="bolum-alt">Bir renge tıkla, kopyala.</p>
<div class="palet">${palet.map(r => `<button type="button" class="renk" data-kopya="${kacir(r.deger)}" title="${kacir(r.ad)} (${kacir(r.deger)}) — Kopyala">
<span class="sw" style="background:${kacir(r.deger)}"></span>
<span class="ad">${kacir(r.ad)}</span><span class="deger">${kacir(r.deger)}</span></button>`).join('')}</div></section>`;
}

function typoHtml(typo) {
  if (!typo.length) return '';
  return `<section class="bolum" id="tipografi"><h2>Tipografi<span class="sayi">${typo.length}</span></h2><div class="typo-liste">${typo.map(t => {
    const pxEslesme = /^([\d.]+)px$/.exec(t.boyut || '');
    const ornekBoyut = pxEslesme && parseFloat(pxEslesme[1]) > 72 ? '72px' : t.boyut;
    const stil = [
      t.font ? `font-family:${kacir(t.font)}` : '',
      ornekBoyut ? `font-size:${kacir(ornekBoyut)}` : '',
      t.agirlik ? `font-weight:${kacir(t.agirlik)}` : '',
    ].filter(Boolean).join(';');
    return `<div class="typo-kart"><div class="ornek" style="${stil}">Aa ğüşöçıİ</div>
<div class="bilgi"><b>${kacir(t.ad)}</b>${t.font ? `<span>${kacir(t.font.split(',')[0].replace(/^["']+|["']+$/g, ''))}</span>` : ''}${t.boyut ? `<span>${kacir(t.boyut)}</span>` : ''}${t.agirlik ? `<span>${kacir(t.agirlik)}</span>` : ''}</div></div>`;
  }).join('')}</div></section>`;
}

function ikonHtml(dosyalar, kimlik) {
  if (!dosyalar.length) return '';
  const guvenliKimlik = kacir(kimlik);
  return `<section class="bolum" id="ikonlar"><h2>İkonlar<span class="sayi">${dosyalar.length}</span></h2>
<div class="ikon-grid">${dosyalar.map(d => `<div class="ikon">
<div class="ikon-kutu"><img src="../../stiller/${guvenliKimlik}/ikonlar/${kacir(d)}" alt="${kacir(d)}" loading="lazy"></div>
<span class="ad" title="${kacir(d)}">${kacir(d)}</span>
<a href="../../stiller/${guvenliKimlik}/ikonlar/${kacir(d)}" download>İndir</a></div>`).join('')}</div></section>`;
}

function ekranHtml(dosyalar, kimlik) {
  if (!dosyalar.length) return '';
  const guvenliKimlik = kacir(kimlik);
  const ogeler = dosyalar.map(d => {
    const yol = `../../stiller/${guvenliKimlik}/ekranlar/${kacir(d)}`;
    const uzanti = d.split('.').pop().toLowerCase();
    const ic = ['mp4', 'webm', 'mov'].includes(uzanti)
      ? `<video src="${yol}" controls preload="metadata"></video>`
      : `<img src="${yol}" alt="${kacir(d)}" loading="lazy">`;
    return `<div class="ekran">${ic}<div class="ad" title="${kacir(d)}">${kacir(d)}</div></div>`;
  }).join('');
  return `<section class="bolum" id="ekranlar"><h2>Ekranlar<span class="sayi">${dosyalar.length}</span></h2><div class="ekran-grid">${ogeler}</div></section>`;
}

function onizlemeHtml(dosyalar, kimlik) {
  const htmlDosyalari = dosyalar.filter(d => d.toLowerCase().endsWith('.html'));
  if (!htmlDosyalari.length) return '';
  const guvenliKimlik = kacir(kimlik);
  return `<section class="bolum" id="onizleme"><h2>Önizleme ekranları<span class="sayi">${htmlDosyalari.length}</span></h2>
<div class="onizleme-liste">${htmlDosyalari.map(d => `<div class="onizleme-frame">
<div class="bar"><i></i><i></i><i></i><span>${kacir(d)}</span></div>
<iframe src="../../stiller/${guvenliKimlik}/onizleme/${kacir(d)}" title="${kacir(d)}" loading="lazy" sandbox="allow-scripts"></iframe></div>`).join('')}</div></section>`;
}

export function stilSayfasi(stil, secenek = {}) {
  const j = stil.json || {};
  const ad = j.ad || stil.kimlik;
  const bilgi = secenek.bilgi || stilBilgisi(stil);
  const tema = bilgi.tema;
  const kok = '../../';
  const guvenliKimlik = kacir(stil.kimlik);
  const etiketler = Array.isArray(j.etiketler) ? j.etiketler.filter(e => typeof e === 'string') : [];

  const ekBas = fontLink(secenek.fontlar || bilgi.fontlar);
  const vitrinAlani = `<section class="bolum" id="vitrin">
<div class="bolum-bas"><h2>Maket önizleme</h2>${tema.dark ? `<div class="tema-gecis" id="tema-gecis">
<button type="button" data-t="acik" class="on">Gündüz</button><button type="button" data-t="koyu">Gece</button></div>` : ''}</div>
<div class="vitrin-alan" id="vitrin-alan" data-tema="acik">
<div class="vitrin-kutu vitrin-kutu-tel"><span class="etiket">Telefon</span><div class="v-sarmal">${vitrinHtml(tema, { cihaz: 'telefon', boyut: 416 })}</div></div>
<div class="vitrin-kutu vitrin-kutu-masa"><span class="etiket">Masaüstü</span><div class="v-sarmal v-sarmal-masa">${vitrinHtml(tema, { cihaz: 'masaustu' })}</div></div>
</div></section>`;

  const claude = `<div class="claude-sarmal"><div class="claude">
<div class="yazi"><span class="claude-etiket">Claude'a şunu söyle</span><code>"${kacir(ad)}" stilini bu projeye uygula</code></div>
<div class="claude-eylemler">
<button type="button" class="btn kucuk" id="kopyala-soz">Kopyala</button>
<button type="button" class="btn kucuk claude-duz js-kopyala-md" id="kopyala-md" data-yol="${kok}stiller/${guvenliKimlik}/DESIGN.md">DESIGN.md kopyala</button>
<a class="btn kucuk claude-duz" href="${kok}stiller/${guvenliKimlik}/DESIGN.md" download>DESIGN.md indir</a>
<a class="btn kucuk claude-duz" href="${kok}indir/${guvenliKimlik}.zip" download>.zip indir</a>
</div></div></div>`;

  const eylemler = `<section class="bolum" id="dosyalar"><h2>Dosyalar</h2><div class="eylemler">
<button type="button" class="btn js-kopyala-md" data-yol="${kok}stiller/${guvenliKimlik}/DESIGN.md">DESIGN.md'yi kopyala</button>
<a class="btn duz" href="${kok}stiller/${guvenliKimlik}/DESIGN.md" download>DESIGN.md indir</a>
<a class="btn duz" href="${kok}indir/${guvenliKimlik}.zip" download>Tümünü indir (.zip)</a>
<a class="btn duz" href="${kok}karsilastir/?s=${encodeURIComponent(stil.kimlik)},estu-yemekhane,airbnb,linear-app">Karşılaştırda aç →</a>
</div>
<details class="detay"><summary>DESIGN.md metni</summary><pre>${kacir(stil.govde || '')}</pre></details>
</section>`;

  const atiflar = [atifNotu(j), alintiNotu(j)].filter(Boolean).join('');
  const govde = `<section class="sayfa-ust"><div class="wrap">
<div class="stil-bas">
<div class="ust-etiketler"><span class="roz ${j.tur === 'esinlenilmis' ? 'esinlenilmis' : 'ozgun'}">${turAdi(j.tur)}</span>
${etiketler.map(e => `<span class="etiket">${kacir(e)}</span>`).join('')}
${j.sahip ? `<span class="sahip">@${kacir(j.sahip)}</span>` : ''}</div>
<h1>${kacir(ad)}</h1>
${j.tarif ? `<p class="tanim">${kacir(j.tarif)}</p>` : ''}
${atiflar ? `<div class="atalar">${atiflar}</div>` : ''}
</div></div></section>
<div class="wrap stil-govde">
${claude}
${vitrinAlani}
${onizlemeHtml(stil.dosyalar.onizleme, stil.kimlik)}
${paletHtml(bilgi.palet)}
${typoHtml(bilgi.typo)}
${ikonHtml(stil.dosyalar.ikonlar, stil.kimlik)}
${ekranHtml(stil.dosyalar.ekranlar, stil.kimlik)}
${eylemler}
</div>`;

  return sayfa({
    baslik: ad,
    ekBas,
    govde,
    betikler: ['stil.js'],
    kok,
    aktif: 'stil',
    sayilar: secenek.sayilar || {},
  });
}
