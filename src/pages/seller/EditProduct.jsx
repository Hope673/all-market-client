import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeft, LoaderCircle, ImagePlus, AlertCircle } from "lucide-react";
import { getMyProducts, updateProduct } from "../../services/productService";
import ThemeToggle from "../../components/ThemeToggle";

const categories = [
  "Electronics",
  "Fashion",
  "Phones & Tablets",
  "Home & Kitchen",
  "Beauty",
  "Food",
  "Sports",
  "Other",
];

const API_ORIGIN =
  import.meta.env.VITE_API_URL?.replace(/\/api\/?$/, "") ||
  "http://localhost:5000";

const getImageUrl = (image) =>
  /^https?:\/\//i.test(image)
    ? image
    : `${API_ORIGIN}/${image.replace(/^\/+/, "")}`;

const inputClass =
  "w-full rounded-lg border border-gray-200 bg-white p-3 text-sm outline-none focus:border-blue-600 dark:border-gray-700 dark:bg-gray-900 dark:text-white";

function EditProduct() {
  const { id } = useParams();
  const navigate = useNavigate();

  const savingRef = useRef(false);
  const previewUrls = useRef(new Set());

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [product, setProduct] = useState(null);

  const [form, setForm] = useState({
    name: "",
    description: "",
    category: "",
    price: "",
    stock: "",
  });

  const [existingImages, setExistingImages] = useState([]);
  const [newImages, setNewImages] = useState([]);

  useEffect(() => {
    const urls = previewUrls.current;

    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  useEffect(() => {
    let active = true;

    const loadProduct = async () => {
      try {
        setLoading(true);
        setError("");
        setProduct(null);

        previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
        previewUrls.current.clear();
        setNewImages([]);

        const data = await getMyProducts();

        if (!active) return;

        const products = Array.isArray(data) ? data : data.products || [];

        const selectedProduct = products.find((item) => item._id === id);

        if (!selectedProduct) {
          setError("Product not found.");
          return;
        }

        if (selectedProduct.status === "suspended") {
          setError("Suspended products cannot be edited.");
          return;
        }

        setProduct(selectedProduct);

        setForm({
          name: selectedProduct.name ?? "",
          description: selectedProduct.description ?? "",
          category: selectedProduct.category ?? "",
          price: selectedProduct.price ?? "",
          stock: selectedProduct.stock ?? "",
        });

        setExistingImages(selectedProduct.images || []);
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Could not load product.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    loadProduct();

    return () => {
      active = false;
    };
  }, [id]);

  const handleChange = ({ target }) => {
    setForm((prev) => ({
      ...prev,
      [target.name]: target.value,
    }));
  };

  const removeExistingImage = (index) => {
    setExistingImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleNewImages = ({ target }) => {
    const selected = Array.from(target.files || []);
    target.value = "";
    setError("");

    if (!selected.length) return;

    const remaining = 5 - existingImages.length - newImages.length;

    if (selected.length > remaining) {
      setError(`You can only add ${remaining} more images.`);
      return;
    }

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    for (const file of selected) {
      if (!allowedTypes.includes(file.type)) {
        setError("Only JPG, PNG and WEBP images are allowed.");
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        setError("Each image must not exceed 5MB.");
        return;
      }
    }

    const images = selected.map((file) => {
      const preview = URL.createObjectURL(file);
      previewUrls.current.add(preview);

      return { file, preview };
    });

    setNewImages((prev) => [...prev, ...images]);
  };

  const removeNewImage = (index) => {
    const image = newImages[index];

    if (image) {
      URL.revokeObjectURL(image.preview);
      previewUrls.current.delete(image.preview);
    }

    setNewImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (savingRef.current || !product) return;

    setError("");

    const name = form.name.trim();
    const description = form.description.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);

    if (!name || !description) {
      setError("Product name and description are required.");
      return;
    }

    if (name.length > 150 || description.length > 5000) {
      setError("Product name or description is too long.");
      return;
    }

    if (!categories.includes(form.category)) {
      setError("Select a valid product category.");
      return;
    }

    if (
      String(form.price).trim() === "" ||
      !Number.isFinite(price) ||
      price < 0
    ) {
      setError("Enter a valid product price.");
      return;
    }

    if (
      String(form.stock).trim() === "" ||
      !Number.isSafeInteger(stock) ||
      stock < 0
    ) {
      setError("Stock must be a non-negative whole number.");
      return;
    }

    const imageCount = existingImages.length + newImages.length;

    if (imageCount < 1 || imageCount > 5) {
      setError("A product must have between 1 and 5 images.");
      return;
    }

    const data = new FormData();

    data.append("name", name);
    data.append("description", description);
    data.append("category", form.category);
    data.append("price", String(price));
    data.append("stock", String(stock));

    data.append("existingImages", JSON.stringify(existingImages));

    newImages.forEach(({ file }) => {
      data.append("images", file);
    });

    try {
      savingRef.current = true;
      setSaving(true);

      await updateProduct(id, data);

      navigate("/seller/products", {
        state: {
          message: "Product updated and submitted for approval.",
        },
      });
    } catch (err) {
      setError(err.response?.data?.message || "Could not update product.");
    } finally {
      savingRef.current = false;
      setSaving(false);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 dark:bg-gray-950 dark:text-white">
      {/* NAVIGATION */}
      <header className="sticky top-0 z-40 border-b border-gray-200 bg-white dark:border-gray-800 dark:bg-gray-900">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-4">
          <Link
            to="/seller/products"
            className="flex items-center gap-2 text-sm font-medium hover:text-blue-600"
          >
            <ArrowLeft size={19} />
            Back to products
          </Link>

          <ThemeToggle />
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 py-8">
        {loading ? (
          <div className="flex justify-center py-24">
            <LoaderCircle size={30} className="animate-spin text-blue-600" />
          </div>
        ) : !product ? (
          <div className="rounded-xl border border-gray-200 bg-white p-10 text-center dark:border-gray-800 dark:bg-gray-900">
            <AlertCircle size={40} className="mx-auto text-red-500" />

            <p className="mt-4 text-sm text-red-500">
              {error || "Product not found."}
            </p>

            <Link
              to="/seller/products"
              className="mt-5 inline-block rounded-lg bg-blue-600 px-5 py-3 text-sm text-white"
            >
              Return to products
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-8">
              <h1 className="text-3xl font-bold">Edit Product</h1>

              <p className="mt-2 text-sm text-gray-500 dark:text-gray-400">
                Updating this product will send it back for admin approval.
              </p>
            </div>

            {/* REJECTION REASON */}
            {product.status === "rejected" && (
              <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-5 dark:border-red-900 dark:bg-red-950/40">
                <div className="flex items-center gap-2 font-semibold text-red-600 dark:text-red-400">
                  <AlertCircle size={20} />
                  Product rejected
                </div>

                <p className="mt-3 text-sm text-red-700 dark:text-red-300">
                  {product.rejectionReason || "No rejection reason provided."}
                </p>

                <p className="mt-3 text-xs text-gray-500 dark:text-gray-400">
                  Address the administrator's concerns before resubmitting this
                  product.
                </p>
              </div>
            )}

            <form
              onSubmit={handleSubmit}
              className="rounded-xl border border-gray-200 bg-white p-5 sm:p-8 dark:border-gray-800 dark:bg-gray-900"
            >
              <fieldset disabled={saving} className="space-y-6">
                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-medium"
                  >
                    Product name
                  </label>

                  <input
                    id="name"
                    name="name"
                    value={form.name}
                    onChange={handleChange}
                    required
                    maxLength={150}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="description"
                    className="mb-2 block text-sm font-medium"
                  >
                    Description
                  </label>

                  <textarea
                    id="description"
                    name="description"
                    value={form.description}
                    onChange={handleChange}
                    required
                    maxLength={5000}
                    rows={5}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label
                    htmlFor="category"
                    className="mb-2 block text-sm font-medium"
                  >
                    Category
                  </label>

                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    required
                    className={inputClass}
                  >
                    <option value="">Select category</option>

                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="price"
                      className="mb-2 block text-sm font-medium"
                    >
                      Price (₦)
                    </label>

                    <input
                      id="price"
                      type="number"
                      name="price"
                      value={form.price}
                      onChange={handleChange}
                      min="0"
                      step="0.01"
                      required
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="stock"
                      className="mb-2 block text-sm font-medium"
                    >
                      Stock
                    </label>

                    <input
                      id="stock"
                      type="number"
                      name="stock"
                      value={form.stock}
                      onChange={handleChange}
                      min="0"
                      step="1"
                      required
                      className={inputClass}
                    />
                  </div>
                </div>

                {/* PRODUCT IMAGES */}
                <div>
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-sm font-medium">Product images</h2>

                    <span className="text-xs text-gray-500">
                      {existingImages.length + newImages.length}/5
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {existingImages.map((image, index) => (
                      <div
                        key={`${image}-${index}`}
                        className="relative overflow-hidden rounded-lg"
                      >
                        <img
                          src={getImageUrl(product.images?.[0])}
                          alt={`Product image ${index + 1}`}
                          className="h-32 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeExistingImage(index)}
                          className="absolute right-2 top-2 rounded-lg bg-black/70 px-2 py-1 text-xs text-white"
                        >
                          Remove
                        </button>

                        {index === 0 && (
                          <span className="absolute bottom-2 left-2 rounded bg-blue-600 px-2 py-1 text-xs text-white">
                            Cover
                          </span>
                        )}
                      </div>
                    ))}

                    {newImages.map((image, index) => (
                      <div
                        key={image.preview}
                        className="relative overflow-hidden rounded-lg"
                      >
                        <img
                          src={image.preview}
                          alt={`New product image ${index + 1}`}
                          className="h-32 w-full object-cover"
                        />

                        <button
                          type="button"
                          onClick={() => removeNewImage(index)}
                          className="absolute right-2 top-2 rounded-lg bg-black/70 px-2 py-1 text-xs text-white"
                        >
                          Remove
                        </button>

                        <span className="absolute bottom-2 left-2 rounded bg-blue-600 px-2 py-1 text-xs text-white">
                          {existingImages.length === 0 && index === 0
                            ? "Cover"
                            : "New"}
                        </span>
                      </div>
                    ))}
                  </div>

                  {existingImages.length + newImages.length < 5 && (
                    <label className="mt-4 flex cursor-pointer items-center justify-center gap-2 rounded-xl border-2 border-dashed border-gray-300 p-6 text-sm hover:border-blue-600 dark:border-gray-700">
                      <ImagePlus size={22} />
                      Add product images
                      <input
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        multiple
                        onChange={handleNewImages}
                        className="sr-only"
                      />
                    </label>
                  )}

                  <p className="mt-3 text-xs text-gray-500">
                    1–5 images. JPG, PNG or WEBP. Maximum 5MB per image.
                  </p>
                </div>

                {error && (
                  <p
                    role="alert"
                    className="rounded-lg bg-red-50 p-4 text-sm text-red-600 dark:bg-red-950 dark:text-red-400"
                  >
                    {error}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={saving}
                  className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700 disabled:opacity-60"
                >
                  {saving && (
                    <LoaderCircle size={18} className="animate-spin" />
                  )}

                  {saving ? "Saving changes..." : "Save Changes & Resubmit"}
                </button>
              </fieldset>
            </form>
          </>
        )}
      </div>
    </main>
  );
}

export default EditProduct;
