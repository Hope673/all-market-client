import { Link } from "react-router";
import { ShoppingBag, Store } from "lucide-react";
import { formatPrice } from "../../utils/formatPrice";
import { Star } from "lucide-react";
import WishlistButton from "../wishlist/WishlistButton";
import { getImageUrl } from "../../utils/getImageUrl";

function ProductCard({ product }) {
  return (
    <Link
      to={`/product/${product._id}`}
      className="group flex h-full flex-col overflow-hidden rounded-xl border border-gray-200 bg-white transition hover:shadow-lg dark:border-gray-800 dark:bg-gray-900"
    >
      <div className="absolute right-3 top-3 z-10">
        <WishlistButton productId={product._id} />
      </div>

      <div className="relative flex h-48 items-center justify-center overflow-hidden bg-gray-100 p-4 dark:bg-gray-800">
        {product.images?.[0] ? (
          <img
            src={getImageUrl(product.images?.[0])}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="h-full w-full object-contain transition duration-300 group-hover:scale-105"
            onError={(e) => {
              e.currentTarget.style.visibility = "hidden";
            }}
          />
        ) : (
          <ShoppingBag size={40} className="text-gray-400" />
        )}
      </div>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs font-medium text-blue-600">{product.category}</p>

        <h3 className="mt-2 line-clamp-2 font-semibold dark:text-white">
          {product.name}
        </h3>
        <div className="mt-2 flex items-center gap-1 text-xs">
          <Star
            size={15}
            className={
              product.totalReviews > 0
                ? "fill-amber-400 text-amber-400"
                : "text-gray-300"
            }
          />

          {product.totalReviews > 0 ? (
            <>
              <span className="font-semibold">
                {product.averageRating.toFixed(1)}
              </span>

              <span className="text-gray-400">({product.totalReviews})</span>
            </>
          ) : (
            <span className="text-gray-400">No reviews yet</span>
          )}
        </div>
        <p className="mt-2 line-clamp-2 text-xs text-gray-500 dark:text-gray-400">
          {product.description}
        </p>

        <div className="mt-3 flex items-center gap-1 text-xs text-gray-500">
          <Store size={14} />
          {product.shop?.name || "Marketplace seller"}
        </div>

        <div className="mt-auto pt-4">
          <p className="text-lg font-bold text-blue-600">
            {formatPrice(product.price)}
          </p>

          <p
            className={`mt-1 text-xs ${
              product.stock > 0 ? "text-green-600" : "text-red-500"
            }`}
          >
            {product.stock > 0 ? "In stock" : "Out of stock"}
          </p>
        </div>
      </div>
    </Link>
  );
}

export default ProductCard;
