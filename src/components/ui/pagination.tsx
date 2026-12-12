import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveMotionClass,
  resolveOverrideStyle,
  type LhMotion,
  type SlotClasses,
} from "./style-props.js";

export type PaginationVariant = "default" | "ghost" | "pill";
export type PaginationSize = "sm" | "default" | "lg";

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  variant?: PaginationVariant;
  size?: PaginationSize;
  motion?: LhMotion;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "button" | "activeButton">;
}

const SIZE_CLASSES: Record<PaginationSize, string> = {
  sm: "h-7 w-7 text-xs",
  default: "h-8 w-8 text-xs",
  lg: "h-9 w-9 text-sm",
};

const VARIANT_BASE: Record<PaginationVariant, string> = {
  default: "rounded-lg border border-white/[0.08] bg-white/[0.025]",
  ghost: "rounded-lg border border-transparent bg-transparent",
  pill: "rounded-full border border-white/[0.08] bg-white/[0.025]",
};

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  variant = "default",
  size = "default",
  motion = "snappy",
  accentColor,
  className,
  style,
  classNames,
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const btnBase = cn(
    "inline-flex items-center justify-center font-medium tabular-nums text-zinc-300 cursor-pointer",
    "disabled:opacity-35 disabled:cursor-not-allowed",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60",
    resolveMotionClass(motion),
    SIZE_CLASSES[size],
    VARIANT_BASE[variant],
    classNames?.button,
  );

  return (
    <nav
      aria-label="Pagination"
      style={resolveOverrideStyle({ accentColor, style })}
      className={cn(
        "my-6 flex w-full items-center justify-center gap-1.5",
        classNames?.root,
        className,
      )}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        className={cn(
          btnBase,
          "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.06] hover:not-disabled:text-white",
        )}
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
        </svg>
      </button>

      {pages.map((page) => {
        const isCurrent = currentPage === page;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            aria-label={`Page ${page}`}
            aria-current={isCurrent ? "page" : undefined}
            className={cn(
              btnBase,
              isCurrent
                ? cn(
                    "border-(--lh-accent) bg-(--lh-accent) text-white shadow-(--shadow-neon)",
                    classNames?.activeButton,
                  )
                : "hover:border-white/[0.2] hover:bg-white/[0.06] hover:text-white",
            )}
          >
            {page}
          </button>
        );
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        aria-label="Next page"
        className={cn(
          btnBase,
          "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.06] hover:not-disabled:text-white",
        )}
      >
        <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </nav>
  );
}
