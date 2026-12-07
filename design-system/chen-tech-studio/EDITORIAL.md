# CHEN TECH STUDIO — Editorial Digital Studio Design System

## 1. Brand Essence & Aesthetic Direction
- **Identity**: Independent Creative Engineering & Digital Craft Studio (`CHEN TECH STUDIO`).
- **References**: Editorial Design × Premium Digital Studio × Creative Technology (Awwwards Studio Quality, Apple spatial contrast & hardware restraint, Linear typographic precision).
- **Inherited from `main` Baseline**:
  - Light-first architectural gallery canvas (`#F7F7F5`, evolved from `main`'s `#F5F7FB`).
  - Monumental typographic wordmark centerpiece (`CHEN TECH STUDIO`) with editorial scale contrast.
  - Generous breathing room, rhythmic horizontal hairlines, and crisp restraint.
- **Anti-Patterns Explicitly Rejected**:
  - No pure-black `#000`/`#0A0A0B` SaaS admin dashboard shell.
  - No terminal icon (`>_`) or `MODULE // TAG` / `[GATE]` labels before headings.
  - No glowing `BorderBeam` borders or repetitive uniform Bento grids across every section.
  - No placeholder wireframe SVGs on the homepage; use real captured visuals and high-resolution art.

## 2. Color & Surface Architecture (Light-First + Obsidian Contrast Anchors)
- **Light Canvas (Default)**:
  - `--surface-canvas`: `#F7F7F5` (Gallery plaster white)
  - `--surface-recessed`: `#EFECE6` (Warm architectural stone)
  - `--surface-stone`: `#E7E3DA` (Secondary editorial tint)
  - `--surface-card`: `#FFFFFF` (Elevated paper surface)
  - `--surface-obsidian`: `#111318` (Signature dark contrast stage for Cinema Workflow & Manifesto)
- **Typography Ink**:
  - `--text-primary`: `#111318`
  - `--text-secondary`: `#4B5262`
  - `--text-muted`: `#767E8F`
- **Accents (Restrained)**:
  - `--accent-tech`: `#0B6BCB` (Architectural precision blue)
  - `--accent-cyan`: `#0EA5E9` (Inherited studio highlight, sparing)
  - `--accent-amber`: `#B45309` (Warm bronze/film detail)
  - A-Share Quant semantics strictly preserved: `--quant-up: #DC2645` (Red Up), `--quant-down: #0B8A62` (Green Down), `--quant-warn: #D97706`.
- **Refined Dark (`.dark` Theme Toggle)**:
  - Warm graphite `#101216` / `#161920` / `#1D212A` (never flat `#000000`).

## 3. Typography & Rhythm
- **Sans**: `Geist` + `PingFang SC` / `Noto Sans SC` / `Microsoft YaHei`.
- **Editorial Serif Display**: `Newsreader` (Normal & Italic) paired with Songti fallback for bilingual editorial headings and quotes.
- **Monospace**: `Geist Mono` (`tabular-nums`) for live market figures, frame timings, and archive indices.
- **Chinese Line Wrapping**: Balanced headlines (`[text-wrap:balance]`), zero awkward mid-word splits (`量化` never splits across lines).

## 4. Five-Act Homepage Architecture
1. **Act I — Brand Hero**: Masthead hairline + monumental `CHEN TECH STUDIO` display wordmark + asymmetric 5:7 split (clear Chinese value proposition & dual CTAs on the left; interactive 3-mode studio showcase frame on the right).
2. **Act II — Featured Products (Asymmetric Composition)**:
   - *Quant Research Desk*: Full-width 12-col split — Swiss financial typography + live `/api-market/public-summary` data on the left, sculpted obsidian live market stage on the right.
   - *AI Cinema Workflow & Creative Lab*: Asymmetric 7:5 pair — deep obsidian cinema monitor stage (`bg-[#12141A]`) on the left vs. warm architectural stone gallery (`bg-[#EFECE6]`) with live lab visual switcher on the right.
   - *JARVIS Copilot*: Quiet single-line editorial bar below with quick prompts.
3. **Act III — Selected Projects**: 1 full-width flagship magazine spread + 2 staggered gallery cards using real imagery.
4. **Act IV — Engineering Journal**: 5:7 editorial spread — 1 featured cover story on the left, hairline-ruled publication index (no card boxes) on the right + compact tech radar footnotes.
5. **Act V — Studio & Contact**: Full-bleed rounded obsidian manifesto stage with personal positioning, prominent mailto contact, curated studio links, and integrated account status strip.
