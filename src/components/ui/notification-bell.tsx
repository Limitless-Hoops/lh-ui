import * as React from "react";
import { useEffect, useMemo, useRef, useState } from "react";
import { cn } from "../../utils/index.js";
import { useAnimatedPresence } from "./motion-utils.js";
import { Pagination } from "./pagination.js";
import { defaultRenderLink, type LinkRenderer } from "./nav-types.js";
import {
  resolveFontClass,
  resolveMotionClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export type NotificationBellVariant = "default" | "glass" | "solid" | "minimal";
export type NotificationBellSize = "sm" | "default" | "lg";
export type NotificationBadgeMode = "count" | "dot";

export interface NotificationBellItem {
  id: string;
  category: string;
  categoryLabel?: string;
  priority?: "high" | "medium" | "low";
  title: string;
  summary: string;
  actionLabel?: string;
  actionHref?: string;
  read?: boolean;
  dismissible?: boolean;
  createdAt?: string;
}

export interface NotificationBellProps {
  items: NotificationBellItem[];
  unreadCount?: number;
  onItemClick?: (item: NotificationBellItem) => void;
  onDismissItem?: (id: string) => void;
  onMarkAllRead?: () => void;
  footerAction?: { label: string; href?: string; onClick?: () => void };
  renderLink?: LinkRenderer;
  emptyTitle?: string;
  emptyDescription?: string;
  title?: string;
  badgeMode?: NotificationBadgeMode;
  showCategoryFilter?: boolean;
  /** Number of items revealed per scroll batch (defaults to 8). */
  pageSize?: number;
  /** Optional server-side pagination flag when more items exist beyond `items`. */
  hasMore?: boolean;
  loadingMore?: boolean;
  onLoadMore?: () => void;
  loadMoreLabel?: string;
  loadingLabel?: string;
  endMessage?: string;
  variant?: NotificationBellVariant;
  size?: NotificationBellSize;
  align?: "left" | "right";
  motion?: LhMotion;
  font?: LhFont;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<
    | "root"
    | "trigger"
    | "badge"
    | "popover"
    | "header"
    | "filters"
    | "list"
    | "item"
    | "itemUnread"
    | "empty"
    | "footer"
  >;
  styles?: SlotStyles<"root" | "trigger" | "popover">;
}

const TRIGGER_VARIANT_CLASSES: Record<NotificationBellVariant, string> = {
  default:
    "border border-white/[0.1] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.08] hover:text-white",
  glass:
    "border border-white/[0.1] bg-zinc-900/70 backdrop-blur-md text-zinc-200 hover:border-white/[0.2] hover:text-white",
  solid:
    "border border-white/[0.08] bg-surface text-zinc-200 hover:bg-white/[0.08] hover:text-white",
  minimal:
    "border border-transparent bg-transparent text-white hover:bg-transparent hover:text-zinc-300",
};

const TRIGGER_SIZE_CLASSES: Record<NotificationBellSize, string> = {
  sm: "h-8 w-8 rounded-lg",
  default: "h-9 w-9 rounded-full",
  lg: "h-10 w-10 rounded-full",
};

const PRIORITY_DOT_CLASSES: Record<"high" | "medium" | "low", string> = {
  high: "bg-(--lh-accent) shadow-[0_0_8px_var(--lh-accent)]",
  medium: "bg-amber-400",
  low: "bg-zinc-400",
};

export function NotificationBell({
  items,
  unreadCount,
  onItemClick,
  onDismissItem,
  onMarkAllRead,
  footerAction,
  renderLink = defaultRenderLink,
  emptyTitle = "You're all caught up",
  emptyDescription = "No new notifications or recommendations right now.",
  title = "Notifications",
  badgeMode = "count",
  showCategoryFilter = true,
  pageSize = 8,
  hasMore = false,
  loadingMore = false,
  onLoadMore,
  loadMoreLabel,
  loadingLabel,
  endMessage,
  variant = "glass",
  size = "default",
  align = "right",
  motion = "snappy",
  font,
  accentColor,
  className,
  style,
  classNames,
  styles,
}: NotificationBellProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [visibleCount, setVisibleCount] = useState(pageSize);
  const { shouldRender, isVisible } = useAnimatedPresence(open, 150);

  const computedUnread = useMemo(
    () =>
      typeof unreadCount === "number"
        ? unreadCount
        : items.filter((item) => !item.read).length,
    [items, unreadCount],
  );

  const categories = useMemo(() => {
    const map = new Map<string, string>();
    for (const item of items) {
      if (!item.category) continue;
      if (!map.has(item.category)) {
        map.set(
          item.category,
          item.categoryLabel || item.category.charAt(0).toUpperCase() + item.category.slice(1),
        );
      }
    }
    return Array.from(map.entries()).map(([id, label]) => ({ id, label }));
  }, [items]);

  const effectiveCategory =
    selectedCategory !== "all" && categories.some((c) => c.id === selectedCategory)
      ? selectedCategory
      : "all";

  const filteredItems = useMemo(
    () =>
      effectiveCategory === "all"
        ? items
        : items.filter((item) => item.category === effectiveCategory),
    [effectiveCategory, items],
  );

  const visibleItems = useMemo(
    () => filteredItems.slice(0, visibleCount),
    [filteredItems, visibleCount],
  );
  const hasBufferedMore = visibleCount < filteredItems.length;
  const effectiveHasMore = hasBufferedMore || hasMore;

  const selectCategory = (catId: string) => {
    setSelectedCategory(catId);
    setVisibleCount(pageSize);
  };

  const handleLoadMore = () => {
    if (visibleCount < filteredItems.length) {
      setVisibleCount((prev) => prev + pageSize);
      return;
    }
    if (hasMore && !loadingMore) {
      onLoadMore?.();
    }
  };

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointerDown);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  const alignClass = align === "left" ? "left-0 origin-top-left" : "right-0 origin-top-right";

  return (
    <div
      ref={rootRef}
      style={resolveOverrideStyle({ accentColor, font, style: styles?.root ?? style })}
      className={cn("relative inline-flex", resolveFontClass(font), classNames?.root, className)}
    >
      <button
        type="button"
        aria-label={computedUnread > 0 ? `${title} (${computedUnread} unread)` : title}
        aria-haspopup="menu"
        aria-expanded={open}
        style={styles?.trigger}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "relative inline-flex items-center justify-center cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
          TRIGGER_VARIANT_CLASSES[variant],
          TRIGGER_SIZE_CLASSES[size],
          resolveMotionClass(motion),
          classNames?.trigger,
        )}
      >
        <svg
          className="h-4 w-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>

        {computedUnread > 0 && (
          badgeMode === "dot" ? (
            <span
              className={cn(
                "absolute top-1.5 right-1.5 h-2 w-2 rounded-full bg-(--lh-accent) ring-2 ring-zinc-950",
                classNames?.badge,
              )}
              aria-hidden="true"
            />
          ) : (
            <span
              className={cn(
                "absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-(--lh-accent) text-white text-[10px] font-bold leading-none flex items-center justify-center ring-2 ring-zinc-950 shadow-[0_0_10px_rgba(153,0,0,0.45)]",
                classNames?.badge,
              )}
            >
              {computedUnread > 9 ? "9+" : computedUnread}
            </span>
          )
        )}
      </button>

      {shouldRender && (
        <div
          role="menu"
          style={styles?.popover}
          className={cn(
            "absolute top-full mt-2 z-50 w-[min(22rem,calc(100vw-2rem))] sm:w-96 rounded-2xl border border-white/[0.1] bg-zinc-950/95 backdrop-blur-xl shadow-[var(--shadow-elevated)] overflow-hidden transition-all duration-150 ease-(--ease-snappy)",
            alignClass,
            isVisible ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 -translate-y-1 pointer-events-none",
            classNames?.popover,
          )}
        >
          <div
            className={cn(
              "px-4 py-3 border-b border-white/[0.08] flex items-center justify-between gap-2",
              classNames?.header,
            )}
          >
            <div className="flex items-center gap-2">
              <span className="text-xs sm:text-sm font-semibold text-white">{title}</span>
              {computedUnread > 0 && (
                <span className="rounded-full bg-white/[0.08] border border-white/[0.1] px-2 py-0.5 text-[10px] font-medium text-zinc-200">
                  {computedUnread} new
                </span>
              )}
            </div>
            {onMarkAllRead && computedUnread > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Mark all read
              </button>
            )}
          </div>

          {showCategoryFilter && categories.length > 1 && (
            <div
              className={cn(
                "px-3 py-2 border-b border-white/[0.06] flex items-center gap-1.5 overflow-x-auto",
                classNames?.filters,
              )}
            >
              <button
                type="button"
                onClick={() => selectCategory("all")}
                className={cn(
                  "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer shrink-0",
                  effectiveCategory === "all"
                    ? "bg-(--lh-accent) text-white"
                    : "bg-white/[0.04] text-zinc-400 hover:text-zinc-200",
                )}
              >
                All
              </button>
              {categories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className={cn(
                    "rounded-full px-2.5 py-0.5 text-[11px] font-medium transition-colors cursor-pointer shrink-0",
                    effectiveCategory === cat.id
                      ? "bg-(--lh-accent) text-white"
                      : "bg-white/[0.04] text-zinc-400 hover:text-zinc-200",
                  )}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          )}

          <div ref={listRef} className={cn("max-h-80 overflow-y-auto divide-y divide-white/[0.05]", classNames?.list)}>
            {filteredItems.length === 0 ? (
              <div className={cn("px-4 py-8 text-center", classNames?.empty)}>
                <p className="text-xs font-medium text-zinc-200">{emptyTitle}</p>
                <p className="text-[11px] text-zinc-500 mt-1">{emptyDescription}</p>
              </div>
            ) : (
              <>
                {visibleItems.map((item) => {
                  const priority = item.priority || "medium";
                  const isUnread = !item.read;
                  return (
                    <div
                      key={item.id}
                      className={cn(
                        "px-4 py-3 transition-colors hover:bg-white/[0.04] flex items-start gap-2.5",
                        isUnread && cn("bg-white/[0.025]", classNames?.itemUnread),
                        classNames?.item,
                      )}
                    >
                      <span
                        className={cn(
                          "mt-1.5 h-2 w-2 rounded-full shrink-0",
                          isUnread ? PRIORITY_DOT_CLASSES[priority] : "bg-zinc-600",
                        )}
                        aria-hidden="true"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          setOpen(false);
                          onItemClick?.(item);
                        }}
                        className="min-w-0 flex-1 text-left cursor-pointer"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-semibold text-white">
                            {item.title}
                          </span>
                          <span className="rounded bg-white/[0.06] border border-white/[0.08] px-1.5 py-0.5 text-[10px] font-medium text-zinc-300">
                            {item.categoryLabel || item.category}
                          </span>
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2">
                          {item.summary}
                        </p>
                        {item.actionLabel && (
                          <span className="inline-block mt-1 text-[11px] font-medium text-red-400">
                            {item.actionLabel} →
                          </span>
                        )}
                      </button>
                      {item.dismissible && onDismissItem && (
                        <button
                          type="button"
                          aria-label={`Dismiss ${item.title}`}
                          onClick={() => onDismissItem(item.id)}
                          className="rounded-md p-1 text-zinc-500 hover:bg-white/[0.08] hover:text-zinc-200 transition-colors cursor-pointer shrink-0"
                        >
                          <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                            <path d="M18 6 6 18" />
                            <path d="m6 6 12 12" />
                          </svg>
                        </button>
                      )}
                    </div>
                  );
                })}
                <Pagination
                  variant="infinite"
                  size="xs"
                  scrollContainerRef={listRef}
                  rootMargin="64px"
                  hasMore={effectiveHasMore}
                  loading={Boolean(loadingMore && !hasBufferedMore)}
                  onLoadMore={handleLoadMore}
                  loadMoreLabel={loadMoreLabel}
                  loadingLabel={loadingLabel}
                  endMessage={endMessage}
                  font={font}
                  accentColor={accentColor}
                  classNames={{
                    root: "px-4 py-2",
                    loadMoreButton: "w-full",
                  }}
                />
              </>
            )}
          </div>

          {footerAction && (
            <div
              className={cn(
                "px-4 py-2.5 border-t border-white/[0.08] bg-white/[0.02] text-center",
                classNames?.footer,
              )}
            >
              {footerAction.href ? (
                renderLink({
                  href: footerAction.href,
                  onClick: () => setOpen(false),
                  className: "text-xs font-medium text-zinc-300 hover:text-white transition-colors",
                  children: footerAction.label,
                })
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    footerAction.onClick?.();
                  }}
                  className="text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
                >
                  {footerAction.label}
                </button>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
