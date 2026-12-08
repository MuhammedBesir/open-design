import test from 'node:test';
import assert from 'node:assert/strict';
import { stilJsonDogrula } from '../araclar/lib/dogrula.mjs';

const gecerliOzgun = {
  ad: 'Örnek', tur: 'ozgun', sahip: 'test', tarif: 'Kısa tarif.',
  etiketler: ['açık'], alinti: null, lisans: 'MIT',
};
const gecerliEsinlenilmis = {
  ...gecerliOzgun, tur: 'esinlenilmis', kaynak: { ad: 'Örnek Site', url: 'https://example.com' },
};

test('geçerli stil.json hata döndürmez', () => {
  assert.deepEqual(stilJsonDogrula(gecerliOzgun, 'ornek-stil'), []);
  assert.deepEqual(stilJsonDogrula(gecerliEsinlenilmis, 'ornek-stil'), []);
});

test('esinlenilmiş stilde kaynak zorunludur', () => {
  const hatalar = stilJsonDogrula({ tur: 'esinlenilmis', ad: 'X', sahip: 'y', tarif: 'z', etiketler: [], lisans: 'MIT' }, 'x');
  assert.ok(hatalar.some(h => h.includes('kaynak')));
  assert.ok(stilJsonDogrula({ ...gecerliEsinlenilmis, kaynak: null }, 'x').some(h => h.includes('kaynak')));
});

test('klasör kimliği biçimi denetlenir', () => {
  const hatalar = stilJsonDogrula(gecerliOzgun, 'Linear.App');
  assert.ok(hatalar.some(h => /kimlik|klasör/i.test(h)));
});

test('zorunlu alanlar ve tür denetlenir', () => {
  assert.ok(stilJsonDogrula({}, 'ornek').length > 0);
  assert.ok(stilJsonDogrula({ ...gecerliOzgun, tur: 'kopya' }, 'ornek').some(h => h.includes('tur')));
});

test('javascript: bağlantıları reddedilir', async () => {
  const { stilJsonDogrula: d, guvenliUrl } = await import('../araclar/lib/dogrula.mjs');
  assert.equal(guvenliUrl('javascript:alert(1)'), null);
  assert.equal(guvenliUrl('https://ornek.com/a'), 'https://ornek.com/a');
  const h = d({ ad: 'X', tur: 'esinlenilmis', sahip: 'y', tarif: 'z', etiketler: [], lisans: 'MIT', kaynak: { ad: 'X', url: 'javascript:alert(1)' } }, 'x');
  assert.ok(h.some(m => m.includes('kaynak.url')));
});
