import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";
import { login, clearAuthError } from "../features/auth/authSlice";

import {
  Eye,
  EyeOff,
  Mail,
  LockKeyhole,
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  LoaderCircle,
  AlertCircle,
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";
import heroImage from "../assets/hero.png";
import Footer from "./Footer";
import SEO from "../components/seo/SEO";

function Login() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useSelector((state) => state.auth);

  const [showPassword, setShowPassword] = useState(false);

  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const handleChange = ({ target }) => {
    if (error) {
      dispatch(clearAuthError());
    }

    setForm((previous) => ({
      ...previous,
      [target.name]: target.value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    try {
      const result = await dispatch(
        login({
          email: form.email.trim(),
          password: form.password,
        }),
      ).unwrap();

      const role = result?.role ?? result?.user?.role;

      const dashboards = {
        buyer: "/dashboard",
        seller: "/seller",
        super_admin: "/admin",
      };

      navigate(dashboards[role] || "/", {
        replace: true,
      });
    } catch {
      // Authentication errors are handled by Redux.
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-900 transition-colors dark:bg-gray-950 dark:text-white">
      <SEO title="My Dashboard" noIndex />
      <div className="grid min-h-screen lg:grid-cols-[0.95fr_1.05fr]">
        {/* LEFT VISUAL SECTION */}

        <section className="relative hidden min-h-screen overflow-hidden bg-[#071b46] lg:flex lg:flex-col">
          <img
            src={heroImage}
            alt=""
            className="absolute inset-0 h-full w-full object-cover"
          />

          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-blue-950/35 to-slate-950/95" />

          <div className="relative z-10 flex flex-1 flex-col justify-between p-10 xl:p-14">
            {/* BRAND */}

            <Link to="/" className="inline-flex w-fit items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg">
                <ShoppingBag size={27} />
              </div>

              <span className="text-2xl font-extrabold text-white">
                All <span className="text-blue-400">Market</span>
              </span>
            </Link>

            {/* HERO CONTENT */}

            <div className="max-w-xl pb-10">
              <div className="mb-6 h-1.5 w-14 rounded-full bg-blue-400" />

              <h2 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-6xl">
                Discover more.
                <span className="mt-2 block text-blue-300">
                  Shop confidently.
                </span>
              </h2>

              <p className="mt-6 max-w-md text-base leading-8 text-blue-100/90">
                Explore products from independent sellers across Nigeria, manage
                your purchases and grow your business — all in one marketplace.
              </p>

              <Link
                to="/shop"
                className="mt-8 inline-flex items-center gap-3 rounded-xl border border-white/30 bg-white/10 px-5 py-3 text-sm font-semibold text-white backdrop-blur-sm transition hover:bg-white/20"
              >
                Explore marketplace
                <ArrowRight size={18} />
              </Link>
            </div>

            <p className="text-xs text-white/60">
              © {new Date().getFullYear()} All Market
            </p>
          </div>
        </section>

        {/* RIGHT AUTHENTICATION SECTION */}

        <section className="flex min-h-screen flex-col">
          {/* TOP NAVIGATION */}

          <header className="flex items-center justify-between gap-4 px-5 py-6 sm:px-10">
            {/* MOBILE LOGO */}

            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <div className="rounded-xl bg-blue-600 p-2.5 text-white">
                <ShoppingBag size={22} />
              </div>

              <span className="text-xl font-extrabold">
                All <span className="text-blue-600">Market</span>
              </span>
            </Link>

            <Link
              to="/"
              className="hidden items-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600 dark:text-slate-400 lg:flex"
            >
              <ArrowLeft size={17} />
              Back to home
            </Link>

            <ThemeToggle />
          </header>

          {/* LOGIN FORM */}

          <div className="flex flex-1 items-center justify-center px-5 py-10 sm:px-10">
            <div className="w-full max-w-[420px]">
              <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <LockKeyhole size={26} />
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Welcome back
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Sign in to access your All Market account.
              </p>

              <form onSubmit={handleSubmit} className="mt-9 space-y-6">
                {/* EMAIL */}

                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Email address
                  </label>

                  <div className="relative mt-2.5">
                    <Mail
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="email"
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      autoComplete="email"
                      placeholder="you@example.com"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:focus:bg-gray-900"
                    />
                  </div>
                </div>

                {/* PASSWORD */}

                <div>
                  <label
                    htmlFor="password"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Password
                  </label>

                  <div className="relative mt-2.5">
                    <LockKeyhole
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      required
                      disabled={isLoading}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:focus:bg-gray-900"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:text-blue-600 dark:hover:bg-gray-800 dark:hover:text-blue-400"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>
                </div>

                {/* AUTHENTICATION ERROR */}

                {error && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                  >
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />

                    <p>
                      {typeof error === "string"
                        ? error
                        : error.message || "Unable to sign in."}
                    </p>
                  </div>
                )}

                {/* SUBMIT */}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle size={20} className="animate-spin" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign in
                      <ArrowRight
                        size={19}
                        className="transition group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* REGISTRATION */}

              <div className="my-8 border-t border-slate-200 dark:border-gray-800" />

              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                New to All Market?{" "}
                <Link
                  to="/register"
                  className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Create an account
                </Link>
              </p>

              <Link
                to="/shop"
                className="mt-6 flex items-center justify-center gap-2 text-sm font-medium text-slate-500 transition hover:text-blue-600 dark:text-slate-400"
              >
                <ShoppingBag size={16} />
                Continue browsing marketplace
              </Link>
            </div>
          </div>

          {/* FOOTER */}

          <Footer variant="compact" />
        </section>
      </div>
    </main>
  );
}

export default Login;
