import { useEffect, useState } from "react";
import { Link } from "react-router";

import {
  Wallet,
  ShoppingBag,
  Package,
  Star,
  ArrowLeft,
  ArrowRight,
  RefreshCw,
  LoaderCircle,
  TrendingUp,
  AlertCircle,
  BarChart3,
} from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { getSellerAnalytics } from "../../services/sellerAnalyticsService";

import { formatPrice } from "../../utils/formatPrice";
import { getImageUrl } from "../../utils/getImageUrl";

const statusColors = {
  placed: "#64748b",
  accepted: "#6366f1",
  processing: "#2563eb",
  out_for_delivery: "#f59e0b",
  awaiting_confirmation: "#06b6d4",
  completed: "#16a34a",
  rejected: "#ef4444",
  disputed: "#9333ea",
};

const formatStatus = (status) => status.replaceAll("_", " ");

function StatCard({ title, value, description, icon: Icon }) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-gray-500">{title}</p>

        <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
          <Icon size={22} />
        </div>
      </div>

      <h2 className="mt-4 text-2xl font-bold">{value}</h2>

      <p className="mt-2 text-xs text-gray-500">{description}</p>
    </div>
  );
}

function ChartTooltip({ active, payload, label, currency = false }) {
  if (!active || !payload?.length) return null;

  return (
    <div className="rounded-lg border border-gray-200 bg-white p-3 text-sm shadow-lg dark:border-gray-700 dark:bg-gray-900">
      <p className="mb-2 font-semibold">{label}</p>

      {payload.map((entry) => (
        <p key={entry.dataKey} className="text-gray-500">
          {entry.name}:{" "}
          <span className="font-semibold text-blue-600">
            {currency ? formatPrice(entry.value) : entry.value}
          </span>
        </p>
      ))}
    </div>
  );
}

