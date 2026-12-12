import * as React from "react";
import { useId } from "react";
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
  type SlotStyles,
} from "./style-props.js";

export type SwitchVariant = "default" | "card";
export type SwitchSize = "sm" | "default" | "lg";

export interface SwitchProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  variant?: SwitchVariant;
  size?: SwitchSize;
  tone?: LhTone;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  label?: React.ReactNode;
  description?: React.ReactNode;
  onCheckedChange?: (checked: boolean) => void;
  classNames?: SlotClasses<"root" | "track" | "thumb" | "label" | "description">;
  styles?: SlotStyles<"root" | "track" | "thumb">;
}

const TRACK_SIZES: Record<SwitchSize, string> = {
  sm: "h-4 w-7",
  default: "h-5 w-9",
  lg: "h-6 w-11",
};

const THUMB_SIZES: Record<SwitchSize, string> = {
  sm: "h-3 w-3 peer-checked:translate-x-3",
  default: "h-3.5 w-3.5 peer-checked:translate-x-4",
  lg: "h-4.5 w-4.5 peer-checked:translate-x-5",
};

const TONE_CHECKED_CLASSES: Record<LhTone, string> = {
  default: "peer-checked:bg-(--lh-accent) peer-checked:border-(--lh-accent)",
  primary: "peer-checked:bg-(--lh-accent) peer-checked:border-(--lh-accent)",
  neutral: "peer-checked:bg-zinc-200 peer-checked:border-zinc-200",
  success: "peer-checked:bg-emerald-600 peer-checked:border-emerald-500",
  warning: "peer-checked:bg-amber-500 peer-checked:border-amber-400",
  danger: "peer-checked:bg-destructive peer-checked:border-destructive",
  info: "peer-checked:bg-sky-600 peer-checked:border-sky-500",
};

const Switch = React.forwardRef<HTMLInputElement, SwitchProps>(
  (
    {
      variant = "default",
      size = "default",
      tone = "primary",
      font,
      motion = "snappy",
      radius,
      accentColor,
      label,
      description,
      onChange,
      onCheckedChange,
      className,
      classNames,
      styles,
      style,
      id,
      disabled,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange?.(e);
      onCheckedChange?.(e.target.checked);
    };

    const motionClass =
      motion === "none" ? "transition-none" : resolveMotionClass(motion);

    const toggleEl = (
      <span className="relative inline-flex shrink-0 items-center">
        <input
          id={inputId}
          ref={ref}
          type="checkbox"
          role="switch"
          disabled={disabled}
          onChange={handleChange}
          className="sr-only peer"
          {...props}
        />
        <span
          aria-hidden="true"
          style={styles?.track}
          className={cn(
            "relative inline-flex shrink-0 cursor-pointer items-center rounded-full border border-white/15 bg-white/[0.08] p-0.5",
            "peer-focus-visible:outline-none peer-focus-visible:ring-2 peer-focus-visible:ring-(--lh-accent)/50 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-background",
            "peer-disabled:cursor-not-allowed peer-disabled:opacity-45",
            TRACK_SIZES[size],
            TONE_CHECKED_CLASSES[tone],
            motionClass,
            resolveRadiusClass(radius),
            classNames?.track,
          )}
        />
        <span
          aria-hidden="true"
          style={styles?.thumb}
          className={cn(
            "pointer-events-none absolute left-0.75 rounded-full bg-white shadow-sm",
            tone === "neutral" && "peer-checked:bg-zinc-950",
            THUMB_SIZES[size],
            motionClass,
            classNames?.thumb,
          )}
        />
      </span>
    );

    const rootStyle = resolveOverrideStyle({
      accentColor,
      font,
      style: { ...(styles?.root ?? {}), ...(style ?? {}) },
    });

    if (!label && !description) {
      return (
        <label
          htmlFor={inputId}
          style={rootStyle}
          className={cn(
            "inline-flex items-center select-none",
            disabled ? "cursor-not-allowed" : "cursor-pointer",
            classNames?.root,
            className,
          )}
        >
          {toggleEl}
        </label>
      );
    }

    return (
      <label
        htmlFor={inputId}
        style={rootStyle}
        className={cn(
          "inline-flex items-center justify-between gap-3 select-none",
          variant === "card" &&
            "w-full rounded-lg border border-white/[0.08] bg-white/[0.02] px-3.5 py-2.5 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          resolveFontClass(font),
          resolveRadiusClass(radius),
          classNames?.root,
          className,
        )}
      >
        <span className="flex flex-col gap-0.5">
          {label && (
            <span className={cn("text-sm font-medium text-zinc-200", classNames?.label)}>
              {label}
            </span>
          )}
          {description && (
            <span className={cn("text-xs text-zinc-400", classNames?.description)}>
              {description}
            </span>
          )}
        </span>
        {toggleEl}
      </label>
    );
  },
);
Switch.displayName = "Switch";

export { Switch };
