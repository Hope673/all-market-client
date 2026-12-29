import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import {
  ShoppingBag,
  Package,
  PlusCircle,
  BarChart3,
  ArrowRight,
  Store,
  ClipboardList,
  Settings,
  LogOut,
  LayoutDashboard,
  ExternalLink,
} from "lucide-react";

import PaymentComingSoon from "../../components/payment/PaymentComingSoon";
import NotificationBell from "../../features/notifications/NotificationBell";
import ThemeToggle from "../../components/ThemeToggle";
import { logout } from "../../features/auth/authSlice";

const sellerLinks = [
  {
    title: "Manage Orders",
    description:
      "View customer orders, manage fulfilment and track deliveries.",
    icon: ClipboardList,
    path: "/seller/orders",
    color: "bg-blue-100 text-blue-600 dark:bg-blue-950 dark:text-blue-400",
  },
  {
    title: "My Products",
    description: "View, edit and manage your listed products.",
    icon: Package,
    path: "/seller/products",
    color: "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400",
  },
  {
    title: "Add Product",
    description: "Create a new product and submit it for approval.",
    icon: PlusCircle,
    path: "/seller/products/new",
    color:
      "bg-purple-100 text-purple-600 dark:bg-purple-950 dark:text-purple-400",
  },
  {
    title: "Business Analytics",
    description:
      "Track order activity, product performance and customer ratings.",
    icon: BarChart3,
    path: "/seller/analytics",
    color:
      "bg-orange-100 text-orange-600 dark:bg-orange-950 dark:text-orange-400",
  },
  {
    title: "Shop Settings",
    description: "Manage your shop information, delivery locations and fees.",
    icon: Store,
    path: "/seller/settings",
    color: "bg-cyan-100 text-cyan-600 dark:bg-cyan-950 dark:text-cyan-400",
  },
  {
    title: "Account Settings",
    description: "Manage your profile and account security.",
    icon: Settings,
    path: "/settings",
    color: "bg-pink-100 text-pink-600 dark:bg-pink-950 dark:text-pink-400",
  },
];

function SellerDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { user } = useSelector((state) => state.auth);

  const handleLogout = async () => {
    await dispatch(logout());
    navigate("/", { replace: true });
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-gray-950 dark:text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4">
          <Link to="/seller" className="flex items-center gap-2">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
              <ShoppingBag size={22} />
            </div>

            <div>
              <h1 className="text-lg font-extrabold sm:text-xl">
                All <span className="text-blue-600">Market</span>
              </h1>

              <p className="text-xs text-slate-500 dark:text-slate-400">
                Seller Centre
              </p>
            </div>
          </Link>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/shop"
              className="hidden items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-600 transition hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-gray-800 md:flex"
            >
              Marketplace
              <ExternalLink size={15} />
            </Link>

            {/* THEME TOGGLE */}
            <ThemeToggle />

            {/* NOTIFICATIONS */}
            <NotificationBell />

            {/* PROFILE */}
            <Link
              to="/settings"
              aria-label="Account settings"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
            >
              {user?.name?.charAt(0)?.toUpperCase() || "S"}
            </Link>

            {/* LOGOUT */}
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Logout"
              title="Logout"
              className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 dark:text-slate-400 dark:hover:bg-red-950"
            >
              <LogOut size={21} />
            </button>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-7xl px-4 py-8">
        {/* WELCOME SECTION */}
        <section className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
              <LayoutDashboard size={17} />
              SELLER DASHBOARD
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight md:text-4xl">
              Welcome, {user?.name?.split(" ")[0] || "Seller"}
            </h2>

            <p className="mt-2 text-slate-500 dark:text-slate-400">
              Manage your store and grow your business.
            </p>
          </div>

          <Link
            to="/seller/products/new"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <PlusCircle size={19} />
            Add Product
          </Link>
        </section>

        {/* BUSINESS BANNER */}
        <section className="relative mb-8 overflow-hidden rounded-2xl bg-linear-to-br from-blue-700 via-blue-600 to-emerald-600 p-7 text-white md:p-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-white/10" />

          <div className="pointer-events-none absolute -bottom-24 right-20 h-64 w-64 rounded-full bg-green-300/20 blur-2xl" />

          <div className="relative z-10 max-w-xl">
            <span className="inline-flex rounded-full bg-white/15 px-4 py-2 text-xs font-semibold">
              YOUR BUSINESS. YOUR MARKET.
            </span>

            <h2 className="mt-5 text-3xl font-extrabold leading-tight md:text-5xl">
              Build your store. Grow your business.
            </h2>

            <p className="mt-4 leading-7 text-blue-100">
              Manage your products, fulfil customer orders and reach more
              shoppers across Nigeria.
            </p>

            <Link
              to="/seller/analytics"
              className="mt-7 inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-blue-700 transition hover:bg-blue-50"
            >
              View business analytics
              <ArrowRight size={18} />
            </Link>
          </div>

          <Store
            size={220}
            strokeWidth={1}
            className="pointer-events-none absolute right-16 top-1/2 hidden -translate-y-1/2 rotate-12 text-white/15 lg:block"
          />
        </section>

        {/* QUICK ACTIONS */}
        <section className="mb-10">
          <div className="mb-6">
            <h2 className="text-2xl font-extrabold">Manage your business</h2>

            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Everything you need to run your store.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {sellerLinks.map(
              ({ title, description, icon: Icon, path, color }) => (
                <Link
                  key={path}
                  to={path}
                  className="group block rounded-2xl border border-slate-200 bg-white p-6 transition-all hover:-translate-y-1 hover:border-blue-400 hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 dark:hover:border-blue-600"
                >
                  <div className="flex items-center justify-between">
                    <div className={`rounded-xl p-3 ${color}`}>
                      <Icon size={25} />
                    </div>

                    <ArrowRight
                      size={20}
                      className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600"
                    />
                  </div>

                  <h3 className="mt-5 text-lg font-bold">{title}</h3>

                  <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
                    {description}
                  </p>
                </Link>
              ),
            )}
          </div>
        </section>

        {/* PAYMENT INFORMATION */}
        <section className="mb-10">
          <PaymentComingSoon />
        </section>

        {/* MARKETPLACE */}
        <section className="flex flex-wrap items-center justify-between gap-5 rounded-2xl border border-slate-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
          <div>
            <h2 className="text-lg font-bold">Explore All Market</h2>

            <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
              See how products are displayed to customers.
            </p>
          </div>

          <Link
            to="/shop"
            className="inline-flex items-center gap-2 rounded-lg border border-blue-600 px-5 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:text-blue-400 dark:hover:bg-blue-950"
          >
            Visit marketplace
            <ExternalLink size={16} />
          </Link>
        </section>

        {/* FOOTER */}
        <footer className="mt-16 border-t border-slate-200 py-6 text-center text-sm text-slate-500 dark:border-gray-800 dark:text-slate-400">
          © {new Date().getFullYear()} All Market. All rights reserved.
        </footer>
      </div>
    </main>
  );
}

export default SellerDashboard;
