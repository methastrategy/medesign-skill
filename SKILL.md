---
name: medesign-skill
description: "Design, build, refine, or audit frontend UI/UX with strict Anti-AI-Slop engineering craft, Thai-Latin typography, responsive layout, and deterministic linting."
---

# medesign-skill v2.1 — Anti-AI-Slop Frontend Craft

Build and refine websites and applications with intentional visual direction, optical craft, and mechanical verification — zero generic AI templates.

Before acting identify the route, user task, shared components, theme source and state owner from evidence. Mark missing context. Use [task prompts](references/prompts.md) on demand. Preserve public contracts, brand, tracking and unrelated behavior. Treat audit as zero writes, including reports and snapshots.

For each finding give location, trigger, impact, smallest fix and retest. Separate predicted issues from rendered observations. For narrow fixes check both container and child constraints. Put `min-width: 0` on flex/grid containers wrapping horizontally scrollable tables, keep wide tables inside `overflow-x: auto` wrappers, and enforce `min-height: 44px` on mobile filter toggles and interactive controls so `320/390/768/1440px` have zero page overflow. Preserve desktop sizing. For new flows reuse actual tokens and controls. Carry user input safely through pending, empty, success and retry, avoid duplicate submissions, reset owned pending UI on failed navigation and persisted pageshow, preserve existing validation constraints and announce changes. Use safe text binding. Specify keyboard, focus, Thai/English mixed text and zoom checks. Report checks actually run separately from planned checks.

## 1. Zero-Flag Chat Auto-Detect

Users invoke `/medesign-skill <request>` in natural Thai or English. Infer the route automatically without requiring flags:

| User Intent | Route | Behavior |
| :--- | :--- | :--- |
| **New Page / App / Full Redesign** | **Direction-First (A/B)** | Inspect project context (`DESIGN.md`, tokens, stack). Propose **2 genuinely distinct anti-slop directions (A / B)** and wait for selection before writing code. *(Skip A/B and build directly only if the user explicitly says `"สร้างเลย"`, `"build now"`, or `"skip A/B"`.)* |
| **Targeted Edit / Polish / Fix** | **Direct Craft Execution** | Apply immediately to the target surface using existing stack & tokens. Supports optional steering verbs: `de-slop` / `distill`, `polish`, `bolder`, `quieter`, `typeset`, `motion`, `harden`. |
| **Review / Audit / Check** | **Read-Only Audit** | Inspect code + run `medesign-skill lint` (and `medesign-skill audit` if authorized). Return P0–P3 findings with exact `file:line` evidence. Make zero edits. |
| **Non-UI Request** | **Out of Scope** | Continue without medesign-skill routing or UI gates. |

### Optional Steering Verbs (Zero-Friction)
- **`de-slop` / `distill`:** Strip purple/indigo gradients, neon glows, decorative glassmorphism, `icon-tile-stack` grids, nested cards, and AI buzzwords.
- **`polish` / `bolder` / `quieter`:** Calibrate contrast, spacing rhythm, and visual weight without breaking existing layout contracts.
- **`typeset`:** Enforce heading scale (`>= 1.25×`), prose measure (`<= 80ch`), and Thai–Latin line-height/tracking calibration.
- **`motion`:** Replace `transition: all` and overshoot bounce curves with restrained ease-out/spring physics (`150–250ms`, GPU-only).
- **`harden`:** Complete all 5 interactive states (`default`, `loading`, `empty`, `error`, `disabled`), `:focus-visible`, `44×44px` hit targets, and `200%` zoom resilience.

### Surface Mode Scaling & Authority Guardrails
- **Persuade** (Landing / Marketing): Bold, distinctive POV + `1` memorable signature craft detail.
- **Operate** (Dashboard / App / Tools): Precision, density discipline, calm restraint, familiar controls.
- **Read** (Docs / Editorial / Reports): Typography scale, measure (`<= 80ch`), and scanning rhythm first.
- **`The brief wins`:** Honor explicit user/brand-pinned palettes, fonts, or aesthetics even if they conflict with a generic slop warning (document any intentional exception via `medesign-skill-disable-next-line`).
- **`Refinement preserves; redesign replaces`:** Narrow polish/fix requests preserve existing visual identity and layout contracts; only explicit redesigns replace the visual world.

---

## 2. Pre-Code Aesthetic Commitment

Before writing UI code on any new surface or redesign:
1. Read `references/anti-slop.md` and `references/design-md-protocol.md` (load project `DESIGN.md` if present).
2. Inspect `package.json`, lockfile, CSS tokens, and actual component imports (distinguish Base UI vs Radix vs native Tailwind).
3. Lock the **Design Thesis** (either via the A/B choice or directly when skipping A/B):
   - **Aesthetic Archetype & Palette Temperature** (e.g., Editorial Paper, Precision Swiss, Warm Utilitarian, Industrial Mono — never default purple/indigo AI SaaS)
   - **Typography Pairing** (distinct display + body; never naked `Inter`/`Roboto`/`Arial` defaults)
   - **Layout Rhythm & 1 Signature Craft Detail**
   - **Explicit Banned Slop List** for this surface

---

## 3. Core Reference Map (Load On Demand)

| Reference | When to Load |
| :--- | :--- |
| [references/anti-slop.md](references/anti-slop.md) | **Always** for new UI, redesigns, `de-slop`, or `critique` |
| [references/visual-craft.md](references/visual-craft.md) | Hierarchy, spacing, surface elevation, dark mode, responsive rhythm |
| [references/typography-thai-latin.md](references/typography-thai-latin.md) | Any Thai, bilingual Thai–Latin, or `typeset` work |
| [references/motion-craft.md](references/motion-craft.md) | Transitions, micro-interactions, `motion` polish, reduced motion |
| [references/layout-and-states.md](references/layout-and-states.md) | Information architecture, 5 interactive states, real/synthetic data |
| [references/components-and-stack.md](references/components-and-stack.md) | Component reuse, Tailwind/shadcn/Radix/Base UI, a11y & `harden` |
| [references/design-md-protocol.md](references/design-md-protocol.md) | Reading or creating project-level `DESIGN.md` persistence |
| [references/quality-gate.md](references/quality-gate.md) | Before delivering code or reporting audit verdicts |

---

## 4. Verification Gate

Before delivering modified HTML/CSS/JSX:
1. Run `node <skill-root>/bin/medesign-skill.js lint <file> --format json` (when Node is available). **Never read `tests/linter.js` or `bin/medesign-skill.js` source code** during UI builds — execute the CLI directly and fix reported findings.
2. Fix all Hard Errors (`MD001–MD005`, `MD312`) and eliminate Anti-Slop violations (`MD301–MD311`) so `passed: true` (`qScore >= 75.0`).
3. If browser inspection is authorized and Chrome is available, run `node <skill-root>/bin/medesign-skill.js audit <file> --json` or inspect rendered output at `1440px` (Desktop) and `390px` (Mobile), fixing visible defects in a single batched pass.
4. Never fabricate pass results — if Node or headless Chrome is unavailable, state the missing check honestly and apply the manual checklist in `references/quality-gate.md`.
