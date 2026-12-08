const AZAMI_DERINLIK = 10;

function nesneMi(deger) {
  return deger !== null && typeof deger === 'object' && !Array.isArray(deger);
}

function yolGetir(kok, yol) {
  let deger = kok;
  for (const parca of String(yol).split('.')) {
    if (!nesneMi(deger) && !Array.isArray(deger)) return undefined;
    if (!Object.prototype.hasOwnProperty.call(deger, parca)) return undefined;
    deger = deger[parca];
  }
  return deger;
}

function metneCevir(deger) {
  if (deger === null || deger === undefined) return '';
  if (typeof deger === 'object') return JSON.stringify(deger);
  return String(deger);
}

function cozDeger(tokens, deger, derinlik) {
  if (typeof deger !== 'string') return deger;
  if (derinlik >= AZAMI_DERINLIK) return deger;
  return deger.replace(/\{([^{}]+)\}/g, (eslesme, yol) => {
    const cozulen = yolGetir(tokens, yol.trim());
    if (cozulen === undefined) return eslesme;
    const icCozum = cozDeger(tokens, cozulen, derinlik + 1);
    return metneCevir(icCozum);
  });
}

export function tokenCoz(tokens, deger) {
  return metneCevir(cozDeger(tokens || {}, deger, 0));
}

const RENK_ADLARI = {
  black: '#000000', silver: '#c0c0c0', gray: '#808080', grey: '#808080', white: '#ffffff',
  maroon: '#800000', red: '#ff0000', purple: '#800080', fuchsia: '#ff00ff', magenta: '#ff00ff',
  green: '#008000', lime: '#00ff00', olive: '#808000', yellow: '#ffff00', navy: '#000080',
  blue: '#0000ff', teal: '#008080', aqua: '#00ffff', cyan: '#00ffff', orange: '#ffa500',
  pink: '#ffc0cb', brown: '#a52a2a', transparent: 'rgba(0, 0, 0, 0)',
};

function sayiCoz(parca) {
  const temiz = parca.trim();
  const yuzde = temiz.endsWith('%');
  const sayi = parseFloat(yuzde ? temiz.slice(0, -1) : temiz);
  if (!Number.isFinite(sayi)) return null;
  return { sayi, yuzde };
}

function sinirlariBic(c) {
  return {
    r: Math.max(0, Math.min(255, Math.round(c.r))),
    g: Math.max(0, Math.min(255, Math.round(c.g))),
    b: Math.max(0, Math.min(255, Math.round(c.b))),
    a: Math.max(0, Math.min(1, c.a ?? 1)),
  };
}

function alfaCoz(parca) {
  if (parca === undefined || parca === '') return 1;
  const sonuc = sayiCoz(parca);
  if (!sonuc) return 1;
  return sonuc.yuzde ? sonuc.sayi / 100 : sonuc.sayi;
}

function hslCevir(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const k = n => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}

function islevselRenkCoz(metin) {
  const eslesme = /^(rgba?|hsla?)\((.*)\)$/i.exec(metin);
  if (!eslesme) return null;
  const hslMi = eslesme[1].toLowerCase().startsWith('hsl');
  let govde = eslesme[2].trim();
  let alfa = 1;
  if (govde.includes('/')) {
    const parcalar = govde.split('/');
    alfa = alfaCoz(parcalar.pop());
    govde = parcalar.join('/').trim();
  }
  let parcalar = govde.includes(',') ? govde.split(',').map(p => p.trim()) : govde.split(/\s+/).filter(Boolean);
  if (parcalar.length === 4 && govde.includes(',')) {
    alfa = alfaCoz(parcalar.pop());
  } else if (parcalar.length === 4 && !hslMi && !govde.includes('/')) {
    alfa = alfaCoz(parcalar.pop());
  }
  if (parcalar.length !== 3) return null;
  if (hslMi) {
    const h = parseFloat(parcalar[0]);
    const s = sayiCoz(parcalar[1]);
    const l = sayiCoz(parcalar[2]);
    if (!Number.isFinite(h) || !s || !l) return null;
    return sinirlariBic({ ...hslCevir(h, s.sayi, l.sayi), a: alfa });
  }
  const kanal = parcalar.map(parca => {
    const sonuc = sayiCoz(parca);
    if (!sonuc) return null;
    return sonuc.yuzde ? sonuc.sayi * 255 / 100 : sonuc.sayi;
  });
  if (kanal.some(k => k === null)) return null;
  return sinirlariBic({ r: kanal[0], g: kanal[1], b: kanal[2], a: alfa });
}

