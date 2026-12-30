import { useMemo } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector, useDispatch } from "react-redux";
import {
  ArrowRight,
  ShoppingCart,
  ShoppingBag,
  Package,
  Store,
  Heart,
  Settings,
  LogOut,
} from "lucide-react";

import NotificationBell from "../features/notifications/NotificationBell";
import ProductCard from "../components/shop/ProductCard";
import ProductSkeleton from "../components/shop/ProductSkeleton";
import PaymentComingSoon from "../components/payment/PaymentComingSoon";
import ThemeToggle from "../components/ThemeToggle";
import useProducts from "../hooks/useProducts";
import { logout } from "../features/auth/authSlice";
import SEO from "../components/seo/SEO";

const quickLinks = [
  {
    name: "Marketplace",
    icon: Store,
    path: "/shop",
    color: "bg-blue-100 text-blue-600 dark:text-blue-400 dark:bg-blue-950",
  },
  {
    name: "My Cart",
    icon: ShoppingCart,
    path: "/cart",
    color: "bg-green-100 text-green-600 dark:bg-green-950",
  },
  {
    name: "My Orders",
    icon: Package,
    path: "/dashboard/orders",
    color: "bg-orange-100 text-orange-600 dark:bg-orange-950",
  },
  {
    name: "Wishlist",
    icon: Heart,
    path: "/dashboard/wishlist",
    color: "bg-pink-100 text-pink-600 dark:bg-pink-950",
  },
  {
    name: "Settings",
    icon: Settings,
    path: "/settings",
    color: "bg-purple-100 text-purple-600 dark:bg-purple-950",
  },
];

function BuyerDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);
  const { items } = useSelector((state) => state.cart);

  const { products, loading, error } = useProducts();

  const cartCount = items.reduce((total, item) => total + item.quantity, 0);

  const departments = useMemo(() => {
    const groups = new Map();

    for (const product of products) {
      const category = product.category || "Other";

      if (!groups.has(category)) {
        groups.set(category, []);
      }

      groups.get(category).push(product);
    }

    return Array.from(groups.entries());
  }, [products]);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 dark:bg-gray-950 dark:text-white">
      <SEO title="My Dashboard" noIndex />
      {/* HEADER */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/dashboard" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShoppingBag size={22} />
            </div>

            <span className="text-xl font-extrabold">
              All{" "}
              <span className="text-blue-600 dark:text-blue-400">Market</span>
            </span>
          </Link>

          <div className="flex items-center gap-3 sm:gap-5">
            <ThemeToggle />

            <NotificationBell />

            <Link to="/cart" className="relative p-2">
              <ShoppingCart size={22} />

              {cartCount > 0 && (
                <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-blue-600 px-1 text-xs font-bold text-white">
                  {cartCount > 99 ? "99+" : cartCount}
                </span>
              )}
            </Link>

            <Link
              to="/settings"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
              aria-label="Account settings"
            >
              {user?.name?.charAt(0)?.toUpperCase() || "U"}
            </Link>

            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              aria-label="Logout"
              className="rounded-lg p-2 text-slate-500 dark:text-slate-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-950"
            >
              <LogOut size={21} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* WELCOME SECTION */}
        <section className="mb-8">
          <p className="mb-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
            YOUR SHOPPING DASHBOARD
          </p>

          <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
            Welcome, {user?.name?.split(" ")[0] || "Shopper"}
          </h1>

          <p className="mt-2 text-slate-500 dark:text-slate-400">
            Discover something new today.
          </p>
        </section>

        {/* QUICK NAVIGATION */}
        <section className="mb-8 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {quickLinks.map(({ name, icon: Icon, path, color }) => (
            <Link
              key={name}
              to={path}
              className="group flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-blue-400 hover:shadow-md dark:border-gray-800 dark:bg-gray-900"
            >
              <div className={`rounded-xl p-3 ${color}`}>
                <Icon size={22} />
              </div>

              <div>
                <p className="text-sm font-semibold">{name}</p>

                {name === "My Cart" && (
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {cartCount} items
                  </p>
                )}
              </div>
            </Link>
          ))}
        </section>

        {/* PROMOTIONAL BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-linear-to-br from-blue-700 via-blue-600 to-emerald-600 p-7 text-white md:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10" />

          <div className="pointer-events-none absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-green-300/20 blur-2xl" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
              DISCOVER ALL MARKET
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
              Your next favourite product is right here.
            </h2>

            <p className="mt-4 leading-7 text-blue-100">
              Discover products from independent sellers across Nigeria, all in
              one marketplace.
            </p>

            <Link
              to="/shop"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              Start shopping
              <ArrowRight size={18} />
            </Link>
          </div>

          <ShoppingBag
            size={220}
            strokeWidth={1}
            className="pointer-events-none absolute right-16 top-1/2 hidden -translate-y-1/2 rotate-12 text-white/15 lg:block"
          />
        </section>

        {/* PAYMENT NOTICE — DISPLAYED ONLY ONCE */}
        <section className="mb-10">
          <PaymentComingSoon />
        </section>

        {/* PRODUCTS HEADER */}
        <section className="mb-7 flex items-center justify-between gap-3">
          <div>
            <h2 className="text-2xl font-extrabold">Explore products</h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Discover something worth shopping for.
            </p>
          </div>

          <Link
            to="/shop"
            className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400"
          >
            View marketplace
            <ArrowRight size={16} />
          </Link>
        </section>

        {/* LOADING STATE */}
        {loading ? (
          <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
            {Array.from({ length: 8 }, (_, index) => (
              <ProductSkeleton key={index} />
            ))}
          </div>
        ) : error ? (
          /* ERROR STATE */
          <div className="rounded-2xl border border-red-200 bg-red-50 px-5 py-12 text-center dark:border-red-900 dark:bg-red-950/30">
            <p className="font-semibold text-red-600">
              Unable to load products
            </p>

            <p className="mt-2 text-sm text-red-500">
              {typeof error === "string" ? error : "Something went wrong."}
            </p>

            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white"
            >
              Try again
            </button>
          </div>
        ) : products.length === 0 ? (
          /* EMPTY STATE */
          <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-gray-800 dark:bg-gray-900">
            <Package size={48} className="mx-auto text-slate-300" />

            <h3 className="mt-5 text-lg font-bold">No products available</h3>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              Check back later for new products.
            </p>

            <Link
              to="/shop"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400"
            >
              Visit marketplace
              <ArrowRight size={16} />
            </Link>
          </div>
        ) : (
          /* PRODUCT DEPARTMENTS */
          <div className="space-y-12">
            {departments.map(([category, categoryProducts]) => (
              <section key={category}>
                <div className="mb-5 flex items-center justify-between gap-3">
                  <div>
                    <h2 className="text-xl font-bold capitalize md:text-2xl">
                      {category}
                    </h2>
                  </div>

                  <Link
                    to={`/shop?category=${encodeURIComponent(category)}`}
                    className="flex shrink-0 items-center gap-1 text-sm font-semibold text-blue-600 dark:text-blue-400 transition hover:text-blue-700"
                  >
                    View all
                    <ArrowRight size={16} />
                  </Link>
                </div>

                <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
                  {categoryProducts.slice(0, 4).map((product) => (
                    <ProductCard key={product._id} product={product} />
                  ))}
                </div>
              </section>
            ))}
          </div>
        )}

        {/* FOOTER */}
        <footer className="mt-16 border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:text-slate-400 dark:border-gray-800">
          © {new Date().getFullYear()} All Market. All rights reserved.
        </footer>
      </div>
    </main>
  );
}

export default BuyerDashboard;
