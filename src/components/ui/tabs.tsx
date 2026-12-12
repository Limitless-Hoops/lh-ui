import * as React from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { cn } from "../../utils/index.js";
import { prefersReducedMotion } from "./motion-utils.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  resolveRadiusClass,
  type LhFont,
  type LhMotion,
  type LhRadius,
  type SlotClasses,
  type SlotStyles,
} from "./style-props.js";

export interface TabItem {
  id: string;
  label: string;
}

export type TabsVariant = "pill" | "segment" | "underline" | "sidebar";
export type TabsSize = "sm" | "default" | "lg";

export interface TabsProps {
  items: TabItem[];
  activeTab: string;
  onTabChange: (id: string) => void;
  orientation?: "horizontal" | "vertical" | "responsive";
  variant?: TabsVariant;
  size?: TabsSize;
  motion?: LhMotion;
  font?: LhFont;
  radius?: LhRadius;
  accentColor?: string;
  ariaLabel?: string;
  className?: string;
  classNames?: SlotClasses<"root" | "tab" | "activeTab" | "indicator">;
  styles?: SlotStyles<"root" | "tab" | "indicator">;
  style?: React.CSSProperties;
}

interface IndicatorBox {
  left: number;
  top: number;
  width: number;
  height: number;
  animate: boolean;
}

const SIZE_CLASSES: Record<TabsSize, string> = {
  sm: "px-2.5 py-1.5 text-xs",
  default: "px-3 py-2 text-sm",
  lg: "px-4 py-2.5 text-sm",
};

export function Tabs({
  items,
  activeTab,
  onTabChange,
  orientation = "responsive",
  variant = "pill",
  size = "default",
  motion = "snappy",
  font,
  radius,
  accentColor,
  ariaLabel = "Navigation tabs",
  className,
  classNames,
  styles,
  style,
}: TabsProps) {
  const listRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const hasMeasuredRef = useRef(false);
  const [indicator, setIndicator] = useState<IndicatorBox | null>(null);

  const measure = useCallback(() => {
    const activeEl = tabRefs.current[activeTab];
    if (!activeEl) return;
    const animate = hasMeasuredRef.current && motion !== "none" && !prefersReducedMotion();
    hasMeasuredRef.current = true;

    setIndicator({
      left: activeEl.offsetLeft,
      top: activeEl.offsetTop,
      width: activeEl.offsetWidth,
      height: activeEl.offsetHeight,
      animate,
    });
  }, [activeTab, motion]);

  useEffect(() => {
    const raf = requestAnimationFrame(measure);
    const listEl = listRef.current;
    if (!listEl || typeof ResizeObserver === "undefined") {
      return () => cancelAnimationFrame(raf);
    }
    const observer = new ResizeObserver(() => {
      measure();
    });
    observer.observe(listEl);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
    };
  }, [measure, items, orientation, variant, size]);

  const layoutClass =
    orientation === "vertical"
      ? "flex flex-col gap-1"
      : orientation === "horizontal"
        ? "flex flex-row gap-1 overflow-x-auto"
        : "flex flex-row lg:flex-col gap-1 overflow-x-auto pb-1.5 lg:pb-0";

  const rootVariantClass =
    variant === "segment"
      ? "rounded-xl border border-white/[0.08] bg-white/[0.03] p-1"
      : variant === "underline"
        ? "border-b border-white/[0.08] pb-1"
        : "";

  const indicatorVariantClass =
    variant === "underline"
      ? "bg-(--lh-accent) rounded-full"
      : variant === "sidebar"
        ? "rounded-lg border border-(--lh-accent)/35 bg-(--lh-accent)/15 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
        : variant === "segment"
          ? "rounded-lg bg-white/[0.1] border border-white/[0.1] shadow-xs"
          : "rounded-lg border border-(--lh-accent)/35 bg-(--lh-accent)/15";

  const easing =
    motion === "spring" ? "var(--ease-spring)" : "var(--ease-snappy)";

  const indicatorStyle: React.CSSProperties | undefined = indicator
    ? variant === "underline"
      ? {
          width: `${indicator.width}px`,
          height: "2px",
          transform: `translate3d(${indicator.left}px, ${indicator.top + indicator.height - 2}px, 0)`,
          transition: indicator.animate
            ? `transform 220ms ${easing}, width 220ms ${easing}`
            : "none",
          ...(styles?.indicator ?? {}),
        }
      : {
          width: `${indicator.width}px`,
          height: `${indicator.height}px`,
          transform: `translate3d(${indicator.left}px, ${indicator.top}px, 0)`,
          transition: indicator.animate
            ? `transform 220ms ${easing}, width 220ms ${easing}, height 220ms ${easing}`
            : "none",
          ...(styles?.indicator ?? {}),
        }
    : undefined;

  return (
    <div
      ref={listRef}
      role="tablist"
      aria-label={ariaLabel}
      style={resolveOverrideStyle({
        accentColor,
        font,
        style: { ...(styles?.root ?? {}), ...(style ?? {}) },
      })}
      className={cn(
        "relative",
        layoutClass,
        rootVariantClass,
        resolveFontClass(font),
        resolveRadiusClass(radius),
        classNames?.root,
        className,
      )}
    >
      {indicator && (
        <span
          aria-hidden="true"
          style={indicatorStyle}
          className={cn(
            "pointer-events-none absolute left-0 top-0 z-0",
            indicatorVariantClass,
            resolveRadiusClass(radius),
            classNames?.indicator,
          )}
        />
      )}

      {items.map((tab) => {
        const isSelected = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[tab.id] = el;
            }}
            type="button"
            role="tab"
            aria-selected={isSelected}
            onClick={() => onTabChange(tab.id)}
            style={styles?.tab}
            className={cn(
              "relative z-10 cursor-pointer whitespace-nowrap rounded-lg text-left font-medium transition-colors duration-150",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-(--lh-accent)/60",
              SIZE_CLASSES[size],
              isSelected
                ? cn("text-zinc-50", classNames?.activeTab)
                : "text-zinc-400 hover:text-zinc-100 hover:bg-white/[0.04]",
              resolveRadiusClass(radius),
              classNames?.tab,
            )}
          >
            {tab.label}
          </button>
        );
      })}
    </div>
  );
}
