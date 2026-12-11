import * as React from "react";

export interface PageShellProps {
  children: React.ReactNode;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "4xl";
  className?: string;
  contentClassName?: string;
}

const MAX_WIDTHS = {
  sm: "max-w-sm",
  md: "max-w-md",
  lg: "max-w-lg",
  xl: "max-w-xl",
  "4xl": "max-w-4xl",
};

export function PageShell({
  children,
  maxWidth = "md",
  className = "",
  contentClassName = "",
}: PageShellProps) {
  return (
    <div
      className={`relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-background p-4 sm:p-8 ${className}`.trim()}
    >
      <div
        className="pointer-events-none absolute top-[-10%] left-1/2 h-125 w-200 -translate-x-1/2 rounded-[100%] bg-primary/20 opacity-50 blur-[120px]"
        aria-hidden="true"
      />
      <div
        className={`z-10 flex w-full ${MAX_WIDTHS[maxWidth]} flex-col items-center ${contentClassName}`.trim()}
      >
        {children}
      </div>
    </div>
  );
}

export interface LoadingScreenProps {
  message?: string;
  fullScreen?: boolean;
  className?: string;
}

export function LoadingScreen({
  message = "Loading...",
  fullScreen = true,
  className = "",
}: LoadingScreenProps) {
  return (
    <div
      role="status"
      aria-live="polite"
      className={`${
        fullScreen ? "min-h-screen bg-surface-darker" : "py-12"
      } flex flex-col items-center justify-center gap-3 text-white/70 ${className}`.trim()}
    >
      <span
        className="h-8 w-8 animate-spin rounded-full border-2 border-white/15 border-t-primary"
        aria-hidden="true"
      />
      {message && <p className="text-sm font-medium tracking-wide">{message}</p>}
    </div>
  );
}
