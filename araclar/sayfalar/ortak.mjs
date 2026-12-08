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

export function sayfa({ baslik, ekBas = '', govde, betikler = [], kok = '' }) {
  return `<!doctype html><html lang="tr"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${kacir(baslik)} — ${SITE_AD}</title>
<link rel="icon" href="${kok}favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="${kok}favicon.ico" sizes="32x32">
<link rel="stylesheet" href="${kok}site.css">
<link rel="stylesheet" href="${kok}vitrin.css">
${ekBas}</head><body>
${govde}
<footer class="dip"><div class="wrap"><span><b>${SITE_AD}</b> · açık kaynak · MIT</span><span>Esin: <a href="https://github.com/VoltAgent/awesome-design-md">awesome-design-md</a> · <a href="https://github.com/google-labs-code/design.md">Google DESIGN.md</a></span></div></footer>
${betikler.map(b => {
  if (typeof b === 'string') return `<script src="${kok}${b}"></script>`;
  const tip = b.tip === 'module' ? ' type="module"' : '';
  return `<script${tip} src="${kok}${b.src}"></script>`;
}).join('\n')}
</body></html>\n`;
}

export { vitrinHtml };
