import { safeUrl } from '../lib/validate.mjs';
import { generateExports } from '../lib/export.mjs';
import { escapeHtml, page, styleInfo, showcaseHtml, fontLink } from './common.mjs';

function typeLabel(type) {
  return type === 'inspired' ? 'Inspired' : 'Original';
}

function sourceNote(json) {
  if (json.type !== 'inspired' || !json.source || !json.source.name) return '';
  const name = escapeHtml(json.source.name);
  const safe = safeUrl(json.source.url);
  const link = safe
    ? `<a href="${escapeHtml(safe)}" rel="noopener noreferrer">${name}</a>`
    : name;
  return `<div class="note">This style is inspired by the ${link} site. It has no official affiliation with ${name}.</div>`;
}

function attributionNote(json) {
  const a = json.attribution;
  if (!a || !a.name) return '';
  const name = escapeHtml(a.name);
  const safe = safeUrl(a.url);
  const link = safe
    ? `<a href="${escapeHtml(safe)}" rel="noopener noreferrer">${name}</a>`
    : name;
  return `<div class="note credit">Content adapted from ${link}${a.license ? ` · ${escapeHtml(a.license)}` : ''}.</div>`;
}

function paletteHtml(palette) {
  if (!palette.length) return '';
  return `<section class="section" id="palette"><h2>Palette<span class="count">${palette.length}</span></h2><p class="section-sub">Click a color to copy it.</p>
<div class="palette">${palette.map(r => `<button type="button" class="color" data-copy="${escapeHtml(r.value)}" title="${escapeHtml(r.name)} (${escapeHtml(r.value)}) — Copy">
<span class="swatch" style="background:${escapeHtml(r.value)}"></span>
<span class="name">${escapeHtml(r.name)}</span><span class="value">${escapeHtml(r.value)}</span></button>`).join('')}</div></section>`;
}

function typeHtml(typeScale) {
  if (!typeScale.length) return '';
  return `<section class="section" id="typography"><h2>Typography<span class="count">${typeScale.length}</span></h2><div class="type-list">${typeScale.map(t => {
    const pxMatch = /^([\d.]+)px$/.exec(t.size || '');
    const sampleSize = pxMatch && parseFloat(pxMatch[1]) > 72 ? '72px' : t.size;
    const style = [
      t.font ? `font-family:${escapeHtml(t.font)}` : '',
      sampleSize ? `font-size:${escapeHtml(sampleSize)}` : '',
      t.weight ? `font-weight:${escapeHtml(t.weight)}` : '',
    ].filter(Boolean).join(';');
    return `<div class="type-card"><div class="sample" style="${style}">Aa Bb Gg Qq 0123</div>
<div class="info"><b>${escapeHtml(t.name)}</b>${t.font ? `<span>${escapeHtml(t.font.split(',')[0].replace(/^["']+|["']+$/g, ''))}</span>` : ''}${t.size ? `<span>${escapeHtml(t.size)}</span>` : ''}${t.weight ? `<span>${escapeHtml(t.weight)}</span>` : ''}</div></div>`;
  }).join('')}</div></section>`;
}

function iconsHtml(files, id) {
  if (!files.length) return '';
  const safeId = escapeHtml(id);
  return `<section class="section" id="icons"><h2>Icons<span class="count">${files.length}</span></h2>
<div class="icon-grid">${files.map(d => `<div class="icon">
<div class="icon-box"><img src="../../styles/${safeId}/icons/${escapeHtml(d)}" alt="${escapeHtml(d)}" loading="lazy"></div>
<span class="name" title="${escapeHtml(d)}">${escapeHtml(d)}</span>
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
    return `<div class="screen">${inner}<div class="name" title="${escapeHtml(d)}">${escapeHtml(d)}</div></div>`;
  }).join('');
  return `<section class="section" id="screens"><h2>Screens<span class="count">${files.length}</span></h2><div class="screen-grid">${items}</div></section>`;
}

function previewsHtml(files, id) {
  const htmlFiles = files.filter(d => d.toLowerCase().endsWith('.html'));
  if (!htmlFiles.length) return '';
  const safeId = escapeHtml(id);
  return `<section class="section" id="previews"><h2>Preview screens<span class="count">${htmlFiles.length}</span></h2>
<div class="preview-list">${htmlFiles.map(d => `<div class="preview-frame">
<div class="bar"><i></i><i></i><i></i><span>${escapeHtml(d)}</span></div>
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
  const tabs = EXPORT_TABS.map((t, i) => `<button type="button" class="tab${i === 0 ? ' on' : ''}" role="tab" aria-selected="${i === 0 ? 'true' : 'false'}" data-export-tab="${t.id}" data-file="${escapeHtml(t.file)}" data-href="${root}download/${safeId}/${escapeHtml(t.file)}">${escapeHtml(t.label)}</button>`).join('');
  const panels = EXPORT_TABS.map((t, i) => `<pre class="export-code" data-export-panel="${t.id}" role="tabpanel"${i === 0 ? '' : ' hidden'}><code>${escapeHtml(exportsMap[t.file] || '')}</code></pre>`).join('');
  return `<section class="section" id="export"><h2>Export</h2>
<div class="export-card">
<div class="export-bar">
<div class="tabs" role="tablist" aria-label="Export formats">${tabs}</div>
<div class="export-actions">
<button type="button" class="btn small" id="export-copy">Copy</button>
<a class="btn small plain" id="export-download" href="${root}download/${safeId}/${escapeHtml(first.file)}" download="${escapeHtml(first.file)}">Download</a>
</div>
</div>
${panels}
</div></section>`;
}

