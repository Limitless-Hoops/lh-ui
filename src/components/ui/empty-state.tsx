import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type SlotClasses,
} from "./style-props.js";

export type EmptyStateVariant = "default" | "card" | "compact";
export type EmptyStateSize = "sm" | "default" | "lg";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
  variant?: EmptyStateVariant;
  size?: EmptyStateSize;
  font?: LhFont;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "icon" | "title" | "description" | "action">;
}

const SIZE_CLASSES: Record<EmptyStateSize, string> = {
  sm: "py-6 px-3",
  default: "py-8 px-4",
  lg: "py-12 px-6",
};

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  variant = "default",
  size = "default",
  font,
  accentColor,
  className,
  style,
  classNames,
}: EmptyStateProps) {
  const isCompact = compact || variant === "compact";

  if (isCompact) {
    return (
      <p
        style={resolveOverrideStyle({ accentColor, font, style })}
        className={cn(
          "text-xs sm:text-sm italic text-zinc-500",
          resolveFontClass(font),
          classNames?.root,
          classNames?.description,
          className,
        )}
      >
        {description}
      </p>
    );
  }

  return (
    <div
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn(
        "flex flex-col items-center justify-center text-center text-zinc-400",
        variant === "card" &&
          "rounded-xl border border-dashed border-white/[0.1] bg-white/[0.02]",
        SIZE_CLASSES[size],
        resolveFontClass(font),
        classNames?.root,
        className,
      )}
    >
      {icon && (
        <div className={cn("mb-2.5 text-(--lh-accent)", classNames?.icon)}>
          {icon}
        </div>
      )}
      {title && (
        <h3 className={cn("mb-1 text-sm sm:text-base font-semibold text-zinc-100", classNames?.title)}>
          {title}
        </h3>
      )}
      <p className={cn("max-w-md text-xs sm:text-sm text-zinc-400", classNames?.description)}>
        {description}
      </p>
      {action && <div className={cn("mt-4", classNames?.action)}>{action}</div>}
    </div>
  );
}
