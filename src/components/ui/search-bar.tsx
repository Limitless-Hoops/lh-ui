import * as React from "react";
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

export type SearchBarVariant = "default" | "glass" | "solid" | "minimal";
export type SearchBarSize = "sm" | "default" | "lg";

export interface SearchBarItem {
  id: string;
  title: string;
  description?: string;
  group?: string;
  badge?: string;
  keywords?: string[];
  disabled?: boolean;
}

export interface SearchBarProps<T extends SearchBarItem = SearchBarItem> {
  query: string;
  onQueryChange: (value: string) => void;
  items: T[];
  onSelect: (item: T) => void;
  placeholder?: string;
  emptyMessage?: string;
  shortcutHint?: string | false;
  enableGlobalShortcut?: boolean;
  openOnFocus?: boolean;
  maxResults?: number;
  ariaLabel?: string;
  renderBadge?: (item: T) => React.ReactNode;
  variant?: SearchBarVariant;
  size?: SearchBarSize;
  font?: LhFont;
  motion?: LhMotion;
  radius?: LhRadius;
  accentColor?: string;
  className?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<
    | "root"
    | "inputWrap"
    | "input"
    | "icon"
    | "shortcut"
    | "clearButton"
    | "dropdown"
    | "groupHeader"
    | "item"
    | "itemActive"
    | "itemTitle"
    | "itemDescription"
    | "badge"
    | "empty"
  >;
  styles?: SlotStyles<"root" | "inputWrap" | "dropdown">;
}

const VARIANT_CLASSES: Record<SearchBarVariant, string> = {
  default:
    "border border-white/[0.1] bg-white/[0.03] hover:border-white/[0.18] focus-within:border-(--lh-accent)/70 focus-within:bg-white/[0.05]",
  glass:
    "border border-white/[0.1] bg-zinc-950/75 backdrop-blur-md shadow-[var(--shadow-card)] hover:border-white/[0.18] focus-within:border-(--lh-accent)/70",
  solid:
    "border border-white/[0.08] bg-surface hover:border-white/[0.16] focus-within:border-(--lh-accent)/70",
  minimal:
    "border border-transparent bg-white/[0.04] hover:bg-white/[0.06] focus-within:border-white/[0.14] focus-within:bg-white/[0.06]",
};

const SIZE_CLASSES: Record<SearchBarSize, string> = {
  sm: "h-9 px-3 text-xs rounded-lg gap-2",
  default: "h-10 px-3.5 text-sm rounded-xl gap-2.5",
  lg: "h-11 px-4 text-sm rounded-xl gap-3",
};

