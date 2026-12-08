import http from 'node:http';

export const FIXTURE_STYLES = [
  {
    id: 'alpha-one',
    name: 'Alpha One',
    type: 'original',
    owner: 'tester',
    description: 'A warm orange minimal style.',
    tags: ['light', 'orange'],
    theme: { bg: '#fff' },
  },
  {
    id: 'beta-two',
    name: 'Beta Two',
    type: 'inspired',
    owner: 'someone',
    description: 'A dark blue dashboard style.',
    tags: ['dark', 'blue'],
    theme: { bg: '#000' },
  },
];

const DESIGN_MD = '# Alpha One\n\nUse warm orange accents.\n';
const STYLE_JSON = { name: 'Alpha One', type: 'original', owner: 'tester' };
const STYLE_CSS = ':root { --accent: #f60; }\n';

export function createFixtureServer() {
  const server = http.createServer((req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const send = (status, body, type = 'application/json') => {
      res.writeHead(status, { 'content-type': type });
      res.end(body);
    };

    if (url.pathname === '/data.json') return send(200, JSON.stringify(FIXTURE_STYLES));
    if (url.pathname === '/styles/alpha-one/DESIGN.md') return send(200, DESIGN_MD, 'text/markdown');
    if (url.pathname === '/styles/alpha-one/style.json') return send(200, JSON.stringify(STYLE_JSON));
    if (url.pathname === '/styles/alpha-one/style.css') return send(200, STYLE_CSS, 'text/css');
    if (url.pathname === '/styles/beta-two/DESIGN.md') return send(200, '# Beta Two\n', 'text/markdown');
    if (url.pathname === '/styles/beta-two/style.json') return send(200, JSON.stringify({ name: 'Beta Two' }));
    return send(404, 'not found', 'text/plain');
  });
  return new Promise(resolve => {
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, baseUrl: `http://127.0.0.1:${server.address().port}` });
    });
  });
}
