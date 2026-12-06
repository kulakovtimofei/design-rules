# design-rules

**One design system, enforced everywhere — by Claude.**

A Claude Code plugin that turns your design rules into something Claude actually follows. Without it,
every new screen drifts: a button gets `px-7` here, a heading gets `text-5xl` there, a colour gets
hard-coded "just once". After ten features the product looks like ten products.

`design-rules` fixes the source of truth in one file — `DESIGN.md` — and gives Claude three skills:

| Skill | What it does | When it runs |
|---|---|---|
| `design-system` | Loads `DESIGN.md` and the hard rules (tokens only, one primary button per block, type scale, section rhythm, accent discipline, motion, a11y) before any UI work | Automatically, whenever Claude touches UI |
| `design-init` | Installs a preset into a project: `DESIGN.md`, CSS tokens + utilities, button variants, fonts, link in `CLAUDE.md` | `/design-rules:design-init` |
| `design-audit` | Scans code for raw colours, ad-hoc sizes, fake buttons, missing reduced-motion, a11y gaps; reports by severity and fixes on request | `/design-rules:design-audit` |

## The idea

```
plugin (rules: HOW to apply a design system)  +  project DESIGN.md (WHAT the system is)
                         ↓
         Claude builds every screen from the same tokens, scale and components
```

The plugin is generic; the look lives in presets. A preset is a folder with:

- `DESIGN.md` — human-readable spec: fonts, type scale, colours, buttons, layout, effects, voice
- `tokens.css` — the same spec as code (CSS variables, Tailwind v4 `@theme`, utility classes)
- `button.md` — variants for the shared `<Button>`
- assets (e.g. `grain.svg`)

### Included preset: Nordic Water
Built for NORDKANTE (outdoor & fishing store). Deep-water darks, a bright aqua accent (#2EE6C5),
foam-white light sections, Roboto Slab headings, Manrope UI, JetBrains Mono labels, pill buttons,
16px cards, film grain on dark sections.

## Install

In Claude Code:

```
/plugin marketplace add kulakovtimofei/design-rules
/plugin install design-rules@design-rules
```

Local copy (before it is on GitHub):

```
/plugin marketplace add C:/path/to/design-rules
/plugin install design-rules@design-rules
```

To have it on for everyone in a repo, add to the project's `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "design-rules": { "source": { "source": "github", "repo": "kulakovtimofei/design-rules" } }
  },
  "enabledPlugins": { "design-rules@design-rules": true }
}
```

## Use in a project

1. `/design-rules:design-init` — Claude inspects the stack, writes `DESIGN.md`, tokens and button
   variants, and adds this to `CLAUDE.md`:
   ```md
   ## Design system
   Source of truth: DESIGN.md. Before any UI work use the design-system skill (design-rules plugin).
   ```
2. Build as usual. Claude loads the rules on its own whenever it touches UI.
3. `/design-rules:design-audit` from time to time, or after a big feature.

Change the look → edit the project's `DESIGN.md` (and tokens). The rules stay the same.

## Make your own preset

Copy `presets/nordic-water` to `presets/<your-name>`, change colours, fonts and voice, keep the class
names (`heading-*`, `eyebrow`, `chip`, `theme-foam`) so the skills keep working.

## Requirements
Works best with Tailwind v4 + shadcn/ui (React / Next.js). The rules themselves are framework-agnostic;
`design-init` adapts tokens to Tailwind v3 or plain CSS.

## License
MIT
