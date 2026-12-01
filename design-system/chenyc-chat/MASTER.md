# Design System Master File — chenyc.chat (Obsidian Terminal v6.0)

> **ARCHITECTURAL PARADIGM:** **Obsidian Terminal — High-Precision Dark Engineering & Quantitative Workbench**
> Generated and calibrated via `ui-ux-pro-max` (`Dark Mode (OLED)` + `Developer IDE / Financial Dashboard` + `Next.js 16.2 / Tailwind v4`) for **chenyc.chat (Chen Tech Studio)**.
>
> **Core Mandate:** Replace visual noise, ambient auroras, and cheap neon glow with a disciplined three-tier dark surface hierarchy (`#09090B` -> `#111114` -> `#18181C`), hairline translucent borders (`rgba(255,255,255,0.06..0.28)`), tabular monospace precision (`JetBrains Mono`), and unambiguous A-share market semantics (`#F43F5E` up / `#10B981` down).

---

## 0. Tech Stack & Baseline Profile

Verified against `package.json`:

| Layer | Locked Version / Package | Role in Design System |
|---|---|---|
| **Framework** | `next@16.2.4` (App Router) + `react@19.2.4` + `typescript@^5` | RSC-first layout shell, streaming AI routes, `next/font/google` self-hosted variable fonts |
| **Styling** | `tailwindcss@^4` + `@tailwindcss/postcss@^4` + `clsx` + `tailwind-merge` | CSS variables in `:root` mapped via `@theme inline` in `src/app/globals.css` |
| **Icons** | `lucide-react@^1.11.0` | **Sole icon library** across the entire platform (zero Emoji as UI icons) |
| **Motion & 3D** | `motion@^12.38.0`, `gsap@^3.15.0`, `@gsap/react@^2.1.2`, `three@^0.185.1` | Restraint micro-interactions (transform/opacity only) + `QuantumRadar3D` WebGL anchor |
| **UI Dials** | Variance `5/10` · Motion `4/10` · Density `7/10` | Structured modern grid, calm micro-motion, dense data-ready spacing |

> **Scope Note:** This document is the **Global Source of Truth** (`design-system/chenyc-chat/MASTER.md`). Page-specific overrides (if added later) belong in `design-system/chenyc-chat/pages/<page>.md`. The legacy light-mode document (`design-system/chen-tech-studio/MASTER.md`) is preserved untouched for archival reference.

---

## 1. Dark Surface Hierarchy & Color System

### 1.1 Three-Tier Dark Surface Elevation (plus Recessed Well)

Instead of pure `#000000` (which causes OLED black-smearing during scroll) or heavy blurred shadows, elevation is communicated strictly through **luminance steps** and **1px translucent hairline borders**.

| Tier | Role | Hex | CSS Token | Usage & Component Scope |
|---|---|---|---|---|
| **L0** | **Page Ground (Canvas)** | `#09090B` | `--surface-canvas` | Global `html` / `body` background, main viewport canvas |
| **L1** | **Card / Panel** | `#111114` | `--surface-card` | Bento cards, quant KPI/signal cards, storyboard scene cards, sidebars, code blocks |
| **L2** | **Elevated / Floating / Hover** | `#18181C` | `--surface-elevated` | Modals (`AuthModal`, `CommandMenu`), popovers, dropdowns, tooltips, Jarvis Copilot drawer, L1 card hover surface |
| **Well** | **Recessed Well (Auxiliary)** | `#0D0D10` | `--surface-recessed` | Text inputs, search bars, nested log/terminal wells, table headers, subtle segmented track |

### 1.2 Four-Tier Text Contrast Scale (WCAG AA/AAA Verified)

| Level | Hex | CSS Token | Contrast on L0 (`#09090B`) | Contrast on L1 (`#111114`) | Usage Rules |
|---|---|---|---|---|---|
| **Primary** | `#F4F4F5` | `--text-primary` | ~17.5:1 (AAA) | ~16.0:1 (AAA) | Headings, active nav labels, primary numbers, stock tickers, prose headings |
| **Secondary** | `#A1A1AA` | `--text-secondary` | ~7.6:1 (AAA) | ~7.0:1 (AA/AAA) | Body copy, card descriptions, table cells, inactive nav items |
| **Muted** | `#71717A` | `--text-muted` | ~4.55:1 (AA) | ~4.2:1 (Large/Meta) | Timestamps, secondary metadata, axis ticks, kbd hints (**never use for long small-font prose**) |
| **Disabled** | `#52525B` | `--text-disabled` | ~2.8:1 | ~2.6:1 | Disabled controls, placeholder hints (use `#71717A` when placeholder needs AA legibility), structural dividers |

