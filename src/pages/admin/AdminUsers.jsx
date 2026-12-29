import { useEffect, useRef, useState } from "react";
import { Link } from "react-router";

import {
  Search,
  RefreshCw,
  Users,
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  LoaderCircle,
  X,
} from "lucide-react";

import {
  getUsers,
  suspendUser,
  reactivateUser,
} from "../../services/adminService";

import ThemeToggle from "../../components/ThemeToggle";

function AdminUsers() {
  const actionLock = useRef(false);
  const dialogRef = useRef(null);
  const triggerRef = useRef(null);
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [role, setRole] = useState("");
  const [status, setStatus] = useState("");

  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [success, setSuccess] = useState("");
  const [refresh, setRefresh] = useState(0);

  const [selectedUser, setSelectedUser] = useState(null);
  const [reason, setReason] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(search.trim());
      setPage(1);
    }, 400);

    return () => clearTimeout(timeout);
  }, [search]);

  useEffect(() => {
    let active = true;

    const loadUsers = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await getUsers({
          search: debouncedSearch,
          role,
          status,
          page,
          limit: 20,
        });

        if (!active) return;

        if (
          !Array.isArray(data?.users) ||
          !Number.isInteger(data.totalPages) ||
          data.totalPages < 0 ||
          !Number.isInteger(data.total) ||
          data.total < 0
        ) {
          throw new Error("Unexpected users response.");
        }

        if (page > Math.max(1, data.totalPages)) {
          setPage(Math.max(1, data.totalPages));
          return;
        }

        setUsers(data.users);
        setTotal(data.total);
        setTotalPages(data.totalPages);
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load users.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadUsers();

    return () => {
      active = false;
    };
  }, [debouncedSearch, role, status, page, refresh]);

  useEffect(() => {
    if (!selectedUser) return;
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => {
      dialog?.close();
      triggerRef.current?.focus();
    };
  }, [selectedUser]);

  const openAction = (user, event) => {
    if (actionLock.current || !["buyer", "seller"].includes(user.role)) return;
    triggerRef.current = event.currentTarget;
    setSelectedUser(user);
    setReason("");
    setActionError("");
    setSuccess("");
  };

  const handleAccountAction = async (event) => {
    event.preventDefault();

    if (
      !selectedUser ||
      actionLock.current ||
      !["buyer", "seller"].includes(selectedUser.role)
    )
      return;

    if (
      selectedUser.isActive &&
      (reason.trim().length < 5 || reason.trim().length > 500)
    ) {
      setActionError("Provide a suspension reason of 5–500 characters.");
      return;
    }

    actionLock.current = true;
    try {
      setUpdating(true);
      setActionError("");

      const data = selectedUser.isActive
        ? await suspendUser(selectedUser._id, reason.trim())
        : await reactivateUser(selectedUser._id);

      setSuccess(data?.message || "Account updated successfully.");
      setSelectedUser(null);
      setReason("");
      setRefresh((prev) => prev + 1);
    } catch (err) {
      setActionError(
        err.response?.data?.message || "Unable to update account.",
      );
    } finally {
      actionLock.current = false;
      setUpdating(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-7xl">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            to="/admin"
            className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400 hover:text-blue-600"
          >
            <ArrowLeft size={18} />
            Back to dashboard
          </Link>
          <div className="flex items-center gap-3">
            <ThemeToggle />
            <button
              type="button"
              disabled={loading || updating}
              onClick={() => setRefresh((prev) => prev + 1)}
              className="flex items-center gap-2 rounded-lg border border-gray-200 bg-white px-3 py-2 text-sm disabled:opacity-50 dark:border-gray-700 dark:bg-gray-900"
            >
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />{" "}
              Refresh
            </button>
          </div>
        </div>

        <header className="my-8">
          <h1 className="text-3xl font-bold">User Management</h1>

          <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
            Manage registered buyers and sellers.
          </p>
        </header>

        {/* SEARCH AND FILTERS */}
        <section className="mb-6 flex flex-wrap gap-3">
          <div className="flex min-w-0 basis-full sm:basis-auto sm:min-w-56 flex-1 items-center gap-3 rounded-lg border border-gray-200 bg-white px-4 dark:border-gray-800 dark:bg-gray-900">
            <Search size={19} className="text-gray-400" />

            <input
              aria-label="Search users"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search name or email..."
              className="w-full bg-transparent py-3 text-sm outline-none"
            />
          </div>

          <select
            aria-label="Filter by role"
            value={role}
            onChange={(e) => {
              setRole(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <option value="">All roles</option>
            <option value="buyer">Buyers</option>
            <option value="seller">Sellers</option>
          </select>

          <select
            aria-label="Filter by account status"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="rounded-lg border border-gray-200 bg-white px-4 py-3 text-sm dark:border-gray-800 dark:bg-gray-900"
          >
            <option value="">All statuses</option>
            <option value="active">Active</option>
            <option value="suspended">Suspended</option>
          </select>
        </section>

        {success && (
          <p
            role="status"
            className="mb-5 rounded-lg bg-green-50 p-4 text-sm text-green-700 dark:bg-green-950 dark:text-green-400"
          >
            {success}
          </p>
        )}

        {error && (
          <div
            role="alert"
            className="mb-5 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950 dark:text-red-400"
          >
            {error}

            <button
              onClick={() => setRefresh((prev) => prev + 1)}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        )}

        <p className="mb-4 text-sm text-gray-500 dark:text-gray-400">
          {total} matching accounts
        </p>

        {/* USERS TABLE */}
        <section className="overflow-hidden rounded-xl border border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
          {loading ? (
            <div className="flex justify-center py-20">
              <LoaderCircle className="animate-spin text-blue-600" />
            </div>
          ) : error ? (
            <p className="py-16 text-center text-sm text-gray-500 dark:text-gray-400">
              Unable to display accounts.
            </p>
          ) : !users.length ? (
            <div className="py-20 text-center">
              <Users size={40} className="mx-auto text-gray-300" />

              <p className="mt-4 text-gray-500 dark:text-gray-400">
                No matching users found.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[850px] text-left text-sm">
                <thead className="bg-gray-50 text-gray-500 dark:text-gray-400 dark:bg-gray-800">
                  <tr>
                    {["User", "Role", "Status", "Joined", "Action"].map(
                      (heading) => (
                        <th key={heading} className="px-5 py-4 font-medium">
                          {heading}
                        </th>
                      ),
                    )}
                  </tr>
                </thead>

                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {users.map((user) => (
                    <tr key={user._id}>
                      <td className="px-5 py-5">
                        <div className="flex items-center gap-3">
                          <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-blue-100 font-bold uppercase text-blue-600 dark:bg-blue-950">
                            {user.name?.charAt(0) || "U"}
                          </div>

                          <div>
                            <p className="font-semibold">{user.name}</p>

                            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                              {user.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-5 py-5 capitalize">{user.role}</td>

                      <td className="px-5 py-5">
                        <span
                          className={`rounded-md px-3 py-1 text-xs font-medium ${
                            user.isActive
                              ? "bg-green-50 text-green-600 dark:bg-green-950 dark:text-green-400"
                              : "bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400"
                          }`}
                        >
                          {user.isActive ? "Active" : "Suspended"}
                        </span>

                        {!user.isActive && user.suspensionReason && (
                          <p className="mt-2 max-w-48 break-words text-xs text-gray-500 dark:text-gray-400">
                            {user.suspensionReason}
                          </p>
                        )}
                      </td>

                      <td className="px-5 py-5 text-gray-500 dark:text-gray-400">
                        {new Date(user.createdAt).toLocaleDateString("en-NG")}
                      </td>

                      <td className="px-5 py-5">
                        <button
                          disabled={
                            updating || !["buyer", "seller"].includes(user.role)
                          }
                          onClick={(event) => openAction(user, event)}
                          className={`rounded-lg border px-4 py-2 text-xs font-semibold ${
                            user.isActive
                              ? "border-red-200 text-red-600 dark:border-red-900 dark:text-red-400"
                              : "border-green-200 text-green-600 dark:border-green-900 dark:text-green-400"
                          }`}
                        >
                          {!["buyer", "seller"].includes(user.role)
                            ? "Protected"
                            : user.isActive
                              ? "Suspend"
                              : "Reactivate"}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* PAGINATION */}
        {!loading && totalPages > 1 && (
          <div className="mt-6 flex items-center justify-between">
            <button
              disabled={page <= 1}
              onClick={() => setPage((prev) => prev - 1)}
              className="flex items-center gap-2 text-sm disabled:opacity-40"
            >
              <ChevronLeft size={18} />
              Previous
            </button>

            <p className="text-sm text-gray-500 dark:text-gray-400">
              Page {page} of {totalPages}
            </p>

            <button
              disabled={page >= totalPages}
              onClick={() => setPage((prev) => prev + 1)}
              className="flex items-center gap-2 text-sm disabled:opacity-40"
            >
              Next
              <ChevronRight size={18} />
            </button>
          </div>
        )}
      </div>

      {/* ACCOUNT ACTION MODAL */}
      {selectedUser && (
        <dialog
          ref={dialogRef}
          aria-labelledby="account-action-title"
          onCancel={(event) => {
            event.preventDefault();
            if (!actionLock.current) setSelectedUser(null);
          }}
          className="fixed inset-0 m-auto w-[calc(100%_-_2rem)] max-w-md max-h-[90dvh] overflow-y-auto rounded-xl bg-white text-gray-900 backdrop:bg-black/60 dark:bg-gray-900 dark:text-white"
        >
          <form
            onSubmit={handleAccountAction}
            className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl dark:bg-gray-900"
          >
            <div className="flex items-center justify-between">
              <h2 id="account-action-title" className="text-xl font-bold">
                {selectedUser.isActive
                  ? "Suspend account"
                  : "Reactivate account"}
              </h2>

              <button
                type="button"
                disabled={updating}
                aria-label="Close"
                onClick={() => setSelectedUser(null)}
              >
                <X size={22} />
              </button>
            </div>

            <p className="mt-4 text-sm text-gray-500 dark:text-gray-400">
              {selectedUser.isActive
                ? `Suspend access for ${selectedUser.name}?`
                : `Restore access for ${selectedUser.name}?`}
            </p>

            {selectedUser.isActive && (
              <div className="mt-5">
                <label
                  htmlFor="suspension-reason"
                  className="text-sm font-medium"
                >
                  Suspension reason
                </label>

                <textarea
                  id="suspension-reason"
                  disabled={updating}
                  required
                  minLength={5}
                  maxLength={500}
                  rows={4}
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  placeholder="Explain why this account is being suspended..."
                  className="mt-2 w-full resize-none rounded-lg border border-gray-200 bg-transparent p-3 text-sm outline-none focus:border-blue-600 dark:border-gray-700"
                />
              </div>
            )}

            {actionError && (
              <p role="alert" className="mt-4 text-sm text-red-500">
                {actionError}
              </p>
            )}

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                disabled={updating}
                onClick={() => setSelectedUser(null)}
                className="rounded-lg border border-gray-200 px-4 py-3 text-sm dark:border-gray-700"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={updating}
                className={`rounded-lg px-5 py-3 text-sm font-semibold text-white disabled:opacity-50 ${
                  selectedUser.isActive ? "bg-red-600" : "bg-green-600"
                }`}
              >
                {updating
                  ? "Updating..."
                  : selectedUser.isActive
                    ? "Suspend account"
                    : "Reactivate account"}
              </button>
            </div>
          </form>
        </dialog>
      )}
    </main>
  );
}

export default AdminUsers;
