import { api } from "./api";

export const getCart = async () => {
  const { data } = await api.get("/cart");
  return data;
};

export const addCartItem = async (productId, quantity = 1) => {
  const { data } = await api.post("/cart/items", {
    productId,
    quantity,
  });

  return data;
};

export const updateCartItem = async (productId, quantity) => {
  const { data } = await api.patch(`/cart/items/${productId}`, {
    quantity,
  });

  return data;
};

export const deleteCartItem = async (productId) => {
  const { data } = await api.delete(`/cart/items/${productId}`);

  return data;
};
