import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type SlotClasses,
} from "./style-props.js";

export type DividerVariant = "solid" | "dashed" | "gradient";
export type DividerSize = "sm" | "default" | "lg";

export interface DividerProps {
  label?: string;
  variant?: DividerVariant;
  size?: DividerSize;
  font?: LhFont;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "line" | "label">;
}

const SIZE_MARGINS: Record<DividerSize, string> = {
  sm: "my-3",
  default: "my-5",
  lg: "my-8",
};

const LINE_VARIANTS: Record<DividerVariant, string> = {
  solid: "border-t border-white/[0.08]",
  dashed: "border-t border-dashed border-white/[0.12]",
  gradient: "h-px border-0 bg-linear-to-r from-transparent via-white/15 to-transparent",
};

export function Divider({
  label,
  variant = "solid",
  size = "default",
  font,
  className,
  style,
  classNames,
}: DividerProps) {
  if (!label) {
    return (
      <hr
        style={style}
        className={cn(
          "border-0",
          LINE_VARIANTS[variant],
          SIZE_MARGINS[size],
          classNames?.root,
          classNames?.line,
          className,
        )}
      />
    );
  }

  return (
    <div
      style={resolveOverrideStyle({ font, style })}
      className={cn("relative", SIZE_MARGINS[size], classNames?.root, className)}
    >
      <div className="absolute inset-0 flex items-center" aria-hidden="true">
        <div className={cn("w-full", LINE_VARIANTS[variant], classNames?.line)} />
      </div>
      <div
        className={cn(
          "relative flex justify-center text-[11px] font-medium tracking-wide",
          resolveFontClass(font),
        )}
      >
        <span className={cn("bg-card px-2.5 text-zinc-500", classNames?.label)}>
          {label}
        </span>
      </div>
    </div>
  );
}
