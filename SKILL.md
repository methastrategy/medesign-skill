---
name: medesign
description: "Design, build, improve, or review frontend UI/UX for websites and apps. Use when creating or refining pages, components, dashboards, and design systems for usability, visual craft, responsive layout, and a11y."
---

# ME-DESIGN

Use the user's intent, product domain, audience, existing UI and technical constraints to select the right workflow. Keep interactions clear, preserve existing behavior and build with measurable optical and engineering craft.

## 1. Route by intent and authority

- **Out of scope:** Non-UI work continues without meDesign routing, reference loading or UI gates.
- **Review / Audit:** Read only. Load the relevant review reference and evidence policy. Return findings and scope limits. An audit request grants no edit, generator, browser or install authority.
- **Fast Path:** A narrow UI change with a defined target. Read the target and existing component and token conventions. Edit the requested files only if authorized, then verify the changed surface.
- **Deep Path:** Work that creates or redesigns a surface, or affects shared design tokens or multiple consumers. Read brief intake when needed, inspect the existing system and prepare a bounded change. Increased risk deepens verification and does not add permission.
- **Single discipline:** Use only the relevant module when the request is confined to one visual or media discipline. Ask only for a missing target or a decision that materially changes the work.

## 2. Resolve project and tool identity

Start at the installed skill root containing this `SKILL.md`. In the target project, read its instructions, `DESIGN.md` if present, package/lockfile and the component implementation. Check installed React and component package versions. Use the component's actual imports and exports to distinguish Base UI from Radix, including when both are installed. Reuse the project's own tokens and component API. Missing or contradictory evidence means report the limitation and inspect before choosing an API.

Run only the existing local `node <skill-root>/bin/medesign.js search "<domain>" --json`, `refs`, or `lint` as relevant. If Node or that CLI is missing, use the Markdown fallback in `references/design-routing.md` and report the missing verification. Use only local commands. Browser checks require separate authorized isolation and valid coverage. For tool absence use the manual checklist. Historical generator and extraction entry points are quarantined.

## 3. Deep implementation workflow

Fast changes use only the applicable steps below. Begin writes after scope and authority are clear.

1. **Brief & constraints:** inspect project routes, components, tokens and assets. Read `references/brief-intake.md` for substantial or ambiguous work (`new` / `revamp` / `like`). Ask one concise question set only when material. หากไม่มี `ask_question` ให้ถามข้อความธรรมดาในแชต; หากไม่มี Node CLI ให้ตรวจทานด้วย 11 Craft Checklist ด้วยตนเอง
2. **Visual direction:** load `references/design-core.md`, `references/argon-design-archetypes.md` and `references/ai-tells.md`. State the concept, palette, type, hierarchy and distinctive element (offer A/B when requested or materially distinct). Never invent tokens from memory (`references/brand-design-tokens.md`).
3. **IA, states & typography:** organize around the primary task (`references/eng-layout.md`, `references/eng-states-theme.md`) with real content and reachable states. Calibrate Thai-Latin typography (`references/typography-thai-latin.md`), dark mode (`references/dark-mode.md`) and optical invariants (`references/modern-craft-invariants.md`).
4. **Build in stack:** reuse existing components and tokens (`references/ui-styling-shadcn.md`). If local components cannot meet the need, consult `references/components.md`. Use GPU-safe motion (`references/motion-tokens.md`, `references/compositor-smoothness.md`) and preserve forms, routes, state and APIs.
5. **Verify & polish:** run `medesign lint <file>`, verify applicable behavior through authorized browser evidence, and complete `references/quality-gate.md`. Repair commands and aliases are diagnostic-only. Apply is disabled and `--diff` / `--dry-run` report preview unavailable.

## 4. Load references by task

- Review uses the applicable sections of `references/redesign-audit.md` and the evidence policy.
- For component or token work use the project’s actual interfaces, then look up the relevant reference in `references/design-routing.md`.
- For media or single-discipline work load its indexed module only.

## 5. Verification Gate

Apply `references/quality-gate.md`. Separate static checks, rendered behavior and design judgment; report missing evidence honestly. Use `Gate: quality-gate.md - pass` when verified **เฉพาะข้อความที่ส่งมอบโค้ดเท่านั้น** (ข้อความเสนอทิศทาง A/B ไม่ต้องใส่ Gate). Local search, refs and lint are optional: see [CLI reference](README.md#verified-cli-commands).
