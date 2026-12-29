import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "react-router";
import {
  ArrowLeft,
  Package,
  ShoppingCart,
  Star,
  Truck,
  Store,
  CheckCircle2,
  AlertCircle,
  CalendarDays,
  MapPin,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";
import ReviewModal from "../components/reviews/ReviewModal";

import { getMyReviews } from "../services/reviewService";

import {
  getBuyerOrders,
  confirmOrderDelivery,
  reportOrderIssue,
} from "../services/orderService";
import { getImageUrl } from "../utils/getImageUrl";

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

const statusColors = {
  placed: "bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
  accepted:
    "bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300",
  processing:
    "bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
  out_for_delivery:
    "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
  awaiting_confirmation:
    "bg-orange-100 text-orange-700 dark:bg-orange-950 dark:text-orange-300",
  completed:
    "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
  rejected: "bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300",
  disputed: "bg-rose-100 text-rose-700 dark:bg-rose-950 dark:text-rose-300",
};

const formatStatus = (status = "") =>
  status.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(amount) || 0);

const formatDate = (value, deliveryDate = false) => {
  if (!value) return "Not available";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not available";

  return date.toLocaleDateString("en-NG", {
    day: "numeric",
    month: "short",
    year: "numeric",
    ...(deliveryDate ? { timeZone: "UTC" } : {}),
  });
};

// ORDER ACTION DIALOG

function OrderActionDialog({ action, saving, error, onClose, onSubmit }) {
  const dialogRef = useRef(null);
  const [reason, setReason] = useState("");

  const isDispute = action.type === "dispute";

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog?.showModal();

    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="order-action-title"
      onCancel={(event) => {
        event.preventDefault();
        if (!saving) onClose();
      }}
      className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-gray-200 bg-white p-6 text-gray-900 shadow-2xl backdrop:bg-black/60 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
    >
      <div className="flex items-start justify-between">
        <div
          className={`rounded-xl p-3 ${
            isDispute
              ? "bg-red-100 text-red-600 dark:bg-red-950"
              : "bg-green-100 text-green-600 dark:bg-green-950"
          }`}
        >
          {isDispute ? <AlertCircle size={26} /> : <CheckCircle2 size={26} />}
        </div>

        <button
          type="button"
          disabled={saving}
          onClick={onClose}
          aria-label="Close dialog"
          className="rounded-full p-2 text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={20} />
        </button>
      </div>

      <h2 id="order-action-title" className="mt-5 text-xl font-bold">
        {isDispute ? "Report a problem" : "Confirm delivery"}
      </h2>

      <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
        {isDispute
          ? "Explain what went wrong with your order. The seller and administrator will be notified."
          : "Only confirm delivery if you have received your order successfully. This will mark the order as completed."}
      </p>

      <form
        onSubmit={(event) => {
          event.preventDefault();
          onSubmit(reason.trim());
        }}
      >
        {isDispute && (
          <div className="mt-5">
            <label
              htmlFor="dispute-reason"
              className="mb-2 block text-sm font-medium"
            >
              Describe the problem
            </label>

            <textarea
              id="dispute-reason"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              required
              minLength={5}
              maxLength={1000}
              rows={5}
              disabled={saving}
              placeholder="Tell us what happened..."
              className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50 p-3 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-800"
            />

            <p className="mt-1 text-right text-xs text-gray-400">
              {reason.length}/1000
            </p>
          </div>
        )}

        {error && (
          <div
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            {error}
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          <button
            type="button"
            disabled={saving}
            onClick={onClose}
            className="rounded-xl border border-gray-200 px-4 py-3 text-sm font-medium dark:border-gray-700"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || (isDispute && reason.trim().length < 5)}
            className={`rounded-xl px-4 py-3 text-sm font-semibold text-white disabled:opacity-50 ${
              isDispute
                ? "bg-red-600 hover:bg-red-700"
                : "bg-green-600 hover:bg-green-700"
            }`}
          >
            {saving
              ? "Processing..."
              : isDispute
                ? "Submit report"
                : "Confirm delivery"}
          </button>
        </div>
      </form>
    </dialog>
  );
}

// BUYER ORDERS

