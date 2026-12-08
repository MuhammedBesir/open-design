// Shared showcase: the same phone/desktop mockup for every style.
// Used both at build time (Node) and by the compare page (browser).
// Theme values are fed only through CSS custom properties.

const PHONE_W = 280;
const PHONE_H = 448;

const UNSAFE = /[;{}<>"`]|url\s*\(|expression\s*\(|javascript\s*:/i;

function safe(value) {
  const s = String(value ?? '').trim();
  return s && !UNSAFE.test(s) ? s : null;
}

function px(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return `${Math.round(value)}px`;
  const s = safe(value);
  return s;
}

function variables(theme, prefix) {
  const t = theme && typeof theme === 'object' ? theme : {};
  const fields = {
    bg: t.bg, card: t.card, ink: t.ink, muted: t.muted, line: t.line,
    primary: t.p, 'on-primary': t.onp, header: t.hd, 'header-ink': t.hdink,
    radius: px(t.r ?? 12), 'button-radius': px(t.br ?? t.r ?? 12),
    font: t.font, 'heading-font': t.hfont, 'heading-weight': t.hw ?? 700,
    shadow: t.shadow ?? 'none',
    'tab-bg': t.tab ?? t.card, 'tab-active': t.tabon ?? t.p,
  };
  let out = '';
  for (const [name, value] of Object.entries(fields)) {
    const s = safe(value);
    if (s !== null) out += `--${prefix}-${name}:${s};`;
  }
  return out;
}

const PHONE = `<div class="sc-head"><small>Hello,</small><b>Ayşe Yılmaz</b></div>
<div class="sc-wallet"><div class="sc-label">Balance</div><div class="sc-value">₺248.50</div><div class="sc-sub">Next: <b>Tomorrow lunch</b> · Cafeteria 2</div></div>
<div class="sc-title">Today's menu</div>
<div class="sc-grid">
<div class="sc-dish"><div class="sc-icon sc-i1">◆</div><div class="sc-kind">Soup</div><div class="sc-name">Lentil</div></div>
<div class="sc-dish"><div class="sc-icon sc-i2">●</div><div class="sc-kind">Main</div><div class="sc-name">Grilled meatballs</div></div>
</div>
<div class="sc-row"><div class="sc-icon sc-i3">✓</div><div class="sc-row-text"><div class="sc-kind">Reservation</div><div class="sc-sub2">Today 12:30 · Reserved</div></div></div>
<div class="sc-btn">Make a reservation</div>
<div class="sc-tab"><span class="sc-on"><i></i>Home</span><span><i></i>Menu</span><span><i></i>Res.</span><span><i></i>Account</span></div>`;

const DESKTOP = `<div class="sc-nav"><b class="sc-logo">◆ Brand</b><span class="sc-links">Product<span class="sc-new">Pricing</span><span class="sc-new">Blog</span></span><span class="sc-btn sc-btn-ink">Get started</span></div>
<div class="sc-hero"><h5>A great product, all in one place</h5><p>A simple, fast experience designed for your whole team.</p><div class="sc-pair"><span class="sc-btn">Try free</span><span class="sc-btn sc-ghost">Watch demo</span></div></div>
<div class="sc-features">
<div class="sc-feature"><div class="sc-icon sc-i1">⚡</div><b>Fast</b><p>Set up in seconds.</p></div>
<div class="sc-feature"><div class="sc-icon sc-i2">◆</div><b>Flexible</b><p>Fits any size.</p></div>
<div class="sc-feature"><div class="sc-icon sc-i3">✓</div><b>Secure</b><p>Your data is safe.</p></div>
</div>`;

export function showcaseHtml(theme, options = {}) {
  const desktop = options.device === 'desktop';
  const dark = theme && theme.dark && typeof theme.dark === 'object' ? theme.dark : null;
  const themeStyle = variables(theme, 'sc') + (dark ? variables(dark, 'scd') : variables(theme, 'scd'));
  if (desktop) {
    return `<div class="sc-box sc-box-desktop" style="${themeStyle}"><div class="sc-desk">${DESKTOP}</div></div>`;
  }
  const ratio = Number.isFinite(options.size) && options.size > 0 ? options.size / PHONE_H : 1;
  const s = Math.min(1.5, Math.max(0.15, ratio));
  const width = Math.round(PHONE_W * s);
  const height = Math.round(PHONE_H * s);
  const style = `width:${width}px;height:${height}px;--sc-s:${s.toFixed(4)};${themeStyle}`;
  return `<div class="sc-box" style="${style}"><div class="sc-phone">${PHONE}</div></div>`;
}
