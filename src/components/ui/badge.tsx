import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type SlotClasses,
} from "./style-props.js";

export type BadgeVariant =
  | "default"
  | "primary"
  | "solid-primary"
  | "secondary"
  | "outline"
  | "success"
  | "warning"
  | "destructive"
  | "info";

export type BadgeSize = "xs" | "sm" | "md" | "lg";
export type BadgeShape = "rounded" | "pill";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: BadgeSize;
  shape?: BadgeShape;
  dot?: boolean;
  dotPulse?: boolean;
  font?: LhFont;
  accentColor?: string;
  classNames?: SlotClasses<"root" | "dot">;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: "border border-white/[0.1] bg-white/[0.08] text-zinc-100",
  primary: "border border-(--lh-accent)/35 bg-(--lh-accent)/15 text-red-200",
  "solid-primary": "border border-transparent bg-(--lh-accent) text-white",
  secondary: "border border-white/[0.08] bg-white/[0.05] text-zinc-300",
  outline: "border border-white/[0.16] bg-transparent text-zinc-300",
  success: "border border-emerald-500/30 bg-emerald-500/12 text-emerald-300",
  warning: "border border-amber-500/30 bg-amber-500/12 text-amber-300",
  destructive: "border border-red-500/30 bg-red-500/12 text-red-300",
  info: "border border-sky-500/30 bg-sky-500/12 text-sky-300",
};

const DOT_COLORS: Record<BadgeVariant, string> = {
  default: "bg-zinc-200",
  primary: "bg-(--lh-accent)",
  "solid-primary": "bg-white",
  secondary: "bg-zinc-400",
  outline: "bg-zinc-300",
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  destructive: "bg-red-400",
  info: "bg-sky-400",
};

const BADGE_SIZES: Record<BadgeSize, string> = {
  xs: "px-1.5 py-0 text-[10px]",
  sm: "px-1.5 py-0.5 text-[10px]",
  md: "px-2 py-0.5 text-[11px]",
  lg: "px-2.5 py-1 text-xs",
};

export function Badge({
  variant = "default",
  size = "md",
  shape = "rounded",
  dot = false,
  dotPulse = false,
  font,
  accentColor,
  className,
  classNames,
  style,
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn(
        "inline-flex items-center gap-1.5 font-medium tracking-wide whitespace-nowrap",
        shape === "pill" ? "rounded-full" : "rounded-md",
        BADGE_VARIANTS[variant],
        BADGE_SIZES[size],
        resolveFontClass(font),
        classNames?.root,
        className,
      )}
      {...props}
    >
      {dot && (
        <span
          className={cn(
            "h-1.5 w-1.5 rounded-full shrink-0",
            DOT_COLORS[variant],
            dotPulse && "animate-pulse",
            classNames?.dot,
          )}
          aria-hidden="true"
        />
      )}
      {children}
    </span>
  );
}
