import { useEffect, useMemo, useRef, type CSSProperties, type RefObject } from "react";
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

export type PaginationVariant =
  | "default"
  | "ghost"
  | "pill"
  | "minimal"
  | "compact"
  | "infinite"
  | "load-more";

export type PaginationSize = "xs" | "sm" | "default" | "lg";

export interface PaginationProps {
  /** Numbered page index (1-based). Required for numbered/compact variants. */
  currentPage?: number;
  /** Total page count. Required for numbered/compact variants. */
  totalPages?: number;
  /** Callback invoked with next 1-based page number. */
  onPageChange?: (page: number) => void;
  /** Total items count, used to display optional "Showing X–Y of Z" summary. */
  totalItems?: number;
  /** Items per page, used alongside `totalItems` when `showSummary` is true. */
  pageSize?: number;
  /** Show item range summary next to controls (defaults to false). */
  showSummary?: boolean;
  /** Number of sibling pages to display on each side of `currentPage` (defaults to 1). */
  siblingCount?: number;
  /** Render First/Last jump arrows on numbered variants (defaults to false). */
  showFirstLast?: boolean;
  /** Render the pagination even when `totalPages <= 1` if `totalItems > 0` (defaults to false). */
  alwaysShow?: boolean;
  previousLabel?: string;
  nextLabel?: string;
  ariaLabel?: string;

  /** Scroll / incremental ("infinite" | "load-more") mode: whether more items exist. */
  hasMore?: boolean;
  /** Scroll / incremental mode: loading indicator state. */
  loading?: boolean;
  /** Automatically call `onLoadMore` when scrolling near the sentinel (`true` by default for "infinite"). */
  autoLoad?: boolean;
  /** Invoked when sentinel enters view (for "infinite") or fallback button is clicked. */
  onLoadMore?: () => void;
  /** Optional scroll container element ref used as IntersectionObserver `root`. */
  scrollContainerRef?: RefObject<HTMLElement | null>;
  /** IntersectionObserver rootMargin before bottom to pre-trigger load (defaults to "120px"). */
  rootMargin?: string;
  loadMoreLabel?: string;
  loadingLabel?: string;
  /** Optional message rendered once all items are loaded (`!hasMore`). */
  endMessage?: string;

  variant?: PaginationVariant;
  size?: PaginationSize;
  radius?: LhRadius;
  font?: LhFont;
  motion?: LhMotion;
  accentColor?: string;
  className?: string;
  style?: CSSProperties;
  classNames?: SlotClasses<
    | "root"
    | "summary"
    | "controls"
    | "button"
    | "activeButton"
    | "ellipsis"
    | "loadMoreButton"
    | "sentinel"
    | "statusText"
  >;
  styles?: SlotStyles<
    | "root"
    | "summary"
    | "controls"
    | "button"
    | "activeButton"
    | "ellipsis"
    | "loadMoreButton"
    | "statusText"
  >;
}

const SIZE_BUTTON_CLASSES: Record<PaginationSize, string> = {
  xs: "h-6 min-w-6 px-1.5 text-[11px]",
  sm: "h-7 min-w-7 px-2 text-xs",
  default: "h-8 min-w-8 px-2.5 text-xs",
  lg: "h-9 min-w-9 px-3 text-sm",
};

const SIZE_LOAD_MORE_CLASSES: Record<PaginationSize, string> = {
  xs: "h-7 px-3 text-[11px]",
  sm: "h-8 px-3.5 text-xs",
  default: "h-9 px-4 text-xs",
  lg: "h-10 px-5 text-sm",
};

const VARIANT_BUTTON_CLASSES: Record<Exclude<PaginationVariant, "infinite" | "load-more">, string> = {
  default: "rounded-lg border border-white/[0.08] bg-white/[0.025]",
  ghost: "rounded-lg border border-transparent bg-transparent",
  pill: "rounded-full border border-white/[0.08] bg-white/[0.025]",
  minimal: "rounded-md border border-transparent bg-white/[0.02]",
  compact: "rounded-lg border border-white/[0.08] bg-white/[0.03]",
};

type PageToken = number | "ellipsis-left" | "ellipsis-right";

