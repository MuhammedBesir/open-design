import { safeUrl } from '../lib/validate.mjs';
import { generateExports } from '../lib/export.mjs';
import { styleProfile } from '../lib/profile.mjs';
import { category as categoryOf } from '../lib/classify.mjs';
import { showcaseHtml, componentsHtml } from '../../site/showcase.js';
import { escapeHtml, page, styleInfo, fontLink } from './common.mjs';

const PREVIEW_TEMPLATES = [
  { id: 'card', label: 'Overview' },
  { id: 'landing', label: 'Landing' },
  { id: 'dashboard', label: 'Dashboard' },
  { id: 'mobile', label: 'Mobile' },
  { id: 'editorial', label: 'Editorial' },
];

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

// The dark variant reuses the profile builder with colors.dark merged on top,
// the same way resolveTheme builds theme.dark.
function darkProfile(style) {
  const colors = isPlainObject(style.tokens?.colors) ? style.tokens.colors : null;
  if (!colors || !isPlainObject(colors.dark)) return null;
  const { dark, ...light } = colors;
  return styleProfile({ ...style, tokens: { ...style.tokens, colors: { ...light, ...dark } } });
}

function linkOrText(name, url) {
  const safe = safeUrl(url);
  return safe ? `<a href="${escapeHtml(safe)}" rel="noopener noreferrer">${name}</a>` : name;
}

function sourceNote(json) {
  if (json.type !== 'inspired' || !json.source || !json.source.name) return '';
  const name = escapeHtml(json.source.name);
  return `<p class="sp-note">This style is inspired by the ${linkOrText(name, json.source.url)} site. It has no official affiliation with ${name}.</p>`;
}

function attributionNote(json) {
  const a = json.attribution;
  if (!a || !a.name) return '';
  const name = escapeHtml(a.name);
  return `<p class="sp-note">Content adapted from ${linkOrText(name, a.url)}${a.license ? ` · ${escapeHtml(a.license)}` : ''}.</p>`;
}

function licenseNote(json) {
  if (!json.license || typeof json.license !== 'string') return '';
  return `<p class="sp-note">License: ${escapeHtml(json.license)}</p>`;
}

function sectionHead(id, eyebrow, title, count, extra = '') {
  return `<div class="sp-head"><div><p class="g-eyebrow">${eyebrow}</p><h2 id="${id}-title">${title}${Number.isFinite(count) ? `<span class="sp-count">${count}</span>` : ''}</h2></div>${extra}</div>`;
}

function stageHtml(style, profile, dark, name, cat) {
  const safeId = escapeHtml(style.id);
  const tabs = PREVIEW_TEMPLATES.map((t, i) => `<button type="button" role="tab" class="sp-tab" id="sp-tab-${t.id}" aria-controls="sp-panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-tpl="${t.id}">${t.label}</button>`).join('');
  const render = (p, t) => showcaseHtml(p, { template: t.id, name, category: cat });
  const panels = PREVIEW_TEMPLATES.map((t, i) => `<div class="sp-panel sp-panel-${t.id}" role="tabpanel" id="sp-panel-${t.id}" aria-labelledby="sp-tab-${t.id}" tabindex="0"${i === 0 ? '' : ' hidden'}>
<div class="sp-shot sp-light">${render(profile, t)}</div>${dark ? `<div class="sp-shot sp-dark">${render(dark, t)}</div>` : ''}
</div>`).join('\n');
  const modeSwitch = dark ? `<div class="sp-mode" id="theme-switch" role="group" aria-label="Color mode">
<button type="button" data-mode="light" aria-pressed="true">Light</button><button type="button" data-mode="dark" aria-pressed="false">Dark</button></div>` : '';
  return `<section class="sp-stage" id="preview" aria-labelledby="preview-title">
${sectionHead('preview', 'Live preview', 'See it <em>in use</em>.', undefined, modeSwitch)}
<div class="sp-tabs" role="tablist" aria-label="Preview template">${tabs}</div>
<div class="g-browser sp-browser" id="showcase-area" data-theme="light">
<div class="g-browser-bar"><i></i><i></i><i></i><span class="sp-url">/style/${safeId}/<b id="sp-url-tpl">overview</b></span></div>
<div class="sp-screen">${panels}</div>
</div>
<p class="sp-hint">Drawn live from the style's tokens. Use the arrow keys to switch templates.</p>
</section>`;
}

