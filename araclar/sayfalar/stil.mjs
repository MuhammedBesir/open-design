import { kacir, sayfa, stilBilgisi, vitrinHtml, fontLink } from './ortak.mjs';

function turAdi(tur) {
  return tur === 'esinlenilmis' ? 'Esinlenilmiş' : 'Özgün';
}

function atifNotu(json) {
  if (json.tur !== 'esinlenilmis' || !json.kaynak || !json.kaynak.ad) return '';
  const ad = kacir(json.kaynak.ad);
  const bag = json.kaynak.url
    ? `<a href="${kacir(json.kaynak.url)}" rel="noopener">${ad}</a>`
    : ad;
  return `<div class="not">Bu stil ${bag} sitesinden esinlenilmiştir. ${ad} ile resmi bir bağı yoktur.</div>`;
}

function alintiNotu(json) {
  const a = json.alinti;
  if (!a || !a.ad) return '';
  const ad = kacir(a.ad);
  const bag = a.url ? `<a href="${kacir(a.url)}" rel="noopener">${ad}</a>` : ad;
  return `<div class="not" style="background:var(--bg);color:var(--mut)">${bag}${a.lisans ? ` · ${kacir(a.lisans)}` : ''} içeriğinden yararlanılmıştır.</div>`;
}

function paletHtml(palet) {
  if (!palet.length) return '';
  return `<div class="bolum"><h2>Palet</h2><p style="font-size:13px;color:var(--mut);margin-bottom:10px">Bir renge tıkla, kopyala.</p>
<div class="palet">${palet.map(r => `<button class="renk" data-kopya="${kacir(r.deger)}" title="Kopyala">
<span class="sw" style="background:${kacir(r.deger)}"></span>
<span class="ad">${kacir(r.ad)}</span><span class="deger">${kacir(r.deger)}</span></button>`).join('')}</div></div>`;
}

function typoHtml(typo) {
  if (!typo.length) return '';
  return `<div class="bolum"><h2>Tipografi</h2>${typo.map(t => {
    const pxEslesme = /^([\d.]+)px$/.exec(t.boyut || '');
    const ornekBoyut = pxEslesme && parseFloat(pxEslesme[1]) > 72 ? '72px' : t.boyut;
    const stil = [
      t.font ? `font-family:${kacir(t.font)}` : '',
      ornekBoyut ? `font-size:${kacir(ornekBoyut)}` : '',
      t.agirlik ? `font-weight:${kacir(t.agirlik)}` : '',
    ].filter(Boolean).join(';');
    return `<div class="typo-kart"><div class="ornek" style="${stil}">Aa ğüşöçıİ</div>
<div class="bilgi"><b>${kacir(t.ad)}</b>${t.font ? `<span>${kacir(t.font.split(',')[0].replace(/^["']+|["']+$/g, ''))}</span>` : ''}${t.boyut ? `<span>${kacir(t.boyut)}</span>` : ''}${t.agirlik ? `<span>${kacir(t.agirlik)}</span>` : ''}</div></div>`;
  }).join('')}</div>`;
}

function ikonHtml(dosyalar, kimlik) {
  if (!dosyalar.length) return '';
  return `<div class="bolum"><h2>İkonlar<span class="sayi">${dosyalar.length}</span></h2>
<div class="ikon-grid">${dosyalar.map(d => `<div class="ikon">
<img src="../../stiller/${kimlik}/ikonlar/${kacir(d)}" alt="${kacir(d)}" loading="lazy">
<span style="font-size:10px;color:var(--mut);word-break:break-all">${kacir(d)}</span>
<a href="../../stiller/${kimlik}/ikonlar/${kacir(d)}" download>İndir</a></div>`).join('')}</div></div>`;
}

function ekranHtml(dosyalar, kimlik) {
  if (!dosyalar.length) return '';
  const ogeler = dosyalar.map(d => {
    const yol = `../../stiller/${kimlik}/ekranlar/${kacir(d)}`;
    const uzanti = d.split('.').pop().toLowerCase();
    const ic = ['mp4', 'webm', 'mov'].includes(uzanti)
      ? `<video src="${yol}" controls preload="metadata"></video>`
      : `<img src="${yol}" alt="${kacir(d)}" loading="lazy">`;
    return `<div class="ekran">${ic}<div class="ad">${kacir(d)}</div></div>`;
  }).join('');
  return `<div class="bolum"><h2>Ekranlar<span class="sayi">${dosyalar.length}</span></h2><div class="ekran-grid">${ogeler}</div></div>`;
}

