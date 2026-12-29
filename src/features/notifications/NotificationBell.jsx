import { Bell } from "lucide-react";
import { Link } from "react-router";
import { useSelector } from "react-redux";

function NotificationBell() {
  const unreadCount = useSelector((state) => state.notifications.unreadCount);

  return (
    <Link
      to="/notifications"
      aria-label={`Notifications, ${unreadCount} unread`}
      className="relative inline-flex rounded-full p-2 transition hover:bg-gray-100 dark:hover:bg-gray-800"
    >
      <Bell size={24} />

      {unreadCount > 0 && (
        <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[10px] font-bold text-white">
          {unreadCount > 99 ? "99+" : unreadCount}
        </span>
      )}
    </Link>
  );
}

export default NotificationBell;