function componentsSection(profile, dark, name, cat) {
  return `<section class="sp-sec" id="components" aria-labelledby="components-title">
${sectionHead('components', 'Components', 'Buttons, fields <em>and cards</em>')}
<div class="sp-kit sp-light">${componentsHtml(profile, { name, category: cat })}</div>${dark ? `<div class="sp-kit sp-dark">${componentsHtml(dark, { name, category: cat })}</div>` : ''}
</section>`;
}

function paletteHtml(palette) {
  if (!palette.length) return '';
  return `<section class="sp-sec" id="palette" aria-labelledby="palette-title">
${sectionHead('palette', 'Colors', 'Palette', palette.length, '<p class="sp-aside">Click a color to copy it.</p>')}
<div class="sp-palette">${palette.map(r => `<button type="button" class="sp-color color" data-copy="${escapeHtml(r.value)}" aria-label="Copy ${escapeHtml(r.name)} ${escapeHtml(r.value)}">
<span class="sp-swatch" style="background:${escapeHtml(r.value)}"></span>
<span class="sp-cname">${escapeHtml(r.name)}</span><span class="sp-cval">${escapeHtml(r.value)}</span></button>`).join('')}</div></section>`;
}

function typeHtml(typeScale) {
  if (!typeScale.length) return '';
  return `<section class="sp-sec" id="typography" aria-labelledby="typography-title">
${sectionHead('typography', 'Type scale', 'Typography', typeScale.length)}
<div class="sp-type">${typeScale.map(t => {
    const pxMatch = /^([\d.]+)px$/.exec(t.size || '');
    const sampleSize = pxMatch && parseFloat(pxMatch[1]) > 72 ? '72px' : t.size;
    // t.font, t.size and t.weight already passed the allowlists in styleInfo().
    const css = [
      t.font ? `font-family:${escapeHtml(t.font)}` : '',
      sampleSize ? `font-size:${escapeHtml(sampleSize)}` : '',
      t.weight ? `font-weight:${escapeHtml(t.weight)}` : '',
    ].filter(Boolean).join(';');
    return `<div class="sp-trow"><div class="sp-tmeta"><b>${escapeHtml(t.name)}</b>${t.font ? `<span>${escapeHtml(t.font.split(',')[0].replace(/^["']+|["']+$/g, ''))}</span>` : ''}${t.size ? `<span>${escapeHtml(t.size)}</span>` : ''}${t.weight ? `<span>${escapeHtml(t.weight)}</span>` : ''}</div>
<div class="sp-tsample" style="${css}">Aa Bb Gg Qq 0123</div></div>`;
  }).join('')}</div></section>`;
}

function iconsHtml(files, id) {
  if (!files.length) return '';
  const safeId = escapeHtml(id);
  return `<section class="sp-sec" id="icons" aria-labelledby="icons-title">
${sectionHead('icons', 'Assets', 'Icons', files.length)}
<div class="sp-icons">${files.map(d => `<div class="sp-icon">
<div class="sp-icon-box"><img src="../../styles/${safeId}/icons/${escapeHtml(d)}" alt="${escapeHtml(d)}" loading="lazy"></div>
<span class="sp-icon-name" title="${escapeHtml(d)}">${escapeHtml(d)}</span>
<a href="../../styles/${safeId}/icons/${escapeHtml(d)}" download>Download</a></div>`).join('')}</div></section>`;
}

function screensHtml(files, id) {
  if (!files.length) return '';
  const safeId = escapeHtml(id);
  const items = files.map(d => {
    const url = `../../styles/${safeId}/screens/${escapeHtml(d)}`;
    const ext = d.split('.').pop().toLowerCase();
    const inner = ['mp4', 'webm', 'mov'].includes(ext)
      ? `<video src="${url}" controls preload="metadata"></video>`
      : `<img src="${url}" alt="${escapeHtml(d)}" loading="lazy">`;
    return `<figure class="sp-screenshot">${inner}<figcaption title="${escapeHtml(d)}">${escapeHtml(d)}</figcaption></figure>`;
  }).join('');
  return `<section class="sp-sec" id="screens" aria-labelledby="screens-title">
${sectionHead('screens', 'Assets', 'Screens', files.length)}
<div class="sp-screens">${items}</div></section>`;
}

