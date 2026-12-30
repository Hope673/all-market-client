import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useSelector } from "react-redux";
import ThemeToggle from "../components/ThemeToggle";
import { getProductCategories } from "../services/productService";
import { motion, useReducedMotion } from "framer-motion";
import Footer from "./Footer";
import SEO from "../components/seo/SEO";
import StructuredData from "../components/seo/StructuredData";
import { organizationSchema, websiteSchema } from "../utils/structuredData";
import {
  ArrowRight,
  ShoppingBag,
  Store,
  Package,
  Truck,
  ShieldCheck,
  TrendingUp,
  CheckCircle2,
  Globe,
  Plus,
  Users,
  Smartphone,
  Shirt,
  Laptop,
  Footprints,
  Home,
  Utensils,
  Sparkles,
  Apple,
  Dumbbell,
  BookOpen,
  Gamepad2,
  Baby,
  Car,
  Armchair,
  Wrench,
  Briefcase,
  Tag,
} from "lucide-react";

// Animation variants
const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: "easeOut" },
  },
};

const stagger = {
  hidden: {},
  visible: {
    transition: { staggerChildren: 0.1 },
  },
};

// Category presentation (names come from the backend catalog)
const categoryMeta = {
  electronics: {
    icon: Smartphone,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
  },
  "phones & tablets": {
    icon: Smartphone,
    color:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300",
  },
  "computers & accessories": {
    icon: Laptop,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
  },
  fashion: {
    icon: Shirt,
    color: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-300",
  },
  "shoes & accessories": {
    icon: Footprints,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
  },
  "home & living": {
    icon: Home,
    color: "bg-teal-50 text-teal-600 dark:bg-teal-950 dark:text-teal-300",
  },
  "kitchen & dining": {
    icon: Utensils,
    color:
      "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300",
  },
  "beauty & personal care": {
    icon: Sparkles,
    color: "bg-pink-50 text-pink-600 dark:bg-pink-950 dark:text-pink-300",
  },
  "food & groceries": {
    icon: Apple,
    color: "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-300",
  },
  "sports & outdoors": {
    icon: Dumbbell,
    color:
      "bg-orange-50 text-orange-600 dark:bg-orange-950 dark:text-orange-300",
  },
  "books & stationery": {
    icon: BookOpen,
    color:
      "bg-violet-50 text-violet-600 dark:bg-violet-950 dark:text-violet-300",
  },
  "toys & games": {
    icon: Gamepad2,
    color:
      "bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-300",
  },
  "baby products": {
    icon: Baby,
    color: "bg-pink-50 text-pink-600 dark:bg-pink-950 dark:text-pink-300",
  },
  "automotive accessories": {
    icon: Car,
    color: "bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-300",
  },
  furniture: {
    icon: Armchair,
    color: "bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-300",
  },
  "tools & hardware": {
    icon: Wrench,
    color: "bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300",
  },
  "office supplies": {
    icon: Briefcase,
    color:
      "bg-indigo-50 text-indigo-600 dark:bg-indigo-950 dark:text-indigo-300",
  },
  other: {
    icon: Tag,
    color: "bg-slate-50 text-slate-600 dark:bg-slate-950 dark:text-slate-300",
  },
};

const features = [
  {
    icon: Store,
    title: "Your own online shop",
    description:
      "Create your store, showcase your products and build your business online.",
  },
  {
    icon: Globe,
    title: "Reach more customers",
    description:
      "Get discovered by shoppers exploring products from different sellers.",
  },
  {
    icon: Truck,
    title: "Flexible delivery",
    description:
      "Manage your orders and arrange deliveries directly with your customers.",
  },
  {
    icon: ShieldCheck,
    title: "Easy management",
    description:
      "Manage products, orders and your store activities from one dashboard.",
  },
];

