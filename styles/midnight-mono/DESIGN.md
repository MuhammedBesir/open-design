---
version: alpha
name: Midnight Mono
description: Minimal dark developer interface with near-black surfaces, crisp 1px borders, monospace accents, and a single electric cyan accent.

colors:
  primary: "#22d3ee"
  primary-hover: "#38e1fa"
  primary-soft: "#0c2830"
  primary-soft-ink: "#67e8f9"
  on-primary: "#061317"
  background: "#09090b"
  surface-card: "#111114"
  surface-elevated: "#18181d"
  hairline: "#27272e"
  border-strong: "#3b3b46"
  ink: "#f4f4f6"
  muted: "#9b9ba8"
  ok: "#34d399"
  ok-soft: "#0b291f"
  warn: "#fbbf24"
  warn-soft: "#2b2009"
  red: "#f87171"
  red-soft: "#2e1214"

typography:
  display-hero:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 48px
    fontWeight: 700
    lineHeight: 1.08
    letterSpacing: -1.44px
  h1:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: -0.8px
  h2:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.44px
  card-title:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 1.35
    letterSpacing: -0.16px
  body:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 1.55
    letterSpacing: 0
  body-sm:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 13.5px
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: 0
  button-md:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 13.5px
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: -0.08px
  mono-metric:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 1.15
    letterSpacing: -0.56px
  mono-code:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 1.6
    letterSpacing: 0
  mono-kicker:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.88px
  mono-badge:
    fontFamily: "'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace"
    fontSize: 11.5px
    fontWeight: 500
    lineHeight: 1.2
    letterSpacing: 0.12px
  nav-link:
    fontFamily: "'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif"
    fontSize: 13.5px
    fontWeight: 500
    lineHeight: 1.3
    letterSpacing: 0

rounded:
  none: 0px
  xs: 4px
  sm: 6px
  md: 8px
  lg: 10px
  xl: 12px
  full: 9999px

spacing:
  xs: 4px
  sm: 8px
  md: 12px
  base: 16px
  lg: 24px
  xl: 32px
  xxl: 48px
  section: 72px
  gutter: 24px
  container: 1180px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 10px 16px
  button-secondary:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 10px 16px
  button-ghost:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.muted}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 9px 14px
  button-danger:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    typography: "{typography.button-md}"
    rounded: "{rounded.sm}"
    padding: 9px 14px
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 20px
  code-block:
    backgroundColor: "{colors.background}"
    textColor: "{colors.ink}"
    typography: "{typography.mono-code}"
    rounded: "{rounded.md}"
    padding: 16px
  badge-accent:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-soft-ink}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.xs}"
    padding: 4px 8px
  badge-ok:
    backgroundColor: "{colors.ok-soft}"
    textColor: "{colors.ok}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.xs}"
    padding: 4px 8px
  badge-warn:
    backgroundColor: "{colors.warn-soft}"
    textColor: "{colors.warn}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.xs}"
    padding: 4px 8px
  badge-danger:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    typography: "{typography.mono-badge}"
    rounded: "{rounded.xs}"
    padding: 4px 8px
  text-input:
    backgroundColor: "{colors.surface-elevated}"
    textColor: "{colors.ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.sm}"
    padding: 9px 12px
  nav-bar:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.nav-link}"
    padding: 14px 24px
---

## Overview

