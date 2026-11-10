# me.zenhalab.com

Personal portfolio. Static export (Next.js App Router, `output: "export"`), Bun, Biome. See README.md
for commands and layout, docs/design.md for visual/motion rules, docs/roadmap.md for what's next.

- `bun run check` must pass before any commit (lint + typecheck + tests + build).
- Visual changes: `bun run build && bun run start`, then `bun run screens`; review docs/screens/.
- Copy lives in `src/content/` and `src/i18n/messages/`; every string ships in EN and PT.
- The repo may be public: no private details, no secrets, nothing that hasn't happened yet.
- Motion only through `PageMotion` data attributes; everything must work with reduced motion.
- After editing a `.mmd`, run `bun run diagrams` (a test checks freshness).
- After editing experience or resume content, run `bun run resume` (one-page gate + freshness test).