### 1.3 Brand, Technical Accent & System Status Tokens

Keep UI chrome strictly neutral so A-share financial signals never compete with decorative colors.

| Role | Value | CSS Token | Usage Rules |
|---|---|---|---|
| **Primary CTA Fill** | `#F4F4F5` (Hover `#FFFFFF`) | `--cta-primary-bg` | Main action buttons ("Run Backtest", "Generate Storyboard", "Send"), paired with `--cta-primary-fg: #09090B` |
| **Secondary CTA Fill** | `#18181C` (Hover `#222228`) | `--cta-secondary-bg` | Secondary buttons, filter pills, paired with `--border-hover` and `#F4F4F5` text |
| **Technical Accent** | `#38BDF8` (Sky-400) | `--accent-tech` | Text links, keyboard focus rings, active tab indicator line, streaming token cursor, active workflow node border. Soft fill: `rgba(56, 189, 248, 0.12)` |
| **Live Status Dot** | `#22C55E` (Green-500) | `--status-live` | **Strictly restricted** to `6px–8px` live connection / streaming / gateway heartbeat dots |

### 1.4 A-Share Quantitative Semantics (Strict Red-Up / Green-Down)

In Chinese A-share markets, **Red = Up / Bull / Buy** and **Green = Down / Bear / Stop-Loss**. Never invert this convention.

| Semantic State | Solid Hex | Soft Tint Fill | Hairline Border | Mandatory Non-Color Cue (`color-not-only`) |
|---|---|---|---|---|
| **Up / Bull / BUY / Limit-Up** | `#F43F5E` (`--quant-up`) | `rgba(244, 63, 94, 0.12)` | `rgba(244, 63, 94, 0.28)` | `+` prefix, `TrendingUp` / `ArrowUpRight` icon, `BUY` text badge |
| **Down / Bear / SELL / Stop-Loss** | `#10B981` (`--quant-down`) | `rgba(16, 185, 129, 0.12)` | `rgba(16, 185, 129, 0.28)` | `-` prefix, `TrendingDown` / `ArrowDownRight` icon, `SELL` text badge |
| **Watch / Hold / Risk Warning** | `#F59E0B` (`--quant-warn`) | `rgba(245, 158, 11, 0.12)` | `rgba(245, 158, 11, 0.28)` | `AlertTriangle` / `Eye` icon, `HOLD` / `WATCH` / `RISK` label |
| **Neutral / Benchmark (CSI 300)** | `#94A3B8` (`--quant-neutral`) | `rgba(148, 163, 184, 0.10)` | `rgba(148, 163, 184, 0.22)` | Dashed line style on multi-curve charts (`stroke-dasharray`) |

### 1.5 Anti-Neon & Noise-Removal Rules (Mandatory)

1. **Zero Neon Glows:** Never use colored outer glow shadows (`box-shadow: 0 0 20px rgba(...)`) or `text-shadow` neon halos on cards, badges, buttons, or headings.
2. **Zero Aurora / Gradient Blobs:** Remove full-viewport floating gradient blobs (`.animate-aurora-*`), multi-stop ambient `body::before` color washes, and dotted `.noise-overlay` film grain.
3. **Zero Scroll Blur:** Never animate `filter: blur(...)` in Framer Motion or GSAP `ScrollTrigger`. Use `opacity` and `translate3d` exclusively.
4. **Targeted Backdrop Blur Only:** Reserve `backdrop-filter: blur(12px)` strictly for the sticky top header (`bg-[#09090B]/85`) and modal/command palette backdrops (`bg-black/65`). L1 cards must stay solid `#111114` for crisp legibility and GPU efficiency.

---

## 2. Typography Scale & Numeric Rules

### 2.1 Font Families (`next/font/google`)

Per Next.js 16 best practices, load variable fonts via `next/font/google` in `src/app/layout.tsx` (replacing external CSS `@import` and placeholder variable objects):

