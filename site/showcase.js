// Showcase templates. Two generations live here:
//  - showcaseHtml(profile, { template, name, category }): the new gallery
//    previews (landing / dashboard / mobile / editorial). All styling comes
//    from the style profile through CSS custom properties only.
//  - legacyShowcaseHtml(theme, { device, size }): the original phone/desktop
//    mock still used by the style detail page until it adopts profiles.
// Used both at build time (Node) and by the compare page (browser).

const UNSAFE = /[;{}<>"`]|url\s*\(|expression\s*\(|javascript\s*:/i;

function safe(value) {
  const s = String(value ?? '').trim();
  return s && !UNSAFE.test(s) ? s : null;
}

function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function px(value) {
  if (typeof value === 'number' && Number.isFinite(value) && value >= 0) return `${Math.round(value)}px`;
  return safe(value);
}

// ---------------------------------------------------------------- copy bank
// Generic per-category copy so previews never show real brand slogans.

const NAV_LINKS = ['Product', 'Pricing', 'Docs'];

const COPY = {
  'AI': {
    headline: 'AI that ships with your team',
    sub: 'Models, agents and pipelines in one calm workspace.',
    cta: 'Try it free',
    quote: 'The model is the easy part. The workflow is the product.',
    tiles: [['Runs today', '12.4k', '78%'], ['Avg latency', '240 ms', '62%'], ['Cost / run', '$0.03', '44%']],
  },
  'Developer tools': {
    headline: 'Ship faster with better tooling',
    sub: 'APIs, SDKs and dashboards built for people who read logs.',
    cta: 'Start building',
    quote: 'Good tooling disappears. Great tooling compounds.',
    tiles: [['Deploys', '1,208', '82%'], ['Uptime', '99.98%', '95%'], ['p95 build', '41 s', '57%']],
  },
  'Fintech': {
    headline: 'Money movement, minus the friction',
    sub: 'Payments, payouts and reporting for modern finance teams.',
    cta: 'Open account',
    quote: 'Every basis point matters when money moves at scale.',
    tiles: [['Volume', '$4.2M', '74%'], ['Payouts', '312', '58%'], ['Success', '99.9%', '91%']],
  },
  'Crypto': {
    headline: 'Markets that never sleep',
    sub: 'Trade, stake and track digital assets in real time.',
    cta: 'Get started',
    quote: 'Volatility is the product. Clarity is the edge.',
    tiles: [['24h volume', '$1.8B', '69%'], ['Open orders', '84k', '52%'], ['Stakers', '42k', '76%']],
  },
  'E-commerce': {
    headline: 'A store that sells itself',
    sub: 'Catalog, checkout and fulfilment tuned for conversion.',
    cta: 'Start selling',
    quote: 'Every pixel either earns or costs you a sale.',
    tiles: [['Orders', '8,412', '71%'], ['AOV', '$86', '49%'], ['Return rate', '3.1%', '63%']],
  },
  'Automotive': {
    headline: 'Performance you can feel',
    sub: 'Range, handling and technology for the open road.',
    cta: 'Book a drive',
    quote: 'Engineering is invisible until the moment it matters.',
    tiles: [['Range', '520 km', '84%'], ['0–100', '3.1 s', '66%'], ['Top speed', '250', '58%']],
  },
  'Media': {
    headline: 'Stories worth your attention',
    sub: 'News, culture and long-form writing, beautifully set.',
    cta: 'Subscribe',
    quote: 'Good design lets the story breathe.',
    tiles: [['Readers', '2.1M', '77%'], ['Stories', '1,430', '54%'], ['Avg read', '6.4 min', '61%']],
  },
  'Productivity': {
    headline: 'Work, minus the busywork',
    sub: 'Docs, tasks and plans in one fast, calm workspace.',
    cta: 'Get started free',
    quote: 'The best tool is the one you stop noticing.',
    tiles: [['Active users', '18k', '72%'], ['Tasks done', '96k', '81%'], ['Retention', '94%', '88%']],
  },
  'Design': {
    headline: 'Design with intent',
    sub: 'Tools and systems for teams who sweat the details.',
    cta: 'Explore',
    quote: 'Constraints are where good design begins.',
    tiles: [['Components', '340', '66%'], ['Tokens', '128', '73%'], ['Teams', '4.2k', '59%']],
  },
  'Travel': {
    headline: 'Go further, worry less',
    sub: 'Stays, routes and itineraries for curious travellers.',
    cta: 'Search trips',
    quote: 'The best trips start with a great first click.',
    tiles: [['Lisbon', '€92', '68%'], ['Kyoto', '€140', '51%'], ['Oaxaca', '€61', '74%']],
  },
  'Food': {
    headline: 'Good food, zero guesswork',
    sub: 'Menus, reservations and favourites in your pocket.',
    cta: 'Order ahead',
    quote: 'Hungry people decide in three seconds.',
    tiles: [['Lunch rush', '84%', '79%'], ['4.9 rating', '2.3k', '85%'], ['Wait time', '12 min', '47%']],
  },
  'Health': {
    headline: 'Feel better, measured daily',
    sub: 'Sleep, recovery and vitals with gentle insights.',
    cta: 'Start tracking',
    quote: 'Small numbers, big habits.',
    tiles: [['Sleep score', '87', '74%'], ['Recovery', '92%', '67%'], ['Steps', '11k', '58%']],
  },
  'Education': {
    headline: 'Learn at your own pace',
    sub: 'Courses, cohorts and practice built for real life.',
    cta: 'Start learning',
    quote: 'Knowledge sticks when it feels effortless.',
    tiles: [['Students', '34k', '76%'], ['Completion', '68%', '62%'], ['Rating', '4.8', '83%']],
  },
  'Social': {
    headline: 'Your people, in one place',
    sub: 'Posts, circles and conversations that feel alive.',
    cta: 'Join now',
    quote: 'Community is the product nobody can copy.',
    tiles: [['Active now', '9.4k', '71%'], ['Posts today', '51k', '64%'], ['Circles', '1.2k', '57%']],
  },
  'Gaming': {
    headline: 'Play harder, load faster',
    sub: 'Servers, squads and stats for players who mean it.',
    cta: 'Play now',
    quote: 'Milliseconds are the difference between ranked and forgotten.',
    tiles: [['Players online', '84k', '86%'], ['Avg ping', '12 ms', '72%'], ['Matches', '1.2M', '69%']],
  },
  'Other': {
    headline: 'Made for people who notice',
    sub: 'A considered product, built around a single idea.',
    cta: 'Get started',
    quote: 'Details are the difference between good and memorable.',
    tiles: [['Users', '12k', '68%'], ['Uptime', '99.9%', '90%'], ['Rating', '4.7', '75%']],
  },
};

function copyFor(category) {
  return COPY[category] || COPY.Other;
}

// ------------------------------------------------------------------ profile

function profileVars(p) {
  const c = p?.colors || {};
  const t = p?.type || {};
  const b1 = p?.button?.primary || {};
  const b2 = p?.button?.secondary || {};
  const inp = p?.input || {};
  const card = p?.card || {};
  const badge = p?.badge || {};
  const r = p?.radius || {};
  const pal = Array.isArray(p?.palette) ? p.palette : [];
  const fields = {
    'bg': c.bg, 'ink': c.ink, 'muted': c.muted, 'line': c.line, 'surface': c.surface,
    'primary': c.primary, 'onp': c.onPrimary, 'accent': c.accent,
    'header': c.header, 'header-ink': c.headerInk,
    'font': t.font, 'dfont': t.displayFont, 'dweight': t.weight,
    'dtrack': t.tracking, 'dcase': t.transform,
    'r-sm': r.sm, 'r-md': r.md, 'r-lg': r.lg, 'r-pill': r.pill,
    'b1-bg': b1.bg, 'b1-ink': b1.ink, 'b1-radius': b1.radius, 'b1-padding': b1.padding,
    'b1-weight': b1.weight, 'b1-case': b1.uppercase ? 'uppercase' : 'none',
    'b1-border': b1.border, 'b1-shadow': b1.shadow,
    'b2-bg': b2.bg, 'b2-ink': b2.ink, 'b2-radius': b2.radius, 'b2-padding': b2.padding,
    'b2-weight': b2.weight, 'b2-case': b2.uppercase ? 'uppercase' : 'none',
    'b2-border': b2.border, 'b2-shadow': b2.shadow,
    'in-bg': inp.bg, 'in-ink': inp.ink, 'in-radius': inp.radius, 'in-border': inp.border,
    'card-bg': card.bg, 'card-ink': card.ink, 'card-radius': card.radius,
    'card-border': card.border, 'card-shadow': card.shadow,
    'badge-bg': badge.bg, 'badge-ink': badge.ink, 'badge-radius': badge.radius,
  };
  for (let i = 0; i < 6; i++) fields[`p${i + 1}`] = pal[i];
  let out = '';
  for (const [name, value] of Object.entries(fields)) {
    const s = safe(value);
    if (s !== null) out += `--od-${name}:${s};`;
  }
  return out;
}

// ----------------------------------------------------------------- templates

function navRow(name, cta) {
  const links = NAV_LINKS.map(l => `<span class="odt-link">${l}</span>`).join('');
  return `<div class="odt-nav"><b class="odt-word">${esc(name)}</b><span class="odt-links">${links}</span><span class="odt-cta">${esc(cta)}</span></div>`;
}

function buttons(cta) {
  return `<div class="odt-btns"><span class="odt-btn odt-b1">${esc(cta)}</span><span class="odt-btn odt-b2">Learn more</span></div>`;
}

function tiles(copy) {
  return `<div class="odt-tiles">${copy.tiles.map(([label, value, w]) =>
    `<div class="odt-tile"><span class="odt-tlabel">${esc(label)}</span><b class="odt-tvalue">${esc(value)}</b><span class="odt-tbar"><i style="width:${Math.max(4, Math.min(100, Number(w) || 50))}%"></i></span></div>`
  ).join('')}</div>`;
}

function landing(profile, name, category) {
  const copy = copyFor(category);
  return `<div class="odt odt-landing" style="${profileVars(profile)}">
${navRow(name, copy.cta)}
<div class="odt-hero"><h3 class="odt-h">${esc(copy.headline)}</h3></div>
${buttons(copy.cta)}
${tiles(copy)}
</div>`;
}

const DASH_HEIGHTS = [46, 68, 55, 80, 62, 90, 73, 58];

function dashboard(profile, name, category) {
  const copy = copyFor(category);
  const bars = DASH_HEIGHTS.map((h, i) => `<i style="height:${h}%" class="odt-bar odt-bar${(i % 4) + 1}"></i>`).join('');
  const rows = copy.tiles.map(([label, value]) =>
    `<div class="odt-row"><span>${esc(label)}</span><b>${esc(value)}</b><span class="odt-live">Live</span></div>`
  ).join('');
  return `<div class="odt odt-dash" style="${profileVars(profile)}">
<aside class="odt-side"><b class="odt-word odt-word-sm">${esc(name)}</b>
<span class="odt-navitem odt-on">Overview</span><span class="odt-navitem">Analytics</span><span class="odt-navitem">Billing</span><span class="odt-navitem">Settings</span></aside>
<div class="odt-main">
<div class="odt-dhead"><h4>Overview</h4><span class="odt-pill">${esc(copy.cta)}</span></div>
<div class="odt-tiles odt-kpis">${copy.tiles.map(([label, value, w]) =>
    `<div class="odt-tile"><span class="odt-tlabel">${esc(label)}</span><b class="odt-tvalue">${esc(value)}</b><span class="odt-tbar"><i style="width:${Math.max(4, Math.min(100, Number(w) || 50))}%"></i></span></div>`
  ).join('')}</div>
<div class="odt-chart">${bars}</div>
<div class="odt-table">${rows}</div>
</div>
</div>`;
}

function mobile(profile, name, category) {
  const copy = copyFor(category);
  const rows = copy.tiles.map(([label, value], i) =>
    `<div class="odt-mrow"><span class="odt-mdot odt-mdot${(i % 4) + 1}"></span><span class="odt-mlabel">${esc(label)}</span><b>${esc(value)}</b></div>`
  ).join('');
  return `<div class="odt odt-mobile" style="${profileVars(profile)}">
<div class="odt-mhead"><b class="odt-word">${esc(name)}</b><span class="odt-mbell"></span></div>
<div class="odt-mcard"><span class="odt-mkicker">${esc(category)}</span><h4 class="odt-mh">${esc(copy.headline)}</h4><span class="odt-btn odt-b1">${esc(copy.cta)}</span></div>
<div class="odt-mlist">${rows}</div>
<div class="odt-mtab"><span class="odt-on">Home</span><span>Stats</span><span>Alerts</span><span>You</span></div>
</div>`;
}

function editorial(profile, name, category) {
  const copy = copyFor(category);
  const bars = [92, 100, 96, 88, 100, 60].map(w => `<i style="width:${w}%"></i>`).join('');
  return `<div class="odt odt-edit" style="${profileVars(profile)}">
<span class="odt-ekicker">${esc(category)}</span>
<h3 class="odt-et">${esc(copy.headline)}</h3>
<div class="odt-ebyline">By the ${esc(name)} team · 6 min read</div>
<div class="odt-eimg"></div>
<p class="odt-elead">${esc(copy.sub)}</p>
<blockquote class="odt-eq">${esc(copy.quote)}</blockquote>
<div class="odt-ebars">${bars}</div>
</div>`;
}


// ---------------------------------------------------------------- v3 card
// One mini landing page per style. The right side shows a widget that fits
// the style's category ("kind"), drawn only from the style's own tokens.

export const KINDS = ['pay', 'media', 'term', 'board', 'stay', 'spec', 'menu', 'blocks'];

const CATEGORY_KIND = {
  'AI': 'term',
  'Developer tools': 'term',
  'Fintech': 'pay',
  'Crypto': 'pay',
  'E-commerce': 'stay',
  'Automotive': 'spec',
  'Media': 'media',
  'Productivity': 'board',
  'Design': 'blocks',
  'Travel': 'stay',
  'Food': 'menu',
  'Health': 'spec',
  'Education': 'board',
  'Social': 'media',
  'Gaming': 'media',
  'Other': 'board',
};

export function kindFor(category) {
  return CATEGORY_KIND[category] || 'board';
}

const STAY_ITEMS = {
  'E-commerce': [['Linen shirt', '$48'], ['Canvas tote', '$32']],
  default: [['Lisbon', '€92 night'], ['Kyoto', '€140 night']],
};

const SPEC_ITEMS = {
  'Health': [['87', 'sleep score'], ['92%', 'recovery'], ['11k', 'steps']],
  default: [['520', 'km range'], ['3.1s', '0–100'], ['250', 'km/h']],
};

const MEDIA_ITEMS = {
  'Gaming': ['Ranked match', 'Squad of 4 · live'],
  'Social': ['Weekend circle', '24 new posts'],
  default: ['Night Drive', 'Mixed for you'],
};

const TERM_LINES = {
  'AI': ['run agent --task triage', 'reading 214 tickets…', 'labelled 198', 'p95 240ms'],
  default: ['npx deploy --edge', 'building 214 modules…', 'live in 38 regions', 'p95 14ms'],
};

const BOARD_COLS = {
  'Education': ['Lessons', 'Practice', 'Done'],
  default: ['Todo', 'Doing', 'Done'],
};

function widget(kind, category) {
  switch (kind) {
    case 'pay': {
      const bars = [40, 65, 50, 80, 58, 92, 74].map((h, i) => `<i style="height:${h}%"${i === 5 ? ' class="on"' : ''}></i>`).join('');
      return `<div class="odc-paycard"><span>Business account</span><b>•••• 4242</b></div>
<div class="odc-bars">${bars}</div>`;
    }
    case 'media': {
      const [title, sub] = MEDIA_ITEMS[category] || MEDIA_ITEMS.default;
      return `<div class="odc-track"><span class="odc-art"></span><div><b>${esc(title)}</b><span>${esc(sub)}</span></div></div>
<div class="odc-progress"><span>1:24</span><span class="odc-pbar"><i></i></span><span>3:51</span></div>`;
    }
    case 'term': {
      const [a, b, c, d] = TERM_LINES[category] || TERM_LINES.default;
      return `<div class="odc-term"><div><i>$</i> ${esc(a)}</div><div class="odc-dim">${esc(b)}</div><div><i>✓</i> ${esc(c)}</div><div><i>✓</i> ${esc(d)}</div></div>`;
    }
    case 'stay': {
      const items = STAY_ITEMS[category] || STAY_ITEMS.default;
      return `<div class="odc-stays">${items.map(([t, p], i) =>
        `<div><span class="odc-photo odc-c${i === 0 ? 1 : 2}"></span><b>${esc(t)}</b><span>${esc(p)}</span></div>`).join('')}</div>`;
    }
    case 'spec': {
      const items = SPEC_ITEMS[category] || SPEC_ITEMS.default;
      return `<div class="odc-stage"><span></span></div>
<div class="odc-stats">${items.map(([v, l]) => `<div><b>${esc(v)}</b><span>${esc(l)}</span></div>`).join('')}</div>`;
    }
    case 'menu':
      return [['Soup', 'Lentil', 4], ['Main', 'Meatballs', 5], ['Dessert', 'Rice pudding', 6]].map(([k, n, c]) =>
        `<div class="odc-dish"><span class="odc-dot odc-p${c}"></span><div><span>${k}</span><b>${n}</b></div></div>`).join('');
    case 'blocks':
      return `<div class="odc-blocks">${[['01', 'Grid', 1], ['02', 'Type', 0], ['03', 'Color', 5], ['04', 'Motion', 3]].map(([n, t, c]) =>
        `<div class="odc-block odc-p${c}"><span>[${n}]</span><b>${t}</b></div>`).join('')}</div>`;
    default: {
      const cols = BOARD_COLS[category] || BOARD_COLS.default;
      return `<div class="odc-board">${cols.map((t, i) =>
        `<div><span>${esc(t)}</span><i></i><i class="odc-flag odc-p${[1, 4, 5][i]}"></i></div>`).join('')}</div>`;
    }
  }
}

function card(profile, name, category) {
  const copy = copyFor(category);
  const kind = kindFor(category);
  return `<div class="odc" data-kind="${kind}" style="${profileVars(profile)}">
<div class="odc-nav"><b class="odc-word">${esc(name)}</b><span class="odc-links">${NAV_LINKS.map(l => `<span>${l}</span>`).join('')}</span><span class="odc-btn odc-sm">${esc(copy.cta)}</span></div>
<div class="odc-body">
<div class="odc-copy"><div class="odc-h">${esc(copy.headline)}</div><div class="odc-sub">${esc(copy.sub)}</div>
<div class="odc-btns"><span class="odc-btn">${esc(copy.cta)}</span><span class="odc-btn odc-ghost">Learn more</span></div></div>
<div class="odc-side">${widget(kind, category)}</div>
</div>
</div>`;
}

const TEMPLATES = {
  card,
  landing,
  dashboard,
  mobile,
  editorial,
};

export const TEMPLATE_NAMES = Object.keys(TEMPLATES);

export function showcaseHtml(profile, options = {}) {
  const template = TEMPLATES[options.template] ? options.template : 'card';
  const name = options.name || 'Style';
  const category = options.category || 'Other';
  return `<div class="odt-host odt-wrap" data-template="${template}">${TEMPLATES[template](profile || {}, name, category)}</div>`;
}

// ------------------------------------------------------------------ legacy

const PHONE_W = 280;
const PHONE_H = 448;

function legacyVariables(theme, prefix) {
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

export function legacyShowcaseHtml(theme, options = {}) {
  const desktop = options.device === 'desktop';
  const dark = theme && theme.dark && typeof theme.dark === 'object' ? theme.dark : null;
  const themeStyle = legacyVariables(theme, 'sc') + (dark ? legacyVariables(dark, 'scd') : legacyVariables(theme, 'scd'));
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
