import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdtemp, readFile, rm, writeFile, mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createFixtureServer } from './fixture.mjs';
import {
  getStyle,
  listStyles,
  resolveBaseUrl,
  searchStyles,
  validateId,
} from '../src/api.mjs';
import { CliError } from '../src/api.mjs';

const BIN = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../bin/open-design.mjs');

let fixture;
let baseUrl;

before(async () => {
  fixture = await createFixtureServer();
  baseUrl = fixture.baseUrl;
});

after(() => fixture.server.close());

function runCli(args, { env = {}, cwd } = {}) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN, ...args], {
      env: { ...process.env, ...env },
      cwd,
    });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', d => (stdout += d));
    child.stderr.on('data', d => (stderr += d));
    child.on('error', reject);
    child.on('close', code => resolve({ code, stdout, stderr }));
  });
}

test('resolveBaseUrl defaults, env and flag', () => {
  assert.equal(resolveBaseUrl(undefined, {}), 'https://open-design-md.vercel.app');
  assert.equal(resolveBaseUrl(undefined, { OPEN_DESIGN_URL: 'http://x.test/' }), 'http://x.test');
  assert.equal(resolveBaseUrl('http://flag.test/base/', {}), 'http://flag.test/base');
  assert.throws(() => resolveBaseUrl('notaurl', {}), CliError);
  assert.throws(() => resolveBaseUrl('ftp://x', {}), CliError);
});

test('validateId accepts valid ids and rejects bad ones', () => {
  assert.equal(validateId('alpha-one'), 'alpha-one');
  assert.equal(validateId('a1'), 'a1');
  for (const bad of ['../etc', 'UPPER', 'a--b', '-a', 'a-', 'a b', '', undefined]) {
    assert.throws(() => validateId(bad), CliError, `expected ${bad} to fail`);
  }
});

test('listStyles fetches data.json', async () => {
  const styles = await listStyles(baseUrl);
  assert.equal(styles.length, 2);
  assert.equal(styles[0].id, 'alpha-one');
});

test('getStyle returns DESIGN.md and style.json', async () => {
  const { designMd, styleJson } = await getStyle(baseUrl, 'alpha-one');
  assert.match(designMd, /warm orange/);
  assert.equal(styleJson.name, 'Alpha One');
});

test('getStyle throws friendly error for unknown id', async () => {
  await assert.rejects(() => getStyle(baseUrl, 'nope'), /not found/);
});

test('searchStyles substring and fuzzy modes', async () => {
  const styles = await listStyles(baseUrl);
  assert.equal(searchStyles(styles, 'orange').length, 1);
  assert.equal(searchStyles(styles, 'warm orange').length, 1);
  assert.equal(searchStyles(styles, 'warm orange', 'fuzzy').length, 1);
  assert.equal(searchStyles(styles, 'orange warm', 'fuzzy').length, 1);
  assert.equal(searchStyles(styles, 'orange warm').length, 0);
  assert.equal(searchStyles(styles, 'blue').length, 1);
});

test('CLI list prints a table and --json prints JSON', async () => {
  const table = await runCli(['list', '--base-url', baseUrl]);
  assert.equal(table.code, 0, table.stderr);
  assert.match(table.stdout, /alpha-one/);
  assert.match(table.stdout, /Alpha One/);

  const json = await runCli(['list', '--json', '--base-url', baseUrl]);
  assert.equal(json.code, 0, json.stderr);
  const parsed = JSON.parse(json.stdout);
  assert.equal(parsed.length, 2);
});

test('CLI list --search filters results', async () => {
  const res = await runCli(['list', '--search', 'blue', '--json', '--base-url', baseUrl]);
  assert.equal(res.code, 0, res.stderr);
  const parsed = JSON.parse(res.stdout);
  assert.deepEqual(parsed.map(s => s.id), ['beta-two']);
});

test('CLI show prints DESIGN.md', async () => {
  const res = await runCli(['show', 'alpha-one', '--base-url', baseUrl]);
  assert.equal(res.code, 0, res.stderr);
  assert.match(res.stdout, /warm orange/);
});

test('CLI rejects invalid ids before any request', async () => {
  for (const args of [['show', '../etc/passwd'], ['add', 'BAD ID']]) {
    const res = await runCli([...args, '--base-url', baseUrl]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /Invalid style id/);
  }
});

