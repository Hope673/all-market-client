import { useCallback, useEffect, useState } from "react";
import { Link, useLocation } from "react-router";
import {
  Plus,
  Package,
  Pencil,
  ArrowLeft,
  RefreshCw,
  Search,
  ImageOff,
} from "lucide-react";

import { getMyProducts } from "../../services/productService";
import ThemeToggle from "../../components/ThemeToggle";
import { getImageUrl } from "../../utils/getImageUrl";

const statusStyles = {
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400",
  approved: "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-400",
  rejected: "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400",
  suspended:
    "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300",
};

const filters = ["all", "pending", "approved", "rejected", "suspended"];

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 2,
  }).format(price || 0);

function ProductImage({ product }) {
  const [failed, setFailed] = useState(false);
  const image = getImageUrl(product.images?.[0]);

  if (!image || failed) {
    return (
      <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-400 dark:bg-slate-800">
        <ImageOff size={26} />
      </div>
    );
  }

  return (
    <img
      src={getImageUrl(product.images?.[0])}
      alt={product.name}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-24 w-24 shrink-0 rounded-xl bg-slate-100 object-cover dark:bg-slate-800"
    />
  );
}

function MyProducts() {
  const location = useLocation();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  const loadProducts = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getMyProducts();

      const result = Array.isArray(data) ? data : data.products;

      if (!Array.isArray(result)) {
        throw new Error("Unexpected product response.");
      }

      setProducts(result);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to load your products.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const counts = {
    all: products.length,
    pending: 0,
    approved: 0,
    rejected: 0,
    suspended: 0,
  };

  products.forEach((product) => {
    if (Object.hasOwn(counts, product.status) && product.status !== "all") {
      counts[product.status]++;
    }
  });

  const filteredProducts = products.filter((product) => {
    const matchesStatus = filter === "all" || product.status === filter;

    const query = search.trim().toLowerCase();

    const matchesSearch =
      product.name?.toLowerCase().includes(query) ||
      product.category?.toLowerCase().includes(query);

    return matchesStatus && matchesSearch;
  });

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-gray-950 dark:text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link
            to="/seller"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600 dark:text-slate-300"
          >
            <ArrowLeft size={19} />
            Seller Dashboard
          </Link>

          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* PAGE HEADER */}
        <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
              PRODUCT MANAGEMENT
            </p>

            <h1 className="text-3xl font-extrabold">My Products</h1>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Manage your inventory and track product approval.
            </p>
          </div>

          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus size={19} />
            Add Product
          </Link>
        </section>

        {/* SUCCESS MESSAGE */}
        {location.state?.success && (
          <div
            role="status"
            className="mb-5 rounded-xl bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-400"
          >
            {location.state.success}
          </div>
        )}

        {/* PRODUCT STATISTICS */}
        <section className="mb-8 grid grid-cols-2 gap-3 lg:grid-cols-5">
          {filters.map((status) => (
            <button
              type="button"
              key={status}
              onClick={() => setFilter(status)}
              aria-pressed={filter === status}
              className={`rounded-xl border p-4 text-left transition ${
                filter === status
                  ? "border-blue-500 bg-blue-50 dark:bg-blue-950/40"
                  : "border-slate-200 bg-white hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
              }`}
            >
              <p className="text-sm capitalize text-slate-500 dark:text-slate-400">
                {status === "all" ? "Total Products" : status}
              </p>

              <h2 className="mt-2 text-3xl font-bold">
                {loading ? "—" : counts[status]}
              </h2>
            </button>
          ))}
        </section>

        {/* SEARCH AND REFRESH */}
        <section className="mb-6 flex items-center gap-3">
          <div className="relative flex-1">
            <Search
              size={19}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />

            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search your products..."
              aria-label="Search your products"
              className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-12 pr-4 text-sm outline-none focus:border-blue-500 dark:border-gray-800 dark:bg-gray-900"
            />
          </div>

          <button
            type="button"
            onClick={loadProducts}
            disabled={loading}
            title="Refresh products"
            aria-label="Refresh products"
            className="rounded-xl border border-slate-200 bg-white p-3 transition hover:text-blue-600 disabled:opacity-50 dark:border-gray-800 dark:bg-gray-900"
          >
            <RefreshCw size={20} className={loading ? "animate-spin" : ""} />
          </button>
        </section>

        {/* RESULTS */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4].map((item) => (
              <div
                key={item}
                className="flex animate-pulse items-center gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="h-24 w-24 rounded-xl bg-slate-200 dark:bg-gray-800" />

                <div className="flex-1 space-y-3">
                  <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-gray-800" />
                  <div className="h-3 w-1/3 rounded bg-slate-200 dark:bg-gray-800" />
                  <div className="h-4 w-1/4 rounded bg-slate-200 dark:bg-gray-800" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div
            role="alert"
            className="rounded-xl bg-red-50 p-6 text-red-600 dark:bg-red-950 dark:text-red-400"
          >
            <p>{error}</p>

            <button
              type="button"
              onClick={loadProducts}
              className="mt-4 rounded-lg bg-red-600 px-4 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center dark:border-gray-800 dark:bg-gray-900">
            <Package size={48} className="mx-auto text-slate-400" />

            <h2 className="mt-5 text-xl font-bold">
              {products.length === 0
                ? "No products yet"
                : "No matching products"}
            </h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              {products.length === 0
                ? "Add your first product to start selling."
                : "Try changing your search or status filter."}
            </p>

            {products.length === 0 ? (
              <Link
                to="/seller/products/new"
                className="mt-6 inline-block rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
              >
                Add your first product
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setFilter("all");
                  setSearch("");
                }}
                className="mt-6 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
              >
                Clear filters
              </button>
            )}
          </div>
        ) : (
          <>
            <p className="mb-4 text-sm text-slate-500 dark:text-slate-400">
              Showing {filteredProducts.length} of {products.length} loaded
              products
            </p>

            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <article
                  key={product._id}
                  className="flex flex-col gap-5 rounded-2xl border border-slate-200 bg-white p-5 transition hover:shadow-sm sm:flex-row sm:items-center dark:border-gray-800 dark:bg-gray-900"
                >
                  <ProductImage
                    key={`${product._id}-${product.images?.[0]}`}
                    product={product}
                  />

                  {/* PRODUCT INFORMATION */}
                  <div className="min-w-0 flex-1">
                    <h3 className="truncate text-lg font-bold">
                      {product.name}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                      {product.category}
                    </p>

                    <p className="mt-2 text-lg font-bold text-blue-600 dark:text-blue-400">
                      {formatPrice(product.price)}
                    </p>

                    <p
                      className={`mt-1 text-xs font-medium ${
                        product.stock > 0
                          ? "text-green-600 dark:text-green-400"
                          : "text-red-600 dark:text-red-400"
                      }`}
                    >
                      {product.stock > 0
                        ? `${product.stock} units in stock`
                        : "Out of stock"}
                    </p>

                    {product.status === "rejected" && (
                      <div className="mt-3 rounded-lg bg-red-50 p-3 text-xs text-red-700 dark:bg-red-950 dark:text-red-400">
                        <strong>Rejection reason:</strong>{" "}
                        {product.rejectionReason || "No reason provided."}
                      </div>
                    )}

                    {product.status === "suspended" && (
                      <p className="mt-3 text-xs text-red-600 dark:text-red-400">
                        This product has been suspended.
                      </p>
                    )}
                  </div>

                  {/* PRODUCT ACTIONS */}
                  <div className="flex flex-wrap items-center gap-3 sm:flex-col sm:items-end">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                        statusStyles[product.status] || statusStyles.suspended
                      }`}
                    >
                      {product.status}
                    </span>

                    {product.status !== "suspended" && (
                      <Link
                        to={`/seller/products/${product._id}/edit`}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium transition hover:border-blue-500 hover:text-blue-600 dark:border-gray-700 dark:hover:border-blue-500"
                      >
                        <Pencil size={15} />

                        {product.status === "rejected"
                          ? "Edit & Resubmit"
                          : "Edit Product"}
                      </Link>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </>
        )}
      </div>
    </main>
  );
}

export default MyProducts;
