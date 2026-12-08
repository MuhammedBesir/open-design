import fs from 'node:fs';
import path from 'node:path';
import { lint } from '@google/design.md/linter';
import { validateStyleJson } from './lib/validate.mjs';

const EXTENSIONS = new Set(['.md', '.json', '.css', '.svg', '.png', '.jpg', '.jpeg', '.webp', '.gif', '.mp4', '.html']);
const FILE_LIMIT = 2 * 1024 * 1024;
const FOLDER_LIMIT = 5 * 1024 * 1024;
const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function parseArgs(argv) {
  let root = 'styles';
  for (let i = 0; i < argv.length; i += 1) {
    if (argv[i] === '--root') {
      root = argv[i + 1];
      i += 1;
    } else if (argv[i].startsWith('--root=')) {
      root = argv[i].slice('--root='.length);
    }
  }
  return root;
}

function collectFiles(folder) {
  const list = [];
  const walk = (dir, rel) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const relPath = rel ? `${rel}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, relPath);
      else if (entry.isFile()) list.push({ full, rel: relPath, size: fs.statSync(full).size });
    }
  };
  walk(folder, '');
  return list;
}

function checkStyle(root, id) {
  const folder = path.join(root, id);
  const errors = [];
  const designPath = path.join(folder, 'DESIGN.md');
  if (!ID_RE.test(id)) {
    errors.push(`Invalid directory id: ${id}. Expected lowercase letters, digits and hyphens.`);
  }
  const jsonPath = path.join(folder, 'style.json');

  let designText = null;
  if (fs.existsSync(designPath)) {
    designText = fs.readFileSync(designPath, 'utf8');
  } else {
    errors.push('DESIGN.md not found.');
  }

  let json = null;
  if (fs.existsSync(jsonPath)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
      json = parsed !== null && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
      if (json === null) errors.push('style.json must be a valid JSON object.');
    } catch {
      errors.push('style.json could not be parsed: invalid JSON.');
    }
  } else {
    errors.push('style.json not found.');
  }

  if (json !== null) {
    for (const error of validateStyleJson(json, id)) {
      if (!error.startsWith('Invalid directory id')) errors.push(error);
    }
  }

  if (designText !== null) {
    try {
      const report = lint(designText);
      if (report.summary.errors > 0) {
        const details = report.findings
          .filter(f => f.severity === 'error')
          .map(f => f.message)
          .slice(0, 5);
        errors.push(`DESIGN.md lint found ${report.summary.errors} error(s): ${details.join(' | ') || 'no details'}`);
      }
    } catch (error) {
      errors.push(`DESIGN.md lint failed to run: ${error.message}`);
    }
  }

  const files = collectFiles(folder);
  let total = 0;
  for (const file of files) {
    total += file.size;
    const ext = path.extname(file.rel).toLowerCase();
    if (!EXTENSIONS.has(ext)) {
      errors.push(`File type not allowed: ${file.rel}${ext ? ` (${ext})` : ' (no extension)'}`);
    }
    if (file.size > FILE_LIMIT) {
      errors.push(`File size limit exceeded: ${file.rel} may not exceed 2 MB.`);
    }
  }
  if (total > FOLDER_LIMIT) {
    errors.push(`Folder size limit exceeded: may not exceed 5 MB.`);
  }

  return errors;
}

const root = path.resolve(parseArgs(process.argv.slice(2)));
if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
  console.error(`Directory not found: ${root}`);
  process.exit(1);
}

const ids = fs.readdirSync(root, { withFileTypes: true })
  .filter(d => d.isDirectory())
  .map(d => d.name)
  .sort((a, b) => a.localeCompare(b));

const failed = [];
let errorCount = 0;
for (const id of ids) {
  const errors = checkStyle(root, id);
  if (errors.length === 0) continue;
  failed.push(id);
  errorCount += errors.length;
  console.log(`✗ ${id}`);
  for (const error of errors) console.log(`  - ${error}`);
}

if (errorCount === 0) {
  console.log(`${ids.length} styles checked, 0 errors.`);
} else {
  console.log(`${ids.length} styles checked, ${errorCount} errors (${failed.length} styles).`);
}
process.exit(errorCount === 0 ? 0 : 1);
