import test from 'node:test';
import assert from 'node:assert/strict';
import { generateExports, EXPORT_FILES } from '../scripts/lib/export.mjs';
import { resolveTheme } from '../scripts/lib/theme.mjs';

const SAMPLE_TOKENS = {
  colors: {
    primary: '#f2542d',
    surfaceCard: '#ffffff',
    background: '#f7f8fa',
    ink: '#16181d',
    muted: 'rgba(22, 24, 29, 0.65)',
    border: 'rgb(220, 224, 232)',
    dark: {
      background: '#0e1014',
      surfaceCard: '#171a20',
      ink: '#f1f3f7',
    },
  },
  typography: {
    body: {
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
      fontSize: '15px',
      fontWeight: 400,
      lineHeight: 1.5,
    },
    headingLg: {
      fontFamily: 'Inter, sans-serif',
      fontSize: '1.75rem',
      fontWeight: '700',
    },
  },
  rounded: {
    none: '0',
    md: '12px',
    lg: '1.25rem',
  },
  spacing: {
    4: '16px',
    base: 16,
    section: '4rem',
  },
};

test('generateExports produces all four expected files', async () => {
  const theme = resolveTheme(SAMPLE_TOKENS);
  const out = generateExports(SAMPLE_TOKENS, theme);
  assert.deepEqual(Object.keys(out).sort(), [...EXPORT_FILES].sort());

  // tokens.json (W3C DTCG)
  const json = JSON.parse(out['tokens.json']);
  assert.deepEqual(json.color.primary, { $value: '#f2542d', $type: 'color' });
  assert.deepEqual(json.color['surface-card'], { $value: '#ffffff', $type: 'color' });
  assert.deepEqual(json.color.dark['surface-card'], { $value: '#171a20', $type: 'color' });
  assert.equal(json.typography.body.$type, 'typography');
  assert.equal(json.typography.body.$value.fontFamily, "'Plus Jakarta Sans', system-ui, sans-serif");
  assert.equal(json.typography.body.$value.fontSize, '15px');
  assert.deepEqual(json.dimension.rounded.md, { $value: '12px', $type: 'dimension' });
  assert.deepEqual(json.dimension.spacing['4'], { $value: '16px', $type: 'dimension' });
  assert.deepEqual(json.dimension.spacing.base, { $value: '16', $type: 'dimension' });

  // tokens.css
  const css = out['tokens.css'];
  assert.match(css, /^:root \{/);
  assert.match(css, /--color-primary: #f2542d;/);
  assert.match(css, /--color-surface-card: #ffffff;/);
  assert.match(css, /--color-dark-background: #0e1014;/);
  assert.match(css, /--font-body: 'Plus Jakarta Sans', system-ui, sans-serif;/);
  assert.match(css, /--font-heading-lg: Inter, sans-serif;/);
  assert.match(css, /--radius-md: 12px;/);
  assert.match(css, /--space-4: 16px;/);

  // tailwind.config.js (valid ESM module)
  const tw = out['tailwind.config.js'];
  assert.match(tw, /^export default \{/);
  const mod = await import(`data:text/javascript;base64,${Buffer.from(tw, 'utf8').toString('base64')}`);
  const extend = mod.default.theme.extend;
  assert.equal(extend.colors.primary, '#f2542d');
  assert.equal(extend.colors.dark.background, '#0e1014');
  assert.deepEqual(extend.fontFamily.body, ['Plus Jakarta Sans', 'system-ui', 'sans-serif']);
  assert.equal(extend.borderRadius.md, '12px');
  assert.equal(extend.spacing['4'], '16px');
});

test('shadcn.css includes all 14 variables with hex colors and dark block', () => {
  const theme = resolveTheme({
    colors: {
      background: '#ffffff',
      ink: '#111111',
      primary: '#f2542d',
      dark: { background: '#0e1014', ink: '#f1f3f7' },
    },
    rounded: { lg: '14px' },
  });
  const shadcn = generateExports({}, theme)['shadcn.css'];
  const expectedVars = [
    '--background',
    '--foreground',
    '--card',
    '--card-foreground',
    '--primary',
    '--primary-foreground',
    '--secondary',
    '--muted',
    '--muted-foreground',
    '--accent',
    '--border',
    '--input',
    '--ring',
    '--radius',
  ];
  for (const name of expectedVars) {
    assert.ok(shadcn.includes(`${name}:`), `missing ${name}`);
  }
  const colorLines = shadcn
    .split('\n')
    .filter(line => /^\s+--[a-z-]+:\s+/.test(line) && !line.includes('--radius:'));
  assert.ok(colorLines.length >= 26, 'expected light and dark color variables');
  for (const line of colorLines) {
    assert.match(line, /:\s+#[0-9a-f]{6};$/, `non-hex color value in shadcn.css: ${line}`);
  }
  assert.match(shadcn, /--radius:\s+14px;/);
  assert.match(shadcn, /\.dark \{/);
});

test('resolveToken resolves nested token references across groups', () => {
  const tokens = {
    colors: {
      brand: '#336699',
      alias: '{colors.brand}',
      primary: '{colors.alias}',
      missing: '{colors.doesNotExist}',
    },
    typography: {
      base: { fontFamily: 'Manrope, sans-serif', fontSize: '16px' },
      body: { fontFamily: '{typography.base.fontFamily}', fontSize: '{typography.base.fontSize}' },
    },
    rounded: {
      base: '10px',
      md: '{rounded.base}',
    },
    spacing: {
      unit: '8px',
      sm: '{spacing.unit}',
    },
  };
  const out = generateExports(tokens, resolveTheme(tokens));
  const json = JSON.parse(out['tokens.json']);
  assert.equal(json.color.primary.$value, '#336699');
  assert.equal(json.color.missing, undefined);
  assert.equal(json.typography.body.$value.fontFamily, 'Manrope, sans-serif');
  assert.equal(json.typography.body.$value.fontSize, '16px');
  assert.equal(json.dimension.rounded.md.$value, '10px');
  assert.equal(json.dimension.spacing.sm.$value, '8px');
});

test('unsafe token values are skipped across all formats', () => {
  const unsafe = {
    colors: {
      safe: 'rgb(10, 20, 30)',
      cssInject: 'red;background:url(https://evil.test)',
      scriptInject: '#fff</style><script>alert(1)</script>',
      expr: 'expression(alert(1))',
    },
    typography: {
      safe: { fontFamily: 'Inter, sans-serif', fontSize: '14px' },
      badFont: { fontFamily: 'Inter;}body{display:none', fontSize: '14px' },
      badSize: { fontFamily: 'Inter', fontSize: 'calc(10px + 1vw);color:red' },
    },
    rounded: {
      safePx: '8px',
      safeRem: '0.5rem',
      safeNum: '0',
      badNegative: '-4px',
      badExpr: '10px;background:url(x)',
      badUnit: '50%',
    },
    spacing: {
      safe: '12',
      badCalc: 'calc(1rem + 2px)',
    },
  };
  const out = generateExports(unsafe, resolveTheme(unsafe));
  const json = JSON.parse(out['tokens.json']);
  assert.deepEqual(Object.keys(json.color), ['safe']);
  assert.equal(json.color.safe.$value, '#0a141e');
  assert.equal(json.typography['bad-font'], undefined);
  assert.equal(json.typography['bad-size'].$value.fontSize, undefined);
  assert.deepEqual(Object.keys(json.dimension.rounded), ['safe-px', 'safe-rem', 'safe-num']);
  assert.deepEqual(Object.keys(json.dimension.spacing), ['safe']);

  for (const content of Object.values(out)) {
    assert.ok(!content.includes('evil.test'), 'evil URL leaked');
    assert.ok(!content.includes('<script>'), 'script tag leaked');
    assert.ok(!content.includes('display:none'), 'CSS injection leaked');
    assert.ok(!content.includes('expression('), 'expression leaked');
  }
});

test('empty tokens produce valid minimal export files', () => {
  const out = generateExports({}, resolveTheme({}));
  assert.deepEqual(JSON.parse(out['tokens.json']), { color: {}, typography: {}, dimension: {} });
  assert.equal(out['tokens.css'], ':root {}\n');
  assert.match(out['tailwind.config.js'], /"extend":/);
  assert.match(out['shadcn.css'], /--background: #ffffff;/);
});
