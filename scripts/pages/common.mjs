import { resolveTheme, fonts, resolveToken, contrast, parseColor, formatColor, FONT_FAMILY_RE } from '../lib/theme.mjs';
import { legacyShowcaseHtml } from '../../site/showcase.js';

export const SITE_NAME = 'Open Design';
export const REPO_URL = 'https://github.com/MuhammedBesir/open-design';
export const SITE_URL = 'https://open-design-md.vercel.app';

const ESCAPE_MAP = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ESCAPE_MAP[c]);
}

function tabColors(t) {
  const tab = t.card ?? t.bg ?? '#fff';
  let tabon = t.p ?? t.ink ?? '#000';
  if ((contrast(t.p, tab) ?? 0) < 2) {
    tabon = (contrast(t.ink, tab) ?? 0) >= 3 ? t.ink : (t.onp ?? '#fff');
  }
  return { tab, tabon };
}

function fixHeaderInk(theme, match) {
  if (match && match.headerInk !== undefined) return;
  const c = parseColor(theme.hd);
  if (!c) return;
  const white = contrast('#ffffff', theme.hd);
  if (white === null || white < 3) return;
  const mx = Math.max(c.r, c.g, c.b);
  const mn = Math.min(c.r, c.g, c.b);
  const l = (mx + mn) / 510;
  const saturation = mx === mn ? 0 : (mx - mn) / 255 / (1 - Math.abs(2 * l - 1));
  if (saturation >= 0.35 && l <= 0.8) theme.hdink = '#fff';
}

export function prepareTheme(tokens, match) {
  const theme = resolveTheme(tokens, match);
  Object.assign(theme, tabColors(theme));
  fixHeaderInk(theme, match);
  if (theme.dark) {
    Object.assign(theme.dark, tabColors(theme.dark));
    fixHeaderInk(theme.dark, match);
  }
  return theme;
}

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function listColors(tokens, colors, prefix = '') {
  const list = [];
  for (const [name, value] of Object.entries(colors || {})) {
    if (name === 'dark' || isPlainObject(value)) continue;
    const resolved = resolveToken(tokens, value);
    const color = parseColor(resolved);
    if (color === null) continue;
    // Security: canonical color instead of the raw value.
    list.push({ name: `${prefix}${name}`, value: formatColor(color) });
  }
  return list;
}

// Security: values bound for CSS return empty unless they match the pattern.
function safeCss(value, pattern) {
  const s = String(value ?? '').trim();
  return pattern.test(s) ? s : '';
}

export function styleInfo(style) {
  const json = style.json || {};
  const theme = prepareTheme(style.tokens, json.preview);
  const darkColors = isPlainObject(style.tokens?.colors?.dark) ? style.tokens.colors.dark : null;
  const palette = [
    ...listColors(style.tokens, style.tokens?.colors),
    ...listColors(style.tokens, darkColors, 'dark.'),
  ];
  const typeScale = [];
  const typeEntries = isPlainObject(style.tokens?.typography) ? style.tokens.typography : {};
  for (const [name, entry] of Object.entries(typeEntries)) {
    if (!isPlainObject(entry)) continue;
    typeScale.push({
      name,
      font: safeCss(resolveToken(style.tokens, entry.fontFamily ?? entry.font_family ?? ''), FONT_FAMILY_RE),
      size: safeCss(resolveToken(style.tokens, entry.fontSize ?? entry.font_size ?? ''), /^\d+(\.\d+)?(px|rem|em)?$/),
      weight: safeCss(resolveToken(style.tokens, entry.fontWeight ?? entry.font_weight ?? ''), /^\d{1,4}$|^(normal|bold)$/),
    });
    if (typeScale.length >= 14) break;
  }
  return {
    theme,
    fonts: fonts(style.tokens),
    palette,
    typeScale,
    body: style.body || '',
  };
}

