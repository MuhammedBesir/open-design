import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStyle, readStyles } from '../scripts/lib/read-style.mjs';

const F = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');

test('readStyle reads front matter, tokens and file lists', () => {
  const s = readStyle(path.join(F, 'minimal'));
  assert.equal(s.id, 'minimal');
  assert.equal(s.json.name, 'Minimal');
  assert.equal(s.tokens.colors.primary, '#123456');
  assert.equal(s.tokens.typography.body.fontFamily, 'Minimal Font');
  assert.ok(s.body.includes('# Minimal'));
  assert.ok(!s.body.includes('version: alpha'));
  assert.deepEqual(s.files.icons, ['a.svg', 'nested/alt.svg']);
  assert.deepEqual(s.files.screens, ['home.png']);
  assert.deepEqual(s.files.previews, ['home.html', 'menu.html']);
  assert.equal(s.files.css, true);
});

test('readStyle merges only yaml blocks in the body', () => {
  const s = readStyle(path.join(F, 'blocks'));
  assert.equal(s.tokens.colors.primary, '#abcdef');
  assert.equal(s.tokens.typography.body.fontFamily, 'Block Font');
  assert.equal(s.tokens.rounded.md, '10px');
  assert.ok(s.body.includes('Regular text in between.'));
  assert.ok(s.body.includes('```yaml'));
  assert.deepEqual(s.files.icons, []);
  assert.equal(s.files.css, false);
});

test('readStyles sorts original styles first', () => {
  const styles = readStyles(path.join(F, 'styles'));
  assert.deepEqual(styles.map(s => s.id), ['original-z', 'inspired-a']);
});
