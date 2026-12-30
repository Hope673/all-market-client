import { Link } from "react-router";
import { ArrowLeft, SearchX } from "lucide-react";
import SEO from "../components/seo/SEO";

function NotFound() {
  return (
    <main className="grid min-h-screen place-items-center bg-gray-50 px-5 text-gray-900 dark:bg-gray-950 dark:text-white">
      <SEO title="Page Not Found" noIndex />

      <div className="text-center">
        <SearchX size={65} className="mx-auto mb-6 text-blue-600" />

        <h1 className="text-6xl font-bold">404</h1>

        <h2 className="mt-4 text-2xl font-semibold">Page not found</h2>

        <p className="mt-3 text-gray-500">
          The page you are looking for is unavailable.
        </p>

        <Link
          to="/"
          className="mt-7 inline-flex items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white"
        >
          <ArrowLeft size={18} />
          Back to homepage
        </Link>
      </div>
    </main>
  );
}

export default NotFound;
