# Tasarım Stilleri Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build an open-source, free alternative to getdesign.md. It is a GitHub repo of DESIGN.md styles, a static gallery site on Vercel, and a Claude Code skill.

**Architecture:** Styles live in `stiller/<kimlik>/`. Each style has a `DESIGN.md` (Google format) and a `stil.json` (metadata). A Node build script (`araclar/derle.mjs`) reads every style folder and writes a fully static site to `dist/`, which Vercel serves. Shared libraries handle three jobs:
- read styles,
- resolve tokens into a preview theme,
- validate metadata.

These libraries are used by the build, the import script and the CI check.

**Tech Stack:** Node 22 (ESM, `node:test`), `js-yaml`, `fflate` (zip), `@google/design.md` 0.4.x (lint, dev dependency). There is no frontend framework: the build writes plain HTML/CSS/JS.

**Spec:** `docs/superpowers/specs/2026-12-08-tasarim-stilleri-design.md`

## Global Constraints

- All user-facing text is in Turkish: site, README, KATKI.md, skill messages.
- Commit messages are short and plain Turkish. They mention no security details and no test steps.
- No paywall, no login, no ads, no tracking.
- Every style has a preview. A style with missing tokens must still render, with fallbacks filled in.
- Esinlenilmiş styles show: "Bu stil {kaynak.ad} sitesinden esinlenilmiştir. {kaynak.ad} ile resmi bir bağı yoktur."
- No brand logos, brand images or font files in the repo.
- awesome-design-md content is MIT (Copyright (c) 2026 VoltAgent). Keep the notice in LICENSE and credit it in README and on style pages.
- The site's own look follows ESTÜ Yemekhane: accent `#f2542d`, ink `#14213d`, bg `#f5f6f8`, white cards with 18px radius, font Plus Jakarta Sans. It is phone-first and has no horizontal scroll at 360px.
- Folder ids match `^[a-z0-9]+(-[a-z0-9]+)*$`. Dots become dashes (`linear.app` → `linear-app`).
- Size limits: any single file ≤ 2 MB; a style folder ≤ 5 MB in total.

## Data contracts

`stil.json`:
```json
{
  "ad": "ESTÜ Yemekhane",
  "tur": "ozgun",
  "sahip": "MuhammedBesir",
  "tarif": "Telefon öncelikli, turuncu başlık bandı ve beyaz yuvarlak kartlar.",
  "etiketler": ["telefon", "açık", "turuncu"],
  "kaynak": { "ad": "ESTÜ Yemekhane", "url": "https://github.com/MuhammedBesir/estu_yemekhane" },
  "alinti": null,
  "lisans": "MIT",
  "vitrin": { "baslik": "primary" }
}
```

Field rules:
- `tur` is either `ozgun` or `esinlenilmis`.
- `kaynak` is required when `tur` is `esinlenilmis`. It needs `kaynak.ad`; `url` is optional.
- `alinti` is either null or `{ "ad", "url", "lisans" }`.
- `vitrin` is optional. It maps theme slots to token names and overrides the automatic mapping. Example: `"baslik": "primary"` paints the preview header band with `colors.primary`.

The Tema object, as returned by `temaCoz`:

```
{ bg, card, ink, mut, line, p, onp, hd, hdink,
  r, br, font, hfont, hw, golge,
  dark: Tema|null }
```

- The color fields (`bg` through `hdink`) are CSS colors.
- `r` is the card radius and `br` is the button radius, both in px.
- `font` and `hfont` are CSS `font-family` strings with fallbacks.
- `hw` is the heading weight.
- `golge` is a CSS box-shadow.

## Review Focus

1. **A DESIGN.md with no `colors.primary`, or only odd names** (e.g. Nintendo's `amber` button, Atmospheric Glass's `primary: #ffffff` on a dark bg). Expected: the preview is still readable. Text contrast against its background stays ≥ 3:1, and `onp` is chosen by contrast, not trusted blindly.
2. **Token references like `"{colors.primary}"` and YAML comments after values.** Expected: references are resolved and comments are ignored. A raw `{…}` string must never reach CSS.
3. **Hostile or odd text in DESIGN.md/stil.json** (`<script>`, quotes, `&`, very long descriptions). Expected: everything is HTML-escaped and long text wraps. The build never breaks the page.
4. **A style folder with no `ikonlar/`, `ekranlar/` or `onizleme/`.** Expected: those sections are hidden, with no empty headings or broken links.
5. **Re-running the import.** Expected: it is idempotent. Hand-edited `stil.json` or `DESIGN.md` files (marked with `"elle": true` in stil.json) are not overwritten. A failing-lint style goes to `araclar/ice-aktar-rapor.md`, not into `stiller/`.