export function stylePage(style, options = {}) {
  const j = style.json || {};
  const name = j.name || style.id;
  const info = options.info || styleInfo(style);
  const theme = info.theme;
  const exportsMap = options.exports || generateExports(style.tokens, theme);
  const root = '../../';
  const safeId = escapeHtml(style.id);
  const tags = Array.isArray(j.tags) ? j.tags.filter(t => typeof t === 'string') : [];

  const extraHead = fontLink(options.fonts || info.fonts);
  const showcaseBlock = `<section class="section" id="showcase">
<div class="section-head"><h2>Mockup preview</h2>${theme.dark ? `<div class="theme-switch" id="theme-switch">
<button type="button" data-mode="light" class="on">Day</button><button type="button" data-mode="dark">Night</button></div>` : ''}</div>
<div class="showcase-area" id="showcase-area" data-theme="light">
<div class="showcase-frame showcase-frame-phone"><span class="tag">Phone</span><div class="frame-wrap">${showcaseHtml(theme, { device: 'mobile', size: 416 })}</div></div>
<div class="showcase-frame showcase-frame-desktop"><span class="tag">Desktop</span><div class="frame-wrap frame-wrap-desktop">${showcaseHtml(theme, { device: 'desktop' })}</div></div>
</div></section>`;

  const claude = `<div class="claude-wrap"><div class="claude">
<div class="claude-text"><span class="claude-label">Tell Claude</span><code>"Apply the ${escapeHtml(name)} style to this project"</code></div>
<div class="claude-actions">
<button type="button" class="btn small" id="copy-prompt">Copy</button>
<button type="button" class="btn small claude-plain js-copy-md" id="copy-md" data-path="${root}styles/${safeId}/DESIGN.md">Copy DESIGN.md</button>
<a class="btn small claude-plain" href="${root}styles/${safeId}/DESIGN.md" download>Download DESIGN.md</a>
<a class="btn small claude-plain" href="${root}download/${safeId}.zip" download>Download .zip</a>
</div></div></div>`;

  const actions = `<section class="section" id="files"><h2>Files</h2><div class="actions">
<button type="button" class="btn js-copy-md" data-path="${root}styles/${safeId}/DESIGN.md">Copy DESIGN.md</button>
<a class="btn plain" href="${root}styles/${safeId}/DESIGN.md" download>Download DESIGN.md</a>
<a class="btn plain" href="${root}download/${safeId}.zip" download>Download all (.zip)</a>
<a class="btn plain" href="${root}compare/?s=${encodeURIComponent(style.id)},estu-yemekhane,airbnb,linear-app">Open in compare →</a>
</div>
<details class="detail"><summary>DESIGN.md text</summary><pre>${escapeHtml(info.body || '')}</pre></details>
</section>`;

  const notes = [sourceNote(j), attributionNote(j)].filter(Boolean).join('');
  const body = `<section class="page-head"><div class="wrap">
<div class="style-head">
<div class="badge-row"><span class="badge ${j.type === 'inspired' ? 'inspired' : 'original'}">${typeLabel(j.type)}</span>
${tags.map(t => `<span class="tag">${escapeHtml(t)}</span>`).join('')}
${j.owner ? `<span class="owner">@${escapeHtml(j.owner)}</span>` : ''}</div>
<h1>${escapeHtml(name)}</h1>
${j.description ? `<p class="desc">${escapeHtml(j.description)}</p>` : ''}
${notes ? `<div class="notes">${notes}</div>` : ''}
</div></div></section>
<div class="wrap style-body">
${claude}
${showcaseBlock}
${previewsHtml(style.files.previews, style.id)}
${paletteHtml(info.palette)}
${typeHtml(info.typeScale)}
${iconsHtml(style.files.icons, style.id)}
${screensHtml(style.files.screens, style.id)}
${exportHtml(style.id, exportsMap, root)}
${actions}
</div>`;

  return page({
    title: name,
    extraHead,
    body,
    scripts: ['style.js'],
    root,
    active: 'style',
    counts: options.counts || {},
  });
}
