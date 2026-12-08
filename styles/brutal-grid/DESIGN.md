---
version: alpha
name: Brutal Grid
description: Neo-brutalist design system featuring 2px-3px ink borders, hard offset shadows, bold geometric sans typography, and high-contrast acid yellow blocks.

colors:
  primary: "#ffe500"
  primary-hover: "#f2d600"
  on-primary: "#0e0e0e"
  cobalt: "#2554ff"
  on-cobalt: "#ffffff"
  coral: "#ff664c"
  mint: "#38e59d"
  background: "#f6f3ea"
  surface-card: "#ffffff"
  hairline: "#0e0e0e"
  ink: "#0e0e0e"
  muted: "#454545"
  ok: "#065f46"
  ok-soft: "#d1fae5"
  red: "#c91d1d"
  on-red: "#ffffff"

typography:
  display-hero:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 54px
    fontWeight: 700
    lineHeight: 1.0
    letterSpacing: -1.62px
  h1:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: -0.85px
  h2:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 22px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.33px
  card-title:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: -0.18px
  stat-value:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 34px
    fontWeight: 700
    lineHeight: 1.05
    letterSpacing: -0.68px
  body:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 15.5px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  body-sm:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 13.5px
    fontWeight: 500
    lineHeight: 1.45
    letterSpacing: 0
  button-md:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.28px
  mono-index:
    fontFamily: "'Space Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.48px
  mono-table:
    fontFamily: "'Space Mono', ui-monospace, SFMono-Regular, monospace"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0
  nav-link:
    fontFamily: "'Space Grotesk', system-ui, -apple-system, sans-serif"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: 0.14px

rounded:
  none: 0px
  xs: 0px
  sm: 2px
  md: 2px
  lg: 2px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 64px
  gutter: 24px
  container: 1200px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.none}"
    padding: 12px 20px
  button-cobalt:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    typography: "{typography.button-md}"
    rounded: "{rounded.none}"
    padding: 12px 20px
  button-ghost:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.none}"
    padding: 12px 18px
  button-danger:
    backgroundColor: "{colors.red}"
    textColor: "{colors.on-red}"
    typography: "{typography.button-md}"
    rounded: "{rounded.none}"
    padding: 10px 16px
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 22px
  block-yellow:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 20px
  block-cobalt:
    backgroundColor: "{colors.cobalt}"
    textColor: "{colors.on-cobalt}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 20px
  block-coral:
    backgroundColor: "{colors.coral}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 20px
  block-mint:
    backgroundColor: "{colors.mint}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 20px
  stamp-ok:
    backgroundColor: "{colors.ok-soft}"
    textColor: "{colors.ok}"
    typography: "{typography.mono-index}"
    rounded: "{rounded.none}"
    padding: 4px 8px
  text-input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.none}"
    padding: 11px 14px
  nav-bar:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.nav-link}"
    padding: 14px 24px
---

## Overview

