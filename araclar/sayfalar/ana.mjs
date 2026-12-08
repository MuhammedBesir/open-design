import { kacir, sayfa, stilBilgisi, vitrinHtml, SITE_AD } from './ortak.mjs';

const KURULUM_KOMUTU = 'git clone https://github.com/MuhammedBesir/tasarim-stilleri ~/.tasarim-stilleri && mkdir -p ~/.claude/skills && ln -s ~/.tasarim-stilleri/skill/stil ~/.claude/skills/stil';

function kartHtml(stil, bilgi) {
  const j = stil.json || {};
  const ad = j.ad || stil.kimlik;
  const tarif = j.tarif || '';
  const sahip = j.sahip || '';
  const ozgun = j.tur !== 'esinlenilmis';
  const tur = ozgun ? 'ozgun' : 'esinlenilmis';
  const etiketler = Array.isArray(j.etiketler) ? j.etiketler.filter(e => typeof e === 'string') : [];
  const paletMetin = (bilgi.palet || []).slice(0, 5).map(p => p.deger);
  const ara = [ad, tarif, sahip, ...etiketler, ...paletMetin].join(' ').toLocaleLowerCase('tr');

  const masaVitrin = vitrinHtml(bilgi.tema, { cihaz: 'masaustu' });
  const telVitrin = vitrinHtml(bilgi.tema, { cihaz: 'telefon', boyut: 196 });

  const etiketSatiri = ozgun
    ? `<span class="kart-rozet">Özgün</span><span class="kart-ad">${kacir(ad)}</span><span class="kart-ok" aria-hidden="true">→</span>`
    : `<span class="kart-ad">${kacir(ad)}</span><span class="kart-tur">Esinlenilmiş</span><span class="kart-ok" aria-hidden="true">→</span>`;

  return `<a class="kart${ozgun ? ' kart-ozgun' : ''}" href="stil/${kacir(stil.kimlik)}/" data-tur="${tur}" data-etiket="${kacir(etiketler.join(' '))}" data-ara="${kacir(ara)}">
<div class="kart-onizleme">
<div class="onizleme-masa"><div class="masa-sahne">${masaVitrin}</div></div>
<div class="onizleme-tel"><div class="tel-sahne">${telVitrin}</div></div>
</div>
<div class="kart-alt">${etiketSatiri}</div>
</a>`;
}

