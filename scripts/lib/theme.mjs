const MAX_DEPTH = 10;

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

function toText(value) {
  if (value === null || value === undefined) return '';
  if (typeof value === 'object') return JSON.stringify(value);
  return String(value);
}

function resolveValue(tokens, value, depth) {
  if (typeof value !== 'string') return value;
  if (depth >= MAX_DEPTH) return value;
  return value.replace(/\{([^{}]+)\}/g, (match, path) => {
    const resolved = getPath(tokens, path.trim());
    if (resolved === undefined) return match;
    const inner = resolveValue(tokens, resolved, depth + 1);
    return toText(inner);
  });
}

export function resolveToken(tokens, value) {
  return toText(resolveValue(tokens || {}, value, 0));
}

const COLOR_NAMES = {
  black: '#000000', silver: '#c0c0c0', gray: '#808080', grey: '#808080', white: '#ffffff',
  maroon: '#800000', red: '#ff0000', purple: '#800080', fuchsia: '#ff00ff', magenta: '#ff00ff',
  green: '#008000', lime: '#00ff00', olive: '#808000', yellow: '#ffff00', navy: '#000080',
  blue: '#0000ff', teal: '#008080', aqua: '#00ffff', cyan: '#00ffff', orange: '#ffa500',
  pink: '#ffc0cb', brown: '#a52a2a', transparent: 'rgba(0, 0, 0, 0)',
};

function parseNumber(part) {
  const clean = part.trim();
  const percent = clean.endsWith('%');
  const num = parseFloat(percent ? clean.slice(0, -1) : clean);
  if (!Number.isFinite(num)) return null;
  return { num, percent };
}

function clampColor(c) {
  return {
    r: Math.max(0, Math.min(255, Math.round(c.r))),
    g: Math.max(0, Math.min(255, Math.round(c.g))),
    b: Math.max(0, Math.min(255, Math.round(c.b))),
    a: Math.max(0, Math.min(1, c.a ?? 1)),
  };
}

function resolveAlpha(part) {
  if (part === undefined || part === '') return 1;
  const result = parseNumber(part);
  if (!result) return 1;
  return result.percent ? result.num / 100 : result.num;
}

function hslConvert(h, s, l) {
  h = ((h % 360) + 360) % 360 / 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const k = n => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: f(0) * 255, g: f(8) * 255, b: f(4) * 255 };
}

function parseFunctionalColor(text) {
  const match = /^(rgba?|hsla?)\((.*)\)$/i.exec(text);
  if (!match) return null;
  const isHsl = match[1].toLowerCase().startsWith('hsl');
  let body = match[2].trim();
  let alpha = 1;
  if (body.includes('/')) {
    const parts = body.split('/');
    alpha = resolveAlpha(parts.pop());
    body = parts.join('/').trim();
  }
  let parts = body.includes(',') ? body.split(',').map(p => p.trim()) : body.split(/\s+/).filter(Boolean);
  if (parts.length === 4 && body.includes(',')) {
    alpha = resolveAlpha(parts.pop());
  } else if (parts.length === 4 && !isHsl && !body.includes('/')) {
    alpha = resolveAlpha(parts.pop());
  }
  if (parts.length !== 3) return null;
  if (isHsl) {
    const h = parseFloat(parts[0]);
    const s = parseNumber(parts[1]);
    const l = parseNumber(parts[2]);
    if (!Number.isFinite(h) || !s || !l) return null;
    return clampColor({ ...hslConvert(h, s.num, l.num), a: alpha });
  }
  const channel = parts.map(part => {
    const result = parseNumber(part);
    if (!result) return null;
    return result.percent ? result.num * 255 / 100 : result.num;
  });
  if (channel.some(k => k === null)) return null;
  return clampColor({ r: channel[0], g: channel[1], b: channel[2], a: alpha });
}