export function SearchBar<T extends SearchBarItem = SearchBarItem>({
  query,
  onQueryChange,
  items,
  onSelect,
  placeholder = "Search settings...",
  emptyMessage = "No matching settings found.",
  shortcutHint = "⌘K",
  enableGlobalShortcut = false,
  openOnFocus = true,
  maxResults = 14,
  ariaLabel = "Search",
  renderBadge,
  variant = "glass",
  size = "default",
  font,
  motion = "snappy",
  radius,
  accentColor,
  className,
  style,
  classNames,
  styles,
}: SearchBarProps<T>) {
  const rootRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listboxId = React.useId();

  const [focused, setFocused] = React.useState(false);
  const [activeIndex, setActiveIndex] = React.useState(0);

  const visibleItems = React.useMemo(() => items.slice(0, maxResults), [items, maxResults]);
  const hasQuery = query.trim().length > 0;
  const isOpen = focused && (hasQuery || (openOnFocus && visibleItems.length > 0));

  React.useEffect(() => {
    setActiveIndex(0);
  }, [query, visibleItems.length]);

  React.useEffect(() => {
    if (!enableGlobalShortcut) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        inputRef.current?.focus();
        inputRef.current?.select();
        setFocused(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [enableGlobalShortcut]);

  React.useEffect(() => {
    if (!focused) return;
    const onPointerDown = (e: MouseEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setFocused(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [focused]);

  const handleSelectItem = (item: T) => {
    if (item.disabled) return;
    setFocused(false);
    inputRef.current?.blur();
    onSelect(item);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Escape") {
      if (query) {
        onQueryChange("");
      } else {
        setFocused(false);
        inputRef.current?.blur();
      }
      return;
    }
    if (!visibleItems.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((prev) => (prev + 1) % visibleItems.length);
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((prev) => (prev - 1 + visibleItems.length) % visibleItems.length);
    } else if (e.key === "Enter" && isOpen) {
      e.preventDefault();
      const target = visibleItems[activeIndex];
      if (target) handleSelectItem(target);
    }
  };

  // Group items preserving order of appearance for clean scannable sections.
  const groupedSections = React.useMemo(() => {
    const groups: Array<{ group: string; entries: Array<{ item: T; flatIndex: number }> }> = [];
    const map = new Map<string, Array<{ item: T; flatIndex: number }>>();
    visibleItems.forEach((item, idx) => {
      const key = item.group || "";
      let list = map.get(key);
      if (!list) {
        list = [];
        map.set(key, list);
        groups.push({ group: key, entries: list });
      }
      list.push({ item, flatIndex: idx });
    });
    return groups;
  }, [visibleItems]);

  const activeItem = visibleItems[activeIndex];

  return (
    <div
      ref={rootRef}
      style={resolveOverrideStyle({ accentColor, font, style: styles?.root ?? style })}
      className={cn("relative w-full", resolveFontClass(font), classNames?.root, className)}
    >
      <div
        style={styles?.inputWrap}
        className={cn(
          "flex items-center w-full",
          VARIANT_CLASSES[variant],
          SIZE_CLASSES[size],
          resolveMotionClass(motion),
          resolveRadiusClass(radius),
          classNames?.inputWrap,
        )}
      >
        <svg
          className={cn("h-4 w-4 shrink-0 text-zinc-400", classNames?.icon)}
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <path d="m21 21-4.3-4.3" />
        </svg>

        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-label={ariaLabel}
          aria-expanded={isOpen}
          aria-controls={isOpen ? listboxId : undefined}
          aria-activedescendant={isOpen && activeItem ? `${listboxId}-${activeItem.id}` : undefined}
          aria-autocomplete="list"
          value={query}
          placeholder={placeholder}
          onFocus={() => setFocused(true)}
          onChange={(e) => {
            onQueryChange(e.target.value);
            if (!focused) setFocused(true);
          }}
          onKeyDown={handleKeyDown}
          className={cn(
            "w-full bg-transparent text-zinc-100 placeholder:text-zinc-500 focus:outline-none [&::-webkit-search-cancel-button]:appearance-none",
            classNames?.input,
          )}
        />

        {hasQuery ? (
          <button
            type="button"
            aria-label="Clear search"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => {
              onQueryChange("");
              inputRef.current?.focus();
            }}
            className={cn(
              "rounded-md px-1.5 py-0.5 text-[11px] font-medium text-zinc-400 hover:bg-white/[0.08] hover:text-white transition-colors cursor-pointer shrink-0",
              classNames?.clearButton,
            )}
          >
            Clear
          </button>
        ) : shortcutHint ? (
          <kbd
            className={cn(
              "hidden sm:inline-flex items-center rounded-md border border-white/[0.1] bg-white/[0.04] px-1.5 py-0.5 font-mono text-[10px] font-medium text-zinc-400 shrink-0",
              classNames?.shortcut,
            )}
          >
            {shortcutHint}
          </kbd>
        ) : null}
      </div>

      {isOpen && (
        <div
          id={listboxId}
          role="listbox"
          style={styles?.dropdown}
          className={cn(
            "absolute left-0 right-0 top-full mt-2 z-50 max-h-80 overflow-y-auto rounded-xl border border-white/[0.1] bg-zinc-950/95 backdrop-blur-xl p-1.5 shadow-[var(--shadow-elevated)] lh-enter-up",
            classNames?.dropdown,
          )}
        >
          {visibleItems.length === 0 ? (
            <div className={cn("px-3 py-6 text-center text-xs text-zinc-400", classNames?.empty)}>
              {emptyMessage}
            </div>
          ) : (
            groupedSections.map(({ group, entries }) => (
              <div key={group || "_default"} className="mb-1 last:mb-0">
                {group && (
                  <div
                    className={cn(
                      "px-2.5 pt-2 pb-1 text-[10px] font-semibold uppercase tracking-wider text-zinc-500",
                      classNames?.groupHeader,
                    )}
                  >
                    {group}
                  </div>
                )}
                {entries.map(({ item, flatIndex }) => {
                  const isActive = flatIndex === activeIndex;
                  return (
                    <button
                      key={item.id}
                      id={`${listboxId}-${item.id}`}
                      type="button"
                      role="option"
                      aria-selected={isActive}
                      disabled={item.disabled}
                      onMouseEnter={() => setActiveIndex(flatIndex)}
                      onMouseDown={(e) => e.preventDefault()}
                      onClick={() => handleSelectItem(item)}
                      className={cn(
                        "w-full text-left rounded-lg px-2.5 py-2 flex items-center justify-between gap-3 transition-colors cursor-pointer",
                        isActive
                          ? cn("bg-white/[0.08] text-white", classNames?.itemActive)
                          : "text-zinc-300 hover:bg-white/[0.05]",
                        classNames?.item,
                      )}
                    >
                      <div className="min-w-0 flex-1">
                        <p className={cn("text-xs sm:text-sm font-medium truncate", classNames?.itemTitle)}>
                          {item.title}
                        </p>
                        {item.description && (
                          <p
                            className={cn(
                              "text-[11px] text-zinc-400 truncate mt-0.5",
                              classNames?.itemDescription,
                            )}
                          >
                            {item.description}
                          </p>
                        )}
                      </div>
                      {renderBadge ? (
                        renderBadge(item)
                      ) : item.badge ? (
                        <span
                          className={cn(
                            "shrink-0 rounded-md border border-white/[0.08] bg-white/[0.04] px-2 py-0.5 text-[10px] font-medium text-zinc-300",
                            classNames?.badge,
                          )}
                        >
                          {item.badge}
                        </span>
                      ) : null}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
