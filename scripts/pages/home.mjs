import { escapeHtml, page, SITE_NAME } from './common.mjs';
import { styleProfile } from '../lib/profile.mjs';
import { category, hue, HUES, HUE_COLORS } from '../lib/classify.mjs';
import { showcaseHtml } from '../../site/showcase.js';

const INSTALL_COMMAND = 'git clone https://github.com/MuhammedBesir/open-design ~/.open-design && mkdir -p ~/.claude/skills && ln -s ~/.open-design/skill/open-design ~/.claude/skills/open-design';

function cardFonts(profile, validFonts) {
  const out = [];
  for (const f of [profile?.type?.displayFamily, profile?.type?.family]) {
    if (f && validFonts.has(f) && !out.includes(f)) out.push(f);
  }
  return out;
}

function cardHtml(style, profile, meta) {
  const j = style.json || {};
  const name = j.name || style.id;
  const original = j.type !== 'inspired';
  const description = j.description || '';
  const tags = Array.isArray(j.tags) ? j.tags.filter(t => typeof t === 'string') : [];
  const search = [name, description, ...tags, meta.category].join(' ').toLocaleLowerCase('en');
  const thumb = showcaseHtml(profile, { template: 'landing', name, category: meta.category });
  const palette = (profile.palette || []).slice(0, 6)
    .map(c => `<i style="background:${escapeHtml(c)}"></i>`).join('');

  return `<a class="g-card" href="style/${escapeHtml(style.id)}/"
 data-cat="${escapeHtml(meta.category)}" data-hue="${meta.hue}" data-mode="${meta.mode}"
 data-type="${original ? 'original' : 'inspired'}" data-name="${escapeHtml(name.toLocaleLowerCase('en'))}"
 data-search="${escapeHtml(search)}" data-fonts="${escapeHtml(meta.fonts.join('|'))}">
<div class="g-thumb">${thumb}<span class="g-cta">View style →</span></div>
<div class="g-meta">
<div class="g-meta-top"><b class="g-name">${escapeHtml(name)}</b><span class="g-badge ${original ? 'original' : ''}">${original ? 'Original' : 'Inspired'}</span><span class="g-cat">${escapeHtml(meta.category)}</span></div>
<div class="g-palette">${palette}</div>
</div>
</a>`;
}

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
  const hueCounts = new Map();
  for (const { meta } of rows) {
    catCounts.set(meta.category, (catCounts.get(meta.category) || 0) + 1);
    hueCounts.set(meta.hue, (hueCounts.get(meta.hue) || 0) + 1);
  }
  const chips = [...catCounts.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const hues = HUES.filter(h => hueCounts.has(h));

  const cards = rows.map(({ style, profile, meta }) => cardHtml(style, profile, meta)).join('\n');

  const body = `<section class="g-hero">
<p class="g-pill">${rows.length} styles · MIT · no sign-up</p>
<h1>Design styles you can <span class="g-accent">actually see</span></h1>
<p class="g-sub">Every card is drawn from the style's own DESIGN.md: its colors, type and buttons. Pick one and apply it to your project in a sentence.</p>
<form class="g-search" id="search-form" role="search">
<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#71717a" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>
<label class="g-sr" for="search">Search styles</label>
<input type="search" id="search" placeholder="Search ${rows.length} styles, colors, categories…" autocomplete="off">
<kbd class="g-kbd" aria-hidden="true">/</kbd>
</form>
</section>

<section class="g-filters" id="filters" aria-label="Filters">
<div class="g-chips" id="chips">
<button type="button" class="g-chip on" data-cat="">All <span class="n">${rows.length}</span></button>
${chips.map(([name, count]) => `<button type="button" class="g-chip" data-cat="${escapeHtml(name)}">${escapeHtml(name)} <span class="n">${count}</span></button>`).join('')}
</div>
<div class="g-filter-row">
<div class="g-hues"><span class="lbl">Color</span>
${hues.map(h => `<button type="button" class="g-hue" data-hue="${h}" aria-label="${h}" title="${h}" style="background:${HUE_COLORS[h]}"></button>`).join('')}
</div>
<div class="g-controls">
<div class="g-mode" role="group" aria-label="Mode">
<button type="button" data-mode="" class="on">All</button><button type="button" data-mode="light">Light</button><button type="button" data-mode="dark">Dark</button>
</div>
<label class="g-sort">Sort
<select id="sort"><option value="featured">Featured</option><option value="az">A–Z</option><option value="za">Z–A</option></select>
</label>
</div>
</div>
</section>

<div class="g-wrap">
<p class="g-count" id="count" aria-live="polite"></p>
<div class="g-grid" id="grid">${cards}</div>
<div class="g-empty" id="empty" hidden>
<p>No styles match those filters.</p>
<button type="button" class="g-clear" id="clear-filters">Clear filters</button>
</div>
</div>

<section class="g-setup" id="claude-setup">
<div class="g-setup-card">
<div>
<span class="g-setup-label">CLAUDE CODE SKILL</span>
<h2>Install with one command, apply it to your project</h2>
<p>Once the skill is installed, just name any style inside Claude Code to start applying it.</p>
</div>
<div class="g-setup-right">
<div class="g-command"><code id="setup-command">${escapeHtml(INSTALL_COMMAND)}</code><button type="button" class="g-copy" id="copy-setup">Copy</button></div>
<div class="g-examples"><span>Examples:</span><code>"Apply the Airbnb style to this project"</code><code>"Apply the ESTÜ Yemekhane style to this project"</code></div>
</div>
</div>
</section>`;

  return page({
    title: SITE_NAME,
    body,
    scripts: ['home.js'],
    active: 'home',
    chrome: 'gallery',
  });
}
