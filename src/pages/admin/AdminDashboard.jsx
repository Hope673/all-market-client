import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../../features/auth/authSlice";
import ThemeToggle from "../../components/ThemeToggle";

import {
  Users,
  Store,
  Package,
  ShoppingBag,
  Wallet,
  AlertCircle,
  ArrowRight,
  ShieldCheck,
  LoaderCircle,
  RefreshCw,
  Star,
  LogOut,
  Settings,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
} from "recharts";

import { getAdminAnalytics } from "../../services/adminService";

import { formatPrice } from "../../utils/formatPrice";

import NotificationBell from "../../features/notifications/NotificationBell";

const managementLinks = [
  {
    title: "User management",
    description: "Manage buyers and sellers.",
    icon: Users,
    link: "/admin/users",
  },
  {
    title: "Product moderation",
    description: "Approve, reject and suspend products.",
    icon: Package,
    link: "/admin/products",
  },
  {
    title: "Order management",
    description: "Monitor marketplace orders and disputes.",
    icon: ShoppingBag,
    link: "/admin/orders",
  },
];

function StatCard({ title, value, icon: Icon, description }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between gap-3">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400">
          {title}
        </p>

        <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold">{value}</h2>

      <p className="mt-2 text-xs text-gray-500 dark:text-gray-400">
        {description}
      </p>
    </div>
  );
}

function AdminDashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const user = useSelector((state) => state.auth.user);
  const [signingOut, setSigningOut] = useState(false);
  const handleLogout = async () => {
    if (signingOut) return;
    setSigningOut(true);
    try {
      await dispatch(logout());
      navigate("/login", { replace: true });
    } finally {
      setSigningOut(false);
    }
  };
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    const loadAnalytics = async () => {
      console.log("1. Analytics fetching started");

      try {
        setLoading(true);
        setError("");

        const data = await getAdminAnalytics();

        if (active) {
          setAnalytics(data);
          console.log("4. Analytics state updated");
        }
      } catch (err) {
        console.error("5. Analytics failed:", err);

        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load dashboard.",
          );
        }
      } finally {
        console.log("6. Request finished");

        if (active) setLoading(false);
      }
    };

    loadAnalytics();

    return () => {
      console.log("7. Effect cleanup");
      active = false;
    };
  }, [refresh]);

  const {
    users = {},
    products = {},
    orders = {},
    totalShops,
    totalReviews,
    openDisputes,
    completedOrderValue,
    monthlyPerformance,
  } = analytics || {};
  const chartData = Array.isArray(monthlyPerformance) ? monthlyPerformance : [];
  const validAnalytics =
    analytics &&
    users &&
    products &&
    orders &&
    [
      users?.buyer,
      users?.seller,
      users?.active,
      users?.suspended,
      products?.total,
      products?.pending,
      orders?.total,
      orders?.completed,
      totalShops,
      totalReviews,
      openDisputes,
      completedOrderValue,
    ].every(Number.isFinite) &&
    Array.isArray(monthlyPerformance);

  const statistics = [
    {
      title: "Total buyers",
      value: users?.buyer,
      description: "Registered buyers",
      icon: Users,
    },
    {
      title: "Total sellers",
      value: users?.seller,
      description: `${totalShops} registered shops`,
      icon: Store,
    },
    {
      title: "Total products",
      value: products?.total,
      description: `${products?.pending} awaiting approval`,
      icon: Package,
    },
    {
      title: "Total orders",
      value: orders?.total,
      description: `${orders?.completed} completed`,
      icon: ShoppingBag,
    },
    {
      title: "Completed order value",
      value: formatPrice(completedOrderValue ?? 0),
      description: "Payments not independently verified",
      icon: Wallet,
    },
    {
      title: "Open disputes",
      value: openDisputes,
      description: "Require administrative attention",
      icon: AlertCircle,
    },
    {
      title: "Customer reviews",
      value: totalReviews,
      description: "Reviews from completed orders",
      icon: Star,
    },
    {
      title: "Suspended accounts",
      value: users?.suspended,
      description: `${users?.active} active accounts`,
      icon: ShieldCheck,
    },
  ];

  return (
    <main className="[--admin-tooltip-bg:#fff] [--admin-tooltip-text:#111827] dark:[--admin-tooltip-bg:#111827] dark:[--admin-tooltip-text:#f9fafb] min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-white">
      <nav className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3">
          <Link
            to="/admin"
            className="flex items-center gap-2 font-bold text-blue-600 dark:text-blue-400"
          >
            <ShieldCheck size={23} /> All Market Admin
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/shop"
              className="text-sm font-medium hover:text-blue-600"
            >
              Marketplace
            </Link>
            <ThemeToggle />
            <NotificationBell />
            <Link
              to="/settings"
              aria-label="Account settings"
              title="Account settings"
              className="flex items-center gap-2 rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
            >
              <Settings size={20} />
              <span className="hidden sm:inline text-sm">
                {user?.name || "Settings"}
              </span>
            </Link>
            <button
              type="button"
              disabled={signingOut}
              onClick={handleLogout}
              className="flex items-center gap-2 rounded-lg p-2 text-sm text-red-600 disabled:opacity-50 dark:text-red-400"
            >
              <LogOut size={19} /> Logout
            </button>
          </div>
        </div>
      </nav>
      <div className="px-4 py-8">
        <div className="mx-auto max-w-7xl">
          {/* HEADER */}
          <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="flex items-center gap-2 text-sm font-semibold text-blue-600">
                <ShieldCheck size={18} />
                Super Admin
              </p>

              <h1 className="mt-2 text-3xl font-bold">Platform Overview</h1>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Monitor and manage the All Market ecosystem.
              </p>
            </div>

            <div className="flex items-center gap-4">
              <button
                type="button"
                disabled={loading}
                onClick={() => setRefresh((prev) => prev + 1)}
                className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm dark:border-gray-800 dark:bg-gray-900"
              >
                <RefreshCw
                  size={17}
                  className={loading ? "animate-spin" : ""}
                />
                Refresh
              </button>
            </div>
          </header>

          {loading ? (
            <div
              role="status"
              className="flex items-center justify-center gap-3 py-20 text-gray-500 dark:text-gray-400"
            >
              <LoaderCircle size={28} className="animate-spin text-blue-600" />{" "}
              Loading analytics...
            </div>
          ) : error || !validAnalytics ? (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-6 text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
            >
              <AlertCircle size={26} />
              <p className="mt-3">
                {error ||
                  "Analytics response is incomplete. Please refresh or check the API."}
              </p>
            </div>
          ) : (
            <>
              {/* STATISTICS */}
              <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                {statistics.map((stat) => (
                  <StatCard key={stat.title} {...stat} />
                ))}
              </section>

              {/* CHARTS */}
              <section className="mt-8 grid gap-6 xl:grid-cols-2">
                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                  <h2 className="text-lg font-bold">User growth</h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    New registrations over the last six months
                  </p>

                  <div className="mt-6 h-72 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={chartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          strokeOpacity={0.2}
                        />

                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />

                        <YAxis
                          allowDecimals={false}
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />

                        <Tooltip
                          contentStyle={{
                            background: "var(--admin-tooltip-bg)",
                            color: "var(--admin-tooltip-text)",
                            border: "1px solid #64748b",
                            borderRadius: 8,
                          }}
                          labelStyle={{ color: "var(--admin-tooltip-text)" }}
                        />
                        <Legend />

                        <Area
                          type="monotone"
                          dataKey="buyers"
                          name="New buyers"
                          stroke="#2563eb"
                          fill="#2563eb"
                          fillOpacity={0.12}
                          strokeWidth={2}
                        />

                        <Area
                          type="monotone"
                          dataKey="sellers"
                          name="New sellers"
                          stroke="#16a34a"
                          fill="#16a34a"
                          fillOpacity={0.12}
                          strokeWidth={2}
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                  <h2 className="text-lg font-bold">Monthly order value</h2>

                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Completed orders including delivery fees
                  </p>

                  <div className="mt-6 h-72 min-w-0">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData}>
                        <CartesianGrid
                          strokeDasharray="3 3"
                          vertical={false}
                          strokeOpacity={0.2}
                        />

                        <XAxis
                          dataKey="month"
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                        />

                        <YAxis
                          axisLine={false}
                          tickLine={false}
                          tick={{ fill: "#94a3b8", fontSize: 12 }}
                          tickFormatter={(value) =>
                            value >= 1000 ? `₦${value / 1000}k` : `₦${value}`
                          }
                        />

                        <Tooltip
                          contentStyle={{
                            background: "var(--admin-tooltip-bg)",
                            color: "var(--admin-tooltip-text)",
                            border: "1px solid #64748b",
                            borderRadius: 8,
                          }}
                          labelStyle={{ color: "var(--admin-tooltip-text)" }}
                          formatter={(value) => [
                            formatPrice(value),
                            "Order value",
                          ]}
                        />

                        <Bar
                          dataKey="orderValue"
                          fill="#2563eb"
                          radius={[5, 5, 0, 0]}
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </section>
            </>
          )}
          {/* MANAGEMENT */}
          <section className="mt-8">
            <h2 className="mb-5 text-xl font-bold">Platform management</h2>

            <div className="grid gap-4 md:grid-cols-3">
              {managementLinks.map((item) => {
                const Icon = item.icon;

                return (
                  <Link
                    key={item.link}
                    to={item.link}
                    className="group rounded-xl border border-gray-200 bg-white p-6 transition hover:border-blue-600 dark:border-gray-800 dark:bg-gray-900"
                  >
                    <div className="flex items-center justify-between">
                      <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
                        <Icon size={26} />
                      </div>

                      <ArrowRight
                        size={20}
                        className="text-gray-400 transition group-hover:translate-x-1"
                      />
                    </div>

                    <h3 className="mt-5 font-bold">{item.title}</h3>

                    <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                      {item.description}
                    </p>
                  </Link>
                );
              })}
              <Link
                to="/admin/products?status=approved"
                className="rounded-lg border border-blue-600 px-4 py-3 text-sm font-semibold text-blue-600"
              >
                Manage Approved Products
              </Link>
            </div>
          </section>

          {!loading && !error && validAnalytics && (
            <>
              {/* ITEMS REQUIRING ATTENTION */}
              <section className="mt-8 rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
                <h2 className="text-lg font-bold">Requires attention</h2>

                <div className="mt-5 space-y-4">
                  {[
                    {
                      title: "Products awaiting approval",
                      count: products?.pending,
                      link: "/admin/products",
                    },
                    {
                      title: "Unresolved order disputes",
                      count: openDisputes,
                      link: "/admin/orders",
                    },
                    {
                      title: "Suspended user accounts",
                      count: users?.suspended,
                      link: "/admin/users",
                    },
                  ].map((item) => (
                    <Link
                      key={item.title}
                      to={item.link}
                      className="flex items-center gap-4 rounded-lg bg-gray-50 p-4 dark:bg-gray-800"
                    >
                      <span className="flex-1 text-sm font-medium">
                        {item.title}
                      </span>

                      <span className="font-bold text-blue-600">
                        {item.count}
                      </span>

                      <ArrowRight size={17} />
                    </Link>
                  ))}
                </div>
              </section>
            </>
          )}
        </div>
      </div>
    </main>
  );
}

export default AdminDashboard;
