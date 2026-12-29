import { useEffect, useState } from "react";
import { Link } from "react-router";

import {
  Store,
  Truck,
  Plus,
  Trash2,
  ArrowLeft,
  ExternalLink,
  LoaderCircle,
  Save,
} from "lucide-react";

import { getMyShop, updateMyShop } from "../../services/shopService";

const states = [
  "Abia",
  "Adamawa",
  "Akwa Ibom",
  "Anambra",
  "Bauchi",
  "Bayelsa",
  "Benue",
  "Borno",
  "Cross River",
  "Delta",
  "Ebonyi",
  "Edo",
  "Ekiti",
  "Enugu",
  "FCT",
  "Gombe",
  "Imo",
  "Jigawa",
  "Kaduna",
  "Kano",
  "Katsina",
  "Kebbi",
  "Kogi",
  "Kwara",
  "Lagos",
  "Nasarawa",
  "Niger",
  "Ogun",
  "Ondo",
  "Osun",
  "Oyo",
  "Plateau",
  "Rivers",
  "Sokoto",
  "Taraba",
  "Yobe",
  "Zamfara",
];

const weekdays = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

const inputClass =
  "mt-2 w-full rounded-lg border border-gray-200 bg-transparent px-4 py-3 text-sm outline-none focus:border-blue-600 dark:border-gray-700";

const sectionClass =
  "rounded-xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900";

const emptyLocation = () => ({
  clientId: crypto.randomUUID(),
  state: "",
  fee: "",
  deliveryDays: [],
});

