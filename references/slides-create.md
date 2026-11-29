# Slides Creation Workflow

Use ME-DESIGN's built-in slide modules to build persuasive, responsive HTML presentations without external slide plugins:

1. `references/slides.md` — Core rules, typography, Chart.js integration, and viewport containment (`100dvh`).
2. `references/slides-html-template.md` — Self-contained HTML/CSS/JS presentation boilerplate.
3. `references/slides-layout-patterns.md` — Bento, split, timeline, comparison, and metric slide layouts.
4. `references/slides-copywriting-formulas.md` — High-impact headline and storytelling structures.
5. `references/slides-strategies.md` — Deck pacing, narrative arc, and visual diversity rules.

If `presets/<name>/design-tokens.css` or a project `DESIGN.md` exists, bind the slide deck CSS variables directly to those tokens and verify with `npx medesign lint <slide-file.html>`.
