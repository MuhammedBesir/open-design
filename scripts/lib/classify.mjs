// Classifies a style into a gallery category and a hue bucket.
// The id -> category map is hand-written; keyword fallback covers new styles.

export const CATEGORIES = [
  'AI',
  'Developer tools',
  'Fintech',
  'Crypto',
  'E-commerce',
  'Automotive',
  'Media',
  'Productivity',
  'Design',
  'Travel',
  'Food',
  'Health',
  'Education',
  'Social',
  'Gaming',
  'Other',
];

const ID_CATEGORY = {
  '1win': 'Gaming',
  'airbnb': 'Travel',
  'airtable': 'Productivity',
  'algolia': 'Developer tools',
  'aljazeera': 'Media',
  'anthropic': 'AI',
  'apple': 'Design',
  'arc': 'Productivity',
  'basecamp': 'Productivity',
  'binance': 'Crypto',
  'bitbucket': 'Developer tools',
  'bmw': 'Automotive',
  'bmw-m': 'Automotive',
  'brutal-grid': 'Design',
  'bugatti': 'Automotive',
  'cal': 'Productivity',
  'character': 'AI',
  'chase': 'Fintech',
  'circleci': 'Developer tools',
  'claude': 'AI',
  'clay': 'Productivity',
  'clickhouse': 'Developer tools',
  'cohere': 'AI',
  'coinbase': 'Crypto',
  'composio': 'Developer tools',
  'cursor': 'Developer tools',
  'databricks': 'Developer tools',
  'deepseek': 'AI',
  'dell-1996': 'Design',
  'deloitte': 'Other',
  'dji': 'Other',
  'docker': 'Developer tools',
  'dribbble': 'Design',
  'elevenlabs': 'AI',
  'estu-yemekhane': 'Food',
  'expo': 'Developer tools',
  'ferrari': 'Automotive',
  'figma': 'Design',
  'framer': 'Design',
  'gamma': 'AI',
  'gemini': 'AI',
  'ghost': 'Media',
  'gitbook': 'Developer tools',
  'github': 'Developer tools',
  'gitlab': 'Developer tools',
  'hashicorp': 'Developer tools',
  'hp': 'Other',
  'huggingface': 'AI',
  'ibm': 'Other',
  'intercom': 'Productivity',
  'jenkins': 'Developer tools',
  'jobright': 'Other',
  'kraken': 'Crypto',
  'lamborghini': 'Automotive',
  'langchain': 'Developer tools',
  'linear-app': 'Productivity',
  'loom': 'Productivity',
  'lovable': 'AI',
  'mastercard': 'Fintech',
  'mckinsey': 'Other',
  'mercury': 'Fintech',
  'meta': 'Social',
  'midjourney': 'AI',
  'midnight-mono': 'Developer tools',
  'minimax': 'AI',
  'mintlify': 'Developer tools',
  'miro': 'Design',
  'mistral-ai': 'AI',
  'mixpanel': 'Productivity',
  'mongodb': 'Developer tools',
  'mydealz': 'E-commerce',
  'nerdwallet': 'Fintech',
  'netlify': 'Developer tools',
  'nike': 'E-commerce',
  'nintendo-2001': 'Gaming',
  'notion': 'Productivity',
  'nuxt': 'Developer tools',
  'nvidia': 'Other',
  'ollama': 'Developer tools',
  'openai': 'AI',
  'opencode-ai': 'Developer tools',
  'oracle': 'Other',
  'oura': 'Health',
  'palantir': 'Other',
  'paypal': 'Fintech',
  'perplexity': 'AI',
  'pinterest': 'Social',
  'planetscale': 'Developer tools',
  'playstation': 'Gaming',
  'posthog': 'Developer tools',
  'prisma': 'Developer tools',
  'ramp': 'Fintech',
  'raycast': 'Productivity',
  'renault': 'Automotive',
  'replicate': 'AI',
  'replit': 'Developer tools',
  'resend': 'Developer tools',
  'retool': 'Developer tools',
  'revolut': 'Fintech',
  'runwayml': 'AI',
  'sanity': 'Developer tools',
  'sap': 'Other',
  'sentry': 'Developer tools',
  'shopify': 'E-commerce',
  'sketch': 'Design',
  'slack': 'Productivity',
  'snowflake': 'Developer tools',
  'soft-pastel': 'Design',
  'spacex': 'Other',
  'spotify': 'Media',
  'squareup': 'Fintech',
  'starbucks': 'Food',
  'storybook': 'Developer tools',
  'stripe': 'Fintech',
  'suno': 'AI',
  'supabase': 'Developer tools',
  'superhuman': 'Productivity',
  'svelte': 'Developer tools',
  'tailwindcss': 'Developer tools',
  'tesla': 'Automotive',
  'theverge': 'Media',
  'threads': 'Social',
  'todoist': 'Productivity',
  'together-ai': 'AI',
  'uber': 'Other',
  'v0': 'AI',
  'vercel': 'Developer tools',
  'vite': 'Developer tools',
  'vodafone': 'Other',
  'voltagent': 'AI',
  'warp': 'Developer tools',
  'webflow': 'Design',
  'wired': 'Media',
  'wise': 'Fintech',
  'x-ai': 'AI',
  'ysl': 'E-commerce',
  'zapier': 'Productivity',
};

