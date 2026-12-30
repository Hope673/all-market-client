import { useEffect, useState } from "react";
import { useSearchParams } from "react-router";

import { getProducts, getProductCategories } from "../services/productService";

const PAGE_SIZE = 24;

const DEFAULT_FILTERS = {
  search: "",
  category: "",
  minPrice: "",
  maxPrice: "",
  minRating: "",
  sort: "featured",
};

const createSeed = () => Math.floor(Math.random() * 2147483646) + 1;

const SEO_SEED = 1;

const getValidPage = (value) => {
  const parsed = Number(value);

  return Number.isSafeInteger(parsed) && parsed > 0
    ? Math.min(parsed, 10000)
    : 1;
};

const getValidSeed = (value) => {
  const parsed = Number(value);

  return Number.isSafeInteger(parsed) && parsed > 0 && parsed <= 2147483647
    ? parsed
    : null;
};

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

  const queryString = searchParams.toString();

  // URL is the source of truth for filters.
  const filters = {
    search: searchParams.get("search") || "",
    category: searchParams.get("category") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    minRating: searchParams.get("minRating") || "",
    sort: searchParams.get("sort") || "featured",
  };

  const page = getValidPage(searchParams.get("page"));

  const urlSeed = getValidSeed(searchParams.get("seed"));

  const hasExtraFilters = Boolean(
    filters.search ||
    filters.minPrice ||
    filters.maxPrice ||
    filters.minRating ||
    filters.sort !== "featured",
  );

  // Random ordering only for general marketplace browsing.
  const isRandomBrowse = !filters.category && !hasExtraFilters;

  // Keep category and filtered results predictable.
  const seed = isRandomBrowse
    ? (urlSeed ?? (page === 1 ? defaultSeed : SEO_SEED))
    : SEO_SEED;

  // SEARCH INPUT
  const [searchDraft, setSearchDraft] = useState({
    query: queryString,
    value: filters.search,
  });

  const searchInput =
    searchDraft.query === queryString ? searchDraft.value : filters.search;

  const setSearchInput = (value) => {
    setSearchDraft({
      query: queryString,
      value,
    });
  };

  // DEBOUNCE SEARCH
  useEffect(() => {
    if (searchDraft.query !== queryString) return;

    const value = searchDraft.value.trim();

    if (value === filters.search) return;

    const timeout = setTimeout(() => {
      setSearchParams(
        (previous) => {
          const next = new URLSearchParams(previous);

          if (value) {
            next.set("search", value);
          } else {
            next.delete("search");
          }

          next.delete("page");
          next.delete("seed");

          return next;
        },
        { replace: true },
      );
    }, 400);

    return () => clearTimeout(timeout);
  }, [searchDraft, queryString, filters.search, setSearchParams]);

  // LOAD CATEGORIES
  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        setCategoryError("");

        const data = await getProductCategories();

        if (!active) return;

        setCategories(data.categories || []);
      } catch {
        if (active) {
          setCategoryError("Unable to load categories.");
        }
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, [refresh]);

  // CREATE PRODUCT REQUEST PARAMETERS
  const requestParams = new URLSearchParams();

  Object.entries(filters).forEach(([key, value]) => {
    if (value !== "") {
      requestParams.set(key, String(value));
    }
  });

  requestParams.set("page", String(page));
  requestParams.set("seed", String(seed));
  requestParams.set("limit", String(PAGE_SIZE));

  const requestKey = requestParams.toString();

  // LOAD PRODUCTS
  useEffect(() => {
    let active = true;

    const loadProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const params = Object.fromEntries(new URLSearchParams(requestKey));

        const data = await getProducts(params);

        if (!active) return;

        const responseTotal = Math.max(0, Number(data.total) || 0);

        const responsePages = Math.max(0, Number(data.totalPages) || 0);

        const lastPage = Math.max(1, responsePages);

        if (page > lastPage) {
          setSearchParams(
            (previous) => {
              const next = new URLSearchParams(previous);

              if (lastPage === 1) {
                next.delete("page");
              } else {
                next.set("page", String(lastPage));
              }

              return next;
            },
            { replace: true },
          );

          return;
        }

        setProducts(Array.isArray(data.products) ? data.products : []);

        setTotal(responseTotal);
        setTotalPages(responsePages);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Unable to load products.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProducts();

    return () => {
      active = false;
    };
  }, [requestKey, page, refresh, setSearchParams]);

  // UPDATE FILTERS
  const updateFilters = (updates) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);

      // Preserve text typed before selecting another filter.
      const nextFilters = {
        search: searchInput.trim(),
        ...updates,
      };

      Object.entries(nextFilters).forEach(([key, value]) => {
        if (!Object.hasOwn(DEFAULT_FILTERS, key)) return;

        if (
          value === "" ||
          value === null ||
          value === undefined ||
          value === DEFAULT_FILTERS[key]
        ) {
          next.delete(key);
        } else {
          next.set(key, String(value));
        }
      });

      next.delete("page");
      next.delete("seed");

      return next;
    });
  };

  // BUILD PAGINATION PARAMETERS
  const createPageParams = (nextPage) => {
    const next = new URLSearchParams(searchParams);

    if (nextPage === 1) {
      next.delete("page");
    } else {
      next.set("page", String(nextPage));
    }

    if (isRandomBrowse) {
      next.set("seed", String(seed));
    } else {
      next.delete("seed");
    }

    return next;
  };

  // PAGINATION
  const changePage = (nextPage) => {
    if (
      !Number.isSafeInteger(nextPage) ||
      nextPage < 1 ||
      nextPage > totalPages ||
      nextPage === page
    ) {
      return;
    }

    setSearchParams(createPageParams(nextPage));
  };

  // SEO-FRIENDLY PAGINATION LINKS
  const getPageHref = (nextPage) => {
    const params = createPageParams(nextPage);
    const query = params.toString();

    return query ? `/shop?${query}` : "/shop";
  };

  // RESET ALL FILTERS
  const resetFilters = () => {
    setSearchDraft({
      query: "",
      value: "",
    });

    setSearchParams({});
  };

  // SEO CANONICAL PATH
  const canonicalParams = new URLSearchParams();

  if (filters.category) {
    canonicalParams.set("category", filters.category);
  }

  if (page > 1) {
    canonicalParams.set("page", String(page));
  }

  const canonicalQuery = canonicalParams.toString();

  const canonicalPath = canonicalQuery ? `/shop?${canonicalQuery}` : "/shop";

  // Prevent indexing search, price, rating,
  // alternative sorting and randomized URL variations.
  const noIndex =
    hasExtraFilters || (isRandomBrowse && searchParams.has("seed"));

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
    getPageHref,
    resetFilters,

    canonicalPath,
    noIndex,

    retry: () => setRefresh((prev) => prev + 1),
  };
}
