# open-design CLI & MCP server

Command-line tool and [Model Context Protocol](https://modelcontextprotocol.io) server for the [Open Design](https://open-design-md.vercel.app) style collection — 130+ `DESIGN.md` styles you can browse, inspect and drop into any project.

## Install

Requires Node.js 20+.

```bash
npm install -g open-design
# or run without installing:
npx open-design list
```

## Usage

```bash
open-design list [--search <query>] [--json]
open-design show <id>
open-design add <id> [--dir <path>] [--force]
open-design mcp
```

Global option: `--base-url <url>` (or the `OPEN_DESIGN_URL` environment variable) points the CLI at another Open Design deployment. Default: `https://open-design-md.vercel.app`.

### `list`

Prints a table of all styles (id, name, type, description). `--search` filters by id, name, description, owner or tags; `--json` prints raw JSON.

```bash
open-design list --search stripe
open-design list --json
```

### `show`

Prints the full `DESIGN.md` specification for a style.

```bash
open-design show airbnb
```

### `add`

Downloads a style into a project: `DESIGN.md` at the project root, plus `design/<id>/style.css` and `design/<id>/style.json` when available. Refuses to overwrite an existing `DESIGN.md` unless `--force` is passed.

```bash
open-design add estu-yemekhane --dir ../my-app
```

Then ask your AI agent: **"Apply DESIGN.md to this project."**

### `mcp`

Starts an MCP server over stdio with three tools:

- `list_styles(search?)` — list styles, optionally filtered
- `get_style(id)` — full `DESIGN.md` text + `style.json` metadata
- `search_styles(query, mode?)` — `mode` is `"substring"` (default) or `"fuzzy"`

## Use with Claude Desktop / Cursor

Add to your MCP client config (`claude_desktop_config.json` or `.cursor/mcp.json`):

```json
{
  "mcpServers": {
    "open-design": {
      "command": "npx",
      "args": ["-y", "open-design", "mcp"]
    }
  }
}
```

To point at a self-hosted deployment, add `"env": { "OPEN_DESIGN_URL": "https://example.com" }`.

## Development

```bash
npm install
npm test        # node --test, uses a local fixture server (no network)
```

Layout: `bin/open-design.mjs` (entry), `src/api.mjs` (HTTP + validation), `src/cli.mjs` (commands), `src/mcp.mjs` (MCP server), `test/` (tests + fixture).
