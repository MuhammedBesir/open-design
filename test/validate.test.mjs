import test from 'node:test';
import assert from 'node:assert/strict';
import { validateStyleJson, safeUrl } from '../scripts/lib/validate.mjs';

const validOriginal = {
  name: 'Example', type: 'original', owner: 'test', description: 'Short description.',
  tags: ['light'], attribution: null, license: 'MIT',
};
const validInspired = {
  ...validOriginal, type: 'inspired', source: { name: 'Example Site', url: 'https://example.com' },
};

test('valid style.json returns no errors', () => {
  assert.deepEqual(validateStyleJson(validOriginal, 'example-style'), []);
  assert.deepEqual(validateStyleJson(validInspired, 'example-style'), []);
});

test('inspired styles require a source', () => {
  const errors = validateStyleJson({ type: 'inspired', name: 'X', owner: 'y', description: 'z', tags: [], license: 'MIT' }, 'x');
  assert.ok(errors.some(e => e.includes('source')));
  assert.ok(validateStyleJson({ ...validInspired, source: null }, 'x').some(e => e.includes('source')));
});

test('directory id format is checked', () => {
  const errors = validateStyleJson(validOriginal, 'Linear.App');
  assert.ok(errors.some(e => /id|directory/i.test(e)));
});

test('required fields and type are checked', () => {
  assert.ok(validateStyleJson({}, 'example').length > 0);
  assert.ok(validateStyleJson({ ...validOriginal, type: 'copy' }, 'example').some(e => e.includes('type')));
});

test('javascript: links are rejected', async () => {
  const { validateStyleJson: v, safeUrl: su } = await import('../scripts/lib/validate.mjs');
  assert.equal(su('javascript:alert(1)'), null);
  assert.equal(su('https://example.com/a'), 'https://example.com/a');
  const errors = v({ name: 'X', type: 'inspired', owner: 'y', description: 'z', tags: [], license: 'MIT', source: { name: 'X', url: 'javascript:alert(1)' } }, 'x');
  assert.ok(errors.some(m => m.includes('source.url')));
});
