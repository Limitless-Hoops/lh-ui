import * as React from "react";

export type AlertVariant = "info" | "success" | "warning" | "destructive";

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  icon?: React.ReactNode;
  onDismiss?: () => void;
}

const ALERT_STYLES: Record<AlertVariant, string> = {
  info: "border-white/10 border-l-4 border-l-primary bg-white/[0.03] text-white/80",
  success: "border-emerald-500/40 bg-emerald-950/30 text-emerald-300",
  warning: "border-amber-500/40 bg-amber-950/30 text-amber-200",
  destructive: "border-red-500/40 bg-red-950/30 text-red-300",
};

const ICON_COLORS: Record<AlertVariant, string> = {
  info: "text-primary",
  success: "text-emerald-400",
  warning: "text-amber-400",
  destructive: "text-red-400",
};

function DefaultAlertIcon({ variant }: { variant: AlertVariant }) {
  const cls = `h-5 w-5 shrink-0 ${ICON_COLORS[variant]}`;
  if (variant === "success") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
      </svg>
    );
  }
  if (variant === "warning" || variant === "destructive") {
    return (
      <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
      </svg>
    );
  }
  return (
    <svg className={cls} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 16v-4m0-4h.01" />
    </svg>
  );
}

export function Alert({
  variant = "info",
  title,
  icon,
  onDismiss,
  className = "",
  children,
  ...props
}: AlertProps) {
  return (
    <div
      role={variant === "destructive" ? "alert" : "status"}
      className={`flex items-start justify-between gap-3 rounded-lg border p-4 text-sm ${ALERT_STYLES[variant]} ${className}`.trim()}
      {...props}
    >
      <div className="flex items-start gap-3">
        <div className="mt-0.5">{icon ?? <DefaultAlertIcon variant={variant} />}</div>
        <div className="space-y-0.5 leading-relaxed">
          {title && <p className="font-bold text-white">{title}</p>}
          <div>{children}</div>
        </div>
      </div>

      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Dismiss alert"
          className="shrink-0 p-1 text-white/50 hover:text-white transition-colors cursor-pointer"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      )}
    </div>
  );
}
