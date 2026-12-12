import * as React from "react";
import { useState } from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type SlotClasses,
} from "./style-props.js";

export type TooltipVariant = "dark" | "glass";
export type TooltipPlacement = "top" | "bottom";
export type TooltipAlign = "center" | "right" | "left";

export interface CustomTooltipProps {
  children: React.ReactNode;
  content: string;
  align?: TooltipAlign;
  placement?: TooltipPlacement;
  variant?: TooltipVariant;
  motion?: LhMotion;
  font?: LhFont;
  className?: string;
  classNames?: SlotClasses<"root" | "content">;
  style?: React.CSSProperties;
}

export function CustomTooltip({
  children,
  content,
  align = "center",
  placement = "top",
  variant = "glass",
  motion = "snappy",
  font,
  className,
  classNames,
  style,
}: CustomTooltipProps) {
  const [active, setActive] = useState(false);

  const alignClass =
    align === "right"
      ? "right-0"
      : align === "left"
        ? "left-0"
        : "left-1/2 -translate-x-1/2";

  const placementClass =
    placement === "bottom" ? "top-full mt-2" : "bottom-full mb-2";

  const hiddenShift =
    placement === "bottom" ? "-translate-y-1" : "translate-y-1";

  return (
    <div
      style={resolveOverrideStyle({ font, style })}
      className={cn(
        "relative inline-flex items-center",
        resolveFontClass(font),
        classNames?.root,
        className,
      )}
      onMouseEnter={() => setActive(true)}
      onMouseLeave={() => setActive(false)}
      onFocus={() => setActive(true)}
      onBlur={() => setActive(false)}
      onKeyDown={(e) => {
        if (e.key === "Escape") setActive(false);
      }}
      onClick={(e) => {
        e.stopPropagation();
        setActive((prev) => !prev);
      }}
    >
      {children}
      <div
        role="tooltip"
        className={cn(
          "pointer-events-none absolute z-50 w-max max-w-[220px] rounded-lg border border-white/[0.1] px-2.5 py-1.5 text-left text-[11px] leading-relaxed text-zinc-100 shadow-(--shadow-elevated) whitespace-normal",
          variant === "glass"
            ? "bg-zinc-900/95 backdrop-blur-md"
            : "bg-zinc-900",
          resolveMotionClass(motion),
          placementClass,
          alignClass,
          active
            ? "opacity-100 visible translate-y-0 scale-100"
            : cn("opacity-0 invisible scale-95", hiddenShift),
          classNames?.content,
        )}
      >
        {content}
      </div>
    </div>
  );
}
