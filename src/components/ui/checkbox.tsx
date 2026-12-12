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
} from "./style-props.js";

export type CheckboxVariant = "default" | "card" | "subtle";
export type CheckboxSize = "sm" | "default" | "lg";

export interface CheckboxProps
  extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "size"> {
  label?: React.ReactNode;
  description?: React.ReactNode;
  variant?: CheckboxVariant;
  size?: CheckboxSize;
  tone?: LhTone;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  classNames?: SlotClasses<"root" | "input" | "label" | "description">;
}

const BOX_SIZES: Record<CheckboxSize, string> = {
  sm: "h-3.5 w-3.5 text-xs rounded-[4px]",
  default: "h-4 w-4 text-sm rounded-[5px]",
  lg: "h-4.5 w-4.5 text-base rounded-[5px]",
};

const TONE_CHECKED: Record<LhTone, string> = {
  default: "checked:border-(--lh-accent) checked:bg-(--lh-accent)",
  primary: "checked:border-(--lh-accent) checked:bg-(--lh-accent)",
  neutral: "checked:border-zinc-200 checked:bg-zinc-200",
  success: "checked:border-emerald-500 checked:bg-emerald-600",
  warning: "checked:border-amber-400 checked:bg-amber-500",
  danger: "checked:border-destructive checked:bg-destructive",
  info: "checked:border-sky-500 checked:bg-sky-600",
};

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  (
    {
      className,
      classNames,
      label,
      description,
      variant = "default",
      size = "default",
      tone = "primary",
      font,
      motion = "snappy",
      radius,
      accentColor,
      style,
      id,
      disabled,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const inputId = id ?? generatedId;

    const inputEl = (
      <input
        id={inputId}
        ref={ref}
        type="checkbox"
        disabled={disabled}
        style={!label ? resolveOverrideStyle({ accentColor, font, style }) : undefined}
        className={cn(
          "lh-checkbox border border-white/20 bg-white/[0.04]",
          "hover:border-white/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/50 focus-visible:ring-offset-1 focus-visible:ring-offset-background",
          "disabled:cursor-not-allowed disabled:opacity-45",
          resolveMotionClass(motion),
          BOX_SIZES[size],
          TONE_CHECKED[tone],
          resolveRadiusClass(radius),
          classNames?.input,
          className,
        )}
        {...props}
      />
    );

    if (!label && !description) {
      return inputEl;
    }

    return (
      <label
        htmlFor={inputId}
        style={resolveOverrideStyle({ accentColor, font, style })}
        className={cn(
          "inline-flex items-start gap-2.5 select-none",
          variant === "card" &&
            "w-full rounded-lg border border-white/[0.08] bg-white/[0.025] p-3 transition-colors hover:border-white/[0.14] hover:bg-white/[0.04]",
          variant === "subtle" &&
            "rounded-md px-2 py-1 hover:bg-white/[0.04]",
          disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer",
          resolveFontClass(font),
          resolveRadiusClass(radius),
          classNames?.root,
        )}
      >
        <span className="mt-0.5 flex items-center">{inputEl}</span>
        <span className="flex flex-col gap-0.5">
          {label && (
            <span className={cn("text-xs sm:text-sm text-zinc-200 leading-snug", classNames?.label)}>
              {label}
            </span>
          )}
          {description && (
            <span className={cn("text-xs text-zinc-400 leading-relaxed", classNames?.description)}>
              {description}
            </span>
          )}
        </span>
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
