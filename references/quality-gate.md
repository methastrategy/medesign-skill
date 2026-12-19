# Quality Gate & Verification Policy (`MD001–MD312`)

Run `node <skill-root>/bin/medesign-skill.js lint <file> --format json` after modifying UI files. Report static lint, browser DOM audit, and manual design judgment separately — never claim checks you did not run.

---

## 1. Rule Matrix & Hybrid Enforcement

**Passing Floor:** `passed === true` requires **`0` Hard Errors** (`MD001–MD005`, `MD312`) **and** `qScore >= 75.0`.

| Rule ID | Category | Severity | Q-Penalty | Suppressible? | What It Enforces |
| :--- | :--- | :---: | :---: | :---: | :--- |
| `MD001` | Hard Invariant | `error` | Hard Fail | **No** | `:focus-visible` present when outline is suppressed |
| `MD002` | Hard Invariant | `error` | Hard Fail | **No** | `@media (prefers-reduced-motion: reduce)` support |
| `MD003` | Hard Invariant | `error` | Hard Fail | **No** | No oversized hover/active `scale(>1.08)` hit-target shift |
| `MD004` | Hard Invariant | `error` | Hard Fail | **No** | No dead interactive buttons without action/handler |
| `MD005` | Hard Invariant | `error` | Hard Fail | **No** | `@media (forced-colors: active)` visible focus ring |
| `MD101–106` | Optical / Layout | `warning`/`info` | `-3` to `-5` | Yes | Dashboard density, `oklch` gamut, concentric radius, `100dvh`, DOM order, slider clearance |
| `MD201` | Editorial | `info` | `0` | Yes | Em-dash punctuation advisory |
| `MD301` | Anti-Slop | `warning` | `-10` | Yes | No default purple/indigo/violet AI gradients |
| `MD302` | Anti-Slop | `warning` | `-10` | Yes | No decorative dark neon glow halos (`blur >= 20px`) |
| `MD303` | Anti-Slop | `warning` | `-8` | Yes | No `background-clip: text` gradient headlines |
| `MD304` | Anti-Slop | `warning` | `-8` | Yes | No repeated decorative `backdrop-filter: blur()` stacks |
| `MD305` | Anti-Slop | `warning` | `-8` | Yes | No thick `border-left`/`border-right` side-tab strips |
| `MD306` | Anti-Slop | `warning` | `-8` | Yes | No overshoot bounce `cubic-bezier` or `transition: all` |
| `MD307` | Anti-Slop | `info` | `-5` | Yes | No naked `Inter`/`Roboto`/`Arial` default without tokens |
| `MD308` | Anti-Slop | `warning` | `-8` | Yes | No `>= 3` repeated `icon-tile-stack` feature cards |
| `MD309` | Anti-Slop | `warning` | `-8` | Yes | No nested cards-inside-cards |
| `MD310` | Anti-Slop | `info` | `-5` | Yes | No dense AI marketing buzzwords (`>= 3` hits) |
| `MD311` | Anti-Slop / A11y | `warning` | `-10` | Yes | No skipped heading levels (`h1 → h3`) or missing `h1` |
| `MD312` | **Hard Invariant** | **`error`** | **Hard Fail** | **No** | No explicit interactive controls `< 36px` (`< 44px` in browser audit) |
| `MD313` | Anti-Slop | `warning` | `-8` | Yes | No ubiquitous scroll-reveal fade-in, text parallax, or scroll-jacking |

---

## 2. Documented Suppression Syntax

Use inline comments **only** for intentional brand exceptions on suppressible rules (`MD101–MD311`), always including `-- <reason>`:
- CSS: `/* medesign-skill-disable-next-line MD301 -- Brand hero uses custom violet ink */`
- HTML: `<!-- medesign-skill-disable-next-line MD304 -- Sticky glass header over map -->`

Suppressions targeting `MD001–MD005` or `MD312` are **rejected** by the linter.

---

## 3. Browser Audit (`medesign-skill audit <file> --json`)

When headless Chrome is available and authorized, inspect rendered output at `1440px` (Desktop) and `390px` (Mobile), and review `domSlopChecks`:
- **Hard Errors:** computed contrast `< 4.5:1` (`< 3.0:1` large) and interactive controls `< 44×44px`
- **Warnings:** prose `<p>` measure `> 80ch`, `h1 / body < 1.25×`, gray-on-color text
