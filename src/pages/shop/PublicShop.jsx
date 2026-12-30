import { useEffect, useState } from "react";
import { Link, useParams } from "react-router";
import { useSelector } from "react-redux";
import {
  ArrowLeft,
  ShoppingBag,
  Store,
  MapPin,
  Phone,
  Truck,
  Package,
  Search,
  ArrowRight,
  LayoutDashboard,
  AlertCircle,
} from "lucide-react";
import SEO from "../../components/seo/SEO";
import { getPublicShop } from "../../services/shopService";
import ThemeToggle from "../../components/ThemeToggle";
import Footer from "../Footer";

const API_ORIGIN = (import.meta.env.VITE_API_URL || "http://localhost:5000")
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

const getImageUrl = (image) => {
  if (!image) return "";

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  return `${API_ORIGIN}/${image.replace(/^\/+/, "")}`;
};

const formatPrice = (price) =>
  new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(Number(price) || 0);

function PublicShop() {
  const { slug } = useParams();

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const [shop, setShop] = useState(null);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("all");

  const dashboardPath =
    user?.role === "seller"
      ? "/seller"
      : user?.role === "super_admin"
        ? "/admin"
        : "/dashboard";

  // FETCH PUBLIC SHOP

  useEffect(() => {
    let active = true;

    const loadShop = async () => {
      try {
        setLoading(true);
        setError("");
        setShop(null);
        setProducts([]);
        setSearch("");
        setCategory("all");

        const data = await getPublicShop(slug);

        if (!active) return;

        if (!data?.shop) {
          setError("Shop not found.");
          return;
        }

        setShop(data.shop);
        setProducts(Array.isArray(data.products) ? data.products : []);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load this shop.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadShop();

    return () => {
      active = false;
    };
  }, [slug]);

  // PRODUCT FILTERING

  const categories = [
    ...new Set(products.map((product) => product.category).filter(Boolean)),
  ];

  const filteredProducts = products.filter((product) => {
    const query = search.trim().toLowerCase();

    const matchesSearch = [
      product.name,
      product.description,
      product.category,
    ].some((value) =>
      String(value || "")
        .toLowerCase()
        .includes(query),
    );

    const matchesCategory = category === "all" || product.category === category;

    return matchesSearch && matchesCategory;
  });

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 transition-colors dark:bg-gray-950 dark:text-gray-100">
      <SEO
        title={`Shop ${shop.name}`}
        description={
          shop.description?.slice(0, 160) ||
          `Explore products available from ${shop.name} on All Market.`
        }
      />
      {/* NAVIGATION */}

      <header className="sticky top-0 z-50 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <Link to="/" className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-600 p-2.5 text-white">
              <ShoppingBag size={23} />
            </div>

            <span className="text-xl font-extrabold tracking-tight">
              All <span className="text-blue-600">Market</span>
            </span>
          </Link>

          <nav className="flex items-center gap-3 sm:gap-5">
            <Link
              to="/shop"
              className="hidden text-sm font-medium text-gray-600 hover:text-blue-600 dark:text-gray-300 sm:block"
            >
              Marketplace
            </Link>

            {isAuthenticated ? (
              <Link
                to={dashboardPath}
                aria-label="Go to dashboard"
                className="flex items-center gap-2 rounded-lg px-2 py-2 text-sm font-medium hover:bg-gray-100 dark:hover:bg-gray-800"
              >
                <LayoutDashboard size={19} />
                <span className="hidden sm:inline">Dashboard</span>
              </Link>
            ) : (
              <Link
                to="/login"
                className="text-sm font-semibold text-blue-600 dark:text-blue-400"
              >
                Sign in
              </Link>
            )}

            <ThemeToggle />
          </nav>
        </div>
      </header>

      {/* LOADING STATE */}

      {loading ? (
        <div className="mx-auto max-w-7xl animate-pulse px-4 py-8 sm:px-6">
          <div className="h-64 rounded-3xl bg-gray-200 dark:bg-gray-800" />

          <div className="mb-6 mt-10 h-7 w-48 rounded bg-gray-200 dark:bg-gray-800" />

          <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <div
                key={index}
                className="h-72 rounded-2xl bg-gray-200 dark:bg-gray-800"
              />
            ))}
          </div>
        </div>
      ) : error || !shop ? (
        /* ERROR STATE */

        <section className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-5 text-center">
          <div className="rounded-full bg-red-100 p-5 text-red-600 dark:bg-red-950 dark:text-red-400">
            <AlertCircle size={36} />
          </div>

          <h2 className="mt-6 text-2xl font-bold">Unable to open shop</h2>

          <p className="mt-3 text-gray-500 dark:text-gray-400">
            {error || "This shop is currently unavailable."}
          </p>

          <Link
            to="/shop"
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
          >
            <ArrowLeft size={18} />
            Return to marketplace
          </Link>
        </section>
      ) : (
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
          {/* BACK NAVIGATION */}

          <Link
            to="/shop"
            className="mb-6 inline-flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 dark:text-gray-400"
          >
            <ArrowLeft size={17} />
            Back to marketplace
          </Link>

          {/* SHOP BANNER */}

          <section className="overflow-hidden rounded-3xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
            <div className="relative h-32 overflow-hidden bg-gradient-to-r from-slate-950 via-blue-900 to-blue-600 sm:h-44">
              <div className="absolute -right-16 -top-28 h-72 w-72 rounded-full border-[35px] border-white/10" />

              <div className="absolute -bottom-24 right-32 h-48 w-48 rounded-full bg-white/5" />
            </div>

            <div className="relative px-5 pb-7 sm:px-8">
              {/* SHOP AVATAR */}

              <div className="-mt-10 flex h-20 w-20 items-center justify-center rounded-2xl border-4 border-white bg-blue-100 text-blue-700 shadow-sm dark:border-gray-900 dark:bg-blue-950 dark:text-blue-400 sm:-mt-12 sm:h-24 sm:w-24">
                <Store size={38} />
              </div>

              <div className="mt-5 flex flex-wrap justify-between gap-6">
                <div className="max-w-2xl">
                  <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                    {shop.name}
                  </h1>

                  {shop.description && (
                    <p className="mt-3 break-words text-sm leading-7 text-gray-600 dark:text-gray-400">
                      {shop.description}
                    </p>
                  )}

                  <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3">
                    {shop.address && (
                      <div className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <MapPin size={18} className="shrink-0 text-blue-600" />
                        <span className="break-words">{shop.address}</span>
                      </div>
                    )}

                    {shop.phone && (
                      <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
                        <Phone size={17} className="text-blue-600" />
                        {shop.phone}
                      </div>
                    )}
                  </div>
                </div>

                {/* SHOP STATISTICS */}

                <div className="flex items-center gap-5 rounded-2xl border border-gray-200 bg-gray-50 p-5 dark:border-gray-800 dark:bg-gray-800/50">
                  <div className="min-w-20 text-center">
                    <Package
                      size={23}
                      className="mx-auto mb-2 text-blue-600 dark:text-blue-400"
                    />
                    <p className="text-2xl font-bold">{products.length}</p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Available products
                    </p>
                  </div>

                  <div className="h-14 w-px bg-gray-200 dark:bg-gray-700" />

                  <div className="min-w-20 text-center">
                    <Truck
                      size={23}
                      className="mx-auto mb-2 text-blue-600 dark:text-blue-400"
                    />
                    <p className="text-2xl font-bold">
                      {shop.deliveryLocations?.length || 0}
                    </p>
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Delivery states
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* DELIVERY LOCATIONS */}

          {shop.deliveryLocations?.length > 0 && (
            <section className="mt-7 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 sm:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Truck size={23} />
                </div>

                <div>
                  <h2 className="font-bold">Delivery information</h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Locations, delivery fees and available days.
                  </p>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {shop.deliveryLocations.map((location, index) => (
                  <div
                    key={location._id || index}
                    className="rounded-xl border border-gray-200 bg-gray-50 p-4 dark:border-gray-700 dark:bg-gray-800/50"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="flex min-w-0 items-center gap-2 text-sm font-semibold">
                        <MapPin size={17} className="shrink-0 text-blue-600" />
                        {location.state}
                      </span>

                      <span className="shrink-0 text-sm font-bold text-blue-600 dark:text-blue-400">
                        {location.fee === 0
                          ? "Free"
                          : formatPrice(location.fee)}
                      </span>
                    </div>

                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {location.deliveryDays?.map((day, dayIndex) => (
                        <span
                          key={`${day}-${dayIndex}`}
                          className="rounded-md bg-white px-2 py-1 text-[11px] font-medium text-gray-600 dark:bg-gray-700 dark:text-gray-300"
                        >
                          {day}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* PRODUCTS SECTION */}

          <section className="mt-10">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Shop products
                </h2>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {filteredProducts.length} of {products.length} products
                </p>
              </div>

              <div className="relative w-full sm:w-72">
                <Search
                  size={19}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                />

                <input
                  type="search"
                  aria-label="Search this shop"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search this shop..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                />
              </div>
            </div>

            {/* CATEGORY FILTER */}

            {categories.length > 0 && (
              <div className="mb-6 flex gap-2 overflow-x-auto pb-3">
                {["all", ...categories].map((item) => (
                  <button
                    key={item}
                    type="button"
                    aria-pressed={category === item}
                    onClick={() => setCategory(item)}
                    className={`shrink-0 rounded-lg border px-4 py-2 text-sm font-medium transition ${
                      category === item
                        ? "border-blue-600 bg-blue-600 text-white"
                        : "border-gray-200 bg-white text-gray-600 hover:border-blue-500 dark:border-gray-800 dark:bg-gray-900 dark:text-gray-300"
                    }`}
                  >
                    {item === "all" ? "All products" : item}
                  </button>
                ))}
              </div>
            )}

            {/* EMPTY STATE */}

            {filteredProducts.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-gray-300 bg-white px-5 py-16 text-center dark:border-gray-800 dark:bg-gray-900">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                  <Package size={30} />
                </div>

                <h3 className="mt-5 text-lg font-semibold">
                  {products.length === 0
                    ? "No products available yet"
                    : "No matching products"}
                </h3>

                <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                  {products.length === 0
                    ? "This shop currently has no available products."
                    : "Try another search or category."}
                </p>

                {products.length > 0 && (
                  <button
                    onClick={() => {
                      setSearch("");
                      setCategory("all");
                    }}
                    className="mt-5 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white"
                  >
                    Clear filters
                  </button>
                )}
              </div>
            ) : (
              /* PRODUCT GRID */

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
                {filteredProducts.map((product) => {
                  const image = getImageUrl(product.images?.[0]);

                  return (
                    <Link
                      key={product._id}
                      to={`/product/${product._id}`}
                      className="group flex h-full flex-col overflow-hidden rounded-2xl border border-gray-200 bg-white transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
                    >
                      {/* PRODUCT IMAGE */}

                      <div className="relative flex aspect-square items-center justify-center overflow-hidden bg-gray-50 p-4 dark:bg-gray-800">
                        {image ? (
                          <img
                            src={getImageUrl(product.images?.[0])}
                            alt={product.name}
                            loading="lazy"
                            className="h-full w-full object-contain transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <Package size={40} className="text-gray-400" />
                        )}
                      </div>

                      {/* PRODUCT INFORMATION */}

                      <div className="flex flex-1 flex-col p-3 sm:p-4">
                        <p className="truncate text-xs font-medium text-blue-600 dark:text-blue-400">
                          {product.category}
                        </p>

                        <h3 className="mt-2 line-clamp-2 text-sm font-semibold sm:text-base">
                          {product.name}
                        </h3>

                        <p className="mt-2 text-xs text-green-600 dark:text-green-400">
                          {product.stock > 0
                            ? `${product.stock} in stock`
                            : "Out of stock"}
                        </p>

                        <div className="mt-auto flex items-center justify-between gap-2 pt-5">
                          <p className="break-all text-sm font-bold sm:text-lg">
                            {formatPrice(product.price)}
                          </p>

                          <div className="shrink-0 rounded-lg bg-blue-50 p-2 text-blue-600 transition group-hover:bg-blue-600 group-hover:text-white dark:bg-blue-950 dark:text-blue-400 dark:group-hover:text-white">
                            <ArrowRight size={17} />
                          </div>
                        </div>
                      </div>
                    </Link>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      )}

      {/* FOOTER */}
      <Footer />
    </main>
  );
}

export default PublicShop;
