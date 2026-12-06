# Stack Alignment, Components & Accessibility

## 1. Inspect Project Stack First
Before introducing or modifying UI components:
- Read `package.json`, lockfile, `tailwind.config.*` / CSS token files, and existing component exports.
- Distinguish **Base UI** (`@base-ui/react`) from **Radix UI** (`@radix-ui/*`) by inspecting actual imports — never mix their prop APIs (`render` vs `asChild`).
- Reuse existing project primitives, buttons, form controls, and CSS custom properties before inventing one-off wrappers.
- Preserve existing form bindings, routes, validation contracts, and state stores unless the task explicitly asks to change them.

## 2. Hard Accessibility & Interaction Invariants
- **Focus Visibility (`MD001`):** Never write `outline: none` or `outline: 0` without a visible `:focus-visible` ring (`>= 2px` offset ring or high-contrast border).
- **High Contrast Mode (`MD005`):** Ensure `@media (forced-colors: active)` preserves visible focus indicators (`outline` using system color, not `box-shadow` alone).
- **Touch Targets (`MD312`):** Interactive buttons, links, icon triggers, and form controls must provide `>= 44×44px` hit area (and never hardcode `< 36px` height/width without hit-target expansion).
- **Heading & Landmark Semantics (`MD311`):** One logical `<h1>` per page, sequential `h1 → h2 → h3` (never skip levels), semantic `<main>`, `<nav>`, `<button>` (never clickable `<div>` without keyboard/role support).
