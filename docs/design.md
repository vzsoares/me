# Design

How me.zenhalab.com looks and moves, and why. Visual and motion inspiration came from
[zuji studio](https://www.zujistudio.com/), studied with headless Playwright at 1280px and 390px on
2026-11-09. We took ideas from it, not assets, copy, logo or layouts.

## What the reference does

| Area | Observed |
| --- | --- |
| Stack | Webflow, GSAP 3.15 (SplitText, ScrambleText, ScrollTrigger, Flip, CustomEase), Lenis smooth scroll, Barba page transitions |
| Preloader | A black screen; the logo marks draw in piece by piece, then mono labels decode letter by letter |
| Type | Neo-grotesk display at 64–80px, weight 400, tracking about −0.03em; small uppercase mono labels (11–12px) for all metadata |
| Layout | A left meta column of about a third of the width; content starts at the one-third line. Work cards sit in a staggered three-column grid with vertical offsets |
| Images | Covers reveal as a pixel mosaic that resolves on scroll |
| HUD | A fixed bottom bar: mark, nav, a live clock with time zone, contact. Corner registration marks frame the hero |
| Hover | A `+` appears on the card corner; a custom cursor follows the pointer |
| Ending | The page inverts to a light ground with a chamfered dark panel holding the sign-off |

## What we borrowed, and what it means here

A cloud architect's portfolio should read like a well-run system: calm, precise, instrumented. Each
idea we kept has a job in that story.

| Idea | Our version | Why it fits |
| --- | --- | --- |
| Preloader | A short `terraform apply` boot log: command decodes, two `+` lines, a 000→100 counter, then the panel lifts. Once per session, about 1.8s | The site "provisions" itself. It plays on the first visit only, never under reduced motion, and a CSS fallback hides it at 4s if scripts fail |
| Mono labels and scramble | Geist Mono labels decode (ScrambleText) when they scroll in | Reads as telemetry, not decoration. Mono width keeps layout fixed while characters change |
| Line reveals | SplitText masked lines on section titles and the hero name | Big type is the only "image" on most pages, so it carries the motion |
| Pixel mosaic | Project and article covers are generated SVG "racks" of cells; lit cells mark a band of provisioned capacity and reveal in random order | No stock imagery. Same seed gives the same picture in every build, with zero layout shift |
| Registration marks | `.frame` corner marks on the hero, code blocks, diagrams and cards | Borrowed from crop marks, read as region and VPC boundaries in an architecture diagram |
| HUD bar | Fixed bottom bar: `vz` mark, Work / Articles / About, live clock for Belo Horizonte (UTC−3), EN/PT | Shows where I am and when; the language switch is always one tap away |
| Hover `+` and cursor | `+` on project cards; a crosshair cursor with a mono label (`Read the docs`, `Copy`, `PDF`) | Labels say what a click will do. Fine pointers only, never with reduced motion |
| Light inversion | The footer flips to ZenhaLab warm paper with a notched ink panel | A clear "end of document", and it ties the site to the ZenhaLab brand |
| Page transitions | A panel wipe on client navigations (not on first load) | Keeps navigation feeling continuous without Barba; App Router + one GSAP tween |
| Scroll-driven work section | Cards drift at different speeds, cover cells light up with scroll position, and a sticky `provisioning 000→100%` bar tracks progress through the list | Ties the "provisioned capacity" cover idea to the reader's own progress; scrubbed, so scrolling back reverses it |
| Smooth scroll | Not taken: native scrolling | Wheel and trackpad keep the speed the visitor set in their OS |

What we did **not** take: their logo, wordmark, brackets, barcodes, copy, project grid proportions,
or the light/lavender palette.

## Identity

- **Palette:** ink `#0b0b0c` ground, warm off-white `#eceae4` text, ZenhaLab lobo-guará orange
  `#e67629` as the only accent, warm paper `#ece6da` for the footer. Sand and steel tint the
  secondary covers. Text tokens are ≥4.5:1 on ink (`fg-subtle` is about 5:1).
- **Type:** Geist for text and display, Geist Mono for labels and code, Geist Pixel Square for
  numbers and the `vz` mark (a nod to the pixel covers). All self-hosted through `next/font`.
- **Grid:** 4 columns on mobile, 12 on desktop. Columns 1–3 hold meta labels; content starts at
  column 4, the one-third line.
- **Diagrams:** mermaid sources rendered to static SVG at author time with the same palette and
  Geist Mono (`bun run diagrams`). Pages ship no mermaid runtime, and every diagram shows its
  source on demand.

## Motion rules

1. `prefers-reduced-motion: reduce` turns off everything: no preloader, reveals, scramble,
   wipe, cursor or scroll cue. Content renders in its final state.
2. Hidden start states exist only when motion is allowed (`html.motion-ok`, set before paint). If
   JS never runs, a CSS fallback reveals content at 3.5s.
3. Only `transform` and `opacity` animate. Measured CLS is ≤0.011 on every page (target <0.05).
4. Every page is fully server-rendered (static export). No client-only spinners.
5. Three.js is used once: an original edge-line hologram of a lobo-guará head (ZenhaLab's animal)
   on the right of the desktop hero (≥1280px). Hand-placed convex hulls (cranium, muzzle and two
   ears, proportioned from species accounts: slender muzzle, ears about three-fifths of the head
   length and broad at the base) give a few bold orange creases (stub edges are pruned, and a
   depth-only pass hides the buried ones), faint back edges show through,
   off-white strokes mark the eyes, jaw, nose, throat bib, inner ears and a short nape mane, and the faces are barely tinted. There are
   no lights, glow or particles: motion comes from the lines, which assemble bottom-up, spin slowly
   and glitch briefly (sideways jolt plus an off-white split copy) every few seconds, or on click.
   It loads after the load event, a painted frame, the preloader and an idle callback; shaders
   compile with `compileAsync`; smaller screens never download it; it stops rendering off screen
   or in a hidden tab; under reduced motion it draws one still frame and ignores clicks.