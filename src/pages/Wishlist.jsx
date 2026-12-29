import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import {
  Heart,
  ShoppingCart,
  ShoppingBag,
  Trash2,
  ArrowLeft,
  Package,
  LoaderCircle,
  Store,
  RefreshCw,
} from "lucide-react";

import {
  fetchWishlist,
  removeWishlistEntry,
} from "../features/wishlist/wishlistSlice";

import { addToCart } from "../features/cart/cartSlice";

import { formatPrice } from "../utils/formatPrice";
import { getImageUrl } from "../utils/getImageUrl";

function Wishlist() {
  const dispatch = useDispatch();

  const { items, isLoading, isUpdating, error } = useSelector(
    (state) => state.wishlist,
  );

  const cartUpdating = useSelector((state) => state.cart.isUpdating);

  const [addingProduct, setAddingProduct] = useState(null);
  const [message, setMessage] = useState("");
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleAddToCart = async (item) => {
    if (!item.isAvailable || !item.product || cartUpdating || addingProduct)
      return;

    try {
      setAddingProduct(item.product._id);
      setMessage("");
      setActionError("");

      await dispatch(
        addToCart({
          productId: item.product._id,
          quantity: 1,
        }),
      ).unwrap();

      setMessage(`${item.product.name} added to your cart.`);
    } catch (err) {
      setActionError(
        typeof err === "string" ? err : "Unable to add product to cart.",
      );
    } finally {
      setAddingProduct(null);
    }
  };

  const handleRemove = async (itemId) => {
    try {
      setActionError("");
      setMessage("");

      await dispatch(removeWishlistEntry(itemId)).unwrap();
    } catch (err) {
      setActionError(
        typeof err === "string" ? err : "Unable to remove product.",
      );
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-6xl">
        {/* HEADER */}
        <Link
          to="/shop"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Continue shopping
        </Link>

        <header className="my-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="flex items-center gap-3 text-3xl font-bold">
              <Heart className="text-red-500" />
              My Wishlist
            </h1>

            <p className="mt-2 text-sm text-gray-500">
              {items.length} saved product
              {items.length !== 1 ? "s" : ""}
            </p>
          </div>

          <Link
            to="/cart"
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700"
          >
            <ShoppingCart size={18} />
            View cart
          </Link>
        </header>

        {/* SUCCESS MESSAGE */}
        {message && (
          <div className="mb-6 rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-400">
            {message}

            <Link to="/cart" className="ml-2 font-semibold underline">
              View cart
            </Link>
          </div>
        )}

        {/* ERROR MESSAGE */}
        {(error || actionError) && (
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950">
            {actionError || error}

            <button
              onClick={() => {
                setActionError("");
                dispatch(fetchWishlist());
              }}
              className="flex items-center gap-1 font-semibold"
            >
              <RefreshCw size={16} />
              Retry
            </button>
          </div>
        )}

        {/* LOADING STATE */}
        {isLoading ? (
          <div className="flex items-center justify-center gap-3 py-24 text-gray-500">
            <LoaderCircle className="animate-spin text-blue-600" />
            Loading your wishlist...
          </div>
        ) : error && !items.length ? (
          <p className="py-20 text-center text-gray-500">
            Unable to display your wishlist.
          </p>
        ) : !items.length ? (
          /* EMPTY STATE */
          <div className="rounded-2xl border border-gray-200 bg-white px-6 py-24 text-center dark:border-gray-800 dark:bg-gray-900">
            <div className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-red-50 dark:bg-red-950">
              <Heart size={42} className="text-red-500" />
            </div>

            <h2 className="mt-6 text-xl font-bold">Your wishlist is empty</h2>

            <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-gray-500">
              Found something you like? Save it here and come back whenever
              you're ready.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
            >
              <ShoppingBag size={19} />
              Explore marketplace
            </Link>
          </div>
        ) : (
          /* WISHLIST PRODUCTS */
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item) => {
              const product = item.product;

              return (
                <article
                  key={item._id}
                  className="relative overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900"
                >
                  {/* REMOVE BUTTON */}
                  <button
                    type="button"
                    disabled={isUpdating}
                    onClick={() => handleRemove(item._id)}
                    aria-label="Remove saved product"
                    className="absolute right-3 top-3 z-10 rounded-full bg-white p-3 text-red-500 shadow-sm hover:bg-red-50 disabled:opacity-50 dark:bg-gray-800"
                  >
                    <Trash2 size={19} />
                  </button>

                  {/* PRODUCT IMAGE */}
                  <div className="grid h-52 place-items-center bg-gray-100 p-4 dark:bg-gray-800">
                    {product?.images?.[0] ? (
                      <img
                        src={getImageUrl(product.images?.[0])}
                        alt={product.name}
                        loading="lazy"
                        className="h-full max-h-44 w-full object-contain"
                      />
                    ) : (
                      <Package size={50} className="text-gray-400" />
                    )}
                  </div>

                  <div className="p-5">
                    <p className="text-xs text-gray-500">
                      {product?.category || "Unavailable"}
                    </p>

                    {product?.status === "approved" ? (
                      <Link
                        to={`/product/${product._id}`}
                        className="mt-2 block truncate font-semibold hover:text-blue-600"
                      >
                        {product.name}
                      </Link>
                    ) : (
                      <h2 className="mt-2 font-semibold">
                        {product?.name || "Product unavailable"}
                      </h2>
                    )}

                    {product?.shop?.name && (
                      <p className="mt-2 flex items-center gap-1 text-xs text-gray-500">
                        <Store size={14} />
                        {product.shop.name}
                      </p>
                    )}

                    {product && (
                      <p className="mt-4 text-xl font-bold">
                        {formatPrice(product.price)}
                      </p>
                    )}

                    <p
                      className={`mt-3 text-xs font-medium ${
                        item.isAvailable ? "text-green-600" : "text-red-500"
                      }`}
                    >
                      {item.isAvailable ? "In stock" : "Currently unavailable"}
                    </p>

                    <button
                      type="button"
                      disabled={
                        !item.isAvailable ||
                        cartUpdating ||
                        Boolean(addingProduct)
                      }
                      onClick={() => handleAddToCart(item)}
                      className="mt-5 flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {addingProduct === product?._id ? (
                        <LoaderCircle size={18} className="animate-spin" />
                      ) : (
                        <ShoppingCart size={18} />
                      )}

                      {addingProduct === product?._id
                        ? "Adding..."
                        : "Add to cart"}
                    </button>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}

export default Wishlist;