export function fontLink(fontList) {
  const families = [...new Set((fontList || []).map(f => String(f).trim().replace(/^['"]+|['"]+$/g, '')).filter(Boolean))].slice(0, 8);
  if (!families.length) return '';
  const query = families.map(f => `family=${encodeURIComponent(f)}:wght@400;500;600;700;800`).join('&');
  return `<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?${query}&display=swap" rel="stylesheet">`;
}

const SITE_FONT_LINK = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">';

const ICON_GRID = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>';
const ICON_STAR = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.4 5.4 5.9.7-4.4 4 1.2 5.9L12 16l-5.1 3 1.2-5.9-4.4-4 5.9-.7Z"/></svg>';
const ICON_LAYERS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 9 4.5-9 4.5-9-4.5Z"/><path d="m3 12 9 4.5 9-4.5"/><path d="m3 16.5 9 4.5 9-4.5"/></svg>';
const ICON_COMPARE = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg>';
const ICON_PLUS = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v8M8 12h8"/></svg>';
const ICON_GH = '<svg width="15" height="15" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true"><path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
const ICON_TERMINAL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 17 6-6-6-6M12 19h8"/></svg>';
const ICON_DESKTOP = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></svg>';
const ICON_PHONE = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="6" y="2" width="12" height="20" rx="2.5"/><path d="M10 18h4"/></svg>';

function countText(value) {
  return Number.isFinite(value) ? `<span class="side-count">${value}</span>` : '';
}

function sideMenuHtml(root, active, counts = {}) {
  const homeHref = root || './';
  const allHref = homeHref;
  const originalHref = `${homeHref}?filter=type:original#gallery`;
  const inspiredHref = `${homeHref}?filter=type:inspired#gallery`;
  const compareHref = `${root}compare/`;
  const skillHref = `${homeHref}#claude-setup`;

  return `<aside class="side" id="side-menu" aria-label="Sidebar">
<div class="side-top">
<a class="brand" href="${homeHref}" aria-label="${SITE_NAME} home"><span class="brand-dot" aria-hidden="true"></span><span class="brand-thin">open</span><span class="brand-bold">design</span></a>
<button type="button" class="side-close" id="side-close" aria-label="Close menu">×</button>
</div>
<nav class="side-nav">
<div class="side-group">
<div class="side-heading">DISCOVER</div>
<a href="${allHref}" class="side-link${active === 'home' ? ' on' : ''}" data-side-filter=""><span class="side-lead">${ICON_GRID}<span>All styles</span></span>${countText(counts.total)}</a>
<a href="${originalHref}" class="side-link" data-side-filter="type:original"><span class="side-lead">${ICON_STAR}<span>Original</span></span>${countText(counts.original)}</a>
<a href="${inspiredHref}" class="side-link" data-side-filter="type:inspired"><span class="side-lead">${ICON_LAYERS}<span>Inspired</span></span>${countText(counts.inspired)}</a>
<a href="${compareHref}" class="side-link${active === 'compare' ? ' on' : ''}"><span class="side-lead">${ICON_COMPARE}<span>Compare</span></span></a>
</div>
<div class="side-group">
<div class="side-heading">CONTRIBUTE</div>
<a href="${REPO_URL}/blob/main/CONTRIBUTING.md" class="side-link" rel="noopener noreferrer"><span class="side-lead">${ICON_PLUS}<span>Add a style</span></span></a>
<a href="${REPO_URL}" class="side-link" rel="noopener noreferrer"><span class="side-lead">${ICON_GH}<span>GitHub repo</span></span></a>
</div>
<div class="side-group">
<div class="side-heading">CLAUDE</div>
<a href="${skillHref}" class="side-link" id="side-skill-link"><span class="side-lead">${ICON_TERMINAL}<span>Install skill</span></span></a>
</div>
</nav>
</aside>
<div class="side-overlay" id="side-overlay" hidden></div>`;
}

function topBarHtml(root, active, title) {
  const homeHref = root || './';
  const middle = active === 'home'
    ? `<div class="view-tabs" id="view-switch" role="group" aria-label="Preview size">
<button type="button" class="view-tab on" data-view="desktop" aria-pressed="true">${ICON_DESKTOP}<span>Desktop</span></button>
<button type="button" class="view-tab" data-view="mobile" aria-pressed="false">${ICON_PHONE}<span>Mobile</span></button>
</div>`
    : `<div class="topbar-crumbs">
<a href="${homeHref}" class="topbar-back">← All styles</a>
<span class="topbar-sep" aria-hidden="true">/</span>
<span class="topbar-page">${escapeHtml(title)}</span>
</div>`;

  return `<header class="topbar${active === 'home' ? ' topbar-home' : ''}">
<div class="topbar-left">
<button type="button" class="menu-button" id="menu-button" aria-label="Open menu" aria-expanded="false" aria-controls="side-menu">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>
</button>
<a class="brand brand-mobile" href="${homeHref}"><span class="brand-dot" aria-hidden="true"></span><span class="brand-thin">open</span><span class="brand-bold">design</span></a>
</div>
<div class="topbar-center">${middle}</div>
<div class="topbar-right">
<a href="${REPO_URL}" rel="noopener noreferrer" class="topbar-gh">${ICON_GH}<span>GitHub</span></a>
</div>
</header>`;
}

const SHELL_SCRIPT = `<script>(function(){
var d=document.getElementById('menu-button'),m=document.getElementById('side-menu'),k=document.getElementById('side-close'),p=document.getElementById('side-overlay');
if(!d||!m)return;
function open(state){
  document.body.classList.toggle('side-open',state);
  d.setAttribute('aria-expanded',state?'true':'false');
  if(p)p.hidden=!state;
}
d.addEventListener('click',function(){open(!document.body.classList.contains('side-open'));});
if(k)k.addEventListener('click',function(){open(false);});
if(p)p.addEventListener('click',function(){open(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape')open(false);});
m.querySelectorAll('a').forEach(function(a){a.addEventListener('click',function(){if(window.innerWidth<960)open(false);});});
})();</script>`;

const ICON_STAR_FILL = '<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z"/></svg>';

const GALLERY_FONT_LINK = '<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin><link href="https://fonts.googleapis.com/css2?family=Inter+Tight:wght@400;500;600&family=Instrument+Serif:ital@1&family=JetBrains+Mono:wght@400;500;600&display=swap" rel="stylesheet">';

function galleryHeaderHtml(root, active) {
  const navRoot = root || './';
  const links = [
    ['Styles', `${navRoot}#styles`, 'home'],
    ['Compare', `${navRoot}compare/`, 'compare'],
    ['CLI & MCP', `${REPO_URL}/tree/main/cli`, null],
    ['Contribute', `${REPO_URL}/blob/main/CONTRIBUTING.md`, null],
  ];
  return `<header class="g-header">
<a class="g-brand" href="${navRoot}" aria-label="${SITE_NAME} home"><span class="g-brand-dot" aria-hidden="true"></span>open design</a>
<nav class="g-nav" aria-label="Main">${links.map(([label, href, key]) =>
    `<a href="${escapeHtml(href)}"${key && active === key ? ' aria-current="page"' : ''}${key ? '' : ' rel="noopener noreferrer"'}>${label}</a>`).join('')
  }</nav>
<div class="g-head-actions"><a class="g-btn g-btn-sm" href="${REPO_URL}" rel="noopener noreferrer">GitHub</a><a class="g-btn g-btn-sm g-btn-light" href="${navRoot}#styles">Browse styles</a></div>
</header>`;
}

function galleryFooterHtml(root) {
  const navRoot = root || './';
  const col = (label, links) => `<nav class="g-fcol" aria-label="${label}"><span>${label}</span>${links.map(([text, href, ext]) =>
    `<a href="${escapeHtml(href)}"${ext ? ' rel="noopener noreferrer"' : ''}>${text}</a>`).join('')}</nav>`;
  const submit = `${REPO_URL}/issues/new?template=new-style.yml`;
  return `<footer class="g-footer">
<div class="g-fcta">
<div><h2>Bring your own <em>style</em>.</h2><p>Send a pull request or fill a short form. We check the tokens, draw the previews and add it to the gallery.</p></div>
<div class="g-ctas"><a class="g-btn g-btn-light" href="${escapeHtml(submit)}" rel="noopener noreferrer">Submit a style</a><a class="g-btn" href="${REPO_URL}" rel="noopener noreferrer">Star on GitHub</a></div>
</div>
<div class="g-fcols">
<div class="g-fbrand"><a class="g-brand" href="${navRoot}"><span class="g-brand-dot" aria-hidden="true"></span>open design</a><p>A free, open collection of DESIGN.md styles for Claude, Cursor and any coding agent.</p></div>
${col('Product', [['Styles', `${navRoot}#styles`], ['Compare', `${navRoot}compare/`], ['CLI &amp; MCP', `${REPO_URL}/tree/main/cli`, 1], ['Claude skill', `${REPO_URL}/tree/main/skill/open-design`, 1]])}
${col('Resources', [['DESIGN.md format', 'https://github.com/google-labs-code/design.md', 1], ['Contributing', `${REPO_URL}/blob/main/CONTRIBUTING.md`, 1], ['Roadmap', `${REPO_URL}/blob/main/docs/roadmap.md`, 1]])}
${col('Community', [['GitHub', REPO_URL, 1], ['Submit a style', submit, 1], ['Issues', `${REPO_URL}/issues`, 1]])}
</div>
<div class="g-wordmark" aria-hidden="true">open design</div>
<div class="g-fbottom"><span>MIT licensed · Built on <a href="https://github.com/VoltAgent/awesome-design-md" rel="noopener noreferrer">awesome-design-md</a>, <a href="https://github.com/google-labs-code/design.md" rel="noopener noreferrer">Google DESIGN.md</a> and <a href="https://github.com/dembrandt/dembrandt" rel="noopener noreferrer">dembrandt</a></span><span>Inspired styles are not affiliated with their brands.</span></div>
</footer>`;
}

export function page({ title, extraHead = '', body, scripts = [], root = '', active = '', counts = {}, bodyClass = '', chrome = 'sidebar' }) {
  if (chrome === 'gallery') {
    return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title === SITE_NAME ? SITE_NAME : `${escapeHtml(title)} — ${SITE_NAME}`}</title>
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="${root}favicon.ico" sizes="32x32">
${GALLERY_FONT_LINK}
<link rel="stylesheet" href="${root}site.css">
<link rel="stylesheet" href="${root}showcase.css">
${extraHead}</head><body class="g-body">
<div class="g-shell">
${galleryHeaderHtml(root, active)}
<main class="g-main">${body}</main>
${galleryFooterHtml(root)}
</div>
${scripts.map(s => {
    if (typeof s === 'string') return `<script src="${root}${s}"></script>`;
    const type = s.type === 'module' ? ' type="module"' : '';
    return `<script${type} src="${root}${s.src}"></script>`;
  }).join('\n')}
</body></html>\n`;
  }
  const cls = bodyClass ? ` class="${escapeHtml(bodyClass)}"` : '';
  return `<!doctype html><html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${title === SITE_NAME ? SITE_NAME : `${escapeHtml(title)} — ${SITE_NAME}`}</title>
<link rel="icon" href="${root}favicon.svg" type="image/svg+xml">
<link rel="alternate icon" href="${root}favicon.ico" sizes="32x32">
${SITE_FONT_LINK}
<link rel="stylesheet" href="${root}site.css">
<link rel="stylesheet" href="${root}showcase.css">
${extraHead}</head><body${cls}>
<div class="shell">
${sideMenuHtml(root, active, counts)}
<div class="main-column">
${topBarHtml(root, active, title)}
<main class="content">${body}</main>
<footer class="footer"><div class="wrap"><div class="footer-left"><b>${SITE_NAME}</b><span>Open source · MIT</span></div><div class="footer-right">Inspired by: <a href="https://github.com/VoltAgent/awesome-design-md" rel="noopener noreferrer">awesome-design-md</a> · <a href="https://github.com/google-labs-code/design.md" rel="noopener noreferrer">Google DESIGN.md</a></div></div></footer>
</div>
</div>
${SHELL_SCRIPT}
${scripts.map(s => {
  if (typeof s === 'string') return `<script src="${root}${s}"></script>`;
  const type = s.type === 'module' ? ' type="module"' : '';
  return `<script${type} src="${root}${s.src}"></script>`;
}).join('\n')}
</body></html>\n`;
}

// The style detail page still renders the original phone/desktop mockups.
export { legacyShowcaseHtml as showcaseHtml };
