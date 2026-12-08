import { escapeHtml, page, SITE_NAME } from './common.mjs';
import { styleProfile } from '../lib/profile.mjs';
import { category, hue } from '../lib/classify.mjs';
import { showcaseHtml } from '../../site/showcase.js';

const INSTALL_COMMAND = 'git clone https://github.com/MuhammedBesir/open-design ~/.open-design && mkdir -p ~/.claude/skills && ln -s ~/.open-design/skill/open-design ~/.claude/skills/open-design';

function cardFonts(profile, validFonts) {
  const out = [];
  for (const f of [profile?.type?.displayFamily, profile?.type?.family]) {
    if (f && validFonts.has(f) && !out.includes(f)) out.push(f);
  }
  return out;
}

const FEATURED = ['estu-yemekhane', 'stripe', 'midnight-mono', 'spotify', 'linear-app', 'tesla'];

function paletteDots(profile) {
  return (profile.palette || []).slice(0, 5)
    .map(c => `<i style="background:${escapeHtml(c)}"></i>`).join('');
}

function cardHtml(style, profile, meta) {
  const j = style.json || {};
  const name = j.name || style.id;
  const original = j.type !== 'inspired';
  const description = j.description || '';
  const tags = Array.isArray(j.tags) ? j.tags.filter(t => typeof t === 'string') : [];
  const search = [name, description, ...tags, meta.category].join(' ').toLocaleLowerCase('en');
  const thumb = showcaseHtml(profile, { template: 'card', name, category: meta.category });

  return `<a class="g-card" href="style/${escapeHtml(style.id)}/"
 data-cat="${escapeHtml(meta.category)}" data-hue="${meta.hue}" data-mode="${meta.mode}"
 data-type="${original ? 'original' : 'inspired'}" data-name="${escapeHtml(name.toLocaleLowerCase('en'))}"
 data-search="${escapeHtml(search)}" data-fonts="${escapeHtml(meta.fonts.join('|'))}">
<div class="g-thumb">${thumb}</div>
<div class="g-meta"><b class="g-name">${escapeHtml(name)}</b>${original ? '<em class="g-orig">original</em>' : ''}<span class="g-dots" aria-hidden="true">${paletteDots(profile)}</span></div>
<span class="g-cat">${escapeHtml(meta.category)}</span>
</a>`;
}

function stageHtml(rows) {
  const picks = FEATURED.map(id => rows.find(r => r.style.id === id)).filter(Boolean);
  if (!picks.length) return '';
  const tabs = picks.map(({ style, profile, meta }, i) => {
    const name = style.json?.name || style.id;
    return `<button type="button" role="tab" id="stage-tab-${i}" aria-controls="stage-panel-${i}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" class="g-stab" data-fonts="${escapeHtml(meta.fonts.join('|'))}">
<span class="g-sdot" style="background:${escapeHtml(profile.colors?.primary || '#888')}"></span>${escapeHtml(name)}<span class="g-scat">${escapeHtml(meta.category)}</span></button>`;
  }).join('');
  const panels = picks.map(({ style, profile, meta }, i) => {
    const name = style.json?.name || style.id;
    return `<div class="g-spanel" role="tabpanel" id="stage-panel-${i}" aria-labelledby="stage-tab-${i}"${i === 0 ? '' : ' hidden'}>
<div class="g-browser-bar"><i></i><i></i><i></i><a href="style/${escapeHtml(style.id)}/">/style/${escapeHtml(style.id)}</a></div>
<div class="g-sthumb">${showcaseHtml(profile, { template: 'card', name, category: meta.category })}</div>
</div>`;
  }).join('');
  return `<section class="g-stage" aria-label="Live preview">
<div class="g-stage-copy">
<p class="g-eyebrow">Live preview</p>
<h2>One file.<br>Any product.</h2>
<p class="g-stage-sub">Colors, type, radius and buttons all come from the style's tokens. Switch styles and the page follows.</p>
<div class="g-stabs" role="tablist" aria-label="Preview a style">${tabs}</div>
</div>
<div class="g-browser">${panels}</div>
</section>`;
}

const STEPS = [
  ['01', 'Pick a style', 'Browse, search and compare styles drawn live from their tokens.', 'open-design-md.vercel.app'],
  ['02', 'Apply it', 'Tell Claude, Cursor or any agent to apply the DESIGN.md to your project.', '"Apply the Stripe style"'],
  ['03', 'Ship it', 'Export Tailwind, CSS variables, shadcn/ui or design tokens in one click.', 'tailwind.config.js'],
];

export function homePage(styles, options = {}) {
  const validFonts = options.validFonts instanceof Set ? options.validFonts : new Set(options.validFonts || []);

  const rows = styles.map(style => {
    const j = style.json || {};
    const profile = styleProfile(style);
    const meta = {
      category: category(style.id, j),
      hue: hue(profile.colors?.primary || ''),
      mode: profile.mode || 'light',
      fonts: cardFonts(profile, validFonts),
    };
    return { style, profile, meta };
  });

  const catCounts = new Map();
  for (const { meta } of rows) catCounts.set(meta.category, (catCounts.get(meta.category) || 0) + 1);
  const chips = [...catCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));

  const cards = rows.map(({ style, profile, meta }) => cardHtml(style, profile, meta)).join('\n');
  const n = rows.length;

  const body = `<section class="g-hero">
<p class="g-eyebrow">Open source · ${n} styles · free forever</p>
<h1>Give your product a style it <span class="g-pillword">deserves</span>, in one sentence.</h1>
<p class="g-sub">Browse design systems drawn live from their DESIGN.md files. Pick one, and Claude applies it to your project.</p>
<div class="g-ctas"><a class="g-btn g-btn-light" href="#styles">Browse ${n} styles</a><a class="g-btn" href="#install">Install the skill</a></div>
</section>

${stageHtml(rows)}

<section class="g-all" id="styles" aria-labelledby="all-title">
<div class="g-all-head">
<h2 id="all-title">Every style <span class="g-num" id="count">${n}</span></h2>
<form class="g-search" id="search-form" role="search">
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#737373" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
<label class="g-sr" for="search">Search styles</label>
<input type="search" id="search" placeholder="Search styles" autocomplete="off">
<kbd class="g-kbd" aria-hidden="true">/</kbd>
</form>
</div>
<div class="g-chips" id="chips" role="group" aria-label="Categories">
<button type="button" class="g-chip on" data-cat="" aria-pressed="true">All <sup>${n}</sup></button>
${chips.map(([name, count]) => `<button type="button" class="g-chip" data-cat="${escapeHtml(name)}" aria-pressed="false">${escapeHtml(name)} <sup>${count}</sup></button>`).join('')}
</div>
<div class="g-grid" id="grid">${cards}</div>
<div class="g-empty" id="empty" hidden>
<p>No styles match your search.</p>
<button type="button" class="g-btn" id="clear-filters">Clear filters</button>
</div>
</section>

<section class="g-steps" id="install" aria-label="How it works">
${STEPS.map(([num, title, text, code]) => `<div class="g-step"><span class="g-step-n">${num}</span><h3>${title}</h3><p>${text}</p><code>${escapeHtml(code)}</code></div>`).join('')}
<div class="g-command"><span class="g-command-label">Install the Claude Code skill</span><code id="setup-command">${escapeHtml(INSTALL_COMMAND)}</code><button type="button" class="g-copy" id="copy-setup">Copy</button></div>
</section>`;

  return page({
    title: SITE_NAME,
    body,
    scripts: ['home.js'],
    active: 'home',
    chrome: 'gallery',
  });
}