- **Sans (`--font-sans`):** `Inter` (variable, `subsets: ["latin"]`, `display: "swap"`) + CJK system stack: `"PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif`
- **Mono (`--font-mono`):** `JetBrains_Mono` (variable, `subsets: ["latin"]`, `display: "swap"`) + `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

### 2.2 Seven-Step Type Scale

| Role | Size | Line Height | Weight | Tracking | Font Family | Usage |
|---|---|---|---|---|---|---|
| **Display** | `clamp(2rem, 4vw, 3rem)` (`32–48px`) | `1.10` | `600` | `-0.03em` | `--font-sans` | Studio Hero headline only |
| **H1** | `1.875rem` (`30px`) | `1.20` | `600` | `-0.025em` | `--font-sans` | Page titles, Whitepaper titles |
| **H2** | `1.375rem` (`22px`) | `1.30` | `600` | `-0.02em` | `--font-sans` | Section headings, Quant module headers |
| **H3** | `1.0625rem` (`17px`) | `1.40` | `500` | `-0.015em` | `--font-sans` | Card titles, Scene titles, Sub-panels |
| **Body** | `0.9375rem` (`15px` workbench) / `1rem` (`16px` mobile & prose) | `1.65` (UI) / `1.75` (prose) | `400` | `0` | `--font-sans` | Descriptions, technical articles (`max-w-[72ch]`), storyboard scripts |
| **Label / UI** | `0.8125rem` (`13px`) | `1.40` | `500` | `0` | `--font-sans` | Nav items, buttons, form labels, table headers |
| **Caption / Mono Meta** | `0.75rem` (`12px` minimum floor) | `1.40` | `400–500` | `0.02em` | `--font-mono` | Timestamps, stock codes (`600519.SH`), tags, `⌘K` badges, shot index (`SHOT-01`) |

> **Hard Floor & Tabular Rule:** Never render readable text below `12px`. All stock prices, percentages, NAV, MDD, Sharpe ratios, T+1 share counts, timestamps, and shot indices MUST apply `font-mono tabular-nums` to prevent horizontal jitter during live updates.

---

## 3. Radius, Border Transparency, Elevation & Spacing

### 3.1 Border Radius (Crisp & Disciplined — 5 Steps)

| Token | Value | Tailwind Mapping | Usage |
|---|---|---|---|
| `--radius-xs` | `4px` | `rounded-[4px]` | Inline code, `kbd` shortcuts, compact status badges, progress tracks |
| `--radius-sm` | `6px` | `rounded-[6px]` | Buttons, inputs, select dropdowns, tab triggers, table action pills |
| `--radius-md` | `10px` | `rounded-[10px]` | Standard L1 cards (Bento items, quant cards, storyboard shot cards), code blocks |
| `--radius-lg` | `14px` | `rounded-[14px]` | L2 modals (`CommandMenu`, `AuthModal`), large chart containers, split-pane drawers |
| `--radius-full` | `9999px` | `rounded-full` | **Strictly** for `6–8px` live status dots, user avatars, and compact filter chips |

### 3.2 Border Transparency Scale (5 Levels)

Dark UI structure relies on subtle alpha borders rather than thick solid lines:

| Token | Value | Usage |
|---|---|---|
| `--border-subtle` | `rgba(255, 255, 255, 0.06)` | Internal card dividers, table row hairlines, sticky header bottom border |
| `--border-default` | `rgba(255, 255, 255, 0.10)` | Default L1 card border, input idle border, sidebar separator |
| `--border-hover` | `rgba(255, 255, 255, 0.18)` | L1 card hover border, L2 elevated panel border, secondary button border |
| `--border-active` | `rgba(255, 255, 255, 0.28)` | Active tab/card selection border, pressed control state |
| `--border-focus` | `rgba(56, 189, 248, 0.65)` | Keyboard accessibility focus ring (`outline: 2px solid var(--border-focus); outline-offset: 2px`) |

### 3.3 Shadow & Elevation Scale

| Tier | Shadow Value | Usage |
|---|---|---|
| **L0 / L1** | `none` | Ground and standard cards rely purely on `#111114` vs `#09090B` contrast + `1px` border |
| **L2 Floating** | `0 12px 32px rgba(0, 0, 0, 0.55)` | Dropdowns, tooltips, floating Copilot panel, sticky action bars |
| **Modal / Command** | `0 24px 64px rgba(0, 0, 0, 0.72)` | Centered `CommandMenu` (`⌘K`), `AuthModal`, Decision Trace detail modal |

