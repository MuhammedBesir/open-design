#!/usr/bin/env node
import { mkdir, writeFile } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CliError,
  getStyle,
  getStyleCss,
  listStyles,
  resolveBaseUrl,
  searchStyles,
  validateId,
} from './api.mjs';

const PKG_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function pkgVersion() {
  try {
    return JSON.parse(readFileSync(path.join(PKG_DIR, 'package.json'), 'utf8')).version;
  } catch {
    return '0.0.0';
  }
}

const USAGE = `open-design — browse and apply Open Design styles

Usage:
  open-design list [--search <query>] [--json] [--base-url <url>]
  open-design show <id> [--base-url <url>]
  open-design add <id> [--dir <path>] [--force] [--base-url <url>]
  open-design mcp [--base-url <url>]

Options:
  --base-url <url>   Base URL of an Open Design deployment
                     (default: https://open-design-md.vercel.app,
                      env: OPEN_DESIGN_URL)
  --search <query>   Filter styles by id, name, description, owner or tags
  --json             Print raw JSON instead of a table (list only)
  --dir <path>       Target project directory (add only, default: .)
  --force            Overwrite an existing DESIGN.md (add only)
  --help, -h         Show this help
  --version, -v      Show version

Examples:
  open-design list --search stripe
  open-design show airbnb
  open-design add estu-yemekhane --dir ../my-app
  open-design mcp
`;

function parseArgs(argv) {
  const args = [...argv];
  let baseUrlFlag;
  const rest = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--base-url') {
      baseUrlFlag = args[++i];
      if (baseUrlFlag === undefined) throw new CliError('Missing value for --base-url.');
    } else if (a.startsWith('--base-url=')) {
      baseUrlFlag = a.slice('--base-url='.length);
    } else {
      rest.push(a);
    }
  }
  return { baseUrlFlag, rest };
}

function takeFlag(args, name) {
  const i = args.indexOf(name);
  if (i === -1) return { value: undefined, args };
  const value = args[i + 1];
  if (value === undefined || value.startsWith('--')) {
    throw new CliError(`Missing value for ${name}.`);
  }
  return { value, args: [...args.slice(0, i), ...args.slice(i + 2)] };
}

function hasFlag(args, name) {
  const i = args.indexOf(name);
  if (i === -1) return { value: false, args };
  return { value: true, args: [...args.slice(0, i), ...args.slice(i + 1)] };
}

function truncate(text, max) {
  const clean = String(text ?? '').replace(/\s+/g, ' ').trim();
  return clean.length > max ? clean.slice(0, max - 1).trimEnd() + '…' : clean;
}

function printTable(styles) {
  if (styles.length === 0) {
    console.log('No styles found.');
    return;
  }
  const rows = styles.map(s => ({
    id: s.id ?? '',
    name: s.name ?? s.id ?? '',
    type: s.type ?? '',
    description: truncate(s.description ?? '', 72),
  }));
  const widths = {
    id: Math.max(2, ...rows.map(r => r.id.length)),
    name: Math.max(4, ...rows.map(r => r.name.length)),
    type: Math.max(4, ...rows.map(r => r.type.length)),
  };
  const line = r =>
    `${r.id.padEnd(widths.id)}  ${r.name.padEnd(widths.name)}  ${r.type.padEnd(widths.type)}  ${r.description}`;
  console.log(line({ id: 'ID', name: 'NAME', type: 'TYPE', description: 'DESCRIPTION' }));
  console.log(`${'-'.repeat(widths.id)}  ${'-'.repeat(widths.name)}  ${'-'.repeat(widths.type)}  ${'-'.repeat(20)}`);
  for (const r of rows) console.log(line(r));
  console.log(`\n${styles.length} style${styles.length === 1 ? '' : 's'}. Use "open-design show <id>" for details.`);
}