function buildPageRange(currentPage: number, totalPages: number, siblingCount: number): PageToken[] {
  const totalSlots = siblingCount * 2 + 5;
  if (totalPages <= totalSlots) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const leftSibling = Math.max(currentPage - siblingCount, 1);
  const rightSibling = Math.min(currentPage + siblingCount, totalPages);
  const showLeftDots = leftSibling > 2;
  const showRightDots = rightSibling < totalPages - 1;

  if (!showLeftDots && showRightDots) {
    const leftCount = 3 + siblingCount * 2;
    const leftRange = Array.from({ length: leftCount }, (_, i) => i + 1);
    return [...leftRange, "ellipsis-right", totalPages];
  }

  if (showLeftDots && !showRightDots) {
    const rightCount = 3 + siblingCount * 2;
    const start = totalPages - rightCount + 1;
    const rightRange = Array.from({ length: rightCount }, (_, i) => start + i);
    return [1, "ellipsis-left", ...rightRange];
  }

  const midRange = Array.from(
    { length: rightSibling - leftSibling + 1 },
    (_, i) => leftSibling + i,
  );
  return [1, "ellipsis-left", ...midRange, "ellipsis-right", totalPages];
}

export function Pagination({
  currentPage = 1,
  totalPages = 1,
  onPageChange,
  totalItems,
  pageSize = 10,
  showSummary = false,
  siblingCount = 1,
  showFirstLast = false,
  alwaysShow = false,
  previousLabel = "Previous page",
  nextLabel = "Next page",
  ariaLabel = "Pagination",
  hasMore = false,
  loading = false,
  autoLoad,
  onLoadMore,
  scrollContainerRef,
  rootMargin = "120px",
  loadMoreLabel = "Load more",
  loadingLabel = "Loading...",
  endMessage,
  variant = "default",
  size = "default",
  radius,
  font,
  motion = "snappy",
  accentColor,
  className,
  style,
  classNames,
  styles,
}: PaginationProps) {
  const isIncremental = variant === "infinite" || variant === "load-more";
  const shouldAutoLoad = autoLoad ?? variant === "infinite";
  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadMoreRef = useRef(onLoadMore);

  useEffect(() => {
    loadMoreRef.current = onLoadMore;
  }, [onLoadMore]);

  useEffect(() => {
    if (!isIncremental || !shouldAutoLoad || !hasMore || loading) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const hit = entries.some((entry) => entry.isIntersecting);
        if (hit) {
          loadMoreRef.current?.();
        }
      },
      {
        root: scrollContainerRef?.current ?? null,
        rootMargin,
        threshold: 0,
      },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, isIncremental, loading, rootMargin, scrollContainerRef, shouldAutoLoad]);

  const pageTokens = useMemo(
    () => buildPageRange(Math.max(1, currentPage), Math.max(1, totalPages), Math.max(0, siblingCount)),
    [currentPage, siblingCount, totalPages],
  );

  const rootStyle = resolveOverrideStyle({ accentColor, font, style });
  const fontClass = resolveFontClass(font);
  const motionClass = resolveMotionClass(motion);
  const radiusClass = resolveRadiusClass(radius);

  // ── Incremental / Scroll ("infinite" | "load-more") Mode ──
  if (isIncremental) {
    if (!hasMore && !loading && !endMessage) {
      return null;
    }

    return (
      <div
        role="navigation"
        aria-label={ariaLabel}
        style={rootStyle}
        className={cn(
          "flex w-full flex-col items-center justify-center gap-2 py-2.5",
          fontClass,
          classNames?.root,
          className,
        )}
      >
        {hasMore && (
          <div
            ref={sentinelRef}
            aria-hidden="true"
            className={cn("h-px w-full pointer-events-none", classNames?.sentinel)}
          />
        )}

        {hasMore ? (
          <button
            type="button"
            disabled={loading}
            onClick={() => onLoadMore?.()}
            style={styles?.loadMoreButton}
            className={cn(
              "inline-flex items-center justify-center gap-2 border border-white/[0.1] bg-white/[0.04] font-medium text-zinc-200 cursor-pointer",
              "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.08] hover:not-disabled:text-white",
              "disabled:opacity-60 disabled:cursor-not-allowed",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60",
              radiusClass || "rounded-lg",
              motionClass,
              SIZE_LOAD_MORE_CLASSES[size],
              classNames?.loadMoreButton,
            )}
          >
            {loading && (
              <svg className="h-3.5 w-3.5 animate-spin text-(--lh-accent)" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                <path className="opacity-90" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v3a5 5 0 0 0-5 5H4z" />
              </svg>
            )}
            <span>{loading ? loadingLabel : loadMoreLabel}</span>
          </button>
        ) : endMessage ? (
          <p
            style={styles?.statusText}
            className={cn("text-[11px] text-zinc-500", classNames?.statusText)}
          >
            {endMessage}
          </p>
        ) : null}
      </div>
    );
  }

  // ── Numbered / Compact Table & List Mode ──
  const safeTotalPages = Math.max(1, totalPages);
  const safePage = Math.min(Math.max(1, currentPage), safeTotalPages);
  if (safeTotalPages <= 1 && !alwaysShow) {
    return null;
  }

  const navPage = (page: number) => {
    if (page < 1 || page > safeTotalPages || page === safePage) return;
    onPageChange?.(page);
  };

  const btnBase = cn(
    "inline-flex items-center justify-center font-medium tabular-nums text-zinc-300 cursor-pointer select-none",
    "disabled:opacity-35 disabled:cursor-not-allowed",
    "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60",
    motionClass,
    SIZE_BUTTON_CLASSES[size],
    VARIANT_BUTTON_CLASSES[variant],
    radiusClass,
    classNames?.button,
  );

  const rangeStart = totalItems && totalItems > 0 ? (safePage - 1) * pageSize + 1 : 0;
  const rangeEnd = totalItems ? Math.min(safePage * pageSize, totalItems) : 0;

  return (
    <nav
      aria-label={ariaLabel}
      style={rootStyle}
      className={cn(
        "flex w-full flex-wrap items-center gap-3",
        showSummary && typeof totalItems === "number" ? "justify-between" : "justify-center",
        fontClass,
        classNames?.root,
        className,
      )}
    >
      {showSummary && typeof totalItems === "number" && (
        <span
          style={styles?.summary}
          className={cn("text-xs text-zinc-400 tabular-nums", classNames?.summary)}
        >
          {totalItems === 0
            ? "Showing 0 results"
            : `Showing ${rangeStart}–${rangeEnd} of ${totalItems}`}
        </span>
      )}

      <div
        style={styles?.controls}
        className={cn("flex items-center justify-center gap-1.5", classNames?.controls)}
      >
        {showFirstLast && variant !== "compact" && (
          <button
            type="button"
            onClick={() => navPage(1)}
            disabled={safePage === 1}
            aria-label="First page"
            style={styles?.button}
            className={cn(
              btnBase,
              "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.06] hover:not-disabled:text-white",
            )}
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M18 18l-6-6 6-6M11 18l-6-6 6-6" />
            </svg>
          </button>
        )}

        <button
          type="button"
          onClick={() => navPage(safePage - 1)}
          disabled={safePage === 1}
          aria-label={previousLabel}
          style={styles?.button}
          className={cn(
            btnBase,
            "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.06] hover:not-disabled:text-white",
          )}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 18l-6-6 6-6" />
          </svg>
        </button>

        {variant === "compact" ? (
          <span
            style={styles?.statusText}
            className={cn("px-2 text-xs font-medium text-zinc-300 tabular-nums", classNames?.statusText)}
          >
            Page {safePage} of {safeTotalPages}
          </span>
        ) : (
          pageTokens.map((token) => {
            if (token === "ellipsis-left" || token === "ellipsis-right") {
              return (
                <span
                  key={token}
                  style={styles?.ellipsis}
                  className={cn("px-1 text-xs text-zinc-500 select-none", classNames?.ellipsis)}
                  aria-hidden="true"
                >
                  …
                </span>
              );
            }
            const isCurrent = safePage === token;
            return (
              <button
                key={token}
                type="button"
                onClick={() => navPage(token)}
                aria-label={`Page ${token}`}
                aria-current={isCurrent ? "page" : undefined}
                style={isCurrent ? { ...styles?.button, ...styles?.activeButton } : styles?.button}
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
                {token}
              </button>
            );
          })
        )}

        <button
          type="button"
          onClick={() => navPage(safePage + 1)}
          disabled={safePage === safeTotalPages}
          aria-label={nextLabel}
          style={styles?.button}
          className={cn(
            btnBase,
            "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.06] hover:not-disabled:text-white",
          )}
        >
          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
          </svg>
        </button>

        {showFirstLast && variant !== "compact" && (
          <button
            type="button"
            onClick={() => navPage(safeTotalPages)}
            disabled={safePage === safeTotalPages}
            aria-label="Last page"
            style={styles?.button}
            className={cn(
              btnBase,
              "hover:not-disabled:border-white/[0.2] hover:not-disabled:bg-white/[0.06] hover:not-disabled:text-white",
            )}
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18l6-6-6-6M13 18l6-6-6-6" />
            </svg>
          </button>
        )}
      </div>
    </nav>
  );
}
