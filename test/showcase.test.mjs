import test from 'node:test';
import assert from 'node:assert/strict';
import { kindFor, KINDS, showcaseHtml, TEMPLATE_NAMES } from '../site/showcase.js';
import { CATEGORIES } from '../scripts/lib/classify.mjs';

test('showcase: every category maps to a known card kind', () => {
  for (const c of CATEGORIES) assert.ok(KINDS.includes(kindFor(c)), c);
  assert.equal(kindFor('Fintech'), 'pay');
  assert.equal(kindFor('Food'), 'menu');
  assert.equal(kindFor('Unknown'), 'board');
});

test('showcase: card is the default template and escapes the name', () => {
  assert.ok(TEMPLATE_NAMES.includes('card'));
  const html = showcaseHtml({ colors: { primary: '#ff0000' } }, { name: '<b>x</b>', category: 'Travel' });
  assert.match(html, /data-template="card"/);
  assert.match(html, /data-kind="stay"/);
  assert.ok(!html.includes('<b>x</b>'));
});

test('showcase: unsafe profile values are dropped from CSS variables', () => {
  const html = showcaseHtml({ colors: { primary: 'red;}</style><script>' } }, { template: 'card' });
  assert.ok(!html.includes('<script>'));
  assert.ok(!html.includes('--od-primary'));
});
