---
version: alpha
name: Soft Pastel
description: Friendly light consumer interface with a warm cream canvas, pastel surface washes, generous pill rounding, and rounded humanist typography.

colors:
  primary: "#5b46e5"
  primary-hover: "#4c38d4"
  primary-soft: "#ede9fe"
  primary-ink: "#4330b8"
  on-primary: "#ffffff"
  background: "#fdf8f5"
  surface-card: "#ffffff"
  surface-tint: "#f7f2fb"
  hairline: "#ece3ea"
  ink: "#241f31"
  muted: "#615870"
  peach-soft: "#fff0e8"
  peach-ink: "#9c3b18"
  mint-soft: "#e6faf1"
  mint-ink: "#0d6847"
  butter-soft: "#fff8e1"
  butter-ink: "#7c5206"
  sky-soft: "#ebf5ff"
  sky-ink: "#18508c"
  ok: "#0d6847"
  ok-soft: "#e6faf1"
  red: "#b91c1c"
  red-soft: "#fdecec"

typography:
  display-hero:
    fontFamily: "'Nunito', system-ui, -apple-system, sans-serif"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 1.12
    letterSpacing: -0.96px
  h1:
    fontFamily: "'Nunito', system-ui, -apple-system, sans-serif"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 1.18
    letterSpacing: -0.48px
  h2:
    fontFamily: "'Nunito', system-ui, -apple-system, sans-serif"
    fontSize: 22px
    fontWeight: 800
    lineHeight: 1.25
    letterSpacing: -0.22px
  card-title:
    fontFamily: "'Nunito', system-ui, -apple-system, sans-serif"
    fontSize: 17px
    fontWeight: 700
    lineHeight: 1.35
    letterSpacing: -0.08px
  stat-value:
    fontFamily: "'Nunito', system-ui, -apple-system, sans-serif"
    fontSize: 30px
    fontWeight: 800
    lineHeight: 1.1
    letterSpacing: -0.45px
  body:
    fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif"
    fontSize: 15.5px
    fontWeight: 400
    lineHeight: 1.6
    letterSpacing: 0
  body-sm:
    fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif"
    fontSize: 13.5px
    fontWeight: 500
    lineHeight: 1.5
    letterSpacing: 0
  button-md:
    fontFamily: "'Nunito', system-ui, -apple-system, sans-serif"
    fontSize: 14.5px
    fontWeight: 700
    lineHeight: 1.25
    letterSpacing: 0
  pill-label:
    fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif"
    fontSize: 12.5px
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: 0.1px
  nav-link:
    fontFamily: "'DM Sans', system-ui, -apple-system, sans-serif"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0

rounded:
  none: 0px
  xs: 12px
  sm: 16px
  md: 20px
  lg: 24px
  xl: 32px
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
  container: 1140px

components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    typography: "{typography.button-md}"
    rounded: "{rounded.full}"
    padding: 12px 24px
  button-soft:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.full}"
    padding: 12px 22px
  button-ghost:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.button-md}"
    rounded: "{rounded.full}"
    padding: 11px 20px
  card:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: 24px
  pastel-lavender:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 20px
  pastel-peach:
    backgroundColor: "{colors.peach-soft}"
    textColor: "{colors.peach-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 20px
  pastel-mint:
    backgroundColor: "{colors.mint-soft}"
    textColor: "{colors.mint-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 20px
  pastel-butter:
    backgroundColor: "{colors.butter-soft}"
    textColor: "{colors.butter-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 20px
  pastel-sky:
    backgroundColor: "{colors.sky-soft}"
    textColor: "{colors.sky-ink}"
    typography: "{typography.body-sm}"
    rounded: "{rounded.lg}"
    padding: 20px
  badge-ok:
    backgroundColor: "{colors.ok-soft}"
    textColor: "{colors.ok}"
    typography: "{typography.pill-label}"
    rounded: "{rounded.full}"
    padding: 6px 12px
  badge-danger:
    backgroundColor: "{colors.red-soft}"
    textColor: "{colors.red}"
    typography: "{typography.pill-label}"
    rounded: "{rounded.full}"
    padding: 6px 12px
  text-input:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.sm}"
    padding: 12px 16px
  nav-bar:
    backgroundColor: "{colors.surface-card}"
    textColor: "{colors.ink}"
    typography: "{typography.nav-link}"
    padding: 12px 20px
---

## Overview

