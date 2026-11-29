# ME-DESIGN Frontend Design & UI Engineering Instructions (`AGENTS.md`)

Use these rules for any UI, website, component, or design-system work in this repository when ME-DESIGN is installed.

## 1. Active Knowledge Retrieval (Load Before Coding)
- Run `npx medesign search "<domain or style>" --json` (or `npx medesign refs [topic]`) to pull matching archetypes, presets (`apple`, `tesla`, `metha`), brand layout pairings, and the exact `references/*.md` modules to read.
- Fallback without Node CLI: consult `SKILL.md` and `references/design-routing.md`.

## 2. Non-Negotiable Hard Invariants (MD001-MD005)
- **Keyboard Focus:** Provide a physical `:focus-visible` outline plus `@media (forced-colors: active)` high-contrast fallback.
- **Reduced Motion:** Wrap animations/transitions with `@media (prefers-reduced-motion: reduce)`.
- **Touch Hit-Targets:** Maintain `>= 44px` outer hit-targets; never crush clickable elements with raw `scale(0.90-0.95)`.
- **Interactive & Data States:** Implement default, hover, active, focus-visible, loading skeleton, actionable empty, recovery error, disabled, and truncation (`min-width: 0`).

## 3. Visual Craft, Stack & Typography
- Prefer existing project components and native controls before external registries (`references/components.md`, `references/ui-styling-shadcn.md`).
- Use `min-height: 100dvh` (not raw `100vh`), closed spacing scales, safe concentric radii, and perceptual OKLCH/OKLab interpolation (`references/modern-craft-invariants.md`).
- For Thai-Latin interfaces (`references/typography-thai-latin.md`): put Latin fonts before Thai, keep `letter-spacing: 0` on Thai text, and set `line-height >= 1.7` on Thai prose.
- Eliminate AI clichés (`references/ai-tells.md`): avoid decorative em-dashes (`—`), uniform 3-card rows, and div-based fake product screenshots.

## 4. Verification
- Run `npx medesign lint <file>` (and preview repairs with `npx medesign polish <file> --diff` or browser checks with `npx medesign audit <file>`).
- Report only checks actually executed along with any environment limitations.
