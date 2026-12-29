import { api } from "./api";

// PUBLIC PRODUCT SERVICES

export const getProducts = async (params = {}) => {
  const { data } = await api.get("/products", {
    params,
  });

  return data;
};

export const getProduct = async (id) => {
  const { data } = await api.get(`/products/${id}`);

  return data;
};

export const getProductCategories = async () => {
  const { data } = await api.get("/products/categories");

  return data;
};

// Compatibility with older components
export const getCategories = async () => {
  const data = await getProductCategories();

  return data.categories.map((category) => category.name);
};

// SELLER PRODUCT SERVICES

export const getMyProducts = async (params = {}) => {
  const { data } = await api.get("/products/seller/my-products", {
    params,
  });

  return data;
};

export const createProduct = async (productData) => {
  const { data } = await api.post("/products", productData);

  return data;
};

export const updateProduct = async (id, productData) => {
  const { data } = await api.patch(`/products/${id}`, productData);

  return data;
};