---

### Task 1: Repo skeleton and import (done by lead)

**Files:** `package.json`, `.gitignore`, `LICENSE`, `araclar/ice-aktar.mjs`, `stiller/*` (imported)

- [ ] `git init`, add `package.json`, then `npm i js-yaml fflate` (js-yaml 5: `import * as yaml from "js-yaml"`) and `npm i -D @google/design.md`.

  `package.json` scripts:
  - `"build": "node araclar/derle.mjs"`
  - `"test": "node --test"`
  - `"kontrol": "node araclar/kontrol.mjs"`
  - `"ice-aktar": "node araclar/ice-aktar.mjs"`
- [ ] Write the import script. Usage: `node araclar/ice-aktar.mjs <awesome-design-md/design-md dizini>`. For each subfolder with a `DESIGN.md`:
  - lint it, and skip it if there are errors,
  - copy `DESIGN.md`,
  - write `stil.json` with these fields:
    - `ad`: the brand name, title-cased from the folder name
    - `tur`: `esinlenilmis`
    - `sahip`: `VoltAgent`
    - `tarif`: the first sentence of the front-matter `description`, ≤ 160 chars
    - `etiketler`: `koyu` or `açık`, from the luminance of the bg
    - `kaynak`: `{ad}`
    - `alinti`: `{ad:"awesome-design-md", url, lisans:"MIT"}`
  - Folders whose stil.json has `elle: true` are skipped.
- [ ] Run the import, then commit `İlk iskelet ve içe aktarılan stiller`.

### Task 2: Core libraries

**Files:**
- Create: `araclar/lib/stil-oku.mjs`, `araclar/lib/tema.mjs`, `araclar/lib/dogrula.mjs`
- Test: `test/stil-oku.test.mjs`, `test/tema.test.mjs`, `test/dogrula.test.mjs`, fixtures in `test/fixtures/`

**Interfaces (produces):**
- `stilOku(klasor: string) => { kimlik, json, tokens, govde, dosyalar: { ikonlar: string[], ekranlar: string[], onizleme: string[], css: boolean } }`
  - `tokens` is the merged YAML from front matter and from fenced ```yaml blocks.
  - `govde` is the markdown without front matter.
  - File lists are relative names, sorted.
- `stilleriOku(kok: string) => Stil[]`: every subfolder that has DESIGN.md. Sorted: `ozgun` first, then by `ad` using the `tr` locale.
- `tokenCoz(tokens, deger) => string`: resolves `{a.b}` references recursively, with a depth limit of 10.
- `temaCoz(tokens, eslesme?: object) => Tema`
- `kontrast(renk1, renk2) => number`: the WCAG contrast ratio, or `null` for colors it cannot parse.
- `fontlar(tokens) => string[]`: unique first family names from typography, quotes stripped.
- `stilJsonDogrula(json, kimlik) => string[]`: Turkish error messages; empty means valid.

**`temaCoz` rules.** Try names in order and use the first one that exists. Values may be references.
- `bg`: `background`, `canvas`, `surface`, `neutral`, `canvas-soft` (fallback `#ffffff`)
- `card`: `surface-card`, `surface-container-lowest`, `surface`, `card`, `canvas`. If equal to `bg` on a light theme, use `#ffffff`; on a dark theme, lighten by 4%.
- `ink`: `on-background`, `on-surface`, `ink`, `text`, `body`, `primary-text`. If it is missing, or its contrast with `bg` is < 3, use `#111` or `#f5f5f5` by bg luminance.
- `mut`: `muted`, `ink-muted`, `ink-subtle`, `on-surface-variant`, `secondary`. Fallback: `ink` at 65% opacity, via `color-mix`.
- `line`: `hairline`, `outline-variant`, `border`, `line`, `outline`. Fallback: `color-mix(in srgb, ink 12%, bg)`.
- `p`: `components.button-primary.backgroundColor`, then `primary`, `accent`, `brand`, `tertiary`.
- `onp`: `components.button-primary.textColor`, then `on-primary`. Whichever is chosen, if its contrast with `p` is < 3, use `#fff` or `#111` instead.
- `hd`/`hdink`: `eslesme.baslik` if given, else `bg`/`ink`.
- `r`: `rounded.lg`, `rounded.md`, `rounded.card`; `rem` × 16. Fallback 12.
- `br`: `rounded.md`, `rounded.sm`, `r`.
- `font`: the body/text typography font, else the first typography font, then `, system-ui, sans-serif`.
- `hfont`: the first typography key containing `display`/`headline`/`h1`/`title`.
- `hw`: that key's fontWeight, else 700.
- `golge`: `0 6px 18px rgba(0,0,0,.10)` on light; `none` on dark.
- `dark`: if `colors.dark` is an object, `temaCoz` over the tokens with `colors` replaced by `{...colors, ...colors.dark}`. Otherwise `null`.

