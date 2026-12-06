# Motion Craft & Physics Restraint

## 1. Timing & Easing Principles
- **Purposeful Only:** Motion must clarify spatial origin, state change, or feedback — never decorate idle screens.
- **Default Curves:**
  - **Enter / UI Response:** `cubic-bezier(0.22, 1, 0.36, 1)` (swift start, crisp settle — zero overshoot bounce).
  - **Exit / Dismiss:** `cubic-bezier(0.4, 0, 1, 1)` (faster out than in: `120–160ms`).
  - **Standard Micro-Interaction:** `150–220ms`; layout/panel transitions `220–320ms`. Anything `> 400ms` for routine UI feels sluggish.
- **Banned (`MD306`):** Never use overshoot bounce curves (`y1 < 0` or `y2 > 1.05`) on buttons, cards, or modals, and never write `transition: all` / `transition-all`.
- **Banned (`MD313`):** Hero enters once cleanly on load; never attach scroll-triggered fade-in (`data-aos`, `whileInView`, `scroll-reveal`) to every card/section, parallax to body text, or scroll-jacking.

## 2. Compositor & Accessibility Invariants
- Animate **only GPU-composited properties**: `transform` (`translate`, `scale`, `rotate`) and `opacity`. Never animate `width`, `height`, `top`, `left`, `margin`, or `padding`.
- Keep button press feedback subtle (`scale(0.98)` max, never `scale(1.15)` which shifts layout/hit-targets — `MD003`).
- **Reduced Motion (`MD002`):** Always respect `@media (prefers-reduced-motion: reduce)` by collapsing non-essential motion to instant opacity fades or `0.01ms` transitions.
