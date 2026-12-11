export interface StarRatingProps {
  rating: number;
  max?: number;
  className?: string;
}

export function StarRating({ rating, max = 5, className = "" }: StarRatingProps) {
  return (
    <div
      className={`flex items-center gap-0.5 ${className}`.trim()}
      aria-label={`${rating} out of ${max} stars`}
    >
      {Array.from({ length: max }, (_, idx) => {
        const filled = idx < rating;
        return (
          <svg
            key={idx}
            className={`h-4 w-4 ${filled ? "text-yellow-500" : "text-gray-700"}`}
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
