import { useEffect, useState } from "react";
import { SlidersHorizontal, RotateCcw } from "lucide-react";

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-transparent px-3 py-3 text-sm outline-none focus:border-blue-600 dark:border-gray-700 dark:bg-gray-900";

function ProductFilters({ filters, categories, updateFilters, resetFilters }) {
  const [minPrice, setMinPrice] = useState(filters.minPrice);

  const [maxPrice, setMaxPrice] = useState(filters.maxPrice);

  const [error, setError] = useState("");

  useEffect(() => {
    setMinPrice(filters.minPrice);
    setMaxPrice(filters.maxPrice);
  }, [filters.minPrice, filters.maxPrice]);

  const applyPrice = (event) => {
    event.preventDefault();

    if (
      (minPrice && Number(minPrice) < 0) ||
      (maxPrice && Number(maxPrice) < 0) ||
      (minPrice && maxPrice && Number(minPrice) > Number(maxPrice))
    ) {
      setError("Enter a valid price range.");
      return;
    }

    setError("");

    updateFilters({
      minPrice,
      maxPrice,
    });
  };

  return (
    <aside className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 font-bold">
          <SlidersHorizontal size={19} />
          Filters
        </h2>

        <button
          onClick={() => {
            setError("");
            resetFilters();
          }}
          className="flex items-center gap-1 text-xs font-medium text-blue-600"
        >
          <RotateCcw size={14} />
          Reset
        </button>
      </div>

      {/* CATEGORIES */}
      <section className="mt-6">
        <h3 className="mb-3 text-sm font-semibold">Categories</h3>

        <div className="max-h-64 space-y-3 overflow-y-auto">
          {[{ name: "", label: "All categories" }, ...categories].map(
            (category) => (
              <label
                key={category.name}
                className="flex cursor-pointer items-center gap-3 text-sm"
              >
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === category.name}
                  onChange={() =>
                    updateFilters({
                      category: category.name,
                    })
                  }
                  className="accent-blue-600"
                />

                <span className="flex-1">
                  {category.label || category.name}
                </span>

                {category.count !== undefined && (
                  <span className="text-xs text-gray-400">
                    {category.count}
                  </span>
                )}
              </label>
            ),
          )}
        </div>
      </section>

      {/* PRICE RANGE */}
      <section className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
        <h3 className="mb-4 text-sm font-semibold">Price range</h3>

        <form onSubmit={applyPrice}>
          <div className="grid grid-cols-2 gap-2">
            <input
              type="number"
              min={0}
              step="0.01"
              aria-label="Minimum price"
              placeholder="Min ₦"
              value={minPrice}
              onChange={(e) => setMinPrice(e.target.value)}
              className={inputClass}
            />

            <input
              type="number"
              min={0}
              step="0.01"
              aria-label="Maximum price"
              placeholder="Max ₦"
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              className={inputClass}
            />
          </div>

          {error && <p className="mt-2 text-xs text-red-500">{error}</p>}

          <button
            type="submit"
            className="mt-3 w-full rounded-lg bg-blue-600 py-3 text-sm font-semibold text-white"
          >
            Apply price
          </button>
        </form>
      </section>

      {/* RATINGS */}
      <section className="mt-6 border-t border-gray-100 pt-6 dark:border-gray-800">
        <h3 className="mb-4 text-sm font-semibold">Customer ratings</h3>

        <div className="space-y-3">
          {[
            { value: "", label: "All ratings" },
            { value: "4.5", label: "4.5 stars and above" },
            { value: "4", label: "4 stars and above" },
            { value: "3", label: "3 stars and above" },
          ].map((rating) => (
            <label
              key={rating.value}
              className="flex cursor-pointer items-center gap-3 text-sm"
            >
              <input
                type="radio"
                name="rating"
                checked={filters.minRating === rating.value}
                onChange={() =>
                  updateFilters({
                    minRating: rating.value,
                  })
                }
                className="accent-blue-600"
              />

              {rating.label}
            </label>
          ))}
        </div>
      </section>
    </aside>
  );
}

export default ProductFilters;
