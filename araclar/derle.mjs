import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';
import { stilleriOku } from './lib/stil-oku.mjs';
import { stilBilgisi } from './sayfalar/ortak.mjs';
import { anaSayfa } from './sayfalar/ana.mjs';
import { stilSayfasi } from './sayfalar/stil.mjs';
import { karsilastirSayfasi } from './sayfalar/karsilastir.mjs';

const SITE_DIZIN = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const SITE_DOSYALARI = ['site.css', 'vitrin.css', 'vitrin.js', 'ana.js', 'stil.js', 'karsilastir.js', 'favicon.svg', 'favicon.ico'];

function kopyala(kaynak, hedef) {
  fs.mkdirSync(path.dirname(hedef), { recursive: true });
  fs.cpSync(kaynak, hedef, { recursive: true });
}

function zipYaz(stilKlasoru, kimlik) {
  const girisler = {};
  const gez = (dizin, onEk) => {
    for (const kayit of fs.readdirSync(dizin, { withFileTypes: true })) {
      const tam = path.join(dizin, kayit.name);
      const rel = onEk ? `${onEk}/${kayit.name}` : kayit.name;
      if (kayit.isDirectory()) gez(tam, rel);
      else if (kayit.isFile()) girisler[`${kimlik}/${rel}`] = new Uint8Array(fs.readFileSync(tam));
    }
  };
  gez(stilKlasoru, '');
  return zipSync(girisler, { level: 6 });
}

const fontOnbellek = new Map();

async function fontGecerliMi(aile) {
  if (fontOnbellek.has(aile)) return fontOnbellek.get(aile);
  let gecerli = true;
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(aile)}&display=swap`;
    const yanit = await fetch(url, { signal: AbortSignal.timeout(4000) });
    gecerli = yanit.ok;
  } catch {
    gecerli = true;
  }
  fontOnbellek.set(aile, gecerli);
  return gecerli;
}

async function fontlariDogrula(bilgiler) {
  const aileler = new Set();
  for (const b of bilgiler) for (const a of b.fontlar) aileler.add(a);
  const gecerli = new Set();
  await Promise.all([...aileler].map(async a => {
    if (await fontGecerliMi(a)) gecerli.add(a);
  }));
  return gecerli;
}

export async function derle(kok = 'stiller', cikti = 'dist') {
  const kokMutlak = path.resolve(kok);
  const ciktiMutlak = path.resolve(cikti);
  const stiller = stilleriOku(kokMutlak);
  const bilgiler = stiller.map(stil => stilBilgisi(stil));
  const gecerliFontlar = await fontlariDogrula(bilgiler);
  const ozgunSayisi = stiller.filter(s => s.json?.tur !== 'esinlenilmis').length;
  const sayilar = {
    toplam: stiller.length,
    ozgun: ozgunSayisi,
    esinlenilmis: stiller.length - ozgunSayisi,
  };

  fs.rmSync(ciktiMutlak, { recursive: true, force: true });
  fs.mkdirSync(ciktiMutlak, { recursive: true });

  const veriler = [];
  const zipler = {};

  stiller.forEach((stil, i) => {
    const bilgi = bilgiler[i];
    const klasor = path.join(kokMutlak, stil.kimlik);
    kopyala(klasor, path.join(ciktiMutlak, 'stiller', stil.kimlik));
    zipler[stil.kimlik] = zipYaz(klasor, stil.kimlik);

    const j = stil.json || {};
    veriler.push({
      kimlik: stil.kimlik,
      ad: j.ad || stil.kimlik,
      tur: j.tur === 'esinlenilmis' ? 'esinlenilmis' : 'ozgun',
      sahip: j.sahip || '',
      tarif: j.tarif || '',
      etiketler: Array.isArray(j.etiketler) ? j.etiketler.filter(e => typeof e === 'string') : [],
      tema: bilgi.tema,
    });

    const fontlar = bilgi.fontlar.filter(a => gecerliFontlar.has(a));
    const sayfa = stilSayfasi(stil, { bilgi, fontlar, sayilar });
    fs.mkdirSync(path.join(ciktiMutlak, 'stil', stil.kimlik), { recursive: true });
    fs.writeFileSync(path.join(ciktiMutlak, 'stil', stil.kimlik, 'index.html'), sayfa);
  });

  for (const [kimlik, veri] of Object.entries(zipler)) {
    fs.mkdirSync(path.join(ciktiMutlak, 'indir'), { recursive: true });
    fs.writeFileSync(path.join(ciktiMutlak, 'indir', `${kimlik}.zip`), veri);
  }

  fs.writeFileSync(path.join(ciktiMutlak, 'index.html'), anaSayfa(stiller));
  fs.mkdirSync(path.join(ciktiMutlak, 'karsilastir'), { recursive: true });
  fs.writeFileSync(path.join(ciktiMutlak, 'karsilastir', 'index.html'), karsilastirSayfasi({ sayilar }));
  fs.writeFileSync(path.join(ciktiMutlak, 'veri.json'), JSON.stringify(veriler));

  for (const dosya of SITE_DOSYALARI) {
    fs.copyFileSync(path.join(SITE_DIZIN, dosya), path.join(ciktiMutlak, dosya));
  }

  return { stilSayisi: stiller.length, cikti: ciktiMutlak };
}

const args = process.argv.slice(2);
function argDeger(ad, varsayilan) {
  const i = args.indexOf(ad);
  return i !== -1 && args[i + 1] ? args[i + 1] : varsayilan;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const kok = argDeger('--kok', 'stiller');
  const cikti = argDeger('--cikti', 'dist');
  derle(kok, cikti).then(s => {
    console.log(`${s.stilSayisi} stil derlendi → ${s.cikti}`);
  }).catch(hata => {
    console.error(hata);
    process.exit(1);
  });
}