- [ ] **Step 1: Write failing tests.** Use these fixtures:
  - (a) a minimal style with front matter only,
  - (b) a copy of `stiller/airbnb/DESIGN.md` from Task 1,
  - (c) Yemekhane-like tokens with `colors.dark`,
  - (d) a style with only interleaved yaml blocks,
  - (e) a style with `primary: "#ffffff"` on bg `#0b1326`.

  Assertions:
  - `temaCoz(airbnb).p === "#ff385c"`
  - `tokenCoz` resolves `"{colors.primary}"`
  - (c) gives a non-null `dark` with `dark.bg === "#0e1014"`
  - (e) gives `kontrast(t.onp, t.p) >= 3` and `kontrast(t.ink, t.bg) >= 3`
  - `stilJsonDogrula({tur:"esinlenilmis", ad:"X", sahip:"y", tarif:"z", etiketler:[], lisans:"MIT"}, "x")` mentions `kaynak`
  - `stilJsonDogrula` rejects the id `Linear.App`
  - `stilleriOku` puts `ozgun` styles first
  - YAML trailing comments do not leak into values
- [ ] **Step 2:** Run `npm test` and confirm it fails.
- [ ] **Step 3:** Implement the three modules.
- [ ] **Step 4:** Run `npm test` and confirm everything passes. Also run a quick script: `temaCoz` over all `stiller/*` must throw nothing, and every theme must have `kontrast(ink,bg) >= 3`.

### Task 3: ESTÜ Yemekhane style

**Files:** `stiller/estu-yemekhane/{DESIGN.md, stil.json, stil.css, ikonlar/*.svg, ekranlar/*, onizleme/{ana,menu,giris}.html}`

Source: `/home/MuhammedBesir/yemekhane/ui.py`, `sablonlar.py`, `docs/`.

- [ ] **`DESIGN.md`:**
  - `version: alpha`, `name: ESTÜ Yemekhane`.
  - Colors are copied exactly from `ui.py` `:root`. Dark colors go under `colors.dark`.
  - Typography uses Plus Jakarta Sans and the sizes and weights used in the CSS: 30/800 for the wallet value, 21/800 for the header name, 18/800 for section titles, 15/700 for body bold, 12.5/600 for meta, 11/700 for uppercase labels.
  - `rounded` lists all radii used: 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 20, 22 px, plus `full: 9999px`.
  - `spacing`: gutter 16px, max-width 560px.
  - `components`: button-primary, button-wide, button-ghost, button-danger, card, header-band, wallet-card, day-chip, dish-card, list-row, tag-ok, tag-go, note, tab-bar.
  - Prose sections follow the spec order. The Overview carries the user's 7-point description (see spec). There is an icons subsection under Components with `@ikonlar/...` refs and the category bg/stroke pairs from `IC`. Do's and Don'ts are included.
  - It must pass `npx designmd lint` with 0 errors.
- [ ] **`stil.json`:** as in the Data contracts example, with `"elle": true`.
- [ ] **`stil.css`:** the `:root` vars, the dark block and the generic component rules from `ui.py` CSS. Drop app-specific rules: the bank form, `.auth` QR image. Comments in Turkish.
- [ ] **`ikonlar/`:** one SVG per `SVG` key, named `<key>.svg`, stroke `currentColor`, plus one per `IC` category, named `kategori-<key>.svg`, with stroke set to its color. Use the attributes of `ic()`/`kic()`.
- [ ] **`ekranlar/`:** copy `ana.png`, `menu.png`, `rez.png`, `giris.png`, `demo.gif`. Each must be ≤ 2 MB.
- [ ] **`onizleme/`:** three self-contained HTML screens that link `../stil.css` and inline the SVGs. They copy the markup of `sablonlar.py` `home`, `menu` and `login` with fake data. Light/dark follows `prefers-color-scheme`, and `?tema=koyu` forces dark through a `data-tema` attribute. Add `[data-tema=koyu]` rules mirroring the dark block to `stil.css`.
- [ ] **Verify:** lint passes, and opening `onizleme/ana.html` looks like `ekranlar/ana.png`.

