# Changelog

## 0.2.0

### Changed

- **Fluid metrics now scale in proportion to the window.** Every fluid `--mpds-font-size-*` and `--mpds-space-N` token in `css/mpds-metrics-fluid.css` is `clamp(MOBILE, DESKTOP * 100 / 2125 vw, DESKTOP)`: one `vw` term, no px offset, desktop size reached at a 2125px viewport instead of 1440px. Sites will render smaller than before at any width under 2125px.
- **Lower mobile font sizes for 6xl–12xl:** 6xl 28 → 26, 7xl 32 → 28, 8xl 36 → 32, 9xl 40 → 34, 10xl 44 → 36, 11xl 48 → 40, 12xl 54 → 44. These also apply to the Mobile mode of `css/mpds-metrics-breakpoints.css`, which reads the same tokens. Desktop font sizes and all spacing values are unchanged.

### Unchanged

- `--mpds-space-0` and `--mpds-space-1` stay fixed; spacing aliases and `--mpds-dimension-*` follow the numeric space tokens.
- `--mpds-site-container-width`, `--mpds-site-viewport-width` and `--mpds-site-page-padding` still interpolate between 480px and 1440px.
- The breakpoint file keeps its ≤767 / 768–1279 / ≥1280 modes and its tablet and desktop values.

### Figma

The Mobile mode of the metrics variables must be updated to the new 6xl–12xl sizes, or the next export will revert them.
