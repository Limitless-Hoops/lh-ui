import * as React from "react";

export interface SelectOption {
  value: string;
  label: string;
  disabled?: boolean;
}

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options?: SelectOption[];
  error?: string;
}

const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = "", options, error, children, ...props }, ref) => {
    const baseClasses =
      "w-full appearance-none rounded-xl border bg-background px-4 pr-10 h-11 text-sm font-medium text-white shadow-sm transition-all hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer";
    const stateClasses = error
      ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50"
      : "border-white/15 focus-visible:border-primary focus-visible:ring-primary/50";

    return (
      <div className="w-full flex flex-col gap-2">
        <div className="relative w-full">
          <select
            ref={ref}
            className={`${baseClasses} ${stateClasses} ${className}`.trim()}
            {...props}
          >
            {options
              ? options.map((opt) => (
                  <option
                    key={opt.value}
                    value={opt.value}
                    disabled={opt.disabled}
                    className="bg-zinc-900 text-white"
                  >
                    {opt.label}
                  </option>
                ))
              : children}
          </select>
          <svg
            className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-white/50"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            aria-hidden="true"
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 9l6 6 6-6" />
          </svg>
        </div>
        {error && <p className="text-xs font-medium text-destructive">{error}</p>}
      </div>
    );
  },
);
Select.displayName = "Select";

export interface SelectFieldProps extends SelectProps {
  label: string;
  hint?: string;
  inline?: boolean;
  containerClassName?: string;
}

const SelectField = React.forwardRef<HTMLSelectElement, SelectFieldProps>(
  ({ label, hint, inline = false, id, containerClassName = "", ...props }, ref) => {
    const fieldId = id ?? label.toLowerCase().replace(/\s+/g, "-");

    if (inline) {
      return (
        <div className={`flex items-center gap-3 ${containerClassName}`.trim()}>
          <label
            htmlFor={fieldId}
            className="shrink-0 text-xs font-extrabold uppercase tracking-wider text-white/60"
          >
            {label}
          </label>
          <Select id={fieldId} ref={ref} {...props} />
        </div>
      );
    }

    return (
      <div className={`space-y-2 ${containerClassName}`.trim()}>
        <label
          htmlFor={fieldId}
          className="block text-xs font-semibold uppercase tracking-wider text-white/80"
        >
          {label}
        </label>
        <Select id={fieldId} ref={ref} {...props} />
        {hint && <p className="text-xs text-white/40">{hint}</p>}
      </div>
    );
  },
);
SelectField.displayName = "SelectField";

export { Select, SelectField };
