import { useMemo, useState, useRef } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  Store,
  Truck,
  ShoppingBag,
  LoaderCircle,
  Package,
  AlertCircle,
  Banknote,
  CheckCircle,
} from "lucide-react";

import PaymentComingSoon from "../components/payment/PaymentComingSoon";
import ThemeToggle from "../components/ThemeToggle";
import { checkout } from "../services/orderService";
import { clearCart } from "../features/cart/cartSlice";
import { formatPrice } from "../utils/formatPrice";
import SEO from "../components/seo/SEO";

const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getWeekday = (date) =>
  new Date(`${date}T12:00:00`).toLocaleDateString("en-US", {
    weekday: "long",
  });

function Checkout() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    items,
    isLoading,
    isUpdating,
    error: cartError,
  } = useSelector((state) => state.cart);

  const [deliveryDetails, setDeliveryDetails] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const submittingRef = useRef(false);
  const checkoutKeyRef = useRef(null);

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);

  const minimumDate = getLocalDate(tomorrow);

  // GROUP PRODUCTS BY SELLER
  const sellerGroups = useMemo(() => {
    const groups = new Map();

    items.forEach((item) => {
      const sellerId = item.seller?._id || item.seller;

      if (!groups.has(sellerId)) {
        groups.set(sellerId, {
          sellerId,
          shop: item.shop,
          items: [],
          subtotal: 0,
        });
      }

      const group = groups.get(sellerId);

      group.items.push(item);
      group.subtotal += item.price * item.quantity;
    });

    return Array.from(groups.values());
  }, [items]);

  const getSelectedLocation = (group) => {
    const state = deliveryDetails[group.sellerId]?.state;

    return group.shop?.deliveryLocations?.find(
      (location) => location.state === state,
    );
  };

  // UPDATE SELLER DELIVERY DETAILS
  const updateDelivery = (sellerId, field, value) => {
    setDeliveryDetails((previous) => ({
      ...previous,

      [sellerId]: {
        ...previous[sellerId],
        [field]: value,

        ...(field === "state" ? { deliveryDate: "" } : {}),
      },
    }));

    setError("");
  };

  // CALCULATE TOTALS
  const subtotal = sellerGroups.reduce(
    (total, group) => total + group.subtotal,
    0,
  );

  const deliveryTotal = sellerGroups.reduce(
    (total, group) => total + (getSelectedLocation(group)?.fee ?? 0),
    0,
  );

  const grandTotal = subtotal + deliveryTotal;

  const invalidStock = items.some((item) => item.quantity > item.stock);

  const missingDeliveryLocations = sellerGroups.some(
    (group) =>
      !group.sellerId ||
      !group.shop?.deliveryLocations?.length ||
      group.shop?.isActive === false,
  );

  const allDeliverySelected = sellerGroups.every((group) =>
    Boolean(getSelectedLocation(group)),
  );

  // VALIDATE CHECKOUT
  const validateCheckout = () => {
    if (!items.length) {
      return "Your cart is empty.";
    }

    if (cartError || isLoading || isUpdating) {
      return "Your cart is not ready. Please return to the cart.";
    }

    if (invalidStock) {
      return "Some products exceed the available stock.";
    }

    if (missingDeliveryLocations) {
      return "Delivery information is unavailable for a seller.";
    }

    for (const group of sellerGroups) {
      const details = deliveryDetails[group.sellerId];
      const shopName = group.shop?.name || "this seller";

      if (!details?.state) {
        return `Select a delivery state for ${shopName}.`;
      }

      if (!details?.address?.trim()) {
        return `Enter a delivery address for ${shopName}.`;
      }

      if (!details?.phone?.trim()) {
        return `Enter a phone number for ${shopName}.`;
      }

      if (
        !/^\+?[\d\s()-]+$/.test(details.phone.trim()) ||
        !/^\d{10,15}$/.test(details.phone.replace(/\D/g, ""))
      ) {
        return `Enter a valid phone number for ${shopName}.`;
      }

      if (!details?.deliveryDate) {
        return `Select a delivery date for ${shopName}.`;
      }

      if (details.deliveryDate < minimumDate) {
        return `Select a future delivery date for ${shopName}.`;
      }

      const location = getSelectedLocation(group);

      if (!location) {
        return `${shopName} does not deliver to this state.`;
      }

      const weekday = getWeekday(details.deliveryDate);

      const available = (location.deliveryDays || []).some(
        (day) => day.toLowerCase() === weekday.toLowerCase(),
      );

      if (!available) {
        return `${shopName} does not deliver on ${weekday}.`;
      }
    }

    return null;
  };

  // PLACE ORDER
  const handleCheckout = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    const validationError = validateCheckout();

    if (validationError) {
      setError(validationError);
      return;
    }

    submittingRef.current = true;

    try {
      setSubmitting(true);
      setError("");

      const deliveryOptions = sellerGroups.map((group) => {
        const details = deliveryDetails[group.sellerId];

        return {
          sellerId: group.sellerId,
          state: details.state,
          address: details.address.trim(),
          phone: details.phone.trim(),
          deliveryDate: details.deliveryDate,
        };
      });
      if (!checkoutKeyRef.current) {
        checkoutKeyRef.current = crypto.randomUUID();
      }

      await checkout(deliveryOptions, checkoutKeyRef.current);

      checkoutKeyRef.current = null;

      // Backend checkout clears the database cart.
      // This clears the corresponding Redux state.
      dispatch(clearCart());

      navigate("/dashboard/orders", {
        replace: true,
        state: {
          message: "Orders placed successfully. Pay each seller upon delivery.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to confirm checkout. Check your orders before retrying.",
      );
    } finally {
      setSubmitting(false);
      submittingRef.current = false;
    }
  };

  // LOADING
  if (isLoading || isUpdating) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 dark:bg-gray-950 dark:text-white">
        <SEO title="My Dashboard" noIndex />
        <div className="flex items-center gap-3">
          <LoaderCircle className="animate-spin text-blue-600" />
          Preparing checkout...
        </div>
      </main>
    );
  }

  // EMPTY CART
  if (!items.length) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 px-4 dark:bg-gray-950 dark:text-white">
        <div className="text-center">
          <ShoppingBag size={50} className="mx-auto mb-5 text-gray-400" />

          <h1 className="text-2xl font-bold">
            {cartError ? "Unable to load cart" : "Your cart is empty"}
          </h1>

          {cartError && <p className="mt-3 text-red-500">{cartError}</p>}

          <Link
            to={cartError ? "/cart" : "/shop"}
            className="mt-6 inline-block rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white"
          >
            {cartError ? "Return to cart" : "Explore marketplace"}
          </Link>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to cart
          </Link>
          <ThemeToggle />
        </div>

        <div className="mb-8 mt-6">
          <h1 className="text-3xl font-bold">Checkout</h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            Complete delivery information for your orders.
          </p>
        </div>

        <div className="mb-8 space-y-4">
          {/* PAYMENT METHOD */}
          <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="mb-5 text-xl font-bold">Payment method</h2>

            <div className="flex items-center gap-4 rounded-lg border-2 border-blue-600 bg-blue-50 p-5 dark:bg-blue-950/30">
              <Banknote size={30} className="shrink-0 text-blue-600" />

              <div className="flex-1">
                <h3 className="font-semibold">Payment on delivery</h3>

                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  Pay the seller directly when your products arrive.
                </p>
              </div>

              <CheckCircle size={22} className="text-blue-600" />
            </div>

            <p className="mt-4 text-xs leading-6 text-gray-500 dark:text-gray-400">
              All Market does not process or hold payments at this time. Inspect
              your products before making payment.
            </p>
          </section>

          <PaymentComingSoon />
        </div>

        <form
          onSubmit={handleCheckout}
          className="grid items-start gap-8 lg:grid-cols-3"
        >
          {/* SELLER GROUPS */}
          <section className="space-y-6 lg:col-span-2">
            {sellerGroups.map((group) => {
              const details = deliveryDetails[group.sellerId] || {};

              const selectedLocation = getSelectedLocation(group);

              const invalidDate =
                details.deliveryDate &&
                selectedLocation &&
                !(selectedLocation.deliveryDays || []).some(
                  (day) =>
                    day.toLowerCase() ===
                    getWeekday(details.deliveryDate).toLowerCase(),
                );

              return (
                <div
                  key={group.sellerId}
                  className="rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* SELLER HEADER */}
                  <div className="flex items-center gap-3 border-b border-gray-100 pb-5 dark:border-gray-800">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
                      <Store size={24} />
                    </div>

                    <div>
                      <h2 className="text-lg font-bold">
                        {group.shop?.name || "Marketplace seller"}
                      </h2>

                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {group.items.length} product
                        {group.items.length !== 1 ? "s" : ""}
                      </p>
                    </div>
                  </div>
                  {/* PRODUCTS */}
                  <div className="space-y-4 py-6">
                    {group.items.map((item) => (
                      <div key={item.id} className="flex items-center gap-4">
                        <div className="grid h-16 w-16 shrink-0 place-items-center rounded-lg bg-gray-50 p-2 dark:bg-gray-800">
                          {item.image ? (
                            <img
                              src={item.image}
                              alt={item.title}
                              className="h-full w-full object-contain"
                            />
                          ) : (
                            <Package className="text-gray-400" />
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-sm font-semibold">
                            {item.title}
                          </p>

                          <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                            Quantity: {item.quantity}
                          </p>
                        </div>

                        <p className="text-sm font-bold">
                          {formatPrice(item.price * item.quantity)}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* DELIVERY FORM */}
                  <div className="border-t border-gray-100 pt-6 dark:border-gray-800">
                    <div className="mb-5 flex items-center gap-2">
                      <Truck size={21} className="text-blue-600" />

                      <h3 className="font-bold">Delivery information</h3>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                      {/* DELIVERY STATE */}
                      <label className="space-y-2">
                        <span className="text-sm font-medium">
                          Delivery state
                        </span>

                        <select
                          required
                          disabled={submitting}
                          value={details.state || ""}
                          onChange={(e) =>
                            updateDelivery(
                              group.sellerId,
                              "state",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-600 dark:border-gray-700 dark:bg-gray-900"
                        >
                          <option value="">Select state</option>

                          {group.shop?.deliveryLocations?.map((location) => (
                            <option key={location.state} value={location.state}>
                              {location.state} — {formatPrice(location.fee)}
                            </option>
                          ))}
                        </select>
                      </label>

                      {/* PHONE NUMBER */}
                      <label className="space-y-2">
                        <span className="text-sm font-medium">
                          Phone number
                        </span>

                        <input
                          required
                          disabled={submitting}
                          type="tel"
                          placeholder="080XXXXXXXX"
                          value={details.phone || ""}
                          onChange={(e) =>
                            updateDelivery(
                              group.sellerId,
                              "phone",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-600 dark:border-gray-700"
                        />
                      </label>

                      {/* ADDRESS */}
                      <label className="space-y-2 sm:col-span-2">
                        <span className="text-sm font-medium">
                          Delivery address
                        </span>

                        <textarea
                          required
                          disabled={submitting}
                          rows={3}
                          maxLength={500}
                          placeholder="Street address, area and city"
                          value={details.address || ""}
                          onChange={(e) =>
                            updateDelivery(
                              group.sellerId,
                              "address",
                              e.target.value,
                            )
                          }
                          className="w-full resize-none rounded-lg border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-600 dark:border-gray-700"
                        />
                      </label>

                      {/* DELIVERY DATE */}
                      <label className="space-y-2 sm:col-span-2">
                        <span className="text-sm font-medium">
                          Preferred delivery date
                        </span>

                        <input
                          required
                          type="date"
                          min={minimumDate}
                          disabled={!details.state || submitting}
                          value={details.deliveryDate || ""}
                          onChange={(e) =>
                            updateDelivery(
                              group.sellerId,
                              "deliveryDate",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border border-gray-200 bg-transparent px-4 py-3 outline-none focus:border-blue-600 disabled:opacity-50 dark:border-gray-700"
                        />

                        {selectedLocation && (
                          <p className="text-xs text-gray-500 dark:text-gray-400">
                            Available days:{" "}
                            {(selectedLocation.deliveryDays || []).join(", ")}
                          </p>
                        )}

                        {invalidDate && (
                          <p className="text-sm text-red-500">
                            This seller does not deliver on the selected day.
                          </p>
                        )}
                      </label>
                    </div>
                  </div>

                  {/* SELLER TOTAL */}
                  <div className="mt-6 space-y-3 rounded-lg bg-gray-50 p-4 dark:bg-gray-800">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Product subtotal
                      </span>

                      <span className="font-medium">
                        {formatPrice(group.subtotal)}
                      </span>
                    </div>

                    <div className="flex justify-between text-sm">
                      <span className="text-gray-500 dark:text-gray-400">
                        Delivery fee
                      </span>

                      <span className="font-medium">
                        {selectedLocation
                          ? formatPrice(selectedLocation.fee)
                          : "Select state"}
                      </span>
                    </div>

                    <div className="flex justify-between border-t border-gray-200 pt-3 dark:border-gray-700">
                      <span className="font-semibold">Seller total</span>

                      <span className="font-bold text-blue-600">
                        {selectedLocation
                          ? formatPrice(group.subtotal + selectedLocation.fee)
                          : "Pending delivery"}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </section>

          {/* ORDER SUMMARY */}
          <aside className="rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-6">
            <h2 className="text-xl font-bold">Order Summary</h2>

            <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
              {sellerGroups.length} separate seller order
              {sellerGroups.length !== 1 ? "s" : ""}
            </p>

            <div className="mt-6 space-y-4 border-b border-gray-100 pb-5 text-sm dark:border-gray-800">
              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">
                  Subtotal
                </span>

                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500 dark:text-gray-400">
                  Total delivery
                </span>

                <span className="font-semibold">
                  {allDeliverySelected
                    ? formatPrice(deliveryTotal)
                    : "Not finalized"}
                </span>
              </div>
            </div>

            <div className="flex justify-between py-6">
              <span className="font-semibold">Grand total</span>

              <span className="text-xl font-bold text-blue-600">
                {allDeliverySelected ? formatPrice(grandTotal) : "Pending"}
              </span>
            </div>

            {(error ||
              cartError ||
              invalidStock ||
              missingDeliveryLocations) && (
              <div
                role="alert"
                className="mb-5 flex items-start gap-2 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950"
              >
                <AlertCircle size={18} className="shrink-0" />

                <p>
                  {error ||
                    cartError ||
                    (invalidStock
                      ? "Adjust unavailable product quantities."
                      : "Seller delivery information is unavailable.")}
                </p>
              </div>
            )}

            <button
              type="submit"
              disabled={
                submitting ||
                invalidStock ||
                missingDeliveryLocations ||
                Boolean(cartError)
              }
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {submitting ? (
                <>
                  <LoaderCircle size={20} className="animate-spin" />
                  Placing orders...
                </>
              ) : (
                "Place order"
              )}
            </button>

            <div className="mt-5 rounded-lg bg-blue-50 p-4 text-xs leading-6 text-blue-700 dark:bg-blue-950 dark:text-blue-400">
              No online payment is required to place this order. Payment will be
              made directly to each seller upon delivery.
            </div>
          </aside>
        </form>
      </div>
    </main>
  );
}

export default Checkout;
