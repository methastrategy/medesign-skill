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

## 2. Build from one request

A request to build a named page or app is enough to start. Infer its audience, primary task and one visual direction from the prompt and project. Inspect nearby files for usable data, styles and an entry point. Ask one focused question only if an unresolved decision materially changes the scope or the result. For a new reversible prototype without project data, use clearly labeled synthetic data and state the assumption. Implement a working local entry point in the same turn, exercise its main task and provide a link. A bare invocation with no target still needs a target.

## 3. Resolve project and tool identity

Start at the installed skill root containing this `SKILL.md`. In the target project, read its instructions, `DESIGN.md` if present, package/lockfile and the component implementation. Check installed React and component package versions. Use the component's actual imports and exports to distinguish Base UI from Radix, including when both are installed. Reuse the project's own tokens and component API. Missing or contradictory evidence means report the limitation and inspect before choosing an API.

Run only the existing local `node <skill-root>/bin/medesign.js search "<domain>" --result-format v2 --json`, `refs "<task>" --result-format v2 --json`, or `lint` as relevant. If Node or that CLI is missing, use the Markdown fallback in `references/design-routing.md` and report the missing verification. Use relevant results when discovery returns `MATCH`. For `UNCERTAIN` or `NO_MATCH`, inspect `DESIGN.md`, tokens and component imports, and use the applicable Markdown guide by surface. Continue with project evidence and a task-driven layout when no example matches. Use only local commands. Browser checks require separate authorized isolation and valid coverage. For tool absence use the manual checklist. Historical generator and extraction entry points are quarantined.

## 4. Deep implementation workflow

Fast changes use only the applicable steps below. Begin writes after scope and authority are clear.

1. **Brief & constraints:** inspect routes, components and assets. Use the one-request route above to resolve scope. หากไม่มี `ask_question` ให้ถามข้อความธรรมดาในแชต; หากไม่มี Node CLI ให้ใช้รายการตรวจใน references/quality-gate.md ด้วยตนเอง
2. **Visual direction:** choose the hierarchy, palette and typography using existing project tokens. Use the original examples and Markdown fallback in references/design-routing.md. Present alternatives when requested or when the tradeoff materially affects the work.
3. **Flow and states:** keep available actions, progress and recovery clear in the default, loading, empty, failure and disabled states. Use references/typography-thai-latin.md for mixed scripts and references/motion-tokens.md for transitions.
4. **Build in stack:** keep the project’s existing component contracts, API and storage behavior. Prefer local changes that can be verified through the normal route.
5. **Verify & polish:** lint locally where available. For UI builds and edits, follow the rendered review and revision loop in references/quality-gate.md before handoff. Apply is disabled and preview is unavailable in diagnostic repair commands.

## 5. Load references by task

- Analytical dashboards, chart comparisons and backtests use references/analytics-dashboard.md.
- Booking, checkout and write recovery use references/flow-and-state.md. Component selection uses references/component-adoption.md.
- Review uses references/quality-gate.md.
- A document decision brief can start from references/executive-reports.md.
- For a library, component or token decision, inspect the project’s existing API and source. Historical external-brand references are outside the shipped catalog.

## 6. Verification Gate

Apply `references/quality-gate.md`. Separate static checks, rendered behavior and design judgment; report missing evidence honestly. Use `Gate: quality-gate.md - pass` only when all applicable checks pass **เฉพาะข้อความที่ส่งมอบโค้ดเท่านั้น** (ข้อความเสนอทิศทาง A/B ไม่ต้องใส่ Gate). Local search, refs and lint are optional: see [CLI reference](README.md#verified-cli-commands).
