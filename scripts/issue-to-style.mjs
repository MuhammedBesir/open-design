import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { safeUrl } from './lib/validate.mjs';

const ID_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

function normalizeLabel(label) {
  return label.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const LABEL_KEYS = {
  stylename: 'name',
  kind: 'kind',
  websiteurl: 'url',
  url: 'url',
  designmd: 'designMd',
  shortdescription: 'description',
  description: 'description',
  license: 'license',
};

// GitHub issue forms render each field as "### <label>" followed by its value.
export function parseIssueForm(body) {
  const fields = {};
  if (typeof body !== 'string' || !body.trim()) return fields;
  const sections = body.split(/^###\s+/m).slice(1);
  for (const section of sections) {
    const newline = section.indexOf('\n');
    if (newline === -1) continue;
    const label = section.slice(0, newline).trim();
    let value = section.slice(newline + 1);
    value = value.replace(/\n?-{3,}\s*$/, '').trim();
    const key = LABEL_KEYS[normalizeLabel(label)];
    if (key && fields[key] === undefined) fields[key] = value;
  }
  return fields;
}

export function styleIdFromName(name) {
  if (typeof name !== 'string' || !name.trim()) throw new Error('Style name is required.');
  const id = name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
  if (!ID_RE.test(id)) {
    throw new Error(`Cannot build a valid style id from "${name}". Use letters, digits and spaces.`);
  }
  return id;
}

function detectKind(value) {
  const v = String(value || '').toLowerCase();
  if (v.includes('url') || v.includes('website') || v.includes('extract')) return 'url';
  if (v.includes('design')) return 'design-md';
  return null;
}

function stripCodeFence(text) {
  const trimmed = text.trim();
  const match = trimmed.match(/^```[a-zA-Z]*\n([\s\S]*?)\n?```$/);
  return match ? match[1].trim() : trimmed;
}

// Turns a parsed issue form into a validated submission object.
export function parseSubmission(body) {
  const fields = parseIssueForm(body);
  // Single line, no control characters, so it is safe in workflow outputs.
  const name = (fields.name || '').split('\n')[0].replace(/[\u0000-\u001f\u007f]/g, '').replace(/\s+/g, ' ').trim().slice(0, 60);
  if (!name) throw new Error('The "Style name" field is required.');

  const kind = detectKind(fields.kind);
  if (!kind) throw new Error('The "Kind" field must be one of the dropdown options.');

  let url = null;
  if (kind === 'url') {
    url = safeUrl(fields.url);
    if (!url) throw new Error('The "Website URL" field must be a valid http:// or https:// URL.');
  }

  let designMd = null;
  if (kind === 'design-md') {
    designMd = stripCodeFence(fields.designMd || '');
    if (!designMd) throw new Error('The "DESIGN.md" field is required.');
  }

  const description = (fields.description || '').trim();
  if (!description) throw new Error('The "Short description" field is required.');

  if (!/\[x\]|\[X\]/.test(fields.license || '')) {
    throw new Error('The license confirmation checkbox must be checked.');
  }

  return { id: styleIdFromName(name), name, kind, url, description, designMd };
}

export function buildStyleJson(submission, owner) {
  const json = {
    name: submission.name,
    type: submission.kind === 'url' ? 'inspired' : 'original',
    owner,
    description: submission.description,
    tags: [],
    attribution: null,
    license: 'MIT',
    manual: true,
  };
  if (submission.kind === 'url') {
    json.source = { name: new URL(submission.url).hostname, url: submission.url };
  }
  return json;
}

function usage() {
  console.error('Usage:');
  console.error('  ISSUE_BODY="..." node scripts/issue-to-style.mjs parse');
  console.error('  ISSUE_BODY="..." ISSUE_AUTHOR="login" [DESIGN_MD_FILE=path] node scripts/issue-to-style.mjs build');
}

function readSubmission() {
  const body = process.env.ISSUE_BODY;
  if (!body) {
    console.error('ISSUE_BODY environment variable is required.');
    usage();
    process.exit(1);
  }
  return parseSubmission(body);
}

function main(argv) {
  const command = argv[2];
  if (command === 'parse') {
    const sub = readSubmission();
    process.stdout.write(`${JSON.stringify({ id: sub.id, name: sub.name, kind: sub.kind, url: sub.url })}\n`);
    return;
  }
  if (command === 'build') {
    const sub = readSubmission();
    const owner = process.env.ISSUE_AUTHOR;
    if (!owner) {
      console.error('ISSUE_AUTHOR environment variable is required.');
      process.exit(1);
    }
    let designMd = sub.designMd;
    if (sub.kind === 'url') {
      const file = process.env.DESIGN_MD_FILE;
      if (!file || !fs.existsSync(file)) {
        console.error('DESIGN_MD_FILE must point to the DESIGN.md produced by dembrandt.');
        process.exit(1);
      }
      designMd = fs.readFileSync(file, 'utf8').trim();
    }
    if (!designMd) {
      console.error('No DESIGN.md content available.');
      process.exit(1);
    }
    const dir = path.join('styles', sub.id);
    if (fs.existsSync(dir)) {
      console.error(`styles/${sub.id} already exists.`);
      process.exit(1);
    }
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'DESIGN.md'), `${designMd}\n`);
    fs.writeFileSync(path.join(dir, 'style.json'), `${JSON.stringify(buildStyleJson(sub, owner), null, 2)}\n`);
    process.stdout.write(`${sub.id}\n`);
    return;
  }
  usage();
  process.exit(1);
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  try {
    main(process.argv);
  } catch (error) {
    console.error(error.message);
    process.exit(1);
  }
}
