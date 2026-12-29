import { api } from "./api";

export const getWishlist = async () => {
  const { data } = await api.get("/wishlist");

  return data;
};

export const saveProduct = async (productId) => {
  const { data } = await api.put(`/wishlist/products/${productId}`);

  return data;
};

export const unsaveProduct = async (productId) => {
  const { data } = await api.delete(`/wishlist/products/${productId}`);

  return data;
};

export const deleteWishlistItem = async (itemId) => {
  const { data } = await api.delete(`/wishlist/items/${itemId}`);

  return data;
};
