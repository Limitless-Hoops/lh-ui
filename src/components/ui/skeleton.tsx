import * as React from "react";
import { cn } from "../../utils/index.js";
import { resolveRadiusClass, type LhRadius } from "./style-props.js";

export type SkeletonVariant = "rect" | "text" | "circle" | "card";
export type SkeletonMotion = "shimmer" | "pulse" | "none";

export interface SkeletonProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: SkeletonVariant;
  motion?: SkeletonMotion;
  radius?: LhRadius;
}

const VARIANT_CLASSES: Record<SkeletonVariant, string> = {
  rect: "h-9 w-full rounded-lg",
  text: "h-3.5 w-3/4 rounded-md",
  circle: "h-9 w-9 rounded-full",
  card: "h-24 w-full rounded-xl",
};

const MOTION_CLASSES: Record<SkeletonMotion, string> = {
  shimmer: "lh-shimmer",
  pulse: "animate-pulse",
  none: "",
};

export function Skeleton({
  variant = "rect",
  motion = "shimmer",
  radius,
  className,
  ...props
}: SkeletonProps) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "border border-white/[0.05] bg-white/[0.04]",
        VARIANT_CLASSES[variant],
        MOTION_CLASSES[motion],
        resolveRadiusClass(radius),
        className,
      )}
      {...props}
    />
  );
}
