import { useEffect, useState } from "react";
import { getProducts } from "../services/productService";

function useProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError(null);

        const data = await getProducts({ limit: 100 });

        const items = Array.isArray(data) ? data : data.products;

        if (!Array.isArray(items)) {
          throw new Error("Unexpected product response");
        }

        if (active) {
          setProducts(items);
        }
      } catch (err) {
        if (active) {
          setError(
            err.response?.data?.message ||
              err.message ||
              "Unable to load products",
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchProducts();

    return () => {
      active = false;
    };
  }, []);

  return { products, loading, error };
}

export default useProducts;
