import { sayfa } from './ortak.mjs';

export function karsilastirSayfasi(secenek = {}) {
  const govde = `<section class="sayfa-ust"><div class="wrap">
<div class="stil-bas">
<div class="ust-etiketler"><span class="kurulum-etiket">YAN YANA KARŞILAŞTIR</span></div>
<h1>Stilleri karşılaştır</h1>
<p class="tanim">En fazla 6 stili aynı telefon çerçevesinde yan yana incele.</p>
</div></div></section>
<div class="wrap">
<div class="karsilastir-izgara">
<aside class="sec-list" aria-label="Stil seçici">
<div class="sec-bas"><h3>Stiller</h3><button type="button" class="sec-sifirla" id="sifirla">Varsayılan</button></div>
<input type="search" id="ara" placeholder="Stil ara…" autocomplete="off" aria-label="Stil ara">
<div class="sec-liste-ic" id="liste"></div>
<div class="adet" id="adet" aria-live="polite"></div>
</aside>
<div class="telefonlar" id="telefonlar"><div class="bos">Soldan stilleri seç.</div></div>
</div></div>`;
  return sayfa({
    baslik: 'Karşılaştır',
    govde,
    betikler: [{ src: 'karsilastir.js', tip: 'module' }],
    kok: '../',
    aktif: 'karsilastir',
    sayilar: secenek.sayilar || {},
  });
}
