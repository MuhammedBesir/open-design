// Builds a "style profile" for a DESIGN.md token set: the small, safe,
// JSON-serializable summary the gallery uses to draw previews.
// Every color goes through parseColor/formatColor; fonts through the same
// allowlist regex as theme.mjs; lengths are clamped numbers.

import { resolveToken, parseColor, formatColor, contrast, resolveTheme } from './theme.mjs';
import { hue as hueOf } from './classify.mjs';

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function getPath(root, path) {
  let value = root;
  for (const part of String(path).split('.')) {
    if (!isObject(value) && !Array.isArray(value)) return undefined;
    if (!Object.prototype.hasOwnProperty.call(value, part)) return undefined;
    value = value[part];
  }
  return value;
}

// Resolve a token reference like "{colors.primary}" or a literal value.
function resolve(tokens, value) {
  if (value === undefined || value === null) return '';
  return resolveToken(tokens || {}, value).trim();
}

// Returns a canonical #hex/rgba() string, or null when unparseable/transparent.
function color(tokens, value) {
  const text = resolve(tokens, value);
  if (!text || text.includes('{') || text.includes('}')) return null;
  const c = parseColor(text);
  if (!c || c.a === 0) return null;
  return formatColor(c);
}

function parsePxValue(text) {
  const m = /^(-?\d+(?:\.\d+)?)(px|rem|em)?$/.exec(String(text || '').trim().toLowerCase());
  if (!m) return null;
  const n = parseFloat(m[1]);
  if (!Number.isFinite(n)) return null;
  const unit = m[2] || 'px';
  return unit === 'px' ? n : n * 16;
}

function pxOr(value, fallback) {
  const n = parsePxValue(value);
  if (n === null || n < 0) return fallback;
  return `${Math.round(Math.min(n, 400))}px`;
}

function asPx(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return `${Math.round(value)}px`;
  return typeof value === 'string' && value ? value : null;
}

// Padding strings like "8px 16px" — numbers and units only.
function safePadding(tokens, value, fallback = '8px 16px') {
  const text = resolve(tokens, value);
  if (!text || text.includes('{') || text.includes('}')) return fallback;
  return /^-?\d+(?:\.\d+)?(?:px|rem|em|%)?(?:\s+-?\d+(?:\.\d+)?(?:px|rem|em|%|auto)){0,3}$/i.test(text) ? text : fallback;
}

function colorChannels(hex) {
  const c = parseColor(hex);
  return c ? { r: c.r, g: c.g, b: c.b } : null;
}

// Rebuild a border like "2px solid #0e0e0e" from resolved parts; null if unsafe.
function safeBorder(tokens, entry) {
  if (isObject(entry) && entry.border !== undefined) {
    const text = resolve(tokens, entry.border);
    if (!text || text.includes('{') || text.includes('}')) return null;
    const m = /^(\d+(?:\.\d+)?)(px|rem|em)?\s+(solid|dashed|dotted|double)\s+(.+)$/i.exec(text);
    if (!m) return null;
    const width = Math.min(parseFloat(m[1]) * (m[2] === 'rem' || m[2] === 'em' ? 16 : 1), 12);
    const c = color(tokens, m[4]);
    if (!c) return null;
    return `${Math.round(width * 100) / 100}px ${m[3].toLowerCase()} ${c}`;
  }
  if (isObject(entry) && entry.borderColor !== undefined) {
    const c = color(tokens, entry.borderColor);
    return c ? `1px solid ${c}` : null;
  }
  return null;
}

