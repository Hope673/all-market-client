import { useEffect, useState } from "react";

import {
  Star,
  ShieldCheck,
  MessageSquare,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import { getProductReviews } from "../../services/reviewService";

function RatingStars({ rating, size = 16 }) {
  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={size}
          className={
            star <= Math.round(rating)
              ? "fill-amber-400 text-amber-400"
              : "text-gray-300 dark:text-gray-600"
          }
        />
      ))}
    </div>
  );
}

function ProductReviews({ productId }) {
  const [reviews, setReviews] = useState([]);
  const [averageRating, setAverageRating] = useState(0);
  const [totalReviews, setTotalReviews] = useState(0);

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    const fetchReviews = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getProductReviews(productId, page);

        if (!active) return;

        setReviews(data.reviews || []);
        setAverageRating(data.averageRating || 0);
        setTotalReviews(data.totalReviews || 0);
        setTotalPages(data.totalPages || 0);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load customer reviews.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchReviews();

    return () => {
      active = false;
    };
  }, [productId, page, retry]);

  return (
    <section className="mt-6 rounded-2xl bg-white p-6 dark:bg-gray-900 md:p-8">
      <h2 className="text-xl font-bold">Customer reviews</h2>

      {loading ? (
        <div className="flex items-center justify-center gap-3 py-14 text-sm text-gray-500">
          <LoaderCircle size={22} className="animate-spin text-blue-600" />
          Loading reviews...
        </div>
      ) : error ? (
        <div className="py-10 text-center">
          <p className="text-sm text-red-500">{error}</p>

          <button
            onClick={() => setRetry((prev) => prev + 1)}
            className="mt-4 text-sm font-semibold text-blue-600"
          >
            Try again
          </button>
        </div>
      ) : totalReviews === 0 ? (
        <div className="py-12 text-center">
          <MessageSquare size={40} className="mx-auto text-gray-300" />

          <h3 className="mt-4 font-semibold">No reviews yet</h3>

          <p className="mt-2 text-sm text-gray-500">
            Reviews from verified buyers will appear here.
          </p>
        </div>
      ) : (
        <>
          {/* RATING SUMMARY */}
          <div className="mt-6 flex flex-wrap items-center gap-6 rounded-xl bg-gray-50 p-6 dark:bg-gray-800">
            <div>
              <p className="text-5xl font-extrabold">
                {averageRating.toFixed(1)}
                <span className="text-xl font-medium text-gray-400">/5</span>
              </p>

              <div className="mt-3">
                <RatingStars rating={averageRating} size={20} />
              </div>

              <p className="mt-2 text-sm text-gray-500">
                Based on {totalReviews} review
                {totalReviews !== 1 ? "s" : ""}
              </p>
            </div>

            <div className="flex items-center gap-2 text-sm font-medium text-green-600">
              <ShieldCheck size={22} />
              Verified customer reviews
            </div>
          </div>

          {/* REVIEW LIST */}
          <div className="mt-7 divide-y divide-gray-100 dark:divide-gray-800">
            {reviews.map((review) => (
              <article key={review._id} className="py-6">
                <div className="flex items-start gap-3">
                  <div className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-blue-100 font-bold uppercase text-blue-600 dark:bg-blue-950">
                    {review.buyer?.name?.charAt(0) || "B"}
                  </div>

                  <div className="flex-1">
                    <h3 className="font-semibold">
                      {review.buyer?.name || "Verified buyer"}
                    </h3>

                    <p className="mt-1 flex items-center gap-1 text-xs text-green-600">
                      <ShieldCheck size={14} />
                      Verified purchase
                    </p>
                  </div>

                  <span className="text-xs text-gray-400">
                    {new Date(review.createdAt).toLocaleDateString("en-NG", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="mt-4">
                  <RatingStars rating={review.rating} />
                </div>

                {review.comment && (
                  <p className="mt-3 whitespace-pre-wrap wrap-break-words text-sm leading-7 text-gray-600 dark:text-gray-300">
                    {review.comment}
                  </p>
                )}
              </article>
            ))}
          </div>

          {/* PAGINATION */}
          {totalPages > 1 && (
            <div className="mt-6 flex items-center justify-between border-t border-gray-100 pt-5 dark:border-gray-800">
              <button
                disabled={page <= 1}
                onClick={() => setPage((prev) => prev - 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-700"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <span className="text-sm text-gray-500">
                {page} of {totalPages}
              </span>

              <button
                disabled={page >= totalPages}
                onClick={() => setPage((prev) => prev + 1)}
                className="flex items-center gap-1 rounded-lg border border-gray-200 px-3 py-2 text-sm disabled:opacity-40 dark:border-gray-700"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          )}
        </>
      )}
    </section>
  );
}

export default ProductReviews;
