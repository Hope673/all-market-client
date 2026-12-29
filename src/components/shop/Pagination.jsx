import { ChevronLeft, ChevronRight } from "lucide-react";

function Pagination({ page, totalPages, onPageChange, disabled = false }) {
  if (totalPages <= 1) return null;

  const pages = [...new Set([1, page - 1, page, page + 1, totalPages])]
    .filter((number) => number >= 1 && number <= totalPages)
    .sort((a, b) => a - b);

  const buttonClass =
    "grid h-10 min-w-10 place-items-center rounded-lg border border-gray-200 px-3 text-sm transition hover:border-blue-600 disabled:opacity-40 dark:border-gray-700";

  return (
    <nav
      aria-label="Product pagination"
      className="flex flex-wrap items-center justify-center gap-2"
    >
      <button
        type="button"
        aria-label="Previous page"
        disabled={disabled || page <= 1}
        onClick={() => onPageChange(page - 1)}
        className={buttonClass}
      >
        <ChevronLeft size={18} />
      </button>

      {pages.map((number, index) => (
        <div key={number} className="flex items-center gap-2">
          {index > 0 && number - pages[index - 1] > 1 && (
            <span className="px-1 text-gray-400">...</span>
          )}

          <button
            type="button"
            disabled={disabled}
            aria-current={number === page ? "page" : undefined}
            onClick={() => onPageChange(number)}
            className={`${buttonClass} ${
              number === page ? "border-blue-600 bg-blue-600 text-white" : ""
            }`}
          >
            {number}
          </button>
        </div>
      ))}

      <button
        type="button"
        aria-label="Next page"
        disabled={disabled || page >= totalPages}
        onClick={() => onPageChange(page + 1)}
        className={buttonClass}
      >
        <ChevronRight size={18} />
      </button>
    </nav>
  );
}

export default Pagination;
