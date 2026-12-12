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
  type SlotStyles,
} from "./style-props.js";

export type InputVariant = "default" | "filled" | "ghost" | "glass";
export type InputSize = "sm" | "default" | "lg";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  variant?: InputVariant;
  inputSize?: InputSize;
  error?: string;
  prefixText?: string;
  leadingIcon?: React.ReactNode;
  trailingIcon?: React.ReactNode;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  classNames?: SlotClasses<"root" | "wrapper" | "control" | "prefix" | "suffix" | "error">;
  styles?: SlotStyles<"root" | "wrapper" | "control">;
}

const VARIANT_CLASSES: Record<InputVariant, string> = {
  default:
    "border border-white/[0.09] bg-white/[0.03] hover:border-white/[0.16] hover:bg-white/[0.05] focus-visible:bg-white/[0.05]",
  filled:
    "border border-transparent bg-white/[0.06] hover:bg-white/[0.08] focus-visible:bg-white/[0.07]",
  ghost:
    "border border-transparent bg-transparent hover:bg-white/[0.04] focus-visible:bg-white/[0.04]",
  glass:
    "border border-white/[0.1] bg-black/40 backdrop-blur-md hover:border-white/[0.18]",
};

const SIZE_CLASSES: Record<InputSize, string> = {
  sm: "min-h-8 py-1 text-xs rounded-md",
  default: "min-h-9 py-1.5 text-sm rounded-lg",
  lg: "min-h-10 py-2 text-sm rounded-lg",
};

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  (
    {
      className,
      classNames,
      styles,
      style,
      type,
      variant = "default",
      inputSize = "default",
      error,
      prefixText,
      leadingIcon,
      trailingIcon,
      font,
      motion = "snappy",
      radius,
      accentColor,
      ...props
    },
    ref,
  ) => {
    const hasLeading = Boolean(prefixText || leadingIcon);
    const hasTrailing = Boolean(trailingIcon);

    const paddingClass = cn(
      hasLeading ? (inputSize === "sm" ? "pl-8" : "pl-9") : "px-3",
      hasTrailing ? "pr-9" : !hasLeading ? undefined : "pr-3",
    );

    const stateClasses = error
      ? "border-destructive/80 focus-visible:border-destructive focus-visible:ring-2 focus-visible:ring-destructive/30"
      : "focus-visible:border-(--lh-accent)/80 focus-visible:ring-2 focus-visible:ring-(--lh-accent)/25";

    const rootStyle = resolveOverrideStyle({ accentColor, font, style: styles?.root });

    return (
      <div
        style={rootStyle}
        className={cn("w-full flex flex-col gap-1.5", classNames?.root)}
      >
        <div
          style={styles?.wrapper}
          className={cn("relative w-full", classNames?.wrapper)}
        >
          {hasLeading && (
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3 text-xs text-zinc-400",
                classNames?.prefix,
              )}
            >
              {leadingIcon ?? prefixText}
            </div>
          )}
          <input
            type={type}
            ref={ref}
            aria-invalid={Boolean(error) || undefined}
            style={{ ...(styles?.control ?? {}), ...(style ?? {}) }}
            className={cn(
              "w-full text-zinc-100 shadow-xs outline-none placeholder:text-zinc-500",
              "file:border-0 file:bg-transparent file:text-xs file:font-medium",
              "disabled:cursor-not-allowed disabled:opacity-45",
              resolveMotionClass(motion),
              VARIANT_CLASSES[variant],
              SIZE_CLASSES[inputSize],
              paddingClass,
              stateClasses,
              resolveFontClass(font),
              resolveRadiusClass(radius),
              classNames?.control,
              className,
            )}
            {...props}
          />
          {hasTrailing && (
            <div
              className={cn(
                "pointer-events-none absolute inset-y-0 right-0 flex items-center pr-3 text-xs text-zinc-400",
                classNames?.suffix,
              )}
            >
              {trailingIcon}
            </div>
          )}
        </div>
        {error && (
          <p className={cn("text-xs font-medium text-red-400 lh-enter-up", classNames?.error)}>
            {error}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
