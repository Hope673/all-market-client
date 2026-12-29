import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useNavigate } from "react-router";

import {
  UserRound,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  Store,
  Bell,
  LogOut,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";

import { updateProfile, changePassword } from "../services/accountService";

import { updateAuthUser, logout } from "../features/auth/authSlice";

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-blue-600 dark:border-gray-700";

const sectionClass =
  "rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900";

function PasswordInput({ label, value, onChange, autoComplete }) {
  const [visible, setVisible] = useState(false);

  return (
    <label className="block text-sm font-medium">
      {label}

      <div className="relative">
        <input
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required
          className={`${inputClass} pr-12`}
        />

        <button
          type="button"
          aria-label={visible ? "Hide password" : "Show password"}
          onClick={() => setVisible((prev) => !prev)}
          className="absolute right-4 top-5 text-gray-400"
        >
          {visible ? <EyeOff size={19} /> : <Eye size={19} />}
        </button>
      </div>
    </label>
  );
}

function AccountSettings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const user = useSelector((state) => state.auth.user);

  const [name, setName] = useState(user?.name || "");

  const [passwords, setPasswords] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState("");
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setName(user?.name || "");
  }, [user?.name]);

  const resetMessages = () => {
    setError("");
    setSuccess("");
  };

  const updatePasswordField = (field, value) => {
    setPasswords((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const handleProfileUpdate = async (event) => {
    event.preventDefault();

    if (loading) return;

    try {
      resetMessages();
      setLoading("profile");

      const data = await updateProfile({
        name: name.trim(),
      });

      dispatch(updateAuthUser(data.user));

      setSuccess(data.message);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to update profile.");
    } finally {
      setLoading("");
    }
  };

  const handlePasswordChange = async (event) => {
    event.preventDefault();

    if (loading) return;

    resetMessages();

    if (passwords.newPassword !== passwords.confirmPassword) {
      setError("New passwords do not match.");
      return;
    }

    if (passwords.newPassword.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      setLoading("password");

      const data = await changePassword({
        currentPassword: passwords.currentPassword,
        newPassword: passwords.newPassword,
      });

      setPasswords({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });

      await dispatch(logout());

      navigate("/login", {
        replace: true,
        state: {
          message: data.message,
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to change password.");
    } finally {
      setLoading("");
    }
  };

  const handleLogout = async () => {
    if (loading) return;

    setLoading("logout");

    try {
      await dispatch(logout());
    } finally {
      navigate("/login", { replace: true });
      setLoading("");
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-5xl">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Account Settings</h1>

          <p className="mt-2 text-sm text-gray-500">
            Manage your personal information and account security.
          </p>
        </header>

        {/* ACCOUNT OVERVIEW */}
        <section className={`${sectionClass} flex items-center gap-5`}>
          <div className="grid h-20 w-20 shrink-0 place-items-center rounded-full bg-blue-100 text-3xl font-bold uppercase text-blue-600 dark:bg-blue-950">
            {user?.name?.charAt(0) || "U"}
          </div>

          <div className="min-w-0">
            <h2 className="truncate text-xl font-bold">{user?.name}</h2>

            <p className="mt-1 break-all text-sm text-gray-500">
              {user?.email}
            </p>

            <span className="mt-3 inline-block rounded-md bg-blue-50 px-3 py-1 text-xs font-medium capitalize text-blue-600 dark:bg-blue-950">
              {user?.role?.replaceAll("_", " ")}
            </span>
          </div>
        </section>

        {success && (
          <p
            role="status"
            className="mt-5 rounded-lg bg-green-50 p-4 text-sm text-green-600 dark:bg-green-950"
          >
            {success}
          </p>
        )}

        {error && (
          <p
            role="alert"
            className="mt-5 rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950"
          >
            {error}
          </p>
        )}

        <div className="mt-6 grid items-start gap-6 lg:grid-cols-2">
          {/* PERSONAL INFORMATION */}
          <section className={sectionClass}>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <UserRound size={21} className="text-blue-600" />
              Personal information
            </h2>

            <form onSubmit={handleProfileUpdate} className="mt-6 space-y-5">
              <label className="block text-sm font-medium">
                Full name
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  minLength={2}
                  maxLength={100}
                  autoComplete="name"
                  required
                  className={inputClass}
                />
              </label>

              <label className="block text-sm font-medium">
                <span className="flex items-center gap-2">
                  <Mail size={16} />
                  Email address
                </span>

                <input
                  type="email"
                  value={user?.email || ""}
                  readOnly
                  className={`${inputClass} bg-gray-50 text-gray-500 dark:bg-gray-800`}
                />

                <span className="mt-2 block text-xs text-gray-400">
                  Email changes require verification.
                </span>
              </label>

              <button
                type="submit"
                disabled={Boolean(loading) || name.trim() === user?.name}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading === "profile" && (
                  <LoaderCircle size={18} className="animate-spin" />
                )}
                Save changes
              </button>
            </form>
          </section>

          {/* PASSWORD SETTINGS */}
          <section className={sectionClass}>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <LockKeyhole size={21} className="text-blue-600" />
              Password and security
            </h2>

            <form onSubmit={handlePasswordChange} className="mt-6 space-y-5">
              <PasswordInput
                label="Current password"
                value={passwords.currentPassword}
                autoComplete="current-password"
                onChange={(e) =>
                  updatePasswordField("currentPassword", e.target.value)
                }
              />

              <PasswordInput
                label="New password"
                value={passwords.newPassword}
                autoComplete="new-password"
                onChange={(e) =>
                  updatePasswordField("newPassword", e.target.value)
                }
              />

              <PasswordInput
                label="Confirm new password"
                value={passwords.confirmPassword}
                autoComplete="new-password"
                onChange={(e) =>
                  updatePasswordField("confirmPassword", e.target.value)
                }
              />

              <p className="text-xs leading-6 text-gray-500">
                Changing your password will require you to sign in again.
              </p>

              <button
                type="submit"
                disabled={Boolean(loading)}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white disabled:opacity-50"
              >
                {loading === "password" && (
                  <LoaderCircle size={18} className="animate-spin" />
                )}
                Change password
              </button>
            </form>
          </section>
        </div>

        {/* ADDITIONAL SETTINGS */}
        <section
          className={`${sectionClass} mt-6 divide-y divide-gray-100 dark:divide-gray-800`}
        >
          {user?.role === "seller" && (
            <Link
              to="/seller/settings"
              className="flex items-center gap-4 py-4"
            >
              <Store size={24} className="text-blue-600" />

              <div className="flex-1">
                <h3 className="font-semibold">Shop settings</h3>

                <p className="mt-1 text-sm text-gray-500">
                  Manage shop information and delivery locations.
                </p>
              </div>

              <ArrowRight size={18} />
            </Link>
          )}

          <Link to="/notifications" className="flex items-center gap-4 py-4">
            <Bell size={24} className="text-blue-600" />

            <div className="flex-1">
              <h3 className="font-semibold">Notifications</h3>

              <p className="mt-1 text-sm text-gray-500">
                View your marketplace updates.
              </p>
            </div>

            <ArrowRight size={18} />
          </Link>

          <button
            disabled={Boolean(loading)}
            onClick={handleLogout}
            className="flex w-full items-center gap-4 py-4 text-left text-red-500 disabled:opacity-50"
          >
            <LogOut size={24} />

            <div className="flex-1">
              <h3 className="font-semibold">
                {loading === "logout" ? "Logging out..." : "Log out"}
              </h3>

              <p className="mt-1 text-sm text-gray-500">
                Securely end your current session.
              </p>
            </div>

            <ArrowRight size={18} />
          </button>
        </section>
      </div>
    </main>
  );
}

export default AccountSettings;