### Task 4: Site build

**Files:**
- Create: `araclar/derle.mjs`, `araclar/sayfalar/{ortak,ana,stil,karsilastir}.mjs`, `site/{site.css, vitrin.css, ana.js, stil.js, karsilastir.js, favicon.svg}`, `vercel.json`
- Test: `test/derle.test.mjs`

**Consumes:** Task 2's `stilleriOku`, `temaCoz`, `fontlar`.

**Produces:**
- `dist/index.html`
- `dist/stil/<kimlik>/index.html`
- `dist/karsilastir/index.html`
- `dist/veri.json`: `[{kimlik, ad, tur, sahip, tarif, etiketler, tema}]`
- `dist/stiller/<kimlik>/...`: a raw copy of every style file
- `dist/indir/<kimlik>.zip`

**`vercel.json`:** `{"buildCommand":"npm run build","outputDirectory":"dist","cleanUrls":true}`

**Pages:**
- **Ortak vitrin.** One function, `vitrinHtml(tema, {cihaz:"telefon"|"masaustu", boyut})`. It returns a mock screen driven only by CSS variables from Tema:
  - Phone: header band with "Merhaba, / Ayşe Yılmaz", a wallet card, a section title, a 2-card grid, a list row, a primary button and a 4-tab bar. This is the sohbet prototype at `docs/taslak-onizleme.html`; reuse its markup idea.
  - Desktop: top nav, hero heading, 3 feature cards, a button pair.

  The same markup is used for every style.
- **Ana sayfa.** Header: site name `Tasarım Stilleri`, one-line Turkish pitch, links to the GitHub repo and to `KATKI.md`. Then a search input and filter chips: Tümü / Özgün / Esinlenilmiş / Açık / Koyu. Then a grid of cards: a small phone vitrin at scale 0.6, the name, a tür rozeti and the owner.
  - Cards use the style font name with system fallbacks. No webfont loading on the home page.
  - Filtering is client-side in `ana.js` over `data-*` attributes.
- **Stil sayfası:**
  - Title, tarif, tür, sahip, and the source/attribution note.
  - "Claude'a şunu söyle" box with the text `"{ad}" stilini bu projeye uygula`, plus a copy button.
  - Gündüz/Gece toggle, shown only when `tema.dark` exists.
  - Phone and desktop vitrin.
  - Real screens: iframes of `onizleme/*.html`, if present.
  - Palette: every color token; click copies the hex and shows a toast "Kopyalandı".
  - Typography samples.
  - İkonlar: grid with a download link each.
  - Ekranlar: images, plus the gif/video.
  - Buttons: "DESIGN.md'yi kopyala" (fetches the raw copy), "DESIGN.md indir", "Tümünü indir (.zip)".
  - DESIGN.md text in a collapsible `<details>`.
  - Load Google Fonts for `fontlar(tokens)` on this page only.
- **Karşılaştır.** Checkbox list with search, which fills `?s=a,b,c`. Phones are rendered side by side, client-side, from `veri.json`. Default selection: `estu-yemekhane,airbnb,notion,linear-app`.
- **Footer** on every page: "Açık kaynak · MIT", with credit to awesome-design-md and Google DESIGN.md.
- **Escaping.** All text from styles goes through one `kacir()` HTML-escape helper.

- [ ] **Step 1: Failing tests** in `test/derle.test.mjs`. Run the build into a temp dir over a fixture `stiller/` and assert:
  - `index.html` contains every style's `ad`, escaped (a fixture `ad` of `<b>&"x"</b>` must appear as `&lt;b&gt;&amp;&quot;x&quot;&lt;/b&gt;`),
  - a style with no `ikonlar/` has no "İkonlar" heading,
  - an esinlenilmiş style page contains "resmi bir bağı yoktur",
  - the zip file exists and contains `DESIGN.md`,
  - no `{colors.` string appears in any output HTML.
