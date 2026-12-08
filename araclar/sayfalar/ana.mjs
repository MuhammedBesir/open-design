import { kacir, sayfa, stilBilgisi, vitrinHtml, SITE_AD, REPO_URL } from './ortak.mjs';

function fontGuvenli(font) {
  return String(font || '').replace(/["'`<>{};]/g, '').trim();
}

function kartHtml(stil, bilgi) {
  const j = stil.json || {};
  const ad = j.ad || stil.kimlik;
  const tarif = j.tarif || '';
  const sahip = j.sahip || '';
  const tur = j.tur === 'esinlenilmis' ? 'esinlenilmis' : 'ozgun';
  const etiketler = Array.isArray(j.etiketler) ? j.etiketler.filter(e => typeof e === 'string') : [];
  const ara = [ad, tarif, sahip, ...etiketler].join(' ').toLocaleLowerCase('tr');
  const vitrin = vitrinHtml(bilgi.tema, { cihaz: 'telefon', boyut: 240 });
  const font = fontGuvenli(bilgi.tema.font);
  return `<a class="kart" href="stil/${stil.kimlik}/" data-tur="${tur}" data-etiket="${kacir(etiketler.join(' '))}" data-ara="${kacir(ara)}">
<div class="onizleme">${vitrin}</div>
<div class="bilgi">
<div class="ad"${font ? ` style="font-family:${kacir(font)}"` : ''}>${kacir(ad)}</div>
<div class="tanim">${kacir(tarif)}</div>
<div class="alt"><span class="roz ${tur}">${tur === 'ozgun' ? 'Özgün' : 'Esinlenilmiş'}</span><span class="sahip">${kacir(sahip)}</span>${etiketler.slice(0, 2).map(e => `<span class="etiket">${kacir(e)}</span>`).join('')}</div>
</div></a>`;
}

export function anaSayfa(stiller) {
  const kartlar = stiller.map(stil => kartHtml(stil, stilBilgisi(stil))).join('\n');
  const govde = `<div class="band"><div class="wrap">
<div class="ic"><span class="logo">T</span><h1>${SITE_AD}</h1></div>
<p>Ünlü sitelerden ve özgün projelerden toplanan tasarım tarifleri. Her stilin canlı önizlemesi, paleti ve tasarım dosyası ücretsiz.</p>
<div class="links"><a class="lk" href="${REPO_URL}">GitHub deposu</a><a class="lk duz" href="${REPO_URL}/blob/main/KATKI.md">Nasıl katkı verilir?</a></div>
</div></div>
<div class="arac"><div class="arac-kutu">
<input type="search" id="ara" placeholder="Stil, sahip ya da etiket ara…" autocomplete="off">
<div class="cipler" id="cipler">
<button class="cip on" data-filtre="">Tümü</button>
<button class="cip" data-filtre="tur:ozgun">Özgün</button>
<button class="cip" data-filtre="tur:esinlenilmis">Esinlenilmiş</button>
<button class="cip" data-filtre="etiket:açık">Açık</button>
<button class="cip" data-filtre="etiket:koyu">Koyu</button>
</div>
<div class="adet" id="adet" style="font-size:12px;color:var(--mut);margin-top:8px"></div>
</div></div>
<div class="wrap"><div class="grid" id="grid">${kartlar}</div><div class="bos" id="bos" hidden>Sonuç bulunamadı. Başka bir arama dene.</div></div>`;
  return sayfa({ baslik: SITE_AD, govde, betikler: ['ana.js'] });
}
