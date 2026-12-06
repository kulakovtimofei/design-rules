# {{PROJECT}} — design system (preset: Nordic Water)

One source of truth for how the product looks. Tokens live in the global CSS (`tokens.css`),
fonts in the root layout, buttons in `components/ui/button.tsx`.

## Fonts
| Role | Font | Where |
|---|---|---|
| Big headings | **Roboto Slab 900**, sentence case, tight tracking | `heading-xl/lg/md`, `.text-display` (hero) |
| Small headings, UI, body | **Manrope** 400–800 | `heading-sm`, body text, buttons |
| Labels, prices, SKUs | **JetBrains Mono** | `eyebrow`, prices, order numbers |

Load latin, latin-ext and cyrillic subsets.

## Type scale (use the class, never an ad-hoc size)
| Class | Use | Look |
|---|---|---|
| `.text-display` + own size | Hero H1 only | Slab 900 |
| `.heading-xl` | Landing statements, big numbers | Slab 900, clamp 2.5–5.5rem |
| `.heading-lg` | Section titles (SectionHeading), category hero | Slab 900, clamp 2–3.75rem |
| `.heading-md` | Page titles (cart, account, legal, product name) | Slab 900, clamp 1.75–2.5rem |
| `.heading-sm` | Card / block / step titles, nav items | Manrope 800 CAPS, 1.125rem, +0.04em |
| `.eyebrow` | Small label above a heading | Mono 0.75rem CAPS, +0.25em |
| `.chip` | Tags, filter pills, quick replies | Pill, 1px current-colour border |

Slab only from ~28px up; anything smaller is Manrope caps — slab gets muddy small.
On light sections big headings are `tide-600`, never flat black.

## Colour
| Token | Hex | Use |
|---|---|---|
| `abyss-950` | #061619 | Main dark background |
| `deep-800` | #0C2A30 | Raised dark surfaces, cards on dark |
| `tide-600` | #145A5E | Secondary surfaces, headings on light |
| `aqua-400` | #2EE6C5 | **Accent**: primary CTA, links, focus, prices on dark |
| `aqua-200` | #B9ECE6 | Hover / secondary accent (not a section background) |
| `foam-50` | #EEF6F4 | Light sections, text on dark |
| `pebble-400` | #94A8A6 | Muted text |
| `buoy-500` | #FF6B4A | Sale, low stock, alerts **only** |

Semantic: `bg-primary` = aqua on dark with dark text. Wrap light sections in `.theme-foam`: tokens invert
(primary becomes abyss with aqua text). Sale prices use `text-sale`.

## Buttons (`<Button>`)
| Variant | Use |
|---|---|
| `default` | One primary action per block (add to cart, checkout, hero CTA) |
| `ghost` | Secondary action next to a primary one |
| `outline` | Tertiary / on light sections |
| `link` | Inline text action |

Sizes: `sm` (h-9) · `default` (h-11) · `lg` (h-13, hero/product) · `icon` (size-10).
All buttons are pills. Round icon buttons (wishlist, quick view, send) are `rounded-full size-9/10`.

## Layout & spacing
- 4px grid. Cards radius 16px, pills 999px.
- Section padding `py-16 md:py-24`, container `max-w-[1440px] px-4 md:px-10`.
- Alternate dark (`abyss`/`deep`) and light (`.theme-foam` / `foam-50`) sections; never two equal backgrounds in a row.
- Section header = `eyebrow` → `heading-lg` → optional one-line subtitle in muted text.

## Effects & motion
- Film grain (`.grain`) on dark sections only, and not on every one.
- Photo backgrounds sit under a dark gradient so text keeps ≥ 4.5:1 contrast.
- Reveal: fade + 28px rise, stagger ≤ 80ms, ≤ 700ms. Disabled under `prefers-reduced-motion`.
- 3D is client-only, lazy, paused off-screen.

## Voice
Concrete, calm, outdoors-literate. Numbers and places beat slogans.