Brutal Grid is an unapologetic neo-brutalist design system built for independent creative studios, digital marketplaces, zines, developer merch stores, and opinionated operations dashboards. It replaces soft gradients and blurred drop shadows with structural `2px`–`3px` ink borders (`{colors.hairline}` — #0e0e0e), hard unblurred offset shadows (`4px 4px 0 #0e0e0e` and `6px 6px 0 #0e0e0e`), razor-sharp corners (`0px`–`2px`), and bold geometric typography over warm newsprint paper (`{colors.background}` — #f6f3ea).

High contrast is the backbone of Brutal Grid: acid yellow (`{colors.primary}` — #ffe500), electric mint (`#38e59d`), and coral (`#ff664c`) always pair with `#0e0e0e` ink text, while cobalt (`#2554ff`) pairs with pure white `#ffffff`. Every combination clears WCAG AA with wide margin.

**Key Characteristics:**
- **Hard offset shadows:** Unblurred solid `#0e0e0e` drop shadows (`4px 4px 0`, `6px 6px 0`) give buttons, cards, and modals tactile comic-strip / print depth.
- **Thick structural grid lines:** `2px solid #0e0e0e` borders on every interactive control, card, and table cell; `3px solid #0e0e0e` rules on hero panels and ticker strips.
- **Acid yellow + primary pops:** `{colors.primary}` (#ffe500) anchors primary CTAs and key callouts, balanced by cobalt (`#2554ff`), coral (`#ff664c`), and mint (`#38e59d`) blocks.
- **Sharp 0px–2px geometry:** No rounded pill buttons or soft 20px cards; rectangular boxes communicate raw structural honesty.
- **Bold geometric + mono pairing:** **Space Grotesk** 700 drives uppercase kickers and tight negative-tracked headlines; **Space Mono** frames `[01]` indices, SKUs, prices, and ledger tables.

## Colors

### Brand & Accent
- **Primary / Acid Yellow** (`{colors.primary}` — #ffe500): Primary action fills, promo tickers, featured KPI card, and active row highlights.
- **Primary Hover** (`{colors.primary-hover}` — #f2d600): Pressed/hover state for yellow surfaces.
- **On Primary** (`{colors.on-primary}` — #0e0e0e): Solid ink black on yellow fills (`15.13:1` contrast).
- **Cobalt / On Cobalt** (`{colors.cobalt}` — #2554ff / `{colors.on-cobalt}` — #ffffff): High-impact secondary CTA and active navigation highlight (`5.54:1` contrast).
- **Coral** (`{colors.coral}` — #ff664c) & **Mint** (`{colors.mint}` — #38e59d): Bold categorical color blocks always paired with `{colors.ink}` (`6.67:1` and `11.82:1` contrast).

### Surface
- **Background** (`{colors.background}` — #f6f3ea): Warm off-white paper canvas that avoids sterile glare behind `#ffffff` cards.
- **Surface Card** (`{colors.surface-card}` — #ffffff): Pure white containers, ledger tables, and top bar.
- **Hairline / Border** (`{colors.hairline}` — #0e0e0e): Solid ink used for `2px` and `3px` structural borders and shadow offsets.

### Text
- **Ink** (`{colors.ink}` — #0e0e0e): Headlines, body copy, borders, and dark text on yellow/coral/mint blocks (`17.40:1` on paper).
- **Muted** (`{colors.muted}` — #454545): High-contrast charcoal gray for secondary metadata and captions (`8.64:1` on paper).

### Semantic
- **Ok / Ok Soft** (`{colors.ok}` — #065f46 / `{colors.ok-soft}` — #d1fae5): Paid/shipped order stamps and live status flags.
- **Red / On Red** (`{colors.red}` — #c91d1d / `{colors.on-red}` — #ffffff): Flagged items, void actions, and hard error banners.

## Typography

### Font Family
- **Display & UI:** **Space Grotesk** (`'Space Grotesk', system-ui, -apple-system, sans-serif`), weights 500–700.
- **Indices & Ledgers:** **Space Mono** (`'Space Mono', ui-monospace, SFMono-Regular, monospace`), weights 400 and 700.

### Hierarchy

| Token | Family | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|---|
| `{typography.display-hero}` | Space Grotesk | 54px | 700 | 1.0 | -1.62px | Giant poster hero headline |
| `{typography.h1}` | Space Grotesk | 34px | 700 | 1.08 | -0.85px | Dashboard & page titles |
| `{typography.h2}` | Space Grotesk | 22px | 700 | 1.15 | -0.33px | Section headers |
| `{typography.stat-value}` | Space Grotesk | 34px | 700 | 1.05 | -0.68px | KPI block figures |
| `{typography.card-title}` | Space Grotesk | 18px | 700 | 1.25 | -0.18px | Card titles |
| `{typography.body}` | Space Grotesk | 15.5px | 500 | 1.5 | 0 | Body copy |
| `{typography.body-sm}` | Space Grotesk | 13.5px | 500 | 1.45 | 0 | Secondary descriptions |
| `{typography.button-md}` | Space Grotesk | 14px | 700 | 1.2 | 0.28px | Uppercase/bold action buttons |
| `{typography.nav-link}` | Space Grotesk | 14px | 700 | 1.2 | 0.14px | Header & rail navigation |
| `{typography.mono-index}` | Space Mono | 12px | 700 | 1.2 | 0.48px | `[01]` indices & stamp badges |
| `{typography.mono-table}` | Space Mono | 13px | 400 | 1.4 | 0 | Prices, order IDs, tabular cells |

### Principles
Display headlines are compressed vertically (`lineHeight: 1.0`) with aggressive negative tracking (`-0.03em`) so typography hits like print poster ink. Monospace indices (`[01]`, `FIG. 02`, `SKU-04`) frame every block with editorial structure.

### Note on Font Substitutes
**Syne** or **Archivo Black** (headlines) paired with **IBM Plex Mono** or **JetBrains Mono** can substitute while keeping the poster-grid punch.

## Layout

### Spacing System
- **Base unit:** 4px (`{spacing.xs}` 4px · `{spacing.sm}` 8px · `{spacing.md}` 12px · `{spacing.base}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 64px).
- **Gutter:** `{spacing.gutter}` (24px) horizontal padding.

### Grid & Container
- **Container:** `{spacing.container}` (1200px) max width with explicit grid gaps (`16px`–`20px`) or flush `2px`-bordered bento cells.
- **Ticker strip:** Full-bleed `2px` top/bottom bordered marquee banner in `{colors.ink}` with `{colors.primary}` yellow uppercase text.
- **Ops console:** Fixed 236px thick-bordered left rail + fluid canvas with 4 chunky KPI blocks and ruled ledger tables.

### Whitespace Philosophy
Unlike minimalist airiness, Brutal Grid packs crisp information inside clearly boxed compartments—margins remain intentional (`20px` between cards, `22px` inside cards) so thick borders and offset shadows have room to cast cleanly without colliding.

## Elevation & Depth

All depth is binary and unblurred (`0px` blur radius):
- **Flat ruled:** `2px solid #0e0e0e`, no shadow — used on table wrappers, nav bars, and flush bento dividers.
- **Shadow SM:** `4px 4px 0 #0e0e0e` — buttons, badges, KPI cards, and secondary panels.
- **Shadow MD:** `6px 6px 0 #0e0e0e` — feature cards, catalog items, and primary callouts.
- **Shadow LG:** `8px 8px 0 #0e0e0e` — hero poster card and modals.
- **Interactive press:** On hover/active, buttons shift `translate(2px, 2px)` and reduce shadow to `2px 2px 0 #0e0e0e` for mechanical click feedback.

## Shapes

- **0px** (`{rounded.none}`): Buttons, inputs, stamp badges, and ruled table grids.
- **2px** (`{rounded.sm}`): Cards and hero panels — essentially sharp while preventing anti-aliasing flicker on 2px borders.
- **9999px** (`{rounded.full}`): Reserved strictly for tiny live-indicator dots if needed (prefer square indicators in stamps).

## Components

### Buttons
- **`button-primary`** — Acid yellow `{colors.primary}` fill, `{colors.ink}` text, `2px solid #0e0e0e`, `4px 4px 0 #0e0e0e` shadow, `0px` corners.
- **`button-cobalt`** — Cobalt `{colors.cobalt}` fill, white text, `2px solid #0e0e0e`, `4px 4px 0 #0e0e0e` shadow.
- **`button-ghost`** — White fill, `{colors.ink}` text, `2px solid #0e0e0e`, `4px 4px 0 #0e0e0e` shadow.
- **`button-danger`** — Red `{colors.red}` fill, white text, `2px solid #0e0e0e`.

### Color Blocks & Stamps
- **`card`** — White surface, `2px solid #0e0e0e`, `6px 6px 0 #0e0e0e` shadow, 22px padding.
- **`block-yellow` / `block-cobalt` / `block-coral` / `block-mint`** — Solid high-contrast color blocks with `2px solid #0e0e0e` border and `4px 4px 0 #0e0e0e` shadow.
- **`stamp-ok`** — Crisp `2px solid #0e0e0e` boxed uppercase monospace status stamp.

### Navigation & Inputs
- **`nav-bar`** — Full-width white bar anchored by a `3px solid #0e0e0e` bottom rule and thick-bordered brand badge.
- **`text-input`** — White surface, `2px solid #0e0e0e`, `0px` corners, shifting shadow to `4px 4px 0 #2554ff` on focus.

## Do's and Don'ts

- **Do:** Use solid `2px`–`3px` `#0e0e0e` borders and hard `0px`-blur offset shadows on cards and buttons.
- **Do:** Pair yellow, coral, and mint fills exclusively with `#0e0e0e` ink text, and reserve white text for `#2554ff` cobalt and `#c91d1d` red.
- **Do:** Keep corners at `0px`–`2px` across all cards, buttons, and inputs.
- **Don't:** Use blurred drop shadows (`box-shadow: 0 10px 30px rgba(...)`), soft gradients, or pill-shaped buttons.
- **Don't:** Put white text on acid yellow `#ffe500` or mint `#38e59d`—contrast fails immediately.
- **Don't:** Omit borders on surface cards; without the `#0e0e0e` frame, the brutalist grid collapses.
