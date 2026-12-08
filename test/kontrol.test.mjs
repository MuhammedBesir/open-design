import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const kok = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(kok, 'araclar', 'kontrol.mjs');
const fikstur = path.join(kok, 'test', 'fixtures', 'kontrol');

function kontrol(kokDir) {
  return spawnSync(process.execPath, [script, '--kok', kokDir], { encoding: 'utf8' });
}

function geciciKopya(kaynak) {
  const ust = fs.mkdtempSync(path.join(os.tmpdir(), 'kontrol-'));
  const dir = path.join(ust, 'kok');
  fs.cpSync(kaynak, dir, { recursive: true });
  return dir;
}

test('temiz stil klasörü 0 ile çıkar', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kontrol-iyi-'));
  fs.cpSync(path.join(fikstur, 'iyi'), path.join(dir, 'iyi'), { recursive: true });
  const sonuc = kontrol(dir);
  assert.equal(sonuc.status, 0, sonuc.stderr + sonuc.stdout);
  assert.match(sonuc.stdout, /1 stil/);
  assert.match(sonuc.stdout, /0 hata/);
});

test('hatalar stile göre gruplanır ve çıkış kodu 1 olur', () => {
  const dir = geciciKopya(fikstur);
  const sonuc = kontrol(dir);
  assert.equal(sonuc.status, 1, sonuc.stdout);
  const cikti = sonuc.stdout;
  for (const kimlik of ['Linear.App', 'bozuk-stil-json', 'stil-json-yok', 'design-md-yok', 'kotu-uzanti']) {
    assert.ok(cikti.includes(kimlik), `${kimlik} çıktıda yok:\n${cikti}`);
  }
  assert.ok(!cikti.includes('✗ iyi'), `iyi stil hata sayılmamalı:\n${cikti}`);
  assert.match(cikti, /\d+ hata/);
});

test('2 MB üstü dosya ve 5 MB üstü klasör yakalanır', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kontrol-buyuk-'));
  fs.cpSync(path.join(fikstur, 'iyi'), path.join(dir, 'buyuk-stil'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'buyuk-stil', 'dev.png'), Buffer.alloc(2 * 1024 * 1024 + 1));
  for (let i = 0; i < 3; i += 1) {
    fs.writeFileSync(path.join(dir, 'buyuk-stil', `ekran-${i}.png`), Buffer.alloc(1900 * 1024));
  }
  const sonuc = kontrol(dir);
  assert.equal(sonuc.status, 1, sonuc.stdout);
  assert.ok(sonuc.stdout.includes('buyuk-stil'), sonuc.stdout);
  assert.match(sonuc.stdout, /2 MB/);
  assert.match(sonuc.stdout, /5 MB/);
});

test('var olmayan klasör hata verir', () => {
  const sonuc = kontrol(path.join(fikstur, 'yok-boyle-bir-klasor'));
  assert.equal(sonuc.status, 1);
  assert.match(sonuc.stderr + sonuc.stdout, /bulunamadı|yok/i);
});
