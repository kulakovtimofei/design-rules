# Text that never breaks badly

Broken words, hanging single words and spilled labels are the fastest way to make a product look
amateur. Treat them as bugs, not polish.

## Mid-word breaks (the worst one)
Caused by: `hyphens: auto`, `word-break: break-all`, `overflow-wrap: anywhere/break-word` on long words
in narrow boxes, or a font size too large for the column.

- `hyphens: auto` — never on headings, buttons, nav, badges, card titles, table headers. Acceptable only
  in long justified body text, and even there prefer `hyphens: manual`.
- `word-break: break-all` — never on prose.
- `overflow-wrap: anywhere` — only on user content that may contain URLs, hashes, emails, IDs.
- A heading word that does not fit at 320px means the heading is too big. Fix with
  `clamp(min, preferred, max)` where *min* lets the longest word (in the longest locale) fit:
  rough rule — longest word chars × 0.6 × font-size ≤ column width.
- German compounds (e.g. "Angelausrüstung", "Versandkostenfrei") and Russian long words
  ("достопримечательности") are the test cases. Check them, not English.

## Hanging words & ragged edges
- Headings, card titles, CTAs copy, hero text: `text-wrap: balance` (Tailwind `text-balance`).
- Paragraphs: `text-wrap: pretty` (`text-pretty`) — avoids a lone word on the last line.
- Short two-word labels that must stay together: `&nbsp;` or `whitespace-nowrap` on the pair
  (e.g. "100 €", "2 min", "Mo–Fr").
- Don't center long paragraphs (> 3 lines). Center only headings and short text.

## Things that must stay on one line
Buttons, badges, chips, prices, nav items, tab labels, table numbers, form labels.
- Give them `whitespace-nowrap` and make sure the **container** can wrap them as whole units
  (`flex flex-wrap gap-*`), or switch the layout at a breakpoint.
- A button label that doesn't fit = shorten the copy or stack the buttons full-width on mobile
  (`w-full sm:w-auto`). Never let it wrap to two lines inside a pill.

## Truncation
- Truncate only where the full text is available elsewhere (tooltip, detail page) and the meaning
  survives: `truncate` (1 line) or `line-clamp-2` for card titles. Never truncate prices, CTAs, errors.
- Reserve height for clamped titles so cards stay aligned (`min-h-[2lh]` with `line-clamp-2`).

## Overflow inside flex/grid
- Flex/grid children default to `min-width: auto` → long text pushes the layout wider than the screen.
  Every text-holding child: `min-w-0` (and `flex-1` where it should take remaining space).
- Icons next to text: `shrink-0` on the icon.

## Localisation
- Budget +40% width for DE/RU, +20% for FR/ES. Never size a text container to the English string.
- Numbers, dates, prices via `Intl`, not concatenation.
