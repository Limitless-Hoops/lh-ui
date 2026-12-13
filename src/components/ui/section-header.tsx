import * as React from "react";
import { cn } from "../../utils/index.js";
import {
  resolveFontClass,
  resolveOverrideStyle,
  type LhFont,
  type LhMotion,
  type SlotClasses,
} from "./style-props.js";

export type SectionHeaderVariant = "default" | "eyebrow" | "gradient" | "plain";
export type SectionHeaderSize = "sm" | "md" | "lg" | "hero";

export interface SectionHeaderProps {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  eyebrow?: string;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center";
  highlightLastWord?: boolean;
  variant?: SectionHeaderVariant;
  size?: SectionHeaderSize;
  font?: LhFont;
  motion?: LhMotion;
  accentColor?: string;
  className?: string;
  subtitleClassName?: string;
  style?: React.CSSProperties;
  classNames?: SlotClasses<"root" | "eyebrow" | "title" | "highlight" | "subtitle">;
}

const HEADING_SIZES: Record<SectionHeaderSize, string> = {
  sm: "text-lg sm:text-xl",
  md: "text-xl sm:text-2xl",
  lg: "text-2xl sm:text-3xl",
  hero: "text-4xl sm:text-5xl lg:text-6xl",
};

export function SectionHeader({
  title,
  subtitle,
  eyebrow,
  as = "h2",
  align = "center",
  highlightLastWord = true,
  variant = "default",
  size = "lg",
  font = "display",
  motion = "default",
  accentColor,
  className,
  subtitleClassName,
  style,
  classNames,
}: SectionHeaderProps) {
  const Tag = as;
  const alignClass = align === "center" ? "text-center" : "text-left";
  const words = typeof title === "string" ? title.trim().split(/\s+/).filter(Boolean) : [];
  const shouldHighlight = typeof title === "string" && variant !== "plain" && highlightLastWord && words.length > 1;

  let renderedTitle: React.ReactNode = title;
  if (shouldHighlight) {
    const lastWord = words[words.length - 1];
    const lead = words.slice(0, -1).join(" ");
    renderedTitle = (
      <>
        {lead}{" "}
        <span
          className={cn(
            variant === "gradient"
              ? "bg-linear-to-r from-[#d91a1a] to-(--lh-accent) bg-clip-text text-transparent"
              : "text-(--lh-accent) drop-shadow-[0_0_12px_rgba(153,0,0,0.3)]",
            classNames?.highlight,
          )}
        >
          {lastWord}
        </span>
      </>
    );
  }

  return (
    <div
      style={resolveOverrideStyle({ accentColor, font, style })}
      className={cn(
        alignClass,
        motion !== "none" && "lh-enter-up",
        classNames?.root,
        className,
      )}
    >
      {(eyebrow || variant === "eyebrow") && eyebrow && (
        <span
          className={cn(
            "mb-2.5 inline-flex items-center rounded-full border border-(--lh-accent)/30 bg-(--lh-accent)/10 px-2.5 py-0.5 text-[11px] font-medium tracking-wide text-red-200",
            classNames?.eyebrow,
          )}
        >
          {eyebrow}
        </span>
      )}
      <Tag
        className={cn(
          "font-bold uppercase tracking-tight leading-[1.1] text-zinc-50",
          resolveFontClass(font),
          HEADING_SIZES[size],
          classNames?.title,
        )}
      >
        {renderedTitle}
      </Tag>
      {subtitle && (
        <p
          className={cn(
            "mt-2.5 text-sm sm:text-base text-zinc-400",
            align === "center" && "mx-auto max-w-2xl",
            classNames?.subtitle,
            subtitleClassName,
          )}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