### 3.4 Spacing Scale (4px Base Grid & Dual-Density Modes)

Base rhythm: `4px` (`1`) · `8px` (`2`) · `12px` (`3`) · `16px` (`4`) · `20px` (`5`) · `24px` (`6`) · `32px` (`8`) · `48px` (`12`) · `64px` (`16`).

| Mode | Target Routes | Max Container | Card Padding | Grid Gap | Section Rhythm |
|---|---|---|---|---|---|
| **Editorial / Showcase** | `/`, `/projects`, `/build-log`, `/news`, `/stack`, `/prompts`, `/about` | `1280px` (`72ch` for article prose) | `20px`–`24px` (`p-5` / `p-6`) | `20px` (`gap-5`) | `48px`–`64px` (`py-12`–`py-16`) |
| **High-Density Workbench** | `/market`, `/workflow`, `/chat` | `1440px` (`/workflow` up to `1600px`) | `16px` (`p-4`, KPI tiles `p-3`) | `12px`–`16px` (`gap-3` / `gap-4`) | `16px`–`24px` (`gap-4` / `gap-6`) |

---

## 4. Iconography System (Lucide Only · Zero Emoji)

- **Exclusive Library:** `lucide-react` (`^1.11.0`, already installed). **Zero Emoji** anywhere in UI chrome, headings, badges, status pills, or buttons (strictly forbid 🚀, 🔥, 📈, 📉, 🎬, 🤖, ⚠️, ✅).
- **Stroke & Sizing:** Default `strokeWidth={1.75}` (`1.5` for `>= 24px` icons). Standard sizes: `14px` (inline badge/table), `16px` (buttons/nav/inputs), `18–20px` (card headers/toolbar), `24px` (empty states).
- **Accessibility:**
  - Decorative icons beside visible text: `aria-hidden="true"`.
  - Icon-only buttons: mandatory `aria-label` + minimum `40×40px` desktop / `44×44px` mobile hit target + `cursor-pointer`.

### Semantic Icon Mapping Table

| Domain | Concept | Lucide Icon Component |
|---|---|---|
| **Studio Nav** | Terminal / Brand / Dev | `Terminal`, `Code2`, `Cpu`, `Layers` |
| | Command Search / Projects / Docs | `Search`, `Command`, `FolderGit2`, `BookOpen`, `FileText` |
| | AI Assistant / Copilot | `Sparkles`, `Bot`, `MessageSquareCode` |
| **A-Share Quant** | Market Regime / Bull / Bear | `Activity`, `TrendingUp`, `TrendingDown`, `ShieldAlert`, `Scale` |
| | Portfolio / Order / Trace | `Wallet`, `CandlestickChart`, `GitBranch`, `CheckCircle2`, `Lock` |
| **AI Storyboard** | Script / Shots / Camera / Render | `Clapperboard`, `Film`, `Camera`, `SlidersHorizontal`, `Wand2` |
| | Streaming / Play / Export | `Play`, `Pause`, `RotateCcw`, `Download`, `Copy`, `Check` |
| **System & State** | Theme / Auth / Close / Nav | `User`, `LogOut`, `X`, `ChevronRight`, `ArrowUpRight`, `AlertTriangle` |

---

## 5. Three-Scenario Layout Architecture

### 5.1 Global Application Shell (`SiteHeader` & Navigation)

- **Height & Surface:** `56px` (`h-14`) sticky top bar, `bg-[#09090B]/85 backdrop-blur-md border-b border-white/[0.06]`.
- **Navigation Consolidation:** Keep top-level visible links concise (`5–6` primary items: `工作室 /`, `量化投研 /market`, `分镜工作台 /workflow`, `AI 助手 /chat`, `白皮书 /build-log`, `项目 /projects`), and route secondary sections (`/experiments`, `/news`, `/stack`, `/prompts`, `/about`) through the `⌘K` `CommandMenu` and footer directory to eliminate multi-row wrapping.
- **Right Utility Cluster:** `⌘K` quick-command trigger (`bg-[#0D0D10] border-white/10`), live system status dot (`#22C55E`, 6px), and Auth/Profile trigger.

### 5.2 Scenario 1 — Personal Full-Stack Studio & Whitepapers (`/`, `/projects`, `/build-log`)

