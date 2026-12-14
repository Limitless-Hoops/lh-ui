import * as React from "react";
import { cn } from "../../utils/index.js";
import { defaultRenderLink, type LinkRenderer } from "./nav-types.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhFont,
  type LhMotion,
  type LhRadius,
  type LhTone,
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export type BackButtonVariant =
  | "ghost"
  | "minimal"
  | "outline"
  | "surface"
  | "soft"
  | "pill"
  | "glow";

export type BackButtonSize = "xs" | "sm" | "default" | "lg";

export interface BackButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  label?: React.ReactNode;
  children?: React.ReactNode;
  icon?: React.ReactNode;
  hideIcon?: boolean;
  iconOnly?: boolean;
  href?: string;
  renderLink?: LinkRenderer;
  variant?: BackButtonVariant;
  size?: BackButtonSize;
  tone?: LhTone;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  classNames?: SlotClasses<"root" | "icon" | "label">;
  styles?: SlotStyles<"root" | "icon" | "label">;
}

const VARIANT_CLASSES: Record<BackButtonVariant, string> = {
  ghost:
    "text-zinc-400 hover:text-white hover:bg-white/[0.06]",
  minimal:
    "px-0 text-zinc-400 hover:text-white bg-transparent",
  outline:
    "border border-white/[0.12] bg-white/[0.02] text-zinc-200 hover:bg-white/[0.06] hover:border-white/[0.22] hover:text-white",
  surface:
    "border border-white/[0.09] bg-surface text-zinc-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:bg-surface-elevated hover:border-white/[0.16] hover:text-white",
  soft:
    "border border-(--lh-accent)/25 bg-(--lh-accent)/12 text-red-200 hover:bg-(--lh-accent)/22 hover:border-(--lh-accent)/45 hover:text-white",
  pill:
    "rounded-full border border-white/[0.1] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09] hover:border-white/[0.2] hover:text-white",
  glow:
    "border border-white/[0.14] bg-white/[0.02] text-zinc-200 hover:border-(--lh-accent)/80 hover:bg-(--lh-accent)/10 hover:text-white hover:shadow-(--shadow-neon)",
};

const TONE_OVERRIDES: Partial<Record<LhTone, string>> = {
  primary: "text-(--lh-accent) hover:text-red-300",
  neutral: "text-zinc-300 hover:text-white",
  success: "text-emerald-400 hover:text-emerald-300",
  warning: "text-amber-300 hover:text-amber-200",
  danger: "text-red-400 hover:text-red-300",
  info: "text-sky-400 hover:text-sky-300",
};

const SIZE_CLASSES: Record<BackButtonSize, string> = {
  xs: "h-7 px-2 text-xs gap-1 rounded-md",
  sm: "h-8 px-2.5 text-xs gap-1.5 rounded-lg",
  default: "h-9 px-3 text-sm gap-1.5 rounded-lg",
  lg: "h-10 px-4 text-sm gap-2 rounded-xl",
};

const ICON_SIZES: Record<BackButtonSize, string> = {
  xs: "h-3.5 w-3.5",
  sm: "h-3.5 w-3.5",
  default: "h-4 w-4",
  lg: "h-4 w-4",
};

const BackButton = React.forwardRef<HTMLButtonElement, BackButtonProps>(
  (
    {
      label = "Back",
      children,
      icon,
      hideIcon = false,
      iconOnly = false,
      href,
      renderLink = defaultRenderLink,
      variant = "ghost",
      size = "sm",
      tone = "default",
      font,
      motion = "snappy",
      radius,
      accentColor,
      onClick,
      type = "button",
      className,
      classNames,
      styles,
      style,
      ...props
    },
    ref,
  ) => {
    const resolvedLabel = children ?? label;
    const toneClass = tone !== "default" ? TONE_OVERRIDES[tone] : undefined;

    const rootClasses = cn(
      "group inline-flex items-center justify-center font-medium select-none cursor-pointer outline-none",
      "focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
      "disabled:pointer-events-none disabled:opacity-45 active:scale-[0.98]",
      resolveMotionClass(motion),
      VARIANT_CLASSES[variant],
      SIZE_CLASSES[size],
      iconOnly && "px-0 aspect-square",
      variant === "minimal" && !iconOnly && "px-0.5",
      toneClass,
      resolveFontClass(font),
      resolveRadiusClass(radius),
      classNames?.root,
      className,
    );

    const rootStyle = resolveOverrideStyle({
      accentColor,
      font,
      style: { ...(styles?.root ?? {}), ...(style ?? {}) },
    });

    const content = (
      <>
        {!hideIcon && (
          <span
            aria-hidden="true"
            style={styles?.icon}
            className={cn(
              "inline-flex shrink-0 items-center justify-center transition-transform duration-150 group-hover:-translate-x-0.5",
              classNames?.icon,
            )}
          >
            {icon ?? (
              <svg
                className={ICON_SIZES[size]}
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="m15 18-6-6 6-6" />
              </svg>
            )}
          </span>
        )}
        {iconOnly ? (
          typeof resolvedLabel === "string" ? <span className="sr-only">{resolvedLabel}</span> : null
        ) : (
          <span style={styles?.label} className={cn("truncate", classNames?.label)}>
            {resolvedLabel}
          </span>
        )}
      </>
    );

    if (href) {
      return renderLink({
        href,
        className: rootClasses,
        children: content,
      });
    }

    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (onClick) {
        onClick(e);
        return;
      }
      if (typeof window !== "undefined" && window.history.length > 1) {
        window.history.back();
      }
    };

    return (
      <button
        ref={ref}
        type={type}
        style={rootStyle}
        className={rootClasses}
        onClick={handleClick}
        aria-label={iconOnly && typeof resolvedLabel === "string" ? resolvedLabel : undefined}
        {...props}
      >
        {content}
      </button>
    );
  },
);

BackButton.displayName = "BackButton";

export { BackButton };