test('CLI add writes DESIGN.md, style.css and style.json', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'open-design-add-'));
  try {
    const res = await runCli(['add', 'alpha-one', '--dir', dir, '--base-url', baseUrl]);
    assert.equal(res.code, 0, res.stderr);
    assert.match(res.stdout, /Next steps/);
    assert.equal(await readFile(path.join(dir, 'DESIGN.md'), 'utf8'), '# Alpha One\n\nUse warm orange accents.\n');
    assert.match(await readFile(path.join(dir, 'design/alpha-one/style.css'), 'utf8'), /--accent/);
    const meta = JSON.parse(await readFile(path.join(dir, 'design/alpha-one/style.json'), 'utf8'));
    assert.equal(meta.name, 'Alpha One');
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI add refuses to overwrite DESIGN.md without --force', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'open-design-add-'));
  try {
    await writeFile(path.join(dir, 'DESIGN.md'), 'existing\n');
    const res = await runCli(['add', 'alpha-one', '--dir', dir, '--base-url', baseUrl]);
    assert.equal(res.code, 1);
    assert.match(res.stderr, /already exists/);
    assert.equal(await readFile(path.join(dir, 'DESIGN.md'), 'utf8'), 'existing\n');

    const forced = await runCli(['add', 'alpha-one', '--dir', dir, '--force', '--base-url', baseUrl]);
    assert.equal(forced.code, 0, forced.stderr);
    assert.match(await readFile(path.join(dir, 'DESIGN.md'), 'utf8'), /warm orange/);
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI add skips missing style.css', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'open-design-add-'));
  try {
    const res = await runCli(['add', 'beta-two', '--dir', dir, '--base-url', baseUrl]);
    assert.equal(res.code, 0, res.stderr);
    assert.ok(existsSync(path.join(dir, 'DESIGN.md')));
    assert.ok(!existsSync(path.join(dir, 'design/beta-two/style.css')));
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
});

test('CLI --help and --version', async () => {
  const help = await runCli(['--help']);
  assert.equal(help.code, 0);
  assert.match(help.stdout, /open-design list/);
  const version = await runCli(['--version']);
  assert.equal(version.code, 0);
  assert.match(version.stdout, /open-design \d+\.\d+\.\d+/);
});

test('CLI uses OPEN_DESIGN_URL env var', async () => {
  const res = await runCli(['list', '--json'], { env: { OPEN_DESIGN_URL: baseUrl } });
  assert.equal(res.code, 0, res.stderr);
  assert.equal(JSON.parse(res.stdout).length, 2);
});

function mcpSession(messages) {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [BIN, 'mcp', '--base-url', baseUrl], {
      env: { ...process.env },
    });
    let buffer = '';
    const responses = [];
    child.stdout.on('data', d => {
      buffer += d;
      let idx;
      while ((idx = buffer.indexOf('\n')) !== -1) {
        const line = buffer.slice(0, idx).trim();
        buffer = buffer.slice(idx + 1);
        if (line) responses.push(JSON.parse(line));
      }
    });
    child.stderr.on('data', () => {});
    child.on('error', reject);
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error('MCP session timed out'));
    }, 20000);
    child.on('close', () => {
      clearTimeout(timer);
      resolve(responses);
    });
    for (const msg of messages) child.stdin.write(JSON.stringify(msg) + '\n');
    // Give the server a moment, then close stdin to end the session.
    setTimeout(() => child.stdin.end(), 3000);
  });
}

test('MCP server lists tools and answers calls', async () => {
  const responses = await mcpSession([
    { jsonrpc: '2.0', id: 1, method: 'initialize', params: { protocolVersion: '2025-06-18', capabilities: {}, clientInfo: { name: 'test', version: '1' } } },
    { jsonrpc: '2.0', method: 'notifications/initialized' },
    { jsonrpc: '2.0', id: 2, method: 'tools/list' },
    { jsonrpc: '2.0', id: 3, method: 'tools/call', params: { name: 'search_styles', arguments: { query: 'orange' } } },
    { jsonrpc: '2.0', id: 4, method: 'tools/call', params: { name: 'get_style', arguments: { id: 'alpha-one' } } },
    { jsonrpc: '2.0', id: 5, method: 'tools/call', params: { name: 'get_style', arguments: { id: 'missing' } } },
  ]);

  const byId = Object.fromEntries(responses.filter(r => r.id !== undefined).map(r => [r.id, r]));
  assert.ok(byId[1].result.serverInfo.name === 'open-design');
  const toolNames = byId[2].result.tools.map(t => t.name).sort();
  assert.deepEqual(toolNames, ['get_style', 'list_styles', 'search_styles']);

  const searchText = byId[3].result.content[0].text;
  assert.match(searchText, /alpha-one/);
  assert.ok(!searchText.includes('beta-two'));

  const style = JSON.parse(byId[4].result.content[0].text);
  assert.equal(style.id, 'alpha-one');
  assert.match(style.designMd, /warm orange/);
  assert.equal(style.style.name, 'Alpha One');

  assert.equal(byId[5].result.isError, true);
  assert.match(byId[5].result.content[0].text, /not found/);
});
