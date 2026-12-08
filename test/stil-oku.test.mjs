import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stilOku, stilleriOku } from '../araclar/lib/stil-oku.mjs';

const F = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');

test('stilOku front matter, tokenlar ve dosya listelerini okur', () => {
  const s = stilOku(path.join(F, 'minimal'));
  assert.equal(s.kimlik, 'minimal');
  assert.equal(s.json.ad, 'Minimal');
  assert.equal(s.tokens.colors.primary, '#123456');
  assert.equal(s.tokens.typography.body.fontFamily, 'Minimal Font');
  assert.ok(s.govde.includes('# Minimal'));
  assert.ok(!s.govde.includes('version: alpha'));
  assert.deepEqual(s.dosyalar.ikonlar, ['a.svg', 'ic/alt.svg']);
  assert.deepEqual(s.dosyalar.ekranlar, ['ana.png']);
  assert.deepEqual(s.dosyalar.onizleme, ['ana.html', 'menu.html']);
  assert.equal(s.dosyalar.css, true);
});

test('stilOku yalnızca gövdedeki yaml bloklarını birleştirir', () => {
  const s = stilOku(path.join(F, 'bloklar'));
  assert.equal(s.tokens.colors.primary, '#abcdef');
  assert.equal(s.tokens.typography.body.fontFamily, 'Blok Font');
  assert.equal(s.tokens.rounded.md, '10px');
  assert.ok(s.govde.includes('Arada normal metin.'));
  assert.ok(s.govde.includes('```yaml'));
  assert.deepEqual(s.dosyalar.ikonlar, []);
  assert.equal(s.dosyalar.css, false);
});

test('stilleriOku özgün stilleri önce sıralar', () => {
  const stiller = stilleriOku(path.join(F, 'stiller'));
  assert.deepEqual(stiller.map(s => s.kimlik), ['ozgun-z', 'esinlenilmis-a']);
});