- **Hero Section:** Compact terminal status line (`● SYSTEM ONLINE · NEXT 16 / RAG ENGINE`) + Display headline (`--text-primary`) + concise positioning subtitle (`--text-secondary`) + single Primary CTA + Secondary CTA. No oversized ornamental 3D bloat blocking above-the-fold readability.
- **Bento Grid (12-Col):** Asymmetric `grid-cols-1 md:grid-cols-12 gap-5` showcasing Core Systems (`/market` live snapshot, `/workflow` pipeline preview, RAG Knowledge Base, WebGL Lab), each strictly using `L1` `#111114` cards with `1px` `--border-default`.
- **Technical Whitepapers (`/build-log/[slug]`):** Asymmetric 2-column reading layout on `lg+`: centered `max-w-[72ch]` prose column + sticky `240px` right-hand Table of Contents (`H2`/`H3` scroll spy) + code blocks in `#111114` with copy button and language tag.

### 5.3 Scenario 2 — A-Share Quant Research Terminal (`/market`)

Aligned with the 9-layer hierarchy in `.agent` on a `1440px` 12-column terminal grid:

1. **Top Regime Strip (12 cols):** Compact horizontal HUD bar showing Regime (`BULL / NEUTRAL / BEAR / PANIC`), Regime Score (`tabular-nums`), Market Volume, Advance/Decline Breadth, 4 Evidence Tags, and `QuantumRadar3D` inside a dark `#0D0D10` well.
2. **Strategy Arena HUD (3 × 4 cols):** Aggressive / Balanced / Conservative `100,000 RMB` account cards with uniform baseline alignment (`NAV`, `Today P&L`, `Total Return`, `MDD`, `Sharpe`, `Position %`, `Version`).
3. **Multi-Curve Performance Chart (12 cols):** Interactive `NAV / Alpha / MDD` + `1D–1Y` switcher; solid lines for 3 strategies + dashed `#94A3B8` CSI 300 benchmark; crosshair tooltip in `#18181C` (`L2`) with `tabular-nums`.
4. **Signal Center & Portfolio Split (8 cols + 4 cols or tabbed sub-panels):**
   - **Signals & Decision Trace:** `BUY` (`#F43F5E`), `SELL` (`#10B981`), `HOLD/WATCH` (`#F59E0B`) cards with 100-point factor breakdown bar and expandable 6-step `Decision Trace` (`Data Input -> Factors -> Score Eval -> Signal Eval -> Risk Check -> Execution Plan`).
   - **Holdings Table:** Compact `36–40px` row height, sticky `#0D0D10` header, strict A-share `shares` vs `T+1 available_shares` columns.
5. **Risk / Research / Experiment Tabs & Jarvis Copilot:** Clean segmented tabs (`bg-[#0D0D10]`) for Risk Circuit Breakers (`>10% / >15% / >20%`), Daily Quant Reports, and Experiment #001. Floating `Jarvis Quant Copilot` dock at bottom-right uses `L2` `#18181C` + `--border-hover` + sharp shadow (zero neon glow).

### 5.4 Scenario 3 — AI Novel Storyboard Streaming Workbench (`/workflow`)

Desktop-first **3-Pane IDE Split** (`lg:h-[calc(100dvh-56px)] lg:overflow-hidden`) with independent scroll regions:

1. **Left Rail (`260px`, `L1 #111114`):** Project/Novel selector, Chapter Outline tree, and Step Pipeline status (`Outline -> Script -> Characters -> Storyboard -> Art`) with `6px` streaming status indicators.
2. **Center Canvas (`flex-1`, `L0 #09090B`):**
   - Sticky compact toolbar (Model fallback status, Stream Pause/Resume, View toggle: Script vs Storyboard Grid).
   - Streaming Storyboard Cards (`L1 #111114`, `rounded-[10px]`, `p-4`): `SHOT-XX` mono badge, Camera/Framing tag, Character ref chips, streaming narrative/prompt block, and `16:9` aspect-reserved image frame (`bg-[#0D0D10]`) preventing CLS during async generation.
3. **Right Inspector (`320px–360px`, `L1 #111114`):** Selected shot parameter editor (Shot Type, Lighting, Seed, Prompt override, Aspect Ratio) + Single-shot Fine-tune / Regenerate action bar.
4. **Responsive Collapse (`< 1024px`):** Collapses into a sticky top step bar + 3-tab switcher (`Pipeline` / `Canvas` / `Inspector`) so mobile/tablet users never experience horizontal overflow.

