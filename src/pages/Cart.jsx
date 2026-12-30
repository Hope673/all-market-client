import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Store,
  LoaderCircle,
  RefreshCw,
} from "lucide-react";

import {
  fetchCart,
  increaseQuantity,
  decreaseQuantity,
  removeFromCart,
} from "../features/cart/cartSlice";

import { formatPrice } from "../utils/formatPrice";
import SEO from "../components/seo/SEO";

function Cart() {
  const dispatch = useDispatch();

  const { items, isLoading, isUpdating, error } = useSelector(
    (state) => state.cart,
  );

  const subtotal = items.reduce(
    (total, item) => total + item.price * item.quantity,
    0,
  );

  const totalItems = items.reduce((total, item) => total + item.quantity, 0);

  const invalidStock = items.some((item) => item.quantity > item.stock);

  if (isLoading) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 dark:bg-gray-950 dark:text-white">
        <SEO title="My Dashboard" noIndex />
        <div className="flex items-center gap-3">
          <LoaderCircle className="animate-spin text-blue-600" />
          Loading your cart...
        </div>
      </main>
    );
  }

  if (items.length === 0) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 px-4 text-gray-900 dark:bg-gray-950 dark:text-white">
        <div className="text-center">
          <div className="mx-auto mb-6 grid h-20 w-20 place-items-center rounded-full bg-blue-100 text-blue-600 dark:bg-blue-950">
            <ShoppingBag size={35} />
          </div>

          <h1 className="text-2xl font-bold">
            {error ? "Unable to load cart" : "Your cart is empty"}
          </h1>

          <p className="mt-3 text-gray-500 dark:text-gray-400">
            {error || "Looks like you haven't added anything yet."}
          </p>

          {error ? (
            <button
              onClick={() => dispatch(fetchCart())}
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
            >
              <RefreshCw size={18} />
              Try again
            </button>
          ) : (
            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
            >
              <ArrowLeft size={18} />
              Explore marketplace
            </Link>
          )}
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-10 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-7xl">
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400"
        >
          <ArrowLeft size={18} />
          Continue shopping
        </Link>

        <div className="mb-8 mt-6">
          <h1 className="text-3xl font-bold">Shopping Cart</h1>

          <p className="mt-2 text-gray-500 dark:text-gray-400">
            You have {totalItems} item
            {totalItems !== 1 ? "s" : ""} in your cart.
          </p>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950">
            {error}
          </div>
        )}

        <div className="grid items-start gap-8 lg:grid-cols-3">
          {/* CART ITEMS */}
          <section className="space-y-4 lg:col-span-2">
            {items.map((item) => (
              <div
                key={item.id}
                className="flex flex-col gap-5 rounded-2xl border border-gray-100 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:flex-row sm:items-center"
              >
                <Link
                  to={`/product/${item.id}`}
                  className="flex h-28 w-full shrink-0 items-center justify-center rounded-xl bg-gray-50 p-3 dark:bg-gray-800 sm:w-28"
                >
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.title}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <ShoppingBag className="text-gray-400" />
                  )}
                </Link>

                <div className="min-w-0 flex-1">
                  <p className="text-xs capitalize text-blue-600">
                    {item.category}
                  </p>

                  <Link
                    to={`/product/${item.id}`}
                    className="mt-1 line-clamp-2 font-semibold hover:text-blue-600"
                  >
                    {item.title}
                  </Link>

                  <div className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                    <Store size={14} />
                    {item.shop?.name || "Marketplace seller"}
                  </div>

                  <p className="mt-3 font-bold">{formatPrice(item.price)}</p>

                  {item.quantity > item.stock && (
                    <p className="mt-2 text-xs text-red-500">
                      Only {item.stock} units available.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-4 sm:flex-col sm:items-end">
                  <div className="flex items-center gap-3 rounded-lg border border-gray-200 p-1 dark:border-gray-700">
                    <button
                      disabled={isUpdating || item.quantity <= 1}
                      onClick={() => dispatch(decreaseQuantity(item.id))}
                      aria-label="Decrease quantity"
                      className="rounded-md p-1 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
                    >
                      <Minus size={16} />
                    </button>

                    <span className="min-w-5 text-center text-sm font-semibold">
                      {item.quantity}
                    </span>

                    <button
                      disabled={isUpdating || item.quantity >= item.stock}
                      onClick={() => dispatch(increaseQuantity(item.id))}
                      aria-label="Increase quantity"
                      className="rounded-md p-1 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
                    >
                      <Plus size={16} />
                    </button>
                  </div>

                  <p className="text-sm font-bold">
                    {formatPrice(item.price * item.quantity)}
                  </p>

                  <button
                    disabled={isUpdating}
                    onClick={() => dispatch(removeFromCart(item.id))}
                    className="flex items-center gap-1 text-sm text-red-500 hover:text-red-600 disabled:opacity-40"
                  >
                    <Trash2 size={16} />
                    Remove
                  </button>
                </div>
              </div>
            ))}
          </section>

          {/* ORDER SUMMARY */}
          <aside className="rounded-2xl border border-gray-100 bg-white p-6 dark:border-gray-800 dark:bg-gray-900 lg:sticky lg:top-6">
            <h2 className="text-xl font-bold">Order Summary</h2>

            <div className="mt-6 space-y-4 border-b border-gray-100 pb-5 text-sm dark:border-gray-800">
              <div className="flex justify-between">
                <span className="text-gray-500">Subtotal</span>

                <span className="font-semibold">{formatPrice(subtotal)}</span>
              </div>

              <div className="flex justify-between">
                <span className="text-gray-500">Delivery</span>

                <span className="text-gray-500">Calculated later</span>
              </div>
            </div>

            <div className="flex justify-between py-5">
              <span className="font-semibold">Subtotal</span>

              <span className="text-xl font-bold text-blue-600">
                {formatPrice(subtotal)}
              </span>
            </div>

            {isUpdating || invalidStock || error ? (
              <button
                disabled
                className="w-full cursor-not-allowed rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white opacity-50"
              >
                {isUpdating ? "Updating cart..." : "Checkout unavailable"}
              </button>
            ) : (
              <Link
                to="/checkout"
                className="block w-full rounded-xl bg-blue-600 px-5 py-4 text-center font-semibold text-white transition hover:bg-blue-700"
              >
                Proceed to checkout
              </Link>
            )}

            {invalidStock && (
              <p className="mt-3 text-sm text-red-500">
                Adjust unavailable quantities before checkout.
              </p>
            )}

            <p className="mt-4 text-center text-xs text-gray-400">
              Delivery charges will be calculated separately for each seller
              during checkout.
            </p>
          </aside>
        </div>
      </div>
    </main>
  );
}

export default Cart;
