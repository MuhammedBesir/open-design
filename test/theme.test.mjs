import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStyle } from '../scripts/lib/read-style.mjs';
import { resolveToken, resolveTheme, contrast, fonts } from '../scripts/lib/theme.mjs';

const F = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const load = name => readStyle(path.join(F, name));

test('resolveToken resolves nested references', () => {
  const tokens = { colors: { primary: '#123456', copy: '{colors.primary}' } };
  assert.equal(resolveToken(tokens, '{colors.copy}'), '#123456');
  assert.equal(resolveToken(tokens, 'solid {colors.primary}'), 'solid #123456');
});

test('resolveTheme finds the airbnb primary color', () => {
  const t = resolveTheme(load('airbnb').tokens);
  assert.equal(t.p, '#ff385c');
  assert.equal(t.dark, null);
});

test('colors.dark produces a nested theme', () => {
  const t = resolveTheme(load('dark-theme').tokens);
  assert.ok(t.dark);
  assert.equal(t.dark.bg, '#0e1014');
  assert.equal(t.dark.dark, null);
});

test('text on a white primary is chosen by contrast', () => {
  const t = resolveTheme(load('white-button').tokens);
  assert.ok(contrast(t.onp, t.p) >= 3);
  assert.ok(contrast(t.ink, t.bg) >= 3);
  for (const field of ['bg', 'card', 'ink', 'muted', 'line', 'p', 'onp', 'hd', 'hdink']) {
    assert.ok(!String(t[field]).includes('{'), `${field} still contains a reference`);
  }
});

test('preview match overrides the header band', () => {
  const t = resolveTheme(load('dark-theme').tokens, { header: 'primary' });
  assert.equal(t.hd, '#336699');
  assert.ok(contrast(t.hdink, t.hd) >= 3);
});

test('contrast computes the WCAG ratio', () => {
  assert.equal(contrast('#000000', '#ffffff'), 21);
  assert.equal(contrast('#ffffff', '#ffffff'), 1);
  assert.equal(contrast('broken', '#ffffff'), null);
});

test('fonts returns unique first family names from typography', () => {
  assert.deepEqual(fonts(load('minimal').tokens), ['Minimal Font', 'Minimal Display']);
});

test('harmful token values do not leak into CSS output', async () => {
  const { resolveTheme: rt } = await import('../scripts/lib/theme.mjs');
  const t = rt({
    colors: { background: '#fff', primary: 'red;background:url(https://x.test/a)', ink: '#111</style><script>' },
    typography: { body: { fontFamily: 'Inter;}body{display:none' } },
  });
  for (const v of Object.values(t)) {
    if (typeof v !== 'string') continue;
    assert.ok(!/[;<>{}\\]|url\(/i.test(v), `leaked: ${v}`);
  }
});

test('colors are returned in canonical form; parser-tricking extras are dropped', async () => {
  const { resolveTheme: rt } = await import('../scripts/lib/theme.mjs');
  const t = rt({ colors: { background: '#ffffff', primary: 'rgb(255 0 0 / 1) ;x:url(a)', ink: 'rgb(10, 10, 10)' } }, { header: 'primary' });
  for (const v of [t.bg, t.ink, t.p, t.hd]) assert.match(v, /^(#[0-9a-f]{6}|rgba\(\d+, \d+, \d+, [\d.]+\))$/);
});
