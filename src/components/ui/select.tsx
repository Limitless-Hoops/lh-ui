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
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export type SelectVariant = "default" | "filled" | "ghost" | "glass";
export type SelectSize = "sm" | "default" | "lg";

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options?: SelectOption[];
  error?: string;
  variant?: SelectVariant;
  selectSize?: SelectSize;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  classNames?: SlotClasses<"root" | "wrapper" | "control" | "chevron" | "error">;
  styles?: SlotStyles<"root" | "wrapper" | "control">;
}

const VARIANT_CLASSES: Record<SelectVariant, string> = {
  default:
    "border border-white/[0.09] bg-surface hover:border-white/[0.16] hover:bg-surface-elevated",
  filled:
    "border border-transparent bg-white/[0.06] hover:bg-white/[0.09]",
  ghost:
    "border border-transparent bg-transparent hover:bg-white/[0.04]",
  glass:
    "border border-white/[0.1] bg-black/45 backdrop-blur-md hover:border-white/[0.18]",
};

const SIZE_CLASSES: Record<SelectSize, string> = {
  sm: "min-h-8 py-1 pl-2.5 pr-8 text-xs rounded-md",
  default: "min-h-9 py-1.5 pl-3 pr-8 text-sm rounded-lg",
  lg: "min-h-10 py-2 pl-3.5 pr-9 text-sm rounded-lg",
};

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  (
    {
      className,
      classNames,
      styles,
      style,
      options,
      error,
      variant = "default",
      selectSize = "default",
      font,
      motion = "snappy",
      radius,
      accentColor,
      children,
      ...props
    },
    ref,
  ) => {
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
          <select
            ref={ref}
            aria-invalid={Boolean(error) || undefined}
            style={{
              appearance: "none",
              WebkitAppearance: "none",
              ...(styles?.control ?? {}),
              ...(style ?? {}),
            }}
            className={cn(
              "lh-select w-full appearance-none font-medium text-zinc-100 shadow-xs outline-none cursor-pointer",
              "disabled:cursor-not-allowed disabled:opacity-45",
              resolveMotionClass(motion),
              VARIANT_CLASSES[variant],
              SIZE_CLASSES[selectSize],
              stateClasses,
              resolveFontClass(font),
              resolveRadiusClass(radius),
              classNames?.control,
              className,
            )}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="bg-zinc-900 text-zinc-100"
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <svg
            className={cn(
              "pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-zinc-400",
              classNames?.chevron,
            )}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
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
Select.displayName = "Select";

export interface SelectFieldProps extends SelectProps {
  label: string;
  hint?: string;
  inline?: boolean;
  layout?: "stacked" | "inline";
  containerClassName?: string;
  classNames?: SelectProps["classNames"] & SlotClasses<"field" | "label" | "hint">;
}

const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  (
    {
      label,
      hint,
      inline = false,
      layout,
      id,
      containerClassName,
      classNames,
      font,
      ...props
    },
    ref,
  ) => {
    const generatedId = useId();
    const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const fieldId = id ?? `${slug || "field"}-${generatedId}`;
    const isInline = layout ? layout === "inline" : inline;

    if (isInline) {
      return (
        <div
          className={cn(
            "flex items-center gap-2.5",
            resolveFontClass(font),
            classNames?.field,
            containerClassName,
          )}
        >
          <label
            htmlFor={fieldId}
            className={cn("shrink-0 text-xs font-medium text-zinc-400", classNames?.label)}
          >
            {label}
          </label>
          <Select id={fieldId} ref={ref} font={font} classNames={classNames} {...props} />
        </div>
      );
    }

    return (
      <div
        className={cn(
          "space-y-1.5",
          resolveFontClass(font),
          classNames?.field,
          containerClassName,
        )}
      >
        <label
          htmlFor={fieldId}
          className={cn("block text-xs font-medium text-zinc-300", classNames?.label)}
        >
          {label}
        </label>
        <Select id={fieldId} ref={ref} font={font} classNames={classNames} {...props} />
        {hint && <p className={cn("text-[11px] text-zinc-500", classNames?.hint)}>{hint}</p>}
      </div>
    );
  },
);
SelectField.displayName = "SelectField";

export { Select, SelectField };