function onizlemeHtml(dosyalar, kimlik) {
  const htmlDosyalari = dosyalar.filter(d => d.toLowerCase().endsWith('.html'));
  if (!htmlDosyalari.length) return '';
  return `<div class="bolum" id="onizleme"><h2>Önizleme ekranları<span class="sayi">${htmlDosyalari.length}</span></h2>
<div class="onizleme-liste">${htmlDosyalari.map(d => `<div class="onizleme-frame">
<div class="bar"><i></i><i></i><i></i><span>${kacir(d)}</span></div>
<iframe src="../../stiller/${kimlik}/onizleme/${kacir(d)}" title="${kacir(d)}" loading="lazy"></iframe></div>`).join('')}</div></div>`;
}

export function stilSayfasi(stil, secenek = {}) {
  const j = stil.json || {};
  const ad = j.ad || stil.kimlik;
  const bilgi = secenek.bilgi || stilBilgisi(stil);
  const tema = bilgi.tema;
  const kok = '../../';
  const etiketler = Array.isArray(j.etiketler) ? j.etiketler.filter(e => typeof e === 'string') : [];

  const ekBas = fontLink(secenek.fontlar || bilgi.fontlar);
  const vitrinAlani = `<div class="bolum" id="vitrin"><h2>Maket önizleme</h2>
<div class="vitrin-alan" id="vitrin-alan" data-tema="acik">
<div class="vitrin-kutu"><span class="etiket">Telefon</span><div class="v-sarmal">${vitrinHtml(tema, { cihaz: 'telefon', boyut: 400 })}</div></div>
<div class="vitrin-kutu"><span class="etiket">Masaüstü</span><div class="v-sarmal">${vitrinHtml(tema, { cihaz: 'masaustu', boyut: 430 })}</div></div>
</div>${tema.dark ? `<div style="margin-top:12px"><div class="tema-gecis" id="tema-gecis">
<button data-t="acik" class="on">Gündüz</button><button data-t="koyu">Gece</button></div></div>` : ''}</div>`;

  const claude = `<div class="claude"><div class="yazi">Bunu Claude'a yapıştır: <code>"${kacir(ad)}" stilini bu projeye uygula</code></div>
<button class="btn kucuk" id="kopyala-soz">Kopyala</button></div>`;

  const eylemler = `<div class="bolum"><h2>Dosyalar</h2><div class="eylemler">
<button class="btn" id="kopyala-md" data-yol="${kok}stiller/${stil.kimlik}/DESIGN.md">DESIGN.md'yi kopyala</button>
<a class="btn duz" href="${kok}stiller/${stil.kimlik}/DESIGN.md" download>DESIGN.md indir</a>
<a class="btn duz" href="${kok}indir/${stil.kimlik}.zip" download>Tümünü indir (.zip)</a>
</div></div>`;

  const detay = `<div class="detay"><summary>DESIGN.md metni</summary><pre>${kacir(stil.govde || '')}</pre></div>`;

  const govde = `<div class="band"><div class="wrap">
<div class="stil-bas">
<div class="ust"><span class="roz ${j.tur === 'esinlenilmis' ? 'esinlenilmis' : 'ozgun'}">${turAdi(j.tur)}</span>
${etiketler.map(e => `<span class="etiket" style="font-size:12px;font-weight:700;color:var(--mut);border:1px solid var(--line);border-radius:999px;padding:4px 11px">${kacir(e)}</span>`).join('')}
${j.sahip ? `<span class="sahip" style="font-size:13px;color:var(--mut);font-weight:600">@${kacir(j.sahip)}</span>` : ''}</div>
<h1>${kacir(ad)}</h1>
${j.tarif ? `<p class="tanim">${kacir(j.tarif)}</p>` : ''}
<div class="atalar">${atifNotu(j)}${alintiNotu(j)}</div>
</div></div></div>
<div class="wrap">
${claude}
${vitrinAlani}
${onizlemeHtml(stil.dosyalar.onizleme, stil.kimlik)}
${paletHtml(bilgi.palet)}
${typoHtml(bilgi.typo)}
${ikonHtml(stil.dosyalar.ikonlar, stil.kimlik)}
${ekranHtml(stil.dosyalar.ekranlar, stil.kimlik)}
${eylemler}
${detay}
</div>`;

  return sayfa({
    baslik: ad,
    ekBas,
    govde,
    betikler: ['stil.js'],
    kok,
  });
}
