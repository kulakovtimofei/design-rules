# Readable typography

## Size
| Role | Mobile | Desktop | Notes |
|---|---|---|---|
| Body | 16px | 16–18px | Never below 16 for running text (iOS zooms inputs < 16px) |
| Secondary / meta | 14px | 14px | Captions, helper text |
| Micro (legal, badges) | 12px | 12px | Absolute floor; uppercase + tracking if this small |
| H3 / card title | 18–20px | 20–24px | |
| H2 / section | 28–32px | 36–48px | `clamp()` |
| H1 / hero | 36–40px | 56–88px | `clamp()`, min sized so the longest word fits at 320px |

Use a modular scale (≈1.2 on mobile, ≈1.25–1.333 on desktop). Max 4–5 sizes on one screen.

## Line length (measure)
- 45–75 characters per line for paragraphs; ~66 is ideal. `max-w-[65ch]`.
- Narrower (30–45) is fine for cards and sidebars; never > 90.

## Line height
- Body 1.5–1.7 · UI labels 1.25–1.4 · headings 1.0–1.2 (tighter as size grows).
- Use unitless line-height.

## Weight & case
- Body 400, emphasis 500–600. Avoid more than 3 weights per screen.
- UPPERCASE only for short labels (≤ 3 words), always with +0.04–0.1em tracking. Never for sentences.
- Light/thin weights (< 400) only ≥ 24px and on high contrast.

## Contrast (WCAG 2.2 AA)
- Normal text ≥ 4.5:1 · large text (≥ 24px, or ≥ 18.66px bold) ≥ 3:1 · UI borders/icons ≥ 3:1.
- Muted text is where projects fail: grey on grey, accent-tinted text on accent-tinted surfaces.
- Text on photos: add a scrim (gradient overlay) and test against the lightest part under the text.
- Placeholder text is not a label; it must still be ≥ 4.5:1 if it carries information.

## Hierarchy
- One H1 per page. Heading levels in order (no h2 → h4 jumps for styling; style with classes).
- Hierarchy through size + weight + space, not colour alone.
- Space above a heading > space below it (it belongs to the content that follows).

## Fonts
- Max 2 families (+ mono for data). Load with `font-display: swap` and size-adjusted fallbacks to avoid
  layout shift. Subset for the languages you ship (latin-ext, cyrillic).
- Tabular figures (`tabular-nums`) for prices, tables, counters.
