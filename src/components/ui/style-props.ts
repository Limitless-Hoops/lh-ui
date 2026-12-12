import type { CSSProperties } from "react";

export type LhFont =
  | "sans"
  | "display"
  | "mono"
  | "team-staatliches"
  | "team-skranji"
  | "team-flamenco"
  | "team-nanumBrushScript"
  | "team-comicNeue"
  | (string & {});

export type LhMotion = "default" | "spring" | "snappy" | "subtle" | "none";

export type LhRadius = "none" | "sm" | "md" | "lg" | "xl" | "2xl" | "full";

export type LhTone =
  | "default"
  | "primary"
  | "neutral"
  | "success"
  | "warning"
  | "danger"
  | "info";

export type SlotClasses<TSlot extends string> = Partial<Record<TSlot, string>>;
export type SlotStyles<TSlot extends string> = Partial<Record<TSlot, CSSProperties>>;

const FONT_CLASS_MAP: Record<string, string> = {
  sans: "font-sans",
  display: "font-display",
  mono: "font-mono",
  "team-staatliches": "font-team-staatliches",
  "team-skranji": "font-team-skranji",
  "team-flamenco": "font-team-flamenco",
  "team-nanumBrushScript": "font-team-nanumBrushScript",
  "team-comicNeue": "font-team-comicNeue",
};

const MOTION_CLASS_MAP: Record<LhMotion, string> = {
  default: "transition-all duration-150 ease-(--ease-snappy)",
  snappy: "transition-all duration-150 ease-(--ease-snappy)",
  spring: "transition-all duration-300 ease-(--ease-spring)",
  subtle: "transition-colors duration-200 ease-out",
  none: "transition-none",
};

const RADIUS_CLASS_MAP: Record<LhRadius, string> = {
  none: "rounded-none",
  sm: "rounded-sm",
  md: "rounded-md",
  lg: "rounded-lg",
  xl: "rounded-xl",
  "2xl": "rounded-2xl",
  full: "rounded-full",
};

/**
 * Resolves a semantic font token or Tailwind font utility to a class name.
 */
export function resolveFontClass(font?: LhFont): string {
  if (!font) return "";
  if (font in FONT_CLASS_MAP) return FONT_CLASS_MAP[font];
  if (font.startsWith("font-")) return font;
  return "";
}

/**
 * Resolves a motion preset token to a transition utility string.
 */
export function resolveMotionClass(motion: LhMotion = "default"): string {
  return MOTION_CLASS_MAP[motion];
}

/**
 * Resolves a border-radius preset token to a Tailwind utility class.
 */
export function resolveRadiusClass(radius?: LhRadius): string {
  return radius ? RADIUS_CLASS_MAP[radius] : "";
}

/**
 * Builds an inline style object applying custom accent color (--lh-accent)
 * and raw font-family overrides when non-token font names are passed.
 */
export function resolveOverrideStyle(opts: {
  accentColor?: string;
  font?: LhFont;
  style?: CSSProperties;
}): CSSProperties | undefined {
  const { accentColor, font, style } = opts;
  const hasRawFont = Boolean(font && !(font in FONT_CLASS_MAP) && !font.startsWith("font-"));

  if (!accentColor && !hasRawFont) {
    return style;
  }

  const next: CSSProperties & Record<string, string | number | undefined> = {
    ...(style ?? {}),
  };

  if (accentColor) {
    next["--lh-accent"] = accentColor;
  }
  if (hasRawFont && font) {
    next.fontFamily = font;
  }

  return next;
}
