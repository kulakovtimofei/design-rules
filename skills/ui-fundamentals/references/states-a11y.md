# States, interaction & accessibility

## Every interactive element has
default · hover (pointer devices only: `@media (hover:hover)`) · focus-visible (2px ring, offset 2,
≥ 3:1 contrast) · active/pressed · disabled (not just opacity — also `aria-disabled`/`disabled`, cursor)
· loading (keep width, show spinner, block double submit).

## Every data view has
loading (skeleton with the real layout's dimensions) · empty (what it is + what to do next) · error
(what happened + how to fix, in human words) · partial/long (100 items, 80-char names, missing image).

## Touch & pointer
- Targets ≥ 44×44 (WCAG minimum 24×24), spacing ≥ 8px. Enlarge hit area with padding, not the icon.
- Primary actions in thumb reach on mobile (bottom half).
- No hover-only menus, tooltips or actions on touch.

## Forms
- Visible label above every field (placeholder is not a label). Helper text below.
- Errors inline, next to the field, in text + colour + icon; summary on submit for long forms.
- Validate on blur, not on every keystroke. Keep user input on error.
- Group related fields; one column on mobile. Mark optional fields, not required ones (if most are required).
- Buttons say what happens: "Place order", not "Submit".

## Feedback & motion
- Respond within 100ms (state change), show progress after ~400ms, explain after ~4s.
- Motion 150–300ms for UI, ≤ 600ms for entrances; ease-out in, ease-in out.
- `prefers-reduced-motion`: disable parallax, auto-play, large movement; keep opacity fades.
- No auto-advancing carousels without pause; never auto-play sound.

## Accessibility baseline (WCAG 2.2 AA)
- Semantic HTML first: `button` for actions, `a` for navigation, lists for lists, landmarks
  (`header/nav/main/footer`), one `h1`, ordered headings.
- Keyboard: everything reachable and operable, logical tab order, no traps, visible focus, skip link.
- Names: icon buttons have `aria-label`; images have `alt`; form fields have labels.
- Colour is never the only signal (sale price = colour + strikethrough; error = colour + icon + text).
- Dialogs trap focus and return it; `Esc` closes.
- `lang` attribute set per locale; zoom to 200% doesn't break layout; content reflows at 320 CSS px.
