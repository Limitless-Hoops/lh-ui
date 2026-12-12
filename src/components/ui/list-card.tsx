import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveMotionClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhMotion,
  type LhRadius,
} from "./style-props.js";

export type ListCardVariant = "default" | "interactive" | "glass" | "ghost" | "danger";
export type ListCardLayout = "responsive" | "row" | "stacked";
export type ListCardPadding = "sm" | "default" | "lg";

export interface ListCardProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: ListCardVariant;
  layout?: ListCardLayout;
  padding?: ListCardPadding;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
}

const VARIANT_CLASSES: Record<ListCardVariant, string> = {
  default:
    "border border-white/[0.08] bg-white/[0.025] hover:border-white/[0.14] hover:bg-white/[0.04]",
  interactive:
    "border border-white/[0.08] bg-white/[0.025] hover:border-(--lh-accent)/45 hover:bg-white/[0.05] cursor-pointer",
  glass:
    "border border-white/[0.08] bg-black/40 backdrop-blur-md hover:border-white/[0.14]",
  ghost:
    "border border-transparent bg-transparent hover:bg-white/[0.03]",
  danger:
    "border border-red-500/25 bg-red-950/15 hover:border-red-500/40",
};

const LAYOUT_CLASSES: Record<ListCardLayout, string> = {
  responsive: "flex flex-col sm:flex-row sm:items-center justify-between",
  row: "flex flex-row items-center justify-between",
  stacked: "flex flex-col items-stretch",
};

const PADDING_CLASSES: Record<ListCardPadding, string> = {
  sm: "p-2.5 gap-2.5",
  default: "p-3.5 gap-3",
  lg: "p-4 sm:p-5 gap-4",
};

export function ListCard({
  children,
  variant = "default",
  layout = "responsive",
  padding = "default",
  motion = "snappy",
  radius,
  accentColor,
  style,
  className,
  ...props
}: ListCardProps) {
  return (
    <div
      style={resolveOverrideStyle({ accentColor, style })}
      className={cn(
        "rounded-lg",
        resolveMotionClass(motion),
        VARIANT_CLASSES[variant],
        LAYOUT_CLASSES[layout],
        PADDING_CLASSES[padding],
        resolveRadiusClass(radius),
        className,
      )}
      {...props}
    >
      {children}
    </div>
  );
}
