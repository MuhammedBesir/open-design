import { kacir, sayfa } from './ortak.mjs';

const VARSAYILAN = 'estu-yemekhane,airbnb,notion,linear-app';

export function karsilastirSayfasi() {
  const govde = `<div class="wrap">
<div class="stil-bas"><h1>Karşılaştır</h1>
<p class="tanim">Stilleri yan yana gör. En fazla 6 stil aynı anda seçebilirsin.</p></div>
<div class="karsilastir-izgara">
<div class="sec-list"><h3>Stiller</h3>
<input type="search" id="ara" placeholder="Stil ara…" autocomplete="off">
<div id="liste"></div>
<div class="adet" id="adet"></div></div>
<div class="telefonlar" id="telefonlar"><div class="bos">Soldan stilleri seç.</div></div>
</div></div>`;
  return sayfa({
    baslik: 'Karşılaştır',
    govde,
    betikler: [{ src: 'karsilastir.js', tip: 'module' }],
    kok: '../',
  });
}
