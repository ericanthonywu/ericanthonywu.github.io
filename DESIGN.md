# Design Direction: Eric Anthony Personal & Client Website

## Design Read
Reading this as: compact personal & client engineering website for Eric Anthony (`ericanthonywu.github.io`), targeting founders, business owners, and product teams. Inspired by the low-text, high-clarity editorial structure of `abdillahadam.web.id`, rendered in Eric Anthony's existing Executive Slate-White & Royal Cobalt brand identity so visitors moving between `ericanthonywu.github.io` and `ericanthonywu.github.io/portfolio/` experience one cohesive brand.

## Dials
- Dial: **ENERGY 2 / RHYTHM 3 / MOTION 1**
- Target copy density: ~320-380 visible words per language (scannable in under 20 seconds).
- Identity Motif: The **EA Cobalt Rule** (`3px` royal cobalt bottom accent on the EA monogram, crisp browser-bar frame on live shipped project screenshots, and Title Case `JetBrains Mono` domain bars and career dates).

## Brand Alignment & Dual Theme Strategy (R-21, R-34)
- Dual first-class themes (Dark default + Light) controlled by an instant header toggle (`#themeToggle`) sharing the `ea_portfolio_theme` `localStorage` key and `prefers-color-scheme: light` fallback with `ericanthonywu.github.io/portfolio/`.
- Exact token parity with `/portfolio/DESIGN.md` so visitors moving between `/` (`/id/`) and `/portfolio/` experience one coherent Slate & Royal Cobalt brand.

## Verified Color Tokens (R-25, R-29)

### Dark Theme (`[data-theme="dark"]`, default)
- `--bg-page`: `#0b1120`
- `--bg-surface`: `#111827`
- `--bg-band` / `--bg-subtle`: `#172033`
- `--ink-primary`: `#f1f5f9` (17.19:1 on page, 16.19:1 on surface)
- `--ink-secondary`: `#cbd5e1` (10.96:1 on band)
- `--ink-muted`: `#94a3b8` (6.34:1 on band, 6.92:1 on surface)
- `--accent`: `#60a5fa` (6.40:1 on band, 6.98:1 on surface)
- `--accent-solid`: `#1d4ed8` (6.70:1 with `#ffffff` button text)
- `--accent-tint`: `#172554` with `#93c5fd` text (8.15:1)
- `--status-bg`: `#062c22` with `#34d399` text (7.85:1)
- `--border-control`: `#7588a3` (4.50:1 minimum non-text contrast)

### Light Theme (`[data-theme="light"]`)
- `--bg-page`: `#f8fafc`
- `--bg-band`: `#eef2f6`
- `--bg-surface`: `#ffffff`
- `--ink-primary`: `#0f172a` (17.06:1 on page, 17.85:1 on surface)
- `--ink-secondary`: `#334155` (9.20:1 on band, 12.63:1 on surface)
- `--ink-muted`: `#475569` (6.74:1 on band, 7.58:1 on surface)
- `--accent` / `--accent-solid`: `#1d4ed8` (6.70:1 with `#ffffff` button text, 5.95:1 on band)
- `--accent-tint`: `#eff6ff` with `#1e40af` text (8.01:1)
- `--status-bg`: `#ecfdf5` with `#065f46` text (7.29:1)
- `--border-control`: `#64748b` (4.23:1 minimum non-text contrast)

## Typography (R-06)
- Primary UI & Prose: `Plus Jakarta Sans` (400, 500, 600, 700, 800), matching `ericanthonywu.github.io/portfolio/` with clean geometric legibility.
- Technical Monospace: `JetBrains Mono` (500, 600), limited to short metadata (domain bars like `maremeresto.com`, project tags, and career dates) in Title Case without wide-tracked ALL-CAPS labels.

## Written Reasons for Major Visual Decisions (R-31)
- **Brand continuity over template cloning**: Adopting `abdillahadam.web.id`'s ultra-compact, scannable rhythm and visual project showcase while preserving Eric's Slate-White & Royal Cobalt tokens keeps his personal site and `/portfolio/` unified.
- **RHYTHM 3 across 5 distinct sections**:
  1. Hero + inline stack & company strip (`#f8fafc`): editorial headline, 1-sentence positioning, 2 actions, official dual-theme core stack logos (with text `.stack-chip` fallback when no logo exists) & a horizontal left-to-right infinite-scrolling company logo carousel (`assets/logos/`, pause on hover/focus, static fallback on reduced motion).
  2. Services (`#services` on `#eef2f6`): 1/3 sticky intro + 2/3 two-card split (Businesses vs Product Teams) with 3 concise bullets per card.
  3. Selected Work (`#work` on `#f8fafc`): 1/3 sticky intro + symmetric 2x2 showcase of real browser-framed live screenshots (`maremeresto.com`, `theluxeweek.com`, `1engage.ai`, `socialbread.id`) with 1-line descriptions.
  4. About & Experience (`#about` on `#eef2f6`): asymmetric 5/7 split with 2-sentence bio and CV link on the left, and a single-line-per-company chronological ledger using official dual-theme company logos on the right.
  5. Contact (`#contact` on `#f8fafc`): 2-column split with direct email copy, LinkedIn, and compact 3-field Web3Forms inquiry form.
- **MOTION 1**: Clean 150-200ms hover/focus transitions only; respectful of `prefers-reduced-motion`.
- **Glassmorphism & elevation (R-10, R-12, R-13)**: Backdrop blur appears strictly on the single sticky header (1 element); glow is absent; hairline borders carry hierarchy.
- **Arrows (R-08)**: External-link arrows appear exclusively on outbound `target="_blank"` links.
