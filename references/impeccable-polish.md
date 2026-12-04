> Apply the criterion and evidence rules in [Quality Gate](quality-gate.md). Prioritize observed usability and accessibility. Fixed measures, motion and visual styling below are examples for contextual critique.

# Impeccable UI/UX Polish Heuristics & Craft Floor

This reference provides actionable design heuristics and craftsmanship standards for elevating UI/UX from acceptable to exceptional. Use this guide during the refinement pass of any frontend interface.

---

## 1. Core Principles

- **Commitment Over Hedging:** No timid designs or half-measures. Deliver complete, production-grade interfaces with intentional aesthetic direction.
- **Bounded Verification Passes:** Do not get trapped in open-ended polish loops. Inspect desktop and mobile layouts in a batched round, triage defects systematically, fix in one focused pass, confirm, and ship.
- **Refinement vs. Redesign:**
  - *Refinement (Polish):* Preserves incumbent identity, data structures, and scope while tightening spacing, optical alignment, typography, and micro-interactions.
  - *Redesign:* Replaces visual language and layout when the foundation itself fails user or business goals.

---

## 2. Surface Modes & Intent

Design for the visitor's primary mode of engagement:

- **Persuade (Landing pages, marketing, product showcases):**
  - Goal: Visitor decides and takes decisive action.
  - Direction: Bold typography, clear hierarchy, high-contrast CTAs, authentic imagery, immersive narrative flow.
- **Operate (Web apps, dashboards, tools, settings, data grids):**
  - Goal: Visitor completes tasks with speed, precision, and zero friction.
  - Direction: High scanability, compact predictable spacing, dense tabular layouts, obvious system feedback, keyboard navigation.
- **Read (Documentation, articles, guides, knowledge bases):**
  - Goal: Visitor absorbs complex information without eye fatigue.
  - Direction: Measure bounded to 65–75 characters per line, generous line-height (1.6–1.75), clean typographic scales, clear content outlines.
- **Experience (Portfolios, creative experiments, interactive showcases):**
  - Goal: Visitor is immersed in the aesthetic world.
  - Direction: Interface recedes; artifacts and content lead from the initial viewport.

---

## 3. Contextual verification checklist

Select the checks that apply to the observed surface and task.

### Visual Mechanics & Accessibility
- **Contrast:** Measure the relevant foreground and background in context for the applicable criterion.
- **Depth & Shadows:** Soft, multi-layered ambient shadows with intentional vertical offsets (`box-shadow: 0 4px 20px -2px rgba(0,0,0,0.08)`). Avoid zero-offset colored halos or arbitrary harsh outlines unless Neobrutalism is explicitly chosen.
- **Spacing & Vertical Rhythm:** Follow an explicit 4px/8px scale. Group related items tightly; separate distinct sections generously. Ensure space above headings is visibly greater than space below them.
- **Typography:**
  - Body measure: 65–75 characters per line.
  - Tracking floor: `-0.02em` to `-0.04em` on large display headings; neutral or slightly tracked on micro-labels.
  - Hierarchy: Obvious font-weight and scale jumps (e.g., 14px -> 16px -> 24px -> 36px).
- **Interactive & Edge States:**
  - Verify the reachable interaction and data states, including feedback and recovery when relevant.
- **Browser Surfaces (The Details Most Engines Miss):**
  - Style text selection (`::selection`).
  - Style input carets (`caret-color`).
  - Style custom slim scrollbars matching theme background.
  - Provide distinct accessible focus rings (`focus-visible: outline-offset-2`).
  - Use tabular numbers (`font-variant-numeric: tabular-nums`) for currency, timestamps, and metric tables.
- **Meaningful Motion:**
  - Max 150–250ms for micro-interactions; 300–400ms for large layout shifts.
  - Use ease-out curves (`cubic-bezier(0.16, 1, 0.3, 1)`) for entrances.
  - Never animate every element independently; orchestrate choreographies or keep transitions subtle.

---

## 4. Contextual critique prompts

Avoid generic, lazy design habits:

1. **Card hierarchy:** Use semantic grouping. Similar cards are appropriate for items with equivalent information and priority.
2. **The Hero-Metric Cliché:** Avoid the formulaic "giant number + tiny label + badge" unless it is an actual financial or analytics metric dashboard.
3. **Gratuitous Gradients:** Avoid gradient fills on body text or illegible gradient borders. Let typography and layout provide emphasis.
4. **Faux Glassmorphism:** Avoid blurry frosted overlays that compromise contrast and legibility.
5. **Icons:** Use the project’s icon conventions and ensure decorative or functional glyphs have appropriate semantics.
6. **Ambiguous Actions:** Buttons and controls must name their exact action ("Export GeoJSON" instead of "Submit" or "Click Here").

---

Record before/after localization, factual text, links, data and actual action outcomes as distinct preservation checks. Use the [fact and state preservation oracle](eng-states-theme.md) for preservation and evidentiary status.

## 5. Polish Execution Workflow

When tasked with polishing an existing surface:

1. **Audit Incident Code:** Read the existing markup, design tokens, and components without rewriting architecture unnecessarily.
2. **Prioritize Fixes:**
   1. *Blockers:* Broken inputs, missing interactive states, overlapping text on mobile.
   2. *Hierarchy:* Confusing visual order, low contrast, irregular padding.
   3. *Micro-Polish:* Optical alignments, consistent icon strokes, hover transitions, focus outlines.
3. **Verify Responsive Adaptability:** Test breakpoints (375px mobile, 768px tablet, 1280px+ desktop).
## Reviewing state and recovery evidence

Record expected keyboard and task state before inspecting the implementation. Confirm persistence, filter and reset with actual observations at the declared seam. Label synthetic conditions and record disagreements separately. A seeded wrong result is a successful check only when the oracle rejects the behavior. Human design preference claims require separate evidence.
