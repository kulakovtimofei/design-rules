# Responsive & adaptive

## Widths you must hold
320 (small Android, zoomed iPhone) · 375/390 (iPhone) · 768 (tablet portrait) · 1024 (tablet landscape,
small laptop) · 1440 (laptop) · 1920 (desktop). Also check landscape phones (~ 740×360) for heroes/modals.

## Principles
- Mobile-first CSS; add complexity upward.
- Content decides breakpoints: widen until it looks wrong, add a breakpoint there.
- Fluid between breakpoints: `clamp()` for type and section spacing, `%`/`fr`/`min()` for widths.
- No fixed `width`/`height` on anything that contains text. Use `min-h`, `max-w`, `aspect-ratio`.
- Full-height heroes: `min-h-[100svh]` (not `100vh` — mobile URL bar), and content must still fit at
  360×640 without overlap.

## Adapting components (not just shrinking them)
| Desktop | Mobile |
|---|---|
| Multi-column grid | 1–2 columns, or horizontal scroll with snap + peek |
| Side-by-side image + text | Stacked, image first (unless text is the point) |
| Horizontal nav | Drawer/sheet; primary action stays visible |
| Data table | Cards per row, or sticky first column with scroll |
| Hover reveal (quick view, actions) | Always visible or tap target |
| Mega menu | Accordion |
| Long filter bar | Bottom sheet with "Apply" |
| Two CTAs inline | Stacked, full width, primary first |

- Change the layout when content gets cramped; don't let cards become 120px-wide slivers.
- Hide only decoration on mobile, never information or actions.

## Images
- `aspect-ratio` everywhere → no layout shift. Different crops per breakpoint if the subject gets lost
  (`object-position` or `<picture>`).
- `sizes` matches the real rendered width; don't ship 3840px images to phones.

## Inputs & keyboards
- Inputs ≥ 16px font (prevents iOS zoom), correct `type`/`inputmode`/`autocomplete`.
- Bottom-fixed CTAs must account for safe areas: `pb-[env(safe-area-inset-bottom)]`.

## Performance is part of responsive
- LCP image prioritised (`priority`/`fetchpriority="high"`), everything below lazy.
- Heavy stuff (3D, video, maps) lazy-loaded, paused off-screen, skipped on small/slow devices.
- Lighthouse mobile targets: Performance ≥ 85, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95,
  CLS < 0.1, LCP < 2.5s.
