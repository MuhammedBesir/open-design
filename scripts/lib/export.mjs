import { resolveToken, resolveTheme, parseColor, formatColor, contrast, FONT_FAMILY_RE } from './theme.mjs';

export const EXPORT_FILES = ['tailwind.config.js', 'tokens.css', 'shadcn.css', 'tokens.json'];

const SAFE_DIMENSION_RE = /^\d+(?:\.\d+)?(?:px|rem)?$/;
const SAFE_SIZE_RE = /^\d+(?:\.\d+)?(?:px|rem|em)?$/;
const SAFE_WEIGHT_RE = /^\d{1,4}$|^(?:normal|bold)$/;
const SAFE_LINE_HEIGHT_RE = /^\d+(?:\.\d+)?(?:px|rem|em|%)?$/;
const SAFE_LETTER_SPACING_RE = /^-?\d+(?:\.\d+)?(?:px|rem|em)?$/;
const COLOR_MIX_RE = /^color-mix\(\s*in\s+srgb\s*,\s*([^,]+?)\s+(\d+(?:\.\d+)?)%\s*,\s*([^)]+?)\s*\)$/i;

function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function toKebab(key) {
  return String(key ?? '')
    .trim()
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .replace(/[^a-zA-Z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .toLowerCase();
}

function safeColor(tokens, raw) {
  if (raw === undefined || raw === null || isPlainObject(raw) || Array.isArray(raw)) return null;
  const resolved = resolveToken(tokens, raw).trim();
  if (!resolved || resolved.includes('{') || resolved.includes('}')) return null;
  const parsed = parseColor(resolved);
  return parsed ? formatColor(parsed) : null;
}

function safeDimension(tokens, raw) {
  if (raw === undefined || raw === null || isPlainObject(raw) || Array.isArray(raw)) return null;
  const resolved = resolveToken(tokens, raw).trim();
  if (!resolved || !SAFE_DIMENSION_RE.test(resolved)) return null;
  return resolved;
}

function safeFontFamily(tokens, raw) {
  if (raw === undefined || raw === null || isPlainObject(raw) || Array.isArray(raw)) return null;
  const resolved = resolveToken(tokens, raw).trim();
  if (!resolved || !FONT_FAMILY_RE.test(resolved)) return null;
  return resolved;
}

function safeTypographyEntry(tokens, entry) {
  if (typeof entry === 'string') {
    const fontFamily = safeFontFamily(tokens, entry);
    return fontFamily ? { fontFamily } : null;
  }
  if (!isPlainObject(entry)) return null;

  const out = {};
  const rawFontFamily = entry.fontFamily ?? entry.font_family ?? entry.family;
  const fontFamily = safeFontFamily(tokens, rawFontFamily);
  if (rawFontFamily !== undefined && rawFontFamily !== null && !fontFamily) return null;
  if (fontFamily) out.fontFamily = fontFamily;

  const rawSize = entry.fontSize ?? entry.font_size;
  if (rawSize !== undefined && rawSize !== null) {
    const size = resolveToken(tokens, rawSize).trim();
    if (size && SAFE_SIZE_RE.test(size)) out.fontSize = size;
  }

  const rawWeight = entry.fontWeight ?? entry.font_weight;
  if (rawWeight !== undefined && rawWeight !== null) {
    const weight = resolveToken(tokens, rawWeight).trim();
    if (weight && SAFE_WEIGHT_RE.test(weight)) {
      out.fontWeight = /^\d+$/.test(weight) ? Number(weight) : weight;
    }
  }

  const rawLineHeight = entry.lineHeight ?? entry.line_height;
  if (rawLineHeight !== undefined && rawLineHeight !== null) {
    const lh = resolveToken(tokens, rawLineHeight).trim();
    if (lh && SAFE_LINE_HEIGHT_RE.test(lh)) {
      out.lineHeight = /^\d+(?:\.\d+)?$/.test(lh) ? Number(lh) : lh;
    }
  }

  const rawLetterSpacing = entry.letterSpacing ?? entry.letter_spacing;
  if (rawLetterSpacing !== undefined && rawLetterSpacing !== null) {
    const ls = resolveToken(tokens, rawLetterSpacing).trim();
    if (ls && SAFE_LETTER_SPACING_RE.test(ls)) {
      out.letterSpacing = ls === '0' ? 0 : ls;
    }
  }

  return Object.keys(out).length ? out : null;
}

function collectGroup(tokens, obj, transform) {
  const list = [];
  if (!isPlainObject(obj)) return list;
  for (const [rawKey, rawVal] of Object.entries(obj)) {
    const key = toKebab(rawKey);
    if (!key) continue;
    const val = transform(tokens, rawVal);
    if (val !== null) list.push({ key, value: val });
  }
  return list;
}

function collectTokens(tokens) {
  const t = isPlainObject(tokens) ? tokens : {};
  const colors = [];
  if (isPlainObject(t.colors)) {
    for (const [rawKey, rawVal] of Object.entries(t.colors)) {
      if (rawKey === 'dark' || isPlainObject(rawVal)) continue;
      const key = toKebab(rawKey);
      if (!key) continue;
      const val = safeColor(t, rawVal);
      if (val !== null) colors.push({ key, value: val });
    }
  }
  const darkColors = collectGroup(t, t.colors?.dark, safeColor);
  const typography = collectGroup(t, t.typography, safeTypographyEntry);
  const rounded = collectGroup(t, t.rounded, safeDimension);
  const spacing = collectGroup(t, t.spacing, safeDimension);
  return { colors, darkColors, typography, rounded, spacing };
}

function buildTokensJson(collected) {
  const color = {};
  for (const { key, value } of collected.colors) {
    color[key] = { $value: value, $type: 'color' };
  }
  if (collected.darkColors.length) {
    color.dark = {};
    for (const { key, value } of collected.darkColors) {
      color.dark[key] = { $value: value, $type: 'color' };
    }
  }

  const typography = {};
  for (const { key, value } of collected.typography) {
    typography[key] = { $value: value, $type: 'typography' };
  }

  const dimension = {};
  if (collected.rounded.length) {
    dimension.rounded = {};
    for (const { key, value } of collected.rounded) {
      dimension.rounded[key] = { $value: value, $type: 'dimension' };
    }
  }
  if (collected.spacing.length) {
    dimension.spacing = {};
    for (const { key, value } of collected.spacing) {
      dimension.spacing[key] = { $value: value, $type: 'dimension' };
    }
  }

  return `${JSON.stringify({ color, typography, dimension }, null, 2)}\n`;
}

function buildTokensCss(collected) {
  const lines = [];
  for (const { key, value } of collected.colors) {
    lines.push(`  --color-${key}: ${value};`);
  }
  for (const { key, value } of collected.darkColors) {
    lines.push(`  --color-dark-${key}: ${value};`);
  }
  for (const { key, value } of collected.typography) {
    if (value.fontFamily) lines.push(`  --font-${key}: ${value.fontFamily};`);
    if (value.fontSize) lines.push(`  --text-${key}: ${value.fontSize};`);
  }
  for (const { key, value } of collected.rounded) {
    lines.push(`  --radius-${key}: ${value};`);
  }
  for (const { key, value } of collected.spacing) {
    lines.push(`  --space-${key}: ${value};`);
  }
  if (!lines.length) return ':root {}\n';
  return `:root {\n${lines.join('\n')}\n}\n`;
}

function splitFontList(family) {
  return family
    .split(',')
    .map(part => part.trim().replace(/^['"]+|['"]+$/g, ''))
    .filter(Boolean);
}

function buildTailwindConfig(collected) {
  const colors = {};
  for (const { key, value } of collected.colors) {
    colors[key] = value;
  }
  if (collected.darkColors.length) {
    colors.dark = {};
    for (const { key, value } of collected.darkColors) {
      colors.dark[key] = value;
    }
  }

  const fontFamily = {};
  for (const { key, value } of collected.typography) {
    if (value.fontFamily) fontFamily[key] = splitFontList(value.fontFamily);
  }

  const borderRadius = {};
  for (const { key, value } of collected.rounded) {
    borderRadius[key] = value;
  }

  const spacing = {};
  for (const { key, value } of collected.spacing) {
    spacing[key] = value;
  }

  const config = {
    theme: {
      extend: {
        colors,
        fontFamily,
        borderRadius,
        spacing,
      },
    },
  };
  return `export default ${JSON.stringify(config, null, 2)};\n`;
}

function rgbToHex(c) {
  return `#${[c.r, c.g, c.b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('')}`;
}

function blendRgb(c1, c2, weight1) {
  const w1 = Math.max(0, Math.min(1, weight1));
  const w2 = 1 - w1;
  return {
    r: c1.r * w1 + c2.r * w2,
    g: c1.g * w1 + c2.g * w2,
    b: c1.b * w1 + c2.b * w2,
    a: 1,
  };
}

function resolveColorToRgb(value, fallbackBgRgb) {
  const text = String(value ?? '').trim();
  const parsed = parseColor(text);
  if (parsed) {
    if (parsed.a >= 1) return parsed;
    return blendRgb(parsed, fallbackBgRgb, parsed.a);
  }
  const mix = COLOR_MIX_RE.exec(text);
  if (mix) {
    const pct = parseFloat(mix[2]) / 100;
    const c1 = resolveColorToRgb(mix[1], fallbackBgRgb);
    const second = mix[3].trim().toLowerCase();
    const c2 = second === 'transparent' ? fallbackBgRgb : resolveColorToRgb(second, fallbackBgRgb);
    return blendRgb(c1, c2, pct);
  }
  return fallbackBgRgb;
}

function toHexColor(value, fallbackBgHex = '#ffffff') {
  const bgRgb = parseColor(fallbackBgHex) || { r: 255, g: 255, b: 255, a: 1 };
  return rgbToHex(resolveColorToRgb(value, bgRgb));
}

function mixHex(hex1, hex2, weight1) {
  const c1 = parseColor(hex1) || { r: 0, g: 0, b: 0, a: 1 };
  const c2 = parseColor(hex2) || { r: 255, g: 255, b: 255, a: 1 };
  return rgbToHex(blendRgb(c1, c2, weight1));
}

function bestForegroundHex(surfaceHex, preferredHex) {
  const c = contrast(preferredHex, surfaceHex);
  if (c !== null && c >= 3) return preferredHex;
  const whiteContrast = contrast('#ffffff', surfaceHex) ?? 0;
  const darkContrast = contrast('#111111', surfaceHex) ?? 0;
  return whiteContrast >= darkContrast ? '#ffffff' : '#111111';
}

function shadcnVars(theme) {
  const t = isPlainObject(theme) ? theme : {};
  const background = toHexColor(t.bg, '#ffffff');
  const foreground = toHexColor(t.ink, '#111111');
  const card = toHexColor(t.card, background);
  const cardForeground = bestForegroundHex(card, foreground);
  const primary = toHexColor(t.p, foreground);
  const primaryForeground = toHexColor(t.onp, bestForegroundHex(primary, '#ffffff'));
  const secondary = mixHex(foreground, background, 0.06);
  const muted = mixHex(foreground, background, 0.05);
  const mutedForeground = toHexColor(t.muted, background);
  const accent = mixHex(primary, background, 0.12);
  const border = toHexColor(t.line, background);
  const input = border;
  const ring = primary;
  const rawRadius = Number(t.r);
  const radius = `${Number.isFinite(rawRadius) && rawRadius >= 0 ? Math.round(rawRadius) : 12}px`;

  return [
    ['--background', background],
    ['--foreground', foreground],
    ['--card', card],
    ['--card-foreground', cardForeground],
    ['--primary', primary],
    ['--primary-foreground', primaryForeground],
    ['--secondary', secondary],
    ['--muted', muted],
    ['--muted-foreground', mutedForeground],
    ['--accent', accent],
    ['--border', border],
    ['--input', input],
    ['--ring', ring],
    ['--radius', radius],
  ];
}

function buildShadcnCss(theme) {
  const formatBlock = (selector, vars) =>
    `${selector} {\n${vars.map(([k, v]) => `  ${k}: ${v};`).join('\n')}\n}`;
  const blocks = [formatBlock(':root', shadcnVars(theme))];
  if (isPlainObject(theme?.dark)) {
    blocks.push(formatBlock('.dark', shadcnVars(theme.dark)));
  }
  return `${blocks.join('\n\n')}\n`;
}

export function generateExports(tokens, theme) {
  const resolvedTheme = isPlainObject(theme) ? theme : resolveTheme(tokens);
  const collected = collectTokens(tokens);
  return {
    'tokens.json': buildTokensJson(collected),
    'tokens.css': buildTokensCss(collected),
    'tailwind.config.js': buildTailwindConfig(collected),
    'shadcn.css': buildShadcnCss(resolvedTheme),
  };
}
