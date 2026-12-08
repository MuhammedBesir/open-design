import test from 'node:test';
import assert from 'node:assert/strict';
import { stylePage } from '../scripts/pages/style.mjs';

function makeStyle(overrides = {}) {
  return {
    id: 'demo',
    json: { name: '<b>&"x"</b>', type: 'original', description: 'Desc <img src=x>', ...overrides.json },
    tokens: {
      colors: { primary: '#ff5500', ink: '#111111', bg: '#ffffff', evil: 'red;}</style><script>alert(1)</script>' },
      typography: { body: { fontFamily: 'Inter; } body { x', fontSize: '16px', fontWeight: '400' } },
      ...overrides.tokens,
    },
    body: '# Demo <script>alert(2)</script>',
    files: { previews: ['home.html'], icons: [], screens: [] },
  };
}

test('style page: v3 chrome, preview tabs and escaped name', () => {
  const html = stylePage(makeStyle());
  assert.match(html, /class="g-header"/);
  assert.match(html, /class="g-footer"/);
  assert.ok(!html.includes('id="side-menu"'), 'old sidebar chrome must be gone');
  assert.match(html, /role="tablist" aria-label="Preview template"/);
  for (const tpl of ['card', 'landing', 'dashboard', 'mobile', 'editorial']) {
    assert.match(html, new RegExp(`role="tab"[^>]*id="sp-tab-${tpl}"`), `${tpl} tab`);
    assert.match(html, new RegExp(`id="sp-panel-${tpl}"`), `${tpl} panel`);
    assert.match(html, new RegExp(`data-template="${tpl}"`), `${tpl} rendered`);
  }
  assert.match(html, /id="sp-tab-card"[^>]*>Overview</);
  assert.match(html, /aria-selected="true"/);
  assert.ok(html.includes('&lt;b&gt;&amp;&quot;x&quot;&lt;/b&gt;'), 'name must be escaped');
  assert.ok(!html.includes('<b>&"x"</b>'), 'raw name must not appear');
  assert.ok(!html.includes('<img src=x>'), 'description must be escaped');
  assert.ok(!html.includes('<script>alert'), 'no script injection');
  assert.ok(!html.includes('body { x'), 'font family must pass the allowlist');
});

test('style page: author previews stay sandboxed and exports link out', () => {
  const html = stylePage(makeStyle());
  assert.match(html, /<iframe src="\.\.\/\.\.\/styles\/demo\/previews\/home\.html"[^>]*sandbox="allow-scripts"/);
  for (const file of ['tokens.json', 'tokens.css', 'tailwind.config.js', 'shadcn.css']) {
    assert.ok(html.includes(`href="../../download/demo/${file}"`), file);
  }
  assert.ok(html.includes('href="../../download/demo.zip"'));
  assert.match(html, /Apply the &lt;b&gt;&amp;&quot;x&quot;&lt;\/b&gt; style/);
});

test('style page: dark variant gets a light/dark switch', () => {
  const plain = stylePage(makeStyle());
  assert.ok(!plain.includes('id="theme-switch"'));
  const dark = stylePage(makeStyle({ tokens: { colors: { primary: '#ff5500', ink: '#111111', bg: '#ffffff', dark: { bg: '#000000', ink: '#eeeeee' } } } }));
  assert.match(dark, /id="theme-switch"/);
  assert.match(dark, /class="sp-shot sp-dark"/);
});

test('style page: inspired style keeps source and attribution visible', () => {
  const html = stylePage(makeStyle({ json: { type: 'inspired', source: { name: 'Brand', url: 'javascript:alert(1)' }, attribution: { name: 'Repo', url: 'https://example.com', license: 'MIT' }, license: 'MIT' } }));
  assert.match(html, /no official affiliation with Brand/);
  assert.match(html, /Content adapted from <a href="https:\/\/example\.com\/?"/);
  assert.ok(!html.includes('javascript:alert'), 'unsafe source url must be dropped');
});