function BuyerOrders() {
  const requestId = useRef(0);
  const actionLock = useRef(false);

  const [orders, setOrders] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filter, setFilter] = useState("all");

  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [dialog, setDialog] = useState(null);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [actionError, setActionError] = useState("");

  const [reviewTarget, setReviewTarget] = useState(null);
  const [myReviews, setMyReviews] = useState([]);
  const [reviewsLoaded, setReviewsLoaded] = useState(false);
  const [reviewError, setReviewError] = useState("");

  // FETCH BUYER REVIEWS

  useEffect(() => {
    let active = true;

    const fetchMyReviews = async () => {
      try {
        const data = await getMyReviews();

        if (active) {
          setMyReviews(data.reviews || []);
          setReviewsLoaded(true);
        }
      } catch {
        if (active) {
          setReviewError("Unable to load your reviews.");
        }
      }
    };

    fetchMyReviews();

    return () => {
      active = false;
    };
  }, []);

  const findReview = (productId) =>
    myReviews.find(
      (review) =>
        String(review.product?._id || review.product) === String(productId),
    );

  const handleReviewSuccess = (review) => {
    setMyReviews((previous) => [
      ...previous.filter((item) => item._id !== review._id),
      review,
    ]);
  };

  // FETCH ORDERS

  const fetchOrders = useCallback(async () => {
    const id = ++requestId.current;

    try {
      setLoading(true);
      setError("");

      const response = await getBuyerOrders({
        page,
        limit: 10,
        ...(filter === "all" ? {} : { status: filter }),
      });

      if (id !== requestId.current) return;

      const pages = Math.max(
        1,
        response.pagination?.pages || response.totalPages || 1,
      );

      setOrders(response.orders || []);
      setTotalPages(pages);

      if (page > pages) {
        setPage(pages);
      }
    } catch (err) {
      if (id === requestId.current) {
        setError(err.response?.data?.message || "Unable to load your orders.");
      }
    } finally {
      if (id === requestId.current) {
        setLoading(false);
      }
    }
  }, [page, filter]);

  useEffect(() => {
    fetchOrders();

    return () => {
      requestId.current++;
    };
  }, [fetchOrders]);

  // ORDER ACTIONS

  const openDialog = (type, orderId) => {
    if (actionLock.current) return;

    setActionError("");
    setError("");
    setSuccess("");
    setDialog({ type, orderId });
  };

  const handleOrderAction = async (reason) => {
    if (!dialog || actionLock.current) return;

    if (
      dialog.type === "dispute" &&
      (reason.length < 5 || reason.length > 1000)
    ) {
      setActionError("Please provide a reason of 5–1000 characters.");
      return;
    }

    try {
      actionLock.current = true;
      setActionId(dialog.orderId);
      setActionError("");

      const response =
        dialog.type === "confirm"
          ? await confirmOrderDelivery(dialog.orderId)
          : await reportOrderIssue(dialog.orderId, reason);

      setSuccess(response.message || "Order updated successfully.");

      setDialog(null);

      await fetchOrders();
    } catch (err) {
      setActionError(
        err.response?.data?.message ||
          "Unable to update your order. Please try again.",
      );
    } finally {
      actionLock.current = false;
      setActionId(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 transition-colors dark:bg-gray-950 dark:text-gray-100">
      {/* NAVIGATION */}

      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link
            to="/dashboard"
            className="flex items-center gap-2 text-xl font-extrabold"
          >
            <div className="rounded-lg bg-blue-600 p-2 text-white">
              <Package size={22} />
            </div>
            All <span className="text-blue-600">Market</span>
          </Link>

          <nav className="flex items-center gap-4">
            <Link
              to="/dashboard"
              className="text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300"
            >
              Dashboard
            </Link>

            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <ShoppingCart size={21} />
            </Link>

            <ThemeToggle />
          </nav>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        {/* PAGE HEADING */}

        <Link
          to="/dashboard"
          className="mb-6 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400"
        >
          <ArrowLeft size={17} />
          Back to dashboard
        </Link>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold tracking-tight md:text-4xl">
              My Orders
            </h1>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Track your purchases and manage your deliveries.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <Store size={18} />
            Continue shopping
          </Link>
        </div>

        {/* STATUS FILTERS */}

        <div className="mb-7 flex gap-2 overflow-x-auto pb-3">
          {statuses.map((status) => (
            <button
              key={status}
              disabled={actionId !== null}
              aria-pressed={filter === status}
              onClick={() => {
                setPage(1);
                setFilter(status);
              }}
              className={`shrink-0 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${
                filter === status
                  ? "border-blue-600 bg-blue-600 text-white"
                  : "border-gray-200 bg-white text-gray-600 hover:border-blue-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
              }`}
            >
              {status === "all" ? "All orders" : formatStatus(status)}
            </button>
          ))}
        </div>

        {/* STATUS MESSAGES */}

        {error && (
          <div
            role="alert"
            className="mb-5 flex items-center gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300"
          >
            <AlertCircle size={20} />
            {error}
          </div>
        )}

        {success && (
          <div
            role="status"
            className="mb-5 flex items-center gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-300"
          >
            <CheckCircle2 size={20} />
            {success}
          </div>
        )}

        {/* LOADING STATE */}

        {loading ? (
          <div className="space-y-5">
            {Array.from({ length: 3 }, (_, index) => (
              <div
                key={index}
                className="animate-pulse rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
              >
                <div className="mb-5 h-5 w-36 rounded bg-gray-200 dark:bg-gray-800" />

                <div className="flex gap-4">
                  <div className="h-24 w-24 rounded-xl bg-gray-200 dark:bg-gray-800" />

                  <div className="flex-1 space-y-3">
                    <div className="h-4 w-3/4 rounded bg-gray-200 dark:bg-gray-800" />
                    <div className="h-4 w-1/2 rounded bg-gray-200 dark:bg-gray-800" />
                    <div className="h-4 w-1/4 rounded bg-gray-200 dark:bg-gray-800" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : error && orders.length === 0 ? (
          <div className="py-16 text-center">
            <button
              onClick={fetchOrders}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-20 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950">
              <Package size={36} />
            </div>

            <h2 className="mt-6 text-xl font-bold">No orders found</h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Your purchases will appear here.
            </p>

            <Link
              to="/shop"
              className="mt-6 inline-block rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white"
            >
              Explore marketplace
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {/* ORDER CARDS */}

            {orders.map((order) => {
              const isPaid = order.checkoutGroup?.paymentStatus === "paid";

              const isCOD =
                order.checkoutGroup?.paymentMethod === "cash_on_delivery";

              const disputeResolved =
                order.status === "disputed" &&
                order.disputeStatus === "resolved";

              return (
                <article
                  key={order._id}
                  className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* ORDER HEADER */}

                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-100 bg-gray-50 px-5 py-5 dark:border-gray-800 dark:bg-gray-900">
                    <div>
                      <p className="text-xs font-medium text-gray-500 dark:text-gray-400">
                        Order number
                      </p>

                      <h3 className="mt-1 font-bold">
                        #{order._id.slice(-8).toUpperCase()}
                      </h3>

                      <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                        Placed on {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          disputeResolved
                            ? "bg-teal-100 text-teal-700 dark:bg-teal-950 dark:text-teal-300"
                            : statusColors[order.status] ||
                              "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-300"
                        }`}
                      >
                        {disputeResolved
                          ? "Dispute resolved"
                          : formatStatus(order.status)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                          isPaid
                            ? "bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300"
                            : "bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300"
                        }`}
                      >
                        {isPaid
                          ? "Paid"
                          : isCOD
                            ? "Pay on delivery · Not verified"
                            : formatStatus(
                                order.checkoutGroup?.paymentStatus || "pending",
                              )}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 p-5 lg:grid-cols-[1.3fr_1fr]">
                    {/* PRODUCT INFORMATION */}

                    <section>
                      <h4 className="mb-5 flex items-center gap-2 font-semibold">
                        <Package size={18} className="text-blue-600" />
                        Order items
                      </h4>

                      <div className="space-y-5">
                        {order.items?.map((item, index) => {
                          const productId = item.product?._id || item.product;

                          const imageUrl = getImageUrl(item.images?.[0]);

                          const existingReview = findReview(productId);

                          return (
                            <div
                              key={item._id || productId || index}
                              className="flex items-start gap-3"
                            >
                              <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-gray-100 bg-gray-50 dark:border-gray-700 dark:bg-gray-800">
                                {imageUrl ? (
                                  <img
                                    src={imageUrl}
                                    alt={item.name}
                                    loading="lazy"
                                    className="h-full w-full object-contain"
                                  />
                                ) : (
                                  <Package
                                    size={28}
                                    className="text-gray-400"
                                  />
                                )}
                              </div>

                              <div className="min-w-0 flex-1">
                                <p className="line-clamp-2 text-sm font-semibold">
                                  {item.name}
                                </p>

                                <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                                  Quantity: {item.quantity}
                                </p>

                                <p className="mt-2 text-sm font-bold">
                                  {formatPrice(item.total)}
                                </p>

                                {order.status === "completed" &&
                                  reviewsLoaded &&
                                  productId && (
                                    <button
                                      onClick={() =>
                                        setReviewTarget({
                                          orderId: order._id,
                                          product: {
                                            _id: productId,
                                            name: item.name,
                                            images: imageUrl ? [imageUrl] : [],
                                          },
                                          existingReview:
                                            existingReview || null,
                                        })
                                      }
                                      className="mt-3 inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 dark:hover:bg-blue-950"
                                    >
                                      <Star size={15} />

                                      {existingReview
                                        ? "Edit review"
                                        : "Write review"}
                                    </button>
                                  )}
                              </div>
                            </div>
                          );
                        })}
                      </div>

                      {/* ORDER TOTAL */}

                      <div className="mt-6 space-y-3 border-t border-gray-200 pt-5 dark:border-gray-800">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 dark:text-gray-400">
                            Subtotal
                          </span>

                          <span>{formatPrice(order.subtotal)}</span>
                        </div>

                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 dark:text-gray-400">
                            Delivery fee
                          </span>

                          <span>{formatPrice(order.delivery?.fee)}</span>
                        </div>

                        <div className="flex justify-between border-t border-gray-200 pt-4 dark:border-gray-800">
                          <strong>Order total</strong>

                          <strong className="text-lg text-blue-600 dark:text-blue-400">
                            {formatPrice(order.total)}
                          </strong>
                        </div>
                      </div>
                    </section>

                    {/* SELLER AND DELIVERY */}

                    <section className="rounded-xl bg-gray-50 p-5 dark:bg-gray-800/60">
                      <h4 className="mb-5 flex items-center gap-2 font-semibold">
                        <Truck size={20} className="text-blue-600" />
                        Delivery details
                      </h4>

                      <div className="space-y-5">
                        <div className="flex items-start gap-3">
                          <Store size={19} className="mt-1 text-gray-400" />

                          <div className="min-w-0">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Seller shop
                            </p>

                            {order.shop?.slug ? (
                              <Link
                                to={`/shops/${order.shop.slug}`}
                                className="mt-1 block font-semibold text-blue-600 hover:underline dark:text-blue-400"
                              >
                                {order.shop.name}
                              </Link>
                            ) : (
                              <p className="mt-1 font-semibold">
                                {order.shop?.name || "Seller shop"}
                              </p>
                            )}

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {order.seller?.name || "Seller"}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <MapPin
                            size={19}
                            className="mt-1 shrink-0 text-gray-400"
                          />

                          <div className="min-w-0">
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Delivery address
                            </p>

                            <p className="mt-1 break-words text-sm font-medium">
                              {order.delivery?.address || "Not provided"}
                            </p>

                            <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                              {order.delivery?.state}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3">
                          <CalendarDays
                            size={19}
                            className="mt-1 text-gray-400"
                          />

                          <div>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              Scheduled delivery
                            </p>

                            <p className="mt-1 text-sm font-semibold">
                              {formatDate(order.delivery?.date, true)}
                            </p>
                          </div>
                        </div>
                      </div>

                      {order.confirmedAt && (
                        <div className="mt-5 flex items-start gap-2 rounded-xl bg-green-100 p-3 text-sm text-green-700 dark:bg-green-950 dark:text-green-300">
                          <CheckCircle2 size={18} className="shrink-0" />
                          Delivery confirmed on {formatDate(order.confirmedAt)}
                        </div>
                      )}
                    </section>
                  </div>

                  {/* REJECTED ORDER */}

                  {order.status === "rejected" && order.rejectionReason && (
                    <div className="mx-5 mb-5 rounded-xl bg-red-50 p-4 text-sm text-red-700 dark:bg-red-950 dark:text-red-300">
                      <strong>Rejection reason</strong>

                      <p className="mt-2">{order.rejectionReason}</p>
                    </div>
                  )}

                  {/* DISPUTE DETAILS */}

                  {order.status === "disputed" && (
                    <div className="mx-5 mb-5 rounded-xl bg-rose-50 p-4 text-sm text-rose-700 dark:bg-rose-950 dark:text-rose-300">
                      <strong>Your reported issue</strong>

                      <p className="mt-2 break-words">
                        {order.disputeReason || "No reason recorded."}
                      </p>

                      {!disputeResolved && (
                        <p className="mt-3 font-medium">
                          Awaiting administrator review.
                        </p>
                      )}
                    </div>
                  )}

                  {/* ADMIN RESOLUTION */}

                  {disputeResolved && (
                    <div className="mx-5 mb-5 rounded-xl border border-teal-200 bg-teal-50 p-5 dark:border-teal-900 dark:bg-teal-950">
                      <div className="flex items-center gap-2 font-semibold text-teal-700 dark:text-teal-300">
                        <CheckCircle2 size={20} />
                        Dispute resolved
                      </div>

                      <p className="mt-3 text-sm">
                        <strong>Decision:</strong> Resolved in favour of the{" "}
                        {order.disputeResolution?.outcome ||
                          "unspecified party"}
                        .
                      </p>

                      <p className="mt-2 break-words text-sm">
                        <strong>Administrator's note:</strong>{" "}
                        {order.disputeResolution?.note ||
                          "No additional information."}
                      </p>

                      <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                        Resolved on{" "}
                        {formatDate(order.disputeResolution?.resolvedAt)}
                      </p>
                    </div>
                  )}

                  {/* CONFIRMATION ACTIONS */}

                  {order.status === "awaiting_confirmation" && (
                    <div className="border-t border-gray-200 bg-gray-50 px-5 py-5 dark:border-gray-800 dark:bg-gray-900">
                      <p className="mb-4 flex items-start gap-2 text-sm text-amber-700 dark:text-amber-400">
                        <AlertCircle size={18} className="shrink-0" />
                        The seller has marked this order as delivered. Please
                        confirm whether you received it.
                      </p>

                      <div className="flex flex-wrap gap-3">
                        <button
                          disabled={actionId !== null}
                          onClick={() => openDialog("confirm", order._id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white hover:bg-green-700 disabled:opacity-50"
                        >
                          <CheckCircle2 size={18} />
                          Confirm delivery
                        </button>

                        <button
                          disabled={actionId !== null}
                          onClick={() => openDialog("dispute", order._id)}
                          className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-5 py-3 text-sm font-semibold text-red-600 hover:bg-red-50 disabled:opacity-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950"
                        >
                          <AlertCircle size={18} />
                          Report a problem
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}

        {/* PAGINATION */}

        {!loading && totalPages > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4">
            <button
              disabled={page <= 1 || actionId !== null}
              onClick={() => setPage((previous) => previous - 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium disabled:opacity-40 dark:border-gray-800 dark:bg-gray-900"
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <span className="text-sm text-gray-500 dark:text-gray-400">
              Page {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages || actionId !== null}
              onClick={() => setPage((previous) => previous + 1)}
              className="inline-flex items-center gap-1 rounded-xl border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium disabled:opacity-40 dark:border-gray-800 dark:bg-gray-900"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}

        {reviewError && (
          <p className="mt-5 text-sm text-red-500">{reviewError}</p>
        )}
      </div>

      {/* ORDER ACTION DIALOG */}

      {dialog && (
        <OrderActionDialog
          key={`${dialog.type}-${dialog.orderId}`}
          action={dialog}
          saving={actionId !== null}
          error={actionError}
          onClose={() => {
            if (!actionLock.current) {
              setDialog(null);
              setActionError("");
            }
          }}
          onSubmit={handleOrderAction}
        />
      )}

      {/* REVIEW MODAL */}

      {reviewTarget && (
        <ReviewModal
          key={reviewTarget.product._id}
          product={reviewTarget.product}
          orderId={reviewTarget.orderId}
          existingReview={reviewTarget.existingReview}
          onClose={() => setReviewTarget(null)}
          onSuccess={handleReviewSuccess}
        />
      )}
    </main>
  );
}

export default BuyerOrders;
