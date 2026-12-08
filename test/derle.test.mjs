import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
import { derle } from '../araclar/derle.mjs';

const KOK = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'derle', 'stiller');

function geciciCikti() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'derle-test-'));
}

function tumHtml(dizin) {
  const liste = [];
  const gez = d => {
    for (const kayit of fs.readdirSync(d, { withFileTypes: true })) {
      const tam = path.join(d, kayit.name);
      if (kayit.isDirectory()) gez(tam);
      else if (kayit.name.endsWith('.html')) liste.push(tam);
    }
  };
  gez(dizin);
  return liste;
}

test('derle: ana sayfa tüm stilleri içerir ve metinler kaçırılır', async () => {
  const cikti = geciciCikti();
  await derle(KOK, cikti);
  const index = fs.readFileSync(path.join(cikti, 'index.html'), 'utf8');
  assert.match(index, /Alpha/);
  assert.match(index, /Gamma/);
  assert.ok(index.includes('&lt;b&gt;&amp;&quot;x&quot;&lt;/b&gt;'), 'tehlikeli ad kaçırılmalı');
  assert.ok(!index.includes('<b>&"x"</b>'), 'ham tehlikeli ad bulunmamalı');
  assert.ok(!index.includes('<script>alert(1)</script>'), 'script kaçırılmalı');
});

test('derle: stil sayfaları ve gizli bölümler', async () => {
  const cikti = geciciCikti();
  await derle(KOK, cikti);
  const alpha = fs.readFileSync(path.join(cikti, 'stil', 'alpha', 'index.html'), 'utf8');
  assert.match(alpha, /İkonlar/);
  assert.match(alpha, /Ekranlar/);
  assert.match(alpha, /Önizleme/);
  const beta = fs.readFileSync(path.join(cikti, 'stil', 'beta-tehlikeli', 'index.html'), 'utf8');
  assert.ok(!beta.includes('>İkonlar<'), 'ikonlar klasörü yoksa başlık olmamalı');
  assert.ok(!beta.includes('>Ekranlar<'), 'ekranlar klasörü yoksa başlık olmamalı');
  assert.ok(!beta.includes('>Önizleme<'), 'onizleme klasörü yoksa başlık olmamalı');
});

test('derle: esinlenilmiş stil atıf notu içerir', async () => {
  const cikti = geciciCikti();
  await derle(KOK, cikti);
  const gamma = fs.readFileSync(path.join(cikti, 'stil', 'gamma', 'index.html'), 'utf8');
  assert.match(gamma, /resmi bir bağı yoktur/);
  assert.match(gamma, /Gamma Sitesi/);
});

test('derle: zip dosyası DESIGN.md içerir', async () => {
  const cikti = geciciCikti();
  await derle(KOK, cikti);
  const zipYolu = path.join(cikti, 'indir', 'alpha.zip');
  assert.ok(fs.existsSync(zipYolu), 'zip dosyası oluşturulmalı');
  const icerik = unzipSync(new Uint8Array(fs.readFileSync(zipYolu)));
  const adlar = Object.keys(icerik);
  assert.ok(adlar.some(a => a.endsWith('DESIGN.md')), `DESIGN.md zipte olmalı: ${adlar.join(', ')}`);
  assert.ok(adlar.some(a => a.endsWith('stil.json')));
});

test('derle: hiçbir HTML çıktısında çözülmemiş token kalmamalı', async () => {
  const cikti = geciciCikti();
  await derle(KOK, cikti);
  for (const dosya of tumHtml(cikti)) {
    const html = fs.readFileSync(dosya, 'utf8');
    assert.ok(!html.includes('{colors.'), `${dosya} içinde {colors. kaldı`);
    assert.ok(!html.includes('{typography.'), `${dosya} içinde {typography. kaldı`);
  }
});

test('derle: veri.json ve stiller kopyası', async () => {
  const cikti = geciciCikti();
  await derle(KOK, cikti);
  const veri = JSON.parse(fs.readFileSync(path.join(cikti, 'veri.json'), 'utf8'));
  assert.equal(veri.length, 3);
  assert.deepEqual(Object.keys(veri[0]).sort(), ['ad', 'etiketler', 'kimlik', 'sahip', 'tarif', 'tema', 'tur'].sort());
  assert.ok(veri[0].tema.bg);
  assert.ok(fs.existsSync(path.join(cikti, 'stiller', 'alpha', 'DESIGN.md')));
  assert.ok(fs.existsSync(path.join(cikti, 'stiller', 'alpha', 'ikonlar', 'daire.svg')));
  assert.ok(fs.existsSync(path.join(cikti, 'karsilastir', 'index.html')));
});
