// Ortak vitrin: her stil için aynı telefon/masaüstü maketi.
// Hem derleme (Node) hem karşılaştırma sayfası (tarayıcı) tarafından kullanılır.
// Tema değerleri yalnızca CSS değişkenleriyle beslenir.

const TEL_W = 280;
const TEL_H = 400;
const MASA_W = 620;
const MASA_H = 430;

const KACAK = /[;{}<>"`]|url\s*\(|expression\s*\(|javascript\s*:/i;

function guvenli(deger) {
  const s = String(deger ?? '').trim();
  return s && !KACAK.test(s) ? s : null;
}

function px(deger) {
  if (typeof deger === 'number' && Number.isFinite(deger) && deger >= 0) return `${Math.round(deger)}px`;
  const s = guvenli(deger);
  return s;
}

function degiskenler(tema, onek) {
  const t = tema && typeof tema === 'object' ? tema : {};
  const alanlar = {
    bg: t.bg, card: t.card, ink: t.ink, mut: t.mut, line: t.line,
    p: t.p, onp: t.onp, hd: t.hd, hdink: t.hdink,
    r: px(t.r ?? 12), br: px(t.br ?? t.r ?? 12),
    font: t.font, hfont: t.hfont, hw: t.hw ?? 700,
    golge: t.golge ?? 'none',
    tab: t.tab ?? t.card, tabon: t.tabon ?? t.p,
  };
  let cikti = '';
  for (const [ad, deger] of Object.entries(alanlar)) {
    const s = guvenli(deger);
    if (s !== null) cikti += `--${onek}-${ad}:${s};`;
  }
  return cikti;
}

const TELEFON = `<div class="v-hd"><small>Merhaba,</small><b>Ayşe Yılmaz</b></div>
<div class="v-wal"><div class="v-l">Bakiye</div><div class="v-val">₺248,50</div><div class="v-sub">Sıradaki: <b>Yarın öğle</b> · 2 No'lu Yemekhane</div></div>
<div class="v-st">Bugünün menüsü</div>
<div class="v-g">
<div class="v-d"><div class="v-ic v-i1">◆</div><div class="v-k">Çorba</div><div class="v-n">Mercimek</div></div>
<div class="v-d"><div class="v-ic v-i2">●</div><div class="v-k">Ana yemek</div><div class="v-n">Izgara köfte</div></div>
</div>
<div class="v-row"><div class="v-ic v-i3">✓</div><div class="v-r-t"><div class="v-k">Rezervasyon</div><div class="v-n2">Bugün 12:30 · Rezerve edildi</div></div></div>
<div class="v-btn">Rezervasyon yap</div>
<div class="v-tab"><span class="v-on"><i></i>Ana</span><span><i></i>Menü</span><span><i></i>Rez.</span><span><i></i>Hesap</span></div>`;

const MASAUSTU = `<div class="v-nav"><b class="v-logo">◆ Marka</b><span class="v-links">Ürün<span class="v-ny">Fiyat</span><span class="v-ny">Blog</span></span><span class="v-btn v-btnk">Başla</span></div>
<div class="v-hero"><h5>Harika bir ürün, tek bir yerde</h5><p>Tüm ekibiniz için tasarlanmış sade ve hızlı bir deneyim.</p><div class="v-cift"><span class="v-btn">Ücretsiz dene</span><span class="v-btn v-ghost">Demo izle</span></div></div>
<div class="v-ozel">
<div class="v-f"><div class="v-ic v-i1">⚡</div><b>Hızlı</b><p>Saniyeler içinde kurulur.</p></div>
<div class="v-f"><div class="v-ic v-i2">◆</div><b>Esnek</b><p>Her boyuta uyar.</p></div>
<div class="v-f"><div class="v-ic v-i3">✓</div><b>Güvenli</b><p>Verileriniz güvende.</p></div>
</div>`;

export function vitrinHtml(tema, secenek = {}) {
  const masaustu = secenek.cihaz === 'masaustu';
  const tabanH = masaustu ? MASA_H : TEL_H;
  const tabanW = masaustu ? MASA_W : TEL_W;
  const oran = Number.isFinite(secenek.boyut) && secenek.boyut > 0 ? secenek.boyut / tabanH : 1;
  const s = Math.min(1.5, Math.max(0.15, oran));
  const genislik = Math.round(tabanW * s);
  const yukseklik = Math.round(tabanH * s);
  const sinif = masaustu ? 'v-desk' : 'v-ph';
  const icerik = masaustu ? MASAUSTU : TELEFON;
  const acik = tema && tema.dark && typeof tema.dark === 'object' ? tema.dark : null;
  const stil = `width:${genislik}px;height:${yukseklik}px;--v-s:${s.toFixed(4)};` + degiskenler(tema, 'v') + (acik ? degiskenler(acik, 'vd') : degiskenler(tema, 'vd'));
  return `<div class="v-kutu" style="${stil}"><div class="${sinif}">${icerik}</div></div>`;
}
