import { useCallback, useEffect, useRef, useState } from "react";
import { Check, X, Ban, Package, RefreshCw, ArrowLeft } from "lucide-react";

import {
  getAdminProducts,
  approveProduct,
  rejectProduct,
  suspendProduct,
} from "../../services/adminService";

import { Link, useSearchParams } from "react-router";
import ThemeToggle from "../../components/ThemeToggle";
import { getImageUrl } from "../../utils/getImageUrl";
const API_ORIGIN =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:5000";

const FILTERS = ["pending", "approved", "rejected", "suspended"];

function AdminProducts() {
  const requestId = useRef(0);
  const actionLock = useRef(false);
  const [moderation, setModeration] = useState("reject");
  const [moderationUpdatedAt, setModerationUpdatedAt] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();
  const requestedStatus = searchParams.get("status");
  const status = FILTERS.includes(requestedStatus)
    ? requestedStatus
    : "pending";
  const setStatus = (next) => setSearchParams({ status: next });
  const [success, setSuccess] = useState("");
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    pages: 1,
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [error, setError] = useState("");

  const [rejectingId, setRejectingId] = useState(null);
  const [reason, setReason] = useState("");
  const openModeration = (id, type) => {
    if (actionLock.current) return;

    const product = products.find((item) => item._id === id);

    if (!product?.updatedAt) {
      setError("Product information is unavailable. Refresh the page.");
      return;
    }

    setModeration(type);
    setRejectingId(id);
    setModerationUpdatedAt(product.updatedAt);
    setReason("");
    setError("");
  };
  const loadProducts = useCallback(
    async (page = 1) => {
      const id = ++requestId.current;
      try {
        setLoading(true);
        setError("");

        let result = await getAdminProducts({ status, page });
        if (id !== requestId.current) return;
        if (!Array.isArray(result?.products))
          throw new Error("Invalid products response.");
        let pages = Math.max(
          1,
          result.pagination?.pages ?? result.totalPages ?? 1,
        );
        if (page > pages) {
          page = pages;
          result = await getAdminProducts({ status, page });
          if (id !== requestId.current) return;
          if (!Array.isArray(result?.products))
            throw new Error("Invalid products response.");
          pages = Math.max(
            1,
            result.pagination?.pages ?? result.totalPages ?? 1,
          );
        }
        setProducts(result.products);
        setPagination({
          page: result.pagination?.page ?? page,
          pages,
          total:
            result.pagination?.total ?? result.total ?? result.products.length,
        });
      } catch (err) {
        if (id === requestId.current) {
          setProducts([]);
          setPagination({ page: 1, pages: 1, total: 0 });
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load products.",
          );
        }
      } finally {
        if (id === requestId.current) setLoading(false);
      }
    },
    [status],
  );

  useEffect(() => {
    setRejectingId(null);
    setReason("");
    setProducts([]);
    loadProducts(1);
    return () => {
      requestId.current += 1;
    };
  }, [loadProducts]);

  const handleApprove = async (id) => {
    if (actionLock.current) return;

    const product = products.find((item) => item._id === id);

    if (!product?.updatedAt) {
      setError("Product information is unavailable. Refresh the page.");
      return;
    }

    try {
      actionLock.current = true;
      setError("");
      setActionLoading(id);

      await approveProduct(id, product.updatedAt);

      setSuccess(
        "Product approved. You can suspend it from the approved list.",
      );

      setStatus("approved");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to approve product.");
    } finally {
      actionLock.current = false;
      setActionLoading("");
    }
  };

  const handleReject = async (id) => {
    if (actionLock.current) return;

    if (!reason.trim() || reason.trim().length > 500) {
      setError("Please provide a reason of 1–500 characters.");
      return;
    }

    if (id !== rejectingId || !moderationUpdatedAt) {
      setError("Product information is unavailable. Reopen the dialog.");
      return;
    }

    try {
      actionLock.current = true;
      setError("");
      setActionLoading(id);

      if (moderation === "suspend") {
        await suspendProduct(id, reason.trim(), moderationUpdatedAt);
      } else {
        await rejectProduct(id, reason.trim(), moderationUpdatedAt);
      }

      setSuccess(
        moderation === "suspend"
          ? "Product suspended successfully."
          : "Product rejected successfully.",
      );

      setRejectingId(null);
      setModerationUpdatedAt(null);
      setReason("");

      await loadProducts(pagination.page);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to moderate product.");
    } finally {
      actionLock.current = false;
      setActionLoading("");
    }
  };

  const handleSuspend = (id) => {
    openModeration(id, "suspend");
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 dark:bg-gray-950 dark:text-white">
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link
            to="/admin"
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={18} /> Admin Dashboard
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <div>
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                Product moderation
              </h1>
            </div>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Review seller submissions and manage marketplace listings.
            </p>
          </div>

          <button
            type="button"
            onClick={() => loadProducts(pagination.page)}
            disabled={loading || !!actionLoading}
            className="flex items-center gap-2 border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg px-4 py-2.5 text-sm font-medium hover:bg-slate-50 dark:hover:bg-gray-800"
          >
            <RefreshCw size={16} />
            Refresh
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-2 mb-6">
          {FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              disabled={!!actionLoading}
              aria-pressed={status === filter}
              onClick={() => {
                if (filter === status) return;
                requestId.current += 1;
                setLoading(true);
                setProducts([]);
                setSuccess("");
                setStatus(filter);
                setRejectingId(null);
                setReason("");
              }}
              className={`px-4 py-2 rounded-lg text-sm font-medium capitalize ${
                status === filter
                  ? "bg-blue-600 text-white"
                  : "bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-gray-700"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="mb-5 text-sm text-slate-500 dark:text-slate-400">
          {pagination.total} {status} product(s)
        </div>

        {success && (
          <div
            role="status"
            className="mb-5 rounded-lg border border-green-200 p-3 text-sm text-green-700 dark:border-green-900 dark:text-green-400"
          >
            {success}
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="bg-red-50 dark:bg-red-950/50 text-red-700 dark:text-red-300 p-3 rounded-lg mb-5 text-sm"
          >
            {error}
            <button
              type="button"
              onClick={() => setError("")}
              className="float-right font-semibold"
            >
              Dismiss
            </button>
          </div>
        )}

        {loading ? (
          <div className="bg-white dark:bg-gray-900 rounded-xl p-10 text-center text-slate-500 dark:text-slate-400">
            Loading products...
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-12 text-center">
            <Package size={40} className="mx-auto text-slate-400" />
            <h2 className="font-semibold mt-4">No {status} products</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
              Products matching this status will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {products.map((product) => (
              <article
                key={product._id}
                className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-gray-800 rounded-xl p-5"
              >
                <div className="flex flex-col lg:flex-row gap-5">
                  {/* Images */}
                  <div className="flex gap-2 overflow-x-auto lg:w-64 shrink-0">
                    {(product.images || []).map((image, index) => (
                      <img
                        key={`${image}-${index}`}
                        src={getImageUrl(product.images?.[0])}
                        alt={`${product.name} ${index + 1}`}
                        className="w-24 h-24 object-cover rounded-lg border border-slate-200 dark:border-gray-800 shrink-0"
                      />
                    ))}
                  </div>

                  {/* Product information */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap justify-between gap-3">
                      <div>
                        <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                          {product.name}
                        </h2>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                          {product.category}
                        </p>
                      </div>

                      <span className="h-fit px-3 py-1 rounded-full text-xs font-semibold bg-slate-100 dark:bg-gray-800 text-slate-700 dark:text-slate-200 capitalize">
                        {product.status}
                      </span>
                    </div>

                    <p className="text-sm text-slate-600 dark:text-slate-300 mt-3 whitespace-pre-line">
                      {product.description}
                    </p>

                    <div className="flex flex-wrap gap-x-6 gap-y-2 mt-4 text-sm">
                      <p className="font-semibold">
                        ₦{Number(product.price).toLocaleString("en-NG")}
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">
                        Stock: {product.stock}
                      </p>
                    </div>

                    <div className="bg-slate-50 dark:bg-gray-800 rounded-lg p-3 mt-4 text-sm">
                      <p>
                        <span className="text-slate-500 dark:text-slate-400">
                          Seller:
                        </span>{" "}
                        <strong>{product.seller?.name}</strong>
                      </p>
                      <p className="mt-1">
                        <span className="text-slate-500 dark:text-slate-400">
                          Email:
                        </span>{" "}
                        {product.seller?.email}
                      </p>
                      <p className="mt-1">
                        <span className="text-slate-500 dark:text-slate-400">
                          Shop:
                        </span>{" "}
                        {product.shop?.name}
                      </p>
                    </div>

                    {product.rejectionReason && (
                      <p className="text-sm text-red-600 dark:text-red-400 mt-3">
                        Reason: {product.rejectionReason}
                      </p>
                    )}

                    {/* Moderation actions */}
                    {product.status === "pending" && (
                      <div className="flex flex-wrap gap-3 mt-5">
                        <button
                          type="button"
                          disabled={!!actionLoading}
                          onClick={() => handleApprove(product._id)}
                          className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                        >
                          <Check size={16} />
                          Approve
                        </button>

                        <button
                          type="button"
                          disabled={!!actionLoading}
                          onClick={() => openModeration(product._id, "reject")}
                          className="flex items-center gap-2 bg-red-50 dark:bg-red-950/50 hover:bg-red-100 dark:hover:bg-red-900 text-red-700 dark:text-red-300 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                        >
                          <X size={16} />
                          Reject
                        </button>
                      </div>
                    )}

                    {product.status === "approved" && (
                      <button
                        type="button"
                        disabled={!!actionLoading}
                        onClick={() => handleSuspend(product._id)}
                        className="flex items-center gap-2 mt-5 border border-red-200 dark:border-red-900 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 rounded-lg px-4 py-2.5 text-sm font-semibold disabled:opacity-50"
                      >
                        <Ban size={16} />
                        Suspend product
                      </button>
                    )}

                    {rejectingId === product._id && (
                      <div className="mt-5 p-4 bg-red-50 dark:bg-red-950/50 rounded-lg">
                        <label className="block text-sm font-semibold text-red-800 dark:text-red-300">
                          {moderation === "suspend"
                            ? "Why are you suspending this product?"
                            : "Why are you rejecting this product?"}
                        </label>

                        <textarea
                          disabled={!!actionLoading}
                          value={reason}
                          onChange={(e) => setReason(e.target.value)}
                          rows={3}
                          maxLength={500}
                          placeholder="Explain what the seller needs to correct..."
                          className="w-full mt-2 p-3 rounded-lg border border-red-200 dark:border-red-900 outline-none focus:border-red-500 resize-none bg-white dark:bg-gray-900"
                        />

                        <div className="flex gap-2 mt-3">
                          <button
                            type="button"
                            disabled={!!actionLoading}
                            onClick={() => handleReject(product._id)}
                            className="bg-red-600 text-white rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-50"
                          >
                            {moderation === "suspend"
                              ? "Confirm suspension"
                              : "Confirm rejection"}
                          </button>

                          <button
                            type="button"
                            disabled={!!actionLoading}
                            onClick={() => {
                              setRejectingId(null);
                              setReason("");
                            }}
                            className="border border-slate-300 dark:border-gray-700 bg-white dark:bg-gray-900 rounded-lg px-4 py-2 text-sm"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    )}

                    {actionLoading === product._id && (
                      <p className="text-xs text-blue-600 mt-3">
                        Processing...
                      </p>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.pages > 1 && (
          <div className="flex justify-center items-center gap-4 mt-8">
            <button
              type="button"
              disabled={!!actionLoading || pagination.page <= 1}
              onClick={() => loadProducts(pagination.page - 1)}
              className="px-4 py-2 border border-slate-300 dark:border-gray-700 rounded-lg disabled:opacity-40"
            >
              Previous
            </button>

            <span className="text-sm text-slate-600 dark:text-slate-300">
              Page {pagination.page} of {pagination.pages}
            </span>

            <button
              type="button"
              disabled={!!actionLoading || pagination.page >= pagination.pages}
              onClick={() => loadProducts(pagination.page + 1)}
              className="px-4 py-2 border border-slate-300 dark:border-gray-700 rounded-lg disabled:opacity-40"
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminProducts;
