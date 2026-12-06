---
name: design-audit
description: Audit UI code against the project's DESIGN.md — finds hard-coded colours, ad-hoc font sizes, rogue buttons, broken spacing, accent overuse, missing reduced-motion and a11y gaps, then reports or fixes them. Use when the user asks to check, review or clean up design consistency, or after a large UI change.
---

# Design audit

Scope: the paths the user gave, else `app/ components/ src/` (skip `node_modules`, generated files, admin
if DESIGN.md says admin is separate). Load DESIGN.md first (see design-system skill).

## 1. Mechanical scan (grep, report file:line)
| Check | Pattern (ripgrep) |
|---|---|
| Raw colours in components | `#[0-9a-fA-F]{3,8}\b`, `rgb\(`, `bg-\[#`, `text-\[#` (ignore token files, SVG art) |
| Ad-hoc heading sizes | `<h[1-3][^>]*className="[^"]*text-(4xl|5xl|6xl|7xl|8xl)` |
| Arbitrary sizes / radii | `text-\[\d`, `rounded-\[(?!16px|999px)` |
| Fake buttons | `<a[^>]*className="[^"]*(rounded-full|px-6)[^"]*bg-` , `<div[^>]*onClick` |
| Fixed text widths | `w-\[\d+px\]` on text elements |
| Motion without opt-out | `animate-` / `@keyframes` / motion `animate(` in files with no `prefers-reduced-motion` / `useReducedMotion` |
| Images without alt | `<(img|Image)(?![^>]*alt=)` |
| Hard-coded strings (if i18n) | JSX text nodes with letters outside `t(...)` |

## 2. Visual pass (if a dev server / preview is available)
Render key pages at 375 / 768 / 1440. Check: same-colour sections touching, more than one primary button
per block, accent covering >10% of the screen, headings below 28px in the display font, card heights in a
row, text overflow in the longest locale.

## 3. Report
Group by severity: **breaks the system** (raw colour, rogue button, wrong type) → **drift** (spacing,
radius, effects) → **polish**. Each item: file:line, rule from DESIGN.md, one-line fix.
Fix automatically only if the user asked to fix; otherwise ask once which groups to fix.