// Single-layer box-shadow rebuilt from parsed numbers; 'none' when absent/unsafe.
function safeShadow(tokens, entry) {
  if (!isObject(entry)) return 'none';
  const raw = entry.shadow ?? entry.boxShadow;
  if (raw === undefined || raw === null) return 'none';
  const text = resolve(tokens, raw);
  if (!text || text.toLowerCase() === 'none' || text.includes('{') || text.includes('}')) return 'none';
  const out = [];
  for (const part of text.split(',').map(s => s.trim()).slice(0, 2)) {
    const m = /^(.*?)\s+(#[0-9a-fA-F]{3,8}|rgba?\([^)]*\)|hsla?\([^)]*\)|[a-zA-Z]+)$/.exec(part);
    if (!m) return 'none';
    const nums = m[1].trim().split(/\s+/);
    if (nums.length < 2 || nums.length > 4) return 'none';
    const vals = [];
    for (const tok of nums) {
      const n = /^(-?\d+(?:\.\d+)?)(px|rem|em)?$/.exec(tok);
      if (!n) return 'none';
      const v = parseFloat(n[1]);
      const px = n[2] === 'rem' || n[2] === 'em' ? v * 16 : v;
      vals.push(Math.max(-64, Math.min(64, Math.round(px * 100) / 100)));
    }
    const c = color(tokens, m[2]);
    if (!c) return 'none';
    const [x, y, blur = 0, spread = 0] = vals;
    out.push(`${x}px ${y}px ${blur}px${spread ? ` ${spread}px` : ''} ${c}`);
  }
  return out.length ? out.join(', ') : 'none';
}

const FONT_SAFE = /^[\p{L}\p{N} ,'"._-]+$/u;

function fontStack(tokens, family) {
  if (typeof family !== 'string' || !family.trim()) return 'system-ui, sans-serif';
  const resolved = resolve(tokens, family);
  if (!resolved || !FONT_SAFE.test(resolved)) return 'system-ui, sans-serif';
  if (/(?:^|,)\s*(?:system-ui|sans-serif|serif|monospace|cursive|fantasy)\b/.test(resolved)) return resolved;
  return `${resolved}, system-ui, sans-serif`;
}

function firstFamily(stack) {
  const first = String(stack || '').split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
  return first || '';
}

function weightOf(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.min(1000, Math.max(1, Math.round(value)));
  const text = String(value ?? '').trim().toLowerCase();
  if (text === 'bold') return 700;
  if (text === 'normal') return 400;
  const n = parseFloat(text);
  return Number.isFinite(n) ? Math.min(1000, Math.max(1, Math.round(n))) : 700;
}

// letterSpacing -> em string clamped to [-0.08em, 0.2em].
function trackingEm(tokens, entry, fontSizePx) {
  const raw = resolve(tokens, isObject(entry) ? (entry.letterSpacing ?? entry.letter_spacing) : entry);
  if (!raw || raw === 'normal') return '0em';
  const m = /^(-?\d+(?:\.\d+)?)(px|rem|em|%)?$/.exec(raw);
  if (!m) return '0em';
  let n = parseFloat(m[1]);
  const unit = m[2] || 'px';
  if (unit === 'em') { /* n already em */ }
  else if (unit === '%') n = n / 100;
  else {
    const px = unit === 'rem' ? n * 16 : n;
    const base = fontSizePx > 0 ? fontSizePx : 16;
    n = px / base;
  }
  n = Math.max(-0.08, Math.min(0.2, n));
  return `${Math.round(n * 1000) / 1000}em`;
}

function fontSizePx(tokens, entry) {
  return parsePxValue(resolve(tokens, isObject(entry) ? (entry.fontSize ?? entry.font_size) : entry)) || 0;
}

function typeTransform(tokens, entry) {
  const raw = resolve(tokens, isObject(entry) ? (entry.textTransform ?? entry.text_transform) : entry).toLowerCase();
  return raw === 'uppercase' ? 'uppercase' : 'none';
}

function typeEntry(tokens, ref) {
  // The raw value is a reference like "{typography.button-md}"; resolveToken
  // would stringify the whole entry, so read the path directly.
  const text = String(ref ?? '');
  const m = /typography\.([\w-]+)/.exec(text);
  if (!m) return null;
  const typo = isObject(tokens?.typography) ? tokens.typography : {};
  return isObject(typo[m[1]]) ? typo[m[1]] : null;
}

function typographyFont(tokens, entry) {
  if (!isObject(entry)) return null;
  const family = entry.fontFamily ?? entry.font_family ?? entry.family;
  return fontStack(tokens, family);
}

// Pick the display-level typography entry: prefer display/headline/h1/title
// names, otherwise the largest declared size.
function displayType(tokens) {
  const typo = isObject(tokens?.typography) ? tokens.typography : {};
  const entries = Object.entries(typo).filter(([, e]) => isObject(e));
  const preferred = entries.filter(([k]) => /display|headline|hero|title|h1/i.test(k));
  const pool = preferred.length ? preferred : entries;
  let best = null;
  let bestSize = -1;
  for (const [key, entry] of pool) {
    const size = fontSizePx(tokens, entry);
    if (size > bestSize) { bestSize = size; best = [key, entry]; }
  }
  if (!best) return { font: 'system-ui, sans-serif', family: 'system-ui', weight: 700, tracking: '0em', transform: 'none' };
  const [, entry] = best;
  const size = bestSize > 0 ? bestSize : 32;
  const font = typographyFont(tokens, entry) || 'system-ui, sans-serif';
  return {
    font,
    family: firstFamily(font) || 'system-ui',
    weight: weightOf(resolve(tokens, entry.fontWeight ?? entry.font_weight)),
    tracking: trackingEm(tokens, entry, size),
    transform: typeTransform(tokens, entry),
  };
}

function bodyType(tokens) {
  const typo = isObject(tokens?.typography) ? tokens.typography : {};
  const priority = ['body', 'body-md', 'body-sm', 'body-lg', 'text', 'text-md', 'text-base'];
  const keys = [
    ...priority.filter(k => Object.prototype.hasOwnProperty.call(typo, k)),
    ...Object.keys(typo).filter(k => /body|text/i.test(k) && !priority.includes(k)),
    ...Object.keys(typo),
  ];
  for (const key of new Set(keys)) {
    const font = typographyFont(tokens, typo[key]);
    if (font) return { font, family: firstFamily(font) };
  }
  return { font: 'system-ui, sans-serif', family: 'system-ui' };
}

function luminance(hex) {
  const c = parseColor(hex);
  if (!c) return null;
  const f = v => {
    const s = v / 255;
    return s <= 0.04045 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b);
}

// Styles without YAML tokens still mention hex colors in prose.
// Salvage the most characteristic ones into a small token map so
// resolveTheme/buildPalette treat them like a real color set.
function salvageColors(body) {
  const text = String(body || '');
  if (!text) return null;
  const counts = new Map();
  const order = [];
  for (const m of text.matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)) {
    const c = parseColor(m[0]);
    if (!c || c.a === 0) continue;
    const hex = formatColor(c).toLowerCase();
    if (!counts.has(hex)) order.push(hex);
    counts.set(hex, (counts.get(hex) || 0) + 1);
  }
  if (order.length < 2) return null;
  const chroma = hex => {
    const c = parseColor(hex);
    if (!c) return 0;
    return Math.max(c.r, c.g, c.b) - Math.min(c.r, c.g, c.b);
  };
  const byFreq = [...order].sort((a, b) => (counts.get(b) - counts.get(a)) || order.indexOf(a) - order.indexOf(b));
  const colorful = byFreq.filter(h => chroma(h) > 48 && (luminance(h) ?? 1) > 0.08 && (luminance(h) ?? 0) < 0.92);
  const primary = colorful[0] || byFreq.find(h => chroma(h) > 24);
  if (!primary) return null;
  const neutrals = byFreq.filter(h => chroma(h) <= 48).sort((a, b) => (luminance(a) ?? 1) - (luminance(b) ?? 1));
  const darkest = neutrals[0];
  const lightest = [...neutrals].reverse()[0];
  const darkCandidates = neutrals
    .filter(h => (counts.get(h) || 0) >= 2 && (luminance(h) ?? 1) < 0.25)
    .sort((a, b) => (counts.get(b) - counts.get(a)) || (luminance(a) ?? 1) - (luminance(b) ?? 1));
  const darkBg = darkCandidates[0];
  const bg = darkBg || '#ffffff';
  const ink = darkBg ? (lightest || '#f5f5f5') : (darkest || '#111111');
  const surface = darkBg ? lightenHex(bg, 8) : (neutrals.find(h => h !== darkest && (luminance(h) ?? 1) > 0.6) || '#ffffff');
  const onPrimary = (contrast('#ffffff', primary) ?? 0) >= (contrast('#111111', primary) ?? 0) ? '#ffffff' : '#111111';
  const extras = colorful.filter(h => h !== primary).slice(0, 4);
  const accentNames = ['accent', 'secondary', 'tertiary', 'highlight', 'extra'];
  const colors = {
    background: bg,
    'surface-card': surface,
    'on-background': ink,
    muted: `color-mix(in srgb, ${ink} 65%, transparent)`,
    border: `color-mix(in srgb, ${ink} 14%, ${bg})`,
    primary,
    'on-primary': onPrimary,
  };
  extras.forEach((hex, i) => { colors[accentNames[i]] = hex; });
  return colors;
}

function lightenHex(hex, amount) {
  const c = parseColor(hex);
  if (!c) return hex;
  const f = v => Math.min(255, v + amount);
  return formatColor({ r: f(c.r), g: f(c.g), b: f(c.b), a: 1 });
}

function paletteRank(name) {
  const n = String(name).toLowerCase();
  if (n.startsWith('on-') || n.includes('on_')) return 9;
  if (/primary|accent|brand|cta/.test(n)) return 0;
  if (/secondary|tertiary|highlight|support|extra/.test(n)) return 1;
  if (/ink|text|foreground/.test(n)) return 2;
  if (/canvas|background|surface|card|paper|bg/.test(n)) return 3;
  if (/muted|subtle|quiet|soft|pale|light|dark|line|border|hairline|outline/.test(n)) return 5;
  return 4;
}

function buildPalette(tokens, theme) {
  const colors = isObject(tokens?.colors) ? tokens.colors : {};
  const scored = [];
  let i = 0;
  for (const [name, raw] of Object.entries(colors)) {
    if (name === 'dark' || isObject(raw)) continue;
    const c = color(tokens, raw);
    if (!c) continue;
    scored.push({ rank: paletteRank(name), index: i++, value: c });
  }
  scored.sort((a, b) => a.rank - b.rank || a.index - b.index);
  const seen = new Set();
  const out = [];
  for (const item of scored) {
    const key = item.value.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item.value);
    if (out.length >= 8) break;
  }
  // Guarantee the theme's key colors appear even when the named list is short.
  for (const fallback of [theme.p, theme.ink, theme.bg, theme.card]) {
    if (out.length >= 8) break;
    if (!fallback || seen.has(fallback.toLowerCase())) continue;
    seen.add(fallback.toLowerCase());
    out.push(fallback);
  }
  return out;
}

