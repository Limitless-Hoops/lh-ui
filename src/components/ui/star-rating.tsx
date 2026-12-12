import * as React from "react";
import { cn } from "../../utils/index.js";
import type { SlotClasses } from "./style-props.js";

export type StarRatingSize = "sm" | "md" | "lg";
export type StarRatingTone = "gold" | "primary" | "neutral";

export interface StarRatingProps {
  rating: number;
  max?: number;
  size?: StarRatingSize;
  tone?: StarRatingTone;
  className?: string;
  classNames?: SlotClasses<"root" | "star">;
}

const STAR_SIZES: Record<StarRatingSize, string> = {
  sm: "h-3 w-3",
  md: "h-3.5 w-3.5",
  lg: "h-4 w-4",
};

const TONE_FILLED: Record<StarRatingTone, string> = {
  gold: "text-amber-400",
  primary: "text-(--lh-accent)",
  neutral: "text-zinc-100",
};

export function StarRating({
  rating,
  max = 5,
  size = "md",
  tone = "gold",
  className,
  classNames,
}: StarRatingProps) {
  return (
    <div
      className={cn("flex items-center gap-0.5", classNames?.root, className)}
      aria-label={`${rating} out of ${max} stars`}
    >
      {Array.from({ length: max }, (_, idx) => {
        const filled = idx < rating;
        return (
          <svg
            key={idx}
            className={cn(
              STAR_SIZES[size],
              filled ? TONE_FILLED[tone] : "text-zinc-700",
              classNames?.star,
            )}
            viewBox="0 0 24 24"
            fill="currentColor"
            aria-hidden="true"
          >
            <path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z" />
          </svg>
        );
      })}
    </div>
  );
}
