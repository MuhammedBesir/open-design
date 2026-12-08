import fs from 'node:fs';
import path from 'node:path';
import { lint } from '@google/design.md/linter';
import { stilJsonDogrula } from './lib/dogrula.mjs';

const UZANTILAR = new Set(['.md', '.json', '.css', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp4', '.html']);
const DOSYA_LIMITI = 2 * 1024 * 1024;
const KLASOR_LIMITI = 5 * 1024 * 1024;
const KIMLIK_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function argumanlariCoz(argv) {
  let kok = 'stiller';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--kok') {
      kok = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--kok=')) {
      kok = argv[i].slice('--kok='.length);
    }
  }
  return kok;
}

function dosyalariTopla(klasor) {
  const liste = [];
  const gez = (dizin, goreli) => {
    for (const kayit of fs.readdirSync(dizin, { withFileTypes: true })) {
      const tam = path.join(dizin, kayit.name);
      const rel = goreli ? `${goreli}/${kayit.name}` : kayit.name;
      if (kayit.isDirectory()) gez(tam, rel);
      else if (kayit.isFile()) liste.push({ tam, rel, boyut: fs.statSync(tam).size });
    }
  };
  gez(klasor, '');
  return liste;
}

function stilKontrol(kok, kimlik) {
  const klasor = path.join(kok, kimlik);
  const hatalar = [];
  const designYolu = path.join(klasor, 'DESIGN.md');
  if (!KIMLIK_RE.test(kimlik)) {
    hatalar.push(`Klasör kimliği geçersiz: ${kimlik}. Küçük harf, rakam ve tire beklenir.`);
  }
  const jsonYolu = path.join(klasor, 'stil.json');

  let designMetni = null;
  if (fs.existsSync(designYolu)) {
    designMetni = fs.readFileSync(designYolu, 'utf8');
  } else {
    hatalar.push('DESIGN.md bulunamadı.');
  }

  let json = null;
  if (fs.existsSync(jsonYolu)) {
    try {
      const cozulen = JSON.parse(fs.readFileSync(jsonYolu, 'utf8'));
      json = cozulen !== null && typeof cozulen === 'object' && !Array.isArray(cozulen) ? cozulen : null;
      if (json === null) hatalar.push('stil.json geçerli bir JSON nesnesi olmalıdır.');
    } catch {
      hatalar.push('stil.json ayrıştırılamadı: geçersiz JSON.');
    }
  } else {
    hatalar.push('stil.json bulunamadı.');
  }

  if (json !== null) {
    for (const hata of stilJsonDogrula(json, kimlik)) {
      if (!hata.startsWith('Klasör kimliği')) hatalar.push(hata);
    }
  }

  if (designMetni !== null) {
    try {
      const rapor = lint(designMetni);
      if (rapor.summary.errors > 0) {
        const ayrintilar = rapor.findings
          .filter(b => b.severity === 'error')
          .map(b => b.message)
          .slice(0, 5);
        hatalar.push(`DESIGN.md denetiminde ${rapor.summary.errors} hata var: ${ayrintilar.join(' | ') || 'ayrıntı yok'}`);
      }
    } catch (hata) {
      hatalar.push(`DESIGN.md lint çalıştırılamadı: ${hata.message}`);
    }
  }

  const dosyalar = dosyalariTopla(klasor);
  let toplam = 0;
  for (const dosya of dosyalar) {
    toplam += dosya.boyut;
    const uzanti = path.extname(dosya.rel).toLowerCase();
    if (!UZANTILAR.has(uzanti)) {
      hatalar.push(`İzin verilmeyen dosya türü: ${dosya.rel}${uzanti ? ` (${uzanti})` : ' (uzantısız)'}`);
    }
    if (dosya.boyut > DOSYA_LIMITI) {
      hatalar.push(`Dosya boyutu sınırı aşıldı: ${dosya.rel} en fazla 2 MB olabilir.`);
    }
  }
  if (toplam > KLASOR_LIMITI) {
    hatalar.push(`Klasör boyutu sınırı aşıldı: en fazla 5 MB olabilir.`);
  }

  return hatalar;
}

const kok = path.resolve(argumanlariCoz(process.argv.slice(2)));
if (!fs.existsSync(kok) || !fs.statSync(kok).isDirectory()) {
  console.error(`Klasör bulunamadı: ${kok}`);
  process.exit(1);
}

const kimlikler = fs.readdirSync(kok, { withFileTypes: true })
  .filter(k => k.isDirectory())
  .map(k => k.name)
  .sort((a, b) => a.localeCompare(b, 'tr'));

const hatali = [];
let hataSayisi = 0;
for (const kimlik of kimlikler) {
  const hatalar = stilKontrol(kok, kimlik);
  if (hatalar.length === 0) continue;
  hatali.push(kimlik);
  hataSayisi += hatalar.length;
  console.log(`✗ ${kimlik}`);
  for (const hata of hatalar) console.log(`  - ${hata}`);
}

if (hataSayisi === 0) {
  console.log(`${kimlikler.length} stil kontrol edildi, 0 hata.`);
} else {
  console.log(`${kimlikler.length} stil kontrol edildi, ${hataSayisi} hata (${hatali.length} stil).`);
}
process.exit(hataSayisi === 0 ? 0 : 1);