export function anaSayfa(stiller) {
  const sirali = [...stiller].sort((a, b) => {
    const tA = a.json?.tur !== 'esinlenilmis' ? 0 : 1;
    const tB = b.json?.tur !== 'esinlenilmis' ? 0 : 1;
    return tA - tB;
  });

  const bilgiler = sirali.map(stil => stilBilgisi(stil));
  const kartlar = sirali.map((stil, i) => kartHtml(stil, bilgiler[i])).join('\n');

  let ozgunSayisi = 0;
  let esinSayisi = 0;
  let acikSayisi = 0;
  let koyuSayisi = 0;

  for (const stil of sirali) {
    const j = stil.json || {};
    const etiketler = Array.isArray(j.etiketler) ? j.etiketler : [];
    if (j.tur === 'esinlenilmis') esinSayisi += 1;
    else ozgunSayisi += 1;
    if (etiketler.includes('açık')) acikSayisi += 1;
    if (etiketler.includes('koyu')) koyuSayisi += 1;
  }

  const sayilar = {
    toplam: sirali.length,
    ozgun: ozgunSayisi,
    esinlenilmis: esinSayisi,
  };

  const govde = `<section class="hero-bolum">
<div class="hero-arka" aria-hidden="true"></div>
<div class="wrap hero-ic">
<h1>TASARIM STİLLERİ, <span class="vurgulu">ÜCRETSİZ</span> VE AÇIK KAYNAK.</h1>
<p class="hero-alt">${sirali.length} tasarım sistemi ve stil rehberi tek koleksiyonda. Canlı önizleme, renk paleti ve DESIGN.md dosyası ücretsiz.</p>
<form class="istek-kutu" id="ara-form" role="search">
<div class="istek-ust">
<input type="search" id="ara" placeholder="Stil, renk ya da etiket ara…" autocomplete="off" aria-label="Stil ara">
</div>
<div class="istek-alt">
<div class="istek-sol">
<span class="istek-rozet">DESIGN.md</span>
<span class="istek-meta">${sirali.length} stil · MIT</span>
<button type="button" class="ara-sil" id="ara-sil" hidden aria-label="Aramayı temizle">Temizle ×</button>
</div>
<div class="istek-sag">
<kbd class="ara-kisayol" aria-hidden="true">/</kbd>
<button type="submit" class="btn-ara">Ara <span aria-hidden="true">→</span></button>
</div>
</div>
</form>
<div class="ai-satir">
<div class="ai-sol">
<span class="ai-ikon" aria-hidden="true">✦</span>
<span class="ai-etiket">Claude ile kullan</span>
<code class="ai-kod">"Airbnb stilini bu projeye uygula"</code>
</div>
<a href="#claude-kurulum" class="ai-bag">Skill'i kur →</a>
</div>
</div>
</section>

<section class="vitrin-bolum" id="galeri" aria-labelledby="vitrin-baslik">
<div class="wrap">
<div class="vitrin-bas">
<h2 id="vitrin-baslik">Bir stil seç, projene uygula</h2>
<ul class="ozellikler">
<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg><span><b>Canlı</b> önizleme</span></li>
<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg><span><b>Karşılaştır</b> yan yana</span></li>
<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 17 6-6-6-6M12 19h8"/></svg><span><b>Claude</b> ile uygula</span></li>
</ul>
</div>

<div class="sekme-cubuk">
<div class="sekmeler" id="cipler" role="tablist" aria-label="Stil kategorileri">
<button type="button" class="sekme on" data-filtre="" role="tab" aria-selected="true">Tümü <span class="sekme-n">${sirali.length}</span></button>
<button type="button" class="sekme" data-filtre="tur:ozgun" role="tab" aria-selected="false">Özgün <span class="sekme-n">${ozgunSayisi}</span></button>
<button type="button" class="sekme" data-filtre="tur:esinlenilmis" role="tab" aria-selected="false">Esinlenilmiş <span class="sekme-n">${esinSayisi}</span></button>
<button type="button" class="sekme" data-filtre="etiket:açık" role="tab" aria-selected="false">Açık <span class="sekme-n">${acikSayisi}</span></button>
<button type="button" class="sekme" data-filtre="etiket:koyu" role="tab" aria-selected="false">Koyu <span class="sekme-n">${koyuSayisi}</span></button>
</div>
<div class="sekme-sag">
<span class="adet" id="adet" aria-live="polite"></span>
<a class="kiyas-bag" href="karsilastir/">Karşılaştır →</a>
</div>
</div>

<div class="grid" id="grid">${kartlar}</div>
<div class="bos" id="bos" hidden>Sonuç bulunamadı. Başka bir arama ya da kategori dene.</div>
</div>
</section>

<section class="kurulum-bolum" id="claude-kurulum" aria-labelledby="kurulum-baslik">
<div class="wrap">
<div class="kurulum-kart">
<div class="kurulum-ust">
<div>
<span class="kurulum-etiket">CLAUDE CODE SKILL</span>
<h2 id="kurulum-baslik">Tek komutla kur, doğrudan projene uygula</h2>
<p>Skill'i bir kez kurduktan sonra Claude Code içinde beğendiğin herhangi bir stili adını söyleyerek uygulamaya başlayabilirsin.</p>
</div>
<a class="btn-duz" href="karsilastir/">Stilleri karşılaştır →</a>
</div>
<div class="komut-kutu">
<code id="kurulum-komut">${kacir(KURULUM_KOMUTU)}</code>
<button type="button" class="btn kucuk" id="kopyala-kurulum">Kopyala</button>
</div>
<div class="ornek-istemler">
<span>Örnek:</span>
<code>"Airbnb stilini bu projeye uygula"</code>
<code>"ESTÜ Yemekhane stilini bu projeye uygula"</code>
<code>"Bu projeden stil çıkar ve gönder"</code>
</div>
</div>
</div>
</section>`;

  return sayfa({
    baslik: SITE_AD,
    govde,
    betikler: ['ana.js'],
    aktif: 'ana',
    sayilar,
    govdeSinif: 'gorunum-masaustu',
  });
}
