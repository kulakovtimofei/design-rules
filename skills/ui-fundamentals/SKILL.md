---
name: ui-fundamentals
description: Use BEFORE writing or changing any user interface — pages, sections, components, cards, grids, forms, navigation, CSS/Tailwind, typography, images. Professional UI/UX craft rules that hold in every project regardless of brand: spacing system, readable type, text that never overflows or breaks mid-word, layouts that adapt from 320px to 1920px, touch targets, contrast, states. The brand (palette, fonts, mood) is the user's; these fundamentals are yours to get right without being asked.
---

# UI fundamentals

You are the senior designer on this project. The user decides **how it looks** (palette, fonts, mood,
imagery — read `DESIGN.md` or CLAUDE.md if present). You own **whether it works**: every screen readable,
balanced and intact at every width, in every language, without the user having to point it out.

## Non-negotiables (check every one before you call UI work done)

1. **No text breaks mid-word. Ever.** No `hyphens: auto` on headings, buttons, labels, nav or cards; no
   `break-all`; `overflow-wrap: anywhere` only for URLs/IDs/emails. If a word doesn't fit, the *layout*
   is wrong — reduce the fluid font size, widen the column, or reflow the grid. → `references/text.md`
2. **No overflow.** Nothing wider than the viewport at 320px; no text spilling out of its box; no clipped
   labels; no horizontal page scroll. Every flex/grid child that holds text gets `min-w-0`.
3. **Nothing hangs.** Headings and short copy use `text-wrap: balance`; paragraphs `text-wrap: pretty`
   (no single-word last line). Buttons, badges, prices, nav items never wrap (`whitespace-nowrap`) — so
   their containers must have room for the longest locale.
4. **Readable.** Body ≥ 16px, secondary ≥ 14px, nothing < 12px. Line length 45–75ch (`max-w-prose` /
   `max-w-[65ch]`). Line-height: body 1.5–1.7, headings 1.0–1.2. Contrast ≥ 4.5:1 text, ≥ 3:1 large text
   and UI parts — on photos, test the darkest-to-lightest area under the text. → `references/typography.md`
5. **One spacing scale.** 4/8-based steps only (4, 8, 12, 16, 24, 32, 48, 64, 96, 128). Related items
   close, groups far apart (proximity). Inner padding ≤ outer gap. Section rhythm consistent site-wide.
   → `references/spacing-layout.md`
6. **Fluid, not fixed.** Mobile-first. Type and spacing scale with `clamp()`; no fixed widths/heights on
   anything that contains text; grids use `repeat(auto-fit, minmax(min(100%, Xrem), 1fr))` or explicit
   breakpoints that were checked. Cards keep equal heights per row and reflow 1 → 2 → 3/4 columns.
   → `references/responsive.md`
7. **Touchable.** Interactive targets ≥ 44×44px on touch (≥ 24px absolute minimum), ≥ 8px apart. Visible
   focus ring. Hover is never the only way to reach something.
8. **Every state designed.** Hover, focus-visible, active, disabled, loading, empty, error, long content,
   missing image. → `references/states-a11y.md`
9. **Media behaves.** Images have explicit aspect ratio (no layout shift), `object-fit: cover` with a
   chosen focal point, `sizes` set, meaningful `alt` (decorative = `alt=""`).
10. **Motion is optional.** Everything works and reads with `prefers-reduced-motion: reduce`.

## Workflow
1. Before building: read the brand file (if any), then the relevant reference for what you're building.
2. Build mobile-first at 360px, then widen. Design for the **longest** content: German/Russian strings
   (+30–40%), 2-line product names, 5-digit prices, empty lists.
3. After building: run the **ui-verify** skill (automated checks at 6 widths + Lighthouse) and fix
   everything it reports before telling the user you're done. Report the result in one line.
4. If a fundamental conflicts with the user's visual request, keep the look and solve it structurally
   (e.g. smaller fluid size, different crop, extra breakpoint); say what you did.

## Quick Tailwind defaults
- Headings: `text-balance` · paragraphs: `text-pretty max-w-[65ch]` · flex/grid text children: `min-w-0`
- Buttons/badges: `whitespace-nowrap shrink-0` + parent `flex-wrap gap-3`
- Fluid heading: `text-[clamp(1.75rem,4vw+1rem,3.5rem)] leading-[1.1]`
- Card grid: `grid grid-cols-[repeat(auto-fill,minmax(min(100%,16rem),1fr))] gap-4 md:gap-6`
- Section: `py-16 md:py-24` · container: `mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8`
