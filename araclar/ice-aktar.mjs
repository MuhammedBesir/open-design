// awesome-design-md deposundaki stilleri stiller/ klasörüne aktarır.
// Kullanım: node araclar/ice-aktar.mjs <awesome-design-md/design-md dizini>
// Tekrar çalıştırılabilir. stil.json içinde "elle": true olan stillere dokunmaz.
import fs from 'node:fs';
import path from 'node:path';
import * as yaml from 'js-yaml';
import { lint } from '@google/design.md/linter';

const KAYNAK_URL = 'https://github.com/VoltAgent/awesome-design-md';
const kok = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const hedefKok = path.join(kok, 'stiller');

export function kimlikYap(klasor) {
  return klasor.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
}

const OZEL_AD = { 'linear.app': 'Linear', 'mistral.ai': 'Mistral AI', 'opencode.ai': 'OpenCode', 'together.ai': 'Together AI',
  'x.ai': 'xAI', 'dell-1996': 'Dell (1996)', 'nintendo-2001': 'Nintendo (2001)', 'bmw-m': 'BMW M', 'ibm': 'IBM', 'hp': 'HP',
  'bmw': 'BMW', 'sap': 'SAP', 'ysl': 'YSL', 'dji': 'DJI', 'v0': 'v0', 'posthog': 'PostHog', 'github': 'GitHub', 'gitlab': 'GitLab',
  'gitbook': 'GitBook', 'huggingface': 'Hugging Face', 'elevenlabs': 'ElevenLabs', 'mongodb': 'MongoDB', 'paypal': 'PayPal',
  'playstation': 'PlayStation', 'planetscale': 'PlanetScale', 'clickhouse': 'ClickHouse', 'hashicorp': 'HashiCorp',
  'circleci': 'CircleCI', 'deepseek': 'DeepSeek', 'runwayml': 'Runway', 'squareup': 'Square', 'tailwindcss': 'Tailwind CSS',
  'theverge': 'The Verge', 'nerdwallet': 'NerdWallet', 'openai': 'OpenAI', 'spacex': 'SpaceX', 'mydealz': 'mydealz',
  '1win': '1win', 'mckinsey': 'McKinsey', 'voltagent': 'VoltAgent', 'minimax': 'MiniMax', 'jobright': 'Jobright' };

export function adYap(klasor) {
  if (OZEL_AD[klasor]) return OZEL_AD[klasor];
  return klasor.replace(/\.[a-z]+$/, '').split(/[-.]/).map(s => s.charAt(0).toUpperCase() + s.slice(1)).join(' ');
}

function onBilgi(md) {
  const m = md.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!m) return {};
  try { return yaml.load(m[1]) || {}; } catch { return {}; }
}

function ilkCumle(metin = '') {
  const s = String(metin).replace(/\s+/g, ' ').trim();
  const c = (s.match(/^.*?[.!?](\s|$)/) || [s])[0].trim();
  return c.length > 160 ? c.slice(0, 157).replace(/\s+\S*$/, '') + '…' : c;
}

function parlaklik(hex) {
  const m = /^#([0-9a-f]{6})$/i.exec(String(hex || '').trim());
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return (0.299 * (n >> 16) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
}

function zeminRengi(renkler = {}) {
  for (const k of ['background', 'canvas', 'surface', 'neutral']) if (typeof renkler[k] === 'string') return renkler[k];
  return null;
}

function main() {
  const kaynak = process.argv[2];
  if (!kaynak || !fs.existsSync(kaynak)) {
    console.error('Kullanım: node araclar/ice-aktar.mjs <awesome-design-md/design-md dizini>');
    process.exit(2);
  }
  fs.mkdirSync(hedefKok, { recursive: true });
  const atlanan = [], eklenen = [], korunan = [];
  for (const klasor of fs.readdirSync(kaynak).sort()) {
    const dosya = path.join(kaynak, klasor, 'DESIGN.md');
    if (!fs.existsSync(dosya)) continue;
    const kimlik = kimlikYap(klasor);
    const hedef = path.join(hedefKok, kimlik);
    const jsonYol = path.join(hedef, 'stil.json');
    if (fs.existsSync(jsonYol) && JSON.parse(fs.readFileSync(jsonYol, 'utf8')).elle) { korunan.push(kimlik); continue; }
    const md = fs.readFileSync(dosya, 'utf8');
    const rapor = lint(md);
    if (rapor.summary.errors > 0) {
      const hatalar = rapor.findings.filter(f => f.severity === 'error').map(f => f.message).join('; ');
      atlanan.push(`- **${klasor}**: ${hatalar}`);
      continue;
    }
    const ob = onBilgi(md);
    const p = parlaklik(zeminRengi(ob.colors));
    const etiketler = p === null ? [] : [p < 0.5 ? 'koyu' : 'açık'];
    const ad = adYap(klasor);
    const json = {
      ad, tur: 'esinlenilmis', sahip: 'VoltAgent', tarif: ilkCumle(ob.description) || `${ad} sitesinden esinlenilmiş stil.`,
      etiketler, kaynak: { ad }, alinti: { ad: 'awesome-design-md', url: `${KAYNAK_URL}/tree/main/design-md/${klasor}`, lisans: 'MIT' },
      lisans: 'MIT',
    };
    fs.mkdirSync(hedef, { recursive: true });
    fs.writeFileSync(path.join(hedef, 'DESIGN.md'), md);
    fs.writeFileSync(jsonYol, JSON.stringify(json, null, 2) + '\n');
    eklenen.push(kimlik);
  }
  const rapor = ['# İçe aktarma raporu', '', `Eklenen/güncellenen: ${eklenen.length}`, `Elle düzenlendiği için korunan: ${korunan.length}`,
    `Lint hatası yüzünden alınmayan: ${atlanan.length}`, '', ...atlanan, ''].join('\n');
  fs.writeFileSync(path.join(kok, 'araclar', 'ice-aktar-rapor.md'), rapor);
  console.log(rapor);
}

if (import.meta.url === `file://${process.argv[1]}`) main();
