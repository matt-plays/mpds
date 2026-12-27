# Changelog

## 0.2.0

### Changed

- **Fluid metrics now scale in proportion to the window.** Every fluid `--mpds-font-size-*` and `--mpds-space-N` token in `css/mpds-metrics-fluid.css` is `clamp(MOBILE, DESKTOP * 100 / 2125 vw, DESKTOP)`: one `vw` term, no px offset, desktop size reached at a 2125px viewport instead of 1440px. Sites will render smaller than before at any width under 2125px.
- **Lower mobile font sizes for 6xl–12xl:** 6xl 28 → 26, 7xl 32 → 28, 8xl 36 → 32, 9xl 40 → 34, 10xl 44 → 36, 11xl 48 → 40, 12xl 54 → 44. These also apply to the Mobile mode of `css/mpds-metrics-breakpoints.css`, which reads the same tokens. Desktop font sizes and all spacing values are unchanged.
- **Breakpoint file brought in line with the fluid rule.** `css/mpds-metrics-breakpoints.css` modes move from ≤767 / 768–1279 / ≥1280 to Mobile ≤1023, Tablet 1024–1919, Desktop ≥1920. Tablet font sizes and spacing are now the fluid rule at a 1440px window, `max(mobile, round(desktop × 1440 / 2125))`, so every Tablet value is lower than before. Mobile and Desktop values are unchanged apart from the mobile font sizes above.

### Unchanged

- `--mpds-space-0` and `--mpds-space-1` stay fixed; spacing aliases and `--mpds-dimension-*` follow the numeric space tokens.
- The `--mpds-site-*` tokens still assume the old 480–1440px range and are left for a separate decision.

### Figma

The Mobile mode of the metrics variables must be updated to the new 6xl–12xl sizes, and the Tablet mode to the new font-size and numeric space values in `tokens/metrics-tablet.tokens.json`, or the next export will revert them.
