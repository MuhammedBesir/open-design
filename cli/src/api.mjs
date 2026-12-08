export const DEFAULT_BASE_URL = 'https://open-design-md.vercel.app';
export const ID_PATTERN = /^[a-z0-9]+(-[a-z0-9]+)*$/;

export class CliError extends Error {
  constructor(message, { exitCode = 1 } = {}) {
    super(message);
    this.name = 'CliError';
    this.exitCode = exitCode;
  }
}

export function resolveBaseUrl(flagValue, env = process.env) {
  const raw = flagValue ?? env.OPEN_DESIGN_URL ?? DEFAULT_BASE_URL;
  let url;
  try {
    url = new URL(raw);
  } catch {
    throw new CliError(`Invalid base URL "${raw}". Pass a valid URL via --base-url or OPEN_DESIGN_URL.`);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new CliError(`Invalid base URL "${raw}". Only http and https URLs are supported.`);
  }
  return url.origin + url.pathname.replace(/\/+$/, '');
}

export function validateId(id) {
  if (!id) {
    throw new CliError('Missing style id.');
  }
  if (typeof id !== 'string' || !ID_PATTERN.test(id)) {
    throw new CliError(
      `Invalid style id "${id}". Ids may only contain lowercase letters, numbers and single dashes (e.g. "airbnb", "dji-mavic").`,
    );
  }
  return id;
}

async function request(url, { accept = '*/*' } = {}) {
  let res;
  try {
    res = await fetch(url, {
      headers: { accept },
      signal: AbortSignal.timeout(20000),
      redirect: 'follow',
    });
  } catch (err) {
    throw new CliError(`Could not reach ${url}: ${err.cause?.message ?? err.message}`);
  }
  return res;
}

export async function fetchJson(url) {
  const res = await request(url, { accept: 'application/json' });
  if (!res.ok) {
    throw new CliError(`Request to ${url} failed with HTTP ${res.status}.`);
  }
  try {
    return await res.json();
  } catch {
    throw new CliError(`Request to ${url} did not return valid JSON.`);
  }
}

export async function fetchText(url) {
  const res = await request(url, { accept: 'text/markdown, text/css, text/plain, */*' });
  if (res.status === 404) return null;
  if (!res.ok) {
    throw new CliError(`Request to ${url} failed with HTTP ${res.status}.`);
  }
  return res.text();
}

export async function listStyles(baseUrl) {
  const data = await fetchJson(`${baseUrl}/data.json`);
  if (!Array.isArray(data)) {
    throw new CliError(`${baseUrl}/data.json did not return a list of styles.`);
  }
  return data;
}

export async function getStyle(baseUrl, id) {
  validateId(id);
  const designMd = await fetchText(`${baseUrl}/styles/${id}/DESIGN.md`);
  if (designMd === null) {
    const known = await listStyles(baseUrl).catch(() => null);
    const hint = known?.some(s => s.id === id)
      ? ''
      : known
        ? ` Run "open-design list --search ${id}" to find similar styles.`
        : '';
    throw new CliError(`Style "${id}" was not found on ${baseUrl}.${hint}`);
  }
  const styleJsonText = await fetchText(`${baseUrl}/styles/${id}/style.json`);
  let styleJson = null;
  if (styleJsonText !== null) {
    try {
      styleJson = JSON.parse(styleJsonText);
    } catch {
      styleJson = null;
    }
  }
  return { id, designMd, styleJson };
}

export function matchesQuery(style, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  const haystack = [style.id, style.name, style.description, style.owner, ...(style.tags ?? [])]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();
  return haystack.includes(q);
}

export function searchStyles(styles, query, mode = 'substring') {
  const q = (query ?? '').trim().toLowerCase();
  if (!q) return styles;
  if (mode === 'fuzzy') {
    const tokens = q.split(/\s+/).filter(Boolean);
    return styles.filter(style => {
      const haystack = [style.id, style.name, style.description, style.owner, ...(style.tags ?? [])]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return tokens.every(t => haystack.includes(t));
    });
  }
  return styles.filter(style => matchesQuery(style, q));
}

export async function getStyleCss(baseUrl, id) {
  validateId(id);
  return fetchText(`${baseUrl}/styles/${id}/style.css`);
}
