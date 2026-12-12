import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveOverrideStyle,
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export type PageShellVariant = "spotlight" | "grid" | "minimal";
export type PageShellAlign = "center" | "top";
export type PageShellPadding = "sm" | "default" | "lg";

export interface PageShellProps {
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "4xl";
  variant?: PageShellVariant;
  align?: PageShellAlign;
  padding?: PageShellPadding;
  accentColor?: string;
  className?: string;
  contentClassName?: string;
  classNames?: SlotClasses<"root" | "glow" | "content">;
  styles?: SlotStyles<"root" | "glow" | "content">;
  style?: React.CSSProperties;
}

const MAX_WIDTHS = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "4xl": "max-w-4xl",
};

const PADDING_CLASSES: Record<PageShellPadding, string> = {
  sm: "p-4",
  default: "p-4 sm:p-6",
  lg: "p-6 sm:p-10",
};

export function PageShell({
  children,
  maxWidth = "md",
  variant = "spotlight",
  align = "center",
  padding = "default",
  accentColor,
  className,
  contentClassName,
  classNames,
  styles,
  style,
}: PageShellProps) {
  return (
    <div
      style={resolveOverrideStyle({
        accentColor,
        style: { ...(styles?.root ?? {}), ...(style ?? {}) },
      })}
      className={cn(
        "relative flex min-h-screen flex-col items-center overflow-hidden bg-background",
        align === "center" ? "justify-center" : "justify-start pt-12 sm:pt-16",
        PADDING_CLASSES[padding],
        variant === "grid" && "lh-grid-bg",
        classNames?.root,
        className,
      )}
    >
      {variant !== "minimal" && (
        <div
          style={styles?.glow}
          className={cn(
            "pointer-events-none absolute -top-24 left-1/2 h-80 w-[34rem] -translate-x-1/2 rounded-full bg-(--lh-accent)/15 opacity-60 blur-[110px]",
            classNames?.glow,
          )}
          aria-hidden="true"
        />
      )}
      <div
        style={styles?.content}
        className={cn(
          "relative z-10 flex w-full flex-col items-center",
          MAX_WIDTHS[maxWidth],
          classNames?.content,
          contentClassName,
        )}
      >
        {children}
      </div>
    </div>
  );
}

export type LoadingScreenVariant = "spinner" | "pulse" | "minimal";
export type LoadingScreenSize = "sm" | "default" | "lg";

export interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
  variant?: LoadingScreenVariant;
  size?: LoadingScreenSize;
  accentColor?: string;
  className?: string;
  classNames?: SlotClasses<"root" | "spinner" | "message">;
  style?: React.CSSProperties;
}

const SPINNER_SIZES: Record<LoadingScreenSize, string> = {
  sm: "h-5 w-5",
  default: "h-6 w-6",
  lg: "h-8 w-8",
};

export function LoadingScreen({
  message = "Loading...",
  fullScreen = true,
  variant = "spinner",
  size = "default",
  accentColor,
  className,
  classNames,
  style,
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      style={resolveOverrideStyle({ accentColor, style })}
      className={cn(
        fullScreen ? "min-h-screen bg-surface-darker" : "py-10",
        "flex flex-col items-center justify-center gap-2.5 text-zinc-400",
        classNames?.root,
        className,
      )}
    >
      {variant === "pulse" ? (
        <span
          className={cn(
            "rounded-full bg-(--lh-accent)/80 animate-pulse",
            SPINNER_SIZES[size],
            classNames?.spinner,
          )}
          aria-hidden="true"
        />
      ) : (
        <span
          className={cn(
            "animate-spin rounded-full border-2 border-white/15 border-t-(--lh-accent)",
            SPINNER_SIZES[size],
            classNames?.spinner,
          )}
          aria-hidden="true"
        />
      )}
      {message && (
        <p className={cn("text-xs font-medium tracking-wide text-zinc-400", classNames?.message)}>
          {message}
        </p>
      )}
    </div>
  );
}
