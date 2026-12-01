# Design System Master File — Chen Tech Studio (v5.0)

> **ARCHITECTURAL PARADIGM:** **Monochrome Editorial (v5.0)**
> High-contrast, gallery-grade minimalist monochrome visual system inspired by Vercel, Linear Light, and Apple editorial precision:
> - **Pure Neutral Canvas (`#FAFAFA` / `#FFFFFF`)**: Clean `#FAFAFA` page ground paired with crisp `#FFFFFF` elevated cards (`border-[#EAEAEA]`) and subtle `#F5F5F5` recessed wells.
> - **Monochrome Brand Anchor (`#0A0A0A` / `#171717`)**: Pure black `#0A0A0A` is the sole brand anchor across logos, primary CTAs, dark showcase terminals, active navigation tabs, and hover-dark states (`#262626`).
> - **Disciplined Signal Accents**: `#22C55E` is STRICTLY reserved for tiny 6–8px live status indicators (`online` / `active` dots). Zero neon/acid yellow-green (`#E1F209` / `#33DD18`) and zero tinted ambient glows.
> - **A-Share Quantitative Clarity**: Strict `#D71018` (Bull/Up/Buy Signal) and `#15803D` (Bear/Down/Defense/Stop-Loss) with tabular numeric typography (`font-mono tabular-nums`) and zero 120fps scroll/mousemove re-render penalties.

---

**Project:** Chen Tech Studio
**Version:** v5.0 (Monochrome Editorial Edition)
**Domain:** Full-Stack AI Engineering · RAG Knowledge Engine · A-Share Quant Research Arena · WebGL Labs · Industrial Storyboard Workflow

---

## 1. Monochrome Editorial Token Architecture

| Family | Role | Hex / Value | CSS Token | Usage |
|---|---|---|---|---|
| **Neutral Light** | Canvas Ground | `#FAFAFA` | `--background` / `--background-muted` | Main neutral light page ground & light sections |
| | Recessed Well | `#F5F5F5` | `--surface-mist` | Subtle recessed pills, tags, and table stripes |
| | Elevated Card | `#FFFFFF` | `--panel` / `--surface-warm` | Primary cards, sticky header, modals, dark-surface text |
| | Hairline Border | `#EAEAEA` / `#E5E5E5` | `--line` | 1px architectural card borders & subtle dividers |
| | Strong Border | `#D4D4D4` | `--line-strong` | Emphasized dividers, input focus rails, dot-matrix accents |
| **Monochrome Ink** | Brand Black | `#0A0A0A` | `--brand-pine` / `--foreground` | Primary CTAs, display headlines, dark terminals, active tabs |
| | Brand Ink | `#171717` | `--brand-cyan` | High-contrast ink on light pills & section accents |
| | Body Charcoal | `#262626` | — | Primary readable body copy & hover dark fill (`hover:bg-[#262626]`) |
| | Secondary Slate | `#404040` | `--brand-violet` | Engineering secondary ink & metadata labels |
| | Muted Gray | `#737373` | `--muted-foreground` | Captions, placeholders, timestamps, secondary hints |
| **Semantic Signals** | Live Status Dot | `#22C55E` | `--brand-lime` | ONLY 6–8px live/online indicator dots |
| | A-Share Up / Alert | `#D71018` | `--brand-alert` | A-share Up / Buy Signal / Limit-Up / Risk Warning |
| | A-Share Down / Defense | `#15803D` | — | A-share Down / Bearish / Stop-Loss / Invalid Defense Line |

---

## 2. Design Rules & Engineering Invariants

1. **Pure Monochrome Brand Discipline**: `#0A0A0A` is the ONLY brand color. Never re-introduce forest green, neon/acid yellow-green (`#E1F209`, `#33DD18`), or tinted ambient background glows (keep radial ambient black alpha `<= 0.025`).
2. **Strict Status & A-Share Semantics**: Reserve `#22C55E` strictly for 6–8px live indicator dots. Keep A-share market direction strictly `#D71018` (Up/Bull) vs `#15803D` (Down/Stop-loss/Defense) so financial semantics never collide with monochrome UI ink.
3. **Zero Scroll Blur**: Never animate `filter: blur(...)` inside Framer Motion `Reveal` or GSAP `ScrollTrigger` blocks. Use `opacity` + `translate3d` only.
4. **Zero Mousemove React Re-renders**: Interactive spotlight and magnetic hover wrappers (`SpotlightCard`, `MagneticButton`) must update DOM styles directly via `useRef` + `requestAnimationFrame`.
5. **Aligned Bottom-Right Action Dock**: `BackToTop` and `ChatWidget` maintain symmetrical bottom-right spacing (`bottom-5 sm:bottom-6`, `right-4 sm:right-6` & `right-[5.5rem] sm:right-[6.5rem]`).
6. **Repository CI Gate**: Every change must pass `npm run build`, `npm run typecheck`, `npm test`, and `npm run lint` with zero errors.
