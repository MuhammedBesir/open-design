import test from 'node:test';
import assert from 'node:assert/strict';
import { category, isCategory, hue, CATEGORIES, HUES } from '../scripts/lib/classify.mjs';

test('category: explicit style.json category wins', () => {
  assert.equal(category('stripe', { category: 'Fintech' }), 'Fintech');
  assert.equal(category('stripe', { category: 'NotARealCategory' }), 'Fintech');
});

test('category: known ids map to expected categories', () => {
  assert.equal(category('stripe'), 'Fintech');
  assert.equal(category('tesla'), 'Automotive');
  assert.equal(category('spotify'), 'Media');
  assert.equal(category('anthropic'), 'AI');
  assert.equal(category('coinbase'), 'Crypto');
  assert.equal(category('shopify'), 'E-commerce');
  assert.equal(category('brutal-grid'), 'Design');
  assert.equal(category('estu-yemekhane'), 'Food');
  assert.equal(category('oura'), 'Health');
  assert.equal(category('nintendo-2001'), 'Gaming');
  assert.equal(category('threads'), 'Social');
});

test('category: every real style id resolves to a valid category', async () => {
  const { readStyles } = await import('../scripts/lib/read-style.mjs');
  const path = await import('node:path');
  const { fileURLToPath } = await import('node:url');
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'styles');
  for (const style of readStyles(root)) {
    assert.ok(isCategory(category(style.id, style.json)), `${style.id} -> ${category(style.id, style.json)}`);
  }
});

test('category: keyword fallback on description', () => {
  assert.equal(category('new-thing', { description: 'A payments app for freelancers' }), 'Fintech');
  assert.equal(category('new-thing', { description: 'An AI writing assistant' }), 'AI');
  assert.equal(category('new-thing', { description: 'Something completely unrelated' }), 'Other');
});

test('hue: maps hex colors to buckets', () => {
  assert.equal(hue('#ff385c'), 'red');
  assert.equal(hue('#f2542d'), 'orange');
  assert.equal(hue('#533afd'), 'blue');
  assert.equal(hue('#1ed760'), 'green');
  assert.equal(hue('#14b8a6'), 'teal');
  assert.equal(hue('#8b5cf6'), 'purple');
  assert.equal(hue('#ec4899'), 'pink');
  assert.equal(hue('#eab308'), 'yellow');
  assert.equal(hue('#a1a1aa'), 'neutral');
  assert.equal(hue('#ffffff'), 'neutral');
  assert.equal(hue('not-a-color'), 'neutral');
});

test('hue buckets cover the documented list', () => {
  assert.deepEqual(HUES, ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'neutral']);
  assert.equal(CATEGORIES.length, 16);
});
