---
name: medesign
description: "Design, build, improve, or review frontend UI/UX for websites and apps. Use when creating or refining pages, components, dashboards, and design systems for usability, visual craft, responsive layout, and a11y."
---

# ME-DESIGN

Use the user's intent, product domain, audience, existing UI and technical constraints to select the right workflow. Keep interactions clear, preserve existing behavior and build with measurable optical and engineering craft.

## 1. Route the work

- **Fast Path (small fix):** inspect the target component, make the surgical edit preserving logic, and verify with `medesign lint` (skip intake).
- **Deep Path (new UI or revamp):** pull domain knowledge first (§2), then run the 5-step workflow (§3).
- **Review / Audit:** evaluate against brief, states, a11y, `references/redesign-audit.md` and `references/impeccable-polish.md`.
- **Single-dimension / media:** load only the matching module from §4.

## 2. Pull Knowledge Before Coding (Active Retrieval)

Retrieve matching archetypes, brand pairings and reference files before writing code:
- **With CLI:** run `npx medesign search "<domain or style>" --json` (or `node <skill-dir>/bin/medesign.js search "<domain>" --json`) and `npx medesign refs [topic]` to pull matching archetypes, presets (`apple`, `tesla`, `metha`), brand pairings and `references/*.md` files.
- **Without CLI:** match from §4 or consult `references/design-routing.md`.

## 3. Design and implement

1. **Brief & constraints:** inspect project routes, components, tokens and assets. Read `references/brief-intake.md` for substantial or ambiguous work (`new` / `revamp` / `like`). Ask one concise question set only when material. หากไม่มี `ask_question` ให้ถามข้อความธรรมดาในแชต; หากไม่มี Node CLI ให้ตรวจทานด้วย 11 Craft Checklist ด้วยตนเอง
2. **Visual direction:** load `references/design-core.md`, `references/argon-design-archetypes.md` and `references/ai-tells.md`. State the concept, palette, type, hierarchy and distinctive element (offer A/B when requested or materially distinct). Never invent tokens from memory (`references/brand-design-tokens.md`).
3. **IA, states & typography:** organize around the primary task (`references/eng-layout.md`, `references/eng-states-theme.md`) with real content and full states (loading, empty, error, disabled, focus, overflow). Calibrate Thai-Latin typography (`references/typography-thai-latin.md`), dark mode (`references/dark-mode.md`) and optical invariants (`references/modern-craft-invariants.md`).
4. **Build in stack:** reuse existing components and tokens (`references/ui-styling-shadcn.md`). For external registries (SwiftPieces, 21st.dev), follow `references/components.md`. Use GPU-safe motion (`references/motion-tokens.md`, `references/compositor-smoothness.md`) and preserve forms, routes, state and APIs.
5. **Verify & polish:** run `medesign lint <file>`, preview fixes (`medesign polish <file> --diff`), run browser matrix (`medesign audit <file>` when CDP is available), and complete `references/quality-gate.md`.

## 4. Load References by Task

- **Core floor (every build):** `references/design-core.md`, `references/modern-craft-invariants.md`, `references/ai-tells.md`, `references/quality-gate.md`
- **Intake & templates:** `references/brief-intake.md`, `references/prompt-templates.md`
- **Archetypes & styles:** `references/argon-design-archetypes.md`, `references/vibe-coding-pipeline.md`, `references/styles/minimalist.md`, `references/styles/soft.md`, `references/styles/brutalist.md`
- **Brands & DESIGN.md:** `references/brand-design-tokens.md`, `references/design-md-protocol.md`, `references/stitch-system.md`, `references/style-extraction.md`
- **Typography & color:** `references/typography-thai-latin.md`, `references/eng-type-color.md`, `references/dark-mode.md`
- **Layout, states & polish:** `references/eng-layout.md`, `references/eng-states-theme.md`, `references/eng-imagery-content.md`, `references/impeccable-polish.md`, `references/preflight.md`
- **Components & Tailwind/shadcn:** `references/components.md`, `references/ui-styling-shadcn.md`
- **Motion & 3D/spatial:** `references/motion-tokens.md`, `references/compositor-smoothness.md`, `references/micro-interactions-and-auto-animate.md`, `references/view-transitions-engine.md`, `references/spatial-canvas-engine.md`, `references/threeui-spatial-engine.md`
- **Audit, retrofit & vision:** `references/redesign-audit.md`, `references/web-retrofit-protocol.md`, `references/image-to-code.md`
- **Media, slides & identity (explicit only):** `references/slides.md`, `references/executive-reports.md`, `references/social-photos-design.md`, `references/banner-sizes-and-styles.md`, `references/logo-design.md`, `references/icon-design.md`, `references/cip-design.md`
- **Full index:** `references/design-routing.md`

## 5. Verification Gate

Apply `references/quality-gate.md`. Separate static checks, rendered behavior and design judgment; report missing evidence honestly. Use `Gate: quality-gate.md - pass` when verified **เฉพาะข้อความที่ส่งมอบโค้ดเท่านั้น** (ข้อความเสนอทิศทาง A/B ไม่ต้องใส่ Gate). CLI is optional (`search`, `refs`, `lint`, `polish --diff`, `audit`, `snapshot`, `tokens`, `presets`, `doctor`): see [CLI reference](README.md#verified-cli-commands).
