# KNOWLEDGE_REGISTRY.md — ME-DESIGN Skill

> Fact Tuple Format: **Finding | Source | Revision | Scope**  
> Updated: 2026-11-29 · Maintainer: methastrategy

---

## KR-001 — spawnSync Non-Zero Exit Is Not an Exception

| Field | Value |
|---|---|
| **Finding** | `spawnSync` returning a non-zero exit code (e.g., Chrome/Puppeteer unavailable in CI) does NOT throw. Guards using `try/catch` miss these failures. Test must check `result.status !== 0` directly and branch on `process.env.CI` or a `browserUnavailable` flag to skip/pass-through, not auto-fail. |
| **Source** | GitHub Actions run `46267423541` — `test-cli.js` snapshot block failed on Ubuntu because assertion was outside catch scope |
| **Revision** | `501dca3` — fix(ci): skip snapshot when browser unavailable |
| **Scope** | `tests/test-cli.js` snapshot assertions; any CI test that runs headless browser commands via `spawnSync` |

---

## KR-002 — npm `"files"` Whitelist Must Be Explicit Sub-Paths

| Field | Value |
|---|---|
| **Finding** | Listing a bare parent directory (e.g., `"docs"`) in `package.json` `"files"` array includes ALL descendants, including private research drafts and personal blueprints. Always enumerate explicit sub-directories: `"docs/audit"`, `"docs/benchmark"`, `"docs/architecture"`, `"docs/roadmap/FRONTEND-DESIGN-SKILL-ROADMAP.md"`. Never list a parent that contains private subtrees. |
| **Source** | Tarball dry-run revealed `docs/research/` and `docs/roadmap/meBall_MASTER_BLUEPRINT.md` were included |
| **Revision** | `501dca3` — package.json files whitelist corrected |
| **Scope** | `package.json "files"` for all ME-DESIGN packages; also `test-behavioral-matrix.js` assertion: `no bare "docs" entry` |

---

## KR-003 — npm Automation Token vs 2FA User Token for CI Publish

| Field | Value |
|---|---|
| **Finding** | GitHub Actions `npm publish` requires the `NPM_TOKEN` repo secret to be an **npm Automation token** (created at npmjs.com → Access Tokens → Granular Access / Classic → Automation). A regular user token that requires 2FA OTP will fail with `E401` or be blocked by npm's 2FA-bypass deprecation policy (see `gh.io/npm-gat-bypass2fa-deprecation`). |
| **Source** | Email notification: "Publish to npm - v1.7.0 (c33e04b)" failure; npm login screen mentioning bypass restriction |
| **Revision** | Workflow `publish.yml` confirmed; first successful CI publish was local `npm publish --access public` by user |
| **Scope** | `.github/workflows/publish.yml`; repo secret `NPM_TOKEN`; any CI environment publishing to npm |

---

## KR-004 — Personal Project Refs in Tier 4 Archive: Acceptable With Clear Labeling

| Field | Value |
|---|---|
| **Finding** | References like `references/mesurv-dna.md` and `references/ui-ux-vocabulary-vault.*` carry project codenames (MESURV) that are historically anchored. These are acceptable as Tier 4 archived reference material when: (a) they contain no credentials, local Windows paths, or user-identifying tokens; (b) clearly labeled as `Tier 4 — Archived / Legacy DNA` in `design-routing.md`; (c) not auto-loaded by SKILL.md. |
| **Source** | Leak scan during QA/QC audit — grep for `C:\\Users`, API keys, etc. → 0 hits; `MESURV` string confirmed as provenance label only |
| **Revision** | `31242c4` — public skill v1.8.0 |
| **Scope** | `references/design-routing.md` Tier 4 table; `references/mesurv-dna.md` |

---

## KR-005 — Git Explicit Staging Invariant: Never `git add -A` in Mixed Workspaces

| Field | Value |
|---|---|
| **Finding** | Repositories with intentionally untracked personal files (`docs/research/`, `docs/roadmap/meBall_MASTER_BLUEPRINT.md`, `user-profile.json`) must ALWAYS use `git add -- <explicit file> <explicit file>`. Running `git add -A` or `git add .` would silently commit personal data. This is enforced at every commit in this workspace. |
| **Source** | Established during medesign-skill public sanitization session (2026-11) |
| **Revision** | Applies from `a8d2987` onward |
| **Scope** | All commits in `D:\METHA\Projects\meSkills\medesign` |

---

## KR-006 — SKILL.md Body Budget: 6,000 Chars / Description 220 Chars

| Field | Value |
|---|---|
| **Finding** | Antigravity skill governance enforces ≤6,000 chars for SKILL.md body and ≤220 chars for the YAML `description`. The `test-behavioral-matrix.js` assertion validates this automatically. At v1.8.0 the file is 5,298 chars (body) and 209 chars (description) — leaving headroom for future additions without hitting the limit. |
| **Source** | `C:\Users\hotme\.gemini\config\skills\medesign\SKILL.md`; `tests/test-behavioral-matrix.js` assertion "canonical skill stays within load budget" |
| **Revision** | `31242c4` |
| **Scope** | `SKILL.md`; enforced by `verify_invariants.cjs` (23/23 skills pass) |