// Hand-made HTML previews shipped with the style. They stay in a sandboxed
// iframe (no same-origin) and vercel.json adds a CSP sandbox header too.
function previewsHtml(files, id) {
  const htmlFiles = files.filter(d => d.toLowerCase().endsWith('.html'));
  if (!htmlFiles.length) return '';
  const safeId = escapeHtml(id);
  return `<section class="sp-sec" id="previews" aria-labelledby="previews-title">
${sectionHead('previews', 'Made by the author', 'Preview screens', htmlFiles.length)}
<div class="sp-iframes">${htmlFiles.map(d => `<div class="g-browser sp-iframe">
<div class="g-browser-bar"><i></i><i></i><i></i><a href="../../styles/${safeId}/previews/${escapeHtml(d)}" rel="noopener">${escapeHtml(d)}</a></div>
<iframe src="../../styles/${safeId}/previews/${escapeHtml(d)}" title="${escapeHtml(d)}" loading="lazy" sandbox="allow-scripts"></iframe></div>`).join('')}</div></section>`;
}

const EXPORT_TABS = [
  { id: 'tailwind', label: 'Tailwind', file: 'tailwind.config.js' },
  { id: 'css', label: 'CSS variables', file: 'tokens.css' },
  { id: 'shadcn', label: 'shadcn/ui', file: 'shadcn.css' },
  { id: 'tokens', label: 'Design tokens', file: 'tokens.json' },
];

function exportHtml(id, exportsMap, root) {
  const safeId = escapeHtml(id);
  const first = EXPORT_TABS[0];
  const tabs = EXPORT_TABS.map((t, i) => `<button type="button" class="sp-tab" role="tab" id="export-tab-${t.id}" aria-controls="export-panel-${t.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-export-tab="${t.id}" data-file="${escapeHtml(t.file)}" data-href="${root}download/${safeId}/${escapeHtml(t.file)}">${escapeHtml(t.label)}</button>`).join('');
  const panels = EXPORT_TABS.map((t, i) => `<pre class="sp-code" id="export-panel-${t.id}" data-export-panel="${t.id}" role="tabpanel" aria-labelledby="export-tab-${t.id}" tabindex="0"${i === 0 ? '' : ' hidden'}><code>${escapeHtml(exportsMap[t.file] || '')}</code></pre>`).join('');
  const files = [...EXPORT_TABS.map(t => [t.file, `${root}download/${safeId}/${escapeHtml(t.file)}`]), [`${id}.zip`, `${root}download/${safeId}.zip`]];
  return `<section class="sp-sec" id="export" aria-labelledby="export-title">
${sectionHead('export', 'Use it in code', 'Export')}
<div class="sp-card sp-export">
<div class="sp-export-bar">
<div class="sp-tabs sp-tabs-flat" role="tablist" aria-label="Export formats">${tabs}</div>
<div class="sp-export-actions">
<button type="button" class="g-btn g-btn-sm" id="export-copy">Copy</button>
<a class="g-btn g-btn-sm g-btn-light" id="export-download" href="${root}download/${safeId}/${escapeHtml(first.file)}" download="${escapeHtml(first.file)}">Download</a>
</div>
</div>
${panels}
</div>
<ul class="sp-files" aria-label="Download files">${files.map(([file, href]) => `<li><a href="${href}" download="${escapeHtml(file)}"><span>${escapeHtml(file)}</span><span aria-hidden="true">↓</span></a></li>`).join('')}</ul>
</section>`;
}

function designMdHtml(id, body, root) {
  const safeId = escapeHtml(id);
  return `<section class="sp-sec" id="design-md" aria-labelledby="design-md-title">
${sectionHead('design-md', 'Source', 'DESIGN.md', undefined, `<div class="sp-head-actions">
<button type="button" class="g-btn g-btn-sm js-copy-md" data-path="${root}styles/${safeId}/DESIGN.md">Copy DESIGN.md</button>
<a class="g-btn g-btn-sm" href="${root}styles/${safeId}/DESIGN.md" download>Download</a></div>`)}
<details class="sp-card sp-details"><summary>Show the full DESIGN.md text</summary><pre class="sp-code">${escapeHtml(body || '')}</pre></details>
</section>`;
}

