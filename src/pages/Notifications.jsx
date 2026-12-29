import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import { useDispatch } from "react-redux";

import {
  Bell,
  ShoppingBag,
  Package,
  Star,
  AlertCircle,
  CheckCheck,
  Trash2,
  ArrowLeft,
  LoaderCircle,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import {
  getNotifications,
  markAsRead,
  markAllAsRead,
  deleteNotification,
} from "../services/notificationService";

import { fetchUnreadCount } from "../features/notifications/notificationSlice";

const notificationIcons = {
  order: ShoppingBag,
  product: Package,
  review: Star,
  dispute: AlertCircle,
  system: Bell,
};

function Notifications() {
  const navigate = useNavigate();
  const dispatch = useDispatch();

  const [notifications, setNotifications] = useState([]);
  const [filter, setFilter] = useState("all");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;

    const loadNotifications = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getNotifications({
          page,
          limit: 20,
          unread: filter === "unread",
        });

        if (!active) return;

        if (page > Math.max(1, data.totalPages)) {
          setPage(Math.max(1, data.totalPages));
          return;
        }

        setNotifications(data.notifications);
        setTotalPages(data.totalPages);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message || "Unable to load notifications.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadNotifications();

    return () => {
      active = false;
    };
  }, [page, filter, refresh]);

  const refreshNotifications = () => {
    setRefresh((previous) => previous + 1);
    dispatch(fetchUnreadCount());
  };

  const handleOpen = async (notification) => {
    if (updating) return;

    try {
      setUpdating(true);
      setError("");

      if (!notification.isRead) {
        await markAsRead(notification._id);
      }

      refreshNotifications();

      if (
        notification.link?.startsWith("/") &&
        !notification.link.startsWith("//") &&
        !notification.link.includes("\\")
      ) {
        navigate(notification.link);
      }
    } catch (err) {
      setError("Unable to open notification.");
    } finally {
      setUpdating(false);
    }
  };

  const handleMarkAll = async () => {
    try {
      setUpdating(true);
      setError("");

      await markAllAsRead();

      refreshNotifications();
    } catch {
      setError("Unable to update notifications.");
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async (notificationId) => {
    try {
      setUpdating(true);
      setError("");

      await deleteNotification(notificationId);

      refreshNotifications();
    } catch {
      setError("Unable to delete notification.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-4xl">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Go back
        </button>

        <div className="my-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Notifications</h1>

            <p className="mt-2 text-sm text-gray-500">
              Stay updated with your marketplace activity.
            </p>
          </div>

          <button
            disabled={updating || loading}
            onClick={handleMarkAll}
            className="flex items-center gap-2 text-sm font-semibold text-blue-600 disabled:opacity-50"
          >
            <CheckCheck size={19} />
            Mark all as read
          </button>
        </div>

        {/* FILTERS */}
        <div className="mb-6 flex gap-3">
          {["all", "unread"].map((value) => (
            <button
              key={value}
              disabled={updating}
              onClick={() => {
                setFilter(value);
                setPage(1);
              }}
              className={`rounded-lg px-5 py-2 text-sm font-medium capitalize transition ${
                filter === value
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-500 dark:bg-gray-900"
              }`}
            >
              {value}
            </button>
          ))}
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950">
            {error}

            <button
              onClick={refreshNotifications}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        {/* NOTIFICATION LIST */}
        <section className="overflow-hidden rounded-xl border border-gray-100 bg-white dark:border-gray-800 dark:bg-gray-900">
          {loading ? (
            <div className="flex justify-center py-20">
              <LoaderCircle size={28} className="animate-spin text-blue-600" />
            </div>
          ) : notifications.length === 0 ? (
            <div className="px-6 py-20 text-center">
              <Bell size={48} className="mx-auto text-gray-300" />

              <h2 className="mt-5 font-semibold">
                {filter === "unread"
                  ? "You're all caught up"
                  : "No notifications yet"}
              </h2>

              <p className="mt-2 text-sm text-gray-500">
                Your latest marketplace updates will appear here.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-800">
              {notifications.map((notification) => {
                const Icon = notificationIcons[notification.type] || Bell;

                return (
                  <article
                    key={notification._id}
                    className={`flex items-start gap-3 p-4 sm:p-6 ${
                      !notification.isRead
                        ? "bg-blue-50/60 dark:bg-blue-950/20"
                        : ""
                    }`}
                  >
                    <button
                      disabled={updating}
                      onClick={() => handleOpen(notification)}
                      className="flex min-w-0 flex-1 items-start gap-4 text-left"
                    >
                      <div className="shrink-0 rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950">
                        <Icon size={22} />
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">
                            {notification.title}
                          </h3>

                          {!notification.isRead && (
                            <span className="h-2 w-2 shrink-0 rounded-full bg-blue-600" />
                          )}
                        </div>

                        <p className="mt-2 wrap-break-words text-sm leading-6 text-gray-500">
                          {notification.message}
                        </p>

                        <p className="mt-3 text-xs text-gray-400">
                          {new Date(notification.createdAt).toLocaleString(
                            "en-NG",
                          )}
                        </p>
                      </div>
                    </button>

                    <button
                      disabled={updating}
                      aria-label="Delete notification"
                      onClick={() => handleDelete(notification._id)}
                      className="rounded-lg p-2 text-gray-400 transition hover:bg-red-50 hover:text-red-500 dark:hover:bg-red-950"
                    >
                      <Trash2 size={18} />
                    </button>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        {/* PAGINATION */}
        {!loading && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <button
              disabled={page <= 1 || updating}
              onClick={() => setPage((previous) => previous - 1)}
              className="flex items-center gap-1 text-sm font-medium disabled:opacity-40"
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <span className="text-sm text-gray-500">
              {page} of {totalPages}
            </span>

            <button
              disabled={page >= totalPages || updating}
              onClick={() => setPage((previous) => previous + 1)}
              className="flex items-center gap-1 text-sm font-medium disabled:opacity-40"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>
    </main>
  );
}

export default Notifications;
