import * as React from "react";

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: string;
  prefixText?: string;
  leadingIcon?: React.ReactNode;
}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className = "", type, error, prefixText, leadingIcon, ...props }, ref) => {
    const leftPadding = prefixText || leadingIcon ? "pl-11 pr-4" : "px-4";
    const defaultClasses = `w-full rounded-xl border bg-white/5 ${leftPadding} h-12 text-sm text-white shadow-sm transition-all hover:bg-white/10 file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-white/30 focus-visible:outline-none focus-visible:ring-2 disabled:cursor-not-allowed disabled:opacity-50`;

    const stateClasses = error
      ? "border-destructive focus-visible:border-destructive focus-visible:ring-destructive/50"
      : "border-white/10 focus-visible:border-primary focus-visible:ring-primary/50 focus-visible:bg-white/10";

    return (
      <div className="w-full flex flex-col gap-2">
        <div className="relative w-full">
          {(prefixText || leadingIcon) && (
            <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none text-white/50 text-sm">
              {leadingIcon ?? prefixText}
            </div>
          )}
          <input
            type={type}
            className={`${defaultClasses} ${stateClasses} ${className}`.trim()}
            ref={ref}
            {...props}
          />
        </div>
        {error && (
          <p className="text-xs font-medium text-destructive animate-in slide-in-from-top-1">
            {error}
          </p>
        )}
      </div>
    );
  },
);
Input.displayName = "Input";

export { Input };