export function parseColor(girdi) {
  const metin = String(girdi || '').trim().toLowerCase();
  if (!metin || metin.includes('{') || metin.includes('}')) return null;
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(metin);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map(c => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }
  const islev = islevselRenkCoz(metin);
  if (islev) return islev;
  if (RENK_ADLARI[metin]) return parseColor(RENK_ADLARI[metin]);
  return null;
}

function parlaklik(renk) {
  const c = nesneMi(renk) && 'r' in renk ? renk : parseColor(renk);
  if (!c) return null;
  const kanallar = [c.r, c.g, c.b].map(v => {
    const oran = v / 255;
    return oran <= 0.04045 ? oran / 12.92 : ((oran + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * kanallar[0] + 0.7152 * kanallar[1] + 0.0722 * kanallar[2];
}

export function kontrast(renk1, renk2) {
  const c1 = parseColor(renk1);
  const c2 = parseColor(renk2);
  if (!c1 || !c2 || c1.a === 0 || c2.a === 0) return null;
  const l1 = parlaklik(c1);
  const l2 = parlaklik(c2);
  if (l1 === null || l2 === null) return null;
  const acik = Math.max(l1, l2);
  const koyu = Math.min(l1, l2);
  return (acik + 0.05) / (koyu + 0.05);
}

function koyuMu(renk) {
  const l = parlaklik(renk);
  return l !== null && l < 0.5;
}

function iyiMetin(renk) {
  const beyaz = kontrast(renk, '#ffffff');
  const siyah = kontrast(renk, '#111111');
  if (beyaz === null || siyah === null) return '#111';
  return beyaz >= siyah ? '#fff' : '#111';
}

function ayniRenk(a, b) {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (ca && cb) return ca.r === cb.r && ca.g === cb.g && ca.b === cb.b;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

function rgbToHsl(c) {
  const r = c.r / 255, g = c.g / 255, b = c.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  const d = max - min;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { h: (h + 360) % 360, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }) {
  h = ((h % 360) + 360) % 360 / 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const k = n => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

function hexYap(c) {
  return `#${[c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

// Güvenlik: ham girdi yerine ayrıştırılmış sayılardan yeniden yazılan, kanonik renk döner.
export function renkYaz(c) {
  const k = v => Math.min(255, Math.max(0, Math.round(Number(v) || 0)));
  const a = Math.min(1, Math.max(0, Number.isFinite(Number(c.a)) ? Number(c.a) : 1));
  if (a >= 1) return hexYap({ r: k(c.r), g: k(c.g), b: k(c.b) });
  return `rgba(${k(c.r)}, ${k(c.g)}, ${k(c.b)}, ${Math.round(a * 1000) / 1000})`;
}

function aciklastir(renk, oran = 4) {
  const c = parseColor(renk);
  if (!c) return renk;
  const hsl = rgbToHsl(c);
  hsl.l = Math.min(100, hsl.l + oran);
  return hexYap(hslToRgb(hsl));
}

function adayBul(tokens, adlar) {
  for (const ad of adlar) {
    const ham = yolGetir(tokens, ad);
    if (ham === undefined || ham === null) continue;
    const cozulen = tokenCoz(tokens, ham).trim();
    if (!cozulen || cozulen.includes('{') || cozulen.includes('}')) continue;
    // Güvenlik: yalnızca ayrıştırılabilen renkler CSS'e gider (CSS enjeksiyonunu önler).
    const renk = parseColor(cozulen);
    if (!renk || renk.a === 0) continue;
    return renkYaz(renk);
  }
  return undefined;
}

function vitrinRenk(tokens, ad) {
  if (typeof ad !== 'string' || !ad.trim()) return undefined;
  const temiz = ad.trim();
  const dogrudan = parseColor(temiz);
  if (dogrudan) return renkYaz(dogrudan);
  const adaylar = temiz.includes('.') ? [temiz] : [`colors.${temiz}`, temiz];
  for (const yol of adaylar) {
    const ham = yolGetir(tokens, yol);
    if (ham === undefined || ham === null) continue;
    const cozulen = tokenCoz(tokens, ham).trim();
    const renk = cozulen ? parseColor(cozulen) : null;
    if (renk) return renkYaz(renk);
  }
  return undefined;
}

function pxCoz(metin) {
  const eslesme = /^(-?\d+(?:\.\d+)?)(px|rem|em)?$/.exec(String(metin).trim().toLowerCase());
  if (!eslesme) return null;
  const sayi = parseFloat(eslesme[1]);
  if (!Number.isFinite(sayi) || sayi < 0) return null;
  const birim = eslesme[2] || 'px';
  return birim === 'px' ? sayi : sayi * 16;
}

function pxAdayBul(tokens, adlar) {
  for (const ad of adlar) {
    const ham = yolGetir(tokens, ad);
    if (ham === undefined || ham === null) continue;
    const px = pxCoz(tokenCoz(tokens, ham));
    if (px !== null) return px;
  }
  return undefined;
}

function typoKayitlari(tokens) {
  return nesneMi(tokens?.typography) ? tokens.typography : {};
}

function typoAilesi(tokens, kayit) {
  if (kayit === undefined || kayit === null) return undefined;
  let aile = typeof kayit === 'string' ? kayit : kayit.fontFamily ?? kayit.font_family ?? kayit.family;
  if (typeof aile !== 'string' || !aile.trim()) return undefined;
  aile = tokenCoz(tokens, aile).trim();
  // Güvenlik: yalnızca harf, rakam, boşluk, tırnak, virgül, tire, nokta ve alt çizgi kabul edilir.
  if (!aile || !/^[\p{L}\p{N} ,'"._-]+$/u.test(aile)) return undefined;
  return aile;
}

function fontDuzelt(aile) {
  if (!aile) return 'system-ui, sans-serif';
  if (/(?:^|,)\s*(?:system-ui|sans-serif|serif|monospace|cursive|fantasy)\b/.test(aile)) return aile;
  return `${aile}, system-ui, sans-serif`;
}

function govdeFont(tokens) {
  const typo = typoKayitlari(tokens);
  const oncelik = ['body', 'body-md', 'body-sm', 'body-lg', 'text', 'text-md', 'text-base'];
  const adaylar = [
    ...oncelik.filter(k => Object.prototype.hasOwnProperty.call(typo, k)),
    ...Object.keys(typo).filter(k => /body|text/i.test(k) && !oncelik.includes(k)),
    ...Object.keys(typo),
  ];
  for (const anahtar of new Set(adaylar)) {
    const aile = typoAilesi(tokens, typo[anahtar]);
    if (aile) return fontDuzelt(aile);
  }
  return 'system-ui, sans-serif';
}

function baslikFont(tokens) {
  const typo = typoKayitlari(tokens);
  for (const [anahtar, kayit] of Object.entries(typo)) {
    if (/display|headline|h1|title/i.test(anahtar)) {
      const aile = typoAilesi(tokens, kayit);
      if (aile) return { aile: fontDuzelt(aile), kayit };
    }
  }
  return null;
}

function fontWeightCoz(deger) {
  if (typeof deger === 'number' && Number.isFinite(deger)) return Math.min(1000, Math.max(1, deger));
  if (typeof deger === 'string') {
    const sayi = parseFloat(deger);
    if (Number.isFinite(sayi)) return Math.min(1000, Math.max(1, sayi));
    if (deger.toLowerCase() === 'bold') return 700;
  }
  return 700;
}

function temaCozIc(tokens, eslesme, icIce) {
  tokens = nesneMi(tokens) ? tokens : {};
  const es = nesneMi(eslesme) ? eslesme : {};
  const renk = nesneMi(tokens.colors) ? tokens.colors : {};

  let bg = adayBul(tokens, ['colors.background', 'colors.canvas', 'colors.surface', 'colors.neutral', 'colors.canvas-soft']) || '#ffffff';
  if (!parseColor(bg)) bg = '#ffffff';
  const koyu = koyuMu(bg);

  let card = adayBul(tokens, ['colors.surface-card', 'colors.surface-container-lowest', 'colors.surface', 'colors.card', 'colors.canvas']) ?? bg;
  if (!parseColor(card)) card = bg;
  if (ayniRenk(card, bg)) card = koyu ? aciklastir(bg) : '#ffffff';

  let ink = adayBul(tokens, ['colors.on-background', 'colors.on-surface', 'colors.ink', 'colors.text', 'colors.body', 'colors.primary-text'])
    ?? (koyu ? '#f5f5f5' : '#111');
  const inkKontrast = kontrast(ink, bg);
  if (inkKontrast === null || inkKontrast < 3) ink = koyu ? '#f5f5f5' : '#111';

  const mut = adayBul(tokens, ['colors.muted', 'colors.ink-muted', 'colors.ink-subtle', 'colors.on-surface-variant', 'colors.secondary'])
    ?? `color-mix(in srgb, ${ink} 65%, transparent)`;
  const line = adayBul(tokens, ['colors.hairline', 'colors.outline-variant', 'colors.border', 'colors.line', 'colors.outline'])
    ?? `color-mix(in srgb, ${ink} 12%, ${bg})`;

  let p = adayBul(tokens, ['components.button-primary.backgroundColor', 'colors.primary', 'colors.accent', 'colors.brand', 'colors.tertiary']) ?? ink;
  const pRenk = parseColor(p);
  if (!pRenk || pRenk.a === 0) p = ink;

  let onp = adayBul(tokens, ['components.button-primary.textColor', 'colors.on-primary']) ?? '#fff';
  const onpKontrast = kontrast(onp, p);
  if (onpKontrast === null || onpKontrast < 3) onp = iyiMetin(p);

  const baslik = es.baslik !== undefined ? vitrinRenk(tokens, es.baslik) : undefined;
  let hd = bg;
  let hdink = ink;
  const baslikRenk = baslik ? parseColor(baslik) : null;
  if (baslikRenk && baslikRenk.a !== 0) {
    hd = baslik;
    const ozelYazi = es.baslikYazi !== undefined ? vitrinRenk(tokens, es.baslikYazi) : undefined;
    const ozelYaziRenk = ozelYazi ? parseColor(ozelYazi) : null;
    hdink = ozelYaziRenk && ozelYaziRenk.a !== 0 ? ozelYazi : iyiMetin(hd);
  }

  const r = pxAdayBul(tokens, ['rounded.lg', 'rounded.md', 'rounded.card']) ?? 12;
  const br = pxAdayBul(tokens, ['rounded.md', 'rounded.sm']) ?? r;
  const font = govdeFont(tokens);
  const baslikBulunan = baslikFont(tokens);
  const hfont = baslikBulunan?.aile ?? font;
  const hw = baslikBulunan ? fontWeightCoz(baslikBulunan.kayit?.fontWeight) : 700;
  const golge = koyu ? 'none' : '0 6px 18px rgba(0,0,0,.10)';

  const tema = { bg, card, ink, mut, line, p, onp, hd, hdink, r, br, font, hfont, hw, golge, dark: null };
  if (!icIce && nesneMi(renk.dark)) {
    const koyuTokens = { ...tokens, colors: { ...renk, ...renk.dark } };
    tema.dark = temaCozIc(koyuTokens, es, true);
  }
  return tema;
}

export function temaCoz(tokens, eslesme) {
  return temaCozIc(tokens, eslesme, false);
}

export function fontlar(tokens) {
  const typo = typoKayitlari(tokens);
  const liste = [];
  for (const kayit of Object.values(typo)) {
    const aile = typoAilesi(tokens, kayit);
    if (!aile) continue;
    const ilk = aile.split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
    if (ilk && !liste.includes(ilk)) liste.push(ilk);
  }
  return liste;
}
