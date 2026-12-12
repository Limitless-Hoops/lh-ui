import * as React from "react";
import { cn } from "../../utils/index.js";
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
} from "./style-props.js";

export type ButtonVariant =
  | "default"
  | "primary"
  | "soft"
  | "destructive"
  | "outline"
  | "surface"
  | "secondary"
  | "ghost"
  | "ghost-danger"
  | "warning"
  | "link"
  | "glow";

export type ButtonSize =
  | "xs"
  | "sm"
  | "default"
  | "lg"
  | "xl"
  | "icon"
  | "icon-sm";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  tone?: LhTone;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  fullWidth?: boolean;
  loading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  asChild?: boolean;
  classNames?: SlotClasses<"root" | "content" | "spinner">;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  default:
    "bg-linear-to-b from-[#ad0a0a] to-[#870000] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_10px_rgba(153,0,0,0.28)] hover:from-[#bd0e0e] hover:to-[#990000] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(184,12,12,0.36)]",
  primary:
    "bg-linear-to-b from-[#ad0a0a] to-[#870000] text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_2px_10px_rgba(153,0,0,0.28)] hover:from-[#bd0e0e] hover:to-[#990000] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_4px_14px_rgba(184,12,12,0.36)]",
  soft:
    "border border-(--lh-accent)/30 bg-(--lh-accent)/15 text-red-200 hover:bg-(--lh-accent)/25 hover:border-(--lh-accent)/45 hover:text-white",
  destructive:
    "bg-destructive text-destructive-foreground shadow-[inset_0_1px_0_rgba(255,255,255,0.15)] hover:bg-red-500",
  outline:
    "border border-white/[0.12] bg-white/[0.02] text-zinc-100 hover:bg-white/[0.06] hover:border-white/[0.2]",
  surface:
    "border border-white/[0.09] bg-surface text-zinc-100 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] hover:bg-surface-elevated hover:border-white/[0.16]",
  secondary:
    "bg-white/[0.07] text-zinc-100 hover:bg-white/[0.12]",
  ghost:
    "text-zinc-300 hover:bg-white/[0.06] hover:text-white",
  "ghost-danger":
    "text-zinc-400 hover:text-red-400 hover:bg-red-500/10",
  warning:
    "border border-amber-500/30 bg-amber-500/10 text-amber-300 hover:bg-amber-500/20 hover:border-amber-500/50",
  link:
    "text-(--lh-accent) underline-offset-4 hover:underline hover:brightness-125",
  glow:
    "border border-white/[0.15] bg-white/[0.02] text-zinc-100 hover:border-(--lh-accent)/80 hover:bg-(--lh-accent)/10 hover:text-white hover:shadow-(--shadow-neon)",
};

const TONE_OVERRIDES: Partial<Record<LhTone, string>> = {
  success:
    "bg-emerald-600 text-white hover:bg-emerald-500 border-emerald-500/40",
  warning:
    "bg-amber-500/15 text-amber-300 border-amber-500/35 hover:bg-amber-500/25",
  danger:
    "bg-destructive text-white hover:bg-red-500 border-red-500/40",
  neutral:
    "bg-zinc-800 text-zinc-100 hover:bg-zinc-700 border-white/15",
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  xs: "min-h-7 px-2.5 py-1 text-xs rounded-md gap-1.5",
  sm: "min-h-8 px-3 py-1 text-xs rounded-lg gap-1.5",
  default: "min-h-9 px-4 py-1.5 text-sm rounded-lg gap-2",
  lg: "min-h-10 px-5 py-2 text-sm rounded-lg gap-2",
  xl: "min-h-11 px-6 py-2.5 text-base rounded-lg gap-2.5",
  icon: "h-9 w-9 p-0 rounded-lg",
  "icon-sm": "h-8 w-8 p-0 rounded-md",
};

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      classNames,
      variant = "default",
      size = "default",
      tone,
      font,
      motion = "snappy",
      radius,
      accentColor,
      fullWidth = false,
      loading = false,
      leftIcon,
      rightIcon,
      asChild = false,
      disabled,
      style,
      children,
      ...props
    },
    ref,
  ) => {
    const isPrimaryLike = variant === "default" || variant === "primary";
    const accentPrimaryClass =
      accentColor && isPrimaryLike
        ? "bg-none bg-(--lh-accent) hover:bg-(--lh-accent) hover:brightness-110 shadow-[inset_0_1px_0_rgba(255,255,255,0.2)]"
        : "";

    const combinedClassName = cn(
      "cursor-pointer inline-flex items-center justify-center whitespace-nowrap font-medium tracking-normal select-none",
      "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
      "disabled:cursor-not-allowed disabled:opacity-45",
      motion !== "none" && "active:not-disabled:scale-[0.98]",
      resolveMotionClass(motion),
      VARIANT_CLASSES[variant],
      accentPrimaryClass,
      tone && tone !== "default" && tone !== "primary" && TONE_OVERRIDES[tone],
      SIZE_CLASSES[size],
      variant === "link" && size === "default" && "min-h-0 px-0 py-0",
      fullWidth && "w-full",
      resolveFontClass(font),
      resolveRadiusClass(radius),
      classNames?.root,
      className,
    );

    const computedStyle = resolveOverrideStyle({ accentColor, font, style });

    if (asChild && React.isValidElement<{ className?: string; style?: React.CSSProperties }>(children)) {
      const childClassName = children.props.className ?? "";
      return React.cloneElement(children, {
        ...props,
        style: { ...(computedStyle ?? {}), ...(children.props.style ?? {}) },
        className: cn(combinedClassName, childClassName),
      });
    }

    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        aria-busy={loading || undefined}
        className={combinedClassName}
        style={computedStyle}
        {...props}
      >
        {loading && (
          <span
            aria-hidden="true"
            className={cn(
              "h-3.5 w-3.5 shrink-0 animate-spin rounded-full border-2 border-current/25 border-t-current",
              classNames?.spinner,
            )}
          />
        )}
        {!loading && leftIcon}
        <span className={cn("inline-flex items-center justify-center gap-1.5", classNames?.content)}>
          {children}
        </span>
        {!loading && rightIcon}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button };