function pickComponent(components, patterns) {
  const keys = Object.keys(components || {});
  for (const pattern of patterns) {
    if (typeof pattern === 'string') {
      if (Object.prototype.hasOwnProperty.call(components, pattern)) return components[pattern];
    } else {
      const hit = keys.find(k => pattern.test(k));
      if (hit) return components[hit];
    }
  }
  return null;
}

function componentButton(tokens, entry, fallback) {
  if (!isObject(entry)) return fallback;
  const typo = typeEntry(tokens, entry.typography);
  const bg = color(tokens, entry.backgroundColor) ?? fallback.bg;
  let ink = color(tokens, entry.textColor);
  if (!ink || (contrast(ink, bg) ?? 0) < 2) {
    ink = contrast('#ffffff', bg) >= contrast('#111111', bg) ? '#ffffff' : '#111111';
  }
  return {
    bg,
    ink,
    radius: asPx(pxOr(resolve(tokens, entry.rounded), fallback.radius)),
    padding: safePadding(tokens, entry.padding, fallback.padding),
    weight: typo ? weightOf(resolve(tokens, typo.fontWeight ?? typo.font_weight)) : fallback.weight,
    uppercase: typo ? typeTransform(tokens, typo) === 'uppercase' : fallback.uppercase,
    border: safeBorder(tokens, entry) ?? 'none',
    shadow: safeShadow(tokens, entry),
  };
}

