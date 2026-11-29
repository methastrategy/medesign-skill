# ME-DESIGN v1.8.0 Rules (Windsurf)

Apply these standards whenever building, styling, or auditing frontend interfaces:

1. **Retrieve Domain Knowledge First:** Run `npx medesign search "<domain or brand>" --json` or consult `references/design-routing.md` and `SKILL.md` before writing UI code.
2. **Hard Invariants (MD001-MD005):** Ensure `:focus-visible` physical outlines (`forced-colors: active` compatible), `@media (prefers-reduced-motion: reduce)`, isolated `>= 44px` touch targets, and complete hover/active/loading/empty/error states.
3. **Optical & Bilingual Craft:** Use closed 8pt spacing, concentric radii, OKLCH color interpolation, `100dvh` viewports, compositor-only animations (`transform`, `opacity`), and Thai-Latin calibration (Latin-first fonts, `letter-spacing: 0`, `line-height >= 1.7` on Thai prose).
4. **Anti-Slop & Component Reuse:** Reuse project components first (`references/components.md`, `references/ui-styling-shadcn.md`), avoid decorative em-dashes and uniform 3-card grids (`references/ai-tells.md`).
5. **Deterministic QA:** Verify deliverables with `npx medesign lint <file>` and preview safe repairs with `npx medesign polish <file> --diff`.
