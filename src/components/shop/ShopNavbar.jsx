import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";
import { useState } from "react";
import {
  ShoppingBag,
  ShoppingCart,
  Search,
  Menu,
  UserRound,
  ChevronDown,
  X,
} from "lucide-react";
import WishlistIcon from "../wishlist/WishlistIcon";
import { Settings } from "lucide-react";

function ShopNavbar({ cartCount = 0, search, setSearch }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [localSearch, setLocalSearch] = useState("");
  const navigate = useNavigate();

  const isControlled = typeof setSearch === "function";

  const searchValue = isControlled ? (search ?? "") : localSearch;

  const handleSearchChange = (value) => {
    if (isControlled) {
      setSearch(value);
    } else {
      setLocalSearch(value);
    }
  };

  const handleSearch = () => {
    const query = searchValue.trim();

    navigate(query ? `/shop?search=${encodeURIComponent(query)}` : "/shop");

    setMobileOpen(false);
  };

  return (
    <header className="sticky top-0 z-50 bg-slate-500 shadow-sm">
      <div className="mx-auto flex max-w-7xl items-center gap-5 px-5 py-4">
        <Link to="/" className="flex shrink-0 items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
            <ShoppingBag size={22} />
          </div>
          <span className="text-xl font-extrabold tracking-tight">
            All <span className="text-blue-600">Market</span>
          </span>
        </Link>
        <Link
          to="/settings"
          className="flex items-center gap-2 rounded-lg px-4 py-3 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <Settings size={20} />
          Account settings
        </Link>
        <div className="hidden flex-1 md:block">
          <div className="flex overflow-hidden rounded-xl border border-slate-200 bg-slate-50 focus-within:border-blue-500 focus-within:ring-2 focus-within:ring-blue-100">
            <div className="flex items-center gap-2 border-r border-slate-200 px-4 text-sm text-slate-500">
              <span>All</span>
              <ChevronDown size={15} />
            </div>

            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search for products, brands and more..."
              className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none"
            />

            <button
              type="button"
              aria-label="Search products"
              className="bg-blue-600 px-5 text-white transition hover:bg-blue-700"
              onClick={handleSearch}
            >
              <Search size={20} />
            </button>
          </div>
        </div>
        <WishlistIcon />
        <div className="ml-auto hidden items-center gap-6 md:flex">
          <Link
            to="/login"
            className="flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600"
          >
            <UserRound size={20} />
            <span>Account</span>
          </Link>

          <Link
            to="/cart"
            className="relative rounded-full p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
          >
            <ShoppingCart size={21} />

            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-blue-600 px-1 text-xs text-white">
                {cartCount}
              </span>
            )}
          </Link>
        </div>

        <button
          type="button"
          aria-label="Toggle mobile menu"
          onClick={() => setMobileOpen(!mobileOpen)}
          className="ml-auto text-slate-700 md:hidden"
        >
          {mobileOpen ? <X size={25} /> : <Menu size={25} />}
        </button>
      </div>

      <div className="border-t border-slate-100 px-5 py-3 md:hidden">
        <div className="flex items-center overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products..."
            className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm outline-none"
          />
          <Search className="mr-3 text-slate-500" size={19} />
        </div>
      </div>

      {mobileOpen && (
        <div className="space-y-4 border-t border-slate-100 bg-white px-5 py-5 md:hidden">
          <Link
            to="/login"
            className="flex items-center gap-3 text-sm font-medium"
          >
            <UserRound size={19} /> Login / Sign up
          </Link>
          <div className="flex items-center gap-3 text-sm font-medium">
            <ShoppingCart size={19} /> Cart ({cartCount})
          </div>
          <Link to="/" className="block text-sm font-medium">
            Back to All Market
          </Link>
        </div>
      )}
    </header>
  );
}

export default ShopNavbar;
