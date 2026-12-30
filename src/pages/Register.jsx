import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { useDispatch, useSelector } from "react-redux";

import { register, clearAuthError } from "../features/auth/authSlice";

import {
  Store,
  ShoppingBag,
  Eye,
  EyeOff,
  UserRound,
  Mail,
  LockKeyhole,
  ArrowRight,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
  UserPlus,
} from "lucide-react";

import ThemeToggle from "../components/ThemeToggle";
import heroImage from "../assets/hero.png";
import Footer from "./Footer";
import SEO from "../components/seo/SEO";

const MIN_PASSWORD_LENGTH = 6;

const accountTypes = [
  {
    type: "buyer",
    name: "Buyer",
    description: "Discover and shop products",
    icon: ShoppingBag,
  },
  {
    type: "seller",
    name: "Seller",
    description: "Create and grow your shop",
    icon: Store,
  },
];

const inputStyles =
  "w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-12 pr-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10 disabled:opacity-60 dark:border-gray-700 dark:bg-gray-900 dark:focus:bg-gray-900";

function Register() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { isLoading, error } = useSelector((state) => state.auth);

  const [accountType, setAccountType] = useState("buyer");
  const [showPassword, setShowPassword] = useState(false);
  const [validationError, setValidationError] = useState("");

  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
  });

  // PASSWORD VALIDATION

  const passwordLength = Array.from(form.password).length;

  const passwordBytes = new TextEncoder().encode(form.password).length;

  const validPassword =
    passwordLength >= MIN_PASSWORD_LENGTH && passwordBytes <= 72;

  // HANDLE INPUT CHANGES

  const handleChange = ({ target }) => {
    if (error) {
      dispatch(clearAuthError());
    }

    setValidationError("");

    setForm((previous) => ({
      ...previous,
      [target.name]: target.value,
    }));
  };

  // ACCOUNT SELECTION

  const selectAccount = (type) => {
    setAccountType(type);
    setValidationError("");
    dispatch(clearAuthError());
  };

  // REGISTRATION

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (isLoading) return;

    setValidationError("");
    dispatch(clearAuthError());

    if (!form.name.trim()) {
      setValidationError("Please enter your full name.");
      return;
    }

    if (!validPassword) {
      setValidationError(
        `Password must contain at least ${MIN_PASSWORD_LENGTH} characters and not exceed 72 UTF-8 bytes.`,
      );
      return;
    }

    try {
      const result = await dispatch(
        register({
          name: form.name.trim(),
          email: form.email.trim().toLowerCase(),
          password: form.password,
          role: accountType,
        }),
      ).unwrap();

      const role = result?.role ?? result?.user?.role ?? accountType;

      navigate(role === "seller" ? "/seller/setup" : "/dashboard", {
        replace: true,
      });
    } catch {
      // Authentication errors are displayed through Redux.
    }
  };

  const displayedError =
    validationError || (typeof error === "string" ? error : error?.message);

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

          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/75 via-blue-950/40 to-slate-950/95" />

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

            {/* DYNAMIC HERO */}

            <div className="max-w-xl pb-10">
              <div className="mb-6 h-1.5 w-14 rounded-full bg-blue-400" />

              {accountType === "buyer" ? (
                <>
                  <h2 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-6xl">
                    Find what
                    <span className="mt-2 block text-blue-300">
                      you've been looking for.
                    </span>
                  </h2>

                  <p className="mt-6 max-w-md text-base leading-8 text-blue-100/90">
                    Discover products from independent sellers, choose your
                    delivery dates and track your purchases in one place.
                  </p>
                </>
              ) : (
                <>
                  <h2 className="text-4xl font-bold leading-tight tracking-tight text-white xl:text-6xl">
                    Your business.
                    <span className="mt-2 block text-blue-300">
                      More possibilities.
                    </span>
                  </h2>

                  <p className="mt-6 max-w-md text-base leading-8 text-blue-100/90">
                    Build your own storefront, showcase your products, manage
                    customer orders and track your business performance.
                  </p>
                </>
              )}

              <div className="mt-8 space-y-4">
                {(accountType === "buyer"
                  ? [
                      "Discover products across Nigeria",
                      "Track your orders and deliveries",
                      "Connect with independent sellers",
                    ]
                  : [
                      "Create your own public storefront",
                      "Manage products and customer orders",
                      "Access your business analytics",
                    ]
                ).map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-3 text-sm text-blue-100"
                  >
                    <CheckCircle2
                      size={19}
                      className="shrink-0 text-blue-300"
                    />
                    {feature}
                  </div>
                ))}
              </div>
            </div>

            <p className="text-xs text-white/60">
              © {new Date().getFullYear()} All Market
            </p>
          </div>
        </section>

        {/* RIGHT REGISTRATION SECTION */}

        <section className="flex min-h-screen flex-col">
          {/* NAVIGATION */}

          <header className="flex items-center justify-between gap-4 px-5 py-6 sm:px-10">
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
              className="hidden items-center gap-2 text-sm font-medium text-slate-500 hover:text-blue-600 dark:text-slate-400 lg:flex"
            >
              <ArrowLeft size={17} />
              Back to home
            </Link>

            <ThemeToggle />
          </header>

          <div className="flex flex-1 items-center justify-center px-5 py-8 sm:px-10">
            <div className="w-full max-w-[460px]">
              {/* PAGE HEADING */}

              <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
                <UserPlus size={26} />
              </div>

              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
                Create your account
              </h1>

              <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Choose how you want to use All Market.
              </p>

              <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                {/* ACCOUNT TYPE */}

                <fieldset disabled={isLoading}>
                  <legend className="mb-3 text-sm font-semibold text-slate-700 dark:text-slate-200">
                    Account type
                  </legend>

                  <div className="grid grid-cols-2 gap-3">
                    {accountTypes.map(
                      ({ type, name, description, icon: Icon }) => (
                        <label
                          key={type}
                          className={`relative cursor-pointer rounded-xl border p-4 transition focus-within:ring-2 focus-within:ring-blue-500 ${
                            accountType === type
                              ? "border-blue-600 bg-blue-50 ring-1 ring-blue-600 dark:bg-blue-950/60"
                              : "border-slate-200 bg-white hover:border-blue-400 dark:border-gray-800 dark:bg-gray-900"
                          }`}
                        >
                          <input
                            type="radio"
                            name="accountType"
                            value={type}
                            checked={accountType === type}
                            onChange={() => selectAccount(type)}
                            className="sr-only"
                          />

                          <div className="flex items-center justify-between">
                            <div
                              className={`rounded-lg p-2.5 ${
                                accountType === type
                                  ? "bg-blue-600 text-white"
                                  : "bg-slate-100 text-slate-500 dark:bg-gray-800 dark:text-slate-400"
                              }`}
                            >
                              <Icon size={22} />
                            </div>

                            {accountType === type ? (
                              <CheckCircle2
                                size={19}
                                className="text-blue-600 dark:text-blue-400"
                              />
                            ) : (
                              <div className="h-[19px] w-[19px] rounded-full border border-slate-300 dark:border-gray-600" />
                            )}
                          </div>

                          <p className="mt-3 font-semibold">{name}</p>

                          <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-slate-400">
                            {description}
                          </p>
                        </label>
                      ),
                    )}
                  </div>
                </fieldset>

                {/* FULL NAME */}

                <div>
                  <label
                    htmlFor="name"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Full name
                  </label>

                  <div className="relative mt-2">
                    <UserRound
                      size={19}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="name"
                      type="text"
                      name="name"
                      value={form.name}
                      onChange={handleChange}
                      required
                      maxLength={100}
                      disabled={isLoading}
                      autoComplete="name"
                      placeholder="Enter your full name"
                      className={inputStyles}
                    />
                  </div>
                </div>

                {/* EMAIL */}

                <div>
                  <label
                    htmlFor="email"
                    className="text-sm font-semibold text-slate-700 dark:text-slate-200"
                  >
                    Email address
                  </label>

                  <div className="relative mt-2">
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
                      maxLength={254}
                      disabled={isLoading}
                      autoComplete="email"
                      placeholder="you@example.com"
                      className={inputStyles}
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

                  <div className="relative mt-2">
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
                      autoComplete="new-password"
                      aria-describedby="password-requirements"
                      placeholder={`At least ${MIN_PASSWORD_LENGTH} characters`}
                      className={`${inputStyles} !pr-12`}
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword((previous) => !previous)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      aria-pressed={showPassword}
                      className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:text-blue-600 dark:hover:bg-gray-800 dark:hover:text-blue-400"
                    >
                      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
                    </button>
                  </div>

                  {/* PASSWORD REQUIREMENT INDICATOR */}

                  <div id="password-requirements" className="mt-2.5">
                    {form.password && (
                      <div className="mb-2 flex gap-1.5">
                        {Array.from({ length: 4 }, (_, index) => (
                          <div
                            key={index}
                            className={`h-1.5 flex-1 rounded-full transition-colors ${
                              passwordBytes > 72
                                ? "bg-red-500"
                                : passwordLength >= MIN_PASSWORD_LENGTH
                                  ? "bg-green-500"
                                  : passwordLength >= (index + 1) * 3
                                    ? "bg-amber-400"
                                    : "bg-slate-200 dark:bg-gray-800"
                            }`}
                          />
                        ))}
                      </div>
                    )}

                    <p
                      className={`flex items-center gap-1.5 text-xs ${
                        validPassword
                          ? "text-green-600 dark:text-green-400"
                          : "text-slate-500 dark:text-slate-400"
                      }`}
                    >
                      {validPassword && <CheckCircle2 size={14} />}

                      {passwordBytes > 72
                        ? "Password exceeds the maximum allowed length."
                        : validPassword
                          ? "Password length requirement met."
                          : `Use at least ${MIN_PASSWORD_LENGTH} characters.`}
                    </p>
                  </div>
                </div>

                {/* ERROR MESSAGE */}

                {displayedError && (
                  <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/50 dark:text-red-300"
                  >
                    <AlertCircle size={19} className="shrink-0" />

                    {displayedError}
                  </div>
                )}

                {/* REGISTER BUTTON */}

                <button
                  type="submit"
                  disabled={isLoading}
                  className="group flex w-full items-center justify-center gap-3 rounded-xl bg-blue-600 px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-700 active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isLoading ? (
                    <>
                      <LoaderCircle size={20} className="animate-spin" />
                      Creating account...
                    </>
                  ) : (
                    <>
                      Create {accountType === "seller" ? "seller" : "buyer"}{" "}
                      account
                      <ArrowRight
                        size={19}
                        className="transition group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* LOGIN NAVIGATION */}

              <div className="my-6 border-t border-slate-200 dark:border-gray-800" />

              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                Already have an account?{" "}
                <Link
                  to="/login"
                  className="font-semibold text-blue-600 hover:underline dark:text-blue-400"
                >
                  Sign in
                </Link>
              </p>
            </div>
          </div>

          <Footer variant="compact" />
        </section>
      </div>
    </main>
  );
}

export default Register;
