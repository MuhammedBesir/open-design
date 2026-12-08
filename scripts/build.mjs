import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';
import { readStyles } from './lib/read-style.mjs';
import { generateExports } from './lib/export.mjs';
import { styleInfo } from './pages/common.mjs';
import { styleProfile } from './lib/profile.mjs';
import { category, hue } from './lib/classify.mjs';
import { homePage } from './pages/home.mjs';
import { stylePage } from './pages/style.mjs';
import { comparePage } from './pages/compare.mjs';

const SITE_DIR = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'site');
const SITE_FILES = ['site.css', 'showcase.css', 'showcase.js', 'home.js', 'style.js', 'compare.js', 'favicon.svg', 'favicon.ico'];

function copy(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

function writeZip(styleDir, id, exportsMap = {}) {
  const entries = {};
  const walk = (dir, prefix) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(full, rel);
      else if (entry.isFile()) entries[`${id}/${rel}`] = new Uint8Array(fs.readFileSync(full));
    }
  };
  walk(styleDir, '');
  for (const [filename, content] of Object.entries(exportsMap)) {
    entries[`${id}/export/${filename}`] = new Uint8Array(Buffer.from(content, 'utf8'));
  }
  return zipSync(entries, { level: 6 });
}

const fontCache = new Map();

async function fontValid(family) {
  if (fontCache.has(family)) return fontCache.get(family);
  let valid = true;
  try {
    const url = `https://fonts.googleapis.com/css2?family=${encodeURIComponent(family)}&display=swap`;
    const response = await fetch(url, { signal: AbortSignal.timeout(4000) });
    valid = response.ok;
  } catch {
    valid = true;
  }
  fontCache.set(family, valid);
  return valid;
}

async function validateFonts(infos) {
  const families = new Set();
  for (const info of infos) for (const f of info.fonts) families.add(f);
  const valid = new Set();
  await Promise.all([...families].map(async f => {
    if (await fontValid(f)) valid.add(f);
  }));
  return valid;
}

export async function build(root = 'styles', out = 'dist') {
  const rootAbs = path.resolve(root);
  const outAbs = path.resolve(out);
  const styles = readStyles(rootAbs);
  const infos = styles.map(style => styleInfo(style));
  const validFonts = await validateFonts(infos);
  const originalCount = styles.filter(s => s.json?.type !== 'inspired').length;
  const counts = {
    total: styles.length,
    original: originalCount,
    inspired: styles.length - originalCount,
  };

  fs.rmSync(outAbs, { recursive: true, force: true });
  fs.mkdirSync(outAbs, { recursive: true });

  const data = [];
  const zips = {};

  styles.forEach((style, i) => {
    const info = infos[i];
    const dir = path.join(rootAbs, style.id);
    const exportsMap = generateExports(style.tokens, info.theme);
    copy(dir, path.join(outAbs, 'styles', style.id));
    const exportDir = path.join(outAbs, 'download', style.id);
    fs.mkdirSync(exportDir, { recursive: true });
    for (const [filename, content] of Object.entries(exportsMap)) {
      fs.writeFileSync(path.join(exportDir, filename), content);
    }
    zips[style.id] = writeZip(dir, style.id, exportsMap);

    const j = style.json || {};
    const profile = styleProfile(style);
    const cat = category(style.id, j);
    const cardFonts = [...new Set([profile.type?.displayFamily, profile.type?.family]
      .filter(f => f && validFonts.has(f)))];
    data.push({
      id: style.id,
      name: j.name || style.id,
      type: j.type === 'inspired' ? 'inspired' : 'original',
      owner: j.owner || '',
      description: j.description || '',
      tags: Array.isArray(j.tags) ? j.tags.filter(t => typeof t === 'string') : [],
      theme: info.theme,
      category: cat,
      hue: hue(profile.colors?.primary || ''),
      mode: profile.mode || 'light',
      profile,
      fonts: cardFonts,
    });

    const fonts = info.fonts.filter(f => validFonts.has(f));
    const page = stylePage(style, { info, fonts, counts, exports: exportsMap, profile, category: cat });
    fs.mkdirSync(path.join(outAbs, 'style', style.id), { recursive: true });
    fs.writeFileSync(path.join(outAbs, 'style', style.id, 'index.html'), page);
  });

  for (const [id, zip] of Object.entries(zips)) {
    fs.mkdirSync(path.join(outAbs, 'download'), { recursive: true });
    fs.writeFileSync(path.join(outAbs, 'download', `${id}.zip`), zip);
  }

  fs.writeFileSync(path.join(outAbs, 'index.html'), homePage(styles, { validFonts }));
  fs.mkdirSync(path.join(outAbs, 'compare'), { recursive: true });
  fs.writeFileSync(path.join(outAbs, 'compare', 'index.html'), comparePage({ counts }));
  fs.writeFileSync(path.join(outAbs, 'data.json'), JSON.stringify(data));

  for (const file of SITE_FILES) {
    fs.copyFileSync(path.join(SITE_DIR, file), path.join(outAbs, file));
  }

  return { styleCount: styles.length, out: outAbs };
}

const args = process.argv.slice(2);
function argValue(name, fallback) {
  const i = args.indexOf(name);
  return i !== -1 && args[i + 1] ? args[i + 1] : fallback;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const root = argValue('--root', 'styles');
  const out = argValue('--out', 'dist');
  build(root, out).then(s => {
    console.log(`Built ${s.styleCount} styles → ${s.out}`);
  }).catch(err => {
    console.error(err);
    process.exit(1);
  });
}
