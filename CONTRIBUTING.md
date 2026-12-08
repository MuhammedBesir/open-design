# Contributing Guide

Adding a style to this repository is easy. You have two options:

## Easiest way: ask Claude

If you have the `open-design` skill installed in Claude Code, one sentence is enough:

- "Extract a style from this project and submit it."
- "Extract a style from this site and submit it: https://example.com"
- "List the styles in the collection."

The skill generates `DESIGN.md` and `style.json`, runs the checks, and shows you a preview. Once you approve, it submits it for you.

## Submit with a form (no code)

Don't want to open a pull request by hand? Use the submission form: [Submit a new style](https://github.com/MuhammedBesir/open-design/issues/new?template=new-style.yml).

Pick "Extract from a website URL" to have the style extracted automatically, or "I have a DESIGN.md" to paste your own file. Once a maintainer approves the issue, a pull request is opened for you automatically.

## Adding manually

1. Create a new folder under `styles/`. Use lowercase letters and hyphens for the folder name (like `linear-app`).
2. Put the following files inside the folder:

```
styles/<id>/
  DESIGN.md      file describing the style (Google DESIGN.md format)
  style.json     metadata file
  icons/         icons (if any, individual .svg files)
  screens/       screenshots (if any)
  style.css      the style's CSS for web projects (if any)
  previews/      real screens (if any)
```

3. Example `style.json`:

```json
{
  "name": "My App",
  "type": "original",
  "owner": "your-username",
  "description": "Short one-sentence description.",
  "tags": ["mobile", "dark"],
  "category": "Productivity",
  "source": { "name": "My App", "url": "https://github.com/..." },
  "attribution": null,
  "license": "MIT"
}
```

## Rules

- **Inspired styles:** If `type` is `"inspired"`, `source` is required (the name and URL of the site it was extracted from). The style's page displays a note stating it has no official affiliation.
- **Category (optional):** `category` may be one of `AI`, `Developer tools`, `Fintech`, `Crypto`, `E-commerce`, `Automotive`, `Media`, `Productivity`, `Design`, `Travel`, `Food`, `Health`, `Education`, `Social`, `Gaming`, `Other`. When omitted, the gallery assigns one automatically from the style id and description.
- **No logos or brand assets:** Logos, brand imagery, and font files must not be added to the repository. You may reference font family names in `DESIGN.md`.
- **Takedown requests are honored:** If a brand requests removal, the corresponding style will be removed.
- **Size limits:** Max 2 MB per file, max 5 MB total per style folder.
- **Every style gets a preview:** Missing values are filled automatically so the page never breaks.

## Automated checks (CI)

On every pull request and push, GitHub Actions checks:

- Do `DESIGN.md` and `style.json` exist?
- Does `DESIGN.md` pass lint with zero errors?
- Is `style.json` valid, and is `source` populated when `type` is `"inspired"`?
- Is the folder name formatted properly?
- Are file sizes under the limits, with no disallowed file types?
- Does the site build without errors?

To check for errors locally, run `npm test && npm run check && npm run build`.