const KEYWORDS = [
  ['crypto', 'Crypto'],
  ['bitcoin', 'Crypto'],
  ['blockchain', 'Crypto'],
  ['defi', 'Crypto'],
  ['fintech', 'Fintech'],
  ['payment', 'Fintech'],
  ['banking', 'Fintech'],
  ['bank', 'Fintech'],
  ['invest', 'Fintech'],
  ['wallet', 'Fintech'],
  ['loan', 'Fintech'],
  ['insurance', 'Fintech'],
  ['credit', 'Fintech'],
  ['checkout', 'E-commerce'],
  ['e-commerce', 'E-commerce'],
  ['shop', 'E-commerce'],
  ['retail', 'E-commerce'],
  ['store', 'E-commerce'],
  ['marketplace', 'E-commerce'],
  ['fashion', 'E-commerce'],
  ['car', 'Automotive'],
  ['automotive', 'Automotive'],
  ['vehicle', 'Automotive'],
  ['ev', 'Automotive'],
  ['electric vehicle', 'Automotive'],
  ['media', 'Media'],
  ['news', 'Media'],
  ['magazine', 'Media'],
  ['editorial', 'Media'],
  ['music', 'Media'],
  ['podcast', 'Media'],
  ['streaming', 'Media'],
  ['video', 'Media'],
  ['productivity', 'Productivity'],
  ['project management', 'Productivity'],
  ['task', 'Productivity'],
  ['note', 'Productivity'],
  ['calendar', 'Productivity'],
  ['email', 'Productivity'],
  ['collaboration', 'Productivity'],
  ['design tool', 'Design'],
  ['ui kit', 'Design'],
  ['portfolio', 'Design'],
  ['agency', 'Design'],
  ['travel', 'Travel'],
  ['hotel', 'Travel'],
  ['flight', 'Travel'],
  ['booking', 'Travel'],
  ['trip', 'Travel'],
  ['restaurant', 'Food'],
  ['food', 'Food'],
  ['cafe', 'Food'],
  ['menu', 'Food'],
  ['coffee', 'Food'],
  ['health', 'Health'],
  ['fitness', 'Health'],
  ['medical', 'Health'],
  ['wellness', 'Health'],
  ['education', 'Education'],
  ['course', 'Education'],
  ['learning', 'Education'],
  ['school', 'Education'],
  ['university', 'Education'],
  ['social', 'Social'],
  ['community', 'Social'],
  ['chat', 'Social'],
  ['network', 'Social'],
  ['gaming', 'Gaming'],
  ['game', 'Gaming'],
  ['esport', 'Gaming'],
  ['ai', 'AI'],
  ['artificial intelligence', 'AI'],
  ['machine learning', 'AI'],
  ['llm', 'AI'],
  ['chatbot', 'AI'],
  ['developer', 'Developer tools'],
  ['api', 'Developer tools'],
  ['sdk', 'Developer tools'],
  ['cli', 'Developer tools'],
  ['database', 'Developer tools'],
  ['devops', 'Developer tools'],
  ['infrastructure', 'Developer tools'],
  ['code', 'Developer tools'],
  ['framework', 'Developer tools'],
  ['open source', 'Developer tools'],
];

function isObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isCategory(value) {
  return typeof value === 'string' && CATEGORIES.includes(value);
}

const KEYWORD_RES = KEYWORDS.map(([word, cat]) => [new RegExp(`\\b${word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?\\b`, 'i'), cat]);

function keywordCategory(text) {
  const hay = String(text || '');
  for (const [re, category] of KEYWORD_RES) {
    if (re.test(hay)) return category;
  }
  return 'Other';
}

export function category(id, json = {}) {
  if (isObject(json) && isCategory(json.category)) return json.category;
  if (typeof id === 'string' && Object.prototype.hasOwnProperty.call(ID_CATEGORY, id)) {
    return ID_CATEGORY[id];
  }
  const text = [json.name, json.description, ...(Array.isArray(json.tags) ? json.tags : [])].join(' ');
  return keywordCategory(text);
}

function parseColorChannels(value) {
  // Minimal hex/rgb parser; returns {r,g,b} 0-255 or null.
  const text = String(value || '').trim().toLowerCase();
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6})$/.exec(text);
  if (hex) {
    let h = hex[1];
    if (h.length === 3) h = [...h].map(c => c + c).join('');
    return { r: parseInt(h.slice(0, 2), 16), g: parseInt(h.slice(2, 4), 16), b: parseInt(h.slice(4, 6), 16) };
  }
  const rgb = /^rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)/.exec(text);
  if (rgb) return { r: +rgb[1], g: +rgb[2], b: +rgb[3] };
  return null;
}

export const HUES = ['red', 'orange', 'yellow', 'green', 'teal', 'blue', 'purple', 'pink', 'neutral'];

export const HUE_COLORS = {
  red: '#ef4444',
  orange: '#f97316',
  yellow: '#eab308',
  green: '#22c55e',
  teal: '#14b8a6',
  blue: '#3b82f6',
  purple: '#8b5cf6',
  pink: '#ec4899',
  neutral: '#a1a1aa',
};

export function hue(color) {
  const c = parseColorChannels(color);
  if (!c) return 'neutral';
  const r = c.r / 255, g = c.g / 255, b = c.b / 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  if (d < 0.08 || l < 0.06 || l > 0.94) return 'neutral';
  const s = d / (1 - Math.abs(2 * l - 1));
  if (s < 0.18) return 'neutral';
  let h;
  if (max === r) h = 60 * (((g - b) / d) % 6);
  else if (max === g) h = 60 * ((b - r) / d + 2);
  else h = 60 * ((r - g) / d + 4);
  h = (h + 360) % 360;
  if (h < 10 || h >= 345) return 'red';
  if (h < 45) return 'orange';
  if (h < 70) return 'yellow';
  if (h < 165) return 'green';
  if (h < 195) return 'teal';
  if (h < 255) return 'blue';
  if (h < 290) return 'purple';
  return 'pink';
}
