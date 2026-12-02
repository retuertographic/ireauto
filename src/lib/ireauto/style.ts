import type { CSSProperties } from "react";
import type { Bg, Typo } from "./types";

const px = (v?: string | number | null) => {
  if (v === undefined || v === null) return null;
  const n = typeof v === "number" ? v : parseFloat(v);
  return Number.isFinite(n) ? n : null;
};

/** Fluid value interpolating between the mobile (390px) and desktop (1200px+) measurements. */
export function fluid(d?: string | number | null, m?: string | number | null): string | undefined {
  const D = px(d);
  const M = px(m ?? d);
  if (D === null) return M === null ? undefined : `${M}px`;
  if (M === null || Math.abs(D - M) < 0.5) return `${D}px`;
  const lo = Math.min(D, M);
  const hi = Math.max(D, M);
  return `clamp(${lo}px, calc(${M}px + ${+(D - M).toFixed(2)} * (100vw - 390px) / 810), ${hi}px)`;
}

const FONT_VARS: Record<string, string> = {
  Ubuntu: "var(--font-ubuntu), Helvetica, Arial, sans-serif",
  Lato: "var(--font-lato), Helvetica, Arial, sans-serif",
  Teko: "var(--font-teko), Helvetica, Arial, sans-serif",
  Montserrat: "var(--font-montserrat), Helvetica, Arial, sans-serif",
  Rubik: "var(--font-rubik), Helvetica, Arial, sans-serif",
  "Open Sans": "var(--font-open-sans), Helvetica, Arial, sans-serif",
  "Roboto Slab": "Georgia, serif",
  Roboto: "var(--font-roboto), Helvetica, Arial, sans-serif",
  Oswald: "var(--font-oswald), Helvetica, Arial, sans-serif",
  Merriweather: "var(--font-merriweather), Georgia, \"Times New Roman\", serif",
  Nunito: "var(--font-open-sans), Helvetica, Arial, sans-serif",
};

export const font = (f?: string) => (f ? FONT_VARS[f] ?? `${f}, var(--font-open-sans), sans-serif` : undefined);

/** Mobile-first readability floor: never let body copy fall below 15px on phones. */
function bodySizeM(t: Typo) {
  const m = px(t.fontSizeM ?? t.fontSize);
  return m !== null && m < 15 ? "15px" : (t.fontSizeM ?? t.fontSize);
}

/** Maximum heading size on phones so long Spanish words never overflow (was a common issue on the live site). */
function headingSizeM(t: Typo) {
  const m = px(t.fontSizeM ?? t.fontSize);
  return m !== null && m > 40 ? "40px" : (t.fontSizeM ?? t.fontSize);
}

export function typoVars(prefix: string, t?: Typo | null): Record<string, string> {
  if (!t) return {};
  const v: Record<string, string | undefined> = {
    [`--${prefix}-ff`]: font(t.fontFamily),
    [`--${prefix}-fs`]: fluid(t.fontSize, prefix === "p" ? bodySizeM(t) : headingSizeM(t)),
    [`--${prefix}-fw`]: t.fontWeight,
    [`--${prefix}-c`]: t.color,
    [`--${prefix}-tt`]: t.textTransform && t.textTransform !== "none" ? t.textTransform : undefined,
    [`--${prefix}-ls`]: t.letterSpacing && t.letterSpacing !== "normal" ? t.letterSpacing : undefined,
    [`--${prefix}-ta`]: t.textAlign && t.textAlign !== "justify" ? t.textAlign : undefined,
    [`--${prefix}-tam`]: t.textAlignM ?? (t.textAlign && t.textAlign !== "justify" ? t.textAlign : undefined),
  };
  return Object.fromEntries(Object.entries(v).filter(([, x]) => x)) as Record<string, string>;
}

/** Split a CSS list on top-level commas (ignores commas inside parentheses). */
function splitTop(v: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let cur = "";
  for (const ch of v) {
    if (ch === "(") depth++;
    if (ch === ")") depth--;
    if (ch === "," && depth === 0) { out.push(cur.trim()); cur = ""; } else cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

/**
 * Divi reports "image, gradient" when the gradient is configured to overlay the image;
 * in CSS the first layer paints on top, so reorder to "gradient, image".
 */
function layers(img: Bg) {
  const css = splitTop(img.css);
  const sizes = splitTop(img.size || "cover");
  const pos = splitTop(img.pos || "center");
  if (css.length === 2 && css[0].startsWith("url(") && css[1].includes("gradient")) {
    return { css: `${css[1]}, ${css[0]}`, size: [sizes[1] ?? sizes[0], sizes[0]].join(", "), pos: [pos[1] ?? pos[0], pos[0]].join(", ") };
  }
  return { css: img.css, size: img.size || "cover", pos: img.pos || "center" };
}

export function bgStyle(bg?: string, img?: Bg | null): CSSProperties {
  const s: CSSProperties = {};
  if (bg) s.backgroundColor = bg;
  if (img?.css) {
    const l = layers(img);
    // Divi paints a semi-transparent background colour *over* the image (overlay); CSS paints it under.
    const alpha = bg?.match(/rgba\([^)]*,\s*([\d.]+)\)/)?.[1];
    const overlay = alpha && +alpha > 0 && +alpha < 1 ? `linear-gradient(${bg}, ${bg}), ` : "";
    s.backgroundImage = overlay + l.css;
    // phone version of the same layers (see ireauto.css: [style*="--bgm"])
    if (img.cssM) (s as Record<string, string>)["--bgm"] = overlay + layers({ ...img, css: img.cssM }).css;
    s.backgroundSize = overlay ? `cover, ${l.size}` : l.size;
    s.backgroundPosition = overlay ? `center, ${l.pos}` : l.pos;
    s.backgroundRepeat = "no-repeat";
  }
  return s;
}

export function padY(d?: string[], m?: string[]): CSSProperties {
  if (!d) return {};
  const mm = m ?? d;
  // On phones Divi kept large desktop paddings; cap them to keep sections compact.
  const cap = (v?: string) => (px(v) !== null && (px(v) as number) > 50 ? "50px" : v);
  return { paddingTop: fluid(d[0], cap(mm[0])), paddingBottom: fluid(d[1], cap(mm[1])) };
}

export const cssVars = (o: Record<string, string | undefined>) => o as unknown as CSSProperties;