Midnight Mono is a minimal dark developer style engineered for developer tools, observability consoles, CLI products, API documentation, and infrastructure platforms. Its visual grammar pairs near-black layered surfaces (`{colors.background}` — #09090b, `{colors.surface-card}` — #111114) with crisp 1px borders (`{colors.hairline}` — #27272e), structured monospace metadata, and a single electric cyan accent (`{colors.primary}` — #22d3ee).

Rather than relying on glowing gradients or decorative blurs, Midnight Mono builds clarity through strict tonal stepping, tabular numeric typography, and disciplined restraint: cyan appears only on primary actions, active navigation states, and key telemetry highlights.

**Key Characteristics:**
- **Single electric accent:** `{colors.primary}` (#22d3ee) reserved strictly for primary CTAs, focus rings, active indicators, and primary chart lines. Status colors (`{colors.ok}`, `{colors.warn}`, `{colors.red}`) carry semantic state only.
- **Monospace precision:** **JetBrains Mono** anchors section kickers, CLI commands, commit hashes, latency numbers, timestamps, and status badges using tabular numerals.
- **Flat, 1px-bordered hierarchy:** Elevation comes from background luminance shifts (`#09090b` → `#111114` → `#18181d`) plus crisp 1px borders (`#27272e`) and a subtle 1px top inset sheen.
- **Tight engineered radii:** 4px badges, 6px buttons and inputs, 8px–10px cards and panels — sharp enough to feel technical without harsh 0px corners.
- **WCAG AA contrast:** All text/surface pairs exceed 6.4:1 contrast, and primary cyan buttons use dark `#061317` ink (`10.44:1` contrast) for effortless legibility.

## Colors

### Brand & Accent
- **Primary / Electric Cyan** (`{colors.primary}` — #22d3ee): Primary buttons, focus states, active trace indicators, and interactive highlights.
- **Primary Hover** (`{colors.primary-hover}` — #38e1fa): Hover state for primary buttons.
- **Primary Soft** (`{colors.primary-soft}` — #0c2830): Tinted cyan surface for active sidebar items, version badges, and highlight pills.
- **Primary Soft Ink** (`{colors.primary-soft-ink}` — #67e8f9): High-contrast cyan text on `{colors.primary-soft}` surfaces.
- **On Primary** (`{colors.on-primary}` — #061317): Deep obsidian ink placed on `{colors.primary}` fills.

### Surface
- **Background** (`{colors.background}` — #09090b): Root canvas and sunken terminal/code containers.
- **Surface Card** (`{colors.surface-card}` — #111114): Primary card, sidebar, table, and header surface.
- **Surface Elevated** (`{colors.surface-elevated}` — #18181d): Secondary buttons, inputs, table header bands, and hover rows.
- **Hairline** (`{colors.hairline}` — #27272e): Default 1px structural border across cards, dividers, and tables.
- **Border Strong** (`{colors.border-strong}` — #3b3b46): Hover borders, keyboard shortcut keycaps, and interactive outlines.

### Text
- **Ink** (`{colors.ink}` — #f4f4f6): Primary headings, body copy, and metric values.
- **Muted** (`{colors.muted}` — #9b9ba8): Secondary descriptions, table column headers, timestamps, and inactive nav links.

### Semantic
- **Ok** (`{colors.ok}` — #34d399) / **Ok Soft** (`{colors.ok-soft}` — #0b291f): Healthy deployments, passing checks, and live uptime dots.
- **Warn** (`{colors.warn}` — #fbbf24) / **Warn Soft** (`{colors.warn-soft}` — #2b2009): Degraded latency warnings and pending rollouts.
- **Red** (`{colors.red}` — #f87171) / **Red Soft** (`{colors.red-soft}` — #2e1214): Failed builds, 5xx spikes, and destructive actions.

## Typography

### Font Family
Two complementary open-source families:
- **UI & Display:** **Inter** (`'Inter', system-ui, -apple-system, 'Segoe UI', sans-serif`) for headlines, navigation, and prose.
- **Code & Telemetry:** **JetBrains Mono** (`'JetBrains Mono', ui-monospace, SFMono-Regular, Menlo, monospace`) for kickers, code blocks, KPI numbers, SHAs, and badges.

### Hierarchy

| Token | Family | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|---|
| `{typography.display-hero}` | Inter | 48px | 700 | 1.08 | -1.44px | Landing hero display headline |
| `{typography.h1}` | Inter | 32px | 700 | 1.15 | -0.8px | Page and console view titles |
| `{typography.h2}` | Inter | 22px | 600 | 1.25 | -0.44px | Section headings |
| `{typography.card-title}` | Inter | 16px | 600 | 1.35 | -0.16px | Card headers and feature titles |
| `{typography.body}` | Inter | 15px | 400 | 1.55 | 0 | Primary body paragraphs |
| `{typography.body-sm}` | Inter | 13.5px | 400 | 1.5 | 0 | Table cells, captions, inputs |
| `{typography.button-md}` | Inter | 13.5px | 600 | 1.25 | -0.08px | Button labels |
| `{typography.nav-link}` | Inter | 13.5px | 500 | 1.3 | 0 | Top bar and sidebar links |
| `{typography.mono-metric}` | JetBrains Mono | 28px | 600 | 1.15 | -0.56px | KPI stat figures (`tabular-nums`) |
| `{typography.mono-code}` | JetBrains Mono | 13px | 500 | 1.6 | 0 | CLI snippets and trace payloads |
| `{typography.mono-badge}` | JetBrains Mono | 11.5px | 500 | 1.2 | 0.12px | Status tags, SHAs, version pills |
| `{typography.mono-kicker}` | JetBrains Mono | 11px | 600 | 1.2 | 0.88px | Uppercase section & table labels |

### Principles
Display headings use Inter 700 with tight negative tracking (`-0.025em` to `-0.03em`) to match the crisp geometry of technical grids. Every number in a KPI card, latency table, or timestamp is set in JetBrains Mono with `font-variant-numeric: tabular-nums` so columns align down to the pixel.

### Note on Font Substitutes
If Inter or JetBrains Mono are unavailable offline, **IBM Plex Sans** + **IBM Plex Mono** or **Geist** + **Geist Mono** preserve the same technical rhythm and tabular alignment.

## Layout

### Spacing System
- **Base unit:** 4px (`{spacing.xs}` 4px · `{spacing.sm}` 8px · `{spacing.md}` 12px · `{spacing.base}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 72px).
- **Gutter:** `{spacing.gutter}` (24px) horizontal padding on desktop containers; tightens to 16px on viewports under 720px.

### Grid & Container
- **Marketing container:** Centered at `{spacing.container}` (1180px) max width.
- **Console shell:** Fixed 240px left sidebar (`{colors.surface-card}`) + fluid main workspace (`{colors.background}`) with a 52px top command bar.
- **Card grids:** 4-column KPI strip (`repeat(4, minmax(0, 1fr))`) and 3-column bento feature grids (`repeat(3, minmax(0, 1fr))`) with 16px–20px gaps.

### Whitespace Philosophy
Information density is purposeful rather than crowded: generous vertical breathing room (`72px`) separates marketing sections, while console views keep tight `16px` card gaps and `20px` card padding so telemetry stays scannable on a single 1440×900 screen.

## Elevation & Depth

Midnight Mono avoids soft drop shadows on dark backgrounds:
- **Base canvas:** `{colors.background}` (#09090b) — recessed layer, also used inside terminal blocks so code feels inset.
- **Card plane:** `{colors.surface-card}` (#111114) with `1px solid {colors.hairline}` and `inset 0 1px 0 rgba(255,255,255,0.03)`.
- **Interactive / elevated plane:** `{colors.surface-elevated}` (#18181d) with `1px solid {colors.border-strong}` on hover.
- **Focus halo:** `0 0 0 3px rgba(34, 211, 238, 0.22)` around focused inputs and keyboard-selected buttons.

## Shapes

Corner radii stay compact and consistent:
- **4px** (`{rounded.xs}`): Status badges, inline code chips, keyboard shortcut hints (`⌘K`).
- **6px** (`{rounded.sm}`): Buttons, text inputs, sidebar nav items.
- **8px** (`{rounded.md}`): Terminal/code blocks, inner sub-panels.
- **10px** (`{rounded.lg}`): KPI cards, feature cards, data tables, hero terminal frame.
- **12px** (`{rounded.xl}`): Top-level spotlight containers.
- **9999px** (`{rounded.full}`): Live status indicator dots only.

## Components

### Buttons
- **`button-primary`** — `{colors.primary}` (#22d3ee) fill with `{colors.on-primary}` (#061317) text, 6px radius, `10px 16px` padding. Hover shifts to `{colors.primary-hover}`.
- **`button-secondary`** — `{colors.surface-elevated}` fill, `{colors.ink}` text, `1px solid {colors.border-strong}` border, 6px radius.
- **`button-ghost`** — Transparent or `{colors.surface-card}` fill, `{colors.muted}` text, `1px solid {colors.hairline}` border.
- **`button-danger`** — `{colors.red-soft}` fill, `{colors.red}` text, `1px solid rgba(248, 113, 113, 0.28)` border.

### Cards & Telemetry
- **`card`** — `{colors.surface-card}` surface, `1px solid {colors.hairline}`, 10px radius, 20px padding.
- **`code-block`** — Sunken `{colors.background}` panel inside a `1px solid {colors.hairline}` frame with a mono top bar (`bash` / `trace.json` + copy button).
- **`badge-accent` / `badge-ok` / `badge-warn` / `badge-danger`** — Compact 4px-rounded monospace pills pairing soft tinted fills with high-contrast semantic text.

### Navigation & Inputs
- **`nav-bar`** — Sticky top bar on `{colors.surface-card}` (`backdrop-filter: blur(12px)` at 92% opacity) with `1px solid {colors.hairline}` bottom rule.
- **`text-input`** — `{colors.surface-elevated}` fill, `1px solid {colors.hairline}`, 6px radius; focus shifts border to `{colors.primary}` with a subtle cyan focus ring.

## Do's and Don'ts

- **Do:** Keep `{colors.primary}` (#22d3ee) as the single chromatic brand accent; use green, amber, and red exclusively for operational state.
- **Do:** Set all numeric metrics, latencies, commit hashes, and uppercase kickers in JetBrains Mono with `tabular-nums`.
- **Do:** Maintain at least 4.5:1 contrast for every text/surface pair — use `{colors.on-primary}` (#061317) dark text on `{colors.primary}` buttons, never white text on cyan.
- **Don't:** Add large soft drop shadows, neon outer glows, or glassmorphism gradients across cards.
- **Don't:** Use pill-shaped (`9999px`) buttons or 24px+ card rounding; keep radii tight between 4px and 10px.
- **Don't:** Drop muted text below `#9b9ba8` on `#111114` cards, as darker grays quickly fail WCAG AA on near-black surfaces.
