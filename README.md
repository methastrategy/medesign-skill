# medesign-skill v2.1 — Anti-AI-Slop Frontend Craft

A lean, zero-friction UI/UX design engineering skill and mechanical Anti-AI-Slop linter for coding agents (Antigravity, Codex, Claude Code, Cursor, Windsurf).

## What Changed in v2.0

- **Zero-Flag Auto-Detect (`/medesign-skill <request>`):** Describe what you want in Thai or English — new pages/redesigns default to **Direction-First (A/B)** (or skip A/B with `"สร้างเลย"` / `"build now"`), while edits/polish/audits run immediately.
- **Pruned Legacy Bloat:** Removed `71` conflicting legacy references, `presets/` (`apple`/`tesla`/`metha`), non-web media generators (`cip`/`logo`/`icon`/`slides`), and dead CLI aliases. Replaced with `9` focused references.
- **Mechanical Slop Detector (`MD301–MD312`):** Deterministic zero-LLM static rules + SARIF 2.1.0 + computed browser DOM checks targeting AI SaaS clichés (purple/indigo gradients, neon dark glows, gradient text, decorative glassmorphism, side-tab borders, bounce easing, generic naked `Inter`/`Roboto`, `icon-tile-stack` grids, nested cards, AI buzzwords, skipped headings, and `< 44px` touch targets).
- **Thai–Latin Typography & A11y:** Preserves bilingual Thai–Latin line-height/tracking calibration, `:focus-visible`, `prefers-reduced-motion`, and `forced-colors` hard invariants.

## CLI (`bin/medesign-skill.js`)

```bash
node bin/medesign-skill.js lint <file> [--format text|json|sarif]
node bin/medesign-skill.js audit <file> [--json] [--stress]
node bin/medesign-skill.js doctor [--json]
```

## Verification

```bash
npm test
```
