const API_ORIGIN = (
  import.meta.env.VITE_API_URL ||
  (import.meta.env.PROD ? "/api" : "http://localhost:5000/api")
)
  .replace(/\/api\/?$/, "")
  .replace(/\/$/, "");

export const getImageUrl = (image) => {
  if (typeof image !== "string" || !image.trim()) {
    return "";
  }

  if (/^https?:\/\//i.test(image)) {
    return image;
  }

  if (image.startsWith("/uploads/")) {
    return `${API_ORIGIN}${image}`;
  }

  return "";
};
