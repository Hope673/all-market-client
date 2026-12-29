import { Link } from "react-router";
import { ArrowLeft, RefreshCw } from "lucide-react";
import ThemeToggle from "../../components/ThemeToggle";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  getAdminOrders,
  getAdminOrderStats,
  resolveOrderDispute,
} from "../../services/adminOrderService";

const statuses = [
  "all",
  "placed",
  "accepted",
  "processing",
  "out_for_delivery",
  "awaiting_confirmation",
  "completed",
  "rejected",
  "disputed",
];

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount || 0);

function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [filter, setFilter] = useState("all");
  const [disputeFilter, setDisputeFilter] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [decision, setDecision] = useState(null);
  const [outcome, setOutcome] = useState("");
  const [note, setNote] = useState("");
  const requestId = useRef(0);
  const actionLock = useRef(false);

  const fetchData = useCallback(async () => {
    const id = ++requestId.current;
    try {
      setLoading(true);
      setError("");

      const params = { page, limit: 20 };

      if (filter !== "all") params.status = filter;
      if (disputeFilter) params.disputeStatus = disputeFilter;

      const [orderResponse, statsResponse] = await Promise.all([
        getAdminOrders(params),
        getAdminOrderStats(),
      ]);

      if (id !== requestId.current) return;
      if (!Array.isArray(orderResponse?.orders))
        throw new Error("Invalid orders response.");
      const lastPage = Math.max(
        1,
        Number(
          orderResponse.pagination?.pages ??
            orderResponse.pagination?.totalPages ??
            orderResponse.totalPages ??
            1,
        ) || 1,
      );
      setPages(lastPage);
      if (page > lastPage) {
        setPage(lastPage);
        return;
      }
      setOrders(orderResponse.orders);
      setStats(statsResponse?.stats ?? statsResponse);
    } catch (err) {
      if (id === requestId.current) {
        setOrders([]);
        setError(
          err.response?.data?.message ||
            err.message ||
            "Unable to load admin orders.",
        );
      }
    } finally {
      if (id === requestId.current) setLoading(false);
    }
  }, [filter, disputeFilter, page]);

  useEffect(() => {
    fetchData();
    return () => {
      requestId.current++;
    };
  }, [fetchData]);

  const handleResolveDispute = async (order) => {
    if (actionLock.current) return;
    if (
      !["buyer", "seller"].includes(outcome) ||
      note.trim().length < 5 ||
      note.trim().length > 1000
    ) {
      setError(
        "Select an outcome and enter a decision note of 5–1000 characters.",
      );
      return;
    }
    actionLock.current = true;
    try {
      setActionId(order._id);
      setError("");
      setSuccess("");

      const response = await resolveOrderDispute(
        order._id,
        outcome,
        note.trim(),
      );

      setSuccess(response?.message || "Dispute resolved successfully.");
      setDecision(null);
      setNote("");
      setOutcome("");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to resolve this dispute.",
      );
    } finally {
      actionLock.current = false;
      setActionId(null);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-gray-900 dark:bg-gray-950 dark:text-gray-100">
      <header className="sticky top-0 z-40 border-b bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            to="/admin"
            className="flex items-center gap-2 text-sm font-semibold"
          >
            <ArrowLeft size={18} /> Admin Dashboard
          </Link>
          <div className="flex items-center gap-4">
            <ThemeToggle />
            <button
              type="button"
              disabled={loading || !!actionId}
              onClick={fetchData}
              aria-label="Refresh orders"
              className="rounded-lg border p-2 disabled:opacity-50 dark:border-gray-700"
            >
              <RefreshCw size={18} className={loading ? "animate-spin" : ""} />
            </button>
          </div>
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">Administration</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-gray-100">
            Order Management
          </h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Monitor marketplace orders and investigate customer disputes.
          </p>
        </div>

        {stats && (
          <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { label: "Total orders", value: stats.totalOrders },
              { label: "Open disputes", value: stats.openDisputes },
              {
                label: "Completed",
                value: stats.byStatus?.completed || 0,
              },
              {
                label: "Awaiting confirmation",
                value: stats.byStatus?.awaiting_confirmation || 0,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-xl border bg-white p-5 dark:bg-gray-900 dark:border-gray-800"
              >
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {item.label}
                </p>
                <p className="mt-2 text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        )}

        <div className="mb-6 flex flex-wrap gap-3">
          <select
            value={filter}
            aria-label="Order status"
            disabled={!!actionId}
            onChange={(e) => {
              setFilter(e.target.value);
              setDisputeFilter("");
              setPage(1);
              setDecision(null);
              setSuccess("");
            }}
            className="rounded-lg border bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 dark:bg-gray-900 dark:border-gray-800"
          >
            {statuses.map((status) => (
              <option key={status} value={status}>
                {status === "all" ? "All order statuses" : formatStatus(status)}
              </option>
            ))}
          </select>

          <select
            value={disputeFilter}
            aria-label="Dispute status"
            disabled={!!actionId}
            onChange={(e) => {
              setDisputeFilter(e.target.value);
              if (e.target.value) setFilter("disputed");
              setPage(1);
              setDecision(null);
              setSuccess("");
            }}
            className="rounded-lg border bg-white px-4 py-3 text-sm outline-none focus:border-blue-500 dark:bg-gray-900 dark:border-gray-800"
          >
            <option value="">All dispute states</option>
            <option value="open">Open disputes</option>
            <option value="resolved">Resolved disputes</option>
          </select>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {success && (
          <div className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
            {success}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500 dark:text-gray-400">
            Loading marketplace orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border bg-white px-5 py-16 text-center text-gray-500 dark:bg-gray-900 dark:text-gray-400 dark:border-gray-800">
            No orders match these filters.
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const isOpenDispute =
                order.status === "disputed" &&
                order.disputeStatus !== "resolved";

              return (
                <article
                  key={order._id}
                  className="rounded-xl border bg-white p-5 shadow-sm dark:bg-gray-900 dark:border-gray-800"
                >
                  <div className="flex flex-wrap justify-between gap-4 border-b pb-4 dark:border-gray-800">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Order ID
                      </p>
                      <h2 className="mt-1 font-semibold text-gray-900 dark:text-gray-100">
                        #{order._id.slice(-8).toUpperCase()}
                      </h2>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                        {formatStatus(order.status)}
                      </span>

                      {order.status === "disputed" && (
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${
                            order.disputeStatus === "resolved"
                              ? "bg-green-50 text-green-700 dark:bg-green-950 dark:text-green-300"
                              : "bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-300"
                          }`}
                        >
                          {formatStatus(order.disputeStatus || "open")}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="grid gap-6 py-5 md:grid-cols-3">
                    <section>
                      <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Buyer
                      </h3>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {order.buyer?.name || "Unknown buyer"}
                      </p>
                      <p className="mt-1 break-all text-xs text-gray-500 dark:text-gray-400">
                        {order.buyer?.email}
                      </p>
                    </section>

                    <section>
                      <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Seller
                      </h3>
                      <p className="text-sm text-gray-700 dark:text-gray-300">
                        {order.seller?.name || "Unknown seller"}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {order.shop?.name || "Shop unavailable"}
                      </p>
                    </section>

                    <section>
                      <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Payment and total
                      </h3>
                      <p className="text-sm font-bold text-gray-900 dark:text-gray-100">
                        {formatPrice(order.total)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        {order.checkoutGroup?.paymentMethod ===
                        "cash_on_delivery"
                          ? "Pay on delivery · Not independently verified"
                          : `Payment: ${order.checkoutGroup?.paymentStatus || "Unknown"}`}
                      </p>
                    </section>
                  </div>

                  {order.delivery && (
                    <section className="mb-4 rounded-lg bg-gray-50 p-4 text-sm dark:bg-gray-800">
                      <h3 className="font-semibold">Delivery information</h3>
                      <p>
                        {order.delivery.state} · {order.delivery.address}
                      </p>
                      <p>{order.delivery.phone}</p>
                      <p>
                        {order.delivery.date
                          ? new Date(order.delivery.date).toLocaleDateString()
                          : ""}{" "}
                        · Fee: {formatPrice(order.delivery.fee)}
                      </p>
                    </section>
                  )}
                  {order.rejectionReason && (
                    <p className="mb-4 text-sm text-red-600 dark:text-red-400">
                      Rejection reason: {order.rejectionReason}
                    </p>
                  )}
                  <div className="border-t pt-4 dark:border-gray-800">
                    <h3 className="mb-3 text-sm font-semibold text-gray-800 dark:text-gray-200">
                      Ordered items
                    </h3>

                    <div className="space-y-2">
                      {order.items?.map((item, index) => (
                        <div
                          key={item.product || index}
                          className="flex justify-between gap-3 text-sm"
                        >
                          <span className="text-gray-600 dark:text-gray-300">
                            {item.name} × {item.quantity}
                          </span>
                          <span className="font-medium">
                            {formatPrice(item.total)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {order.status === "disputed" && (
                    <div className="mt-5 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                      <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200">
                        Dispute information
                      </h3>

                      <p className="mt-2 text-sm text-gray-600 dark:text-gray-300">
                        {order.disputeReason || "No dispute reason provided."}
                      </p>

                      {order.disputeStatus === "resolved" && (
                        <div className="mt-3 border-t pt-3 text-sm dark:border-gray-800">
                          <p>
                            <strong>Outcome:</strong>{" "}
                            {formatStatus(order.disputeResolution?.outcome)}
                          </p>
                          <p className="mt-1">
                            <strong>Decision:</strong>{" "}
                            {order.disputeResolution?.note}
                          </p>
                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Resolved by{" "}
                            {order.disputeResolution?.resolvedBy?.name ||
                              "Administrator"}
                          </p>
                        </div>
                      )}

                      {isOpenDispute && decision === order._id && (
                        <div className="mt-4 space-y-3 rounded-lg border p-4 dark:border-gray-700">
                          <p className="text-sm">
                            Record a decision only. This does not initiate a
                            refund or verify payment.
                          </p>
                          <label className="block text-sm">
                            Outcome
                            <select
                              disabled={!!actionId}
                              value={outcome}
                              onChange={(e) => setOutcome(e.target.value)}
                              className="mt-1 block w-full rounded-lg border bg-white p-3 dark:bg-gray-900 dark:border-gray-700"
                            >
                              <option value="">Select outcome</option>
                              <option value="buyer">In favour of buyer</option>
                              <option value="seller">
                                In favour of seller
                              </option>
                            </select>
                          </label>
                          <label className="block text-sm">
                            Decision note
                            <textarea
                              disabled={!!actionId}
                              value={note}
                              onChange={(e) => setNote(e.target.value)}
                              maxLength={1000}
                              rows={4}
                              className="mt-1 block w-full rounded-lg border bg-white p-3 dark:bg-gray-900 dark:border-gray-700"
                            />
                          </label>
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              disabled={
                                !!actionId || !outcome || note.trim().length < 5
                              }
                              onClick={() => handleResolveDispute(order)}
                              className="rounded-lg bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
                            >
                              {actionId ? "Saving..." : "Confirm decision"}
                            </button>
                            <button
                              type="button"
                              disabled={!!actionId}
                              onClick={() => setDecision(null)}
                              className="rounded-lg border px-4 py-2 dark:border-gray-700"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      )}
                      {isOpenDispute && decision !== order._id && (
                        <button
                          disabled={!!actionId}
                          onClick={() => {
                            setDecision(order._id);
                            setOutcome("");
                            setNote("");
                            setError("");
                          }}
                          className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                        >
                          {actionId === order._id
                            ? "Saving decision..."
                            : "Resolve dispute"}
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
        {!loading && pages > 1 && (
          <nav
            aria-label="Order pagination"
            className="mt-8 flex items-center justify-center gap-4"
          >
            <button
              disabled={page <= 1 || !!actionId}
              onClick={() => {
                setDecision(null);
                setPage((p) => p - 1);
              }}
              className="rounded-lg border px-4 py-2 disabled:opacity-40 dark:border-gray-700"
            >
              Previous
            </button>
            <span className="text-sm">
              Page {page} of {pages}
            </span>
            <button
              disabled={page >= pages || !!actionId}
              onClick={() => {
                setDecision(null);
                setPage((p) => p + 1);
              }}
              className="rounded-lg border px-4 py-2 disabled:opacity-40 dark:border-gray-700"
            >
              Next
            </button>
          </nav>
        )}
      </div>
    </main>
  );
}

export default AdminOrders;
