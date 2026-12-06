---
name: design-system
description: Use BEFORE writing or changing any UI — components, pages, sections, buttons, headings, colours, spacing, CSS/Tailwind classes, images or animation. Loads the project's design system (DESIGN.md) and the rules for applying it, so every screen looks like one product instead of a pile of one-off styles.
---

# Design system — how to build UI in this project

## 1. Find the source of truth
1. Read `DESIGN.md` in the project root (or the path named in CLAUDE.md under "Design system").
2. If there is none, tell the user once and suggest `/design-rules:design-init`. Until then use
   `${CLAUDE_PLUGIN_ROOT}/presets/nordic-water/DESIGN.md` as the default.
3. DESIGN.md wins over this file, over your taste and over existing code that breaks it.
   If existing code contradicts DESIGN.md, follow DESIGN.md in new code and mention the drift.

## 2. Hard rules (apply in every project)
**Tokens, never raw values**
- Colours only via tokens / semantic classes (`bg-primary`, `text-muted-foreground`, `text-sale`).
  No hex, rgb or arbitrary Tailwind colours (`bg-[#…]`) in components.
- Type only via the scale classes (`heading-xl/lg/md/sm`, `eyebrow`, body). No ad-hoc `text-5xl font-black`
  on headings.
- Radius only `card` (16px) / `pill` (999px) / the control radius. Spacing on the 4px grid.

**Buttons**
- Always the shared `<Button>` component. Never a styled `<a>`/`<div>` that looks like a button.
- One primary (`default`) action per block. Secondary = `ghost`, tertiary / light sections = `outline`,
  inline = `link`.
- Sizes: `sm` h-9 · `default` h-11 · `lg` h-13 (hero, product page) · `icon` size-10.
  Round icon buttons stay round. Touch targets ≥ 40px.

**Headings**
- One `heading-xl` per page at most (hero). Section titles = `heading-lg` via the shared SectionHeading.
- Card/block titles = `heading-sm`. A small label above a heading = `eyebrow`.
- Display font only from ~28px up; below that use the UI font.

**Sections & layout**
- Section padding `py-16 md:py-24`, container `max-w-[1440px] px-4 md:px-10`.
- Alternate dark and light sections; two sections with the same background must not touch.
- Cards: radius 16px, one border style, equal heights in a row.

**Accent discipline**
- The accent colour is for primary CTAs, links, focus and prices on dark — not decoration.
- The alert colour (sale/low stock/errors) is never used for anything else.
- If more than ~10% of a screen is accent-coloured, it is too much.

**Motion & effects**
- At most one signature effect per section (photo, 3D, grain, glow — pick one).
- Reveal animation: fade + ≤28px rise, ≤700ms, never on every element. Respect `prefers-reduced-motion`.
- No glow/blur/gradient just because it looks "premium". Every effect needs a reason.

**Text & i18n**
- No fixed widths on text; allow wrapping (+30–40% for DE/RU). `hyphens: auto` on body.
- Copy is concrete and specific; avoid generic poetic slogans.

**Accessibility**
- Contrast ≥ 4.5:1 body, ≥ 3:1 large text and UI. Visible focus ring in the accent colour.
- Decorative images `alt=""` + `aria-hidden`; meaningful ones get real alt text.

## 3. Before you finish a UI change
Run the checklist in `${CLAUDE_PLUGIN_ROOT}/skills/design-audit/SKILL.md` on the files you touched
(sections 2–3 only) and fix what fails. If a rule must be broken, say which and why in your reply.

## 4. Changing the system itself
New token, size or variant? Add it to DESIGN.md and the token file first, then use it.
Never introduce a one-off value "just here".
