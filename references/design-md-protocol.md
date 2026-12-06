# Project `DESIGN.md` Persistence Protocol

To keep visual taste consistent across sessions without repeating brand decisions:

## 1. Reading `DESIGN.md`
- Always check the target repository root (or `.agents/DESIGN.md`) before proposing A/B directions or editing shared tokens.
- When `DESIGN.md` exists, treat its palette tokens, typography pairing, spacing density, and banned patterns as authoritative project constraints.

## 2. Creating or Updating `DESIGN.md`
When a project has no `DESIGN.md` and the user locks a Direction (A/B) or establishes a new design system, offer to write a concise `DESIGN.md` (`<= 60` lines) capturing:
1. **Aesthetic Thesis & Brand Tone** (3–5 concrete adjectives, what it is *not*)
2. **Color & Surface Tokens** (light/dark background, surface steps, primary ink, muted ink, accent, semantic status)
3. **Typography Tokens** (`--font-display`, `--font-body`, `--font-mono`, Thai–Latin pairing & scale)
4. **Layout & Motion Rules** (grid/container measure, border/radius discipline, easing curve)
5. **Project-Specific Banned Slop** (patterns explicitly rejected for this product)
