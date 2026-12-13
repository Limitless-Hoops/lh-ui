import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type SlotClasses,
} from "./style-props.js";

export type BrandMottoVariant = "default" | "glow" | "subtle" | "gradient";
export type BrandMottoSize = "xs" | "sm" | "md" | "lg" | "hero";

export interface BrandMottoProps {
  /** Override the leading phrase (defaults to "BE YOUR OWN"). */
  leadText?: string;
  /** Override the highlighted word (defaults to "HERO", rendered in red). */
  heroText?: string;
  /** Semantic element to render. */
  as?: "h1" | "h2" | "h3" | "p" | "span" | "div";
  /** Preset visual style. */
  variant?: BrandMottoVariant;
  /** Responsive typography scale preset. */
  size?: BrandMottoSize;
  /** Font family preset. */
  font?: LhFont;
  /** Entrance animation preset. */
  motion?: LhMotion;
  /** Force uppercase rendering. */
  uppercase?: boolean;
  /** Explicit accent override (updates --lh-accent). */
  accentColor?: string;
  /** Explicit color override for the leading words. */
  textColor?: string;
  /** Explicit color override for "HERO" (defaults to red). */
  heroColor?: string;
  /** Explicit color override for the oversized trailing period. */
  dotColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "lead" | "hero" | "dot">;
}

const SIZE_CLASSES: Record<BrandMottoSize, string> = {
  xs: "text-[11px] sm:text-xs font-semibold tracking-[0.18em]",
  sm: "text-sm sm:text-base font-bold tracking-wide",
  md: "text-xl sm:text-2xl font-bold tracking-tight",
  lg: "text-2xl sm:text-3xl font-bold tracking-tight",
  hero: "text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight",
};

const VARIANT_CLASSES: Record<
  BrandMottoVariant,
  { lead: string; hero: string; dot: string }
> = {
  default: {
    lead: "text-white",
    hero: "text-(--lh-accent)",
    dot: "text-(--lh-accent)",
  },
  glow: {
    lead: "text-white",
    hero: "text-(--lh-accent) drop-shadow-[0_0_16px_rgba(153,0,0,0.45)]",
    dot: "text-(--lh-accent) drop-shadow-[0_0_18px_rgba(153,0,0,0.55)]",
  },
  subtle: {
    lead: "text-zinc-400",
    hero: "text-red-500",
    dot: "text-red-500",
  },
  gradient: {
    lead: "text-white",
    hero: "bg-linear-to-r from-[#d91a1a] to-(--lh-accent) bg-clip-text text-transparent",
    dot: "text-(--lh-accent)",
  },
};

export function BrandMotto({
  leadText = "BE YOUR OWN",
  heroText = "HERO",
  as = "span",
  variant = "default",
  size = "md",
  font = "display",
  motion = "none",
  uppercase = true,
  accentColor,
  textColor,
  heroColor,
  dotColor,
  className,
  style,
  classNames,
}: BrandMottoProps) {
  const Tag = as;
  const preset = VARIANT_CLASSES[variant];
  const rootStyle = resolveOverrideStyle({
    accentColor,
    font,
    style: textColor ? { color: textColor, ...style } : style,
  });

  return (
    <Tag
      style={rootStyle}
      className={cn(
        "inline-block leading-tight",
        SIZE_CLASSES[size],
        resolveFontClass(font),
        uppercase && "uppercase",
        !textColor && preset.lead,
        motion !== "none" && "lh-enter-up",
        classNames?.root,
        className,
      )}
    >
      <span className={cn(classNames?.lead)}>{leadText}</span>{" "}
      <span
        style={heroColor ? { color: heroColor } : undefined}
        className={cn(!heroColor && preset.hero, classNames?.hero)}
      >
        {heroText}
      </span>
      <span
        aria-hidden="true"
        style={dotColor ? { color: dotColor } : undefined}
        className={cn(
          "inline-block text-[1.45em] leading-[0.65] font-black align-baseline",
          !dotColor && preset.dot,
          classNames?.dot,
        )}
      >
        .
      </span>
    </Tag>
  );
}

export { BrandMotto as Motto };
