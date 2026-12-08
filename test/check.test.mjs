import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const script = path.join(root, 'scripts', 'check.mjs');
const fixture = path.join(root, 'test', 'fixtures', 'check');

function check(dir) {
  return spawnSync(process.execPath, [script, '--root', dir], { encoding: 'utf8' });
}

function tempCopy(source) {
  const parent = fs.mkdtempSync(path.join(os.tmpdir(), 'check-'));
  const dir = path.join(parent, 'root');
  fs.cpSync(source, dir, { recursive: true });
  return dir;
}

test('clean style folder exits with 0', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-good-'));
  fs.cpSync(path.join(fixture, 'good'), path.join(dir, 'good'), { recursive: true });
  const result = check(dir);
  assert.equal(result.status, 0, result.stderr + result.stdout);
  assert.match(result.stdout, /1 styles/);
  assert.match(result.stdout, /0 errors/);
});

test('errors are grouped per style and exit code is 1', () => {
  const dir = tempCopy(fixture);
  const result = check(dir);
  assert.equal(result.status, 1, result.stdout);
  const output = result.stdout;
  for (const id of ['Linear.App', 'broken-style-json', 'no-style-json', 'no-design-md', 'bad-extension']) {
    assert.ok(output.includes(id), `${id} missing from output:\n${output}`);
  }
  assert.ok(!output.includes('✗ good'), `good style must not fail:\n${output}`);
  assert.match(output, /\d+ errors/);
});

test('files over 2 MB and folders over 5 MB are caught', () => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'check-big-'));
  fs.cpSync(path.join(fixture, 'good'), path.join(dir, 'big-style'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'big-style', 'dev.png'), Buffer.alloc(2 * 1024 * 1024 + 1));
  for (let i = 0; i < 3; i += 1) {
    fs.writeFileSync(path.join(dir, 'big-style', `screen-${i}.png`), Buffer.alloc(1900 * 1024));
  }
  const result = check(dir);
  assert.equal(result.status, 1, result.stdout);
  assert.ok(result.stdout.includes('big-style'), result.stdout);
  assert.match(result.stdout, /2 MB/);
  assert.match(result.stdout, /5 MB/);
});

test('missing folder is an error', () => {
  const result = check(path.join(fixture, 'no-such-folder'));
  assert.equal(result.status, 1);
  assert.match(result.stderr + result.stdout, /not found|missing/i);
});
