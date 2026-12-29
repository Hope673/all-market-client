import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import { useSelector } from "react-redux";
import { Plus, Trash2, Store, ArrowLeft } from "lucide-react";
import { createShop } from "../../services/shopService";

import ThemeToggle from "../../components/ThemeToggle";

const newLocation = () => ({
  clientId: crypto.randomUUID(),
  state: "",
  fee: "",
  deliveryDays: [],
});

const NIGERIAN_STATES = [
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

const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
];

function SellerSetup() {
  const navigate = useNavigate();

  const { isLoading } = useSelector((state) => state.auth);

  const submitting = useRef(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    name: "",
    description: "",
    phone: "",
    address: "",
  });

  const [locations, setLocations] = useState(() => [newLocation()]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const updateLocation = (index, field, value) => {
    setLocations((prev) =>
      prev.map((location, i) =>
        i === index ? { ...location, [field]: value } : location,
      ),
    );
  };

  const toggleDay = (index, day) => {
    setLocations((prev) =>
      prev.map((location, i) =>
        i === index
          ? {
              ...location,
              deliveryDays: location.deliveryDays.includes(day)
                ? location.deliveryDays.filter((d) => d !== day)
                : [...location.deliveryDays, day],
            }
          : location,
      ),
    );
  };

  const addLocation = () => {
    setLocations((prev) => [...prev, newLocation()]);
  };

  const removeLocation = (index) => {
    setLocations((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting.current || isLoading) return;
    setError("");

    if (!Object.values(form).every((value) => value.trim())) {
      return setError("Complete all shop information.");
    }
    if (!locations.length) return setError("Add a delivery location.");

    const selectedStates = locations.map((item) => item.state);

    if (selectedStates.some((state) => !state)) {
      return setError("Select a state for every delivery location.");
    }

    if (new Set(selectedStates).size !== selectedStates.length) {
      return setError("You cannot add the same state twice.");
    }

    if (
      locations.some(
        (item) =>
          item.fee.trim() === "" ||
          !Number.isFinite(Number(item.fee)) ||
          !Number.isInteger(Number(item.fee)) ||
          Number(item.fee) < 0 ||
          item.deliveryDays.length === 0,
      )
    ) {
      return setError("Complete the delivery fee and days for every state.");
    }

    submitting.current = true;
    try {
      setLoading(true);

      await createShop({
        ...Object.fromEntries(
          Object.entries(form).map(([key, value]) => [key, value.trim()]),
        ),
        deliveryLocations: locations.map(({ clientId, ...item }) => ({
          ...item,
          fee: Number(item.fee),
        })),
      });

      navigate("/seller", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Something went wrong. Please try again.",
      );
    } finally {
      submitting.current = false;
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 dark:bg-gray-950 dark:text-slate-100">
      <div className="max-w-3xl mx-auto">
        <header className="mb-8 flex items-center justify-between gap-3">
          <Link
            to="/seller"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-blue-600 dark:text-slate-300"
          >
            <ArrowLeft size={18} /> Seller Dashboard
          </Link>
          <ThemeToggle />
        </header>
        <div className="mb-8">
          <div className="flex items-center gap-3 text-blue-600 mb-4">
            <Store size={30} />
            <span className="text-xl font-bold">All Market</span>
          </div>

          <h1 className="text-3xl font-bold text-slate-900 dark:text-slate-100">
            Set up your shop
          </h1>

          <p className="text-slate-500 dark:text-slate-400 mt-2">
            Tell buyers about your business and where you deliver.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 md:p-8 space-y-8 dark:bg-gray-900 dark:border-gray-800"
        >
          {/* Basic information */}
          <section>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-5">
              Shop information
            </h2>

            <div className="space-y-4">
              <div>
                <label htmlFor="shop-name" className="text-sm font-medium">
                  Shop name
                </label>
                <input
                  id="shop-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={100}
                  placeholder="e.g. Hope Fashion Store"
                  className="w-full mt-2 border border-slate-300 rounded-lg p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label
                  htmlFor="shop-description"
                  className="text-sm font-medium"
                >
                  Shop description
                </label>
                <textarea
                  id="shop-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  maxLength={1000}
                  rows={4}
                  placeholder="Tell buyers what your shop offers..."
                  className="w-full mt-2 border border-slate-300 rounded-lg p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-blue-600 resize-none"
                />
              </div>

              <div>
                <label htmlFor="shop-phone" className="text-sm font-medium">
                  Business phone number
                </label>
                <input
                  id="shop-phone"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  required
                  type="tel"
                  placeholder="08012345678"
                  className="w-full mt-2 border border-slate-300 rounded-lg p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-blue-600"
                />
              </div>

              <div>
                <label htmlFor="shop-address" className="text-sm font-medium">
                  Business address
                </label>
                <textarea
                  id="shop-address"
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  required
                  rows={2}
                  placeholder="Enter your business address"
                  className="w-full mt-2 border border-slate-300 rounded-lg p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white outline-none focus:border-blue-600 resize-none"
                />
              </div>
            </div>
          </section>

          <div className="border-t border-slate-200 dark:border-gray-800" />

          {/* Delivery configuration */}
          <section>
            <div className="mb-5">
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                Delivery configuration
              </h2>

              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                Set delivery fees and available days for each state.
              </p>
            </div>

            <div className="space-y-5">
              {locations.map((location, index) => (
                <div
                  key={location.clientId}
                  className="border border-slate-200 rounded-xl p-4 dark:border-gray-700"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-semibold text-slate-800 dark:text-slate-200">
                      Delivery location {index + 1}
                    </h3>

                    {locations.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeLocation(index)}
                        className="text-red-500 hover:text-red-700"
                        aria-label="Remove delivery location"
                      >
                        <Trash2 size={18} />
                      </button>
                    )}
                  </div>

                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label
                        htmlFor={`state-${location.clientId}`}
                        className="text-sm font-medium"
                      >
                        State
                      </label>

                      <select
                        id={`state-${location.clientId}`}
                        value={location.state}
                        onChange={(e) =>
                          updateLocation(index, "state", e.target.value)
                        }
                        required
                        className="w-full mt-2 border border-slate-300 rounded-lg p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white bg-white"
                      >
                        <option value="">Select state</option>

                        {NIGERIAN_STATES.map((state) => (
                          <option
                            key={state}
                            value={state}
                            disabled={locations.some(
                              (item, i) => i !== index && item.state === state,
                            )}
                          >
                            {state}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label
                        htmlFor={`fee-${location.clientId}`}
                        className="text-sm font-medium"
                      >
                        Delivery fee (₦)
                      </label>

                      <input
                        id={`fee-${location.clientId}`}
                        type="number"
                        min="0"
                        step="1"
                        required
                        value={location.fee}
                        onChange={(e) =>
                          updateLocation(index, "fee", e.target.value)
                        }
                        placeholder="e.g. 2500"
                        className="w-full mt-2 border border-slate-300 rounded-lg p-3 dark:border-gray-700 dark:bg-gray-800 dark:text-white"
                      />
                    </div>
                  </div>

                  <div className="mt-5">
                    <label className="text-sm font-medium">
                      Available delivery days
                    </label>

                    <div className="flex flex-wrap gap-2 mt-3">
                      {DAYS.map((day) => {
                        const selected = location.deliveryDays.includes(day);

                        return (
                          <button
                            key={day}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleDay(index, day)}
                            className={`px-3 py-2 rounded-lg text-xs font-medium border ${
                              selected
                                ? "bg-blue-600 text-white border-blue-600"
                                : "bg-white text-slate-600 border-slate-300 dark:bg-gray-800 dark:text-slate-300 dark:border-gray-700"
                            }`}
                          >
                            {day}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <button
              type="button"
              disabled={locations.length >= NIGERIAN_STATES.length}
              onClick={addLocation}
              className="flex items-center gap-2 text-blue-600 font-semibold text-sm mt-5"
            >
              <Plus size={18} />
              Add another state
            </button>
          </section>

          {error && (
            <div
              role="alert"
              className="bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-300 p-3 rounded-lg text-sm"
            >
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || isLoading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold p-3.5 rounded-lg disabled:opacity-60"
          >
            {loading ? "Creating your shop..." : "Create my shop"}
          </button>
        </form>
      </div>
    </div>
  );
}

export default SellerSetup;
