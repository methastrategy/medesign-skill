<div align="center">

# ME-DESIGN v1.10.0

**The Open Frontend Design Engineering Skill, Active Knowledge Engine & Deterministic Quality Linter for AI Coding Assistants**

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](LICENSE)
[![CI Matrix](https://github.com/methastrategy/medesign-skill/actions/workflows/ci.yml/badge.svg)](https://github.com/methastrategy/medesign-skill/actions/workflows/ci.yml)
[![npm version](https://img.shields.io/npm/v/medesign.svg?color=emerald)](https://www.npmjs.com/package/medesign)
[![Node Version](https://img.shields.io/badge/node-%3E%3D18.0.0-brightgreen.svg)](https://nodejs.org/)
[![Zero Dependencies](https://img.shields.io/badge/dependencies-0%20runtime-teal.svg)](package.json)

Local design guidance, Thai-Latin text checks, token export and static lint.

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
# Search the bundled meDesign examples and guides
medesign search "cadastre survey" --result-format v2

# Browse the packaged reference modules
medesign refs --tier 1

# Or install globally for instant CLI aliases (melint, mepolish, mesearch, mesnapshot)
npm install -g medesign
```

### Build from one prompt

In Codex, try `$medesign ช่วยสร้าง Dashboard เปรียบเทียบผลทดสอบ EA`. On agents that expose the skill as a slash command, use `/medesign` with the same request. The skill can use project data or a clearly marked synthetic fixture, build a working comparison, and report what was verified. The [analytical dashboard guide](references/analytics-dashboard.md) covers chart, table and comparison behavior.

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
    E --> F[Load an example and relevant guides]
    F --> G[Semantic UI Synthesis + 10-State Coverage]
    C --> H[Verification Gate]
    G --> H
    H --> I["medesign lint"]
```

Use local search or the [design guide](references/design-routing.md) to choose a relevant starting point.

## What changed in 1.10.0

A scoped UI request can start a build in one turn. The catalog includes an analytical dashboard guide and examples for finding EA backtest workflows in Thai, English, and mixed queries. UI builds and edits use a rendered review and revision loop when an authorized isolated browser is available. Existing CLI flags and preset identifiers remain available.

## What changed in 1.9.0

Thai queries can find the relevant design guides more reliably. The package adds guides for [booking and checkout states](references/flow-and-state.md) and [component adoption](references/component-adoption.md), with print and PDF checks in the [executive reports guide](references/executive-reports.md). Existing CLI flags and preset identifiers remain available.

## Distribution changes since 1.8.2

The npm package ships original layout examples and task-specific meDesign references. Older brand match entries and guides with unresolved source evidence are outside the npm inventory. Results for those searches can change. Use `--result-format v2` for explicit no-match responses and the target project for authoritative brand data.

The compatibility identifiers `apple`, `tesla` and `metha` still select presets and produce the existing export filenames. They now contain original example values. Review the palette, typography, geometry and motion before replacing tokens in an existing app.

[Design brief](references/design-routing.md) · [Thai and Latin text](references/typography-thai-latin.md) · [Motion](references/motion-tokens.md) · [Verification](references/quality-gate.md) · [Decision brief](references/executive-reports.md)

## ⚡ Two-Level Workflow (Fast Path vs. Deep Path)

### 1. Fast Path — Focused Component & Style Tweaks
For small requests (*"fix button spacing"*, *"make this table responsive"*, *"adjust contrast"*):
- **Inspect:** Reads only the target component and local styles.
- **Act:** Applies the minimal surgical change preserving forms, routes, and business logic.
- **Verify:** Runs targeted `medesign lint` without forcing multi-question intake rituals.

### 2. Deep Path — New Surfaces & Product Redesigns
For major surfaces (*"build GIS dashboard"*, *"design fintech checkout"*, *"modernize legacy portal"*):
1. **Active Retrieval:** Runs `medesign search "<domain>" --result-format v2 --json` to find a relevant example and references.
2. **Context & Brief Intake:** Resolves mode (`new` / `revamp` / `like`), target surface, and constraints in at most one concise round.
3. **Deliberate Design Direction:** Proposes visual concept, compact palette, typography, and motion profile.
4. **Implementation & Deterministic QA:** Semantic HTML5, 10-state coverage and static linter audit. Browser execution is currently unavailable.

---

## Visual showcase

The source repository hosts the [historical examples and snapshots](https://github.com/methastrategy/medesign-skill/tree/main/examples). The CLI distribution omits the demo assets.

## 📦 Verified CLI Commands

```text
ME-DESIGN CLI v1.10.0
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
ME-DESIGN v1.10.0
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

- [Knowledge Routing Guide](references/design-routing.md)
- [Roadmap & Product Architecture](https://github.com/methastrategy/medesign-skill/blob/main/docs/roadmap/FRONTEND-DESIGN-SKILL-ROADMAP.md)
- [Competitive Benchmark Synthesis](https://github.com/methastrategy/medesign-skill/blob/main/docs/audit/COMPETITIVE-BENCHMARK.md)
- [Standardized 8-Task Benchmark Suite](https://github.com/methastrategy/medesign-skill/blob/main/docs/benchmark/BENCHMARK-SUITE.md)
- [Initial Source Audit](https://github.com/methastrategy/medesign-skill/blob/main/docs/audit/INITIAL-SOURCE-AUDIT.md)
- [Contributing Guidelines](https://github.com/methastrategy/medesign-skill/blob/main/CONTRIBUTING.md) · [Security Policy](https://github.com/methastrategy/medesign-skill/blob/main/SECURITY.md)

## 📄 License

[MIT License](LICENSE) © 2026 Metha Tripraphankit
