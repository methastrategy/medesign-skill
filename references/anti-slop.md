# Hard Anti-Slop Bans & Direction-First Protocol

AI coding models gravitate toward a predictable "AI SaaS Slop" baseline when left unguided. Reject these patterns unless explicitly mandated by an existing brand system (and document any intentional exception with `medesign-skill-disable-next-line`).

---

## 1. Visual & Surface Slop (`MD301–MD305`)

| Rule | Banned Pattern | Why It Signals Slop | Craft Replacement |
| :--- | :--- | :--- | :--- |
| `MD301` | Purple / indigo / violet / fuchsia default gradients (`from-purple-*`, `from-indigo-*`, `linear-gradient(..., #6366f1, #a855f7)`) | Universal LLM "AI product" cliché | Solid calibrated surfaces, subtle 1–2% tonal warmth/coolness, or domain-authentic ink/paper accents |
| `MD302` | Dark-mode neon glow halos & floating blurred orbs (`box-shadow` blur `>= 20px` in cyan/purple/pink) | Synthetic "cyberpunk SaaS" noise that hurts legibility | Crisp `1px` hairline borders (`rgba(255,255,255,0.08)`), stepped surface luminance (`+4%` per layer) |
| `MD303` | `background-clip: text` gradient headlines (`bg-clip-text`) | Reduces contrast and looks like a 2023 prompt template | High-contrast solid ink (`>= 7:1` for display), weight/scale contrast, or restrained italic/accent word |
| `MD304` | Decorative `backdrop-filter: blur()` glassmorphism stacks | Overused translucent cards that wash out text contrast | Use `backdrop-filter` sparingly for true floating overlays (popovers/sticky headers) over high-contrast scrims |
| `MD305` | Colored `border-left` / `border-right` `>= 3px` (`border-l-4`) on every card | Visual crutch that fragments scanning rhythm | Clean `1px` full perimeter border or subtle top rule / background tint only for genuine status callouts |

---

## 2. Layout & Structural Slop (`MD308–MD309`)

| Rule | Banned Pattern | Why It Signals Slop | Craft Replacement |
| :--- | :--- | :--- | :--- |
| `MD308` | 3-column `icon-tile-stack` grids (rounded-square colored icon box stacked over `h3` + 2-line blurb) | Most recognizable AI landing-page filler | Asymmetric editorial split, interactive product preview, numbered specification list, or real workflow table |
| `MD309` | Nested cards-inside-cards (`rounded-* border` inside another bordered card) | Wastes padding, creates box-soup and visual clutter | Flatten hierarchy: use spacing, hairline dividers (`border-t`), or subtle surface tint shifts instead of inner boxes |
| — | Hero-metric cliché (`3` huge random stats `"99.9% / 10x / 24/7"` in identical pills) + centered-everything walls | Meaningless filler without hierarchy | Left-aligned editorial anchor for multi-line reading; reserve centered alignment for compact focal moments |

---

## 3. Typography Slop (`MD307`, `MD311`)

| Rule | Banned Pattern | Why It Signals Slop | Craft Replacement |
| :--- | :--- | :--- | :--- |
| `MD307` | Naked `font-family: 'Inter', sans-serif` / `Roboto` / `Arial` without CSS tokens or pairing | Generic default look | Define `--font-display` and `--font-body` tokens; pair expressive display with crisp body (plus Thai-safe fallback) |
| `MD311` | Flat heading scale (`h1 / body < 1.25×`) or skipped levels (`h1 → h3` without `h2`) | Weak visual hierarchy and broken screen-reader outline | Clear modular scale (`h1 >= 1.75×` on pages, `>= 1.35×` in dense apps) and sequential `h1 → h2 → h3` |
| — | Prose lines wider than `80ch` | Fatiguing eye tracking across wide viewports | Constrain reading columns to `55ch–72ch` (`max-width: 68ch`) |

---

## 4. Motion Slop (`MD306`)

| Rule | Banned Pattern | Why It Signals Slop | Craft Replacement |
| :--- | :--- | :--- | :--- |
| `MD306` | Overshoot `cubic-bezier` bounce (`y1 < 0` or `y2 > 1.05`) on UI controls, or `transition: all` | Cheesy, laggy, and triggers layout/paint thrashing | Physics-calibrated ease-out (`cubic-bezier(0.22, 1, 0.36, 1)`) and explicit properties (`transform, opacity`) |
| `MD313` | Ubiquitous `fade-in on scroll` on every section/card, text parallax, or scroll-jacking | Artificial "AI landing template" motion fatigue and scroll lag | Hero enters once cleanly on load; keep section content stable during scroll |

---

## 5. Copy & Data Slop (`MD310`)

- **Ban AI Marketing Clichés:** Never generate `"Supercharge"`, `"Elevate your"`, `"Seamless"`, `"Unlock the power"`, `"Next-gen"`, `"Game-changing"`, or `"✨ Powered by AI"` badges unless quoting user-supplied copy.
- **Fact & Synthetic Data Discipline:** Preserve real names, metrics, and copy. When prototyping without real data, label synthetic placeholders transparently — never invent fake testimonials or `"10,000+ teams trust us"` claims. Never disguise stock photography as a client's real product or team.
- **Domain-Appropriate Craft:** Reserve shaders, WebGL scenes, and dark-tech accents strictly for technical domains (Tech, AI, DevTools, Fintech, Hardware); non-tech businesses (cafes, clinics, hospitality, retail, real estate) use authentic photography, warm surface stepping, and clear typography.

---

## 6. Direction-First A/B Proposal Format

When proposing **Direction A vs Direction B** before coding a new page or redesign, keep it crisp (`<= 12` lines total) and concrete:
- **Direction A — `<Archetype Name>`:** Palette (`bg / surface / ink / accent`), Font pairing, Layout structure, `1` Signature craft detail.
- **Direction B — `<Archetype Name>`:** Genuinely different temperature, density, and layout structure (not the same design in two colors).
- State which one is **Recommended** and why in `1` sentence.