async function cmdList(args, baseUrl) {
  let rest = args;
  const json = hasFlag(rest, '--json');
  rest = json.args;
  const search = takeFlag(rest, '--search');
  rest = search.args;
  if (rest.length > 0) throw new CliError(`Unexpected argument "${rest[0]}" for "list". Run "open-design --help".`);

  let styles = await listStyles(baseUrl);
  if (search.value !== undefined) styles = searchStyles(styles, search.value);
  if (json.value) {
    console.log(JSON.stringify(styles, null, 2));
  } else {
    printTable(styles);
  }
}

async function cmdShow(args, baseUrl) {
  const id = validateId(args[0]);
  if (!id) throw new CliError('Missing style id. Usage: open-design show <id>');
  if (args.length > 1) throw new CliError(`Unexpected argument "${args[1]}" for "show".`);
  const { designMd } = await getStyle(baseUrl, id);
  process.stdout.write(designMd.endsWith('\n') ? designMd : designMd + '\n');
}

async function cmdAdd(args, baseUrl) {
  let rest = args;
  const dirFlag = takeFlag(rest, '--dir');
  rest = dirFlag.args;
  const force = hasFlag(rest, '--force');
  rest = force.args;
  const id = validateId(rest[0]);
  if (!id) throw new CliError('Missing style id. Usage: open-design add <id> [--dir <path>]');
  if (rest.length > 1) throw new CliError(`Unexpected argument "${rest[1]}" for "add".`);

  const targetDir = path.resolve(dirFlag.value ?? '.');
  const designPath = path.join(targetDir, 'DESIGN.md');
  if (existsSync(designPath) && !force.value) {
    throw new CliError(
      `${designPath} already exists. Re-run with --force to overwrite it.`,
    );
  }

  const { designMd, styleJson } = await getStyle(baseUrl, id);
  const css = await getStyleCss(baseUrl, id);

  await mkdir(path.join(targetDir, 'design', id), { recursive: true });
  await writeFile(designPath, designMd.endsWith('\n') ? designMd : designMd + '\n');
  const written = [designPath];
  if (css !== null) {
    const cssPath = path.join(targetDir, 'design', id, 'style.css');
    await writeFile(cssPath, css.endsWith('\n') ? css : css + '\n');
    written.push(cssPath);
  }
  if (styleJson) {
    const jsonPath = path.join(targetDir, 'design', id, 'style.json');
    await writeFile(jsonPath, JSON.stringify(styleJson, null, 2) + '\n');
    written.push(jsonPath);
  }

  const name = styleJson?.name ?? id;
  console.log(`Added style "${name}" (${id}):`);
  for (const f of written) console.log(`  ${f}`);
  console.log('\nNext steps:');
  console.log('  1. Ask your AI agent: "Apply DESIGN.md to this project"');
  console.log('  2. Or install the skill: https://github.com/MuhammedBesir/open-design#use-with-claude');
}

async function cmdMcp(args, baseUrl) {
  if (args.length > 0) throw new CliError(`Unexpected argument "${args[0]}" for "mcp".`);
  const { startMcpServer } = await import('./mcp.mjs');
  await startMcpServer(baseUrl);
}

const COMMANDS = {
  list: cmdList,
  show: cmdShow,
  add: cmdAdd,
  mcp: cmdMcp,
};

export async function main(argv = process.argv.slice(2)) {
  const { baseUrlFlag, rest } = parseArgs(argv);

  if (rest.includes('--help') || rest.includes('-h') || rest[0] === 'help') {
    console.log(USAGE);
    return 0;
  }
  if (rest.includes('--version') || rest.includes('-v') || rest[0] === 'version') {
    console.log(`open-design ${pkgVersion()}`);
    return 0;
  }

  const command = rest[0];
  if (!command || !(command in COMMANDS)) {
    if (command) console.error(`Unknown command "${command}".\n`);
    console.error(USAGE);
    return command ? 1 : 0;
  }

  const baseUrl = resolveBaseUrl(baseUrlFlag);
  await COMMANDS[command](rest.slice(1), baseUrl);
  return 0;
}