function componentSurface(tokens, entry, fallback) {
  if (!isObject(entry)) return fallback;
  const bg = color(tokens, entry.backgroundColor) ?? fallback.bg;
  let ink = color(tokens, entry.textColor);
  if (!ink || (contrast(ink, bg) ?? 0) < 2) ink = fallback.ink;
  const shadow = safeShadow(tokens, entry);
  return {
    bg,
    ink,
    radius: asPx(pxOr(resolve(tokens, entry.rounded), fallback.radius)),
    border: safeBorder(tokens, entry) ?? fallback.border,
    shadow: shadow !== 'none' ? shadow : fallback.shadow,
  };
}

function radiusScale(tokens) {
  const rounded = isObject(tokens?.rounded) ? tokens.rounded : {};
  const get = key => pxOr(resolve(tokens, rounded[key]), null);
  const sm = get('sm') ?? get('xs') ?? '4px';
  const md = get('md') ?? get('sm') ?? '8px';
  const lg = get('lg') ?? get('xl') ?? get('card') ?? '12px';
  const pillRaw = get('pill') ?? get('full');
  const pill = pillRaw ? Math.min(parseFloat(pillRaw), 999) + 'px' : '999px';
  return { sm, md, lg, pill };
}

export function styleProfile(style) {
  let tokens = isObject(style?.tokens) ? style.tokens : {};
  const json = isObject(style?.json) ? style.json : {};
  const scalarColors = Object.values(isObject(tokens.colors) ? tokens.colors : {})
    .filter(v => typeof v === 'string' || typeof v === 'number').length;
  if (scalarColors < 3) {
    const salvaged = salvageColors(style?.body);
    if (salvaged) tokens = { ...tokens, colors: { ...(isObject(tokens.colors) ? tokens.colors : {}), ...salvaged } };
  }
  const theme = resolveTheme(tokens, json.preview);

  const colors = isObject(tokens.colors) ? tokens.colors : {};
  const darkVariants = isObject(colors.dark) ? colors.dark : null;
  const mode = (luminance(theme.bg) ?? 1) < 0.5 ? 'dark' : 'light';

  const components = isObject(tokens.components) ? tokens.components : {};

  const primaryEntry = pickComponent(components, [
    'button-primary',
    /^button-primary/,
    'button',
    /^button-(?!.*(secondary|ghost|danger|on-|link|text|outline|icon))/,
  ]);
  const secondaryEntry = pickComponent(components, [
    'button-secondary',
    /^button-secondary/,
    'button-ghost',
    /^button-ghost/,
    /^button-(outline|tertiary)/,
  ]);
  const inputEntry = pickComponent(components, ['text-input', /^text-input/, /^input/, /^field/]);
  const cardEntry = pickComponent(components, ['card', /^card(?!-)/, /^surface/, /^panel/]);
  const badgeEntry = pickComponent(components, [/badge/i, /tag/i, /chip/i, /pill-tag/i, /stamp/i]);

  const radii = radiusScale(tokens);
  const primaryFallback = {
    bg: theme.p, ink: theme.onp, radius: asPx(theme.br) ?? radii.md, padding: '8px 16px',
    weight: 600, uppercase: false, border: 'none', shadow: 'none',
  };
  const primary = componentButton(tokens, primaryEntry, primaryFallback);
  const secondary = componentButton(tokens, secondaryEntry, {
    bg: 'transparent', ink: theme.ink, radius: asPx(theme.br) ?? radii.md, padding: '8px 16px',
    weight: 600, uppercase: false, border: `1px solid ${theme.line}`, shadow: 'none',
  });
  // A see-through button shows the page behind it, so its text must read on the page.
  if (/^(transparent|none|rgba\([^)]*,\s*0\))$/i.test(String(secondary.bg).trim())
    && (contrast(secondary.ink, theme.bg) ?? 21) < 3) {
    secondary.ink = theme.ink;
  }

  const cardFallback = {
    bg: theme.card, ink: theme.ink, radius: asPx(theme.r) ?? radii.lg,
    border: `1px solid ${theme.line}`, shadow: theme.shadow && theme.shadow !== 'none' ? theme.shadow : 'none',
  };
  const card = componentSurface(tokens, cardEntry, cardFallback);

  const inputFallback = {
    bg: theme.card, ink: theme.ink, radius: asPx(theme.br) ?? radii.sm,
    border: `1px solid ${theme.line}`,
  };
  const input = isObject(inputEntry) ? {
    bg: color(tokens, inputEntry.backgroundColor) ?? inputFallback.bg,
    ink: color(tokens, inputEntry.textColor) ?? inputFallback.ink,
    radius: asPx(pxOr(resolve(tokens, inputEntry.rounded), inputFallback.radius)),
    border: safeBorder(tokens, inputEntry) ?? inputFallback.border,
  } : inputFallback;

  const palette = buildPalette(tokens, theme);
  const isNeutralish = c => hueOf(c) === 'neutral';
  const accent = palette.find(c => c.toLowerCase() !== String(primary.bg).toLowerCase()
    && !isNeutralish(c)) || primary.bg;

  const badgeBgMix = `color-mix(in srgb, ${primary.bg} 14%, ${card.bg})`;
  const badge = isObject(badgeEntry) ? componentSurface(tokens, badgeEntry, {
    bg: badgeBgMix, ink: primary.bg, radius: radii.pill, border: 'none', shadow: 'none',
  }) : { bg: badgeBgMix, ink: primary.bg, radius: radii.pill, border: 'none', shadow: 'none' };

  const display = displayType(tokens);
  const body = bodyType(tokens);

  return {
    mode,
    hasDark: Boolean(darkVariants),
    colors: {
      bg: theme.bg,
      ink: theme.ink,
      muted: theme.muted,
      line: theme.line,
      surface: theme.card,
      primary: theme.p,
      onPrimary: theme.onp,
      header: theme.hd,
      headerInk: theme.hdink,
      accent,
    },
    palette,
    type: {
      font: body.font,
      family: body.family,
      displayFont: display.font,
      displayFamily: display.family,
      weight: display.weight,
      tracking: display.tracking,
      transform: display.transform,
    },
    radius: radii,
    button: { primary, secondary },
    input,
    card,
    badge,
  };
}
