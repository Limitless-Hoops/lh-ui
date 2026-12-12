import * as React from "react";
import HorizontalLogo from "../../../brand/limitless-hoops/limitless-hoops-horizontal-color.svg";
import MarkLogo from "../../../brand/limitless-hoops/limitless-hoops-mark-black.svg";
import StackedLogo from "../../../brand/limitless-hoops/limitless-hoops-stacked-color-on-white.svg";
import SloganLogo from "../../../brand/limitless-hoops/limitless-hoops-slogan.svg";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type SlotClasses,
} from "./style-props.js";

export type BrandLogoVariant = "horizontal" | "mark" | "stacked" | "slogan";
export type BrandLogoSize = "sm" | "md" | "lg" | "xl";

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  invert?: boolean;
  wordmark?: string;
  hoverAccent?: boolean;
  font?: LhFont;
  className?: string;
  imgClassName?: string;
  classNames?: SlotClasses<"root" | "img" | "wordmark">;
  style?: React.CSSProperties;
  alt?: string;
  onClick?: () => void;
}

const LOGO_ASSETS: Record<BrandLogoVariant, string> = {
  horizontal: HorizontalLogo,
  mark: MarkLogo,
  stacked: StackedLogo,
  slogan: SloganLogo,
};

const SIZE_CLASSES: Record<BrandLogoVariant, Record<BrandLogoSize, string>> = {
  horizontal: {
    sm: "h-5 w-auto",
    md: "h-7 w-auto",
    lg: "w-32 sm:w-36 h-auto",
    xl: "w-40 sm:w-44 h-auto",
  },
  mark: {
    sm: "h-5 w-auto",
    md: "h-6 w-auto",
    lg: "h-7 w-auto",
    xl: "h-10 w-auto",
  },
  stacked: {
    sm: "h-8 w-auto",
    md: "h-12 w-auto",
    lg: "w-24 h-auto",
    xl: "w-32 h-auto",
  },
  slogan: {
    sm: "w-12 h-auto",
    md: "w-14 h-auto",
    lg: "w-20 h-auto",
    xl: "w-28 h-auto",
  },
};

export function BrandLogo({
  variant = "horizontal",
  size = "md",
  invert = true,
  wordmark,
  hoverAccent = false,
  font = "display",
  className,
  imgClassName,
  classNames,
  style,
  alt = "Limitless Hoops Logo",
  onClick,
}: BrandLogoProps) {
  const src = LOGO_ASSETS[variant];
  const sizeClass = SIZE_CLASSES[variant][size];
  const invertClass = invert ? "brightness-0 invert" : "";
  const hoverImgClass = hoverAccent
    ? "transition-all duration-200 group-hover:[filter:brightness(0)_saturate(100%)_invert(12%)_sepia(85%)_saturate(7189%)_hue-rotate(357deg)_brightness(93%)_contrast(118%)]"
    : "";
  const hoverTextClass = hoverAccent
    ? "transition-colors duration-200 group-hover:text-(--lh-accent)"
    : "";

  return (
    <span
      onClick={onClick}
      style={resolveOverrideStyle({ font, style })}
      className={cn(
        "group inline-flex items-center gap-2.5",
        onClick && "cursor-pointer",
        classNames?.root,
        className,
      )}
    >
      <img
        src={src}
        alt={alt}
        className={cn(
          "object-contain",
          sizeClass,
          invertClass,
          hoverImgClass,
          classNames?.img,
          imgClassName,
        )}
      />
      {wordmark && (
        <span
          className={cn(
            "text-sm sm:text-base font-bold tracking-wider uppercase text-zinc-50",
            resolveFontClass(font),
            hoverTextClass,
            classNames?.wordmark,
          )}
        >
          {wordmark}
        </span>
      )}
    </span>
  );
}
