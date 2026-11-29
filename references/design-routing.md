# ME-DESIGN — Knowledge & Design Intelligence Routing Guide

This document classifies all **68 files** inside `references/` (65 knowledge & specification files + 2 structured JSON catalogs + this routing guide), mapping product contexts, intents, and engineering tasks to exact reference modules.

Quick CLI lookup: `npx medesign refs [query] [--tier 1|2|3]` or `npx medesign search "<domain>" --json`

---

## 1. Reference Classification (Four-Tier Architecture)

### Tier 1: Core Engineering Knowledge (Load on Every UI Workflow)
Non-negotiable foundations for brief alignment, layout geometry, Thai-Latin typography, accessibility, anti-AI polish, and delivery verification:

| Reference | Domain & Purpose | Trigger Condition |
|---|---|---|
| `references/brief-intake.md` | Mode detection (`new` / `revamp` / `like`), ambiguity resolution (v2.3) | Substantial or ambiguous work (Deep Path) |
| `references/design-core.md` | Non-blanding rules, 8-pt closed spacing scale, surface themes & spatial layouts | Spatial layout, spacing, containers |
| `references/modern-craft-invariants.md` | 11 Apple/HIG invariants, OKLCH `color-mix()`, 44px touch targets, Anchor/Popover | Accessibility, optical geometry, CSS primitives |
| `references/typography-thai-latin.md` | Latin-first stacks, Thai `letter-spacing: 0`, `line-height >= 1.7`, `@font-face` calibration | Typography, bilingual UI, diacritic headroom |
| `references/ai-tells.md` | Catalog of 44 forbidden LLM design & copywriting tells (incl. em-dash ban) | Anti-generic polish, every UI build/critique |
| `references/quality-gate.md` | 4-Tier governance, 10-State Machine, Squint/Grayscale/Delete-Border/Break-It-First tests | Delivery review, code completion |

---

### Tier 2: Specialized Design Intelligence (Load JIT Based on Domain & Task)
Load only the references matching the product domain, stack, interaction model, or style:

#### Archetypes, Styles & Design Systems
| Reference | Domain & Purpose | Trigger Condition |
|---|---|---|
| `references/argon-design-archetypes.md` | 38 Curated Domain Archetypes (30 Visual + 8 Engineering ISA-101/GIS) | Creating distinct, non-generic interfaces |
| `references/brand-design-tokens.md` | 74 Global Brand System profiles, local preset resolution & layout pairing matrix | `like <brand>` or `apple` / `tesla` / `metha` presets |
| `references/vibe-coding-pipeline.md` | 5-Vector semantic design pipeline for distinctive layouts without bloat | Creative exploration, multi-vector styling |
| `references/design-md-protocol.md` | Plain-text `DESIGN.md` semantic system specification for project roots | Generating or updating project `DESIGN.md` |
| `references/stitch-system.md` | Semantic `DESIGN.md` synthesis (color roles, typography scales, motion, bans) | Google Stitch / token-first design planning |
| `references/styles/minimalist.md` | Utilitarian minimalism & editorial craft protocol | High-clarity SaaS, developer tools, editorial UI |
| `references/styles/soft.md` | Soft elevation, Doppelrand specular rims, kinetic flow | Consumer apps, warm glassmorphic interfaces |
| `references/styles/brutalist.md` | Industrial brutalism & tactical telemetry UI | Hardware, tactical HUDs, stark monospace consoles |
| `references/prompt-templates.md` | Copy-paste command templates for `new`, `revamp`, and `like` workflows | Guiding users or structuring clean intake briefs |
| `references/catalog.json` | Machine-readable index of 38 archetypes, 74 brands, and Tier 1-3 references | Consumed by `medesign search` & `medesign refs` |

