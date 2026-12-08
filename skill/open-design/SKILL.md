---
name: open-design
description: List the Open Design style collection, apply a style to a project, extract a style from a project or website, and submit it to the collection. Trigger on English and Turkish phrases like "apply style", "design style", "extract style", "DESIGN.md", "stil uygula", "tasarım stili", "stil çıkar".
---

# open-design — Open Design

This skill manages the open-source design style collection. Styles live under `styles/<id>/`, where each folder contains `DESIGN.md` (the specification) and `style.json` (metadata). Site: https://open-design-md.vercel.app

## Find the repo root

1. Resolve the real directory of this file (`SKILL.md`), following symlinks.
2. Go up two levels: `skill/open-design/` → `skill/` → repo root.
3. Run all commands from the repo root.

Keep the repository up to date before every run:

```bash
cd <repo-root> && git pull --ff-only
```

Run silently; if it fails, continue and inform the user.

## List

Read `styles/*/style.json`. For each style, display:

- name (`name`)
- type (`type`: `original` = Original, `inspired` = Inspired)
- owner (`owner`)
- description (`description`)
- site link: `https://open-design-md.vercel.app/style/<id>`

If a requested style is not found, suggest similarly named styles.

## Apply

Identify the name or ID of the style the user wants. Read the files under `styles/<id>/`.

### New project

1. Copy `DESIGN.md` to the project root.
2. If `icons/` or `style.css` exist, copy them into the project's assets folder.
3. Build the UI using the project's existing tech stack with the exact values from `DESIGN.md`. Colors, typography, border radii, and font weights must match verbatim—never make it "similar but different."

### Existing UI

When applying a style to a project that already has a UI:

- Only add or update the foundation: color tokens, typography, icons, and CSS.
- Do not touch screens or component structure unless the user asked to rewrite screens.
- When finished, always ask: **"Would you like me to convert all screens to this style too?"**

## Extract from code

When the user wants to extract a style from an existing project:

1. Read the project's CSS, theme, and template files (color variables, fonts, border radius values, component styles).
2. Take values strictly from code; do not guess.
3. Write `DESIGN.md` following Google DESIGN.md section order: front matter (`version`, `name`), Overview, Colors, Typography, Layout, Elevation, Components, Do's and Don'ts.
4. Write `style.json`: `type: "original"`, `owner` = the user's GitHub username (ask if unclear), `description` in one sentence, `tags`, `license: "MIT"`, `manual: true`.
5. If inline SVG icons exist, extract them to `icons/<name>.svg` (using `currentColor` stroke).
6. Ask the user for screenshots (optional; place under `screens/`).
7. Run `npx designmd lint` and fix any errors.

## Extract from website

When the user provides a website URL, use `dembrandt`. Verify the flags first:

```bash
npx dembrandt --help
```

General invocation (adjust flags based on `--help` output):

```bash
npx dembrandt <url> --design-md --screenshot <output.png>
```

- Add `--dark-mode` if a dark theme is needed; add `--mobile` for mobile view.
- Turn the extracted `DESIGN.md` into a clean, well-structured specification while keeping raw values intact.
- `style.json`: `type: "inspired"`, `source: { "name": "<site name>", "url": "<url>" }`, `attribution: null` (dembrandt is a tool, not a source collection), `owner`: output of `gh api user -q .login`.
- **Never download logos, brand imagery, or font files.**
- Run `npx designmd lint` and fix any errors.

## Submit

Follow the same steps for both extraction paths (from code or from a website):

1. Run `npm run check` and fix any errors.
2. Run `npm run build`, open the style page, and show the user the preview: `https://open-design-md.vercel.app/style/<id>` (or the local `dist/` output).
3. Once the user approves, submit:
   - **Repo owner:** push directly to `main`.
   - **Everyone else:**
     ```bash
     gh repo fork --clone=false
     # create a branch, add files, commit
     git commit -m "New style: <name>"
     git push <fork> <branch>
     gh pr create
     ```
4. Keep the commit message short and in English: `New style: <name>`.

## style.json contract

```json
{
  "name": "ESTÜ Yemekhane",
  "type": "original",
  "owner": "MuhammedBesir",
  "description": "Mobile-first design with an orange header band and white rounded cards.",
  "tags": ["mobile", "light", "orange"],
  "source": { "name": "ESTÜ Yemekhane", "url": "https://github.com/MuhammedBesir/estu_yemekhane" },
  "attribution": null,
  "license": "MIT",
  "preview": { "header": "primary" },
  "manual": true
}
```

Rules:

- `type`: `original` or `inspired`.
- If `inspired`, `source` is required; `source.name` is required, `url` is optional.
- `attribution`: `null` or `{ "name", "url", "license" }`.
- `preview`: optional; maps theme slots to token names (e.g., `"header": "primary"`).
- `manual: true` prevents manually added style files from being overwritten by the import script.
- Size limits: single file ≤ 2 MB, style folder total ≤ 5 MB.
