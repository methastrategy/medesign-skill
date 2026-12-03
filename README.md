<div align="center">

# ME-DESIGN v1.8.0

**The Open Frontend Design Engineering Skill, Active Knowledge Engine & Deterministic Quality Linter for AI Coding Assistants**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI Matrix](https://github.com/methastrategy/medesign-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/methastrategy/medesign-skill/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/medesign.svg?color=emerald)](https://www.npmjs.com/package/medesign)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20runtime-teal.svg)](package.json)
[![Archetypes](https://img.shields.io/badge/archetypes-38%20models-indigo.svg)](references/argon-design-archetypes.md)
[![Brand Systems](https://img.shields.io/badge/brands-75%20catalog%20entries-purple.svg)](references/brand-design-tokens.md)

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
medesign search "fintech dashboard"

# Browse curated Tier 1-3 engineering reference modules
medesign refs --tier 1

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
    H --> I["medesign lint"]
```

When a user triggers ME-DESIGN, the agent queries `medesign search "<domain>" --json` (or `references/design-routing.md`), receives the exact matching **Archetype**, **Brand Pairing**, **Built-in Preset** (`apple`, `tesla`, `metha`), and **Reference Modules** to read before writing a single line of code, then checks static findings with `medesign lint`.

---

## 📚 Knowledge Vault & Capabilities Map

All **68 files** inside `references/` are organized into four clear tiers and indexed by `references/catalog.json`:

| Engineering Pillar | Core Techniques & Standards | Primary Modules |
| :--- | :--- | :--- |
| **Workflow & Brief Alignment** | 3-Mode truth (`new`/`revamp`/`like`), Target Subject Invariant, 2-Direction A/B pitch | [brief-intake.md](references/brief-intake.md), [prompt-templates.md](references/prompt-templates.md) |
| **Optical Geometry & CSS 2026** | Concentric radius math, 44px touch halos, area-proportional scaling, `light-dark()`, Anchor API | [modern-craft-invariants.md](references/modern-craft-invariants.md), [design-core.md](references/design-core.md) |
| **Perceptual Color & Dark Mode** | `in oklch` / `in oklab` interpolation, `color-mix()`, contrast-safe CTAs, luminance elevation | [dark-mode.md](references/dark-mode.md), [eng-type-color.md](references/eng-type-color.md) |
| **Thai-Latin Typography** | Latin-first font stacks, Thai `letter-spacing: 0`, `line-height >= 1.7`, diacritic headroom, `size-adjust` | [typography-thai-latin.md](references/typography-thai-latin.md) |
| **Motion & Compositor** | 5 feel archetypes, GPU-only `transform`/`opacity`, View Transitions API, reduced-motion gates | [motion-tokens.md](references/motion-tokens.md), [compositor-smoothness.md](references/compositor-smoothness.md), [view-transitions-engine.md](references/view-transitions-engine.md) |
| **38 Archetypes & 75 Brands** | 30 visual + 8 ISA-101/GIS archetypes, 75 brand pairings, anti-hallucination extraction rules | [argon-design-archetypes.md](references/argon-design-archetypes.md), [brand-design-tokens.md](references/brand-design-tokens.md), [style-extraction.md](references/style-extraction.md) |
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
4. **Implementation & Deterministic QA:** Semantic HTML5, 10-state coverage and static linter audit. Browser execution is currently unavailable.

---

## Visual showcase

The source repository hosts the [historical examples and snapshots](https://github.com/methastrategy/medesign-skill/tree/main/examples). The CLI distribution omits the demo assets.

## ⚔️ Multi-Dimensional Competitive Comparison

| Dimension | `medesign` (v1.8.0) | Prompt-Only UI Skills | Static Markdown Checklists |
| :--- | :--- | :--- | :--- |
| **Execution Architecture** | **Pure Node.js Zero-Dep CLI + 68 Curated References** | System Prompt Text Only | Static Prose Guidelines |
| **Knowledge Retrieval** | **Active `medesign search` & `refs` Discovery Engine** | Manual Context Stuffing | Manual Browsing |
| **Verification Gate** | **5 Non-Overridable Hard Invariants + Static Q-Score** | LLM Self-Critique | Manual Inspection |
| **Repair Containment** | **Automatic apply disabled and preview unavailable** | Chat Re-prompts | Manual Editing |
| **CI/CD Code Scanning** | **OASIS SARIF v2.1.0 (`--format sarif`)** | None | None |
| **Browser Matrix** | **Browser execution unavailable during containment** | None | Manual DevTools |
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
  search <query>         Search archetypes, brands and knowledge references
                        Options: --json

  refs [query]           Browse or filter Tier 1-3 engineering reference modules
                        Options: --tier <1|2|3>, --json

  polish <file>          Repair diagnostic. Apply and preview unavailable.
  bolder <file>          Density diagnostic. Apply and preview unavailable.
  quiet <file>           Density diagnostic. Apply and preview unavailable.

  lint <file>            Lint HTML/CSS/JSX file with static pattern & semantic rules
                        Options: --format <text|json|sarif>
                                 --preset <apple|tesla|metha>
                                 --config <path> (unsupported in trust-floor mode)

  audit <file>           Browser audit currently unavailable
                        Options: --json

  snapshot <file>        Browser snapshot currently unavailable
                        Options: --out <dir>, --og (1200x630 banner), --viewports <list>

  tokens [export]        Export preset tokens to Tailwind, CSS, legacy JSON or DTCG 2025.10
                        Options: --preset <apple|tesla|metha|all>
                                 --format <tailwind|dtcg|css|all|dtcg-2025.10>
                                 --out <directory>

  presets [list|get]     Inspect available design system presets
                        Usage: medesign presets list
                               medesign presets get <preset-name>

  test [options]         Run source-checkout static test fixtures
                        Options: --browser (currently unavailable)

  doctor                 Verify local environment, Node.js, and Chrome/CDP availability

  help                   Display this help message
```

---


## Local package capabilities

The npm package includes seven CLI entry points, local search and references, static lint, token export, presets, and guarded diagnostics. The static fixture runner is available in a source checkout. Browser audit and snapshot require the separately provisioned readiness runtime and fixture. Safe Apply, live providers, and the comparative benchmark remain unavailable under the current scope.

Token export uses stdout by default. Pass --out with an explicit local directory to create new files. Existing files and linked directories are rejected. A forced interruption can leave an incomplete transaction. The transaction journal lists the new filenames and hashes, and a subsequent run in that directory stops for inspection. Existing tailwind, css, dtcg and all filenames and token value formats remain compatible. The legacy JSON layout is retained for existing consumers. Select --format dtcg-2025.10 for the verified typed token subset and use the .2025-10.json or .2025-10.srgb.json files. Native em letter spacing is retained in the vendor extension and legacy/CSS output. The typed subset supports same-type token aliases.

Packaging evidence covers the runtime named in the artifact report. CI and publication require their own verification and authorization.

### Reviewer quick check on Windows

Use the Windows x64 and Node v24.22.1 environment verified in the private artifact report. Put the review tarball in an empty working directory and use its SHA-256 from the same report revision. The commands create a fresh folder for each run. They use Node directly and leave the folder for inspection.

```powershell
$archive = Get-Item -LiteralPath './medesign-1.8.1.tgz'
$expected = (Read-Host 'Tarball SHA-256 from the matching private report').Trim()
if ($expected -notmatch '^[a-fA-F0-9]{64}$' -or (Get-FileHash -LiteralPath $archive.FullName -Algorithm SHA256).Hash -ne $expected) {
  throw 'Tarball SHA-256 mismatch'
}
$review = Join-Path (Get-Location).Path ('medesign-review-' + [guid]::NewGuid().ToString('N').Substring(0, 8))
New-Item -ItemType Directory -Path $review -ErrorAction Stop | Out-Null
tar.exe -xf $archive.Name -C (Split-Path -Leaf $review)
if ($LASTEXITCODE -ne 0) { throw 'Tarball extraction failed' }
$package = Join-Path $review 'package'
$cli = Join-Path $package 'bin/medesign.js'
node.exe $cli --help
if ($LASTEXITCODE -ne 0) { throw 'CLI help failed' }
$search = node.exe $cli search 38 --result-format v2 --json | ConvertFrom-Json
if ($LASTEXITCODE -ne 0 -or $search.status -ne 'MATCH' -or $search.bestMatch.id -ne '38') {
  throw 'Catalog lookup failed'
}
$fixture = Join-Path $package 'tests/visual-testbed.html'
$sarif = node.exe $cli lint $fixture --format sarif | ConvertFrom-Json
if ($LASTEXITCODE -notin @(0, 1) -or $sarif.version -ne '2.1.0' -or $sarif.runs[0].invocations[0].executionSuccessful -ne $true) {
  throw 'Static lint execution incomplete'
}
$tokens = Join-Path $review 'tokens'
node.exe $cli tokens export --preset apple --format dtcg-2025.10 --out $tokens
if ($LASTEXITCODE -ne 0 -or !(Test-Path -LiteralPath (Join-Path $tokens 'apple-tokens.2025-10.json') -PathType Leaf)) {
  throw 'Typed token export incomplete'
}
Write-Output 'PASS: reviewer quick check'
```

**PASS** means the selected local checks completed. Static lint can complete with findings; inspect the SARIF results for its verdict. **INCOMPLETE** means a required input, execution step, or prerequisite failed. **NOT_RUN** applies to npm installation, browser rendering, hosted CI, and release checks in this walkthrough. Use the targeted checks above for the extracted package. The source test runner and gamut suite belong to source verification with their own prerequisites.

## Evidence-ranked retrieval

Use medesign search or refs with --result-format v2 for positive evidence, ambiguity and explicit no-match results. The versioned JSON response exposes MATCH, UNCERTAIN, NO_MATCH and an explicit incomplete state when input or catalog validation fails. Without this option, CLI and JSON behavior remain compatible with earlier consumers. The new ranking searches local catalog data and does not fetch or synthesize brand tokens.

## 🛡️ Automated Quality Linter & Repair Containment

Use the installed SKILL.md for canonical routing and runtime boundaries. Review stays read-only. CLI lookup uses an already installed local executable and has a Markdown fallback.

Static lint uses built-in defaults. The CLI ignores JavaScript config files in the current directory and installed package. An explicit --config request returns an incomplete result with a nonzero exit. Use the built-in rules until a data-only migration is approved.

Historical generator and standalone extraction entry points exit before opening input, writing files or running Git. Their original implementations are retained in repository history. Use the checked-in catalog and presets.

### Static Rules & GitHub Code Scanning (`medesign lint`)

Static lint reports a scoped verdict. Q is a static heuristic. Browser behavior and release readiness require their own evidence. Failed child execution and incomplete reports return a nonzero status. JSON separates incomplete execution from completed findings. SARIF records invocation status and includes source positions when the detector can locate them.

Audit, snapshot and mesnapshot require a separately provisioned Linux readiness fixture. Ordinary invocations and test --browser remain unsupported. The readiness audit records rendered fixture observations with an incomplete design verdict. Snapshot writes one 800 × 600 PNG after verified cleanup. Static test and lint remain available. Doctor reports prerequisites and labels actual browser readiness unverified. The local SARIF compatibility check covers the emitted single-run record, known verdicts and selected fields. GitHub upload and full schema conformance require separate verification. The legacy blind benchmark is historical and disabled.

```bash
# Terminal report with line:column locations
medesign lint path/to/dashboard.html

# OASIS SARIF 2.1.0 for GitHub Code Scanning
medesign lint path/to/dashboard.html --format sarif > medesign-results.sarif
```

### Repair command compatibility

`polish`, `bolder` and `quiet` and their aliases `mepolish`, `mebolder` and `mequiet` are diagnostic-only. Automated changes are disabled. `--diff`, `--dry-run` and their combination report that preview is unavailable and return a nonzero status. Plain invocations and `--apply` are also rejected. These commands leave the target untouched and do not load project configuration or invoke a validator. Use `--help` or `-h` by itself for usage.

Update automation that expected automatic edits or a diff. Use your existing review process for any manual changes.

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

- [Knowledge Routing Guide (60 catalog references)](references/design-routing.md)
- [Roadmap & Product Architecture](https://github.com/methastrategy/medesign-skill/blob/main/docs/roadmap/FRONTEND-DESIGN-SKILL-ROADMAP.md)
- [Competitive Benchmark Synthesis](https://github.com/methastrategy/medesign-skill/blob/main/docs/audit/COMPETITIVE-BENCHMARK.md)
- [Standardized 8-Task Benchmark Suite](https://github.com/methastrategy/medesign-skill/blob/main/docs/benchmark/BENCHMARK-SUITE.md)
- [Initial Source Audit](https://github.com/methastrategy/medesign-skill/blob/main/docs/audit/INITIAL-SOURCE-AUDIT.md)
- [Contributing Guidelines](https://github.com/methastrategy/medesign-skill/blob/main/CONTRIBUTING.md) · [Security Policy](https://github.com/methastrategy/medesign-skill/blob/main/SECURITY.md)

## 📄 License

[MIT License](LICENSE) © 2026 Metha Tripraphankit
