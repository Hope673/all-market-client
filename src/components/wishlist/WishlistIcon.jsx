import { Heart } from "lucide-react";
import { Link } from "react-router";
import { useSelector } from "react-redux";

import { selectWishlistCount } from "../../features/wishlist/wishlistSlice";

function WishlistIcon() {
  const count = useSelector(selectWishlistCount);

  const { user, isAuthenticated } = useSelector((state) => state.auth);

  if (!isAuthenticated || user?.role !== "buyer") {
    return null;
  }

  return (
    <Link
      to="/dashboard/wishlist"
      aria-label={`Wishlist, ${count} saved products`}
      className="relative inline-flex rounded-full p-2 transition hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      <Heart size={24} />

      {count > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
          {count > 99 ? "99+" : count}
        </span>
      )}
    </Link>
  );
}

export default WishlistIcon;
