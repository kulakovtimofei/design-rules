---
name: design-init
description: Set up the design system in a project — copies a preset's DESIGN.md and tokens (CSS variables, type scale, button variants) and links them from CLAUDE.md. Use when the user asks to add, install or initialise the design rules / design system in a project, or when design-system finds no DESIGN.md.
---

# Initialise the design system in this project

Presets live in `${CLAUDE_PLUGIN_ROOT}/presets/`. Default: `nordic-water`.

1. **Inspect the project.** Framework (Next.js, Vite…), Tailwind v3 or v4, where global CSS lives,
   whether a shared `Button` exists (shadcn `components/ui/button.tsx`), which fonts load and how.
2. **Ask only what you cannot infer:** which preset (if more than one), and whether to keep the project's
   existing brand colours (then copy the structure of the preset but put their colours into the tokens).
3. **Write files** (never overwrite without showing a diff first):
   - `DESIGN.md` at the root ← `presets/<name>/DESIGN.md`, with the project name filled in.
   - Tokens + utilities ← `presets/<name>/tokens.css`. Tailwind v4: append to the global CSS
     (it contains `@theme inline`). Tailwind v3: put variables in global CSS and map colours/radii in
     `tailwind.config`, utilities in `@layer components`.
   - Grain texture ← `presets/<name>/grain.svg` → `public/textures/grain.svg` (if the preset uses it).
   - Button ← apply `presets/<name>/button.md` variants to the existing shared Button, or create one.
   - Fonts: load the preset fonts the framework's way (`next/font` with latin, latin-ext, cyrillic subsets).
4. **Link it from CLAUDE.md** (create if missing):
   ```md
   ## Design system
   Source of truth: DESIGN.md. Before any UI work use the design-system skill (design-rules plugin).
   ```
5. **Verify:** build / typecheck, then render one page and confirm fonts, colours and buttons applied.
6. Report what was added and what the user should look at.