function SellerAnalytics() {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [chartType, setChartType] = useState("value");

  useEffect(() => {
    let active = true;

    const loadAnalytics = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getSellerAnalytics();

        if (active) {
          setAnalytics(data);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Unable to load analytics.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadAnalytics();

    return () => {
      active = false;
    };
  }, [refresh]);

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 dark:bg-gray-950 dark:text-white">
        <div className="flex items-center gap-3">
          <LoaderCircle className="animate-spin text-blue-600" />
          Loading your business analytics...
        </div>
      </main>
    );
  }

  if (error || !analytics) {
    return (
      <main className="grid min-h-screen place-items-center bg-gray-50 px-4 dark:bg-gray-950 dark:text-white">
        <div className="text-center">
          <AlertCircle size={40} className="mx-auto text-red-500" />

          <p className="mt-4">{error || "No analytics available."}</p>

          <button
            onClick={() => setRefresh((prev) => prev + 1)}
            className="mt-5 rounded-lg bg-blue-600 px-5 py-3 text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  const {
    products,
    orders,
    completedOrderValue,
    averageRating,
    totalReviews,
    monthlyPerformance,
    bestSellingProducts,
    recentOrders,
  } = analytics;

  const orderBreakdown = Object.entries(orders)
    .filter(([status, count]) => status !== "total" && count > 0)
    .map(([status, count]) => ({
      name: formatStatus(status),
      value: count,
      color: statusColors[status] || "#64748b",
    }));

  const completionRate = orders.total
    ? Math.round((orders.completed / orders.total) * 100)
    : 0;

  const pendingOrders =
    orders.placed +
    orders.accepted +
    orders.processing +
    orders.out_for_delivery +
    orders.awaiting_confirmation;

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-7xl">
        {/* HEADER */}
        <Link
          to="/seller"
          className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <header className="my-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Business Analytics</h1>

            <p className="mt-2 text-sm text-gray-500">
              Understand your sales, products and customer activity.
            </p>
          </div>

          <button
            onClick={() => setRefresh((prev) => prev + 1)}
            className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm font-medium dark:border-gray-800 dark:bg-gray-900"
          >
            <RefreshCw size={17} />
            Refresh
          </button>
        </header>

        {/* STATISTICS */}
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Completed order value"
            value={formatPrice(completedOrderValue)}
            description="Includes delivery fees"
            icon={Wallet}
          />

          <StatCard
            title="Total orders"
            value={orders.total}
            description={`${orders.completed} completed orders`}
            icon={ShoppingBag}
          />

          <StatCard
            title="Approved products"
            value={products.approved}
            description={`${products.total} total products`}
            icon={Package}
          />

          <StatCard
            title="Customer rating"
            value={
              totalReviews ? `${averageRating.toFixed(1)} / 5` : "Not rated"
            }
            description={`${totalReviews} verified reviews`}
            icon={Star}
          />
        </section>

        {/* PAYMENT NOTICE */}
        <div className="mt-5 rounded-lg border border-blue-100 bg-blue-50 p-4 text-xs leading-6 text-blue-700 dark:border-blue-900 dark:bg-blue-950/30 dark:text-blue-400">
          Completed order value represents delivered and confirmed orders.
          Physical payments are not independently verified by All Market.
        </div>

        {/* PERFORMANCE CHARTS */}
        <section className="mt-8 grid gap-6 xl:grid-cols-3">
          {/* MONTHLY PERFORMANCE */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900 xl:col-span-2">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <TrendingUp size={21} className="text-blue-600" />
                  Monthly performance
                </h2>

                <p className="mt-1 text-xs text-gray-500">
                  Last six calendar months
                </p>
              </div>

              <select
                value={chartType}
                onChange={(e) => setChartType(e.target.value)}
                className="rounded-lg border border-gray-200 bg-transparent px-3 py-2 text-sm dark:border-gray-700 dark:bg-gray-900"
              >
                <option value="value">Order value</option>
                <option value="orders">Completed orders</option>
              </select>
            </div>

            <div className="mt-8 h-72 min-w-0">
              <ResponsiveContainer width="100%" height="100%">
                {chartType === "value" ? (
                  <AreaChart data={monthlyPerformance}>
                    <defs>
                      <linearGradient
                        id="orderValueGradient"
                        x1="0"
                        y1="0"
                        x2="0"
                        y2="1"
                      >
                        <stop
                          offset="0%"
                          stopColor="#2563eb"
                          stopOpacity={0.3}
                        />

                        <stop
                          offset="100%"
                          stopColor="#2563eb"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#94a3b8"
                      strokeOpacity={0.2}
                    />

                    <XAxis
                      dataKey="month"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12 }}
                    />

                    <YAxis
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 11 }}
                      tickFormatter={(value) =>
                        value >= 1000 ? `₦${value / 1000}k` : `₦${value}`
                      }
                    />

                    <Tooltip content={<ChartTooltip currency />} />

                    <Area
                      type="monotone"
                      dataKey="orderValue"
                      name="Order value"
                      stroke="#2563eb"
                      strokeWidth={3}
                      fill="url(#orderValueGradient)"
                    />
                  </AreaChart>
                ) : (
                  <BarChart data={monthlyPerformance}>
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      strokeOpacity={0.2}
                    />

                    <XAxis dataKey="month" axisLine={false} tickLine={false} />

                    <YAxis
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                    />

                    <Tooltip content={<ChartTooltip />} />

                    <Bar
                      dataKey="orders"
                      name="Completed orders"
                      fill="#2563eb"
                      radius={[5, 5, 0, 0]}
                    />
                  </BarChart>
                )}
              </ResponsiveContainer>
            </div>
          </div>

          {/* ORDER DISTRIBUTION */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="text-lg font-bold">Order distribution</h2>

            {orderBreakdown.length ? (
              <>
                <div className="relative h-52">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={orderBreakdown}
                        dataKey="value"
                        nameKey="name"
                        innerRadius={60}
                        outerRadius={85}
                        paddingAngle={3}
                        stroke="none"
                      >
                        {orderBreakdown.map((item) => (
                          <Cell key={item.name} fill={item.color} />
                        ))}
                      </Pie>

                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>

                  <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                    <span className="text-3xl font-bold">{orders.total}</span>

                    <span className="text-xs text-gray-500">Total orders</span>
                  </div>
                </div>

                <div className="space-y-3">
                  {orderBreakdown.map((item) => (
                    <div
                      key={item.name}
                      className="flex items-center gap-2 text-sm"
                    >
                      <span
                        className="h-3 w-3 rounded-full"
                        style={{ backgroundColor: item.color }}
                      />

                      <span className="flex-1 capitalize text-gray-500">
                        {item.name}
                      </span>

                      <span className="font-semibold">{item.value}</span>
                    </div>
                  ))}
                </div>
              </>
            ) : (
              <p className="py-20 text-center text-sm text-gray-500">
                No orders yet.
              </p>
            )}
          </div>
        </section>

        {/* ADDITIONAL METRICS */}
        <section className="mt-6 grid gap-4 sm:grid-cols-3">
          {[
            {
              title: "Order completion rate",
              value: `${completionRate}%`,
            },
            {
              title: "Pending orders",
              value: pendingOrders,
            },
            {
              title: "Disputed orders",
              value: orders.disputed,
            },
          ].map((item) => (
            <div
              key={item.title}
              className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900"
            >
              <p className="text-sm text-gray-500">{item.title}</p>

              <h3 className="mt-3 text-2xl font-bold">{item.value}</h3>
            </div>
          ))}
        </section>

        {/* PRODUCTS AND RECENT ORDERS */}
        <section className="mt-8 grid gap-6 xl:grid-cols-2">
          {/* BEST SELLING PRODUCTS */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <BarChart3 size={21} className="text-blue-600" />
              Best-selling products
            </h2>

            {!bestSellingProducts.length ? (
              <p className="py-12 text-center text-sm text-gray-500">
                Completed product sales will appear here.
              </p>
            ) : (
              <div className="mt-5 divide-y divide-gray-100 dark:divide-gray-800">
                {bestSellingProducts.map((product, index) => (
                  <div
                    key={product._id}
                    className="flex items-center gap-3 py-4"
                  >
                    <span className="text-sm font-semibold text-gray-400">
                      #{index + 1}
                    </span>

                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-lg bg-gray-100 dark:bg-gray-800">
                      {product.image ? (
                        <img
                          src={getImageUrl(product.images?.[0])}
                          alt={product.name}
                          className="h-full w-full rounded-lg object-contain"
                        />
                      ) : (
                        <Package size={20} />
                      )}
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {product.name}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        {product.unitsSold} units sold
                      </p>
                    </div>

                    <span className="text-sm font-bold">
                      {formatPrice(product.salesValue)}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* RECENT ORDERS */}
          <div className="rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-lg font-bold">Recent orders</h2>

              <Link
                to="/seller/orders"
                className="flex items-center gap-1 text-xs font-semibold text-blue-600"
              >
                View all
                <ArrowRight size={15} />
              </Link>
            </div>

            {!recentOrders.length ? (
              <p className="py-12 text-center text-sm text-gray-500">
                You haven't received any orders yet.
              </p>
            ) : (
              <div className="mt-5 divide-y divide-gray-100 dark:divide-gray-800">
                {recentOrders.map((order) => (
                  <div key={order._id} className="flex items-center gap-3 py-4">
                    <div className="rounded-lg bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
                      <ShoppingBag size={20} />
                    </div>

                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-semibold">
                        {order.buyer?.name || "Customer"}
                      </p>

                      <p className="mt-1 text-xs text-gray-500">
                        #{order._id.slice(-8).toUpperCase()}
                      </p>

                      <p className="mt-1 text-xs text-gray-400">
                        {new Date(order.createdAt).toLocaleDateString("en-NG")}
                      </p>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold">
                        {formatPrice(order.total)}
                      </p>

                      <span
                        className="mt-1 inline-block text-xs font-medium capitalize"
                        style={{
                          color: statusColors[order.status] || "#64748b",
                        }}
                      >
                        {formatStatus(order.status)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>

        {/* PRODUCT STATUS */}
        <section className="mt-8 rounded-xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold">Product overview</h2>

            <Link
              to="/seller/products"
              className="text-sm font-medium text-blue-600"
            >
              Manage products
            </Link>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
            {[
              {
                label: "Approved",
                value: products.approved,
                color: "text-green-600",
              },
              {
                label: "Pending approval",
                value: products.pending,
                color: "text-amber-500",
              },
              {
                label: "Rejected",
                value: products.rejected,
                color: "text-red-500",
              },
              {
                label: "Suspended",
                value: products.suspended,
                color: "text-purple-600",
              },
            ].map((item) => (
              <div
                key={item.label}
                className="rounded-lg bg-gray-50 p-5 dark:bg-gray-800"
              >
                <p className="text-sm text-gray-500">{item.label}</p>

                <p className={`mt-3 text-3xl font-bold ${item.color}`}>
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

export default SellerAnalytics;
