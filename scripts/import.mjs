// Imports styles from the awesome-design-md repository into the styles/ folder.
// Usage: node scripts/import.mjs <awesome-design-md/design-md directory>
// Safe to re-run. Styles with "manual": true in style.json are left untouched.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { lint } from '@google/design.md/linter';

const SOURCE_URL = 'https://github.com/VoltAgent/awesome-design-md';
const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const targetRoot = path.join(root, 'styles');

export function slugify(folder) {
  return folder.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const SPECIAL_NAMES = { 'linear.app': 'Linear', 'mistral.ai': 'Mistral AI', 'opencode.ai': 'OpenCode', 'together.ai': 'Together AI',
  'x.ai': 'xAI', 'dell-1996': 'Dell (1996)', 'nintendo-2001': 'Nintendo (2001)', 'bmw-m': 'BMW M', 'ibm': 'IBM', 'hp': 'HP',
  'bmw': 'BMW', 'sap': 'SAP', 'ysl': 'YSL', 'dji': 'DJI', 'v0': 'v0', 'posthog': 'PostHog', 'github': 'GitHub', 'gitlab': 'GitLab',
  'gitbook': 'GitBook', 'huggingface': 'Hugging Face', 'elevenlabs': 'ElevenLabs', 'mongodb': 'MongoDB', 'paypal': 'PayPal',
  'playstation': 'PlayStation', 'planetscale': 'PlanetScale', 'clickhouse': 'ClickHouse', 'hashicorp': 'HashiCorp',
  'circleci': 'CircleCI', 'deepseek': 'DeepSeek', 'runwayml': 'Runway', 'squareup': 'Square', 'tailwindcss': 'Tailwind CSS',
  'theverge': 'The Verge', 'nerdwallet': 'NerdWallet', 'openai': 'OpenAI', 'spacex': 'SpaceX', 'mydealz': 'mydealz',
  '1win': '1win', 'mckinsey': 'McKinsey', 'voltagent': 'VoltAgent', 'minimax': 'MiniMax', 'jobright': 'Jobright' };

export function nameFromFolder(folder) {
  if (SPECIAL_NAMES[folder]) return SPECIAL_NAMES[folder];
  return folder.replace(/\.[a-z]+$/, '').split(/[-.]/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}

function frontMatter(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  try { return yaml.load(m[1]) || {}; } catch { return {}; }
}

function firstSentence(text = '') {
  const s = String(text).replace(/\s+/g, ' ').trim();
  const c = (s.match(/^.*?[.!?](\s|$)/) || [s])[0].trim();
  return c.length > 160 ? c.slice(0, 157).replace(/\s+\S*$/, '') + '…' : c;
}

function brightness(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

function backgroundColor(colors = {}) {
  for (const k of ['background', 'canvas', 'surface', 'neutral']) if (typeof colors[k] === 'string') return colors[k];
  return null;
}

function main() {
  const source = process.argv[2];
  if (!source || !fs.existsSync(source)) {
    console.error('Usage: node scripts/import.mjs <awesome-design-md/design-md directory>');
    process.exit(2);
  }
  fs.mkdirSync(targetRoot, { recursive: true });
  const skipped = [], added = [], kept = [];
  for (const folder of fs.readdirSync(source).sort()) {
    const file = path.join(source, folder, 'DESIGN.md');
    if (!fs.existsSync(file)) continue;
    const id = slugify(folder);
    const target = path.join(targetRoot, id);
    const jsonPath = path.join(target, 'style.json');
    if (fs.existsSync(jsonPath) && JSON.parse(fs.readFileSync(jsonPath, 'utf8')).manual) { kept.push(id); continue; }
    const md = fs.readFileSync(file, 'utf8');
    const report = lint(md);
    if (report.summary.errors > 0) {
      const errors = report.findings.filter(f => f.severity === 'error').map(f => f.message).join('; ');
      skipped.push(`- **${folder}**: ${errors}`);
      continue;
    }
    const fm = frontMatter(md);
    const b = brightness(backgroundColor(fm.colors));
    const tags = b === null ? [] : [b < 0.5 ? 'dark' : 'light'];
    const name = nameFromFolder(folder);
    const json = {
      name, type: 'inspired', owner: 'VoltAgent', description: firstSentence(fm.description) || `Style inspired by the ${name} site.`,
      tags, source: { name }, attribution: { name: 'awesome-design-md', url: `${SOURCE_URL}/tree/main/design-md/${folder}`, license: 'MIT' },
      license: 'MIT',
    };
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, 'DESIGN.md'), md);
    fs.writeFileSync(jsonPath, JSON.stringify(json, null, 2) + '\n');
    added.push(id);
  }
  const report = ['# Import report', '', `Added/updated: ${added.length}`, `Kept (manually edited): ${kept.length}`,
    `Skipped (lint errors): ${skipped.length}`, '', ...skipped, ''].join('\n');
  fs.writeFileSync(path.join(root, 'scripts', 'import-report.md'), report);
  console.log(report);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
