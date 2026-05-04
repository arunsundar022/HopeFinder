export const C = {
  // Backgrounds
  bg:          "#F8FAFC",
  white:       "#FFFFFF",

  // Text
  soil:        "#0F172A",   // primary text / headings
  bark:        "#334155",   // body text

  // Accent (cerulean blue — replaces warm clay)
  clay:        "#0369A1",
  cream:       "#EFF6FF",   // light accent bg

  // Borders & dividers
  linen:       "#E2E8F0",

  // Secondary text
  slate:       "#64748B",

  // Success / Recruiting (deep emerald)
  sage:        "#065F46",
  sageMid:     "#10B981",
  sageLight:   "#ECFDF5",
  sageBorder:  "#A7F3D0",

  // Warning / Amber
  amber:       "#92400E",
  amberLight:  "#FFFBEB",
  amberBorder: "#FCD34D",

  // Error / Danger
  terra:       "#991B1B",
  terraLight:  "#FEF2F2",
  terraBorder: "#FECACA",
};

export const FONT_IMPORT = `@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Lora:ital,wght@0,500;1,500&display=swap');`;

export const BASE_CSS = `
  ${FONT_IMPORT}
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body { height: 100%; }
  body { font-family: 'Inter', 'DM Sans', sans-serif; color: ${C.soil}; background: ${C.bg}; -webkit-font-smoothing: antialiased; }
  input, textarea, select, button { font-family: inherit; background: #fff; color: ${C.soil}; }
  input::placeholder, textarea::placeholder { color: #94A3B8; }
`;