Soft Pastel is a friendly light consumer design system built for wellness apps, habit trackers, creative consumer SaaS, learning companions, and community products. It combines a warm cream canvas (`{colors.background}` — #fdf8f5) with soft milk-white cards, gentle pastel surface washes (lavender, peach, mint, butter, and sky), generous 24px–32px corner radii, full-pill buttons, and rounded humanist typography.

Unlike washed-out pastel palettes that sacrifice legibility, every pastel surface in Soft Pastel pairs a delicate tint with a deeply saturated, darkened hue from the same family (or deep plum `{colors.ink}` — #241f31), guaranteeing at least 5.7:1 WCAG AA contrast across badges, cards, and interactive controls.

**Key Characteristics:**
- **Warm cream canvas:** `{colors.background}` (#fdf8f5) replaces sterile pure gray with an inviting, paper-warm backdrop.
- **Accessible pastel quartet:** Lavender (`#ede9fe` / `#4330b8`), peach (`#fff0e8` / `#9c3b18`), mint (`#e6faf1` / `#0d6847`), butter (`#fff8e1` / `#7c5206`), and sky (`#ebf5ff` / `#18508c`) give each category or habit card an immediate visual mood while passing WCAG AA contrast.
- **Generous rounding everywhere:** Cards sit at 24px (`{rounded.lg}`), spotlight containers at 32px (`{rounded.xl}`), and buttons, tags, and nav pills use full 9999px capsules.
- **Rounded + crisp type pairing:** **Nunito** (700–800) gives headlines and numerals a friendly bounce, while **DM Sans** (400–600) keeps paragraphs and dashboard controls calm and effortless to scan.
- **Airy tinted elevation:** Soft violet-tinted shadows (`0 12px 32px -8px rgba(91, 70, 229, 0.10)`) lift cards off the warm canvas without harsh borders.

## Colors

### Brand & Accent
- **Primary / Periwinkle Indigo** (`{colors.primary}` — #5b46e5): Primary CTA pills, active habit rings, and interactive focus highlights (`6.08:1` contrast with white text).
- **Primary Hover** (`{colors.primary-hover}` — #4c38d4): Hover state for primary buttons.
- **Primary Soft** (`{colors.primary-soft}` — #ede9fe): Soft lavender wash for secondary action pills, selected tabs, and feature highlights.
- **Primary Ink** (`{colors.primary-ink}` — #4330b8): Rich indigo text paired with `{colors.primary-soft}` (`7.52:1` contrast).
- **On Primary** (`{colors.on-primary}` — #ffffff): Clean white text on primary indigo pills.

### Surface
- **Background** (`{colors.background}` — #fdf8f5): Warm ivory-blush page background.
- **Surface Card** (`{colors.surface-card}` — #ffffff): Elevated white cards, floating navbar pill, and modal surfaces.
- **Surface Tint** (`{colors.surface-tint}` — #f7f2fb): Subtle lavender-blush container background for grouped widgets.
- **Hairline** (`{colors.hairline}` — #ece3ea): Soft 1px warm border for gentle separation without visual noise.

### Text
- **Ink** (`{colors.ink}` — #241f31): Deep plum-charcoal for headlines, primary copy, and stat values (`15.15:1` on cream).
- **Muted** (`{colors.muted}` — #615870): Warm plum-slate for supporting copy, timestamps, and metadata (`6.35:1` on cream).

### Semantic & Pastel Accents
- **Peach Soft / Ink** (`{colors.peach-soft}` — #fff0e8 / `{colors.peach-ink}` — #9c3b18): Warm encouraging cards, morning routines, and streaks.
- **Mint Soft / Ink** & **Ok** (`{colors.mint-soft}` — #e6faf1 / `{colors.mint-ink}` — #0d6847): Completed habits, wellness goals, and positive progress.
- **Butter Soft / Ink** (`{colors.butter-soft}` — #fff8e1 / `{colors.butter-ink}` — #7c5206): Reflections, reminders, and gentle highlights.
- **Sky Soft / Ink** (`{colors.sky-soft}` — #ebf5ff / `{colors.sky-ink}` — #18508c): Hydration, focus timers, and calm metrics.
- **Red / Red Soft** (`{colors.red}` — #b91c1c / `{colors.red-soft}` — #fdecec): Gentle validation warnings and destructive confirmations.

## Typography

### Font Family
- **Headings & Buttons:** **Nunito** (`'Nunito', system-ui, -apple-system, sans-serif`), weights 700–800 for soft rounded terminals.
- **Body & UI Metadata:** **DM Sans** (`'DM Sans', system-ui, -apple-system, sans-serif`), weights 400–600 for clean, uncrowded legibility.

### Hierarchy

| Token | Family | Size | Weight | Line Height | Letter Spacing | Use |
|---|---|---|---|---|---|---|
| `{typography.display-hero}` | Nunito | 48px | 800 | 1.12 | -0.96px | Marketing hero headline |
| `{typography.h1}` | Nunito | 32px | 800 | 1.18 | -0.48px | Greeting & page header |
| `{typography.h2}` | Nunito | 22px | 800 | 1.25 | -0.22px | Section titles |
| `{typography.stat-value}` | Nunito | 30px | 800 | 1.1 | -0.45px | Dashboard KPI numbers |
| `{typography.card-title}` | Nunito | 17px | 700 | 1.35 | -0.08px | Card headings |
| `{typography.body}` | DM Sans | 15.5px | 400 | 1.6 | 0 | Body copy |
| `{typography.body-sm}` | DM Sans | 13.5px | 500 | 1.5 | 0 | Supporting captions & list subtitles |
| `{typography.button-md}` | Nunito | 14.5px | 700 | 1.25 | 0 | Pill button labels |
| `{typography.nav-link}` | DM Sans | 14px | 600 | 1.3 | 0 | Top bar & sidebar links |
| `{typography.pill-label}` | DM Sans | 12.5px | 600 | 1.2 | 0.1px | Status pills & category chips |

### Principles
Headings use Nunito 800 with moderate negative tracking (`-0.02em`) so display type feels buoyant and warm. Body copy stays generous at `15.5px` / `1.6` line-height in DM Sans so consumer reading feels relaxed.

### Note on Font Substitutes
**Plus Jakarta Sans** or **Quicksand** can substitute for Nunito, and **Inter** or **Figtree** for DM Sans, while preserving the rounded/humanist contrast.

## Layout

### Spacing System
- **Base unit:** 4px (`{spacing.xs}` 4px · `{spacing.sm}` 8px · `{spacing.md}` 12px · `{spacing.base}` 16px · `{spacing.lg}` 24px · `{spacing.xl}` 32px · `{spacing.xxl}` 48px · `{spacing.section}` 72px).
- **Gutter:** `{spacing.gutter}` (24px) horizontal padding.

### Grid & Container
- **Container:** Centered at `{spacing.container}` (1140px) max width.
- **Floating nav:** Detached rounded pill bar (`margin: 18px auto`, `border-radius: 9999px`) floating above the cream canvas.
- **Feature & KPI grids:** 4-column pastel summary tiles on desktop (`repeat(4, minmax(0, 1fr))`) and balanced 2-column dashboard split (`1.25fr 0.75fr`) with 18px–20px gaps.

### Whitespace Philosophy
Cards breathe generously inside and out: `24px` internal padding, `20px` gaps between cards, and `72px` section rhythm prevent visual clutter and keep the pastel washes feeling calm.

## Elevation & Depth

- **Canvas:** `{colors.background}` (#fdf8f5) — warm base plane.
- **Resting card:** `{colors.surface-card}` (#ffffff) with `1px solid {colors.hairline}` and a whisper-soft tinted shadow: `0 10px 28px -8px rgba(91, 70, 229, 0.09), 0 2px 8px rgba(36, 31, 49, 0.04)`.
- **Floating navigation & spotlight cards:** `0 14px 36px -10px rgba(91, 70, 229, 0.14)` so key surfaces feel buoyantly suspended.
- **Pastel wash cards:** Borderless or `1px solid rgba(36, 31, 49, 0.05)` tinted fills that nest smoothly inside white cards.

## Shapes

- **12px** (`{rounded.xs}`): Habit day tiles, small icon chips.
- **16px** (`{rounded.sm}`): Text inputs, inner journal note rows.
- **20px** (`{rounded.md}`): Nested pastel stat boxes, list cards.
- **24px** (`{rounded.lg}`): Primary cards, feature panels, dashboard widgets.
- **32px** (`{rounded.xl}`): Hero showcase panels and banner callouts.
- **9999px** (`{rounded.full}`): Floating nav bar, all buttons, avatars, category chips, and status pills.

## Components

### Buttons
- **`button-primary`** — `{colors.primary}` (#5b46e5) fill, white text, full-pill (`9999px`), `12px 24px` padding, soft indigo shadow.
- **`button-soft`** — `{colors.primary-soft}` (#ede9fe) fill, `{colors.primary-ink}` (#4330b8) text, full-pill, ideal for secondary CTAs.
- **`button-ghost`** — White fill, `{colors.ink}` text, `1px solid {colors.hairline}`, full-pill.

### Pastel Surface Cards
- **`card`** — White card, 24px radius, 24px padding, soft lavender-tinted shadow.
- **`pastel-lavender` / `pastel-peach` / `pastel-mint` / `pastel-butter` / `pastel-sky`** — Harmonized tinted surface + darkened ink pairs for category tiles, mood badges, and habit summaries.

### Navigation & Forms
- **`nav-bar`** — Floating white pill header with brand mark, centered pill links, and primary CTA pill.
- **`text-input`** — White surface, 16px radius, `1.5px solid {colors.hairline}`, shifting to `{colors.primary}` on focus.

## Do's and Don'ts

- **Do:** Pair every pastel background with its darkened ink counterpart (or `{colors.ink}` #241f31) so every label clears 4.5:1 WCAG AA contrast.
- **Do:** Keep corners generously rounded (20px–32px for surfaces, `9999px` for buttons and badges).
- **Do:** Use the warm cream `{colors.background}` (#fdf8f5) instead of cool blue-gray or stark white for the outer canvas.
- **Don't:** Place white text on pastel fills (`#fff0e8`, `#e6faf1`, `#ede9fe`, `#fff8e1`); always use darkened ink tones.
- **Don't:** Use pure `#000000` black text, hard drop shadows, or sharp 0px–4px corners.
- **Don't:** Crowd all four pastel hues into one small widget—assign one pastel per card or category so the page stays airy.
