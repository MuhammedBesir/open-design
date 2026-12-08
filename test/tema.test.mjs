import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { stilOku } from '../araclar/lib/stil-oku.mjs';
import { tokenCoz, temaCoz, kontrast, fontlar } from '../araclar/lib/tema.mjs';

const F = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const oku = ad => stilOku(path.join(F, ad));

test('tokenCoz iç içe referansları çözer', () => {
  const tokens = { colors: { primary: '#123456', kopya: '{colors.primary}' } };
  assert.equal(tokenCoz(tokens, '{colors.kopya}'), '#123456');
  assert.equal(tokenCoz(tokens, 'solid {colors.primary}'), 'solid #123456');
});

test('temaCoz airbnb primary rengini bulur', () => {
  const t = temaCoz(oku('airbnb').tokens);
  assert.equal(t.p, '#ff385c');
  assert.equal(t.dark, null);
});

test('colors.dark varsa iç içe tema üretir', () => {
  const t = temaCoz(oku('koyu-tema').tokens);
  assert.ok(t.dark);
  assert.equal(t.dark.bg, '#0e1014');
  assert.equal(t.dark.dark, null);
});

test('beyaz primary üzerinde onp kontrastla seçilir', () => {
  const t = temaCoz(oku('beyaz-buton').tokens);
  assert.ok(kontrast(t.onp, t.p) >= 3);
  assert.ok(kontrast(t.ink, t.bg) >= 3);
  for (const alan of ['bg', 'card', 'ink', 'mut', 'line', 'p', 'onp', 'hd', 'hdink']) {
    assert.ok(!String(t[alan]).includes('{'), `${alan} alanında referans kaldı`);
  }
});

test('vitrin eşleşmesi başlık bandını ezer', () => {
  const t = temaCoz(oku('koyu-tema').tokens, { baslik: 'primary' });
  assert.equal(t.hd, '#336699');
  assert.ok(kontrast(t.hdink, t.hd) >= 3);
});

test('kontrast WCAG oranını hesaplar', () => {
  assert.equal(kontrast('#000000', '#ffffff'), 21);
  assert.equal(kontrast('#ffffff', '#ffffff'), 1);
  assert.equal(kontrast('bozuk', '#ffffff'), null);
});

test('fontlar tipografideki ilk aile adlarını benzersiz döndürür', () => {
  assert.deepEqual(fontlar(oku('minimal').tokens), ['Minimal Font', 'Minimal Display']);
});

test('zararlı token değerleri CSS çıktısına sızmaz', async () => {
  const { temaCoz: tc } = await import('../araclar/lib/tema.mjs');
  const t = tc({
    colors: { background: '#fff', primary: 'red;background:url(https://x.test/a)', ink: '#111</style><script>' },
    typography: { body: { fontFamily: 'Inter;}body{display:none' } },
  });
  for (const v of Object.values(t)) {
    if (typeof v !== 'string') continue;
    assert.ok(!/[;<>{}\\]|url\(/i.test(v), `sızdı: ${v}`);
  }
});

test('renkler kanonik biçimde döner, ayrıştırıcıyı kandıran fazlalıklar düşer', async () => {
  const { temaCoz: tc } = await import('../araclar/lib/tema.mjs');
  const t = tc({ colors: { background: '#ffffff', primary: 'rgb(255 0 0 / 1) ;x:url(a)', ink: 'rgb(10, 10, 10)' } }, { baslik: 'primary' });
  for (const v of [t.bg, t.ink, t.p, t.hd]) assert.match(v, /^(#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/);
});
