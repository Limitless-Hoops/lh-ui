import * as React from "react";

export interface CheckboxProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> {
  label?: React.ReactNode;
}

const Checkbox = React.forwardRef<HTMLInputElement, CheckboxProps>(
  ({ className = "", label, id, ...props }, ref) => {
    const inputEl = (
      <input
        id={id}
        ref={ref}
        type="checkbox"
        className={`h-4 w-4 rounded border-white/20 bg-white/5 accent-primary cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:cursor-not-allowed disabled:opacity-50 ${className}`.trim()}
        {...props}
      />
    );

    if (!label) {
      return inputEl;
    }

    return (
      <label
        htmlFor={id}
        className="inline-flex items-center gap-2 text-sm text-white/80 cursor-pointer select-none"
      >
        {inputEl}
        <span>{label}</span>
      </label>
    );
  },
);
Checkbox.displayName = "Checkbox";

export { Checkbox };
