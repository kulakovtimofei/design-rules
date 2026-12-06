# design-rules

**You design the look. Claude handles the craft.**

A Claude Code plugin that gives Claude the instincts of a senior product designer — and makes it *prove*
the result in a real browser. You decide palette, fonts, mood and imagery. The plugin makes sure every
screen is readable, balanced and intact at every width, without you having to point out broken words,
spilled text or cramped mobile cards ever again.

## What it takes care of

| Area | What Claude does automatically |
|---|---|
| **Text** | No words broken mid-word, no hanging single words in headings, buttons and labels never wrap, no text spilling out of its box |
| **Readability** | Body ≥ 16px, nothing < 12px, 45–75 characters per line, proper line-height, WCAG AA contrast (incl. text on photos) |
| **Spacing** | One 4/8-based scale, proximity (related close, groups apart), consistent section rhythm |
| **Responsive** | Mobile-first, fluid type with `clamp()`, no overflow at 320px, cards and grids that reflow 1 → 2 → 3 → 4, components that adapt (tables → cards, nav → drawer) |
| **Interaction** | Touch targets ≥ 44px, every state (hover, focus, disabled, loading, empty, error), reduced-motion support |
| **Proof** | Opens your pages at 320 / 375 / 768 / 1024 / 1440 / 1920px, measures everything above, runs Lighthouse, fixes what fails |

## How it works

```
┌──────────────────────┐   when Claude touches UI    ┌──────────────────────────┐
│  ui-fundamentals     │ ──────────────────────────▶ │  rules + references      │
│  (skill, automatic)  │                             │  text · type · spacing · │
└──────────────────────┘                             │  responsive · states/a11y│
           │ after editing UI files                  └──────────────────────────┘
           ▼
┌──────────────────────┐                             ┌──────────────────────────┐
│  reminder hook       │ ──────────────────────────▶ │  ui-verify (skill)       │
│  (PostToolUse)       │                             │  check-layout.mjs × 6    │
└──────────────────────┘                             │  widths + Lighthouse     │
                                                     │  → fix → re-run → report │
                                                     └──────────────────────────┘
```

- **`ui-fundamentals`** — loads automatically before any UI work: ten non-negotiables plus detailed
  references (`text`, `typography`, `spacing-layout`, `responsive`, `states-a11y`).
- **`ui-verify`** — runs the browser checks and Lighthouse, then fixes and re-runs until clean.
  Also callable directly: `/design-rules:ui-verify`.
- **Hook** — after Claude edits a `.tsx/.jsx/.vue/.svelte/.css/…` file it reminds itself (at most every
  15 min) to follow the rules and verify before saying "done".
- **Your brand stays yours** — if the project has a `DESIGN.md` (palette, fonts, components), Claude keeps
  that look and solves fundamentals structurally instead of changing your visual direction.

### What `check-layout.mjs` detects
`page-overflow` · `out-of-viewport` · `text-overflow` (spilled / clipped) · `word-break` (word split
across lines) · `control-wraps` (button/badge/nav label on 2 lines) · `orphan` (single word on a heading's
last line) · `tiny-text` · `small-body` · `line-length` · `line-height` · `contrast` · `tap-target` ·
`img-alt` · `img-distorted` · `headings`. Exit code 1 on any error-level issue, so it also works in CI.

```bash
node scripts/check-layout.mjs http://localhost:3000/ http://localhost:3000/pricing
node scripts/check-layout.mjs https://staging.example.com --widths=320,390,1440 --json
node scripts/lighthouse.mjs http://localhost:3000/ --mobile-only
```

## Install

```
/plugin marketplace add kulakovtimofei/design-rules
/plugin install design-rules@design-rules
```

Local copy: `/plugin marketplace add C:/path/to/design-rules` and then the same install line.

Turn it on for everyone working in a repo — `.claude/settings.json`:

```json
{
  "extraKnownMarketplaces": {
    "design-rules": { "source": { "source": "github", "repo": "kulakovtimofei/design-rules" } }
  },
  "enabledPlugins": { "design-rules@design-rules": true }
}
```

### Project requirements
- **Playwright** for the browser checks: `npm i -D playwright`. If its Chromium isn't downloaded, the
  script falls back to your installed Chrome or Edge.
- **Chrome** for Lighthouse (run through `npx lighthouse`, fetched on first use).
- Optional: a `DESIGN.md` describing your visual system. Add one line to `CLAUDE.md` so it's always read:
  ```md
  ## Design
  Visual system: DESIGN.md. UI fundamentals and verification: design-rules plugin (ui-fundamentals, ui-verify).
  ```

## Repository layout
```
.claude-plugin/   plugin.json, marketplace.json
skills/
  ui-fundamentals/  SKILL.md + references/{text,typography,spacing-layout,responsive,states-a11y}.md
  ui-verify/        SKILL.md
scripts/          check-layout.mjs, lighthouse.mjs
hooks/            hooks.json, ui-reminder.mjs
```

## License
MIT
