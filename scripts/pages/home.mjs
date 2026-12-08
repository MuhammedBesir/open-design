import { escapeHtml, page, styleInfo, showcaseHtml, SITE_NAME } from './common.mjs';

const INSTALL_COMMAND = 'git clone https://github.com/MuhammedBesir/open-design ~/.open-design && mkdir -p ~/.claude/skills && ln -s ~/.open-design/skill/open-design ~/.claude/skills/open-design';

function cardHtml(style, info) {
  const j = style.json || {};
  const name = j.name || style.id;
  const description = j.description || '';
  const owner = j.owner || '';
  const original = j.type !== 'inspired';
  const type = original ? 'original' : 'inspired';
  const tags = Array.isArray(j.tags) ? j.tags.filter(t => typeof t === 'string') : [];
  const paletteText = (info.palette || []).slice(0, 5).map(p => p.value);
  const search = [name, description, owner, ...tags, ...paletteText].join(' ').toLocaleLowerCase('en');

  const desktopShowcase = showcaseHtml(info.theme, { device: 'desktop' });
  const phoneShowcase = showcaseHtml(info.theme, { device: 'mobile', size: 196 });

  const tagRow = original
    ? `<span class="card-badge">Original</span><span class="card-name">${escapeHtml(name)}</span><span class="card-arrow" aria-hidden="true">→</span>`
    : `<span class="card-name">${escapeHtml(name)}</span><span class="card-type">Inspired</span><span class="card-arrow" aria-hidden="true">→</span>`;

  return `<a class="card${original ? ' card-original' : ''}" href="style/${escapeHtml(style.id)}/" data-type="${type}" data-tag="${escapeHtml(tags.join(' '))}" data-search="${escapeHtml(search)}">
<div class="card-preview">
<div class="preview-desktop"><div class="desktop-scene">${desktopShowcase}</div></div>
<div class="preview-phone"><div class="phone-scene">${phoneShowcase}</div></div>
</div>
<div class="card-foot">${tagRow}</div>
</a>`;
}

export function homePage(styles) {
  const sorted = [...styles].sort((a, b) => {
    const tA = a.json?.type !== 'inspired' ? 0 : 1;
    const tB = b.json?.type !== 'inspired' ? 0 : 1;
    return tA - tB;
  });

  const infos = sorted.map(style => styleInfo(style));
  const cards = sorted.map((style, i) => cardHtml(style, infos[i])).join('\n');

  let originalCount = 0;
  let inspiredCount = 0;
  let lightCount = 0;
  let darkCount = 0;

  for (const style of sorted) {
    const j = style.json || {};
    const tags = Array.isArray(j.tags) ? j.tags : [];
    if (j.type === 'inspired') inspiredCount += 1;
    else originalCount += 1;
    if (tags.includes('light')) lightCount += 1;
    if (tags.includes('dark')) darkCount += 1;
  }

  const counts = {
    total: sorted.length,
    original: originalCount,
    inspired: inspiredCount,
  };

  const body = `<section class="hero-section">
<div class="hero-bg" aria-hidden="true"></div>
<div class="wrap hero-inner">
<h1>DESIGN STYLES, <span class="accent">FREE</span> AND OPEN SOURCE.</h1>
<p class="hero-sub">${sorted.length} design systems and style guides in one collection. Live preview, color palette and DESIGN.md file — free.</p>
<form class="query-box" id="search-form" role="search">
<div class="query-top">
<input type="search" id="search" placeholder="Search styles, colors or tags…" autocomplete="off" aria-label="Search styles">
</div>
<div class="query-bottom">
<div class="query-left">
<span class="query-badge">DESIGN.md</span>
<span class="query-meta">${sorted.length} styles · MIT</span>
<button type="button" class="search-clear" id="search-clear" hidden aria-label="Clear search">Clear ×</button>
</div>
<div class="query-right">
<kbd class="search-kbd" aria-hidden="true">/</kbd>
<button type="submit" class="btn-search">Search <span aria-hidden="true">→</span></button>
</div>
</div>
</form>
<div class="ai-row">
<div class="ai-left">
<span class="ai-icon" aria-hidden="true">✦</span>
<span class="ai-label">Use with Claude</span>
<code class="ai-code">"Apply the Airbnb style to this project"</code>
</div>
<a href="#claude-setup" class="ai-link">Install the skill →</a>
</div>
</div>
</section>

<section class="showcase-section" id="gallery" aria-labelledby="showcase-title">
<div class="wrap">
<div class="showcase-head">
<h2 id="showcase-title">Pick a style, apply it to your project</h2>
<ul class="features">
<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/></svg><span><b>Live</b> preview</span></li>
<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="8" height="16" rx="2"/><rect x="13" y="4" width="8" height="16" rx="2"/></svg><span><b>Compare</b> side by side</span></li>
<li><svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m4 17 6-6-6-6M12 19h8"/></svg><span>Apply with <b>Claude</b></span></li>
</ul>
</div>

<div class="tab-bar">
<div class="tabs" id="chips" role="tablist" aria-label="Style categories">
<button type="button" class="tab on" data-filter="" role="tab" aria-selected="true">All <span class="tab-count">${sorted.length}</span></button>
<button type="button" class="tab" data-filter="type:original" role="tab" aria-selected="false">Original <span class="tab-count">${originalCount}</span></button>
<button type="button" class="tab" data-filter="type:inspired" role="tab" aria-selected="false">Inspired <span class="tab-count">${inspiredCount}</span></button>
<button type="button" class="tab" data-filter="tag:light" role="tab" aria-selected="false">Light <span class="tab-count">${lightCount}</span></button>
<button type="button" class="tab" data-filter="tag:dark" role="tab" aria-selected="false">Dark <span class="tab-count">${darkCount}</span></button>
</div>
<div class="tab-right">
<span class="total" id="count" aria-live="polite"></span>
<a class="compare-link" href="compare/">Compare →</a>
</div>
</div>

<div class="grid" id="grid">${cards}</div>
<div class="empty" id="empty" hidden>No results found. Try another search or category.</div>
</div>
</section>

<section class="setup-section" id="claude-setup" aria-labelledby="setup-title">
<div class="wrap">
<div class="setup-card">
<div class="setup-top">
<div>
<span class="setup-label">CLAUDE CODE SKILL</span>
<h2 id="setup-title">Install with one command, apply it to your project</h2>
<p>Once the skill is installed, just name any style inside Claude Code to start applying it.</p>
</div>
<a class="btn-plain" href="compare/">Compare styles →</a>
</div>
<div class="command-box">
<code id="setup-command">${escapeHtml(INSTALL_COMMAND)}</code>
<button type="button" class="btn small" id="copy-setup">Copy</button>
</div>
<div class="example-prompts">
<span>Examples:</span>
<code>"Apply the Airbnb style to this project"</code>
<code>"Apply the ESTÜ Yemekhane style to this project"</code>
<code>"Extract a style from this project and submit it"</code>
</div>
</div>
</div>
</section>`;

  return page({
    title: SITE_NAME,
    body,
    scripts: ['home.js'],
    active: 'home',
    counts,
    bodyClass: 'view-desktop',
  });
}
