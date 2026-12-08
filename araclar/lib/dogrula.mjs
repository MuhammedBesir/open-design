const KIMLIK_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const TURLER = new Set(['ozgun', 'esinlenilmis']);

function nesneMi(deger) {
  return deger !== null && typeof deger === 'object' && !Array.isArray(deger);
}

function metinMi(deger) {
  return typeof deger === 'string' && deger.trim().length > 0;
}

function zorunluMetin(hatalar, json, alan, ad = alan) {
  if (!metinMi(json[alan])) hatalar.push(`${ad} alanı zorunlu ve boş olamaz.`);
}

function kaynakDogrula(hatalar, kaynak, tur) {
  if (tur === 'esinlenilmis' && (kaynak === undefined || kaynak === null)) {
    hatalar.push('Esinlenilmiş stilde kaynak alanı zorunludur.');
    return;
  }
  if (kaynak === undefined || kaynak === null) return;
  if (!nesneMi(kaynak)) {
    hatalar.push('kaynak bir JSON nesnesi olmalıdır.');
    return;
  }
  if (!metinMi(kaynak.ad)) hatalar.push('kaynak.ad alanı zorunludur.');
  if (kaynak.url !== undefined && typeof kaynak.url !== 'string') hatalar.push('kaynak.url metin olmalıdır.');
  else if (kaynak.url !== undefined && !guvenliUrl(kaynak.url)) hatalar.push('kaynak.url http:// ya da https:// ile başlamalıdır.');
}

// Güvenlik: yalnızca http/https bağlantılarına izin verir (javascript: vb. engellenir).
export function guvenliUrl(deger) {
  if (typeof deger !== 'string') return null;
  try {
    const u = new URL(deger.trim());
    return u.protocol === 'http:' || u.protocol === 'https:' ? u.href : null;
  } catch {
    return null;
  }
}

function alintiDogrula(hatalar, alinti) {
  if (alinti === undefined || alinti === null) return;
  if (!nesneMi(alinti)) {
    hatalar.push('alinti bir JSON nesnesi ya da null olmalıdır.');
    return;
  }
  for (const alan of ['ad', 'url', 'lisans']) {
    if (!metinMi(alinti[alan])) hatalar.push(`alinti.${alan} alanı zorunludur.`);
  }
  if (metinMi(alinti.url) && !guvenliUrl(alinti.url)) hatalar.push('alinti.url http:// ya da https:// ile başlamalıdır.');
}

function vitrinDogrula(hatalar, vitrin) {
  if (vitrin === undefined) return;
  if (!nesneMi(vitrin)) {
    hatalar.push('vitrin bir JSON nesnesi olmalıdır.');
    return;
  }
  for (const [anahtar, deger] of Object.entries(vitrin)) {
    if (typeof deger !== 'string' || !deger.trim()) hatalar.push(`vitrin.${anahtar} metin olmalıdır.`);
  }
}

export function stilJsonDogrula(json, kimlik) {
  const hatalar = [];
  if (!nesneMi(json)) {
    hatalar.push('stil.json geçerli bir JSON nesnesi olmalıdır.');
    return hatalar;
  }
  if (typeof kimlik !== 'string' || !KIMLIK_RE.test(kimlik)) {
    hatalar.push(`Klasör kimliği geçersiz: ${JSON.stringify(kimlik)}. Küçük harf, rakam ve tire beklenir.`);
  }
  zorunluMetin(hatalar, json, 'ad');
  zorunluMetin(hatalar, json, 'sahip');
  zorunluMetin(hatalar, json, 'tarif');
  zorunluMetin(hatalar, json, 'lisans');
  if (!TURLER.has(json.tur)) hatalar.push('tur alanı "ozgun" ya da "esinlenilmis" olmalıdır.');
  if (!Array.isArray(json.etiketler)) {
    hatalar.push('etiketler bir dizi olmalıdır.');
  } else {
    json.etiketler.forEach((etiket, i) => {
      if (!metinMi(etiket)) hatalar.push(`etiketler[${i}] boş olamaz.`);
    });
  }
  kaynakDogrula(hatalar, json.kaynak, json.tur);
  alintiDogrula(hatalar, json.alinti);
  vitrinDogrula(hatalar, json.vitrin);
  if (json.elle !== undefined && typeof json.elle !== 'boolean') hatalar.push('elle alanı true ya da false olmalıdır.');
  return hatalar;
}
