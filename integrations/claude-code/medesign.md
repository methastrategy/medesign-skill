---
name: medesign
description: "Design, build, improve, or review frontend UI/UX for websites and apps. Use when creating or refining pages, components, dashboards, and design systems for usability, visual craft, responsive layout, and a11y."
---

# ME-DESIGN for Claude Code (v1.8.0)

When designing, auditing, or implementing frontend UI:

1. **Pull Knowledge Before Coding:**
   - Run `npx medesign search "<domain or brand>" --json` (or `npx medesign refs [topic]`) to pull matching archetypes, brand layout pairings, presets (`apple`, `tesla`, `metha`), and exact `references/*.md` files.
   - Without CLI access, consult `references/design-routing.md` and `SKILL.md`.
2. **Enforce Hard Invariants (MD001-MD005):**
   - Visible `:focus-visible` outline and `@media (forced-colors: active)` contrast support.
   - Reduced-motion gate (`@media (prefers-reduced-motion: reduce)`) whenever animations/transitions exist.
   - Isolated `>= 44px` touch hit-target area (never apply raw `scale(0.90-0.95)` directly to the clickable container).
   - Interactive state contract on all buttons and controls (`hover`, `active`, `focus-visible`, plus `loading`, `empty`, `error`, `disabled`, `overflow`).
3. **Apply Optical Craft & Advisory Polish:**
   - Use perceptual OKLCH / OKLab color interpolation (`color-mix(in oklch, ...)`), safe concentric radii `max(0px, r_outer - border - pad)`, closed 8pt spacing scale, and dynamic viewport units (`100dvh`).
   - Follow `references/typography-thai-latin.md` for bilingual UI (Latin-first font stacks, Thai `letter-spacing: 0`, `line-height >= 1.7`) and `references/ai-tells.md` (zero em-dash `—` in copy, zero generic 3-equal-card clichés).
4. **Reuse & Verify:**
   - Start with existing project components and native controls; when adopting external code (SwiftPieces, shadcn/ui, 21st.dev), inspect source, license, dependencies, and states (`references/components.md`).
   - Verify with `npx medesign lint <file>` (and preview auto-fixes with `npx medesign polish <file> --diff`) before finishing.
