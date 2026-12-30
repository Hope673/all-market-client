import { useRef, useState } from "react";
import { Link, useNavigate, useSearchParams } from "react-router";
import {
  Search,
  SlidersHorizontal,
  ShoppingBag,
  SearchX,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import SEO from "../components/seo/SEO";
import Footer from "./Footer";
import ShopNavbar from "../components/shop/ShopNavbar";
import ProductCard from "../components/shop/ProductCard";
import ProductSkeleton from "../components/shop/ProductSkeleton";
import ProductFilters from "../components/shop/ProductFilters";
import Pagination from "../components/shop/Pagination";

import useMarketplace from "../hooks/useMarketplace";
import { useSelector } from "react-redux";

function Marketplace() {
  const [showFilters, setShowFilters] = useState(false);
  const productsRef = useRef(null);
  const cartItems = useSelector((state) => state.cart.items);

  const {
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
    retry,
    canonicalPath,
    noIndex,
    getPageHref,
  } = useMarketplace();

  const activeFilters = [
    filters.category,
    filters.minPrice,
    filters.maxPrice,
    filters.minRating,
  ].filter(Boolean).length;

  const handlePageChange = (nextPage) => {
    changePage(nextPage);

    productsRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  const cartCount = cartItems.reduce(
    (total, item) => total + (Number(item.quantity) || 0),
    0,
  );

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-white">
      <SEO
        title={
          filters.category
            ? `Buy ${filters.category} Online in Nigeria`
            : "Shop Online in Nigeria"
        }
        description={
          filters.category
            ? `Discover ${filters.category} products from independent sellers across Nigeria on All Market.`
            : "Shop electronics, fashion, home essentials and more from independent sellers across Nigeria."
        }
        canonicalPath={canonicalPath}
        noIndex={noIndex}
      />
      <ShopNavbar
        cartCount={cartCount}
        search={searchInput}
        setSearch={setSearchInput}
      />

      {/* HERO */}
      <section className="bg-gradient-to-r from-blue-950 via-blue-800 to-emerald-700 px-5 py-16 text-white">
        <div className="mx-auto max-w-7xl">
          <p className="mb-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-2 text-xs font-medium">
            <ShoppingBag size={16} />
            Discover. Shop. Connect.
          </p>

          <h1 className="max-w-2xl text-4xl font-bold leading-tight sm:text-5xl">
            Everything you need, all in one market.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-7 text-blue-100 sm:text-base">
            Explore products from independent sellers across Nigeria and
            discover your next favourite.
          </p>

          <div className="mt-8 flex max-w-2xl items-center gap-3 rounded-xl bg-white px-4 text-gray-900 shadow-lg">
            <Search size={22} className="text-gray-400" />

            <input
              type="search"
              aria-label="Search marketplace"
              placeholder="Search products, categories or shops..."
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              className="w-full bg-transparent py-4 text-sm outline-none"
            />
          </div>
        </div>
      </section>

      {/* CATEGORY NAVIGATION */}
      <section className="border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl gap-3 overflow-x-auto px-4 py-4">
          {[{ name: "", label: "All products" }, ...categories].map(
            (category) => (
              <button
                key={category.name}
                onClick={() =>
                  updateFilters({
                    category: category.name,
                  })
                }
                className={`shrink-0 rounded-full px-5 py-2 text-sm font-medium transition ${
                  filters.category === category.name
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-blue-50 dark:bg-gray-800 dark:text-gray-300"
                }`}
              >
                {category.label || category.name}
              </button>
            ),
          )}
        </div>
      </section>

      {/* MARKETPLACE CONTENT */}
      <div
        ref={productsRef}
        className="mx-auto max-w-7xl scroll-mt-24 px-4 py-8"
      >
        {categoryError && (
          <p className="mb-4 text-sm text-gray-500">
            {categoryError}

            <button onClick={retry} className="ml-2 text-blue-600 underline">
              Retry
            </button>
          </p>
        )}

        <div className="grid items-start gap-6 lg:grid-cols-[250px_minmax(0,1fr)]">
          {/* FILTER SIDEBAR */}
          <div className={`${showFilters ? "block" : "hidden"} lg:block`}>
            <ProductFilters
              filters={filters}
              categories={categories}
              updateFilters={updateFilters}
              resetFilters={resetFilters}
            />
          </div>

          <section className="min-w-0">
            {/* RESULTS TOOLBAR */}
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold">
                  {filters.category || "Explore products"}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  {loading ? "Loading products..." : `${total} products found`}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={() => setShowFilters((previous) => !previous)}
                  aria-expanded={showFilters}
                  className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm dark:border-gray-800 dark:bg-gray-900 lg:hidden"
                >
                  <SlidersHorizontal size={17} />
                  Filters
                  {activeFilters > 0 && (
                    <span className="rounded-full bg-blue-600 px-2 py-0.5 text-xs text-white">
                      {activeFilters}
                    </span>
                  )}
                </button>

                <select
                  aria-label="Sort products"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({
                      sort: e.target.value,
                    })
                  }
                  className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm outline-none dark:border-gray-800 dark:bg-gray-900"
                >
                  <option value="featured">Featured</option>
                  <option value="newest">Newest arrivals</option>
                  <option value="price-low">Price: Low to high</option>
                  <option value="price-high">Price: High to low</option>
                  <option value="rating">Highest rated</option>
                  <option value="name">Name: A–Z</option>
                </select>
              </div>
            </div>

            {/* SEARCH INFORMATION */}
            {filters.search && (
              <p className="mb-5 text-sm text-gray-500">
                Search results for{" "}
                <span className="font-semibold text-gray-900 dark:text-white">
                  "{filters.search}"
                </span>
              </p>
            )}

            {/* PRODUCT GRID */}
            {loading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                {Array.from({ length: 12 }).map((_, index) => (
                  <ProductSkeleton key={index} />
                ))}
              </div>
            ) : error ? (
              <div className="rounded-xl border border-gray-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
                <p className="text-sm text-red-500">{error}</p>

                <button
                  onClick={retry}
                  className="mx-auto mt-5 flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm text-white"
                >
                  <RefreshCw size={17} />
                  Try again
                </button>
              </div>
            ) : !products.length ? (
              <div className="rounded-xl border border-gray-200 bg-white px-5 py-20 text-center dark:border-gray-800 dark:bg-gray-900">
                <SearchX size={48} className="mx-auto text-gray-300" />

                <h3 className="mt-5 text-xl font-bold">No products found</h3>

                <p className="mt-3 text-sm text-gray-500">
                  Try a different search or adjust your filters.
                </p>

                <button
                  onClick={resetFilters}
                  className="mt-6 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                >
                  Clear all filters
                </button>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 gap-3 sm:gap-5 xl:grid-cols-3">
                  {products.map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>

                {/* PAGINATION */}
                <div className="mt-10">
                  <p className="mb-5 text-center text-sm text-gray-500">
                    Showing {(page - 1) * 24 + 1}–{Math.min(page * 24, total)}{" "}
                    of {total} products
                  </p>

                  <Pagination
                    page={page}
                    totalPages={totalPages}
                    onPageChange={handlePageChange}
                    disabled={loading}
                  />
                </div>
              </>
            )}
          </section>
        </div>
      </div>

      {/* SELLER CTA */}
      <section className="mx-auto max-w-7xl px-4 py-12">
        <div className="flex flex-wrap items-center justify-between gap-6 rounded-2xl bg-blue-950 p-8 text-white">
          <div>
            <h2 className="text-2xl font-bold">
              Grow your business with All Market
            </h2>

            <p className="mt-3 text-sm text-blue-200">
              Create your own shop and reach more customers.
            </p>
          </div>

          <Link
            to="/register"
            className="flex items-center gap-2 rounded-lg bg-white px-5 py-3 text-sm font-semibold text-blue-950"
          >
            Become a seller
            <ArrowRight size={18} />
          </Link>
        </div>
      </section>

      <Footer />
    </main>
  );
}

export default Marketplace;
