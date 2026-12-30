import { useEffect } from "react";
import { useLocation } from "react-router";

const SITE_URL = (
  import.meta.env.VITE_SITE_URL || "https://all-market-client.vercel.app"
).replace(/\/+$/, "");

const DEFAULT_DESCRIPTION =
  "Discover products from independent sellers across Nigeria. Shop electronics, fashion, home essentials and more on All Market.";

function setMeta(attribute, name, content) {
  let element = document.head.querySelector(`meta[${attribute}="${name}"]`);

  if (!content) {
    element?.remove();
    return;
  }

  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, name);
    document.head.appendChild(element);
  }

  element.setAttribute("content", content);
}

function SEO({
  title,
  description = DEFAULT_DESCRIPTION,
  image,
  noIndex = false,
  type = "website",
  canonicalPath,
}) {
  const { pathname } = useLocation();

  const pageTitle = title
    ? `${title} | All Market`
    : "All Market | Online Marketplace in Nigeria";

  const canonicalUrl = new URL(canonicalPath || pathname, SITE_URL).href;

  useEffect(() => {
    document.title = pageTitle;

    // Standard metadata
    setMeta("name", "description", description);
    setMeta("name", "robots", noIndex ? "noindex, follow" : "index, follow");

    // Open Graph metadata
    setMeta("property", "og:title", pageTitle);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", canonicalUrl);
    setMeta("property", "og:type", type);
    setMeta("property", "og:site_name", "All Market");
    setMeta("property", "og:locale", "en_NG");
    setMeta("property", "og:image", image);

    // Social media metadata
    setMeta("name", "twitter:card", "summary_large_image");
    setMeta("name", "twitter:title", pageTitle);
    setMeta("name", "twitter:description", description);
    setMeta("name", "twitter:image", image);

    // Canonical URL
    let canonical = document.head.querySelector('link[rel="canonical"]');

    if (noIndex) {
      canonical?.remove();
    } else {
      if (!canonical) {
        canonical = document.createElement("link");
        canonical.setAttribute("rel", "canonical");
        document.head.appendChild(canonical);
      }

      canonical.setAttribute("href", canonicalUrl);
    }
  }, [pageTitle, description, image, canonicalUrl, noIndex, type]);

  return null;
}

export default SEO;