const steps = [
  {
    number: "01",
    icon: Users,
    title: "Create an account",
    description: "Join All Market and set up your account in just a few steps.",
  },
  {
    number: "02",
    icon: Package,
    title: "Build your shop",
    description: "Add your products, upload images and set your prices.",
  },
  {
    number: "03",
    icon: TrendingUp,
    title: "Start selling",
    description: "Make your products discoverable and start receiving orders.",
  },
];

function Landing() {
  const { user, isAuthenticated } = useSelector((state) => state.auth);
  const reduceMotion = useReducedMotion();
  const dashboardPath =
    user?.role === "seller"
      ? "/seller"
      : user?.role === "super_admin"
        ? "/admin"
        : "/dashboard";
  const primaryPath = isAuthenticated ? dashboardPath : "/register";
  const primaryLabel = isAuthenticated ? "Dashboard" : "Get Started";
  const previewPath = !isAuthenticated
    ? "/register"
    : user?.role === "seller"
      ? "/seller/products/new"
      : user?.role === "buyer"
        ? "/shop"
        : dashboardPath;
  const previewLabel =
    !isAuthenticated || user?.role === "seller"
      ? "Add New Product"
      : user?.role === "buyer"
        ? "Browse Marketplace"
        : "Go to Dashboard";
  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  const [categoryError, setCategoryError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchCategories() {
      setLoadingCategories(true);
      setCategoryError("");
      try {
        const data = await getProductCategories();
        if (!Array.isArray(data?.categories)) {
          throw new Error("Invalid categories response");
        }
        if (isMounted) setCategories(data.categories);
      } catch {
        if (isMounted) {
          setCategories([]);
          setCategoryError("Unable to load categories.");
        }
      } finally {
        if (isMounted) {
          setLoadingCategories(false);
        }
      }
    }

    fetchCategories();

    return () => {
      isMounted = false;
    };
  }, [retry]);

  const visibleCategories = categories
    .filter(
      (item) =>
        typeof item?.name === "string" &&
        item.name.trim() &&
        Number.isFinite(Number(item.count)) &&
        Number(item.count) > 0,
    )
    .sort(
      (a, b) =>
        Number(b.count) - Number(a.count) || a.name.localeCompare(b.name),
    )
    .slice(0, 8);

  return (
    <main className="min-h-screen overflow-x-clip bg-white text-slate-900 transition-colors dark:bg-gray-950 dark:text-slate-100">
      <SEO
        title="Buy and Sell Online in Nigeria"
        description="All Market connects independent sellers and buyers across Nigeria. Discover products, create your online store and shop conveniently."
      />

      <StructuredData data={organizationSchema} />
      <StructuredData data={websiteSchema} />
      {/* NAVBAR */}
      <nav className="sticky top-0 z-50 border-b border-slate-100 bg-white/95 backdrop-blur-xl dark:border-gray-800 dark:bg-gray-950/95">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-5 lg:px-8">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-600 text-white sm:h-10 sm:w-10">
              <ShoppingBag size={21} />
            </div>
            <span className="text-lg font-extrabold tracking-tight sm:text-xl">
              All{" "}
              <span className="text-blue-600 dark:text-blue-400">Market</span>
            </span>
          </Link>

          <div className="hidden items-center gap-7 text-sm font-medium text-slate-600 lg:flex dark:text-slate-300">
            <a
              href="#home"
              className="transition hover:text-blue-600 motion-reduce:transition-none dark:hover:text-blue-300"
            >
              Home
            </a>
            <a
              href="#features"
              className="transition hover:text-blue-600 motion-reduce:transition-none dark:hover:text-blue-300"
            >
              Features
            </a>
            <a
              href="#how-it-works"
              className="transition hover:text-blue-600 motion-reduce:transition-none dark:hover:text-blue-300"
            >
              How it works
            </a>
            <Link
              to="/shop"
              className="transition hover:text-blue-600 motion-reduce:transition-none dark:hover:text-blue-300"
            >
              Marketplace
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            {!isAuthenticated && (
              <Link
                to="/login"
                className="px-2 py-2 text-sm font-semibold text-slate-700 transition hover:text-blue-600 sm:px-3 dark:text-slate-300 motion-reduce:transition-none dark:hover:text-blue-300"
              >
                Login
              </Link>
            )}

            <Link
              to={primaryPath}
              className="whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2.5 text-sm font-semibold text-white shadow-md shadow-blue-200 transition hover:bg-blue-700 sm:px-5 sm:py-3 dark:shadow-blue-950/40 motion-reduce:transition-none"
            >
              {primaryLabel}
            </Link>
          </div>
        </div>
      </nav>

      {/* HERO */}
      <section
        id="home"
        className="scroll-mt-24 relative bg-linear-to-br from-blue-50 via-white to-green-50 dark:from-gray-950 dark:via-slate-950 dark:to-emerald-950/40"
      >
        <div className="pointer-events-none absolute -right-32 top-10 h-96 w-96 rounded-full bg-green-200/30 blur-3xl dark:bg-emerald-500/10" />
        <div className="pointer-events-none absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl dark:bg-blue-500/10" />

        <div className="relative mx-auto grid max-w-7xl items-center gap-16 px-5 py-20 lg:grid-cols-2 lg:px-8 lg:py-28">
          <motion.div
            variants={stagger}
            initial={reduceMotion ? false : "hidden"}
            animate="visible"
          >
            <motion.div
              variants={fadeUp}
              className="mb-7 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-medium text-blue-700 shadow-sm dark:border-blue-900 dark:bg-gray-900 dark:text-blue-300"
            >
              <span className="h-2 w-2 rounded-full bg-green-500" />
              One marketplace. Endless opportunities.
            </motion.div>

            <motion.h1
              variants={fadeUp}
              className="max-w-xl text-4xl font-extrabold leading-[1.15] tracking-tight sm:text-5xl lg:text-6xl"
            >
              Shop Smarter.
              <span className="block text-blue-600 dark:text-blue-400">
                Sell Your Way.
              </span>
              <span className="block">One Marketplace.</span>
            </motion.h1>

            <motion.p
              variants={fadeUp}
              className="mt-7 max-w-lg text-base leading-8 text-slate-600 sm:text-lg dark:text-slate-300"
            >
              Discover products from independent sellers, choose convenient
              delivery dates or build your own online shop. All Market brings
              shoppers and sellers together in one place.
            </motion.p>

            <motion.div variants={fadeUp} className="mt-9 flex flex-wrap gap-4">
              <Link
                to={primaryPath}
                className="group inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-4 font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-1 hover:bg-blue-700 dark:shadow-blue-950/40 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
              >
                {primaryLabel}
                <ArrowRight
                  size={19}
                  className="transition group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
                />
              </Link>

              <Link
                to="/shop"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-7 py-4 font-semibold text-slate-700 transition hover:border-blue-300 hover:text-blue-600 dark:border-gray-800 dark:bg-gray-900 dark:text-slate-300 motion-reduce:transition-none dark:hover:border-blue-600 dark:hover:text-blue-300"
              >
                Explore Marketplace
              </Link>
            </motion.div>

            <motion.div
              variants={fadeUp}
              className="mt-9 flex flex-wrap gap-x-6 gap-y-3 text-sm text-slate-500 dark:text-slate-400"
            >
              <span className="flex items-center gap-2">
                <CheckCircle2
                  size={17}
                  className="text-green-600 dark:text-green-400"
                />
                Discover independent sellers
              </span>
              <span className="flex items-center gap-2">
                <CheckCircle2
                  size={17}
                  className="text-green-600 dark:text-green-400"
                />
                Easy shop creation
              </span>
            </motion.div>
          </motion.div>

          {/* SELLER DASHBOARD VISUAL */}
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, x: 45 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.9, ease: "easeOut" }}
            className="relative mx-auto w-full max-w-xl"
          >
            <div className="absolute -right-10 -top-10 h-52 w-52 rounded-full bg-green-200/50 blur-3xl dark:bg-emerald-500/10" />
            <div className="absolute -bottom-10 -left-10 h-52 w-52 rounded-full bg-blue-200/60 blur-3xl dark:bg-blue-500/10" />

            <motion.div
              animate={reduceMotion ? { y: 0 } : { y: [0, -8, 0] }}
              transition={{
                duration: 5,
                repeat: reduceMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              className="relative rounded-2xl border border-slate-200 bg-white p-4 shadow-2xl shadow-blue-900/10 sm:p-6 dark:border-gray-800 dark:bg-gray-900 dark:shadow-black/40"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-5 dark:border-gray-800">
                <div>
                  <p className="font-bold">Seller Dashboard</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    Illustrative dashboard preview
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-blue-100 font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300">
                  S
                </div>
              </div>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-blue-50 p-4 dark:bg-blue-950">
                  <Package
                    className="text-blue-600 dark:text-blue-400"
                    size={22}
                  />
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Total Products
                  </p>
                  <p className="mt-1 text-2xl font-bold">128</p>
                </div>

                <div className="rounded-xl bg-green-50 p-4 dark:bg-green-950">
                  <ShoppingBag
                    className="text-green-600 dark:text-green-400"
                    size={22}
                  />
                  <p className="mt-4 text-xs text-slate-500 dark:text-slate-400">
                    Total Orders
                  </p>
                  <p className="mt-1 text-2xl font-bold">64</p>
                </div>
              </div>

              <div className="mt-5 rounded-xl border border-slate-100 p-4 dark:border-gray-800">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold">Your Products</p>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    View all
                  </span>
                </div>

                <div className="mt-4 space-y-4">
                  {[
                    {
                      name: "Wireless Headphones",
                      price: "₦25,000",
                      icon: "🎧",
                      color: "bg-blue-100 dark:bg-blue-950",
                    },
                    {
                      name: "Smart Watch",
                      price: "₦18,500",
                      icon: "⌚",
                      color: "bg-green-100 dark:bg-green-950",
                    },
                    {
                      name: "Casual Sneakers",
                      price: "₦32,000",
                      icon: "👟",
                      color: "bg-orange-100 dark:bg-orange-950",
                    },
                  ].map((product) => (
                    <div
                      key={product.name}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`flex h-11 w-11 items-center justify-center rounded-lg ${product.color}`}
                        >
                          <span className="text-xl">{product.icon}</span>
                        </div>

                        <div>
                          <p className="text-xs font-semibold">
                            {product.name}
                          </p>
                          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                            {product.price}
                          </p>
                        </div>
                      </div>

                      <span className="rounded-full bg-green-50 px-2 py-1 text-[10px] font-semibold text-green-700 dark:bg-green-950 dark:text-green-300">
                        Active
                      </span>
                    </div>
                  ))}
                </div>

                <Link
                  to={previewPath}
                  className="mt-5 flex items-center justify-center gap-2 rounded-lg border border-dashed border-blue-300 py-3 text-sm font-semibold text-blue-600 transition hover:bg-blue-50 dark:border-blue-800 dark:text-blue-400 motion-reduce:transition-none dark:hover:bg-blue-950"
                >
                  <Plus size={17} />
                  {previewLabel}
                </Link>
              </div>
            </motion.div>

            {/* FLOATING NOTIFICATION */}
            <motion.div
              animate={reduceMotion ? { y: 0 } : { y: [0, 8, 0] }}
              transition={{
                duration: 4,
                repeat: reduceMotion ? 0 : Infinity,
                ease: "easeInOut",
              }}
              className="absolute -left-5 top-28 hidden items-center gap-3 rounded-xl border border-slate-100 bg-white p-3 shadow-xl sm:flex dark:border-gray-800 dark:bg-gray-900"
            >
              <div className="rounded-lg bg-green-100 p-2 text-green-600 dark:bg-green-950 dark:text-green-400">
                <TrendingUp size={21} />
              </div>
              <div>
                <p className="text-xs font-bold">Example shop activity</p>
                <p className="text-[10px] text-slate-500 dark:text-slate-400">
                  Manage everything in one place.
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* TRUST STRIP */}
      <section className="border-y border-slate-100 bg-white px-5 py-8 dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-12 gap-y-5 text-sm font-medium text-slate-500 dark:text-slate-400">
          <span className="flex items-center gap-2">
            <Store size={19} className="text-blue-600 dark:text-blue-400" />
            Your own storefront
          </span>
          <span className="flex items-center gap-2">
            <ShoppingBag
              size={19}
              className="text-green-600 dark:text-green-400"
            />
            Multiple sellers
          </span>
          <span className="flex items-center gap-2">
            <Truck size={19} className="text-blue-600 dark:text-blue-400" />
            Flexible delivery
          </span>
          <span className="flex items-center gap-2">
            <ShieldCheck
              size={19}
              className="text-green-600 dark:text-green-400"
            />
            Easy management
          </span>
        </div>
      </section>

      {/* BROWSE CATEGORIES */}
      <section className="bg-slate-50/70 px-5 py-20 lg:px-8 dark:bg-gray-900/50">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5 }}
            className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end"
          >
            <div>
              <p className="text-sm font-bold tracking-widest text-blue-600 dark:text-blue-400">
                FOR SHOPPERS
              </p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight sm:text-3xl">
                Explore popular categories
              </h2>
            </div>

            <Link
              to="/shop"
              className="group inline-flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-700 dark:text-blue-400 dark:hover:text-blue-300"
            >
              Browse all products
              <ArrowRight
                size={16}
                className="transition group-hover:translate-x-1 motion-reduce:transition-none motion-reduce:group-hover:translate-x-0"
              />
            </Link>
          </motion.div>

          {loadingCategories ? (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {[1, 2, 3, 4].map((skeleton) => (
                <div
                  key={skeleton}
                  className="h-36 animate-pulse rounded-2xl border border-slate-100 bg-white p-6 motion-reduce:animate-none dark:border-gray-800 dark:bg-gray-900"
                />
              ))}
            </div>
          ) : categoryError ? (
            <div className="mt-10 text-center text-sm text-slate-600 dark:text-slate-300">
              <p role="alert">{categoryError}</p>
              <button
                type="button"
                onClick={() => setRetry((n) => n + 1)}
                className="mt-3 font-semibold text-blue-600 dark:text-blue-400"
              >
                Try again
              </button>
            </div>
          ) : visibleCategories.length === 0 ? (
            <p className="mt-10 text-center text-sm text-slate-500 dark:text-slate-400">
              Available product categories will appear here once products are
              approved and in stock.
            </p>
          ) : (
            <div className="mt-10 grid grid-cols-2 gap-4 sm:grid-cols-4">
              {visibleCategories.map(({ name: catName, count }) => {
                const key = catName.trim().toLowerCase();
                const meta = Object.hasOwn(categoryMeta, key)
                  ? categoryMeta[key]
                  : {
                      icon: Tag,
                      color:
                        "bg-slate-100 text-slate-700 dark:bg-gray-800 dark:text-slate-300",
                    };
                const Icon = meta.icon;

                return (
                  <motion.div
                    key={catName}
                    initial={reduceMotion ? false : { opacity: 0, y: 20 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, amount: "some" }}
                    whileHover={reduceMotion ? undefined : { y: -5 }}
                    transition={{ duration: 0.4 }}
                  >
                    <Link
                      to={`/shop?category=${encodeURIComponent(catName)}`}
                      className="flex h-full flex-col items-center rounded-2xl border border-slate-100 bg-white p-6 text-center shadow-sm transition hover:border-blue-200 hover:shadow-md dark:border-gray-800 dark:bg-gray-900 motion-reduce:transition-none dark:hover:border-blue-700"
                    >
                      <div
                        className={`flex h-12 w-12 items-center justify-center rounded-xl ${meta.color}`}
                      >
                        <Icon size={23} />
                      </div>
                      <h3 className="mt-4 text-sm font-bold text-slate-900 dark:text-slate-100">
                        {catName}
                      </h3>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        {count} {Number(count) === 1 ? "product" : "products"}
                      </p>
                    </Link>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section id="how-it-works" className="scroll-mt-24 px-5 py-24 lg:px-8">
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5 }}
            className="mx-auto max-w-2xl text-center"
          >
            <p className="text-sm font-bold tracking-widest text-blue-600 dark:text-blue-400">
              GET STARTED
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Start selling in three simple steps.
            </h2>
            <p className="mt-4 leading-7 text-slate-500 dark:text-slate-400">
              Everything you need to take your business online, without the
              technical headaches.
            </p>
          </motion.div>

          <div className="mt-16 grid gap-7 md:grid-cols-3">
            {steps.map((step, index) => (
              <motion.div
                key={step.number}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                whileHover={reduceMotion ? undefined : { y: -7 }}
                className="rounded-2xl border border-slate-100 bg-white p-8 shadow-sm transition-shadow hover:shadow-xl dark:border-gray-800 dark:bg-gray-900 motion-reduce:transition-none"
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                    <step.icon size={27} />
                  </div>
                  <span className="text-4xl font-extrabold text-slate-100 dark:text-gray-700">
                    {step.number}
                  </span>
                </div>

                <h3 className="mt-7 text-xl font-bold">{step.title}</h3>
                <p className="mt-3 leading-7 text-slate-500 dark:text-slate-400">
                  {step.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FEATURES */}
      <section
        id="features"
        className="scroll-mt-24 bg-slate-50 px-5 py-24 lg:px-8 dark:bg-gray-900/50"
      >
        <div className="mx-auto max-w-7xl">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: "some" }}
            transition={{ duration: 0.5 }}
            className="max-w-2xl"
          >
            <p className="text-sm font-bold tracking-widest text-green-600 dark:text-green-400">
              WHY ALL MARKET?
            </p>
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight sm:text-4xl">
              Everything your online business needs.
            </h2>
            <p className="mt-4 leading-7 text-slate-500 dark:text-slate-400">
              A simpler way for individuals and businesses to sell products and
              connect with customers.
            </p>
          </motion.div>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={reduceMotion ? false : { opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: "some" }}
                transition={{ duration: 0.5, delay: index * 0.08 }}
                whileHover={reduceMotion ? undefined : { y: -6 }}
                className="rounded-2xl border border-slate-100 bg-white p-7 shadow-sm transition-shadow hover:shadow-lg dark:border-gray-800 dark:bg-gray-900 motion-reduce:transition-none"
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400">
                  <feature.icon size={24} />
                </div>

                <h3 className="mt-6 font-bold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-slate-500 dark:text-slate-400">
                  {feature.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="px-5 pb-24 pt-12 lg:px-8">
        <motion.div
          initial={reduceMotion ? false : { opacity: 0, y: 24 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: "some" }}
          transition={{ duration: 0.6 }}
          className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-blue-600 px-7 py-16 text-center text-white sm:px-16"
        >
          <div className="absolute -right-16 -top-16 h-64 w-64 rounded-full bg-green-400/20 blur-3xl" />
          <div className="absolute -bottom-20 -left-16 h-64 w-64 rounded-full bg-blue-300/30 blur-3xl" />

          <div className="relative">
            <h2 className="text-3xl font-extrabold sm:text-4xl">
              Your next big move starts here.
            </h2>

            <p className="mx-auto mt-5 max-w-xl leading-7 text-blue-100">
              Create your shop, showcase your products and connect with
              customers through All Market.
            </p>

            <Link
              to={primaryPath}
              className="mt-9 inline-flex items-center gap-2 rounded-xl bg-white px-7 py-4 font-bold text-blue-700 transition hover:-translate-y-1 hover:bg-green-50 motion-reduce:transition-none motion-reduce:hover:translate-y-0"
            >
              {primaryLabel}
              <ArrowRight size={19} />
            </Link>
          </div>
        </motion.div>
      </section>

      {/* FOOTER */}
      <Footer />
    </main>
  );
}

export default Landing;