- [ ] **Step 2:** Implement. `derle.mjs` accepts `--kok <stiller dizini> --cikti <dizin>`, defaulting to `stiller` and `dist`.
- [ ] **Step 3:** Run `npm test` and `npm run build`. Then open `dist/index.html`, one style page and the compare page at 390px and 1280px widths. Check: no horizontal scroll, no console errors, the home page loads in well under 1 s locally with 134 cards.

### Task 5: CI check

**Files:** `araclar/kontrol.mjs`, `.github/workflows/kontrol.yml`, `test/kontrol.test.mjs`

- [ ] `kontrol.mjs` checks every `stiller/*` folder:
  - DESIGN.md and stil.json exist,
  - `stilJsonDogrula` passes,
  - `lint()` from `@google/design.md/linter` reports 0 errors,
  - the id regex matches,
  - the size limits hold,
  - no files with extensions outside `.md .json .css .svg .png .jpg .jpeg .webp .gif .mp4 .html`.

  It prints Turkish errors grouped by style and exits 1 on any error. Test it with fixture folders: one good, one with a bad id, one oversize.
- [ ] Workflow, on `push` and `pull_request`, Node 22: `npm ci`, `npm test`, `npm run kontrol`, `npm run build`.

### Task 6: Skill, README, KATKI

**Files:** `skill/stil/SKILL.md`, `README.md`, `KATKI.md`, `docs/gorseller/*` (screenshots of the site)

- [ ] **`SKILL.md`.** The frontmatter `description` triggers on Turkish and English phrases: "stil uygula", "tasarım stili", "stil çıkar", "design style", "DESIGN.md". The skill finds the repo root as `../..` from its own directory, after resolving symlinks, and runs `git pull --ff-only` quietly before reading. Sections:
  - **Kurulum:** one command block.
    ```
    git clone https://github.com/MuhammedBesir/tasarim-stilleri ~/.tasarim-stilleri && mkdir -p ~/.claude/skills && ln -s ~/.tasarim-stilleri/skill/stil ~/.claude/skills/stil
    ```
  - **Listele:** read `stiller/*/stil.json` and show the name, tür and site link.
  - **Uygula, yeni proje:** copy DESIGN.md to the project root, plus `ikonlar/` and `stil.css` (web projects) into the project's asset folder. Build the UI with the project's stack from DESIGN.md values, exactly.
  - **Uygula, mevcut UI:** add only tokens, font, icons and CSS. Touch no screens. At the end ask "Tüm ekranları da bu stile çevireyim mi?"
  - **Koddan çıkar:** read the CSS, theme and template files. Take values from code only. Write DESIGN.md (Google section order) and stil.json (`tur: ozgun`). Extract inline SVG icons to files. Ask the user for screenshots (optional). Run `npx designmd lint`.
  - **Siteden çıkar:** `npx dembrandt <url> --design-md --screenshot …`, plus `--dark-mode` and `--mobile` when useful. Rewrite the output into a clean DESIGN.md. Set `tur: esinlenilmis` and `kaynak`. Never download logos.
  - **Gönder:** run `npm run kontrol`, show the preview (`npm run build`, then open the style page). After the user approves: the repo owner pushes; everyone else uses `gh repo fork --clone=false`, pushes a branch to the fork, and runs `gh pr create`. Commit message: `Yeni stil: <ad>`.
- [ ] **`README.md`:** simple, visual Turkish. Contents:
  - two-sentence pitch,
  - site link,
  - a site screenshot and a compare-page screenshot,
  - the Yemekhane demo gif,
  - "Claude'a şunu söyle" examples (3),
  - the install command,
  - the katkı link,
  - teşekkürler: awesome-design-md (MIT), Google DESIGN.md, dembrandt.

  No env tables.
- [ ] **`KATKI.md`:** easiest path (ask Claude), the manual folder layout, the rules (source required for esinlenilmiş, no logos/brand images, removal requests honored, size limits) and what CI checks.

### Task 7: Publish (lead)

- [ ] Create a public `MuhammedBesir/tasarim-stilleri` with `gh repo create --public --source . --push`.
- [ ] Link Vercel to the repo, then deploy and check the production URL.
- [ ] Put the URL into README and SKILL.md, then commit and push.
- [ ] Symlink `~/.claude/skills/stil`.
- [ ] Open the site for the user.
