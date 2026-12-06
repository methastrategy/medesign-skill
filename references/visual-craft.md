# Visual Craft & Optical Discipline

## 1. Hierarchy & Spacing Rhythm
- Establish clear **3-level focal hierarchy** per viewport: Primary anchor (task/headline) → Secondary context/controls → Tertiary metadata.
- Use a consistent spacing scale (`4px` base: `4, 8, 12, 16, 24, 32, 48, 64, 96`). Inner padding must always be `<=` outer gap between sibling groups (proximity principle).
- **Concentric Geometry (`MD103`):** When rounding a nested element inside a padded container, match optical curvature: `innerRadius = max(0, outerRadius - padding)`.

## 2. Color, Surface Stepping & Dark Mode
- **Surface Hierarchy (Light & Dark):** Step elevation by subtle luminance shifts (`2–5%` in light mode, `3–6%` in dark mode) + `1px` crisp hairlines rather than heavy drop shadows.
- **Dark Mode Discipline:** Avoid pure `#000000` voids paired with `#ffffff` glare. Use deep charcoal/slate (`#0b0d10`–`#14171c`) with `#e8eaed` primary ink and `#9aa0a6` secondary ink.
- **Contrast Floor:** Normal text `>= 4.5:1`, large text (`>= 18.66px` bold or `>= 24px`) and UI borders/icons `>= 3.0:1`. Never place muted gray text on colored surfaces.
- **Color Interpolation (`MD102`):** Prefer `oklch` / `oklab` for perceptual uniformity when mixing or stepping palette ramps.

## 3. Responsive & Optical Safeguards
- Use `100dvh` / `min-h-dvh` instead of raw `100vh` (`MD104`) so mobile browser chrome never clips bottom actions.
- Keep `overflow-x: hidden` leaks at zero down to `320px` width and up to `200%` browser zoom.
- Never scramble DOM order vs visual order with CSS `order` (`MD105`); keep DOM sequence logical for keyboard and screen-reader navigation.
