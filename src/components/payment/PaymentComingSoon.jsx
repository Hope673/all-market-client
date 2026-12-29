import { useState } from "react";
import { useSelector } from "react-redux";

import {
  CreditCard,
  Bell,
  Mail,
  LoaderCircle,
  CheckCircle,
} from "lucide-react";

import { joinPaymentWaitlist } from "../../services/paymentService";

function PaymentComingSoon() {
  const { user } = useSelector((state) => state.auth);

  const [email, setEmail] = useState(user?.email || "");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleSubscribe = async () => {
    if (loading) return;

    setError("");
    setSuccess("");

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      setLoading(true);

      const data = await joinPaymentWaitlist(email.trim());

      setSuccess(data.message);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
      <div className="flex items-start gap-4">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600 dark:bg-blue-950">
          <CreditCard size={28} />
        </div>

        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-lg font-bold">Online payments</h2>

            <span className="rounded-md bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-700 dark:bg-amber-950 dark:text-amber-400">
              Coming soon
            </span>
          </div>

          <p className="mt-2 text-sm leading-6 text-gray-500 dark:text-gray-400">
            We're working on bringing secure online payments to All Market. For
            now, buyers can pay sellers directly upon delivery.
          </p>
        </div>
      </div>

      <div className="my-6 border-t border-gray-100 dark:border-gray-800" />

      {success ? (
        <div className="flex items-start gap-3 rounded-lg bg-green-50 p-4 text-green-700 dark:bg-green-950 dark:text-green-400">
          <CheckCircle size={22} className="shrink-0" />

          <div>
            <h3 className="font-semibold">You're on the list!</h3>

            <p className="mt-1 text-sm">{success}</p>
          </div>
        </div>
      ) : (
        <>
          <h3 className="flex items-center gap-2 font-semibold">
            <Bell size={18} className="text-blue-600" />
            Be the first to know
          </h3>

          <p className="mt-2 text-sm text-gray-500">
            Get notified when online payments are ready.
          </p>

          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />

              <input
                type="email"
                aria-label="Notification email address"
                placeholder="Enter your email address"
                value={email}
                maxLength={254}
                disabled={loading}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full rounded-lg border border-gray-200 bg-transparent py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-600 dark:border-gray-700"
              />
            </div>

            <button
              type="button"
              disabled={loading || !email.trim()}
              onClick={handleSubscribe}
              className="flex shrink-0 items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {loading ? (
                <LoaderCircle size={18} className="animate-spin" />
              ) : (
                <Bell size={17} />
              )}

              {loading ? "Subscribing..." : "Notify me"}
            </button>
          </div>

          {error && (
            <p role="alert" className="mt-3 text-sm text-red-500">
              {error}
            </p>
          )}

          <p className="mt-3 text-xs text-gray-400">
            By subscribing, you agree to receive an email update about online
            payments.
          </p>
        </>
      )}
    </section>
  );
}

export default PaymentComingSoon;