#### Stack, Engineering Craft, Components & States
| Reference | Domain & Purpose | Trigger Condition |
|---|---|---|
| `references/components.md` | External registry reuse (`SwiftPieces`, `21st.dev`), Sensory Triple, Sakuga VFX | Building components, modals, or adopting registries |
| `references/ui-styling-shadcn.md` | Tailwind CSS v4 + shadcn/ui + Radix UI conventions & CLI token export | React / Next.js / Vite + Tailwind / shadcn stacks |
| `references/eng-layout.md` | Viewport hero fit, Bento proportioning, responsive collapse rules | Structuring pages, grids, hero sections |
| `references/eng-type-color.md` | Contrast floors, restrained palettes, headline/body scale pairing | Refining typographic hierarchy & color contrast |
| `references/eng-states-theme.md` | Complete interactive UI state cycles (loading, empty, error, disabled) | Forms, tables, async panels, state completeness |
| `references/eng-imagery-content.md` | Real imagery sourcing, avoiding div-based fake UIs & stock clichés | Landing pages, portfolios, marketing sections |
| `references/eng-other.md` | Engineering bias corrections and pragmatic override patterns | Overriding default LLM layout/style clichés |
| `references/dark-mode.md` | Dual-mode polarity, functional dark surfaces, luminance elevation | Implementing dark mode or `light-dark()` tokens |
| `references/impeccable-polish.md` | Actionable UI/UX polish heuristics & visual craft floor | Post-draft elevation & detail refinement |
| `references/preflight.md` | Performance & accessibility pre-flight guardrails | Pre-delivery performance & a11y checks |

#### Motion, 120fps Compositor & Spatial / 3D
| Reference | Domain & Purpose | Trigger Condition |
|---|---|---|
| `references/motion-tokens.md` | 5 feel archetypes, CSS cubic-bezier tokens, Tailwind & Framer Motion springs | Animation, transition, hover/active physics |
| `references/compositor-smoothness.md` | Hardware-accelerated CSS (`transform`, `opacity`), zero layout thrashing | High-framerate interaction, scroll smoothness |
| `references/micro-interactions-and-auto-animate.md` | Micro-interaction choreography & layout transitions | Tactile UI responses, list/accordion transitions |
| `references/proactive-motion.md` | Context-aware proactivity (fluid transitions when domain calls for it) | Interactive showcases, tactile product surfaces |
| `references/view-transitions-engine.md` | Native View Transitions API patterns for seamless 120fps navigation | Multi-view / page transitions |
| `references/spatial-canvas-engine.md` | Infinite spatial canvas & viewport virtualization architecture | Node graphs, CAD/GIS viewports, infinite boards |
| `references/threeui-spatial-engine.md` | Three.js / R3F `frameloop="demand"` & Meshopt/KTX2 32MB VRAM discipline | 3D product showcases, WebGL backgrounds |

#### Audit, Retrofit & Visual Extraction
| Reference | Domain & Purpose | Trigger Condition |
|---|---|---|
| `references/redesign-audit.md` | 3-step scan/diagnose/upgrade checklist for existing UIs | Planning a surface or application revamp |
| `references/web-retrofit-protocol.md` | Safe legacy web modernization (Tier 1-3 progressive patches) | Refactoring existing codebases without regression |
| `references/style-extraction.md` | Methodical CSS/token reverse-engineering from live sites & preview switching | `/medesign extract <url>` or theme inspiration |
| `references/image-to-code.md` | Figma / screenshot to production code mapping protocol | Converting screenshots or mockups into code |
| `references/cli-architecture.md` | ADR-001 specification for ME-DESIGN static linter, Q-Score & CDP browser matrix | Extending or auditing CLI / SARIF pipelines |
| `references/architecture.md` | Default full-stack frontend architecture conventions | Choosing sensible defaults when unspecified |
| `references/block-library.md` | Reusable section/block implementation patterns | Rapid section assembly |
| `references/appendices.md` | Install commands across design systems (Material 3, Radix, Tailwind, etc.) | Bootstrapping external design system libraries |

---

### Tier 3: Optional Media, Slides & Identity References (Explicit Request Only)
Do not load during normal web app or dashboard tasks unless explicitly asked for presentations, graphics, logos, icons, or reports:

