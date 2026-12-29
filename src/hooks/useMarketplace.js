import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { getProducts, getProductCategories } from "../services/productService";

const defaultFilters = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  minRating: "",
  sort: "featured",
};

const createSeed = () => Math.floor(Math.random() * 2147483647);

export default function useMarketplace() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);

  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryError, setCategoryError] = useState("");

  const [refresh, setRefresh] = useState(0);
  const [defaultSeed] = useState(createSeed);

  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minRating: searchParams.get("minRating") || "",
    sort: searchParams.get("sort") || "featured",
  };

  const page = Math.max(1, parseInt(searchParams.get("page"), 10) || 1);

  const seed = searchParams.get("seed") ?? defaultSeed;

  const [searchInput, setSearchInput] = useState(filters.search);

  const [debouncedSearch, setDebouncedSearch] = useState(filters.search);

  const queryString = searchParams.toString();

  // SYNC SEARCH INPUT WITH BROWSER NAVIGATION
  useEffect(() => {
    setSearchInput(filters.search);
    setDebouncedSearch(filters.search);
  }, [filters.search]);

  // DEBOUNCE SEARCH
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchInput);
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchInput]);

  // UPDATE URL AFTER DEBOUNCE
  useEffect(() => {
    if (debouncedSearch === filters.search) return;

    setSearchParams(
      (previous) => {
        const next = new URLSearchParams(previous);

        if (debouncedSearch.trim()) {
          next.set("search", debouncedSearch.trim());
        } else {
          next.delete("search");
        }

        next.set("page", "1");
        next.set("seed", String(seed));

        return next;
      },
      { replace: true },
    );
  }, [debouncedSearch, filters.search, seed, setSearchParams]);

  // LOAD CATEGORIES
  useEffect(() => {
    let active = true;

    getProductCategories()
      .then((data) => {
        if (active) {
          setCategories(data.categories || []);
          setCategoryError("");
        }
      })
      .catch(() => {
        if (active) {
          setCategoryError("Unable to load categories.");
        }
      });

    return () => {
      active = false;
    };
  }, [refresh]);

  // LOAD PRODUCTS
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = Object.fromEntries(new URLSearchParams(queryString));

        const data = await getProducts({
          ...params,
          page,
          seed,
          limit: 24,
        });

        if (!active) return;

        setProducts(data.products || []);
        setTotal(data.total || 0);
        setTotalPages(data.totalPages || 0);

        if (page > Math.max(1, data.totalPages)) {
          setSearchParams(
            (previous) => {
              const next = new URLSearchParams(previous);

              next.set("page", String(Math.max(1, data.totalPages)));

              return next;
            },
            { replace: true },
          );
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Unable to load products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [queryString, page, seed, refresh, setSearchParams]);

  const updateFilters = (updates) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      Object.entries(updates).forEach(([key, value]) => {
        if (value === "" || value === null || value === undefined) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });

      next.set("page", "1");
      next.set("seed", String(seed));

      return next;
    });
  };

  const changePage = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages || nextPage === page) return;

    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      next.set("page", String(nextPage));
      next.set("seed", String(seed));

      return next;
    });
  };

  const resetFilters = () => {
    setSearchInput("");
    setDebouncedSearch("");

    setSearchParams({
      seed: String(seed),
    });
  };

  return {
    products,
    categories,
    total,
    totalPages,
    page,
    loading,
    error,
    categoryError,
    filters,
    searchInput,
    setSearchInput,
    updateFilters,
    changePage,
    resetFilters,
    retry: () => setRefresh((prev) => prev + 1),
  };
}
