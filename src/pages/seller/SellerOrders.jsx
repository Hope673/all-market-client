import { Link } from "react-router";
import ThemeToggle from "../../components/ThemeToggle";
import { useCallback, useEffect, useState } from "react";
import {
  getSellerOrders,
  updateSellerOrderStatus,
} from "../../services/sellerOrderService";
import { getImageUrl } from "../../utils/getImageUrl";

const filters = [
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

const nextActions = {
  placed: [
    { label: "Accept order", status: "accepted" },
    { label: "Reject order", status: "rejected" },
  ],
  accepted: [
    { label: "Start processing", status: "processing" },
    { label: "Reject order", status: "rejected" },
  ],
  processing: [{ label: "Send for delivery", status: "out_for_delivery" }],
  out_for_delivery: [
    { label: "Mark as delivered", status: "awaiting_confirmation" },
  ],
};

const formatPrice = (amount) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    maximumFractionDigits: 0,
  }).format(amount || 0);

const formatStatus = (status) =>
  status?.replaceAll("_", " ").replace(/\b\w/g, (char) => char.toUpperCase());

function SellerOrders() {
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [updatingId, setUpdatingId] = useState(null);
  const [error, setError] = useState("");

  const fetchOrders = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = filter === "all" ? {} : { status: filter };
      const response = await getSellerOrders(params);

      setOrders(response.orders || []);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load your orders.");
    } finally {
      setLoading(false);
    }
  }, [filter]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusUpdate = async (order, status) => {
    let rejectionReason = "";

    if (updatingId) return;
    if (status === "rejected") {
      if (order.checkoutGroup?.paymentStatus === "paid") {
        setError("Paid orders require the refund process before rejection.");
        return;
      }
      rejectionReason =
        window.prompt("Enter the reason for rejecting this order:")?.trim() ||
        "";
      if (!rejectionReason) return;
      if (rejectionReason.length > 500) {
        setError("Rejection reason must not exceed 500 characters.");
        return;
      }
    }

    try {
      setUpdatingId(order._id);
      setError("");

      await updateSellerOrderStatus(order._id, status, rejectionReason);

      await fetchOrders();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update this order.");
    } finally {
      setUpdatingId(null);
    }
  };
  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-gray-950 dark:text-white">
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-5 py-4">
          <Link
            to="/seller"
            className="font-semibold text-blue-600 dark:text-blue-400"
          >
            ← Seller Dashboard
          </Link>
          <ThemeToggle />
        </div>
      </header>
      <div className="mx-auto max-w-7xl px-5 py-8">
        <div className="mb-8">
          <p className="text-sm font-medium text-blue-600">Seller workspace</p>
          <h1 className="mt-2 text-3xl font-bold text-gray-900 dark:text-white">
            Orders
          </h1>
          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Manage orders placed for products in your shop.
          </p>
        </div>

        <div className="mb-7 flex gap-2 overflow-x-auto pb-2">
          {filters.map((item) => (
            <button
              key={item}
              onClick={() => setFilter(item)}
              className={`shrink-0 rounded-full px-4 py-2 text-sm font-medium capitalize transition ${
                filter === item
                  ? "bg-blue-600 text-white"
                  : "border dark:border-gray-800 bg-white dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800"
              }`}
            >
              {item === "all" ? "All orders" : formatStatus(item)}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 dark:bg-red-950 p-4 text-sm text-red-600 dark:text-red-400">
            {error}
          </div>
        )}

        {loading ? (
          <div className="py-20 text-center text-gray-500 dark:text-gray-400">
            Loading orders...
          </div>
        ) : orders.length === 0 ? (
          <div className="rounded-xl border dark:border-gray-800 bg-white dark:bg-gray-900 px-5 py-16 text-center">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-gray-100">
              No orders found
            </h2>
            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              Orders matching this filter will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {orders.map((order) => {
              const actions = nextActions[order.status] || [];
              const isPaid = order.checkoutGroup?.paymentStatus === "paid";
              const isCOD =
                order.checkoutGroup?.paymentMethod === "cash_on_delivery";
              const canFulfill = isCOD || isPaid;

              return (
                <article
                  key={order._id}
                  className="rounded-xl border dark:border-gray-800 bg-white dark:bg-gray-900 p-5 shadow-sm"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4 border-b dark:border-gray-700 pb-4">
                    <div>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        Order ID
                      </p>
                      <h3 className="mt-1 font-semibold text-gray-900 dark:text-white">
                        #{order._id.slice(-8).toUpperCase()}
                      </h3>
                      <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                        {new Date(order.createdAt).toLocaleString()}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <span className="rounded-full bg-blue-50 dark:bg-blue-950 px-3 py-1 text-xs font-semibold capitalize text-blue-700 dark:text-blue-300">
                        {formatStatus(order.status)}
                      </span>

                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold ${
                          isPaid
                            ? "bg-green-50 dark:bg-green-950 text-green-700 dark:text-green-300"
                            : "bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300"
                        }`}
                      >
                        {isPaid
                          ? "Paid"
                          : isCOD
                            ? "Pay on delivery · Not verified"
                            : "Payment pending"}
                      </span>
                    </div>
                  </div>

                  <div className="grid gap-6 py-5 md:grid-cols-2">
                    <section>
                      <h4 className="mb-3 font-semibold text-gray-800 dark:text-gray-100">
                        Products ordered
                      </h4>

                      <div className="space-y-3">
                        {order.items?.map((item, index) => (
                          <div
                            key={item.product || index}
                            className="flex items-center gap-3"
                          >
                            {item.image && (
                              <img
                                src={getImageUrl(product.images?.[0])}
                                alt={item.name}
                                className="h-14 w-14 rounded-lg border object-cover"
                              />
                            )}

                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm font-medium text-gray-800 dark:text-gray-100">
                                {item.name}
                              </p>
                              <p className="text-xs text-gray-500 dark:text-gray-400">
                                Qty: {item.quantity}
                              </p>
                            </div>

                            <p className="text-sm font-semibold">
                              {formatPrice(item.total)}
                            </p>
                          </div>
                        ))}
                      </div>

                      <div className="mt-4 border-t dark:border-gray-700 pt-3">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-500 dark:text-gray-400">
                            Order total
                          </span>
                          <strong>{formatPrice(order.total)}</strong>
                        </div>
                      </div>
                    </section>

                    <section className="rounded-lg bg-gray-50 dark:bg-gray-800 p-4">
                      <h4 className="mb-3 font-semibold text-gray-800 dark:text-gray-100">
                        Buyer and delivery
                      </h4>

                      <p className="text-sm text-gray-700 dark:text-gray-200">
                        <strong>Buyer:</strong> {order.buyer?.name || "Buyer"}
                      </p>

                      <p className="mt-2 break-all text-sm text-gray-700 dark:text-gray-200">
                        <strong>Email:</strong>{" "}
                        {order.buyer?.email || "Not available"}
                      </p>

                      <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                        <strong>Phone:</strong>{" "}
                        {order.delivery?.phone || "Not provided"}
                      </p>

                      <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                        <strong>Address:</strong>{" "}
                        {order.delivery?.address || "Not provided"}
                      </p>

                      <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                        <strong>State:</strong>{" "}
                        {order.delivery?.state || "Not provided"}
                      </p>

                      <p className="mt-2 text-sm text-gray-700 dark:text-gray-200">
                        <strong>Delivery date:</strong>{" "}
                        {order.delivery?.date
                          ? new Date(order.delivery.date).toLocaleDateString()
                          : "Not scheduled"}
                      </p>
                    </section>
                  </div>

                  {order.status === "rejected" && order.rejectionReason && (
                    <p className="mb-4 rounded-lg bg-red-50 dark:bg-red-950 p-3 text-sm text-red-700 dark:text-red-300">
                      Rejection reason: {order.rejectionReason}
                    </p>
                  )}

                  {actions.length > 0 && (
                    <div className="flex flex-wrap items-center gap-3 border-t dark:border-gray-700 pt-4">
                      {actions.map((action) => {
                        const blocked =
                          action.status === "rejected" ? isPaid : !canFulfill;

                        return (
                          <button
                            key={action.status}
                            disabled={blocked || Boolean(updatingId)}
                            onClick={() =>
                              handleStatusUpdate(order, action.status)
                            }
                            className={`rounded-lg px-4 py-2 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              action.status === "rejected"
                                ? "border border-red-200 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950"
                                : "bg-blue-600 text-white hover:bg-blue-700"
                            }`}
                          >
                            {updatingId === order._id
                              ? "Updating..."
                              : action.label}
                          </button>
                        );
                      })}

                      {!canFulfill && (
                        <p className="text-xs text-amber-700 dark:text-amber-300">
                          Payment must be confirmed before fulfilment.
                        </p>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}

export default SellerOrders;