function SellerSettings() {
  const [shop, setShop] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    phone: "",
    address: "",
    deliveryLocations: [],
  });

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [notFound, setNotFound] = useState(false);
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let active = true;

    const loadShop = async () => {
      try {
        setLoading(true);
        setError("");
        setNotFound(false);

        const data = await getMyShop();

        if (!active) return;

        const currentShop = data.shop ?? data;

        if (!currentShop?._id) {
          setNotFound(true);
          return;
        }

        setShop(currentShop);

        setForm({
          name: currentShop.name || "",
          description: currentShop.description || "",
          phone: currentShop.phone || "",
          address: currentShop.address || "",
          deliveryLocations:
            currentShop.deliveryLocations?.map((location) => ({
              ...location,
              clientId: crypto.randomUUID(),
            })) || [],
        });
      } catch (err) {
        if (!active) return;

        if (err.response?.status === 404) {
          setNotFound(true);
        } else {
          setError(
            err.response?.data?.message || "Unable to load shop settings.",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadShop();

    return () => {
      active = false;
    };
  }, [retry]);

  const updateField = (field, value) => {
    setSuccess("");

    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateLocation = (index, field, value) => {
    setSuccess("");

    setForm((previous) => ({
      ...previous,

      deliveryLocations: previous.deliveryLocations.map(
        (location, currentIndex) =>
          currentIndex === index ? { ...location, [field]: value } : location,
      ),
    }));
  };

  const toggleDay = (index, day) => {
    setSuccess("");

    setForm((previous) => ({
      ...previous,

      deliveryLocations: previous.deliveryLocations.map(
        (location, currentIndex) => {
          if (currentIndex !== index) return location;

          return {
            ...location,

            deliveryDays: location.deliveryDays.includes(day)
              ? location.deliveryDays.filter((item) => item !== day)
              : [...location.deliveryDays, day],
          };
        },
      ),
    }));
  };

  const addLocation = () => {
    setSuccess("");

    setForm((previous) => ({
      ...previous,

      deliveryLocations: [...previous.deliveryLocations, emptyLocation()],
    }));
  };

  const removeLocation = (index) => {
    setSuccess("");

    setForm((previous) => ({
      ...previous,

      deliveryLocations: previous.deliveryLocations.filter(
        (_, currentIndex) => currentIndex !== index,
      ),
    }));
  };

  const validateForm = () => {
    if (
      !form.name.trim() ||
      !form.description.trim() ||
      !form.phone.trim() ||
      !form.address.trim()
    ) {
      return "Complete all shop information.";
    }

    if (!form.deliveryLocations.length) {
      return "Add at least one delivery location.";
    }

    const selectedStates = form.deliveryLocations.map(
      (location) => location.state,
    );

    if (new Set(selectedStates).size !== selectedStates.length) {
      return "Delivery states cannot be duplicated.";
    }

    for (const location of form.deliveryLocations) {
      if (!states.includes(location.state)) {
        return "Select a valid delivery state.";
      }

      if (
        location.fee === "" ||
        !Number.isFinite(Number(location.fee)) ||
        Number(location.fee) < 0
      ) {
        return "Enter a valid delivery fee.";
      }

      if (
        !location.deliveryDays.length ||
        location.deliveryDays.some((day) => !weekdays.includes(day))
      ) {
        return "Select valid delivery days for each state.";
      }
    }

    return null;
  };

  const handleSave = async (event) => {
    event.preventDefault();

    if (saving) return;

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    try {
      setSaving(true);

      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        phone: form.phone.trim(),
        address: form.address.trim(),

        deliveryLocations: form.deliveryLocations.map((location) => ({
          state: location.state,
          fee: Number(location.fee),
          deliveryDays: location.deliveryDays,
        })),
      };

      const data = await updateMyShop(payload);

      if (data.shop) {
        setShop(data.shop);
      }

      setSuccess(data.message || "Shop settings updated successfully.");
    } catch (err) {
      setError(
        err.response?.data?.message || "Unable to update shop settings.",
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <main className="grid min-h-screen place-items-center dark:bg-gray-950">
        <LoaderCircle size={30} className="animate-spin text-blue-600" />
      </main>
    );
  }

  if (notFound) {
    return (
      <main className="grid min-h-screen place-items-center px-4 dark:bg-gray-950 dark:text-white">
        <div className="text-center">
          <Store size={45} className="mx-auto text-blue-600" />

          <h2 className="mt-5 text-xl font-bold">Set up your shop first</h2>

          <Link
            to="/seller/setup"
            className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-white"
          >
            Create shop
          </Link>
        </div>
      </main>
    );
  }

  if (!shop) {
    return (
      <main className="grid min-h-screen place-items-center dark:bg-gray-950 dark:text-white">
        <div className="text-center">
          <p>{error || "Unable to load shop."}</p>

          <button
            onClick={() => setRetry((prev) => prev + 1)}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-3 text-white"
          >
            Try again
          </button>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-gray-50 px-4 py-8 text-gray-900 dark:bg-gray-950 dark:text-white">
      <div className="mx-auto max-w-5xl">
        <Link
          to="/seller"
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-blue-600"
        >
          <ArrowLeft size={18} />
          Back to dashboard
        </Link>

        <header className="my-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">Shop Settings</h1>

            <p className="mt-2 text-sm text-gray-500">
              Manage your business and delivery preferences.
            </p>
          </div>

          <Link
            to={`/shops/${shop.slug}`}
            className="flex items-center gap-2 rounded-lg border border-blue-600 px-4 py-3 text-sm font-medium text-blue-600"
          >
            View public shop
            <ExternalLink size={16} />
          </Link>
        </header>

        <form onSubmit={handleSave} className="space-y-6">
          {/* SHOP INFORMATION */}
          <section className={sectionClass}>
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Store size={22} className="text-blue-600" />
              Business information
            </h2>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <label className="text-sm font-medium">
                Shop name
                <input
                  required
                  maxLength={100}
                  value={form.name}
                  onChange={(e) => updateField("name", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-medium">
                Business phone
                <input
                  type="tel"
                  required
                  value={form.phone}
                  onChange={(e) => updateField("phone", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Business address
                <input
                  required
                  value={form.address}
                  onChange={(e) => updateField("address", e.target.value)}
                  className={inputClass}
                />
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Shop description
                <textarea
                  required
                  rows={4}
                  maxLength={1000}
                  value={form.description}
                  onChange={(e) => updateField("description", e.target.value)}
                  className={`${inputClass} resize-none`}
                />
                <span className="mt-1 block text-right text-xs text-gray-400">
                  {form.description.length}/1000
                </span>
              </label>

              <label className="text-sm font-medium sm:col-span-2">
                Public shop link
                <input
                  readOnly
                  value={`${window.location.origin}/shops/${shop.slug}`}
                  className={`${inputClass} text-gray-500`}
                />
                <span className="mt-2 block text-xs text-gray-400">
                  Updating your shop name does not change this link.
                </span>
              </label>
            </div>
          </section>

          {/* DELIVERY SETTINGS */}
          <section className={sectionClass}>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 text-lg font-bold">
                  <Truck size={22} className="text-blue-600" />
                  Delivery settings
                </h2>

                <p className="mt-2 text-xs text-gray-500">
                  Configure delivery fees and available days.
                </p>
              </div>

              <button
                type="button"
                disabled={
                  saving || form.deliveryLocations.length >= states.length
                }
                onClick={addLocation}
                className="flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-600 dark:bg-blue-950"
              >
                <Plus size={18} />
                Add state
              </button>
            </div>

            <div className="mt-6 space-y-5">
              {form.deliveryLocations.map((location, index) => (
                <div
                  key={location.clientId}
                  className="rounded-xl border border-gray-200 p-5 dark:border-gray-700"
                >
                  <div className="flex items-center justify-between">
                    <h3 className="text-sm font-semibold">
                      Delivery location {index + 1}
                    </h3>

                    <button
                      type="button"
                      disabled={saving || form.deliveryLocations.length === 1}
                      aria-label="Remove delivery location"
                      onClick={() => removeLocation(index)}
                      className="rounded-lg p-2 text-red-500 disabled:opacity-30"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <label className="text-sm font-medium">
                      State
                      <select
                        required
                        value={location.state}
                        onChange={(e) =>
                          updateLocation(index, "state", e.target.value)
                        }
                        className={`${inputClass} dark:bg-gray-900`}
                      >
                        <option value="">Select state</option>

                        {states.map((state) => (
                          <option
                            key={state}
                            value={state}
                            disabled={form.deliveryLocations.some(
                              (other, otherIndex) =>
                                otherIndex !== index && other.state === state,
                            )}
                          >
                            {state}
                          </option>
                        ))}
                      </select>
                    </label>

                    <label className="text-sm font-medium">
                      Delivery fee (₦)
                      <input
                        type="number"
                        required
                        min={0}
                        step="0.01"
                        value={location.fee}
                        onChange={(e) =>
                          updateLocation(index, "fee", e.target.value)
                        }
                        className={inputClass}
                      />
                    </label>
                  </div>

                  <p className="mt-5 text-sm font-medium">
                    Available delivery days
                  </p>

                  <div className="mt-3 flex flex-wrap gap-2">
                    {weekdays.map((day) => (
                      <button
                        key={day}
                        type="button"
                        aria-pressed={location.deliveryDays.includes(day)}
                        onClick={() => toggleDay(index, day)}
                        className={`rounded-lg border px-3 py-2 text-xs font-medium transition ${
                          location.deliveryDays.includes(day)
                            ? "border-blue-600 bg-blue-600 text-white"
                            : "border-gray-200 text-gray-500 dark:border-gray-700"
                        }`}
                      >
                        {day.slice(0, 3)}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {error && (
            <p
              role="alert"
              className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950"
            >
              {error}
            </p>
          )}

          {success && (
            <p
              role="status"
              className="rounded-lg bg-green-50 p-4 text-sm text-green-600 dark:bg-green-950"
            >
              {success}
            </p>
          )}

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-6 py-4 font-semibold text-white disabled:opacity-50"
            >
              {saving ? (
                <LoaderCircle size={20} className="animate-spin" />
              ) : (
                <Save size={20} />
              )}

              {saving ? "Saving..." : "Save shop settings"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default SellerSettings;