export function stylePage(style, options = {}) {
  const j = style.json || {};
  const name = j.name || style.id;
  const info = options.info || styleInfo(style);
  const theme = info.theme;
  const exportsMap = options.exports || generateExports(style.tokens, theme);
  const profile = options.profile || styleProfile(style);
  const dark = profile.hasDark ? darkProfile(style) : null;
  const cat = options.category || categoryOf(style.id, j);
  const root = '../../';
  const safeId = escapeHtml(style.id);
  const inspired = j.type === 'inspired';
  const tags = Array.isArray(j.tags) ? j.tags.filter(t => typeof t === 'string') : [];
  const sourceUrl = inspired && j.source ? safeUrl(j.source.url) : null;

  const extraHead = fontLink(options.fonts || info.fonts);
  const dots = (profile.palette || []).slice(0, 8)
    .map(c => `<i style="background:${escapeHtml(c)}" title="${escapeHtml(c)}"></i>`).join('');
  const prompt = `Apply the ${name} style to this project`;
  const notes = [sourceNote(j), attributionNote(j), inspired ? licenseNote(j) : ''].filter(Boolean).join('');

  const sections = [
    ['preview', 'Preview'],
    ['components', 'Components'],
    info.palette.length && ['palette', 'Palette'],
    info.typeScale.length && ['typography', 'Typography'],
    style.files.previews.some(d => d.toLowerCase().endsWith('.html')) && ['previews', 'Screens by the author'],
    ['export', 'Export'],
    ['design-md', 'DESIGN.md'],
  ].filter(Boolean);

  const body = `<div class="sp">
<nav class="sp-crumbs" aria-label="Breadcrumb"><a href="${root}#styles">All styles</a><span aria-hidden="true">/</span><span>${escapeHtml(cat)}</span></nav>
<section class="sp-hero" aria-labelledby="sp-title">
<p class="g-eyebrow">${escapeHtml(cat)} · ${inspired ? 'Inspired' : '<span class="sp-orig">Original</span>'}</p>
<h1 class="sp-title" id="sp-title">${escapeHtml(name)}</h1>
${j.description ? `<p class="sp-desc">${escapeHtml(j.description)}</p>` : ''}
<div class="sp-meta">${dots ? `<span class="sp-dots" aria-hidden="true">${dots}</span>` : ''}${tags.map(t => `<span class="sp-tag">${escapeHtml(t)}</span>`).join('')}${j.owner ? `<span class="sp-owner">by @${escapeHtml(j.owner)}</span>` : ''}</div>
<div class="g-ctas sp-ctas">
<a class="g-btn g-btn-light" href="${root}download/${safeId}.zip" download>Download .zip</a>
<a class="g-btn" href="${root}styles/${safeId}/DESIGN.md">View DESIGN.md</a>
${sourceUrl ? `<a class="g-btn" href="${escapeHtml(sourceUrl)}" rel="noopener noreferrer">Visit source</a>` : ''}
<a class="g-btn" href="${root}compare/?s=${encodeURIComponent(style.id)},estu-yemekhane,airbnb,linear-app">Compare</a>
</div>
<div class="g-command sp-prompt claude"><span class="g-command-label">Tell Claude</span><code id="prompt-text">${escapeHtml(`"${prompt}"`)}</code><button type="button" class="g-copy" id="copy-prompt">Copy prompt</button></div>
${notes ? `<div class="sp-notes">${notes}</div>` : ''}
</section>
<nav class="sp-toc" aria-label="On this page">${sections.map(([id, label]) => `<a href="#${id}">${label}</a>`).join('')}</nav>
${stageHtml(style, profile, dark, name, cat)}
<div class="sp-body${dark ? ' sp-has-dark' : ''}" id="sp-body" data-theme="light">
${componentsSection(profile, dark, name, cat)}
${paletteHtml(info.palette)}
${typeHtml(info.typeScale)}
${previewsHtml(style.files.previews, style.id)}
${iconsHtml(style.files.icons, style.id)}
${screensHtml(style.files.screens, style.id)}
${exportHtml(style.id, exportsMap, root)}
${designMdHtml(style.id, info.body, root)}
</div>
</div>`;

  return page({
    title: name,
    extraHead,
    body,
    scripts: ['style.js'],
    root,
    active: 'style',
    counts: options.counts || {},
    chrome: 'gallery',
  });
}
