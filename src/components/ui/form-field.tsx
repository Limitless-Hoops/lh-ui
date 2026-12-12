import * as React from "react";
import { useId } from "react";
import { cn } from "../../utils/index.js";
import { Input, type InputProps } from "./input.js";
import { resolveFontClass, type SlotClasses } from "./style-props.js";

export interface FormFieldProps extends InputProps {
  label: string;
  labelExtra?: React.ReactNode;
  hint?: string;
  layout?: "stacked" | "inline";
  containerClassName?: string;
  classNames?: InputProps["classNames"] &
    SlotClasses<"field" | "header" | "label" | "labelExtra" | "hint">;
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  (
    {
      label,
      labelExtra,
      hint,
      id,
      layout = "stacked",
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

    const inputEl = (
      <Input
        id={fieldId}
        ref={ref}
        font={font}
        classNames={classNames}
        {...props}
      />
    );

    if (layout === "inline") {
      return (
        <div
          className={cn(
            "flex items-center gap-3",
            resolveFontClass(font),
            classNames?.field,
            containerClassName,
          )}
        >
          <label
            htmlFor={fieldId}
            className={cn(
              "shrink-0 text-xs font-medium text-zinc-300",
              classNames?.label,
            )}
          >
            {label}
          </label>
          {inputEl}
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
        <div className={cn("flex items-center justify-between gap-2", classNames?.header)}>
          <label
            htmlFor={fieldId}
            className={cn("text-xs font-medium text-zinc-300", classNames?.label)}
          >
            {label}
          </label>
          {labelExtra && (
            <span className={cn("text-[11px] font-medium text-zinc-500", classNames?.labelExtra)}>
              {labelExtra}
            </span>
          )}
        </div>
        {inputEl}
        {hint && <p className={cn("text-[11px] text-zinc-500", classNames?.hint)}>{hint}</p>}
      </div>
    );
  },
);
FormField.displayName = "FormField";

export { FormField };
