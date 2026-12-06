# Spacing & layout

## Scale
One scale, 4px base: **4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96 · 128**. Tailwind: 1, 2, 3, 4, 6, 8,
12, 16, 24, 32. No 5, 7, 9, 11, 13 or arbitrary `p-[18px]`.

## Proximity (the rule that makes layouts read)
- Space inside a group < space between groups. Label→input 4–8, field→field 16–24, group→group 32–48.
- Inner padding of a card ≤ gap between cards ≤ section padding.
- Heading: margin-top ≥ 1.5× margin-bottom.

## Typical values
| Thing | Mobile | Desktop |
|---|---|---|
| Page side padding | 16 (20 on ≥ 390px) | 24–32, content max-width 1200–1440 |
| Section vertical padding | 48–64 | 80–128 |
| Card padding | 16–20 | 24–32 |
| Grid gap (cards) | 12–16 | 24–32 |
| Button padding | 12×20 | 12×24 (h 44–48) |
| Stack of paragraphs | 12–16 | 16–24 |

## Alignment
- Everything sits on a grid: shared left edges, consistent container. Optical alignment for icons
  and quotes.
- Left-align text by default. Center only short headings, hero text, empty states.
- Numbers right-aligned in tables.

## Cards & grids
- Same height per row (`grid` + `h-full` + `flex flex-col` with the CTA pushed down `mt-auto`).
- Same image ratio within a set (`aspect-[4/5]`, `aspect-video`…).
- Columns: 1 (< 480) → 2 (≥ 480/640) → 3 (≥ 1024) → 4 (≥ 1280) — or `auto-fill minmax(min(100%,16rem),1fr)`.
- Min card width where content still breathes: ~240px for product cards, ~280px for text cards.
- Horizontal carousels on mobile: show a peek of the next card (~85% width) so scrolling is obvious.

## Density & whitespace
- When in doubt, add space, not lines/borders. Separate with space first, then background, then a line.
- Don't fill every gap with decoration. Empty space is what makes the rest look expensive.

## Z-axis
- Max 3 elevation levels. Shadows consistent in direction and colour.
- Sticky headers ≤ 64px on mobile; never stack two sticky bars that eat > 20% of the viewport.
- Floating widgets (chat, cookie bar) must not cover CTAs or content at any width.
