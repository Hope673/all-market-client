import { useState } from "react";
import { Heart, LoaderCircle } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate, useLocation } from "react-router";

import {
  toggleWishlist,
  fetchWishlist,
  selectIsWishlisted,
} from "../../features/wishlist/wishlistSlice";

function WishlistButton({ productId, className = "", showLabel = false }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const { user, isAuthenticated, isInitialized } = useSelector(
    (state) => state.auth,
  );

  const wishlist = useSelector((state) => state.wishlist);

  const isSaved = useSelector((state) => selectIsWishlisted(state, productId));

  const handleWishlist = async (event) => {
    event.preventDefault();
    event.stopPropagation();

    if (!isAuthenticated) {
      navigate("/login", {
        state: { from: location },
      });

      return;
    }

    if (user?.role !== "buyer") return;

    try {
      setLoading(true);
      setError("");

      if (!wishlist.isInitialized) {
        await dispatch(fetchWishlist()).unwrap();
      }

      await dispatch(toggleWishlist(productId)).unwrap();
    } catch (err) {
      setError(typeof err === "string" ? err : "Unable to update wishlist.");

      dispatch(fetchWishlist());
    } finally {
      setLoading(false);
    }
  };

  if (isAuthenticated && user?.role !== "buyer") {
    return null;
  }

  return (
    <div className="relative">
      <button
        type="button"
        onClick={handleWishlist}
        disabled={
          !isInitialized || loading || wishlist.isLoading || wishlist.isUpdating
        }
        aria-label={isSaved ? "Remove from wishlist" : "Save to wishlist"}
        aria-pressed={isSaved}
        title={isSaved ? "Remove from wishlist" : "Save to wishlist"}
        className={`inline-flex items-center justify-center gap-2 rounded-full bg-white p-3 shadow-sm transition hover:bg-red-50 disabled:opacity-50 dark:bg-gray-800 dark:hover:bg-gray-700 ${className}`}
      >
        {loading ? (
          <LoaderCircle size={20} className="animate-spin text-gray-400" />
        ) : (
          <Heart
            size={20}
            className={
              isSaved
                ? "fill-red-500 text-red-500"
                : "text-gray-500 dark:text-gray-300"
            }
          />
        )}

        {showLabel && (
          <span className="text-sm font-medium">
            {isSaved ? "Saved" : "Save product"}
          </span>
        )}
      </button>

      {error && (
        <p
          role="alert"
          className="absolute right-0 top-full z-20 mt-2 w-44 rounded-lg bg-red-50 p-2 text-xs text-red-600 shadow-md"
        >
          {error}
        </p>
      )}
    </div>
  );
}

export default WishlistButton;
