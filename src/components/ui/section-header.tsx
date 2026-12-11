import * as React from "react";

export interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  as?: "h1" | "h2" | "h3";
  align?: "left" | "center";
  highlightLastWord?: boolean;
  size?: "md" | "lg" | "hero";
  className?: string;
  subtitleClassName?: string;
}

const HEADING_SIZES = {
  md: "text-2xl sm:text-3xl",
  lg: "text-3xl sm:text-5xl",
  hero: "text-5xl sm:text-7xl md:text-8xl",
};

export function SectionHeader({
  title,
  subtitle,
  as = "h2",
  align = "center",
  highlightLastWord = true,
  size = "lg",
  className = "",
  subtitleClassName = "",
}: SectionHeaderProps) {
  const Tag = as;
  const alignClass = align === "center" ? "text-center" : "text-left";
  const words = title.trim().split(/\s+/).filter(Boolean);

  let renderedTitle: React.ReactNode = title;
  if (highlightLastWord && words.length > 1) {
    const lastWord = words[words.length - 1];
    const lead = words.slice(0, -1).join(" ");
    renderedTitle = (
      <>
        {lead}{" "}
        <span className="text-primary drop-shadow-[0_0_15px_rgba(153,0,0,0.4)]">
          {lastWord}
        </span>
      </>
    );
  }

  return (
    <div className={`${alignClass} ${className}`.trim()}>
      <Tag
        className={`font-extrabold uppercase tracking-wide leading-tight text-white ${HEADING_SIZES[size]}`}
      >
        {renderedTitle}
      </Tag>
      {subtitle && (
        <p
          className={`mt-3 text-base sm:text-lg text-white/60 ${
            align === "center" ? "mx-auto max-w-2xl" : ""
          } ${subtitleClassName}`.trim()}
        >
          {subtitle}
        </p>
      )}
    </div>
  );
}