| Reference | Media Type | Deliverable |
|---|---|---|
| `references/slides.md` | Presentation | Core HTML deck rules, Chart.js, viewport fit |
| `references/slides-create.md` | Presentation | Workflow entrypoint linking all slide modules |
| `references/slides-html-template.md` | Presentation | Reusable semantic HTML/JS slide boilerplate |
| `references/slides-layout-patterns.md` | Presentation | Bento, split, timeline, comparison, metric layouts |
| `references/slides-copywriting-formulas.md` | Presentation | Executive storytelling and slide copy formulas |
| `references/slides-strategies.md` | Presentation | Slide deck pacing and visual diversity strategies |
| `references/executive-reports.md` | Documentation | High-density technical & executive HTML/PDF reports |
| `references/banner-sizes-and-styles.md` | Graphic Design | Social and display ad banner specifications (22 styles) |
| `references/social-photos-design.md` | Graphic Design | OpenGraph, X/Twitter card, and social post graphics |
| `references/image-mockup-direction.md` | Mockup | 3D device mockup composition guides |
| `references/logo-design.md` | Identity | Logo design system & Python generator workflow |
| `references/logo-style-guide.md` | Identity | Logo visual styles & taxonomy |
| `references/logo-color-psychology.md` | Identity | Brand color psychology for marks & palettes |
| `references/logo-prompt-engineering.md` | Identity | SVG/prompt craft for geometric & minimalist marks |
| `references/icon-design.md` | Graphic Design | Vector SVG icon design protocols (15 styles) |
| `references/cip-design.md` | Identity | Corporate Identity Program (stationery & brand collateral) |
| `references/cip-deliverable-guide.md` | Identity | CIP deliverables inventory & specifications |
| `references/cip-style-guide.md` | Identity | CIP layout & typographic consistency rules |
| `references/cip-prompt-engineering.md` | Identity | CIP prompt & HTML collateral generation guide |

---

### Tier 4: Archived & Provenance References (Not Loaded by Default)
Retained for historical provenance and discovery lexicon indexing only:

- `references/intake.md`: Early English brief intake (superseded by `brief-intake.md` v2.3).
- `references/redesign.md`: Legacy redesign notes (superseded by `web-retrofit-protocol.md` & `redesign-audit.md`).
- `references/vocabulary.md` & `references/vocab-protocol.md`: Legacy vocabulary & wizard notes (superseded by `brief-intake.md`).
- `references/ui-ux-vocabulary-vault.md` & `references/ui-ux-vocabulary-vault.json`: 750+ term raw lexicon vault.
- `references/mesurv-dna.md`: Historical calibration case study (reference-only; never auto-loaded as default).

---

## 2. Context-Driven Decision Matrix

Choose direction from domain, audience, lighting environment, and task rather than universal defaults:

| Product Domain | Target Audience | Spatial Model | Recommended Typography | Primary Palette | Motion Profile |
|---|---|---|---|---|---|
| **B2B SaaS / Admin** | Technical Operators, Admins | Bento / Column Grid (Dense) | Geist / Inter + JetBrains Mono | Monochromatic Slate + Vibrant Action | `spring-settle` (160ms) |
| **GIS / Cadastre / Mapping** | Surveyors, Civil Engineers | 16:10 Split Canvas + Data Shelf | JetBrains Mono + IBM Plex Sans Thai | Ultra-Dark Obsidian + Electric Cyan | `precision` (120ms max) |
| **Telemetry / Industrial** | Operations Center, SREs | Multi-Pane Cockpit (`100dvh`) | Tabular Monospace | High-Contrast Charcoal + Emerald | `instant` / `precision` |
| **FinTech / Banking** | Institutional / Retail Users | Tabular Density + Key Metrics | Plus Jakarta Sans + Tabular Mono | Deep Navy / Forest + Gold/Emerald | `precision` (140ms) |
| **Consumer / E-Commerce** | Everyday Consumers | Fluid Editorial / Story Grid | Plus Jakarta Sans / Cabinet Grotesk | Warm Neutral + Product Accent | `soft-settle` (240ms) |
| **Developer Tooling** | Software Engineers | Terminal-First / Split Pane | Geist Sans + Geist Mono | Deep Void / Monochrome Carbon | `instant` (0-80ms) |
| **Public Sector / Utility** | General Public (High Diversity) | Simple Linear / Card Stack | Inter + System Sans (WCAG AAA) | High-Contrast Neutral + Blue | None / `soft-settle` |

---

## 3. Anti-Default Guarantees

1. **No Forced Dark Mode:** Choose light, dark, or system-adaptive based on domain and viewing environment.
2. **No Forced Bento Grid:** Use Bento layouts only for genuine hierarchical asymmetry; keep dense tabular data in clean tables.
3. **No Forced 3-Pane Cockpit:** Reserve 3-pane spatial layouts for map-centric, CAD, or telemetry tools; use standard landing/marketing layouts for landing pages.
4. **No Forced Neon Accents:** Reserve vivid OKLCH cyan/magenta for technical displays; use restrained semantic tones for consumer, medical, and banking UIs.
5. **Thai-Latin Typographic Rule:** Place Latin fonts before Thai (`"Plus Jakarta Sans", "IBM Plex Sans Thai"`), keep `letter-spacing: 0` for Thai text, and set `line-height >= 1.7` on Thai prose to prevent diacritic clipping.
