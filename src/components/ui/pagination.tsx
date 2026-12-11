export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  className?: string;
}

export function Pagination({
  currentPage,
  totalPages,
  onPageChange,
  className = "",
}: PaginationProps) {
  if (totalPages <= 1) return null;

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1);
  const btnBase =
    "inline-flex h-10 w-10 items-center justify-center rounded border border-white/10 bg-white/[0.03] text-sm font-bold text-white transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed";

  return (
    <nav
      aria-label="Pagination"
      className={`my-10 flex w-full items-center justify-center gap-2 ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        aria-label="Previous page"
        className={`${btnBase} hover:not-disabled:border-primary hover:not-disabled:text-primary hover:not-disabled:shadow-(--shadow-neon)`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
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
            className={`${btnBase} ${
              isCurrent
                ? "border-primary bg-primary text-white shadow-(--shadow-neon)"
                : "hover:border-primary hover:text-primary hover:shadow-(--shadow-neon)"
            }`}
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
        className={`${btnBase} hover:not-disabled:border-primary hover:not-disabled:text-primary hover:not-disabled:shadow-(--shadow-neon)`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 18l6-6-6-6" />
        </svg>
      </button>
    </nav>
  );
}
