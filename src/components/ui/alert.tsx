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
  type SlotClasses,
} from "./style-props.js";

export type AlertVariant = "info" | "success" | "warning" | "destructive" | "neutral";
export type AlertAppearance = "soft" | "accent-left" | "outline" | "solid";
export type AlertSize = "sm" | "default" | "lg";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  appearance?: AlertAppearance;
  size?: AlertSize;
  title?: string;
  icon?: React.ReactNode;
  onDismiss?: () => void;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  classNames?: SlotClasses<
    "root" | "iconWrap" | "content" | "title" | "body" | "dismissButton"
  >;
}

const SOFT_STYLES: Record<AlertVariant, string> = {
  info: "border-white/[0.1] border-l-3 border-l-(--lh-accent) bg-white/[0.03] text-zinc-300",
  success: "border-emerald-500/30 bg-emerald-950/25 text-emerald-200",
  warning: "border-amber-500/30 bg-amber-950/25 text-amber-200",
  destructive: "border-red-500/30 bg-red-950/25 text-red-200",
  neutral: "border-white/[0.08] bg-white/[0.025] text-zinc-300",
};

const APPEARANCE_OVERRIDES: Record<
  Exclude<AlertAppearance, "soft">,
  Record<AlertVariant, string>
> = {
  "accent-left": {
    info: "border-white/[0.08] border-l-3 border-l-(--lh-accent) bg-surface text-zinc-300",
    success: "border-white/[0.08] border-l-3 border-l-emerald-500 bg-surface text-emerald-200",
    warning: "border-white/[0.08] border-l-3 border-l-amber-500 bg-surface text-amber-200",
    destructive: "border-white/[0.08] border-l-3 border-l-red-500 bg-surface text-red-200",
    neutral: "border-white/[0.08] border-l-3 border-l-zinc-400 bg-surface text-zinc-300",
  },
  outline: {
    info: "border-(--lh-accent)/35 bg-transparent text-zinc-200",
    success: "border-emerald-500/35 bg-transparent text-emerald-300",
    warning: "border-amber-500/35 bg-transparent text-amber-300",
    destructive: "border-red-500/35 bg-transparent text-red-300",
    neutral: "border-white/[0.14] bg-transparent text-zinc-300",
  },
  solid: {
    info: "border-transparent bg-(--lh-accent) text-white",
    success: "border-transparent bg-emerald-700 text-white",
    warning: "border-transparent bg-amber-700 text-white",
    destructive: "border-transparent bg-red-700 text-white",
    neutral: "border-transparent bg-zinc-800 text-zinc-100",
  },
};

const ICON_COLORS: Record<AlertVariant, string> = {
  info: "text-(--lh-accent)",
  success: "text-emerald-400",
  warning: "text-amber-400",
  destructive: "text-red-400",
  neutral: "text-zinc-400",
};

const SIZE_CLASSES: Record<AlertSize, string> = {
  sm: "p-2.5 text-xs gap-2.5",
  default: "p-3.5 text-xs sm:text-sm gap-3",
  lg: "p-4 text-sm gap-3.5",
};

function DefaultAlertIcon({ variant }: { variant: AlertVariant }) {
  const cls = cn("h-4 w-4 shrink-0", ICON_COLORS[variant]);
  if (variant === "success") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (variant === "warning" || variant === "destructive") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4m0-4h.01" />
    </svg>
  );
}

export function Alert({
  variant = "info",
  appearance = "soft",
  size = "default",
  title,
  icon,
  onDismiss,
  font,
  motion = "snappy",
  radius,
  accentColor,
  className,
  classNames,
  style,
  children,
  ...props
}: AlertProps) {
  const styleClass =
    appearance === "soft"
      ? SOFT_STYLES[variant]
      : APPEARANCE_OVERRIDES[appearance][variant];

  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn(
        "flex items-start justify-between rounded-lg border lh-enter-fade",
        resolveMotionClass(motion),
        SIZE_CLASSES[size],
        styleClass,
        resolveFontClass(font),
        resolveRadiusClass(radius),
        classNames?.root,
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-2.5">
        <div className={cn("mt-0.5", classNames?.iconWrap)}>
          {icon ?? <DefaultAlertIcon variant={variant} />}
        </div>
        <div className={cn("space-y-0.5 leading-relaxed", classNames?.content)}>
          {title && (
            <p className={cn("font-semibold text-zinc-50", classNames?.title)}>
              {title}
            </p>
          )}
          <div className={classNames?.body}>{children}</div>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className={cn(
            "shrink-0 rounded-md p-1 text-zinc-400 hover:bg-white/[0.08] hover:text-zinc-100 transition-colors cursor-pointer",
            classNames?.dismissButton,
          )}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
