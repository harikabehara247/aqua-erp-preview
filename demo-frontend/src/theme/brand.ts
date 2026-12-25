/**
 * White-label branding. Nothing about the product owner is hardcoded in screens:
 * every name, logo and tagline comes from here, and each value can be set per
 * deployment with an environment variable at build time.
 *
 * CRA:  REACT_APP_BRAND_NAME=... npm run build
 * Vite: VITE_BRAND_NAME=...      npm run build
 */
const env = (key: string): string | undefined => {
  // CRA inlines process.env.REACT_APP_*; Vite exposes import.meta.env.VITE_*.
  // @ts-ignore -- `process.env` is inlined by CRA at build time
  const p = (typeof process !== "undefined" && (process as any).env) || {}; // eslint-disable-line
  const v = (typeof import.meta !== "undefined" && (import.meta as any).env) || {};
  return p[`REACT_APP_${key}`] ?? v[`VITE_${key}`];
};

export const brand = {
  /** Product name shown in the side menu, login page and browser tab. */
  name: env("BRAND_NAME") || "Aqua ERP",
  /** Short line under the product name. */
  tagline: env("BRAND_TAGLINE") || "Enterprise suite",
  /** Optional logo image URL (square, 64px+). Empty = built-in wave mark. */
  logoUrl: env("BRAND_LOGO_URL") || "",
  /** Main brand color: dashboard, login button, links. Module colors stay as defined in modules.ts. */
  primary: env("BRAND_PRIMARY") || "#0B4F6C",
  /** Footer text. */
  footer: env("BRAND_FOOTER") || "",
};

export type Brand = typeof brand;
