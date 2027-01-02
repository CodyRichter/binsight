export const colorTokens = {
  ground: { light: "#eef0f1", dark: "#111315" },
  surface: { light: "#ffffff", dark: "#1b1e21" },
  fill: { light: "#eceff1", dark: "#2a2f34" },
  hover: { light: "#dfe4e7", dark: "#363c42" },
  "ground-hover": { light: "#e3e7ea", dark: "#1f2327" },
  "ground-line": { light: "#d3d8dc", dark: "#30353a" },
  lit: { light: "#ffffff", dark: "#30363c" },
  ink: { light: "#14171a", dark: "#eef0f1" },
  muted: { light: "#55606a", dark: "#a3acb4" },
  hairline: { light: "#dde1e4", dark: "#30353a" },
  "control-border": { light: "#7c8791", dark: "#6b757e" },
  accent: { light: "#ffd21f", dark: "#ffd21f" },
  "accent-hover": { light: "#f2c200", dark: "#ffdd55" },
  "on-accent": { light: "#14171a", dark: "#14171a" },
  focus: { light: "#14171a", dark: "#ffd21f" },
  inverse: { light: "#14171a", dark: "#eef0f1" },
  "on-inverse": { light: "#ffffff", dark: "#1b1e21" },
  label: { light: "#ffffff", dark: "#e9ebe6" },
  danger: { light: "#b3261e", dark: "#ff8a80" },
  "on-danger": { light: "#ffffff", dark: "#14171a" },
  waiting: { light: "#d32f2f", dark: "#d32f2f" },
  "on-waiting": { light: "#ffffff", dark: "#ffffff" },
  out: { light: "#1f5fbf", dark: "#8ab4ff" },
  scrim: { light: "rgba(20,23,26,0.45)", dark: "rgba(0,0,0,0.6)" },
} as const;

export type ColorToken = keyof typeof colorTokens;

export const shadowOverlay = {
  light: "0 8px 24px rgba(20,23,26,0.18)",
  dark: "0 8px 24px rgba(0,0,0,0.5)",
} as const;

// Shades 5 and 6 are accent and accent-hover; the rest only fill out the scale Mantine requires.
export const accentScale = [
  "#fffbe0",
  "#fff4b8",
  "#ffec8a",
  "#ffe35c",
  "#ffda38",
  "#ffd21f",
  "#f2c200",
  "#c9a100",
  "#a08000",
  "#786000",
] as const;

export const fontFamilies = {
  sans: "'Atkinson Hyperlegible Next Variable', system-ui, sans-serif",
  mono: "'Atkinson Hyperlegible Mono Variable', ui-monospace, monospace",
} as const;

export const typeStyles = {
  "text-title": { size: "1.75rem", lineHeight: "2.25rem", weight: 700 },
  "text-title-phone": { size: "1.625rem", lineHeight: "2rem", weight: 700 },
  "text-state": { size: "1.25rem", lineHeight: "1.75rem", weight: 650 },
  "text-heading": { size: "1.125rem", lineHeight: "1.5rem", weight: 700 },
  "text-body-strong": { size: "1rem", lineHeight: "1.5rem", weight: 650 },
  "text-body": { size: "1rem", lineHeight: "1.5rem", weight: 400 },
  "text-tree": { size: "0.9375rem", lineHeight: "1.25rem", weight: 400 },
  "text-small": { size: "0.875rem", lineHeight: "1.25rem", weight: 400 },
  "text-nav": { size: "0.875rem", lineHeight: "1rem", weight: 500 },
  code: { size: "0.875rem", lineHeight: "1.25rem", weight: 500 },
} as const;

export const space = {
  xs: "4px",
  sm: "8px",
  md: "12px",
  lg: "16px",
  xl: "24px",
  "2xl": "32px",
} as const;

export const radius = { sm: "2px", md: "6px", photo: "8px", badge: "10px", lg: "12px" } as const;

export const sizes = {
  "touch-min": "48px",
  "touch-min-mouse": "40px",
  "slim-mouse": "32px",
  gutter: "16px",
  "gutter-wide": "32px",
  "row-min": "64px",
  "bar-height": "64px",
  "nav-height": "64px",
  "content-max": "720px",
  "list-max": "680px",
  "nav-width": "240px",
  "nav-width-rail": "64px",
  "pane-width": "288px",
  "pane-width-min": "240px",
  "pane-width-max": "560px",
  "gate-width": "360px",
} as const;

// Mantine requires an xs size; it matches sm so that no text is smaller than 14px.
export const fontSizes = {
  xs: typeStyles["text-small"].size,
  sm: typeStyles["text-small"].size,
  md: typeStyles["text-body"].size,
  lg: typeStyles["text-heading"].size,
  xl: typeStyles["text-title"].size,
} as const;

export const lineHeights = {
  xs: typeStyles["text-small"].lineHeight,
  sm: typeStyles["text-small"].lineHeight,
  md: typeStyles["text-body"].lineHeight,
  lg: typeStyles["text-heading"].lineHeight,
  xl: typeStyles["text-title"].lineHeight,
} as const;

export function token(name: ColorToken): string {
  return `var(--bs-${name})`;
}
