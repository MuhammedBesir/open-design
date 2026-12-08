import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';

const FRONT_RE = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/;

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function fixTopLevel(text) {
  return text.split(/\r?\n/).map(line => {
    if (/^\s/.test(line)) return line;
    const match = /^([^:\s][^:]*):\s+(.+)$/.exec(line);
    if (!match) return line;
    const value = match[2].trim();
    if (!value || /^[>|&*!%@`"'\[{]/.test(value) || !/:\s/.test(value)) return line;
    return `${match[1]}: '${value.replace(/'/g, "''")}'`;
  }).join('\n');
}

function yamlObject(text) {
  if (!text || !text.trim()) return {};
  try {
    const result = yaml.load(text);
    return isObject(result) ? result : {};
  } catch {
    try {
      const result = yaml.load(fixTopLevel(text));
      return isObject(result) ? result : {};
    } catch {
      return {};
    }
  }
}

function yamlDocuments(text) {
  const documents = [];
  try {
    for (const doc of yaml.loadAll(text)) {
      if (isObject(doc)) documents.push(doc);
    }
  } catch {
    // A broken yaml block must not break token extraction.
  }
  return documents;
}

function merge(target, source) {
  const result = isObject(target) ? { ...target } : {};
  for (const [key, value] of Object.entries(source)) {
    result[key] = isObject(value) && isObject(result[key]) ? merge(result[key], value) : value;
  }
  return result;
}

function yamlBlocks(body) {
  const blocks = [];
  let inside = false;
  let buffer = [];
  for (const line of body.split(/\r?\n/)) {
    if (!inside && /^```(?:yaml|yml)\b/i.test(line)) {
      inside = true;
      buffer = [];
      continue;
    }
    if (inside && /^```\s*$/.test(line)) {
      blocks.push(buffer.join('\n'));
      inside = false;
      buffer = [];
      continue;
    }
    if (inside) buffer.push(line);
  }
  return blocks;
}

function readTokens(frontmatterText, body) {
  let tokens = yamlObject(frontmatterText);
  for (const block of yamlBlocks(body)) {
    for (const doc of yamlDocuments(block)) {
      tokens = merge(tokens, doc);
    }
  }
  return tokens;
}

function listFiles(dir, subdir) {
  const root = path.join(dir, subdir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) return [];
  const list = [];
  const walk = (current, relative) => {
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      const full = path.join(current, entry.name);
      const rel = relative ? `${relative}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, rel);
      else if (entry.isFile()) list.push(rel);
    }
  };
  walk(root, '');
  return list.sort();
}

function readStyleJson(dir) {
  const file = path.join(dir, 'style.json');
  if (!fs.existsSync(file)) return {};
  try {
    const json = JSON.parse(fs.readFileSync(file, 'utf8'));
    return isObject(json) ? json : {};
  } catch {
    return {};
  }
}

export function readStyle(dir) {
  const md = fs.readFileSync(path.join(dir, 'DESIGN.md'), 'utf8');
  const match = md.match(FRONT_RE);
  const frontmatterText = match ? match[1] : '';
  const body = match ? md.slice(match[0].length) : md;
  const files = {
    icons: listFiles(dir, 'icons'),
    screens: listFiles(dir, 'screens'),
    previews: listFiles(dir, 'previews'),
    css: fs.existsSync(path.join(dir, 'style.css')) && fs.statSync(path.join(dir, 'style.css')).isFile(),
  };
  return {
    id: path.basename(dir),
    json: readStyleJson(dir),
    tokens: readTokens(frontmatterText, body),
    body,
    files,
  };
}

export function readStyles(root) {
  return fs.readdirSync(root, { withFileTypes: true })
    .filter(entry => entry.isDirectory() && fs.existsSync(path.join(root, entry.name, 'DESIGN.md')))
    .map(entry => readStyle(path.join(root, entry.name)))
    .sort((a, b) => {
      const typeA = a.json.type === 'original' ? 0 : 1;
      const typeB = b.json.type === 'original' ? 0 : 1;
      if (typeA !== typeB) return typeA - typeB;
      const nameCompare = String(a.json.name || a.id).localeCompare(String(b.json.name || b.id), 'en');
      return nameCompare || a.id.localeCompare(b.id, 'en');
    });
}
