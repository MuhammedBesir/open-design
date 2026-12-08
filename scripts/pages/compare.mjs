import { page } from './common.mjs';

export function comparePage(options = {}) {
  const body = `<section class="g-hero g-hero-cmp">
<p class="g-eyebrow">Side by side</p>
<h1 class="g-h1-sm">Compare styles</h1>
<p class="g-sub">Pick up to 6 styles and render the same preview template for each.</p>
<div class="cmp-tabs" id="tpl-tabs" role="group" aria-label="Preview template">
<button type="button" data-tpl="card" class="on">Overview</button>
<button type="button" data-tpl="landing">Landing</button>
<button type="button" data-tpl="dashboard">Dashboard</button>
<button type="button" data-tpl="mobile">Mobile</button>
<button type="button" data-tpl="editorial">Editorial</button>
</div>
</section>
<div class="g-wrap cmp-wrap">
<div class="compare-grid">
<aside class="picker cmp-picker" aria-label="Style picker">
<div class="picker-head"><h3>Styles</h3><button type="button" class="picker-reset" id="reset">Default</button></div>
<input type="search" id="search" placeholder="Search styles…" autocomplete="off" aria-label="Search styles">
<div class="picker-items" id="list"></div>
<div class="total" id="count" aria-live="polite"></div>
</aside>
<div class="cmp-stage" id="phones"><div class="empty">Pick styles from the list.</div></div>
</div></div>`;
  return page({
    title: 'Compare',
    body,
    scripts: [{ src: 'compare.js', type: 'module' }],
    root: '../',
    active: 'compare',
    counts: options.counts || {},
    chrome: 'gallery',
  });
}
