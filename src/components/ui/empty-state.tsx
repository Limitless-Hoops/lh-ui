import * as React from "react";

export interface EmptyStateProps {
  icon?: React.ReactNode;
  title?: string;
  description: string;
  action?: React.ReactNode;
  compact?: boolean;
  className?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  compact = false,
  className = "",
}: EmptyStateProps) {
  if (compact) {
    return (
      <p className={`text-sm italic text-white/40 ${className}`.trim()}>{description}</p>
    );
  }

  return (
    <div
      className={`flex flex-col items-center justify-center py-12 px-4 text-center text-white/60 ${className}`.trim()}
    >
      {icon && <div className="mb-3 text-primary">{icon}</div>}
      {title && <h3 className="mb-1 text-lg font-bold text-white">{title}</h3>}
      <p className="max-w-md text-sm sm:text-base">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
