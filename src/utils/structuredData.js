const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://all-market-client.vercel.app"
).replace(/\/+$/, "");

const API_ORIGIN = (
  import.meta.env.VITE_ASSET_ORIGIN || "https://all-market-api.onrender.com"
).replace(/\/+$/, "");

const absoluteImage = (image) => {
  if (!image) return null;

  try {
    const url = new URL(image, `${API_ORIGIN}/`);

    if (!["http:", "https:"].includes(url.protocol)) {
      return null;
    }

    return url.href;
  } catch {
    return null;
  }
};

export const organizationSchema = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: "All Market",
  url: SITE_URL,
  description:
    "A Nigerian multi-vendor marketplace connecting independent sellers with shoppers.",
};

export const websiteSchema = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  name: "All Market",
  url: SITE_URL,
  inLanguage: "en-NG",
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
};

export const createProductSchema = (product, reviewSummary) => {
  if (
    !product?._id ||
    !product.name ||
    !Number.isFinite(Number(product.price)) ||
    product.price == null ||
    Number(product.price) < 0
  ) {
    return null;
  }

  const productUrl = `${SITE_URL}/product/${product._id}`;

  const images = (product.images || []).map(absoluteImage).filter(Boolean);

  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",

    name: product.name,
    description: product.description,
    image: images,
    url: productUrl,
    category: product.category,

    offers: {
      "@type": "Offer",
      url: productUrl,
      priceCurrency: "NGN",
      price: Number(product.price).toFixed(2),

      availability:
        product.stock > 0
          ? "https://schema.org/InStock"
          : "https://schema.org/OutOfStock",
    },
  };

  if (product.shop?.name) {
    schema.offers.seller = {
      "@type": "Organization",
      name: product.shop.name,
    };
  }

  const rating = Number(reviewSummary?.averageRating);
  const count = Number(reviewSummary?.totalReviews);

  if (Number.isInteger(count) && count > 0 && rating >= 1 && rating <= 5) {
    schema.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: rating,
      reviewCount: count,
      bestRating: 5,
      worstRating: 1,
    };
  }

  return schema;
};

export const createBreadcrumbSchema = (items) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",

  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: new URL(item.path, `${SITE_URL}/`).href,
  })),
});
