import { useEffect, useState } from "react";
import { useParams, Link, useNavigate, useLocation } from "react-router";

import { useDispatch, useSelector } from "react-redux";

import {
  ArrowLeft,
  ShoppingCart,
  ShoppingBag,
  Store,
  Minus,
  Plus,
  Package,
  CheckCircle,
  Truck,
  ShieldCheck,
  LoaderCircle,
} from "lucide-react";
import { getProduct } from "../services/productService";
import { addToCart } from "../features/cart/cartSlice";
import { formatPrice } from "../utils/formatPrice";
import ProductReviews from "../components/reviews/ProductReviews";
import WishlistButton from "../components/wishlist/WishlistButton";
import SEO from "../components/seo/SEO";
import StructuredData from "../components/seo/StructuredData";
import {
  createProductSchema,
  createBreadcrumbSchema,
} from "../utils/structuredData";
function ProductDetails() {
  const { id } = useParams();

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const { isUpdating } = useSelector((state) => state.cart);

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);

  const [cartError, setCartError] = useState("");
  const [success, setSuccess] = useState("");

  // FETCH PRODUCT
  useEffect(() => {
    let active = true;

    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setCartError("");
        setSuccess("");
        setQuantity(1);
        setSelectedImage(0);

        const data = await getProduct(id);

        if (active) {
          setProduct(data.product ?? data);
        }
      } catch (error) {
        if (active) {
          setError(
            error.response?.data?.message || "Unable to load this product.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProduct();

    return () => {
      active = false;
    };
  }, [id]);

  // ADD TO CART / BUY NOW
  const handleAddToCart = async (buyNow = false) => {
    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location },
      });

      return;
    }

    if (user?.role !== "buyer") {
      setCartError("Only buyer accounts can purchase products.");
      return;
    }

    if (!product || product.stock < quantity || isUpdating) {
      return;
    }

    try {
      setCartError("");
      setSuccess("");

      await dispatch(
        addToCart({
          productId: product._id,
          quantity,
        }),
      ).unwrap();

      if (buyNow) {
        navigate("/cart");
      } else {
        setSuccess("Product successfully added to your cart.");
      }
    } catch (error) {
      setCartError(
        typeof error === "string"
          ? error
          : error.message || "Unable to add product to cart",
      );
    }
  };

  // LOADING
  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center bg-gray-50 dark:bg-gray-950 dark:text-white">
        <div className="flex items-center gap-3">
          <LoaderCircle className="animate-spin text-blue-600" />
          Loading product...
        </div>
      </div>
    );
  }

  // ERROR
  if (error || !product) {
    return (
      <div className="grid min-h-screen place-items-center bg-gray-50 dark:bg-gray-950 dark:text-white">
        <div className="text-center">
          <Package size={45} className="mx-auto mb-4 text-gray-400" />

          <p className="font-semibold">{error || "Product not found."}</p>

          <Link
            to="/shop"
            className="mt-4 inline-block text-blue-600 underline"
          >
            Back to marketplace
          </Link>
        </div>
      </div>
    );
  }

  const images = product.images ?? [];
  const inStock = product.stock > 0;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <SEO
        title={product.name}
        description={product.description?.slice(0, 160)}
        image={getImageUrl(product.images?.[0])}
        type="product"
      />

      <StructuredData data={createProductSchema(product)} />

      <StructuredData
        data={createBreadcrumbSchema([
          {
            name: "Home",
            path: "/",
          },
          {
            name: "Marketplace",
            path: "/shop",
          },
          {
            name: product.name,
            path: `/product/${product._id}`,
          },
        ])}
      />
      <div className="mx-auto max-w-6xl">
        {/* BACK NAVIGATION */}
        <Link
          to="/shop"
          className="mb-8 inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600 dark:text-gray-400"
        >
          <ArrowLeft size={18} />
          Back to marketplace
        </Link>

        {/* PRODUCT CONTENT */}
        <div className="grid gap-10 rounded-2xl bg-white p-6 dark:bg-gray-900 md:grid-cols-2 md:p-10">
          {/* IMAGE GALLERY */}
          <div>
            <div className="flex min-h-80 items-center justify-center rounded-xl bg-gray-50 p-8 dark:bg-gray-800">
              {images.length > 0 ? (
                <img
                  src={images[selectedImage]}
                  alt={product.name}
                  className="max-h-96 w-full object-contain"
                />
              ) : (
                <ShoppingBag size={60} className="text-gray-400" />
              )}
            </div>

            {images.length > 1 && (
              <div className="mt-4 flex gap-3 overflow-x-auto">
                {images.map((image, index) => (
                  <button
                    key={`${image}-${index}`}
                    onClick={() => setSelectedImage(index)}
                    className={`h-20 w-20 shrink-0 rounded-lg border-2 bg-gray-50 p-2 dark:bg-gray-800 ${
                      selectedImage === index
                        ? "border-blue-600"
                        : "border-transparent"
                    }`}
                  >
                    <img
                      src={image}
                      alt={`${product.name} ${index + 1}`}
                      className="h-full w-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* PRODUCT INFORMATION */}
          <div className="flex flex-col justify-center">
            <p className="mb-3 text-sm font-medium capitalize text-blue-600">
              {product.category}
            </p>

            <h1 className="text-2xl font-bold md:text-3xl">{product.name}</h1>

            {/* STOCK */}
            <div className="mt-4 flex items-center gap-2">
              <span
                className={`h-2 w-2 rounded-full ${
                  inStock ? "bg-green-500" : "bg-red-500"
                }`}
              />

              <span
                className={`text-sm font-medium ${
                  inStock ? "text-green-600" : "text-red-500"
                }`}
              >
                {inStock ? `${product.stock} units available` : "Out of stock"}
              </span>
            </div>

            {/* PRICE */}
            <p className="mt-6 text-3xl font-extrabold text-blue-600">
              {formatPrice(product.price)}
            </p>

            {/* DESCRIPTION */}
            <p className="mt-6 leading-7 text-gray-600 dark:text-gray-300">
              {product.description}
            </p>

            {/* SELLER */}
            <div className="mt-6 flex items-center gap-3 rounded-lg border border-gray-200 p-4 dark:border-gray-700">
              <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
                <Store size={24} />
              </div>

              <div className="flex-1">
                <p className="text-xs text-gray-500">Sold by</p>

                <p className="mt-1 font-semibold">
                  {product.shop?.name || "Marketplace seller"}
                </p>
              </div>

              {product.shop?.slug && (
                <Link
                  to={`/shops/${product.shop.slug}`}
                  className="text-sm font-semibold text-blue-600 hover:underline"
                >
                  Visit shop
                </Link>
              )}
            </div>

            {/* QUANTITY */}
            <div className="mt-6 flex items-center justify-between">
              <p className="font-semibold">Quantity</p>

              <div className="flex items-center gap-4 rounded-lg border border-gray-200 p-2 dark:border-gray-700">
                <button
                  disabled={quantity <= 1 || isUpdating}
                  onClick={() => setQuantity((prev) => Math.max(1, prev - 1))}
                  className="rounded-md p-2 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
                >
                  <Minus size={18} />
                </button>

                <span className="min-w-6 text-center font-semibold">
                  {quantity}
                </span>

                <button
                  disabled={quantity >= product.stock || isUpdating}
                  onClick={() =>
                    setQuantity((prev) => Math.min(product.stock, prev + 1))
                  }
                  className="rounded-md p-2 hover:bg-gray-100 disabled:opacity-40 dark:hover:bg-gray-800"
                >
                  <Plus size={18} />
                </button>
              </div>
            </div>

            {/* TOTAL */}
            <div className="mt-5 flex justify-between border-t border-gray-100 pt-5 dark:border-gray-800">
              <span className="text-gray-500">Total</span>

              <span className="text-xl font-bold">
                {formatPrice(product.price * quantity)}
              </span>
            </div>

            {/* CART ACTIONS */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <button
                disabled={!inStock || isUpdating}
                onClick={() => handleAddToCart(false)}
                className="flex items-center justify-center gap-2 rounded-xl border-2 border-blue-600 px-5 py-4 font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-blue-950"
              >
                {isUpdating ? (
                  <LoaderCircle size={20} className="animate-spin" />
                ) : (
                  <ShoppingCart size={20} />
                )}
                Add to cart
              </button>
              <WishlistButton
                productId={product._id}
                showLabel={true}
                className="rounded-xl border border-gray-200 px-5 py-4 dark:border-gray-700"
              />
              <button
                disabled={!inStock || isUpdating}
                onClick={() => handleAddToCart(true)}
                className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingBag size={20} />
                Buy now
              </button>
            </div>

            {/* SUCCESS MESSAGE */}
            {success && (
              <div className="mt-4 flex items-center gap-2 rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-400">
                <CheckCircle size={18} />

                <span>{success}</span>

                <Link to="/cart" className="ml-auto font-semibold underline">
                  View cart
                </Link>
              </div>
            )}

            {/* ERROR MESSAGE */}
            {cartError && (
              <p className="mt-4 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950">
                {cartError}
              </p>
            )}
          </div>
        </div>

        {/* DELIVERY INFORMATION */}
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-4 rounded-xl bg-white p-6 dark:bg-gray-900">
            <Truck size={26} className="shrink-0 text-blue-600" />

            <div>
              <h3 className="font-bold">Delivery information</h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                Delivery availability, fees and dates depend on the seller and
                your selected state.
              </p>

              {product.shop?.slug && (
                <Link
                  to={`/shops/${product.shop.slug}`}
                  className="mt-3 inline-block text-sm font-medium text-blue-600"
                >
                  View seller delivery locations
                </Link>
              )}
            </div>
          </div>

          <div className="flex items-start gap-4 rounded-xl bg-white p-6 dark:bg-gray-900">
            <ShieldCheck size={26} className="shrink-0 text-green-600" />

            <div>
              <h3 className="font-bold">Approved listing</h3>

              <p className="mt-2 text-sm leading-6 text-gray-500">
                This product listing has been approved for display on All
                Market.
              </p>
            </div>
          </div>
        </div>

        {/* REVIEWS */}
        <ProductReviews key={product._id} productId={product._id} />
      </div>
    </main>
  );
}

export default ProductDetails;