---

## KR-007 — `run_command` CWD Mismatch: Always Use `run_workflow(Cwd=...)`

| Field | Value |
|---|---|
| **Finding** | The active Antigravity workspace is `d:\METHA\Projects\medesign` (non-existent directory). All shell commands must be executed via `run_workflow(Cwd="D:\\METHA\\Projects\\meSkills\\medesign", ...)` using Python `subprocess.run(..., shell=True)`. Direct `run_command` calls will fail with "no such directory". |
| **Source** | Repeated `run_command` failures during medesign-skill session |
| **Revision** | Established 2026-11 |
| **Scope** | All agent shell invocations in this conversation and future medesign-skill sessions |

---

## KR-008 — Active Retrieval Pattern: `design-routing.md` as 4-Tier Router

| Field | Value |
|---|---|
| **Finding** | SKILL.md must NOT list all 68 reference modules inline. Instead, it loads `references/design-routing.md` first, which contains a 4-tier routing table (T1 always-load → T4 archived). This keeps SKILL.md within budget while guaranteeing full knowledge access. Any new reference file added to the repo must be registered in `design-routing.md` and `catalog.json` (60 references). |
| **Source** | SKILL.md v1.8.0 §2 "Active Reference Retrieval Engine"; `references/design-routing.md` |
| **Revision** | `31242c4` |
| **Scope** | `SKILL.md`, `references/design-routing.md`, `references/catalog.json` |

---

## KR-009 — Exploratory AI QA: Explore-Compile-Replay & Mobile Runner Tradeoffs

| Field | Value |
|---|---|
| **Finding** | Persona-driven exploratory AI agents (`mobile-agent-testers` v0.2.0) catch non-functional regressions (200% font scaling, RTL mirroring, broken flows) without brittle selectors, but incur non-determinism and per-device token cost (`~$0.15–$0.55/device`). Adopt the **Explore-Compile-Replay (ECR)** split: explore with AI once, compile discovered bug paths into deterministic tests (Playwright for Web, Maestro for Mobile), and replay at 0 tokens in CI. Reserve `mobile-agent-testers` itself for native/hybrid mobile binaries (Flutter/RN/Expo/Swift/Kotlin/Capacitor/MAUI); note that free GitHub Actions runners apply only to public repos (private macOS runners for iOS burn minutes fast) and CI artifact encryption does not redact `stdout` logs. |
| **Source** | External intake audit of `pierridotite/mobile-agent-testers` (`v0.2.0`, MIT, released 2026-11-16) vs `medesign` v1.8.1 & `review` skill |
| **Revision** | `v0.2.0` (`pierridotite/mobile-agent-testers`) — evaluated 2026-11-29 |
| **Scope** | UI/QA testing strategy across `medesign` (`quality-gate.md`, `browser-audit.js`), `review` (`e2e-playwright-testing.md`), and any future mobile app repos |

---

*Last audit: QA/QC review pass (2026-11-29) — 0 failures across 125 assertions.*

## Legacy generator quarantine

| What | Why | How | Scope |
|---|---|---|---|
| Legacy writers are inactive | Older writers could replace canonical data or write outside this checkout | Entry points return `UNSUPPORTED` before I/O. Prior source remains in history. | WP-07 legacy catalog, router, extraction and migration scripts |

## Catalog authority and provenance

| What | Why | How | Scope |
|---|---|---|---|
| The checked-in catalog is the record authority | Preserve existing IDs and consumers | The guarded builder validates a lossless copy in an explicitly marked disposable directory | WP-10 and catalog readers |
| Source status and redistribution rights are recorded independently | Record presence alone does not establish ownership | Record local source locators where observed and retain UNKNOWN for unverified rights | Catalog entries, WP-19 package rights review |

## Lint evidence and CLI usage errors

| What | Why | How | Scope |
|---|---|---|---|
| Mask comments after balanced SVG or MathML | Comment text can create false interactive-state evidence or false findings | Restore HTML comment masking after the foreign boundary and retain conservative suppression authorization | Static HTML lint |
| Serialize lint usage errors at the linter | Callers need stdout and exit status to distinguish incomplete runs from findings | Route lint options through the linter for JSON and SARIF output | medesign lint and melint |

## Discovery aliases and reference evidence

| What | Why | How | Scope |
|---|---|---|---|
| Normalize alias keys and queries the same way | NFKC can change the Thai spelling used during lookup, so a raw map key can miss the normalized query | Apply the existing lookup normalization to alias keys before expansion | Thai aliases in v2 search and refs |
| Keep reference identity separate from topical evidence | Shared filename words can suggest the wrong guide, such as motion for an external brand token query | Keep exact path lookup and rank topical evidence from the title and editorial metadata | v2 guide discovery |

## Catalog version and provenance

| What | Why | How | Scope |
|---|---|---|---|
| Provenance versions follow the catalog version | The validator checks every provenance record against the release catalog version | Update all provenance versions with the catalog version and preserve source locators and rights decisions | Version bumps for the bundled catalog |
