import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const FRONT_RE = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

function nesneMi(deger) {
  return deger !== null && typeof deger === 'object' && !Array.isArray(deger);
}

function ustDuzelt(metin) {
  return metin.split(/\r?\n/).map(satir => {
    if (/^\s/.test(satir)) return satir;
    const eslesme = /^([^:\s][^:]*):\s+(.+)$/.exec(satir);
    if (!eslesme) return satir;
    const deger = eslesme[2].trim();
    if (!deger || /^[>|&*!%@`"'\[{]/.test(deger) || !/:\s/.test(deger)) return satir;
    return `${eslesme[1]}: '${deger.replace(/'/g, "''")}'`;
  }).join('\n');
}

function yamlNesne(metin) {
  if (!metin || !metin.trim()) return {};
  try {
    const sonuc = yaml.load(metin);
    return nesneMi(sonuc) ? sonuc : {};
  } catch {
    try {
      const sonuc = yaml.load(ustDuzelt(metin));
      return nesneMi(sonuc) ? sonuc : {};
    } catch {
      return {};
    }
  }
}

function yamlBelgeleri(metin) {
  const belgeler = [];
  try {
    for (const belge of yaml.loadAll(metin)) {
      if (nesneMi(belge)) belgeler.push(belge);
    }
  } catch {
    // Bozuk yaml bloğu tokenları bozmasın.
  }
  return belgeler;
}

function birlestir(hedef, kaynak) {
  const sonuc = nesneMi(hedef) ? { ...hedef } : {};
  for (const [anahtar, deger] of Object.entries(kaynak)) {
    sonuc[anahtar] = nesneMi(deger) && nesneMi(sonuc[anahtar]) ? birlestir(sonuc[anahtar], deger) : deger;
  }
  return sonuc;
}

function yamlBloklari(govde) {
  const bloklar = [];
  let icinde = false;
  let tampon = [];
  for (const satir of govde.split(/\r?\n/)) {
    if (!icinde && /^```(?:yaml|yml)\b/i.test(satir)) {
      icinde = true;
      tampon = [];
      continue;
    }
    if (icinde && /^```\s*$/.test(satir)) {
      bloklar.push(tampon.join('\n'));
      icinde = false;
      tampon = [];
      continue;
    }
    if (icinde) tampon.push(satir);
  }
  return bloklar;
}

function tokenlariOku(onBilgiMetni, govde) {
  let tokens = yamlNesne(onBilgiMetni);
  for (const blok of yamlBloklari(govde)) {
    for (const belge of yamlBelgeleri(blok)) {
      tokens = birlestir(tokens, belge);
    }
  }
  return tokens;
}

function dosyaListele(klasor, altKlasor) {
  const kok = path.join(klasor, altKlasor);
  if (!fs.existsSync(kok) || !fs.statSync(kok).isDirectory()) return [];
  const liste = [];
  const gez = (dizin, goreli) => {
    for (const kayit of fs.readdirSync(dizin, { withFileTypes: true })) {
      const tam = path.join(dizin, kayit.name);
      const rel = goreli ? `${goreli}/${kayit.name}` : kayit.name;
      if (kayit.isDirectory()) gez(tam, rel);
      else if (kayit.isFile()) liste.push(rel);
    }
  };
  gez(kok, '');
  return liste.sort();
}

function stilJsonOku(klasor) {
  const yol = path.join(klasor, 'stil.json');
  if (!fs.existsSync(yol)) return {};
  try {
    const json = JSON.parse(fs.readFileSync(yol, 'utf8'));
    return nesneMi(json) ? json : {};
  } catch {
    return {};
  }
}

export function stilOku(klasor) {
  const md = fs.readFileSync(path.join(klasor, 'DESIGN.md'), 'utf8');
  const eslesme = md.match(FRONT_RE);
  const onBilgiMetni = eslesme ? eslesme[1] : '';
  const govde = eslesme ? md.slice(eslesme[0].length) : md;
  const dosyalar = {
    ikonlar: dosyaListele(klasor, 'ikonlar'),
    ekranlar: dosyaListele(klasor, 'ekranlar'),
    onizleme: dosyaListele(klasor, 'onizleme'),
    css: fs.existsSync(path.join(klasor, 'stil.css')) && fs.statSync(path.join(klasor, 'stil.css')).isFile(),
  };
  return {
    kimlik: path.basename(klasor),
    json: stilJsonOku(klasor),
    tokens: tokenlariOku(onBilgiMetni, govde),
    govde,
    dosyalar,
  };
}

export function stilleriOku(kok) {
  return fs.readdirSync(kok, { withFileTypes: true })
    .filter(kayit => kayit.isDirectory() && fs.existsSync(path.join(kok, kayit.name, 'DESIGN.md')))
    .map(kayit => stilOku(path.join(kok, kayit.name)))
    .sort((a, b) => {
      const turA = a.json.tur === 'ozgun' ? 0 : 1;
      const turB = b.json.tur === 'ozgun' ? 0 : 1;
      if (turA !== turB) return turA - turB;
      const adKarsilastirma = String(a.json.ad || a.kimlik).localeCompare(String(b.json.ad || b.kimlik), 'tr');
      return adKarsilastirma || a.kimlik.localeCompare(b.kimlik, 'tr');
    });
}
