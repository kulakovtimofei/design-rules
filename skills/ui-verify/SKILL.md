---
name: ui-verify
description: Verify UI in a real browser before calling UI work done — runs automated checks at 320/375/768/1024/1440/1920px (horizontal overflow, text spilling or clipped, words broken mid-word, wrapping buttons, hanging words, tiny text, line length, contrast, tap targets, images) plus Lighthouse, then fixes what fails. Use after building or changing any page/component, when the user asks to check/audit/review layout, responsiveness, readability or Lighthouse, or before a commit/PR that touches UI.
---

# Verify the UI (and fix it)

Do this yourself; never ask the user to check widths manually.

## 1. Get a URL
Use the running dev server (or the preview tool / `npm run dev` in the background). Collect the pages you
touched — plus the home page and one dense page (catalog, dashboard, form) if the change is global (CSS,
layout, typography, components used everywhere).

## 2. Layout checks (always)
```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/check-layout.mjs" http://localhost:3000/ http://localhost:3000/<page>
```
Options: `--widths=320,375,768,1024,1440,1920` (default) · `--json` · `--max=12` per kind · `--wait=1500`.
Needs Playwright in the project; if missing: `npm i -D playwright && npx playwright install chromium`
(ask once before adding a dependency).
If the project has several locales, run the longest one too (e.g. `/de`, `/ru`).

## 3. Lighthouse (pages that changed meaningfully, and before release)
```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/lighthouse.mjs" http://localhost:3000/<page>
```
Targets (mobile): Performance ≥ 85 · Accessibility ≥ 95 · Best Practices ≥ 95 · SEO ≥ 95. Dev servers
under-report performance — judge performance on a production build (`build` + `start`) when it matters.

## 4. Fix, don't just report
Fix every **✖ error** and every **▲ warn** that is real, then re-run until clean. How to fix:
| Kind | Usual fix |
|---|---|
| page-overflow / out-of-viewport | find the widest child: fixed width, `min-w`, long word, negative margin, 100vw inside padding → `min-w-0`, `max-w-full`, `w-full`, fluid size |
| text-overflow | `min-w-0` on flex/grid child, smaller fluid font, wrap layout, `line-clamp` only if text exists elsewhere |
| word-break | remove `hyphens:auto` / `break-all` / `overflow-wrap:anywhere`; lower the `clamp()` minimum so the longest word fits |
| control-wraps | `whitespace-nowrap`; parent `flex-wrap`; shorter label; stack full-width on mobile |
| orphan | `text-wrap: balance` (`text-balance`) |
| tiny-text / small-body | raise to ≥ 12 / ≥ 16px |
| line-length / line-height | `max-w-[65ch]`; `leading-relaxed` |
| contrast | darker/lighter token, stronger scrim on photos, never lower opacity text on tinted bg |
| tap-target | padding/`min-h-11 min-w-11`, spacing ≥ 8px |
| img-alt / img-distorted | `alt` (or `alt=""` decorative), `object-cover` + aspect ratio |
| headings | exactly one `h1`, ordered levels |

Known limits — check these by eye in a screenshot (preview tool or Playwright) at 375 and 1440:
contrast on photos/gradients (script skips them), overlapping elements, floating widgets covering CTAs,
visual rhythm and alignment. Look at the screenshot; don't assume.

## 5. Report
One short block: pages × widths checked, issues found → fixed, anything intentionally left (with reason),
Lighthouse scores. If something can't be fixed without changing the user's visual direction, ask.
