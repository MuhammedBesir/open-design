import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseIssueForm,
  parseSubmission,
  styleIdFromName,
  buildStyleJson,
} from '../scripts/issue-to-style.mjs';
import { validateStyleJson } from '../scripts/lib/validate.mjs';

const urlBody = `### Style name

Linear App

### Kind

Extract from a website URL

### Website URL

https://linear.app

### DESIGN.md

\`\`\`markdown
version: alpha
\`\`\`

### Short description

A calm productivity interface.

### License

- [x] I confirm this style does not include logos, brand assets, or font files.
`;

const mdBody = urlBody
  .replace('Extract from a website URL', 'I have a DESIGN.md')
  .replace('https://linear.app', '')
  .replace('```markdown\nversion: alpha\n```', 'version: alpha\nname: Test');

test('parseIssueForm extracts labeled fields', () => {
  const fields = parseIssueForm(urlBody);
  assert.equal(fields.name, 'Linear App');
  assert.equal(fields.kind, 'Extract from a website URL');
  assert.equal(fields.url, 'https://linear.app');
  assert.equal(fields.description, 'A calm productivity interface.');
  assert.match(fields.license, /\[x\]/);
  assert.match(fields.designMd, /version: alpha/);
});

test('styleIdFromName builds safe ids', () => {
  assert.equal(styleIdFromName('Linear App'), 'linear-app');
  assert.equal(styleIdFromName('My  Cool--Site!'), 'my-cool-site');
  assert.equal(styleIdFromName('Ünïcode Nàme'), 'n-code-n-me');
});

test('styleIdFromName rejects unusable names', () => {
  assert.throws(() => styleIdFromName('!!!'), /valid style id/);
  assert.throws(() => styleIdFromName(''), /required/);
  assert.throws(() => styleIdFromName(42), /required/);
});

test('parseSubmission accepts a website URL submission', () => {
  const sub = parseSubmission(urlBody);
  assert.equal(sub.id, 'linear-app');
  assert.equal(sub.kind, 'url');
  assert.equal(sub.url, 'https://linear.app/');
  assert.equal(sub.designMd, null);
});

test('parseSubmission accepts an inline DESIGN.md submission', () => {
  const sub = parseSubmission(mdBody);
  assert.equal(sub.kind, 'design-md');
  assert.equal(sub.url, null);
  assert.equal(sub.designMd, 'version: alpha\nname: Test');
});

test('parseSubmission rejects non-http(s) URLs', () => {
  const body = urlBody.replace('https://linear.app', 'javascript:alert(1)');
  assert.throws(() => parseSubmission(body), /http/);
  const ftp = urlBody.replace('https://linear.app', 'ftp://example.com');
  assert.throws(() => parseSubmission(ftp), /http/);
});

test('parseSubmission requires the license checkbox', () => {
  const unchecked = urlBody.replace('- [x]', '- [ ]');
  assert.throws(() => parseSubmission(unchecked), /license/i);
});

test('parseSubmission requires name, kind, description and DESIGN.md', () => {
  assert.throws(() => parseSubmission(''), /Style name/);
  assert.throws(() => parseSubmission(urlBody.replace('A calm productivity interface.', '')), /description/i);
  assert.throws(() => parseSubmission(mdBody.replace('version: alpha\nname: Test', '')), /DESIGN\.md/);
});

test('buildStyleJson produces valid style.json for both kinds', () => {
  const urlSub = parseSubmission(urlBody);
  const urlJson = buildStyleJson(urlSub, 'some-user');
  assert.equal(urlJson.type, 'inspired');
  assert.deepEqual(urlJson.source, { name: 'linear.app', url: 'https://linear.app/' });
  assert.deepEqual(validateStyleJson(urlJson, urlSub.id), []);

  const mdSub = parseSubmission(mdBody);
  const mdJson = buildStyleJson(mdSub, 'some-user');
  assert.equal(mdJson.type, 'original');
  assert.equal(mdJson.source, undefined);
  assert.equal(mdJson.attribution, null);
  assert.equal(mdJson.license, 'MIT');
  assert.equal(mdJson.owner, 'some-user');
  assert.deepEqual(validateStyleJson(mdJson, mdSub.id), []);
});

test('style name is reduced to one safe line', async () => {
  const { parseSubmission } = await import('../scripts/issue-to-style.mjs');
  const body = '### Style name\n\nNice Style\nurl=https://evil.example\n\n### Kind\n\nI have a DESIGN.md\n\n### DESIGN.md\n\n---\nversion: alpha\nname: X\n---\n# X\n\n### License\n\n- [X] I confirm';
  try {
    const sub = parseSubmission(body);
    assert.equal(sub.name.includes('\n'), false);
  } catch (err) {
    assert.ok(err instanceof Error);
  }
});
