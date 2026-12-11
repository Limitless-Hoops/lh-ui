import * as React from "react";
import { Input, type InputProps } from "./input";

export interface FormFieldProps extends InputProps {
  label: string;
  labelExtra?: React.ReactNode;
  hint?: string;
  containerClassName?: string;
}

const FormField = React.forwardRef<HTMLInputElement, FormFieldProps>(
  ({ label, labelExtra, hint, id, containerClassName = "", ...props }, ref) => {
    const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className={`space-y-2 ${containerClassName}`.trim()}>
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor={fieldId}
            className="text-xs font-semibold uppercase tracking-wider text-white/80"
          >
            {label}
          </label>
          {labelExtra && (
            <span className="text-xs font-medium uppercase tracking-wider text-white/40">
              {labelExtra}
            </span>
          )}
        </div>
        <Input id={fieldId} ref={ref} {...props} />
        {hint && <p className="text-xs text-white/40">{hint}</p>}
      </div>
    );
  },
);
FormField.displayName = "FormField";

export { FormField };
