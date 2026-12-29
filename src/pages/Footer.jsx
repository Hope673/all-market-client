import { ShoppingBag } from "lucide-react";
import { Link } from "react-router";
import { useSelector } from "react-redux";

const linkStyles = "transition hover:text-blue-600 dark:hover:text-blue-400";

function Footer({ variant = "default" }) {
  const { user, isAuthenticated } = useSelector((state) => state.auth);

  const dashboardPath =
    user?.role === "seller"
      ? "/seller"
      : user?.role === "super_admin"
        ? "/admin"
        : "/dashboard";

  const year = new Date().getFullYear();

  // COMPACT FOOTER

  if (variant === "compact") {
    return (
      <footer className="px-5 py-6 text-center text-xs text-slate-500 dark:text-slate-400">
        <p>© {year} All Market. All rights reserved.</p>
      </footer>
    );
  }

  // FULL FOOTER

  return (
    <footer className="border-t border-slate-200 bg-slate-50 px-5 pb-8 pt-14 text-slate-900 transition-colors dark:border-gray-800 dark:bg-gray-900 dark:text-white lg:px-8">
      <div className="mx-auto max-w-7xl">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* BRAND */}

          <div className="sm:col-span-2 lg:col-span-1">
            <Link to="/" className="inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                <ShoppingBag size={22} />
              </div>

              <span className="text-xl font-extrabold tracking-tight">
                All{" "}
                <span className="text-blue-600 dark:text-blue-400">Market</span>
              </span>
            </Link>

            <p className="mt-5 max-w-xs text-sm leading-7 text-slate-500 dark:text-slate-400">
              Bringing independent sellers and everyday shoppers together in one
              simple, modern marketplace.
            </p>
          </div>

          {/* MARKETPLACE LINKS */}

          <div>
            <h4 className="text-sm font-bold">Marketplace</h4>

            <ul className="mt-5 space-y-3 text-sm text-slate-500 dark:text-slate-400">
              <li>
                <Link to="/shop" className={linkStyles}>
                  Explore shop
                </Link>
              </li>

              <li>
                <a href="/#features" className={linkStyles}>
                  Features
                </a>
              </li>

              <li>
                <a href="/#how-it-works" className={linkStyles}>
                  How it works
                </a>
              </li>
            </ul>
          </div>

          {/* ACCOUNT LINKS */}

          <div>
            <h4 className="text-sm font-bold">My account</h4>

            <ul className="mt-5 space-y-3 text-sm text-slate-500 dark:text-slate-400">
              {isAuthenticated ? (
                <>
                  <li>
                    <Link to={dashboardPath} className={linkStyles}>
                      My dashboard
                    </Link>
                  </li>

                  {user?.role === "buyer" && (
                    <>
                      <li>
                        <Link to="/dashboard/orders" className={linkStyles}>
                          My orders
                        </Link>
                      </li>

                      <li>
                        <Link to="/dashboard/wishlist" className={linkStyles}>
                          My wishlist
                        </Link>
                      </li>

                      <li>
                        <Link to="/cart" className={linkStyles}>
                          Shopping cart
                        </Link>
                      </li>
                    </>
                  )}

                  {user?.role === "seller" && (
                    <>
                      <li>
                        <Link to="/seller/products" className={linkStyles}>
                          My products
                        </Link>
                      </li>

                      <li>
                        <Link to="/seller/orders" className={linkStyles}>
                          Manage orders
                        </Link>
                      </li>
                    </>
                  )}

                  <li>
                    <Link to="/settings" className={linkStyles}>
                      Account settings
                    </Link>
                  </li>
                </>
              ) : (
                <>
                  <li>
                    <Link to="/register" className={linkStyles}>
                      Create an account
                    </Link>
                  </li>

                  <li>
                    <Link to="/login" className={linkStyles}>
                      Sign in
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </div>

          {/* PAYMENT INFORMATION */}

          <div>
            <h4 className="text-sm font-bold">Payment information</h4>

            <div className="mt-5 rounded-xl border border-slate-200 bg-white p-4 dark:border-gray-700 dark:bg-gray-800">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 shrink-0 rounded-full bg-amber-500" />

                <span className="text-xs font-semibold text-amber-600 dark:text-amber-400">
                  Online payments coming soon
                </span>
              </div>

              <p className="mt-3 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Cash on delivery is currently available. Online payments will be
                introduced in a future update.
              </p>
            </div>
          </div>
        </div>

        {/* COPYRIGHT */}

        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-slate-200 pt-6 text-xs text-slate-500 dark:border-gray-800 dark:text-slate-400 sm:flex-row">
          <p>© {year} All Market. All rights reserved.</p>

          <Link to="/shop" className={linkStyles}>
            Continue shopping
          </Link>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
