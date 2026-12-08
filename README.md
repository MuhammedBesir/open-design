# Open Design

**A free, open-source alternative to getdesign.md.** Browse 134 design styles with live previews in one place, and apply any style to your own project with a single prompt.

👉 **Visit the site: [open-design-md.vercel.app](https://open-design-md.vercel.app)**

![Home page](docs/images/home.png)

## What's inside?

- **134 styles:** Styles inspired by Airbnb, Apple, Notion, Linear, Stripe, and more, alongside original community designs. *(Inspired styles are unofficial and not affiliated with the respective brands.)*
- **Live previews:** Every style is rendered on the same mobile and desktop frame so you can compare styles effortlessly.
- **Compare:** Put multiple styles side by side to see which one fits your project best.
- **Free:** No accounts, no sign-ups, no ads. Everything is open source.

![Compare styles](docs/images/compare.png)

## First original style: ESTÜ Yemekhane

A mobile-first design with an orange header band, white rounded cards, and pastel category icons.

![ESTÜ Yemekhane](styles/estu-yemekhane/screens/demo.gif)

## Use with Claude

First, install the skill once:

```bash
git clone https://github.com/MuhammedBesir/open-design ~/.open-design && mkdir -p ~/.claude/skills && ln -s ~/.open-design/skill/open-design ~/.claude/skills/open-design
```

Then simply tell Claude Code one of the following:

- *"Apply the ESTÜ Yemekhane style to this project"*
- *"Extract a style from this project and submit it"*
- *"Extract a style from stripe.com"*

## Use from any terminal / Use with Cursor and other agents

A small CLI and MCP server live in [`cli/`](cli/) (Node.js 20+):

```bash
npx open-design list --search stripe   # browse styles
npx open-design show airbnb            # print a DESIGN.md
npx open-design add estu-yemekhane     # drop a style into your project
npx open-design mcp                    # MCP server for agents
```

For Claude Desktop, Cursor and other MCP clients, add this to your MCP config:

```json
{ "mcpServers": { "open-design": { "command": "npx", "args": ["-y", "open-design", "mcp"] } } }
```

See [cli/README.md](cli/README.md) for details.

## Contributing

Want to add your own style or improve the site? Check out the [Contributing Guide](CONTRIBUTING.md). The easiest way is to tell Claude *"extract a style from this project and submit it"*.

## Thanks

- [awesome-design-md](https://github.com/VoltAgent/awesome-design-md): DESIGN.md files for the inspired styles (MIT)
- [Google DESIGN.md](https://github.com/google-labs-code/design.md): the format for style files
- [dembrandt](https://github.com/dembrandt/dembrandt): tool for extracting styles from websites

License: [MIT](LICENSE)
