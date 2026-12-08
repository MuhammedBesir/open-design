import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import {
  DEFAULT_BASE_URL,
  CliError,
  getStyle,
  listStyles,
  resolveBaseUrl,
  searchStyles,
  validateId,
} from './api.mjs';

function textResult(payload) {
  const text = typeof payload === 'string' ? payload : JSON.stringify(payload, null, 2);
  return { content: [{ type: 'text', text }] };
}

function errorResult(err) {
  const message = err instanceof CliError ? err.message : (err?.message ?? String(err));
  return {
    isError: true,
    content: [{ type: 'text', text: `error: ${message}` }],
  };
}

export function createMcpServer(baseUrl = DEFAULT_BASE_URL) {
  const server = new McpServer(
    { name: 'open-design', version: '0.1.0' },
    {
      instructions:
        'Open Design is a gallery of DESIGN.md design styles. ' +
        'Use list_styles to browse, search_styles to find styles by keyword, ' +
        'and get_style to fetch the full DESIGN.md specification and metadata for a style id. ' +
        'To apply a style to a project, write its DESIGN.md to the project root and follow it exactly.',
    },
  );

  server.registerTool(
    'list_styles',
    {
      title: 'List styles',
      description:
        'List all Open Design styles. Optionally filter with a search query matching id, name, description, owner or tags.',
      inputSchema: {
        search: z.string().optional().describe('Optional case-insensitive substring filter'),
      },
    },
    async ({ search }) => {
      try {
        let styles = await listStyles(baseUrl);
        if (search) styles = searchStyles(styles, search);
        return textResult(styles);
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'get_style',
    {
      title: 'Get style',
      description:
        'Get the full DESIGN.md specification and style.json metadata for a style id (e.g. "airbnb", "estu-yemekhane").',
      inputSchema: {
        id: z.string().describe('Style id, lowercase letters/numbers/dashes'),
      },
    },
    async ({ id }) => {
      try {
        const { designMd, styleJson } = await getStyle(baseUrl, validateId(id));
        return textResult({ id, style: styleJson, designMd });
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  server.registerTool(
    'search_styles',
    {
      title: 'Search styles',
      description:
        'Search Open Design styles. mode "substring" (default) matches the query as a literal substring; mode "fuzzy" requires every query token to appear somewhere in the style fields.',
      inputSchema: {
        query: z.string().describe('Search query'),
        mode: z.enum(['substring', 'fuzzy']).optional().describe('Match mode, default "substring"'),
      },
    },
    async ({ query, mode }) => {
      try {
        const styles = await listStyles(baseUrl);
        return textResult(searchStyles(styles, query, mode ?? 'substring'));
      } catch (err) {
        return errorResult(err);
      }
    },
  );

  return server;
}

export async function startMcpServer(baseUrl = DEFAULT_BASE_URL) {
  const resolved = resolveBaseUrl(baseUrl);
  const server = createMcpServer(resolved);
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
