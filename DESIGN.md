# BARDY — Design System (`DESIGN.md`)

## Visual World: Sunlit Grand Egyptian Museum Architecture
Inspired by Heneghan Peng Architects' translucent alabaster facade and sunlit Tura limestone galleries in Giza: airy, sculptural, unhurried, and unmistakably modern Egyptian craft.

## Surface Modes
- `/` (**Before • Local's Doorway**): **Persuade + Experience** — sunlit gallery hero, generous whitespace, calm editorial hierarchy.
- `/journey/` (**During • Unroll Walk**): **Experience + Operate** — crisp vertical accordion chapters, low visual noise, instant 1-tap pivots.
- `/scroll/` (**After • My Scroll**): **Experience** — the 1-of-1 openable gold-capped papyrus scroll leads; interface chrome recedes.
- `/map/`, `/ask/`, `/explore/`: **Operate / Read** — Swiss precision, effortless scanability, strict bilingual clarity.

## Typography (Self-Hosted Offline via `next/font/google`)
- **Display Editorial (Latin):** `Playfair Display` (400, 600, 700, italic) — `-0.02em` hero tracking, balanced headlines.
- **UI & Body (Latin):** `Inter` (400, 500, 600, 700) — `16px` base, `line-height: 1.55`, measure `65–72ch`.
- **Arabic Display & Body:** `Cairo` (400, 600, 700) — balanced RTL optical weight.
- **Data / Seals / Equations:** `JetBrains Mono` (`tabular-nums`) — used strictly for `BRD-XXXX-XXXX` seals, timers, and math formulas.

## Color Architecture (Restrained Gallery Palette)
- **Canvas (`--bg-alabaster`):** `#FAF8F4` (Warm Sunlit Alabaster)
- **Elevated Surface (`--bg-limestone`):** `#FFFFFF` with hairline `rgba(23, 23, 23, 0.08)` border and soft architectural shadow
- **Papyrus Scroll Interior (`--bg-papyrus`):** `#F5EFE4` (used exclusively inside the unfurling scroll artifact)
- **Primary Ink (`--ink-obsidian`):** `#171717`
- **Secondary Ink (`--ink-stone`):** `#57534E` (`>= 4.5:1` WCAG AA)
- **Burnished Gold Accent (`<= 10%` of viewport):** `#A16207` (text-safe) / `#C89D3C` & `#E7CA79` (machined scroll end-rollers)
- **Calm / Step-Free Semantic Accent:** `#0F5C61` (Nile Mineral Teal)
- **Surge / Alert Accent:** `#9A3412` (Desert Terracotta)

## Craft Floor Non-Negotiables
- Zero kickers/eyebrows above headings; headings carry their own weight.
- Zero same-size icon+heading+text card grids; zero nested cards; zero left-side accent bars; zero hard offset shadows; zero gradient text; zero emojis as icons.
- Themed browser surfaces (`::selection`, `caret-color`, subtle custom scrollbar, `focus-visible` ring, `tabular-nums`).
- Minimum `44×44px` touch targets, `prefers-reduced-motion` static fallback, `Aa+` Large Text root scale, full EN/AR RTL with `0px` horizontal overflow at `375px` and `390px`.