export function parseColor(input) {
  const text = String(input || '').trim().toLowerCase();
  if (!text || text.includes('{') || text.includes('}')) return null;
  const hex = /^#([0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(text);
  if (hex) {
    let h = hex[1];
    if (h.length <= 4) h = [...h].map(c => c + c).join('');
    const r = parseInt(h.slice(0, 2), 16);
    const g = parseInt(h.slice(2, 4), 16);
    const b = parseInt(h.slice(4, 6), 16);
    const a = h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1;
    return { r, g, b, a };
  }
  const fn = parseFunctionalColor(text);
  if (fn) return fn;
  if (COLOR_NAMES[text]) return parseColor(COLOR_NAMES[text]);
  return null;
}

function luminance(color) {
  const c = isObject(color) && 'r' in color ? color : parseColor(color);
  if (!c) return null;
  const channels = [c.r, c.g, c.b].map(v => {
    const ratio = v / 255;
    return ratio <= 0.04045 ? ratio / 12.92 : ((ratio + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * channels[0] + 0.7152 * channels[1] + 0.0722 * channels[2];
}

export function contrast(color1, color2) {
  const c1 = parseColor(color1);
  const c2 = parseColor(color2);
  if (!c1 || !c2 || c1.a === 0 || c2.a === 0) return null;
  const l1 = luminance(c1);
  const l2 = luminance(c2);
  if (l1 === null || l2 === null) return null;
  const light = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return (light + 0.05) / (dark + 0.05);
}

function isDark(color) {
  const l = luminance(color);
  return l !== null && l < 0.5;
}

function bestTextColor(color) {
  const white = contrast(color, '#ffffff');
  const black = contrast(color, '#111111');
  if (white === null || black === null) return '#111';
  return white >= black ? '#fff' : '#111';
}

function sameColor(a, b) {
  const ca = parseColor(a);
  const cb = parseColor(b);
  if (ca && cb) return ca.r === cb.r && ca.g === cb.g && ca.b === cb.b;
  return String(a).trim().toLowerCase() === String(b).trim().toLowerCase();
}

function rgbToHsl(c) {
  const r = c.r / 255, g = c.g / 255, b = c.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  let h = 0, s = 0;
  const d = max - min;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  return { h: (h + 360) % 360, s: s * 100, l: l * 100 };
}

function hslToRgb({ h, s, l }) {
  h = ((h % 360) + 360) % 360 / 360;
  s = Math.max(0, Math.min(100, s)) / 100;
  l = Math.max(0, Math.min(100, l)) / 100;
  const k = n => (n + h * 12) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return { r: Math.round(f(0) * 255), g: Math.round(f(8) * 255), b: Math.round(f(4) * 255) };
}

function toHex(c) {
  return `#${[c.r, c.g, c.b].map(v => Math.round(v).toString(16).padStart(2, '0')).join('')}`;
}

// Security: returns a canonical color rebuilt from parsed numbers instead of raw input.
export function formatColor(c) {
  const k = v => Math.min(255, Math.max(0, Math.round(Number(v) || 0)));
  const a = Math.min(1, Math.max(0, Number.isFinite(Number(c.a)) ? Number(c.a) : 1));
  if (a >= 1) return toHex({ r: k(c.r), g: k(c.g), b: k(c.b) });
  return `rgba(${k(c.r)}, ${k(c.g)}, ${k(c.b)}, ${Math.round(a * 1000) / 1000})`;
}

function lighten(color, amount = 4) {
  const c = parseColor(color);
  if (!c) return color;
  const hsl = rgbToHsl(c);
  hsl.l = Math.min(100, hsl.l + amount);
  return toHex(hslToRgb(hsl));
}

function findColor(tokens, names) {
  for (const name of names) {
    const raw = getPath(tokens, name);
    if (raw === undefined || raw === null) continue;
    const resolved = resolveToken(tokens, raw).trim();
    if (!resolved || resolved.includes('{') || resolved.includes('}')) continue;
    // Security: only parseable colors reach CSS (prevents CSS injection).
    const color = parseColor(resolved);
    if (!color || color.a === 0) continue;
    return formatColor(color);
  }
  return undefined;
}

function previewColor(tokens, name) {
  if (typeof name !== 'string' || !name.trim()) return undefined;
  const clean = name.trim();
  const direct = parseColor(clean);
  if (direct) return formatColor(direct);
  const candidates = clean.includes('.') ? [clean] : [`colors.${clean}`, clean];
  for (const path of candidates) {
    const raw = getPath(tokens, path);
    if (raw === undefined || raw === null) continue;
    const resolved = resolveToken(tokens, raw).trim();
    const color = resolved ? parseColor(resolved) : null;
    if (color) return formatColor(color);
  }
  return undefined;
}

function parsePx(text) {
  const match = /^(-?\d+(?:\.\d+)?)(px|rem|em)?$/.exec(String(text).trim().toLowerCase());
  if (!match) return null;
  const num = parseFloat(match[1]);
  if (!Number.isFinite(num) || num < 0) return null;
  const unit = match[2] || 'px';
  return unit === 'px' ? num : num * 16;
}

function findPx(tokens, names) {
  for (const name of names) {
    const raw = getPath(tokens, name);
    if (raw === undefined || raw === null) continue;
    const px = parsePx(resolveToken(tokens, raw));
    if (px !== null) return px;
  }
  return undefined;
}

function typeEntries(tokens) {
  return isObject(tokens?.typography) ? tokens.typography : {};
}

export const FONT_FAMILY_RE = /^[\p{L}\p{N} ,'"._-]+$/u;

function typeFamily(tokens, entry) {
  if (entry === undefined || entry === null) return undefined;
  let family = typeof entry === 'string' ? entry : entry.fontFamily ?? entry.font_family ?? entry.family;
  if (typeof family !== 'string' || !family.trim()) return undefined;
  family = resolveToken(tokens, family).trim();
  // Security: only letters, digits, spaces, quotes, commas, hyphens, dots and underscores are allowed.
  if (!family || !FONT_FAMILY_RE.test(family)) return undefined;
  return family;
}

function fixFont(family) {
  if (!family) return 'system-ui, sans-serif';
  if (/(?:^|,)\s*(?:system-ui|sans-serif|serif|monospace|cursive|fantasy)\b/.test(family)) return family;
  return `${family}, system-ui, sans-serif`;
}

function bodyFont(tokens) {
  const typo = typeEntries(tokens);
  const priority = ['body', 'body-md', 'body-sm', 'body-lg', 'text', 'text-md', 'text-base'];
  const candidates = [
    ...priority.filter(k => Object.prototype.hasOwnProperty.call(typo, k)),
    ...Object.keys(typo).filter(k => /body|text/i.test(k) && !priority.includes(k)),
    ...Object.keys(typo),
  ];
  for (const key of new Set(candidates)) {
    const family = typeFamily(tokens, typo[key]);
    if (family) return fixFont(family);
  }
  return 'system-ui, sans-serif';
}

function headingFont(tokens) {
  const typo = typeEntries(tokens);
  for (const [key, entry] of Object.entries(typo)) {
    if (/display|headline|h1|title/i.test(key)) {
      const family = typeFamily(tokens, entry);
      if (family) return { family: fixFont(family), entry };
    }
  }
  return null;
}

function resolveFontWeight(value) {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.min(1000, Math.max(1, value));
  if (typeof value === 'string') {
    const num = parseFloat(value);
    if (Number.isFinite(num)) return Math.min(1000, Math.max(1, num));
    if (value.toLowerCase() === 'bold') return 700;
  }
  return 700;
}

function resolveThemeInner(tokens, match, nested) {
  tokens = isObject(tokens) ? tokens : {};
  const m = isObject(match) ? match : {};
  const colors = isObject(tokens.colors) ? tokens.colors : {};

  let bg = findColor(tokens, ['colors.background', 'colors.canvas', 'colors.surface', 'colors.neutral', 'colors.canvas-soft']) || '#ffffff';
  if (!parseColor(bg)) bg = '#ffffff';
  const dark = isDark(bg);

  let card = findColor(tokens, ['colors.surface-card', 'colors.surface-container-lowest', 'colors.surface', 'colors.card', 'colors.canvas']) ?? bg;
  if (!parseColor(card)) card = bg;
  if (sameColor(card, bg)) card = dark ? lighten(bg) : '#ffffff';

  let ink = findColor(tokens, ['colors.on-background', 'colors.on-surface', 'colors.ink', 'colors.text', 'colors.body', 'colors.primary-text'])
    ?? (dark ? '#f5f5f5' : '#111');
  const inkContrast = contrast(ink, bg);
  if (inkContrast === null || inkContrast < 3) ink = dark ? '#f5f5f5' : '#111';

  const muted = findColor(tokens, ['colors.muted', 'colors.ink-muted', 'colors.ink-subtle', 'colors.on-surface-variant', 'colors.secondary'])
    ?? `color-mix(in srgb, ${ink} 65%, transparent)`;
  const line = findColor(tokens, ['colors.hairline', 'colors.outline-variant', 'colors.border', 'colors.line', 'colors.outline'])
    ?? `color-mix(in srgb, ${ink} 12%, ${bg})`;

  let p = findColor(tokens, ['components.button-primary.backgroundColor', 'colors.primary', 'colors.accent', 'colors.brand', 'colors.tertiary']) ?? ink;
  const pColor = parseColor(p);
  if (!pColor || pColor.a === 0) p = ink;

  let onp = findColor(tokens, ['components.button-primary.textColor', 'colors.on-primary']) ?? '#fff';
  const onpContrast = contrast(onp, p);
  if (onpContrast === null || onpContrast < 3) onp = bestTextColor(p);

  const header = m.header !== undefined ? previewColor(tokens, m.header) : undefined;
  let hd = bg;
  let hdink = ink;
  const headerColor = header ? parseColor(header) : null;
  if (headerColor && headerColor.a !== 0) {
    hd = header;
    const customText = m.headerInk !== undefined ? previewColor(tokens, m.headerInk) : undefined;
    const customTextColor = customText ? parseColor(customText) : null;
    hdink = customTextColor && customTextColor.a !== 0 ? customText : bestTextColor(hd);
  }

  const r = findPx(tokens, ['rounded.lg', 'rounded.md', 'rounded.card']) ?? 12;
  const br = findPx(tokens, ['rounded.md', 'rounded.sm']) ?? r;
  const font = bodyFont(tokens);
  const foundHeading = headingFont(tokens);
  const hfont = foundHeading?.family ?? font;
  const hw = foundHeading ? resolveFontWeight(foundHeading.entry?.fontWeight) : 700;
  const shadow = dark ? 'none' : '0 6px 18px rgba(0,0,0,.10)';

  const theme = { bg, card, ink, muted, line, p, onp, hd, hdink, r, br, font, hfont, hw, shadow, dark: null };
  if (!nested && isObject(colors.dark)) {
    const darkTokens = { ...tokens, colors: { ...colors, ...colors.dark } };
    theme.dark = resolveThemeInner(darkTokens, m, true);
  }
  return theme;
}

export function resolveTheme(tokens, match) {
  return resolveThemeInner(tokens, match, false);
}

export function fonts(tokens) {
  const typo = typeEntries(tokens);
  const list = [];
  for (const entry of Object.values(typo)) {
    const family = typeFamily(tokens, entry);
    if (!family) continue;
    const first = family.split(',')[0].trim().replace(/^['"]+|['"]+$/g, '');
    if (first && !list.includes(first)) list.push(first);
  }
  return list;
}
