<div align="center">

# ME-DESIGN v1.8.0

**The Open Frontend Design Engineering Skill, Active Knowledge Engine & Deterministic Quality Linter for AI Coding Assistants**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI Matrix](https://github.com/methastrategy/medesign-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/methastrategy/medesign-skill/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/medesign.svg?color=emerald)](https://www.npmjs.com/package/medesign)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20runtime-teal.svg)](package.json)
[![Archetypes](https://img.shields.io/badge/archetypes-38%20models-indigo.svg)](references/argon-design-archetypes.md)
[![Brand Systems](https://img.shields.io/badge/brands-74%20global%20systems-purple.svg)](references/brand-design-tokens.md)

*Eliminate AI Slop. Give your coding agent 60+ curated engineering modules, optical math, OKLCH color science, bilingual Thai-Latin calibration, deterministic static linting, and headless Chrome verification.*

</div>

---

## 🚀 Quick Start (10 Seconds)

### Option A — Install as an AI Agent Skill (Recommended)

```bash
# Install the ME-DESIGN skill package into your coding agent
npx skills add methastrategy/medesign-skill
```

### Option B — Run the Zero-Dependency CLI Anywhere

```bash
# Search archetypes, brand layout pairings, and exact reference modules to load
npx medesign search "fintech dashboard"

# Browse curated Tier 1-3 engineering reference modules
npx medesign refs --tier 1

# Or install globally for instant CLI aliases (melint, mepolish, mesearch, mesnapshot)
npm install -g medesign
```

### Multi-Agent Integration Table

ME-DESIGN exposes one canonical skill (`SKILL.md`) plus clean rule adapters across major AI coding assistants:

| Platform / Tool | Target Location | Source in This Repository |
| :--- | :--- | :--- |
| **Google Antigravity** | `~/.gemini/config/skills/medesign/` (or `.gemini/skills/medesign/`) | Root `SKILL.md` + `references/` + `presets/` + `bin/` |
| **Claude Code** | `.claude/skills/medesign/SKILL.md` | Copy [integrations/claude-code/medesign.md](integrations/claude-code/medesign.md) |
| **Cursor** | `.cursor/rules/medesign.mdc` | Copy [integrations/cursor/medesign.mdc](integrations/cursor/medesign.mdc) |
| **OpenAI Codex / AGENTS.md** | `AGENTS.md` | Copy [integrations/codex/AGENTS.md](integrations/codex/AGENTS.md) |
| **Windsurf** | `.windsurf/rules/medesign.md` | Copy [integrations/windsurf/medesign.md](integrations/windsurf/medesign.md) |

---

## 🧠 How AI Agents Retrieve & Apply Knowledge

Instead of stuffing massive system prompts with unused boilerplate, ME-DESIGN combines **Two-Level Scope Routing** with **JIT Active Knowledge Retrieval**:

```mermaid
flowchart LR
    A[User Prompt / Brief] --> B{Scope & Mode Router}
    B -->|Small Tweak| C[Fast Path: Targeted Edit]
    B -->|New / Revamp / Like| D[Step 0: Active Retrieval]
    D --> E["medesign search / refs --json"]
    E --> F[JIT Load: Archetype + Brand + Tier 1-2 Refs]
    F --> G[Semantic UI Synthesis + 10-State Coverage]
    C --> H[Verification Gate]
    G --> H
    H --> I["medesign lint + polish --diff + CDP audit"]
```

When a user triggers ME-DESIGN, the agent queries `medesign search "<domain>" --json` (or `references/design-routing.md`), receives the exact matching **Archetype**, **Brand Pairing**, **Built-in Preset** (`apple`, `tesla`, `metha`), and **Reference Modules** to read before writing a single line of code, then verifies the output mathematically with `medesign lint` and `medesign audit`.

---

## 📚 Knowledge Vault & Capabilities Map

All **68 files** inside `references/` are organized into four clear tiers and indexed by `references/catalog.json`:

| Engineering Pillar | Core Techniques & Standards | Primary Modules |
| :--- | :--- | :--- |
| **Workflow & Brief Alignment** | 3-Mode truth (`new`/`revamp`/`like`), Target Subject Invariant, 2-Direction A/B pitch | [brief-intake.md](references/brief-intake.md), [prompt-templates.md](references/prompt-templates.md) |
| **Optical Geometry & CSS 2026** | Concentric radius math, 44px touch halos, area-proportional scaling, `light-dark()`, Anchor API | [modern-craft-invariants.md](references/modern-craft-invariants.md), [design-core.md](references/design-core.md) |
| **Perceptual Color & Dark Mode** | `in oklch` / `in oklab` interpolation, `color-mix()`, contrast-safe CTAs, luminance elevation | [dark-mode.md](references/dark-mode.md), [eng-type-color.md](references/eng-type-color.md) |
| **Thai-Latin Typography** | Latin-first font stacks, Thai `letter-spacing: 0`, `line-height >= 1.7`, diacritic headroom, `size-adjust` | [typography-thai-latin.md](references/typography-thai-latin.md) |
| **Motion & 120fps Compositor** | 5 feel archetypes, GPU-only `transform`/`opacity`, View Transitions API, reduced-motion gates | [motion-tokens.md](references/motion-tokens.md), [compositor-smoothness.md](references/compositor-smoothness.md), [view-transitions-engine.md](references/view-transitions-engine.md) |
| **38 Archetypes & 74 Brands** | 30 visual + 8 ISA-101/GIS archetypes, 74 brand pairings, anti-hallucination extraction rules | [argon-design-archetypes.md](references/argon-design-archetypes.md), [brand-design-tokens.md](references/brand-design-tokens.md), [style-extraction.md](references/style-extraction.md) |
| **Stack, Components & Anti-Slop** | Tailwind v4 `@theme`, shadcn/ui, external registries (`SwiftPieces`, `21st.dev`), 44 banned AI tells | [ui-styling-shadcn.md](references/ui-styling-shadcn.md), [components.md](references/components.md), [ai-tells.md](references/ai-tells.md) |
| **10-State & Safe Retrofit** | Loading/Empty/Error/Disabled/SWR/Overflow states, 4-gate pre-ship tests, Tier 1-3 legacy retrofit | [quality-gate.md](references/quality-gate.md), [redesign-audit.md](references/redesign-audit.md), [web-retrofit-protocol.md](references/web-retrofit-protocol.md) |
| **3D, Spatial Canvas & Media** | Infinite virtual canvas, R3F `frameloop="demand"`, HTML pitch decks, executive reports, SVG logo/CIP/icon | [spatial-canvas-engine.md](references/spatial-canvas-engine.md), [threeui-spatial-engine.md](references/threeui-spatial-engine.md), [design-routing.md](references/design-routing.md) |

---

## ⚡ Two-Level Workflow (Fast Path vs. Deep Path)

### 1. Fast Path — Focused Component & Style Tweaks
For small requests (*"fix button spacing"*, *"make this table responsive"*, *"adjust contrast"*):
- **Inspect:** Reads only the target component and local styles.
- **Act:** Applies the minimal surgical change preserving forms, routes, and business logic.
- **Verify:** Runs targeted `medesign lint` without forcing multi-question intake rituals.

### 2. Deep Path — New Surfaces & Product Redesigns
For major surfaces (*"build GIS dashboard"*, *"design fintech checkout"*, *"modernize legacy portal"*):
1. **Active Retrieval:** Runs `medesign search "<domain>" --json` to pull Archetype, Brand pairing, and relevant references.
2. **Context & Brief Intake:** Resolves mode (`new` / `revamp` / `like`), target surface, and constraints in at most one concise round.
3. **Deliberate Design Direction:** Proposes visual concept, compact palette, typography, and motion profile.
4. **Implementation & Deterministic QA:** Semantic HTML5, 10-state coverage, static linter audit, safe `--diff` polish, and optional Chrome CDP browser audit.

---

## 🖼️ Visual Showcase & Responsive Render Gallery

Pre-rendered by ME-DESIGN's Headless Chrome CDP Snapshot Engine across Desktop (`1440x900`) and Mobile (`390x844`) viewports:

| Design System & Archetype | Desktop View (1440×900) | Mobile View (390×844) |
| :--- | :--- | :--- |
| **Cadastral Engineering QA/QC**<br>*(Archetype 38 — Cadastral Survey & QA/QC Workbench)* | <img src="examples/snapshots/cadastral-qaqc-slide-desktop-1440x900.png" width="480" alt="Cadastral QA/QC Dashboard"> | <img src="examples/snapshots/cadastral-qaqc-slide-mobile-390x844.png" width="160" alt="Cadastral QA/QC Mobile"> |
| **Linear Issue Board**<br>*(Archetype 07 — Linear-Style Dark Mode)* | <img src="examples/snapshots/linear-issue-board-desktop-1440x900.png" width="480" alt="Linear Issue Board"> | <img src="examples/snapshots/linear-issue-board-mobile-390x844.png" width="160" alt="Linear Mobile"> |
| **Spotify Web Player**<br>*(Spotify Brand System — Decoupled 3-Pane Media Studio)* | <img src="examples/snapshots/spotify-web-player-desktop-1440x900.png" width="480" alt="Spotify Web Player"> | <img src="examples/snapshots/spotify-web-player-mobile-390x844.png" width="160" alt="Spotify Mobile"> |
| **Executive Saliency Report**<br>*(Archetype 02 — Swiss International Editorial)* | <img src="examples/snapshots/executive-summary-report-desktop-1440x900.png" width="480" alt="Executive Summary Report"> | <img src="examples/snapshots/executive-summary-report-mobile-390x844.png" width="160" alt="Executive Mobile"> |

---

## ⚔️ Multi-Dimensional Competitive Comparison

| Dimension | `medesign` (v1.8.0) | Prompt-Only UI Skills | Static Markdown Checklists |
| :--- | :--- | :--- | :--- |
| **Execution Architecture** | **Pure Node.js Zero-Dep CLI + 68 Curated References** | System Prompt Text Only | Static Prose Guidelines |
| **Knowledge Retrieval** | **Active `medesign search` & `refs` Discovery Engine** | Manual Context Stuffing | Manual Browsing |
| **Verification Gate** | **5 Non-Overridable Hard Invariants + Static Q-Score** | LLM Self-Critique | Manual Inspection |
| **Self-Healing Repair** | **Atomic Candidate Staging, `--diff` Preview & Rollback** | Chat Re-prompts | Manual Editing |
| **CI/CD Code Scanning** | **OASIS SARIF v2.1.0 (`--format sarif`)** | None | None |
| **Browser Matrix** | **Headless Chrome CDP (`audit` & `snapshot`)** | None | Manual DevTools |
| **Token Export** | **Tailwind v4 `@theme`, W3C DTCG (OKLCH+sRGB), CSS** | CSS Snippets Only | None |
| **Bilingual Script Support** | **Calibrated Thai-Latin Stacking, Diacritic & CLS Rules** | Generic Latin Defaults | Generic Latin Defaults |

---

## 📦 Verified CLI Commands

```text
ME-DESIGN CLI v1.8.0
Autonomous Design Engineering Toolkit & Automated Linter for AI Coding Assistants

USAGE:
  medesign <command> [options]

COMMANDS:
  search <query>         Search 38 Archetypes, 74+ Brands & Knowledge References
                        Options: --json

  refs [query]           Browse or filter Tier 1-3 engineering reference modules
                        Options: --tier <1|2|3>, --json

  polish <file>          Self-healing repair for Hard Invariants (MD005, MD104, em-dash)
                        Options: --dry-run, --diff

  bolder <file>          Boost visual density, font weights, and border contrast

  quiet <file>           Softens visual density, font weights, and border treatments

  lint <file>            Lint HTML/CSS/JSX file with static pattern & semantic rules
                        Options: --format <text|json|sarif>
                                 --preset <apple|tesla|metha>
                                 --config <path>

  audit <file>           Run headless Chrome DevTools Protocol verification matrix
                        (Checks computed contrast, tab focus outline, 44px hit-targets across viewports)
                        Options: --json

  snapshot <file>        Capture high-DPI rendered screenshots across responsive viewports
                        Options: --out <dir>, --og (1200x630 banner), --viewports <list>

  tokens [export]        Export preset design tokens to Tailwind v4 @theme, W3C DTCG, or CSS
                        Options: --preset <apple|tesla|metha|all>
                                 --format <tailwind|dtcg|css|all>
                                 --out <directory>

  presets [list|get]     Inspect available design system presets
                        Usage: medesign presets list
                               medesign presets get <preset-name>

  test [options]         Run deterministic test suite across fixtures
                        Options: --browser (runs both static pattern and headless browser matrix)

  doctor                 Verify local environment, Node.js, and Chrome/CDP availability

  help                   Display this help message
```

---

## 🛡️ Automated Quality Linter & Self-Healing Repair

### Static Rules & GitHub Code Scanning (`medesign lint`)

```bash
# Terminal report with line:column locations
npx medesign lint path/to/dashboard.html

# OASIS SARIF 2.1.0 for GitHub Code Scanning
npx medesign lint path/to/dashboard.html --format sarif > medesign-results.sarif
```

### Safe Atomic Auto-Repair (`medesign polish`)

Stages changes in a `.tmp` candidate, re-runs the linter, rejects quality regressions (`afterQ < beforeQ`), and supports `--dry-run --diff`:

```bash
npx medesign polish path/to/dashboard.html --dry-run --diff
npx medesign polish path/to/dashboard.html
```

### Example Audit Output

```text
ME-DESIGN v1.8.0
Design Quality & Governance Audit
────────────────────────────────────────
Target        accessibility-contrast-fail.html
Preset        DEFAULT
Analysis      Static Pattern & Heuristic Rules (Confidence Gated)
Ruleset       medesign-standard@1.8.0

QUALITY SCORE (Q = 0.30H + 0.25I + 0.20G + 0.15R + 0.10V)
  Hierarchy (H)       95.0 / 100
  Information (I)     65.0 / 100
  Geometry (G)        85.0 / 100
  Responsive (R)      80.0 / 100
  Visual Craft (V)    90.0 / 100

  Q-SCORE             82.8 / 100  [FAIL]
  (Note: Q-Score is a static pattern heuristic, not a direct measurement of rendered layout)

HARD INVARIANTS CHECKLIST
  FAIL  MD001: Keyboard Focus Ring Visibility (:focus-visible)
  FAIL  MD002: Reduced Motion Compliance (@media prefers-reduced-motion)
  FAIL  MD003: Isolated Hit-Target Area (No raw scale-95 crushing)
  PASS  MD004: Interactive State Contract (No dead buttons)
  FAIL  MD005: High Contrast Focus Visibility (forced-colors: active outline)
────────────────────────────────────────
RESULT: FAIL (4 hard invariant failures, Exit Code: 1)
```

---

## 📑 Documentation & Community

- [Full Knowledge Routing Guide (68 References)](references/design-routing.md)
- [Roadmap & Product Architecture](docs/roadmap/FRONTEND-DESIGN-SKILL-ROADMAP.md)
- [Competitive Benchmark Synthesis](docs/audit/COMPETITIVE-BENCHMARK.md)
- [Standardized 8-Task Benchmark Suite](docs/benchmark/BENCHMARK-SUITE.md)
- [Initial Source Audit](docs/audit/INITIAL-SOURCE-AUDIT.md)
- [Contributing Guidelines](CONTRIBUTING.md) · [Security Policy](SECURITY.md)

## 📄 License

[MIT License](LICENSE) © 2026 Metha Tripraphankit
