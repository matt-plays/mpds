import { readFileSync } from 'fs';
import { resolve } from 'path';
import { fluidValue, proportionalValue, writeOutput, cssHeader, ROOT } from './utils.js';

interface MetricsTokenGroup {
  [key: string]: {
    $type: string;
    $value: number;
    $extensions?: unknown;
  };
}

interface MetricsFile {
  'font-size': MetricsTokenGroup;
  space: MetricsTokenGroup;
  site: MetricsTokenGroup;
}

function readMetrics(filename: string): MetricsFile {
  return JSON.parse(
    readFileSync(resolve(ROOT, 'tokens', filename), 'utf-8'),
  );
}

/**
 * Extract a clean step name from a token key.
 * "font-size-2xs" → "2xs", "space-md" → "md", "space-16" → "16"
 */
function stepName(key: string, prefix: string): string {
  return key.replace(new RegExp(`^${prefix}-?`), '');
}

// T-shirt size → numeric space alias
const TSHIRT_ALIASES: Record<string, string> = {
  '2xs': '12',
  'xs': '16',
  'sm': '32',
  'md': '48',
  'lg': '80',
  'xl': '128',
  '2xl': '208',
  '3xl': '336',
};

// Breakpoint modes. Tablet token values are the fluid rule evaluated at a
// 1440px viewport: max(mobile, round(desktop * 1440 / FULL_SCALE_VW)).
const TABLET_MIN_VW = 1024;
const DESKTOP_MIN_VW = 1920;

/** True for numeric space keys like "space-16", false for "space-md". */
function isNumericSpace(key: string): boolean {
  return /^space-\d+$/.test(key);
}

export function buildMetrics(): void {
  const mobile = readMetrics('metrics-mobile.tokens.json');
  const tablet = readMetrics('metrics-tablet.tokens.json');
  const desktop = readMetrics('metrics-desktop.tokens.json');

  // Collect numeric space step names for dimension aliases
  const numericSteps: string[] = [];
  for (const key of Object.keys(desktop.space)) {
    if (key.startsWith('$') || !isNumericSpace(key)) continue;
    numericSteps.push(stepName(key, 'space'));
  }

  // ── Fluid output (clamp-based) ──
  const fluidLines: string[] = [];

  // Font sizes
  fluidLines.push('  /* Font Size */');
  for (const key of Object.keys(desktop['font-size'])) {
    if (key.startsWith('$')) continue;
    const step = stepName(key, 'font-size');
    const mVal = mobile['font-size'][key]?.$value;
    const dVal = desktop['font-size'][key]?.$value;
    if (mVal == null || dVal == null) continue;
    fluidLines.push(`  --mpds-font-size-${step}: ${proportionalValue(mVal, dVal)};`);
  }

  fluidLines.push('');

  // Numeric spacing (fluid values)
  fluidLines.push('  /* Spacing */');
  for (const key of Object.keys(desktop.space)) {
    if (key.startsWith('$') || !isNumericSpace(key)) continue;
    const step = stepName(key, 'space');
    const mVal = mobile.space[key]?.$value;
    const dVal = desktop.space[key]?.$value;
    if (mVal == null || dVal == null) continue;
    fluidLines.push(`  --mpds-space-${step}: ${proportionalValue(mVal, dVal)};`);
  }

  fluidLines.push('');

  // T-shirt size aliases
  fluidLines.push('  /* Spacing Aliases */');
  for (const [tshirt, numeric] of Object.entries(TSHIRT_ALIASES)) {
    fluidLines.push(`  --mpds-space-${tshirt}: var(--mpds-space-${numeric});`);
  }

  fluidLines.push('');

  // Dimension aliases
  fluidLines.push('  /* Dimensions */');
  for (const step of numericSteps) {
    fluidLines.push(`  --mpds-dimension-${step}: var(--mpds-space-${step});`);
  }

  fluidLines.push('');

  // Site layout (still interpolated between 480 and 1440)
  fluidLines.push('  /* Site Layout */');
  for (const key of Object.keys(desktop.site)) {
    if (key.startsWith('$')) continue;
    const mVal = mobile.site[key]?.$value;
    const dVal = desktop.site[key]?.$value;
    if (mVal == null || dVal == null) continue;
    fluidLines.push(`  --mpds-site-${key}: ${fluidValue(mVal, dVal)};`);
  }

  const fluidCSS =
    cssHeader('Responsive Metrics — Fluid (clamp)') +
    `:root {\n${fluidLines.join('\n')}\n}\n`;

  writeOutput(resolve(ROOT, 'dist/css/mpds-metrics-fluid.css'), fluidCSS);

  // ── Breakpoint output (media queries) ──
  const bpEntries = [
    {
      data: mobile,
      query: `@media (max-width: ${TABLET_MIN_VW - 1}px)`,
      label: 'Mobile',
    },
    {
      data: tablet,
      query: `@media (min-width: ${TABLET_MIN_VW}px) and (max-width: ${DESKTOP_MIN_VW - 1}px)`,
      label: 'Tablet',
    },
    {
      data: desktop,
      query: `@media (min-width: ${DESKTOP_MIN_VW}px)`,
      label: 'Desktop',
    },
  ];

  const bpBlocks: string[] = [];

  for (const bp of bpEntries) {
    const lines: string[] = [];
    lines.push(`  /* ${bp.label} */`);

    // Font sizes
    for (const key of Object.keys(bp.data['font-size'])) {
      if (key.startsWith('$')) continue;
      const step = stepName(key, 'font-size');
      lines.push(
        `    --mpds-font-size-${step}: ${bp.data['font-size'][key].$value}px;`,
      );
    }

    // Numeric spacing
    for (const key of Object.keys(bp.data.space)) {
      if (key.startsWith('$') || !isNumericSpace(key)) continue;
      const step = stepName(key, 'space');
      lines.push(
        `    --mpds-space-${step}: ${bp.data.space[key].$value}px;`,
      );
    }

    // T-shirt size aliases
    for (const [tshirt, numeric] of Object.entries(TSHIRT_ALIASES)) {
      lines.push(
        `    --mpds-space-${tshirt}: var(--mpds-space-${numeric});`,
      );
    }

    // Dimension aliases
    for (const step of numericSteps) {
      lines.push(
        `    --mpds-dimension-${step}: var(--mpds-space-${step});`,
      );
    }

    // Site
    for (const key of Object.keys(bp.data.site)) {
      if (key.startsWith('$')) continue;
      lines.push(
        `    --mpds-site-${key}: ${bp.data.site[key].$value}px;`,
      );
    }

    bpBlocks.push(`${bp.query} {\n  :root {\n${lines.join('\n')}\n  }\n}`);
  }

  const bpCSS =
    cssHeader('Responsive Metrics — Breakpoints') +
    bpBlocks.join('\n\n') +
    '\n';

  writeOutput(
    resolve(ROOT, 'dist/css/mpds-metrics-breakpoints.css'),
    bpCSS,
  );
}
