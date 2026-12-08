import { page } from './common.mjs';

export function comparePage(options = {}) {
  const body = `<section class="page-head"><div class="wrap">
<div class="style-head">
<div class="badge-row"><span class="setup-label">SIDE-BY-SIDE COMPARE</span></div>
<h1>Compare styles</h1>
<p class="desc">Inspect up to 6 styles side by side inside the same phone frame.</p>
</div></div></section>
<div class="wrap">
<div class="compare-grid">
<aside class="picker" aria-label="Style picker">
<div class="picker-head"><h3>Styles</h3><button type="button" class="picker-reset" id="reset">Default</button></div>
<input type="search" id="search" placeholder="Search styles…" autocomplete="off" aria-label="Search styles">
<div class="picker-items" id="list"></div>
<div class="total" id="count" aria-live="polite"></div>
</aside>
<div class="phones" id="phones"><div class="empty">Pick styles from the list.</div></div>
</div></div>`;
  return page({
    title: 'Compare',
    body,
    scripts: [{ src: 'compare.js', type: 'module' }],
    root: '../',
    active: 'compare',
    counts: options.counts || {},
  });
}
