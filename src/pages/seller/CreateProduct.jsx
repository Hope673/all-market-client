import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router";
import {
  ArrowLeft,
  ImagePlus,
  X,
  Package,
  Info,
  LoaderCircle,
} from "lucide-react";

import { createProduct } from "../../services/productService";
import ThemeToggle from "../../components/ThemeToggle";

const CATEGORIES = [
  "Electronics",
  "Fashion",
  "Phones & Tablets",
  "Home & Living",
  "Beauty & Personal Care",
  "Food & Groceries",
  "Sports & Outdoors",
  "Books & Stationery",
  "Other",
];

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];

const MAX_IMAGES = 5;
const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const inputClass =
  "mt-2 w-full rounded-xl border border-slate-300 bg-white p-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-500/10 dark:border-gray-700 dark:bg-gray-800 dark:text-white dark:placeholder:text-gray-500";

function CreateProduct() {
  const navigate = useNavigate();
  const submittingRef = useRef(false);
  const previewUrls = useRef(new Set());

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
  });

  const [images, setImages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Release image preview URLs when leaving the page.
  useEffect(() => {
    const urls = previewUrls.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const handleChange = (event) => {
    const { name, value } = event.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImages = (event) => {
    const selected = Array.from(event.target.files || []);

    event.target.value = "";

    if (!selected.length || submittingRef.current) return;

    setError("");

    if (images.length + selected.length > MAX_IMAGES) {
      return setError("You can upload a maximum of 5 images.");
    }

    if (selected.some((file) => !ALLOWED_TYPES.includes(file.type))) {
      return setError("Only JPG, PNG and WEBP images are allowed.");
    }

    if (
      selected.some((file) => file.size === 0 || file.size > MAX_IMAGE_SIZE)
    ) {
      return setError("Each image must be valid and no larger than 5MB.");
    }

    const newImages = selected.map((file) => {
      const preview = URL.createObjectURL(file);

      previewUrls.current.add(preview);

      return {
        id: crypto.randomUUID(),
        file,
        preview,
      };
    });

    setImages((prev) => [...prev, ...newImages]);
  };

  const removeImage = (id) => {
    if (submittingRef.current) return;

    const image = images.find((item) => item.id === id);

    if (image) {
      URL.revokeObjectURL(image.preview);
      previewUrls.current.delete(image.preview);
    }

    setImages((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (submittingRef.current) return;

    setError("");

    const name = form.name.trim();
    const description = form.description.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name || name.length > 150) {
      return setError("Enter a valid product name.");
    }

    if (!description || description.length > 5000) {
      return setError("Enter a valid product description.");
    }

    if (!CATEGORIES.includes(form.category)) {
      return setError("Please select a valid category.");
    }

    if (form.price.trim() === "" || !Number.isFinite(price) || price < 0) {
      return setError("Enter a valid product price.");
    }

    if (form.stock.trim() === "" || !Number.isSafeInteger(stock) || stock < 0) {
      return setError("Stock must be a non-negative whole number.");
    }

    if (!images.length || images.length > MAX_IMAGES) {
      return setError("Please upload between 1 and 5 product images.");
    }

    submittingRef.current = true;
    setLoading(true);

    try {
      const formData = new FormData();

      formData.append("name", name);
      formData.append("description", description);
      formData.append("category", form.category);
      formData.append("price", String(price));
      formData.append("stock", String(stock));

      images.forEach(({ file }) => {
        formData.append("images", file);
      });

      await createProduct(formData);

      navigate("/seller/products", {
        replace: true,
        state: {
          success: "Product submitted successfully for approval.",
        },
      });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to create product. Please try again.",
      );
    } finally {
      submittingRef.current = false;
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 text-slate-900 transition-colors dark:bg-gray-950 dark:text-white">
      {/* NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-slate-200 bg-white/95 backdrop-blur-lg dark:border-gray-800 dark:bg-gray-900/95">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4">
          <Link
            to="/seller"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-600 dark:text-slate-300"
          >
            <ArrowLeft size={19} />
            Seller Dashboard
          </Link>

          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8">
        {/* PAGE HEADER */}
        <div className="mb-8">
          <div className="mb-4 inline-flex rounded-xl bg-blue-100 p-3 text-blue-600 dark:bg-blue-950 dark:text-blue-400">
            <Package size={27} />
          </div>

          <p className="mb-2 text-sm font-semibold text-blue-600 dark:text-blue-400">
            PRODUCT MANAGEMENT
          </p>

          <h1 className="text-3xl font-extrabold">Add a Product</h1>

          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Create a new product listing and reach customers across All Market.
          </p>
        </div>

        {/* APPROVAL INFORMATION */}
        <div className="mb-6 flex items-start gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-blue-950/40">
          <Info
            size={21}
            className="mt-0.5 shrink-0 text-blue-600 dark:text-blue-400"
          />

          <div>
            <h2 className="text-sm font-semibold text-blue-800 dark:text-blue-300">
              Product approval required
            </h2>

            <p className="mt-1 text-xs leading-6 text-blue-700 dark:text-blue-400">
              Your product will be reviewed before it becomes visible to
              customers in the marketplace.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="space-y-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8 dark:border-gray-800 dark:bg-gray-900"
        >
          <fieldset disabled={loading} className="space-y-8">
            {/* PRODUCT IMAGES */}
            <section>
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-bold">Product Images</h2>

                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-gray-800 dark:text-slate-300">
                  {images.length}/{MAX_IMAGES}
                </span>
              </div>

              <p className="mb-5 text-sm leading-6 text-slate-500 dark:text-slate-400">
                Upload 1–5 clear images in JPG, PNG or WEBP format. Maximum 5MB
                per image.
              </p>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map((image, index) => (
                  <div
                    key={image.id}
                    className="relative aspect-square overflow-hidden rounded-xl border border-slate-200 dark:border-gray-700"
                  >
                    <img
                      src={image.preview}
                      alt={`Product preview ${index + 1}`}
                      className="h-full w-full object-cover"
                    />

                    {index === 0 && (
                      <span className="absolute bottom-2 left-2 rounded-md bg-blue-600 px-2 py-1 text-xs font-semibold text-white">
                        Cover image
                      </span>
                    )}

                    <button
                      type="button"
                      onClick={() => removeImage(image.id)}
                      aria-label={`Remove image ${index + 1}`}
                      className="absolute right-2 top-2 rounded-full bg-white p-1.5 text-red-600 shadow transition hover:bg-red-50 dark:bg-gray-900 dark:text-red-400"
                    >
                      <X size={17} />
                    </button>
                  </div>
                ))}

                {images.length < MAX_IMAGES && (
                  <label className="relative flex aspect-square cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 text-slate-500 transition hover:border-blue-500 hover:text-blue-600 focus-within:ring-2 focus-within:ring-blue-500 dark:border-gray-700 dark:bg-gray-800/50 dark:text-slate-400">
                    <ImagePlus size={30} />

                    <span className="mt-3 text-sm font-semibold">
                      Add image
                    </span>

                    <span className="mt-1 text-xs">Up to 5MB</span>

                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      multiple
                      onChange={handleImages}
                      aria-label="Upload product images"
                      className="sr-only"
                    />
                  </label>
                )}
              </div>
            </section>

            <div className="border-t border-slate-200 dark:border-gray-800" />

            {/* PRODUCT INFORMATION */}
            <section className="space-y-5">
              <h2 className="text-lg font-bold">Product Information</h2>

              <div>
                <label htmlFor="product-name" className="text-sm font-medium">
                  Product name
                </label>

                <input
                  id="product-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  required
                  maxLength={150}
                  placeholder="e.g. Wireless Bluetooth Headphones"
                  className={inputClass}
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.name.length}/150
                </p>
              </div>

              <div>
                <label
                  htmlFor="product-description"
                  className="text-sm font-medium"
                >
                  Description
                </label>

                <textarea
                  id="product-description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  required
                  maxLength={5000}
                  rows={5}
                  placeholder="Describe the product, its features and specifications..."
                  className={`${inputClass} resize-y`}
                />

                <p className="mt-1 text-right text-xs text-slate-400">
                  {form.description.length}/5000
                </p>
              </div>

              <div>
                <label
                  htmlFor="product-category"
                  className="text-sm font-medium"
                >
                  Category
                </label>

                <select
                  id="product-category"
                  name="category"
                  value={form.category}
                  onChange={handleChange}
                  required
                  className={inputClass}
                >
                  <option value="">Select category</option>

                  {CATEGORIES.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </div>
            </section>

            <div className="border-t border-slate-200 dark:border-gray-800" />

            {/* PRICING AND INVENTORY */}
            <section className="space-y-5">
              <h2 className="text-lg font-bold">Pricing & Inventory</h2>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="product-price"
                    className="text-sm font-medium"
                  >
                    Price (₦)
                  </label>

                  <input
                    id="product-price"
                    type="number"
                    name="price"
                    value={form.price}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    placeholder="e.g. 25000"
                    className={inputClass}
                  />

                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Excludes delivery charges.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="product-stock"
                    className="text-sm font-medium"
                  >
                    Available stock
                  </label>

                  <input
                    id="product-stock"
                    type="number"
                    name="stock"
                    value={form.stock}
                    onChange={handleChange}
                    required
                    min="0"
                    step="1"
                    placeholder="e.g. 15"
                    className={inputClass}
                  />

                  <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                    Number of units available for purchase.
                  </p>
                </div>
              </div>
            </section>
          </fieldset>

          {/* ERROR MESSAGE */}
          {error && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-400"
            >
              {error}
            </div>
          )}

          {/* FORM ACTIONS */}
          <div className="flex flex-col gap-3 sm:flex-row">
            {!loading && (
              <Link
                to="/seller/products"
                className="rounded-xl border border-slate-300 px-6 py-3.5 text-center text-sm font-semibold transition hover:bg-slate-50 dark:border-gray-700 dark:hover:bg-gray-800"
              >
                Cancel
              </Link>
            )}

            <button
              type="submit"
              disabled={loading}
              className="flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading && <LoaderCircle size={19} className="animate-spin" />}

              {loading ? "Submitting product..." : "Submit for approval"}
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}

export default CreateProduct;
