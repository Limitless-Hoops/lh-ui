import HorizontalLogo from "../../../brand/limitless-hoops/limitless-hoops-horizontal-color.svg";
import MarkLogo from "../../../brand/limitless-hoops/limitless-hoops-mark-black.svg";
import StackedLogo from "../../../brand/limitless-hoops/limitless-hoops-stacked-color-on-white.svg";
import SloganLogo from "../../../brand/limitless-hoops/limitless-hoops-slogan.svg";

export type BrandLogoVariant = "horizontal" | "mark" | "stacked" | "slogan";
export type BrandLogoSize = "sm" | "md" | "lg" | "xl";

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  invert?: boolean;
  wordmark?: string;
  hoverAccent?: boolean;
  className?: string;
  imgClassName?: string;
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
    sm: "h-7 w-auto",
    md: "h-10 w-auto",
    lg: "w-48 sm:w-56 h-auto",
    xl: "w-56 sm:w-64 h-auto",
  },
  mark: {
    sm: "h-7 w-auto",
    md: "h-9 w-auto",
    lg: "h-10 w-auto",
    xl: "h-14 w-auto",
  },
  stacked: {
    sm: "h-10 w-auto",
    md: "h-16 w-auto",
    lg: "w-28 h-auto",
    xl: "w-36 h-auto",
  },
  slogan: {
    sm: "w-14 h-auto",
    md: "w-16 h-auto",
    lg: "w-24 h-auto",
    xl: "w-32 h-auto",
  },
};

export function BrandLogo({
  variant = "horizontal",
  size = "md",
  invert = true,
  wordmark,
  hoverAccent = false,
  className = "",
  imgClassName = "",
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
    ? "transition-colors duration-200 group-hover:text-primary"
    : "";

  return (
    <span
      onClick={onClick}
      className={`group inline-flex items-center gap-3 ${onClick ? "cursor-pointer" : ""} ${className}`.trim()}
    >
      <img
        src={src}
        alt={alt}
        className={`object-contain ${sizeClass} ${invertClass} ${hoverImgClass} ${imgClassName}`.trim()}
      />
      {wordmark && (
        <span
          className={`font-black text-lg sm:text-xl tracking-widest uppercase text-white ${hoverTextClass}`.trim()}
        >
          {wordmark}
        </span>
      )}
    </span>
  );
}