### 5.5 Responsive Breakpoints

| Breakpoint | Target | Layout Behavior |
|---|---|---|
| `375px` (Base / Mobile) | Handheld | Single column, `16px` body text, `44×44px` touch targets, `p-4` horizontal gutter, bottom/drawer navigation |
| `768px` (`md` / Tablet) | Tablet | 2-column Bento & KPI grids, collapsible TOC/Inspector drawer |
| `1024px` (`lg` / Compact Desktop) | Laptop | Full top nav bar, 12-column market grid, 3-pane `/workflow` IDE shell |
| `1440px+` (`xl` / `2xl` Workstation) | External Monitor | Max `1440px` (`1600px` for `/workflow`) centered container, optimal chart & table scan width |

---

## 6. Motion & Engineering Invariants

1. **Motion Timings:** Micro-interactions (hover, border, active state) `150ms cubic-bezier(0.22, 1, 0.36, 1)`; panel/modal enter `200–250ms`; exit `150ms` (~65% of enter). Never apply `back.out` overshoot to financial tables or dense workbenches.
2. **GPU-Only Properties:** Animate `transform` and `opacity` only. Never transition `width`, `height`, `top`, `left`, or `filter: blur(...)`.
3. **Reduced Motion:** Wrap all GSAP/Motion choreography with `@media (prefers-reduced-motion: reduce)` / `matchMedia` so users receive immediate final states.
4. **React 19 / Next.js 16 Guardrails:**
   - Never call synchronous `setState` directly inside `useEffect` (`react-hooks/set-state-in-effect`).
   - High-frequency pointer/hover effects (`SpotlightCard`, `MagneticButton`) must mutate DOM styles via `useRef` + `requestAnimationFrame` without React re-renders.
   - Never name any variable `module` (`@next/next/no-assign-module-variable`).
   - All `api-*` routes strictly keep the hyphenated `/api-*` naming convention per `GEMINI.md`.

---

## 7. Appendix — Tailwind CSS v4 `@theme inline` Draft (For Next Implementation Phase)

> **Status:** Reference blueprint only. Do **not** apply to `src/app/globals.css` until the user explicitly confirms this `MASTER.md` design system.

```css
/* Reference mapping for future dark-mode migration in src/app/globals.css */
:root {
  color-scheme: dark;

  /* 1. Surface Hierarchy */
  --surface-canvas: #09090B;
  --surface-card: #111114;
  --surface-elevated: #18181C;
  --surface-recessed: #0D0D10;

  /* 2. Typography Ink */
  --text-primary: #F4F4F5;
  --text-secondary: #A1A1AA;
  --text-muted: #71717A;
  --text-disabled: #52525B;

  /* 3. Borders */
  --border-subtle: rgba(255, 255, 255, 0.06);
  --border-default: rgba(255, 255, 255, 0.10);
  --border-hover: rgba(255, 255, 255, 0.18);
  --border-active: rgba(255, 255, 255, 0.28);
  --border-focus: rgba(56, 189, 248, 0.65);

  /* 4. Accents & A-Share Quant Semantics */
  --accent-tech: #38BDF8;
  --status-live: #22C55E;
  --quant-up: #F43F5E;
  --quant-down: #10B981;
  --quant-warn: #F59E0B;
  --quant-neutral: #94A3B8;

  /* 5. Radii */
  --radius-xs: 4px;
  --radius-sm: 6px;
  --radius-md: 10px;
  --radius-lg: 14px;
  --radius-full: 9999px;
}

@theme inline {
  --color-canvas: var(--surface-canvas);
  --color-card: var(--surface-card);
  --color-elevated: var(--surface-elevated);
  --color-recessed: var(--surface-recessed);
  --color-foreground: var(--text-primary);
  --color-secondary: var(--text-secondary);
  --color-muted: var(--text-muted);
  --color-accent: var(--accent-tech);
  --color-quant-up: var(--quant-up);
  --color-quant-down: var(--quant-down);
  --color-quant-warn: var(--quant-warn);
  --font-sans: var(--font-inter), "PingFang SC", "Hiragino Sans GB", "Microsoft YaHei", system-ui, sans-serif;
  --font-mono: var(--font-jetbrains-mono), ui-monospace, SFMono-Regular, Menlo, monospace;
}
```
