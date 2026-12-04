# Design System Specification — CHEN TECH STUDIO (Premium v7.0)

> **ARCHITECTURAL PARADIGM:** **Linear / Apple / Modern AI SaaS Studio**
> High-craft dark-first dual-theme visual system built on deep graphite neutrals, crisp hairline borders (`rgba(255, 255, 255, 0.08)`), restrained cyan (`#22d3ee`) & violet (`#8b5cf6`) accents, `Geist` + `Geist Mono` typography, and `shadcn/ui` + `Magic UI` + `Motion` primitives.

---

## 1. Color Tokens (Dark First + Light Theme)

### 1.1 Dark Theme (`.dark` / Default)

| Role | Token | Value | Usage |
|---|---|---|---|
| **Canvas Ground** | `--surface-canvas` / `--background` | `#0a0a0b` | Page viewport canvas, root `html`/`body` |
| **Recessed Well** | `--surface-recessed` | `#111113` | Inputs, nested terminal wells, secondary surfaces, code header |
| **Card Surface** | `--surface-card` / `--card` | `#16161a` | Bento cards, panels, tables, navigation surfaces |
| **Elevated Surface** | `--surface-elevated` / `--popover` | `#1c1c21` | Dialogs, sheets, dropdowns, hover states |
| **Subtle Border** | `--border-subtle` | `rgba(255, 255, 255, 0.08)` | Hairline dividers, card borders, table gridlines |
| **Default Border** | `--border-default` / `--border` | `rgba(255, 255, 255, 0.12)` | Interactive cards, inputs, pills |
| **Hover Border** | `--border-hover` | `rgba(255, 255, 255, 0.22)` | Focused/hovered interactive containers |
| **Primary Text** | `--text-primary` / `--foreground` | `#ededef` | Headings, active nav, primary values |
| **Secondary Text** | `--text-secondary` / `--muted-foreground` | `#a1a1aa` | Descriptions, body copy, table cells |
| **Muted Text** | `--text-muted` | `#71717a` | Timestamps, kbd hints, axis ticks |
| **Accent Cyan** | `--accent-tech` / `--accent-cyan` | `#22d3ee` | Active tab accent, technical indicators, links, focus ring |
| **Secondary Violet** | `--accent-violet` | `#8b5cf6` | Subtle AI/creative workflow highlights (sparingly) |
| **Live Status** | `--status-live` | `#22c55e` | Strictly 6-8px live heartbeat dots |

### 1.2 Light Theme (`.light`)

| Role | Token | Value | Usage |
|---|---|---|---|
| **Canvas Ground** | `--surface-canvas` / `--background` | `#fafafa` | Clean gallery-grade neutral canvas |
| **Recessed Well** | `--surface-recessed` | `#f4f4f5` | Inputs, nested wells, subtle stripes |
| **Card Surface** | `--surface-card` / `--card` | `#ffffff` | Cards, panels, tables |
| **Elevated Surface** | `--surface-elevated` / `--popover` | `#ffffff` | Dialogs, sheets, popovers with subtle shadow |
| **Subtle Border** | `--border-subtle` | `rgba(9, 9, 11, 0.08)` | Hairline dividers, card borders |
| **Default Border** | `--border-default` / `--border` | `rgba(9, 9, 11, 0.12)` | Interactive cards, inputs |
| **Hover Border** | `--border-hover` | `rgba(9, 9, 11, 0.22)` | Hovered interactive containers |
| **Primary Text** | `--text-primary` / `--foreground` | `#09090b` | Headings, active labels |
| **Secondary Text** | `--text-secondary` / `--muted-foreground` | `#52525b` | Descriptions, body copy |
| **Muted Text** | `--text-muted` | `#71717a` | Timestamps, secondary metadata |
| **Accent Cyan** | `--accent-tech` / `--accent-cyan` | `#0891b2` | High-contrast cyan for light surfaces |
| **Secondary Violet** | `--accent-violet` | `#7c3aed` | Restrained AI accent on light surfaces |

### 1.3 A-Share Quant Semantics (Unchanged)

- **Up / Bull / Buy**: `#f43f5e` (`--quant-up`), soft tint `rgba(244, 63, 94, 0.12)`
- **Down / Bear / Sell**: `#10b981` (`--quant-down`), soft tint `rgba(16, 185, 129, 0.12)`
- **Warn / Hold**: `#f59e0b` (`--quant-warn`), soft tint `rgba(245, 158, 11, 0.12)`
- **Benchmark**: `#94a3b8` (`--quant-neutral`)

---

## 2. Typography, Radii, Spacing & Elevation

- **Fonts**: `Geist` (`--font-geist-sans`, fallback Inter & CJK system stack) and `Geist Mono` (`--font-geist-mono`, `tabular-nums` for metrics, stock prices, timestamps, step indices).
- **Radii Scale**:
  - Small (`--radius-sm`): `8px` (buttons, inputs, small badges, inner tiles)
  - Medium (`--radius-md`): `12px` (cards, bento items, dropdowns, code blocks)
  - Large (`--radius-lg`): `16px` (hero containers, dialogs, featured showcases)
- **Spacing**: `1280px` max container (`--container: 1280px`), consistent `16px` / `24px` grid gaps, generous section rhythm.
- **Anti-Patterns**:
  - No cheap cyberpunk neon glows (`text-shadow` / heavy colored `box-shadow`).
  - No full-screen rainbow gradients or excessive backdrop blurs on every card.
  - No unmotivated bouncing/infinite looping decorative animations.
