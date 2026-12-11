import * as React from "react";

export type BadgeVariant =
  | "default"
  | "primary"
  | "secondary"
  | "outline"
  | "success"
  | "warning"
  | "destructive";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: BadgeVariant;
  size?: "sm" | "md";
  dot?: boolean;
}

const BADGE_VARIANTS: Record<BadgeVariant, string> = {
  default: "bg-white/15 text-white",
  primary: "bg-primary/20 text-red-300 border border-primary/40",
  secondary: "bg-white/10 text-white/75 border border-white/10",
  outline: "border border-white/20 text-white/80",
  success: "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30",
  warning: "bg-amber-500/15 text-amber-400 border border-amber-500/30",
  destructive: "bg-red-500/15 text-red-400 border border-red-500/30",
};

const DOT_COLORS: Record<BadgeVariant, string> = {
  default: "bg-white",
  primary: "bg-primary",
  secondary: "bg-white/60",
  outline: "bg-white/80",
  success: "bg-emerald-400",
  warning: "bg-amber-400",
  destructive: "bg-red-400",
};

const BADGE_SIZES = {
  sm: "px-1.5 py-0.5 text-[10px]",
  md: "px-2 py-0.5 text-xs",
};

export function Badge({
  variant = "default",
  size = "md",
  dot = false,
  className = "",
  children,
  ...props
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded font-semibold uppercase tracking-wide ${BADGE_VARIANTS[variant]} ${BADGE_SIZES[size]} ${className}`.trim()}
      {...props}
    >
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_COLORS[variant]}`} aria-hidden="true" />}
      {children}
    </span>
  );
}
