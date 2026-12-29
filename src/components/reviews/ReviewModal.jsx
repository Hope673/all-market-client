import { useEffect, useState, useRef } from "react";
import { X, Star, LoaderCircle, ShieldCheck } from "lucide-react";
import { getImageUrl } from "../../utils/getImageUrl";
import { createReview, updateReview } from "../../services/reviewService";

function ReviewModal({
  product,
  orderId,
  existingReview = null,
  onClose,
  onSuccess,
}) {
  const [rating, setRating] = useState(existingReview?.rating || 0);

  const [hoverRating, setHoverRating] = useState(0);

  const [comment, setComment] = useState(existingReview?.comment || "");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const dialogRef = useRef(null);
  const submittingRef = useRef(false);

  const ratingLabels = [
    "Select your rating",
    "Very poor",
    "Poor",
    "Average",
    "Good",
    "Excellent",
  ];

  useEffect(() => {
    const dialog = dialogRef.current;

    dialog.showModal();

    return () => dialog.close();
  }, []);

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    if (!rating) {
      setError("Please select a rating.");
      return;
    }

    submittingRef.current = true;

    try {
      setLoading(true);
      setError("");

      const reviewData = {
        rating,
        comment: comment.trim(),
      };

      const data = existingReview
        ? await updateReview(existingReview._id, reviewData)
        : await createReview({
            ...reviewData,
            productId: product._id,
            orderId,
          });

      onSuccess?.(data.review);
      onClose();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to submit your review.");
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <dialog
      ref={dialogRef}
      onCancel={(event) => {
        event.preventDefault();

        if (!loading) onClose();
      }}
      aria-labelledby="review-title"
      className="fixed inset-0 m-auto max-h-[90vh] w-[92%] max-w-lg overflow-y-auto rounded-2xl bg-white p-6 text-gray-900 shadow-2xl backdrop:bg-black/60 dark:bg-gray-900 dark:text-white sm:p-8"
    >
      <div className="flex items-center justify-between">
        <h2 id="review-title" className="text-xl font-bold">
          {existingReview ? "Edit your review" : "Write a review"}
        </h2>

        <button
          type="button"
          disabled={loading}
          onClick={onClose}
          aria-label="Close review"
          className="rounded-lg p-2 hover:bg-gray-100 dark:hover:bg-gray-800"
        >
          <X size={22} />
        </button>
      </div>

      {/* PRODUCT INFORMATION */}
      <div className="mt-6 flex items-center gap-4 rounded-xl bg-gray-50 p-4 dark:bg-gray-800">
        {product.images?.[0] && (
          <img
            src={getImageUrl(product.images?.[0])}
            alt={product.name}
            className="h-16 w-16 rounded-lg object-contain"
          />
        )}

        <div>
          <h3 className="font-semibold">{product.name}</h3>

          <p className="mt-2 flex items-center gap-1 text-xs font-medium text-green-600">
            <ShieldCheck size={15} />
            Verified purchase
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* STAR RATING */}
        <div className="mt-8 text-center">
          <h3 className="font-semibold">How was your experience?</h3>

          <div
            onMouseLeave={() => setHoverRating(0)}
            className="mt-5 flex justify-center gap-2"
          >
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                disabled={loading}
                aria-label={`Rate ${star} out of 5`}
                aria-pressed={rating === star}
                onMouseEnter={() => setHoverRating(star)}
                onClick={() => setRating(star)}
                className="p-1 transition hover:scale-110"
              >
                <Star
                  size={35}
                  className={
                    star <= (hoverRating || rating)
                      ? "fill-amber-400 text-amber-400"
                      : "text-gray-300 dark:text-gray-600"
                  }
                />
              </button>
            ))}
          </div>

          <p className="mt-3 text-sm font-medium text-gray-500">
            {ratingLabels[hoverRating || rating]}
          </p>
        </div>

        {/* REVIEW COMMENT */}
        <div className="mt-7">
          <label htmlFor="review-comment" className="text-sm font-semibold">
            Your review (optional)
          </label>

          <textarea
            id="review-comment"
            rows={5}
            maxLength={1000}
            disabled={loading}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell other buyers about your experience..."
            className="mt-3 w-full resize-none rounded-xl border border-gray-200 bg-transparent p-4 text-sm outline-none focus:border-blue-600 dark:border-gray-700"
          />

          <p className="mt-1 text-right text-xs text-gray-400">
            {comment.length}/1000
          </p>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-600 dark:bg-red-950"
          >
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!rating || loading}
          className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-4 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading && <LoaderCircle size={20} className="animate-spin" />}

          {loading
            ? "Submitting..."
            : existingReview
              ? "Update review"
              : "Submit review"}
        </button>
      </form>
    </dialog>
  );
}

export default ReviewModal;
