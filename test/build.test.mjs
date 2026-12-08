import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { unzipSync } from 'fflate';
import { build } from '../scripts/build.mjs';

const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), 'fixtures', 'build', 'styles');

function tempOut() {
  return fs.mkdtempSync(path.join(os.tmpdir(), 'build-test-'));
}

function allHtml(dir) {
  const list = [];
  const walk = d => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name.endsWith('.html')) list.push(full);
    }
  };
  walk(dir);
  return list;
}

test('build: home page contains all styles and text is escaped', async () => {
  const out = tempOut();
  await build(ROOT, out);
  const index = fs.readFileSync(path.join(out, 'index.html'), 'utf8');
  assert.match(index, /Alpha/);
  assert.match(index, /Gamma/);
  assert.ok(index.includes('&lt;b&gt;&amp;&quot;x&quot;&lt;/b&gt;'), 'dangerous name must be escaped');
  assert.ok(!index.includes('<b>&"x"</b>'), 'raw dangerous name must not appear');
  assert.ok(!index.includes('<script>alert(1)</script>'), 'script must be escaped');
});

test('build: style pages and conditional sections', async () => {
  const out = tempOut();
  await build(ROOT, out);
  const alpha = fs.readFileSync(path.join(out, 'style', 'alpha', 'index.html'), 'utf8');
  assert.match(alpha, /Icons/);
  assert.match(alpha, /Screens/);
  assert.match(alpha, /Preview screens/);
  const beta = fs.readFileSync(path.join(out, 'style', 'beta-danger', 'index.html'), 'utf8');
  assert.ok(!beta.includes('>Icons<'), 'no icons folder means no heading');
  assert.ok(!beta.includes('>Screens<'), 'no screens folder means no heading');
  assert.ok(!beta.includes('>Preview screens<'), 'no previews folder means no heading');
});

test('build: inspired style includes attribution note', async () => {
  const out = tempOut();
  await build(ROOT, out);
  const gamma = fs.readFileSync(path.join(out, 'style', 'gamma', 'index.html'), 'utf8');
  assert.match(gamma, /no official affiliation/);
  assert.match(gamma, /Gamma Site/);
});

test('build: zip file contains DESIGN.md', async () => {
  const out = tempOut();
  await build(ROOT, out);
  const zipPath = path.join(out, 'download', 'alpha.zip');
  assert.ok(fs.existsSync(zipPath), 'zip file must be created');
  const content = unzipSync(new Uint8Array(fs.readFileSync(zipPath)));
  const names = Object.keys(content);
  assert.ok(names.some(a => a.endsWith('DESIGN.md')), `DESIGN.md must be in zip: ${names.join(', ')}`);
  assert.ok(names.some(a => a.endsWith('style.json')));
});

test('build: no unresolved tokens in any HTML output', async () => {
  const out = tempOut();
  await build(ROOT, out);
  for (const file of allHtml(out)) {
    const html = fs.readFileSync(file, 'utf8');
    assert.ok(!html.includes('{colors.'), `${file} still contains {colors.`);
    assert.ok(!html.includes('{typography.'), `${file} still contains {typography.`);
  }
});

test('build: data.json and styles copy', async () => {
  const out = tempOut();
  await build(ROOT, out);
  const data = JSON.parse(fs.readFileSync(path.join(out, 'data.json'), 'utf8'));
  assert.equal(data.length, 3);
  assert.deepEqual(Object.keys(data[0]).sort(), ['category', 'description', 'fonts', 'hue', 'id', 'mode', 'name', 'owner', 'profile', 'tags', 'theme', 'type'].sort());
  assert.ok(data[0].theme.bg);
  assert.ok(fs.existsSync(path.join(out, 'styles', 'alpha', 'DESIGN.md')));
  assert.ok(fs.existsSync(path.join(out, 'styles', 'alpha', 'icons', 'circle.svg')));
  assert.ok(fs.existsSync(path.join(out, 'compare', 'index.html')));
});
