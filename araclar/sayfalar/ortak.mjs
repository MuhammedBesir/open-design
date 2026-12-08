import { temaCoz, fontlar, tokenCoz, kontrast, parseColor, renkYaz } from '../lib/tema.mjs';
import { vitrinHtml } from '../../site/vitrin.js';

export const SITE_AD = 'Tasarım Stilleri';
export const REPO_URL = 'https://github.com/MuhammedBesir/tasarim-stilleri';

const KACAK_HARITA = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function kacir(deger) {
  return String(deger ?? '').replace(/[&<>"']/g, k => KACAK_HARITA[k]);
}

function sekmeRenkleri(t) {
  const tab = t.card ?? t.bg ?? '#fff';
  let tabon = t.p ?? t.ink ?? '#000';
  if ((kontrast(t.p, tab) ?? 0) < 2) {
    tabon = (kontrast(t.ink, tab) ?? 0) >= 3 ? t.ink : (t.onp ?? '#fff');
  }
  return { tab, tabon };
}

function hdinkDuzelt(tema, eslesme) {
  if (eslesme && eslesme.baslikYazi !== undefined) return;
  const c = parseColor(tema.hd);
  if (!c) return;
  const beyaz = kontrast('#ffffff', tema.hd);
  if (beyaz === null || beyaz < 3) return;
  const mx = Math.max(c.r, c.g, c.b);
  const mn = Math.min(c.r, c.g, c.b);
  const l = (mx + mn) / 510;
  const doygunluk = mx === mn ? 0 : (mx - mn) / 255 / (1 - Math.abs(2 * l - 1));
  if (doygunluk >= 0.35 && l <= 0.8) tema.hdink = '#fff';
}

export function temaHazirla(tokens, eslesme) {
  const tema = temaCoz(tokens, eslesme);
  Object.assign(tema, sekmeRenkleri(tema));
  hdinkDuzelt(tema, eslesme);
  if (tema.dark) {
    Object.assign(tema.dark, sekmeRenkleri(tema.dark));
    hdinkDuzelt(tema.dark, eslesme);
  }
  return tema;
}

function duzNesne(deger) {
  return deger !== null && typeof deger === 'object' && !Array.isArray(deger);
}

function renkListele(tokens, renkler, onEk = '') {
  const liste = [];
  for (const [ad, deger] of Object.entries(renkler || {})) {
    if (ad === 'dark' || duzNesne(deger)) continue;
    const cozulmus = tokenCoz(tokens, deger);
    const renk = parseColor(cozulmus);
    if (renk === null) continue;
    // Güvenlik: ham değer yerine kanonik renk.
    liste.push({ ad: `${onEk}${ad}`, deger: renkYaz(renk) });
  }
  return liste;
}

// Güvenlik: CSS'e gidecek değer kalıba uymuyorsa boş döner.
function guvenli(deger, kalip) {
  const s = String(deger ?? '').trim();
  return kalip.test(s) ? s : '';
}

export function stilBilgisi(stil) {
  const json = stil.json || {};
  const tema = temaHazirla(stil.tokens, json.vitrin);
  const darkRenkler = duzNesne(stil.tokens?.colors?.dark) ? stil.tokens.colors.dark : null;
  const palet = [
    ...renkListele(stil.tokens, stil.tokens?.colors),
    ...renkListele(stil.tokens, darkRenkler, 'dark.'),
  ];
  const typo = [];
  const typoKayit = duzNesne(stil.tokens?.typography) ? stil.tokens.typography : {};
  for (const [ad, kayit] of Object.entries(typoKayit)) {
    if (!duzNesne(kayit)) continue;
    typo.push({
      ad,
      font: guvenli(tokenCoz(stil.tokens, kayit.fontFamily ?? kayit.font_family ?? ''), /^[\p{L}\p{N} ,'"._-]+$/u),
      boyut: guvenli(tokenCoz(stil.tokens, kayit.fontSize ?? kayit.font_size ?? ''), /^\d+(\.\d+)?(px|rem|em)?$/),
      agirlik: guvenli(tokenCoz(stil.tokens, kayit.fontWeight ?? kayit.font_weight ?? ''), /^\d{1,4}$|^(normal|bold)$/),
    });
    if (typo.length >= 14) break;
  }
  return {
    tema,
    fontlar: fontlar(stil.tokens),
    palet,
    typo,
    govde: stil.govde || '',
  };
}

export function fontLink(fontlarListe) {
  const aileler = [...new Set((fontlarListe || []).map(f => String(f).trim().replace(/^['"]+|['"]+$/g, '')).filter(Boolean))].slice(0, 8);
  if (!aileler.length) return '';
  const sorgu = aileler.map(a => `family=${encodeURIComponent(a)}:wght@400;500;600;700;800`).join('&');
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?${sorgu}&display=swap" rel="stylesheet">`;
}

const SITE_FONT_LINK = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">';

const IKON_KARE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
const IKON_YILDIZ = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.4 5.4 5.9.7-4.4 4 1.2 5.9L12 16l-5.1 3 1.2-5.9-4.4-4 5.9-.7Z"/></svg>';
const IKON_KATMAN = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>';
const IKON_KIYAS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg>';
const IKON_ARTI = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>';
const IKON_GH = '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
const IKON_TERMINAL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 17 6-6-6-6M12 19h8"/></svg>';
const IKON_MASA = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>';
const IKON_TEL = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 18h4"/></svg>';

function sayiMetni(deger) {
  return Number.isFinite(deger) ? `<span class="yan-sayi">${deger}</span>` : '';
}

function yanMenuHtml(kok, aktif, sayilar = {}) {
  const anaBag = kok || './';
  const tumHref = anaBag;
  const ozgunHref = `${anaBag}?filtre=tur:ozgun#galeri`;
  const esinHref = `${anaBag}?filtre=tur:esinlenilmis#galeri`;
  const kiyasHref = `${kok}karsilastir/`;
  const skillHref = `${anaBag}#claude-kurulum`;

  return `<aside class="yan" id="yan-menu" aria-label="Kenar çubuğu">
<div class="yan-ust">
<a class="marka" href="${anaBag}" aria-label="${SITE_AD} ana sayfa"><span class="marka-nokta" aria-hidden="true"></span><span class="marka-ince">tasarım</span><span class="marka-kalin">stilleri</span></a>
<button type="button" class="yan-kapat" id="yan-kapat" aria-label="Menüyü kapat">×</button>
</div>
<nav class="yan-nav">
<div class="yan-grup">
<div class="yan-baslik">KEŞFET</div>
<a href="${tumHref}" class="yan-bag${aktif === 'ana' ? ' on' : ''}" data-yan-filtre=""><span class="yan-sol">${IKON_KARE}<span>Tüm stiller</span></span>${sayiMetni(sayilar.toplam)}</a>
<a href="${ozgunHref}" class="yan-bag" data-yan-filtre="tur:ozgun"><span class="yan-sol">${IKON_YILDIZ}<span>Özgün</span></span>${sayiMetni(sayilar.ozgun)}</a>
<a href="${esinHref}" class="yan-bag" data-yan-filtre="tur:esinlenilmis"><span class="yan-sol">${IKON_KATMAN}<span>Esinlenilmiş</span></span>${sayiMetni(sayilar.esinlenilmis)}</a>
<a href="${kiyasHref}" class="yan-bag${aktif === 'karsilastir' ? ' on' : ''}"><span class="yan-sol">${IKON_KIYAS}<span>Karşılaştır</span></span></a>
</div>
<div class="yan-grup">
<div class="yan-baslik">KATKI</div>
<a href="${REPO_URL}/blob/main/KATKI.md" class="yan-bag" rel="noopener noreferrer"><span class="yan-sol">${IKON_ARTI}<span>Stil ekle</span></span></a>
<a href="${REPO_URL}" class="yan-bag" rel="noopener noreferrer"><span class="yan-sol">${IKON_GH}<span>GitHub deposu</span></span></a>
</div>
<div class="yan-grup">
<div class="yan-baslik">CLAUDE</div>
<a href="${skillHref}" class="yan-bag" id="yan-skill-bag"><span class="yan-sol">${IKON_TERMINAL}<span>Skill'i kur</span></span></a>
</div>
</nav>
</aside>
<div class="yan-perde" id="yan-perde" hidden></div>`;
}

function ustCubukHtml(kok, aktif, baslik) {
  const anaBag = kok || './';
  const orta = aktif === 'ana'
    ? `<div class="ust-sekmeler" id="gorunum-gecis" role="group" aria-label="Önizleme boyutu">
<button type="button" class="ust-sekme on" data-gorunum="masaustu" aria-pressed="true">${IKON_MASA}<span>Masaüstü</span></button>
<button type="button" class="ust-sekme" data-gorunum="telefon" aria-pressed="false">${IKON_TEL}<span>Telefon</span></button>
</div>`
    : `<div class="ust-iz">
<a href="${anaBag}" class="ust-geri">← Tüm stiller</a>
<span class="ust-ayrac" aria-hidden="true">/</span>
<span class="ust-sayfa">${kacir(baslik)}</span>
</div>`;

  return `<header class="ust${aktif === 'ana' ? ' ust-ana' : ''}">
<div class="ust-sol">
<button type="button" class="menu-dugme" id="menu-dugme" aria-label="Menüyü aç" aria-expanded="false" aria-controls="yan-menu">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
</button>
<a class="marka marka-mobil" href="${anaBag}"><span class="marka-nokta" aria-hidden="true"></span><span class="marka-ince">tasarım</span><span class="marka-kalin">stilleri</span></a>
</div>
<div class="ust-orta">${orta}</div>
<div class="ust-sag">
<a href="${REPO_URL}" rel="noopener noreferrer" class="ust-gh">${IKON_GH}<span>GitHub</span></a>
</div>
</header>`;
}

const KABUK_BETIK = `<script>(function(){
var d=document.getElementById('menu-dugme'),m=document.getElementById('yan-menu'),k=document.getElementById('yan-kapat'),p=document.getElementById('yan-perde');
if(!d||!m)return;
function ac(durum){
  document.body.classList.toggle('yan-acik',durum);
  d.setAttribute('aria-expanded',durum?'true':'false');
  if(p)p.hidden=!durum;
}
d.addEventListener('click',function(){ac(!document.body.classList.contains('yan-acik'));});
if(k)k.addEventListener('click',function(){ac(false);});
if(p)p.addEventListener('click',function(){ac(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')ac(false);});
m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(window.innerWidth<960)ac(false);});});
})();</script>`;

export function sayfa({ baslik, ekBas = '', govde, betikler = [], kok = '', aktif = '', sayilar = {}, govdeSinif = '' }) {
  const sinif = govdeSinif ? ` class="${kacir(govdeSinif)}"` : '';
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${baslik === SITE_AD ? SITE_AD : `${kacir(baslik)} — ${SITE_AD}`}</title>
<link rel="icon" href="${kok}favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="${kok}favicon.ico" sizes="32x32">
${SITE_FONT_LINK}
<link rel="stylesheet" href="${kok}site.css">
<link rel="stylesheet" href="${kok}vitrin.css">
${ekBas}</head><body${sinif}>
<div class="kabuk">
${yanMenuHtml(kok, aktif, sayilar)}
<div class="ana-sutun">
${ustCubukHtml(kok, aktif, baslik)}
<main class="icerik">${govde}</main>
<footer class="dip"><div class="wrap"><div class="dip-sol"><b>${SITE_AD}</b><span>Açık kaynak · MIT</span></div><div class="dip-sag">Esin: <a href="https://github.com/VoltAgent/awesome-design-md" rel="noopener noreferrer">awesome-design-md</a> · <a href="https://github.com/google-labs-code/design.md" rel="noopener noreferrer">Google DESIGN.md</a></div></div></footer>
</div>
</div>
${KABUK_BETIK}
${betikler.map(b => {
  if (typeof b === 'string') return `<script src="${kok}${b}"></script>`;
  const tip = b.tip === 'module' ? ' type="module"' : '';
  return `<script${tip} src="${kok}${b.src}"></script>`;
}).join('\n')}
</body></html>\n`;
}

export { vitrinHtml };
