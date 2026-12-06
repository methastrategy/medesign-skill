# Layout Architecture & 5-State Completeness

## 1. Information Architecture & Density
- Organize every view around the user's **primary task** rather than decorative chrome.
- On data-dense dashboards (`MD101`), avoid cramped uniform Bento grids (`> 6` equal-weight cards competing at once); anchor 1 primary chart/table and subordinate secondary metrics.
- Keep navigation labels, primary CTAs, and destructive actions visually distinct and reachable on narrow viewports (`>= 320px`).

## 2. Mandatory 5 Interactive States
Every interactive view or data-driven component must handle all 5 states cleanly (no dead buttons `MD004`):
1. **Default:** Real or clearly labeled synthetic data with clear visual hierarchy.
2. **Loading:** Structural skeleton matching final layout dimensions (prevent CLS) or inline button spinner with `disabled` guard.
3. **Empty:** Clear explanation of why nothing is shown + 1 primary next action (no generic sad-face filler).
4. **Error:** Specific failure reason in plain language + concrete retry/recovery control, preserving user input.
5. **Disabled:** Distinct muted contrast + `disabled`/`aria-disabled` semantics and clear prerequisite cue when helpful.
