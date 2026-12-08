import test from 'node:test';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { readStyle } from '../scripts/lib/read-style.mjs';
import { styleProfile } from '../scripts/lib/profile.mjs';

const F = path.resolve(path.dirname(fileURLToPath(import.meta.url)), 'fixtures');
const load = name => readStyle(path.join(F, name));

test('styleProfile returns palette, type and mode for a real style', () => {
  const p = styleProfile(load('airbnb'));
  assert.equal(p.mode, 'light');
  assert.ok(Array.isArray(p.palette));
  assert.ok(p.palette.length >= 3 && p.palette.length <= 8);
  for (const c of p.palette) assert.match(c, /^#[0-9a-f]{6}$/);
  assert.equal(p.colors.primary, '#ff385c');
  assert.ok(p.type.displayFont);
  assert.ok(p.type.font);
  assert.ok(p.radius.md);
  assert.ok(p.button.primary.bg);
  assert.ok(p.button.primary.ink);
  assert.ok(p.card.bg);
});

test('styleProfile uses component tokens when present', () => {
  const style = {
    json: {},
    tokens: {
      colors: { primary: '#123456', 'on-primary': '#ffffff', background: '#ffffff', ink: '#111111', surface: '#f5f5f5', line: '#dddddd' },
      typography: {
        display: { fontFamily: 'Inter', fontSize: '48px', fontWeight: 300, letterSpacing: '-1px', textTransform: 'uppercase' },
        body: { fontFamily: 'Inter', fontSize: '15px', fontWeight: 400 },
        button: { fontFamily: 'Inter', fontWeight: 600, textTransform: 'uppercase' },
      },
      rounded: { sm: '4px', md: '8px', lg: '12px', pill: '9999px' },
      components: {
        'button-primary': {
          backgroundColor: '{colors.primary}', textColor: '{colors.on-primary}',
          typography: '{typography.button}', rounded: '{rounded.pill}', padding: '8px 16px',
        },
        card: { backgroundColor: '{colors.surface}', textColor: '{colors.ink}', rounded: '{rounded.lg}', padding: '24px' },
      },
    },
  };
  const p = styleProfile(style);
  assert.equal(p.button.primary.bg, '#123456');
  assert.equal(p.button.primary.ink, '#ffffff');
  assert.equal(p.button.primary.radius, '400px');
  assert.equal(p.button.primary.padding, '8px 16px');
  assert.equal(p.button.primary.uppercase, true);
  assert.equal(p.button.primary.weight, 600);
  assert.equal(p.card.bg, '#f5f5f5');
  assert.equal(p.card.radius, '12px');
  assert.equal(p.type.transform, 'uppercase');
  assert.equal(p.type.weight, 300);
  assert.ok(p.type.tracking.startsWith('-'));
  assert.ok(parseFloat(p.type.tracking) >= -0.08);
});

test('styleProfile clamps letter spacing to the allowed range', () => {
  const style = {
    json: {},
    tokens: {
      colors: { primary: '#123456', background: '#fff', ink: '#111' },
      typography: {
        display: { fontFamily: 'Inter', fontSize: '10px', fontWeight: 700, letterSpacing: '-50px' },
      },
    },
  };
  const p = styleProfile(style);
  assert.ok(parseFloat(p.type.tracking) >= -0.08, `tracking ${p.type.tracking} below clamp`);
});

test('styleProfile drops unsafe values', () => {
  const style = {
    json: {},
    tokens: {
      colors: {
        primary: 'red;behavior:url(x)', background: '#fff', ink: '#111',
        surface: '#eee', line: '#ddd',
      },
      typography: { display: { fontFamily: 'Inter;}body{display:none', fontSize: '40px' } },
      components: {
        'button-primary': {
          backgroundColor: '{colors.primary}', textColor: '{colors.on-primary}',
          rounded: '12px;position:fixed', padding: '8px 16px;background:url(evil)',
          shadow: '0 0 0 1px red; } body { display:none',
        },
      },
    },
  };
  const p = styleProfile(style);
  const strings = [];
  const walk = v => {
    if (typeof v === 'string') strings.push(v);
    else if (Array.isArray(v)) v.forEach(walk);
    else if (v && typeof v === 'object') Object.values(v).forEach(walk);
  };
  walk(p);
  for (const value of strings) {
    assert.ok(!/[;{}<>]|url\(|expression\(/i.test(value), `unsafe value leaked: ${value}`);
  }
  // Unsafe primary color falls back to the theme primary resolution.
  assert.ok(p.button.primary.bg);
  assert.equal(p.button.primary.shadow, 'none');
  assert.equal(p.button.primary.padding, '8px 16px');
  assert.equal(p.type.displayFont, 'system-ui, sans-serif');
});

test('styleProfile works on every real style without throwing', async () => {
  const { readStyles } = await import('../scripts/lib/read-style.mjs');
  const stylesRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'styles');
  const styles = readStyles(stylesRoot);
  assert.ok(styles.length > 100);
  for (const style of styles) {
    const p = styleProfile(style);
    assert.ok(p.colors.bg, `${style.id} missing bg`);
    assert.ok(p.type.font, `${style.id} missing font`);
    assert.ok(p.palette.length > 0, `${style.id} empty palette`);
    assert.ok(['light', 'dark'].includes(p.mode), `${style.id} bad mode`);
  }
});

test('styleProfile salvages colors from prose when YAML tokens are missing', () => {
  const style = {
    id: 'prose-only',
    json: {},
    tokens: {},
    body: [
      'The brand uses #1ed760 as its signature green on a #121212 canvas.',
      'Accents include #f3727f and #ffa42b. Text is #ffffff on #121212.',
      'Repeat #1ed760 and #121212 throughout the examples.',
    ].join('\n'),
  };
  const p = styleProfile(style);
  assert.equal(p.mode, 'dark');
  assert.equal(p.colors.primary, '#1ed760');
  assert.ok(p.palette.includes('#1ed760'));
});

test('profile: see-through secondary button keeps readable text', () => {
  const p = styleProfile({
    id: 'x',
    json: {},
    tokens: {
      colors: { primary: '#123456', background: '#ffffff', 'on-surface': '#111111', muted: '#666666' },
      components: { 'button-secondary': { backgroundColor: 'transparent', textColor: '#ffffff' } },
    },
  });
  assert.notEqual(p.button.secondary.ink.toLowerCase(), '#ffffff');
});
